// ---------------------------------------------------------------- mind.js: rivals who get cocky, regret it, remember you, and sometimes just wander off
'use strict';
// citymind.js decides what someone WANTS. enemy-ai.js still does all the moving, aiming and shooting.
//   follow   = play it straight            shortcut = charge in / hang on to the Aura / grab a dropped box
//   wander   = drift off to look at things refuse   = back away with the gun lowered
// A mind belongs to a name, not a body: it lasts through respawns, rounds and restarts. Offline modes only.
const MIND={easy:{curiosity:.7,noise:.26},aura:{curiosity:.5,noise:.23},medium:{curiosity:.45,noise:.2},hard:{curiosity:.05,noise:.13}};
const minds={on:false,all:{},town:[],st:'',log:{}};
const SAY={rush:['Easy one!','I have got this!','Move, he is mine!','Too slow!'],regret:['Not again.','That was stupid.','Stay calm. Cover.','I rushed it.'],wander:['What is that?','Nice view from here.','Is that chai?','One minute...'],yield:['I am out!','Not worth it.','Leave me alone!'],free:['Aura, no Aura. Whatever.','I am done chasing.'],again:['You again.','I remember you.'],owe:['I owe you one.']};
const mindOn=()=>minds.on&&G.state==='play'&&!isNet()&&!(isHunt()&&hunt.gd);
function bark(b,k,chance=1){if(b.bkT>E.time||Math.random()>chance)return;b.bk=pick(SAY[k]);b.bkT=E.time+2.4}
// the word next to a rival's name tag, so you can read them and use it
function mood(b){if(!b.mind||!mindOn())return'';if(b.bkT>E.time)return b.bk;return{rush:'reckless',stroll:'distracted',yield:'backing off',careful:'careful'}[b.want]||''}

function mindStart(){minds.on=opt.mind!==false&&!!MIND[G.mode];minds.log={};if(!minds.on)return;const old=store.get('minds',{});
  for(const b of bots){const o=old[b.name]||{},T=MIND[G.mode];let m=null;try{m=CityMind.create({traits:T,state:o.s});if(!Number.isFinite(m.state.confidence+m.state.caution+m.state.freedom))m=null}catch{}
    b.mind=m||CityMind.create({traits:T});b.vs=o.vs||[0,0]; // [times you beat them, times they beat you]
    if(b.vs[0]>b.vs[1]+1)b.mind.state.caution=Math.max(b.mind.state.caution,.4);else if(b.vs[1]>b.vs[0])b.mind.state.confidence=Math.min(1,b.mind.state.confidence+.12);
    minds.log[b.name]={broke:0,regret:0};mindBody(b)}}
function mindSave(){if(!minds.on)return;const old=store.get('minds',{});for(const b of bots)if(b.mind){const s=b.mind.save();for(const k of['confidence','caution','boredom','gainFelt','painFelt','freedom','known','money'])s[k]=+s[k].toFixed(3);old[b.name]={s,vs:b.vs}}store.set('minds',old)}

// hang the mind on this body's brain. Called again after a respawn, because the game gives them a new brain
function mindBody(b){const B=b.brain,think=B.think,shoot=B.aimAndShoot;b.want='';b.wj=null;B.skill={...B.skill};B.skill0={...B.skill};
  B.think=function(me,w){think.call(this,me,w);if(mindOn()&&b.mind)mindThink(b,this,me,w)};
  B.aimAndShoot=function(dt,cmd,me,w){if(b.want==='yield'&&this.state==='yield')return;shoot.call(this,dt,cmd,me,w)};
  // charge: straight at them, on foot, no cover
  B.do_rush=function(cmd,me,w){const t=this.target||b.seek;if(!t)return this.do_ambush(cmd,me,w);const at=this.guess(t),d=Math.hypot(at.x-me.pos.x,at.z-me.pos.z);cmd.stance='stand';cmd.yaw=Math.atan2(at.x-me.pos.x,at.z-me.pos.z);if(d>4){cmd.moveTo=at;cmd.pace=d>18||!this.target?'run':'walk'}};
  B.do_stroll=function(cmd,me){cmd.stance='stand';const s=b.look;if(!s)return;if(this.go(cmd,me,s,'walk','stand')){if(!(b.lookT>E.time)){b.lookT=E.time+rnd(1.5,3);b.lookY=rnd(-3,3)}cmd.yaw=b.lookY}};
  B.do_yield=function(cmd,me,w){this.do_retreat(cmd,me,w);b.rd=1};}

// one job at a time, 6 to 10 seconds each: decide, let it play out, then learn from it
const FIGHT=['follow','shortcut','refuse'],HOLD=['follow','shortcut','wander'],CARRY=['follow','shortcut'];
function mindThink(b,B,me,w){const t=B.target,hot=E.time-B.lastHurt<2.5,seen=t&&t.visible,kind=seen||hot?'fight':b.carry>0&&isHunt()&&b.carry>=b.greed*.6?'carry':'hold';let j=b.wj;
  if(j&&(E.time>j.end||kind==='fight'&&j.task.kind!=='fight')){mindJudge(b,false);j=null}
  if(!j)j=mindJob(b,B,me,kind,t);
  const a=j.d.action,H=G.mode==='hard',out=B.zoneUrgency(me,w)>.6;b.want='';
  if(a==='shortcut'){if(j.task.kind==='carry'){b.want='rush';if(b.g&&b.g.bank)b.g=null}else if(seen&&me.ammo>0&&!['reload','heal'].includes(B.state)){b.want='rush';B.state='rush';B.peek=null}else if(!out&&!seen&&b.seek&&(!H||Math.hypot(b.seek.pos.x-me.pos.x,b.seek.pos.z-me.pos.z)<35)&&['ambush','hunt','seek'].includes(B.state)){b.want='rush';B.state='rush'}}
  else if(a==='wander'&&!hot&&!seen&&!out&&['ambush','hunt','seek','loot'].includes(B.state)){b.want='stroll';B.state='stroll'}
  // backing off only works if you are let go: cornered or still being shot, they fight
  else if(a==='refuse'&&t&&!out&&E.time-B.lastHurt>1.2&&Math.hypot(t.pos.x-me.pos.x,t.pos.z-me.pos.z)>6){b.want='yield';B.state='yield';B.peek=null}
  else if(a==='follow'&&j.careful){b.want='careful';if(B.state==='engage'&&!B.peek&&t){const c=B.findCover(me,t.pos,w,24);if(c)B.peek={...c,out:false,side:B.flankSide,until:B.time+.8}}}
  const S=B.skill,Z=B.skill0; // on Hard a bad mood costs them much less
  S.aimErr=Z.aimErr*(b.want==='rush'?(H?1.05:1.25):b.want==='careful'?(H?.85:.92):1);S.sight=Z.sight*(b.want==='stroll'?(H?.85:.5):1);S.react=Z.react*(b.want==='stroll'&&!H?1.5:1)}
function mindJob(b,B,me,kind,t){const hp=me.hp/me.maxHp,s=b.mind.state,near=Math.max(0,1-(t?Math.hypot(t.pos.x-me.pos.x,t.pos.z-me.pos.z):60)/60);
  const task=kind==='fight'?{kind,reward:.8,penalty:clamp(.35+.5*(1-hp),0,1),difficulty:t?clamp(1-B.odds(t,me),.1,.8):.5,watch:.35+.2*near}:kind==='carry'?{kind,reward:clamp(.35+b.carry/200,0,.8),penalty:clamp(.4+b.carry/150,0,1),difficulty:.3,watch:.4}:{kind,reward:.35,penalty:.45,difficulty:.2,watch:.3};
  const end=BR()&&!isHunt()&&alive()<=3,d=b.mind.decide(task,{allow:kind==='fight'?(hp<.55||s.freedom>.5||t&&B.odds(t,me)<.25&&hp<.8?FIGHT:CARRY):kind==='carry'||end?CARRY:HOLD}),j=b.wj={task,d,hp:me.hp,k:b.kills,t0:E.time,end:E.time+rnd(6,10),careful:(s.regret[kind]||0)>.42};
  // only what they have really heard or seen: no wallhacks
  b.seek=null;for(const c of B.contacts.values())if(c.sure>.15&&(!b.seek||c.sure>b.seek.sure))b.seek=c;
  if(d.action==='wander'){b.look=mindSight(b);bark(b,s.freedom>.5?'free':'wander',.6)}else if(d.action==='shortcut'){minds.log[b.name].broke++;if(kind==='fight')bark(b,'rush',.7)}else if(d.action==='refuse')bark(b,s.freedom>.5?'free':'yield');
  else if(kind==='fight'&&t&&t.id==='you'&&b.vs[0]+b.vs[1]>0&&!b.hello){b.hello=1;bark(b,'again')}else if(j.careful&&kind==='fight')bark(b,'regret',.5);return j}
// somewhere worth looking at: a stall, else just down the street
function mindSight(b){let best=null,bd=32;for(const s of spots||[])if(!s.it.hide){const d=Math.hypot(s.x-b.x,s.z-b.z)+rnd(12);if(d>4&&d<bd&&Math.hypot(s.x-zone.x,s.z-zone.z)<zone.radius-5){bd=d;best=s}}const c=best?openCell(best.x+rnd(-2,2),best.z+rnd(-2,2),4):openCell(b.x+rnd(-14,14),b.z+rnd(-14,14),5);return c>=0?cellPos(c):null}
// how did it go? Hurt or killed while breaking the plan = caught
function mindJudge(b,died,won){const j=b.wj;if(!j||!b.mind)return;b.wj=null;const lost=j.hp-b.hp,hit=died||lost>=20,r=b.mind.resolve(j.task,j.d,{ok:!hit||!!won,caught:hit&&!won});if(r.regretted.length){minds.log[b.name].regret++;if(!died)bark(b,'regret')}}
function mindKill(v,by){if(!minds.on)return;if(by===you&&v.vs){v.vs[0]++}mindJudge(v,true);if(by&&by.mind&&by!==v&&by.wj&&E.time-by.wj.t0>.5)mindJudge(by,false,true)}

// let someone who backs off walk away, and they leave you alone for a while
function mindTick(dt){if(minds.st!==G.state){if(minds.st==='play'&&G.state==='over')mindEnd();minds.st=G.state}if(!mindOn())return;
  for(const b of bots){if(!b.mind||b.dead)continue;if(b.want==='yield'&&b.vis&&b.d<40&&!b.spared&&!gone()){if(gun.trig)b.mercy=0;b.mercy=(b.mercy||0)+dt;if(b.mercy>2.5){b.spared=1;b.truce=E.time+30;b.brain.contacts.delete('you');b.brain.target=null;b.bkT=0;bark(b,'owe');earn(20);killCard('',[['Let '+b.name+' go',isHunt()?gain(14):20]])}}else if(b.want!=='yield')b.mercy=0;
    if(b.vis&&b.d<45&&(b.want==='rush'||b.want==='stroll'))tip('mind','Read the name tags. Let a rival who backs off go and you earn Aura.',2)}}
function mindHurt(b,by){if(by===you)b.truce=0}
// one line on the result screen about whoever learned the most
function mindEnd(){const e=$('oMind');e.textContent='';if(!minds.on||isNet()||!MIND[G.mode])return;mindSave();const L=bots.map(b=>({b,l:minds.log[b.name]})).filter(q=>q.l&&q.l.broke).sort((p,q)=>q.l.regret-p.l.regret||q.l.broke-p.l.broke)[0];if(L){const x=n=>n===1?'once':n===2?'twice':n+' times';e.textContent=`${L.b.name} broke the plan ${x(L.l.broke)}${L.l.regret?` and regretted it ${x(L.l.regret)}`:' and has not learned yet'}. Rivals remember this next round.`}}

// ---- the crowd: 22 townspeople whose minds outlive the round. Run, grab something, stop and stare, or hide
function civMind(c){if(!c.mind){if(minds.town.length<22)minds.town.push(CityMind.create({traits:{curiosity:.6,noise:.24}}));c.mind=minds.town[crowd.indexOf(c)%minds.town.length]||minds.town[0]}return c.mind}
function civBox(c){if(isNet()||gun.mag+gun.res<60||crowd.some(o=>o.st==='grab'))return null;let b=null,bd=26;for(const l of W.pool)if(!l.hide&&l.kind!=='armor'&&l.y<ground(l.x,l.z)+1){const d=Math.hypot(l.x-c.x,l.z-c.z);if(d<bd&&Math.hypot(l.x-pl.x,l.z-pl.z)>6){bd=d;b=l}}return b}
function civDecide(c){if(!mindOn()||c.wj)return false;const near=c.src?Math.hypot(c.x-c.src[0],c.z-c.src[1]):60,box=civBox(c),allow=['follow','refuse'];if(near>18)allow.push('wander');if(box)allow.push('shortcut');
  const task={kind:'panic',reward:.5,penalty:clamp(.95-near/120,.4,.95),difficulty:.25,watch:.4},m=civMind(c),d=m.decide(task,{allow});c.wj={task,d};
  if(d.action==='shortcut'){c.box=box;c.st='grab';c.tm=9;goTo(c,box.x,box.z,true);return true}
  if(d.action==='wander'){c.st='watch';c.tm=rnd(2.5,6);return true}
  if(d.action==='refuse'){const h=coverSpot(c);if(h){c.st='toHide';goTo(c,h.x,h.z,true)}else{c.st='hide';c.tm=rnd(5,10)}return true}return false}
function civDone(c,ok){const j=c.wj;if(!j||!c.mind)return;c.wj=null;c.mind.resolve(j.task,j.d,{ok,caught:!ok})}
