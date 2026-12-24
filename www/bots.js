// ---------------------------------------------------------------- bots.js: bodies for enemy-ai.js, plus zone, loot and match flow
'use strict';
const $=i=>document.getElementById(i),TOUCH=matchMedia('(pointer:coarse)').matches||/[?&]touch/.test(location.search);
const store={get(k,d){try{return JSON.parse(localStorage.getItem('ghat-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('ghat-'+k,JSON.stringify(v))}catch{}}};
const MODE={easy:{name:'Easy',n:5,ai:'easy',z:8,dmg:4.5,zg:1.35,zs:.82,wait:80,hp:75,res:120,meds:3},medium:{name:'Medium',n:10,ai:'medium',z:16,dmg:6.5,zg:1.45,zs:.95,wait:65,hp:100,res:90,meds:2},hard:{name:'Hard',n:15,ai:'hard',z:20,dmg:9.5,zg:1.6,zs:1.05,wait:55,hp:100,res:60,meds:1},waves:{name:'Zombie waves',n:0},roam:{name:'Free Roam',n:0}};
const NAMES=['Arjun','Jake','Kabir','Logan','Meera','Wyatt','Rohan','Scarlett','Vikram','Dallas','Ishaan','Hunter','Tara','Cole','Bheem','Austin','Zoya','Ranger','Dev','Maverick'];
// boxes on the map at the start, how many of them lie in the open, ammo per box, and what a kill drops
const LOOT={easy:{ammo:34,med:16,armor:6,open:.6,per:60,start:4,kill:{ammo:1,med:.7,armor:.4},zom:.45,low:1},medium:{ammo:22,med:10,armor:5,open:.3,per:45,start:2,kill:{ammo:1,med:.45,armor:.3},zom:.25,low:.8},hard:{ammo:11,med:5,armor:3,open:0,per:30,start:0,kill:{ammo:.75,med:.2,armor:.15},zom:.08,low:.35},waves:{per:60,zom:.17,low:1}};
const loot=()=>LOOT[G.mode]||LOOT.waves;
function scatterLoot(L,a){const H=W.hide.slice().sort(()=>Math.random()-.5),out=[];let k=0;const far=(p,m)=>out.every(q=>Math.hypot(q[0]-p[0],q[2]-p[2])>m);
  // Hard: the hidden spots inside houses and upstairs first, then gali corners. Easy: many boxes on open ground too
  if(!L.open)H.sort((p,q)=>(q[1]>.05)-(p[1]>.05));const add=(t,p)=>{drop(t,p[0],p[2],p[1]);out.push(p)};
  for(const t of['ammo','med','armor']){let n=L[t];if(t!=='armor')for(let i=0;i<(t==='ammo'?L.start:Math.ceil(L.start/3));i++,n--){const c=openCell(a.x+rnd(-20,20),a.z+rnd(-20,20),6);if(c>=0){const p=cellPos(c);add(t,[p.x,p.y,p.z])}}
    for(let tries=0;n>0&&tries<900;tries++){let p;if(Math.random()<L.open){const q=spread(1,0)[0];p=[q.x,q.y,q.z]}else p=H[k++%H.length];if(!far(p,L.open?7:14)&&tries<600)continue;add(t,p);n--}}}
let bots=[],pathTok=0,shots=[],kid=0;
const you={id:'you',name:'You',pos:{x:0,y:0,z:0},vel:{x:0,z:0},yaw:0,stance:'stand',hp:100,maxHp:100,firing:false,camo:0};
const zone={on:false,x:0,z:-150,radius:215,next:null,shrinkStartsIn:60,shrinkDuration:40,dps:1};
const BR=()=>G.mode&&G.mode!=='waves'&&G.mode!=='roam';
const grassAt=p=>{let m=0;for(const g of W.grass){const d=Math.hypot(g.x-p.x,g.z-p.z);if(d<g.r&&g.v>m)m=g.v}return m};
const alive=()=>bots.reduce((n,b)=>n+(b.dead?0:1),0)+(G.state==='play'?1:0);

// ---- what a bot's brain is allowed to ask about the world
const yOf=p=>Math.max(p.y||0,ground(p.x,p.z));
const view={me:null,time:0,zone,get aliveCount(){return isHunt()||isNet()?99:alive()},
  get actors(){const m=this.me;if(pl.air&&G.state==='play'&&!window.SPEC)return zs.filter(z=>!z.dead&&Math.hypot(z.x-m.x,z.z-m.z)<24); /* no fights until you have landed */
    const gang=ganging(m),L=bots.filter(b=>!b.dead&&!(b.net&&(b.safe||b.away))&&(!gang||b===hunt.lead||Math.hypot(b.x-m.x,b.z-m.z)<6));if(G.state==='play'&&!gone()&&!(m.truce>E.time)&&!(isNet()&&(pl.safe>0||net.menu)))L.push(you);for(const z of zs)if(!z.dead&&Math.hypot(z.x-m.x,z.z-m.z)<24)L.push(z);return L},
  canSee:(a,ha,b,hb)=>clearLine(a.x,(a===view.me?.pos?a.y:yOf(a))+ha,a.z,b.x,yOf(b)+hb,b.z),
  coverNear(p,r){const o=[],R=Math.ceil(r/16),i=p.x>>4,j=p.z>>4;for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++){const l=W.cg.get((i+a)+','+(j+b));if(l)for(const c of l)if(Math.hypot(c.x-p.x,c.z-p.z)<r+c.radius)o.push(c)}return o},
  concealmentAt:grassAt,lootNear:(p,r)=>W.pool.filter(l=>!l.hide&&l.kind!=='armor'&&l.y<ground(l.x,l.z)+1&&Math.hypot(l.x-p.x,l.z-p.z)<r).map(l=>({id:l.id,pos:{x:l.x,y:l.y,z:l.z},kind:l.kind}))};
function noise(id,p,kind,r){const T=sideOf(p);for(const b of bots)if(!b.dead&&b.id!==id&&!(T!==undefined&&b.team===T)&&Math.hypot(b.x-p.x,b.z-p.z)<r)b.brain.hear({id,pos:{x:p.x,y:p.y,z:p.z},kind});if(kind==='shot')for(const z of zs)if(!z.dead&&!z.tg&&Math.hypot(z.x-p.x,z.z-p.z)<85)z.noise={x:p.x+rnd(-4,4),z:p.z+rnd(-4,4)}}

const OUT=[['kurta',[[.42,.39,.33],[.30,.17,.07],[.08,.13,.20],[.20,.07,.06],[.33,.27,.16]],[[.45,.42,.36],[.12,.11,.10]],[[.24,.06,.04],[.32,.15,.04],[.06,.12,.10]]],['vest',[[.13,.15,.10],[.20,.18,.14],[.09,.12,.17]],[[.15,.14,.10],[.07,.08,.10]],[[.05,.055,.045],[.09,.075,.05]]],['coat',[[.24,.14,.075],[.10,.085,.07],[.30,.22,.13]],[[.07,.10,.17],[.13,.10,.07]],[[.12,.065,.03],[.20,.13,.07]]]];
function makeBot(i,x,z,ai){const o=OUT[i%3],y=ground(x,z);const b={id:'bot'+i,name:NAMES[(i*7+G.nm)%NAMES.length],x,y,z,yaw:rnd(-3,3),vx:0,vz:0,k:'human',s:1,mesh:meshes[o[0]],ph:rnd(6),t:rnd(9),st:0,hx:0,hz:0,atk:0,arm:.5,lean:0,sp:6,dead:0,fall:1,bones:new Float32Array(204),J:null,
    pal:new Float32Array([...pick([[.30,.19,.125],[.38,.255,.18],[.21,.13,.085],[.44,.31,.235]]),...pick(o[1]),...pick(o[2]),...pick(o[3])]),seed:new Float32Array([rnd(),rnd(),.75,.10]),
    pos:{x,y,z},vel:{x:0,z:0},stance:'stand',hp:MODE[G.mode].hp,maxHp:MODE[G.mode].hp,ammo:30,mag:30,reserve:60,meds:1,busy:false,firing:false,camo:0,dug:0,job:null,jobT:0,cd:0,acc:0,sv:0,rd:0,aimP:0,kills:0,path:null,goal:null,repath:0,stuck:0,sx:x,sz:z};
  b.brain=new AI.EnemyBrain({id:b.id,difficulty:SKILL[ai]});b.brain.team=undefined;return b}

function botMove(b,cmd,dt){let want=null;const m=cmd.moveTo;
  if(m){const dx=m.x-b.x,dz=m.z-b.z,d=Math.hypot(dx,dz);if(d>.05){b.repath-=dt;const g=b.goal;if(!g||Math.hypot(g.x-m.x,g.z-m.z)>(d>25?4:1.2)||(b.repath<0&&!b.path?.length)){const a=cell(b.x,b.z),c=openCell(m.x,m.z);if(d<14&&a>=0&&!W.block[a]&&c>=0&&walkable(a,c)){b.path=[d<2.5&&c===cell(m.x,m.z)?{x:m.x,z:m.z}:cellPos(c)];b.goal={x:m.x,z:m.z};b.repath=.5}
        else if(pathTok>0){pathTok--;b.path=findPath(b.x,b.z,m.x,m.z)||[];b.goal={x:m.x,z:m.z};b.repath=1.5+rnd(.8);if(b.path.goal&&Math.hypot(b.path.goal.x-m.x,b.path.goal.z-m.z)>.9&&b.brain.spot===m)b.brain.spot={...(b.path.full?b.path.goal:b.path.length?b.path[b.path.length-1]:b.pos)}}}
      while(b.path&&b.path.length&&Math.hypot(b.path[0].x-b.x,b.path[0].z-b.z)<(b.path.length>1?.45:.12))b.path.shift();
      if(b.path&&b.path.length){const q=b.path[0],l=Math.hypot(q.x-b.x,q.z-b.z)||1;want=[(q.x-b.x)/l,(q.z-b.z)/l,l]}}}else{b.goal=null;b.path=null}
  const v=AI.BODY[b.stance][cmd.pace]*(b.busy?.6:1)*(isHunt()?b.fast||1:1);let tx=0,tz=0;if(want){const s=Math.min(v,want[2]/Math.max(dt,.03));tx=want[0]*s;tz=want[1]*s}
  b.vx=damp(b.vx,tx,14,dt);b.vz=damp(b.vz,tz,14,dt);const ox=b.x,oz=b.z,nx=b.x+b.vx*dt,nz=b.z+b.vz*dt;if(ground(nx,b.z)-b.y<1.15)b.x=nx;if(ground(b.x,nz)-b.y<1.15)b.z=nz;pushOut(b,.27,b.y,1.6,.52);b.x=clamp(b.x,-LIM.x,LIM.x);b.z=clamp(b.z,LIM.z0,LIM.z1);
  const g=floorAt(b.x,b.z,b.y,.55,.1);b.y=g>b.y?damp(b.y,g,14,dt):Math.max(g,b.y-dt*7);b.vel.x=(b.x-ox)/dt;b.vel.z=(b.z-oz)/dt;b.pos.x=b.x;b.pos.y=b.y;b.pos.z=b.z;b.ph+=Math.hypot(b.x-ox,b.z-oz)*(b.stance==='stand'?2.3:3.2);
  if(want){b.stuck+=dt;if(b.stuck>1.4){if(Math.hypot(b.x-b.sx,b.z-b.sz)<.35){b.snag=(b.snag||0)+1;b.goal=null;b.path=null;b.brain.spot=null;b.brain.peek=null;b.brain.flankSide*=-1;const c=openCell(b.x+rnd(-2,2),b.z+rnd(-2,2),4);if(c>=0){const p=cellPos(c);b.path=[p];b.goal=m?{x:m.x,z:m.z}:null;b.repath=.8}}b.stuck=0;b.sx=b.x;b.sz=b.z}}else{b.stuck=0;b.sx=b.x;b.sz=b.z}}

function botFire(b,cmd){b.ammo--;b.cd=.1;if(b.q)b.n++;const e=[b.x,b.y+AI.BODY[b.stance].eye,b.z],cp=Math.cos(cmd.pitch),d=[Math.sin(cmd.yaw)*cp,Math.sin(cmd.pitch),Math.cos(cmd.yaw)*cp];noise(b.id,b,'shot',150);b.flash=1;
  const cap=(o,h,w)=>raySphereCaps(e,d,[o.x,o.y+w,o.z],[o.x,o.y+Math.max(h*2-w,w+.01),o.z],w);let best=140,hit=null;for(const o of bots)if(o!==b&&!o.dead&&!sameSide(o,b)){const B=AI.BODY[o.stance],t=cap(o,B.h,B.w);if(t&&t<best){best=t;hit=o}}for(const o of zs)if(!o.dead){const t=cap(o,.9*o.s,.27*o.s);if(t&&t<best){best=t;hit=o}}
  if(G.state==='play'&&!gone()&&!mate(b)){const t=cap(pl,pl.crouch>.5?.58:.88,.27);if(t&&t<best){best=t;hit=you}}
  const w=rayW(e,d,best);if(w){hit=null;best=w.t}const p=[e[0]+d[0]*best,e[1]+d[1]*best,e[2]+d[2]*best],dp=Math.hypot(b.x-pl.x,b.z-pl.z);
  crowdPanic(b.x,b.z,'shot',false);if(dp<170){snd.far(b.x,b.z,dp);if(!mate(b))shots.push({x:b.x,z:b.z,t:1.3});if(shots.length>24)shots.shift()}
  if(dp<95){const m=b.muz||e;part({x:m[0],y:m[1],z:m[2],l:.05,s0:.22,s1:.3,r:11,gc:6,b:2.4,a:.9,k:2,dr:0});if(best>5&&Math.random()<.6)tracers.push({f:m,d:norm([p[0]-m[0],p[1]-m[1],p[2]-m[2]]),L:Math.hypot(p[0]-m[0],p[1]-m[1],p[2]-m[2]),t:0})}
  if(w){const near=Math.hypot(p[0]-pl.x,p[2]-pl.z);if(near<45){impact(w.p,w.n,w.mat);if(near<4)snd.whiz(p[0],p[2])}if(w.b&&w.b.brk)brkHit(w.b.brk,20,b,w.p);else if(w.b&&w.b.gas){w.b.gas.hp-=20;if(w.b.gas.hp<=0)explode(w.b.gas,b)}return}
  if(!hit)return;const dist=Math.hypot(hit===you?pl.x-b.x:hit.x-b.x,hit===you?pl.z-b.z:hit.z-b.z);if(hit===you){const H=helpLv(),n=E.time-(b.first||-99);if(n>6)b.first=E.time;if(E.time-b.first<[.3,.6,.9][H]*(isVs()?nbSkill().first:1)&&Math.random()<.8){if(dist>4)snd.whiz(pl.x+rnd(-2,2),pl.z+rnd(-2,2));return}pl.lastBot=b;if(isNet()){net.lastBy=b.id;net.lastT=nowMs();net.lastH=false}hurtP(MODE[G.mode].dmg*(dist<8?1.15:1)*(isHunt()?(b.pow||1)*pl.soft:1),b.x,b.z,b.name);b.brain.dealt({id:'you',amount:MODE[G.mode].dmg});return}
  if(Math.hypot(p[0]-pl.x,p[2]-pl.z)<60)blood(p,d,5);if(hit.brain){hurtBot(hit,24*(isHunt()?b.pow||1:1),d,b);b.brain.dealt({id:hit.id,amount:24})}else{hurtZ(hit,34,d,false,'bot');b.brain.dealt({id:hit.id,amount:34});if(hit.dead){died(hit.id);if(isHunt())b.carry+=gain(6)}}}
const died=id=>{for(const b of bots)b.brain.died(id)};
function hurtBot(b,dmg,d,by,head){if(b.net)return by===you?netHit(b,dmg,d,head):by&&by.q&&!by.net&&!b.q?nbShoots(by,b):undefined;if(b.dead)return;b.hp-=dmg;mindHurt(b,by);const lx=d[0]*Math.cos(b.yaw)-d[2]*Math.sin(b.yaw),lz=d[0]*Math.sin(b.yaw)+d[2]*Math.cos(b.yaw);b.hx=-lx;b.hz=lz;b.st=Math.min(1,b.st+.5);if(by&&by.pos)b.brain.hurt({fromId:by.id,fromPos:by.pos,amount:dmg});
  if(b.hp<=0)killBot(b,by,d,head)}
function killBot(b,by,d,head){mindKill(b,by);const left=alive();b.dead=.001;b.hp=0;b.gunM=null;b.firing=false;b.fall=Math.random()<.5?1:-1;b.push=1.4;b.pd=d||[0,0,0];b.k='walk';died(b.id);if(Math.hypot(b.x-pl.x,b.z-pl.z)<70)snd.thud(b.x,b.z);
  const K=loot().kill;if(Math.random()<K.ammo||(by===you&&gun.mag+gun.res<20))drop('ammo',b.x+rnd(-.5,.5),b.z+rnd(-.5,.5),b.y);if(Math.random()<K.med)drop('med',b.x+.9,b.z+.3,b.y);if(Math.random()<K.armor)drop('armor',b.x-.8,b.z-.4,b.y);
  if(isNet())return nbKilled(b,by,head);if(by===you)crowdHelp(b.x,b.z);if(isHunt()){if(by===you){G.kills++;if(head)G.heads++}huntKill(b,by);return}if(by===you){G.kills++;earn(30+(head?15:0));if(head)G.heads++;const pts=300+(head?100:0);G.score+=pts;snd.kill();feed((head?'Headshot: ':'You took out ')+b.name,pts);killCard(b.name,[['Kill',300],head&&['Headshot',100]])}else line(by&&by.name?`${by.name} took out ${b.name}`:by==='zone'?`${b.name} was caught outside the zone`:`${b.name} was overrun`);if(by&&by.kills!==undefined&&by!==you)by.kills++;
  hudK='';if(G.state==='play'){const n=left-1;if(n===1)win();else if(n===3||n===5)say(n+' left','',1.8)}}
function line(t){const f=$('feed'),d=document.createElement('p');d.className='q';d.textContent=t;f.prepend(d);while(f.children.length>4)f.lastChild.remove();setTimeout(()=>d.remove(),3000)}

function botsTick(dt){pathTok=2;if(isNet())netBodies(dt);view.time=E.time;you.pos.x=pl.x;you.pos.y=pl.y;you.pos.z=pl.z;you.vel.x=pl.vx;you.vel.z=pl.vz;you.yaw=Math.atan2(Math.sin(pl.yaw+Math.PI),Math.cos(pl.yaw+Math.PI));you.stance=pl.crouch>.5?'crouch':'stand';you.hp=pl.hp;you.firing=gun.flash>.05;you.camo=isHunt()?-1.6*glow(au.carry)+(1-glow(au.carry))*AI.camoLevel(you.stance,grassAt(pl))*.6:AI.camoLevel(you.stance,grassAt(pl)); /* a bright aura is easy to spot, from far away */
  for(const z of zs){if(!z.pos){z.id='z'+(kid++);z.pos={x:0,y:0,z:0};z.vel={x:0,z:0};z.stance='stand';z.camo=0;z.firing=false}z.pos.x=z.x;z.pos.y=z.y;z.pos.z=z.z;z.vel.x=z.vx;z.vel.z=z.vz}
  const order=bots.slice();for(const b of order){if(b.dead){b.dead+=dt;b.t+=dt;if(b.push>0){b.x+=b.pd[0]*b.push*dt;b.z+=b.pd[2]*b.push*dt;b.push-=dt*7;pushOut(b,.3,b.y,1,.3)}if(b.dead<1.2||Math.hypot(b.x-pl.x,b.z-pl.z)<60)poseZ(b);if(b.dead>40)b.sink=(b.dead-40)*.1;continue}
    if(b.net)continue;
    if(frozen()){b.t+=dt;b.vel.x=b.vel.z=b.vx=b.vz=0;b.rd=0;b.firing=false;poseH(b);continue}
    if(b.dummy){b.t+=dt;b.st=Math.max(0,b.st-dt*4);b.yaw=Math.atan2(pl.x-b.x,pl.z-b.z);b.rd=0;poseH(b);continue}
    const dp=Math.hypot(b.x-pl.x,b.z-pl.z);b.acc+=dt;b.t+=dt;b.cd-=dt;b.st=Math.max(0,b.st-dt*4);b.flash=0;const step=dp<60?0:dp<120?.033:.06;if(b.acc>=step){const h=Math.min(b.acc,.12);b.acc=0;view.me=b;const cmd=b.brain.update(h,b,view);b.cmd=cmd;b.stance=cmd.stance;
      let tn=cmd.yaw-b.yaw;tn=Math.atan2(Math.sin(tn),Math.cos(tn));const on=Math.abs(tn)<8*h+.03;b.yaw=on?cmd.yaw:b.yaw+Math.sign(tn)*8*h;b.yaw=Math.atan2(Math.sin(b.yaw),Math.cos(b.yaw));b.aimP=damp(b.aimP,cmd.pitch,14,h);
      botMove(b,cmd,h);const sp=Math.hypot(b.vel.x,b.vel.z);b.dug=sp<.15&&b.stance==='prone'&&cmd.camouflage?Math.min(1,b.dug+h/4):0;b.camo=isHunt()?-1.6*glow(b.carry):AI.camoLevel(b.stance,grassAt(b),b.dug);
      const w=cmd.action==='reload'&&b.reserve>0&&b.ammo<b.mag?'reload':cmd.action==='heal'&&b.meds>0?'heal':null;if(b.job!==w&&!(b.job==='reload'&&!cmd.fire)){b.job=w;b.jobT=0;if(w==='reload'&&dp<18)snd.click(1500,.12)}b.busy=!!b.job;if(b.job&&(b.jobT+=h)>=(b.job==='reload'?2.2:4)){if(b.job==='reload'){const n=Math.min(b.mag-b.ammo,b.reserve);b.ammo+=n;b.reserve-=n}else{b.meds--;b.hp=Math.min(b.maxHp,b.hp+60)}b.job=null;b.busy=false}
      if(cmd.action==='loot'){const l=W.pool.find(l=>l.id===cmd.lootId&&!l.hide&&Math.hypot(l.x-b.x,l.z-b.z)<2.2);if(l){l.hide=true;if(l.kind==='ammo')b.reserve+=loot().per;else b.meds++}}
      b.stepT=(b.stepT||0)+h;if(sp>1&&b.stepT>.45){b.stepT=0;const r=b.stance==='stand'?(sp>4?40:18):6;noise(b.id,b,'step',r);if(dp<r*.8)snd.bstep(b.x,b.z,sp>4)}
      b.firing=cmd.fire&&!b.busy&&b.ammo>0&&on;if(b.firing&&b.cd<=0)botFire(b,cmd);
      b.rd=damp(b.rd,cmd.moveTo&&cmd.pace==='run'?1:0,8,h);b.sv=damp(b.sv,b.stance==='prone'?2:b.stance==='crouch'?1:0,7,h)}
    if(b.dead)continue;if(zone.on&&Math.hypot(b.x-zone.x,b.z-zone.z)>zone.radius){b.hp-=zone.dps*dt;if(b.hp<=0){killBot(b,'zone');continue}}
    if(dp<130)poseH(b)}
  for(const s of shots)s.t-=dt;shots=shots.filter(s=>s.t>0)}

// ---- the rifle pose: legs from the walk cycle, arms solved to the grip and handguard
const mv3=(r,a)=>[r[0]*a[0]+r[1]*a[1]+r[2]*a[2],r[3]*a[0]+r[4]*a[1]+r[5]*a[2],r[6]*a[0]+r[7]*a[1]+r[8]*a[2]];
function arc(a,b){const c=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2],k=1/(1+Math.max(d,-.999));return[c[0]*c[0]*k+d,c[0]*c[1]*k-c[2],c[0]*c[2]*k+c[1],c[1]*c[0]*k+c[2],c[1]*c[1]*k+d,c[1]*c[2]*k-c[0],c[2]*c[0]*k-c[1],c[2]*c[1]*k+c[0],c[2]*c[2]*k+d]}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],len=a=>Math.hypot(a[0],a[1],a[2]);
const AL=[5,8].map(i=>({u:norm(sub(J[i+1],J[i])),f:norm(sub(J[i+2],J[i+1])),a:len(sub(J[i+1],J[i])),b:len(sub(J[i+2],J[i+1]))}));
function poseH(b){const pr=clamp(b.sv-1,0,1),cr=clamp(b.sv,0,1)*(1-pr),sp=Math.hypot(b.vel.x,b.vel.z),mv=clamp(sp/2.2,0,1),run=clamp((sp-3)/3,0,1),ph=b.ph,s=Math.sin(ph),A=mix(.42,.82,run)*mv*(1-cr*.4),th=.99*cr,p=[];for(let i=0;i<17;i++)p.push([0,0,0]);
  // walking sideways or back while aiming: swing the legs along the real direction
  const f=[Math.sin(b.yaw),Math.cos(b.yaw)],dir=sp>.3?(b.vel.x*f[0]+b.vel.z*f[1])/sp:1;
  p[0]=[.03+run*.10,s*.07*mv,0];p[1]=[.10+cr*.14+run*.12-pr*.28,-.18*(1-pr),0];p[2]=[.06+cr*.08-pr*.32,-.20*(1-pr)-s*.05*mv,0];p[3]=[-.05-pr*.35,.16*(1-pr),0];p[4]=[-.16-cr*.2-pr*.45-b.aimP*.6,.2*(1-pr),-.06];
  if(b.st>0){p[1][0]-=b.hz*.4*b.st;p[2][2]+=b.hx*.3*b.st;p[4][0]-=b.hz*.4*b.st}
  for(const[o,q,sg]of[[11,0,1],[14,Math.PI,-1]]){const sn=Math.sin(ph+q)*dir,k=Math.max(0,Math.cos(ph+q)*dir);p[o]=[-sn*A-th-run*.12*mv+(cr*(sg>0?-.25:.25)),0,sg*(.05+pr*.16)];p[o+1]=[2*th+mix(.65,1.25,run)*k*mv+.05+run*.1,0,0];p[o+2]=[-th-.05+pr*1.0,0,0]}
  const Y=eul3(0,b.yaw,0),root=m3(Y,eul3(pr*1.42,0,0)),py=mix(.085+.865*Math.cos(th),.16,pr)+Math.abs(Math.cos(ph))*.04*mv*(1-pr)-.02,lz=-pr*.62,R=[],T=[],o=b.bones;
  const put=(i,r,t)=>{R[i]=r;T[i]=t;const q=J[i];for(let k=0;k<3;k++){const n=i*12+k*4;o[n]=r[k*3];o[n+1]=r[k*3+1];o[n+2]=r[k*3+2];o[n+3]=t[k]-(r[k*3]*q[0]+r[k*3+1]*q[1]+r[k*3+2]*q[2])}};
  const kid=i=>{const a=PAR[i],d=mv3(R[a],sub(J[i],J[a]));return[T[a][0]+d[0],T[a][1]+d[1],T[a][2]+d[2]]};
  put(0,m3(root,eul3(...p[0])),[b.x+Y[2]*lz,b.y+py,b.z+Y[8]*lz]);for(const i of[1,2,3,4,11,12,13,14,15,16])put(i,m3(R[PAR[i]],eul3(...p[i])),kid(i));
  const lo=b.rd*(1-pr),job=b.job==='reload'?1:0,off=mv3(R[2],[-.125,.10,.125]),P0=[T[2][0]+off[0],T[2][1]+off[1]-lo*.10,T[2][2]+off[2]],rc=(b.cd>.05?.02:0);
  const GMt=M4.chain(M4.tr(P0[0]-f[0]*rc,P0[1],P0[2]-f[1]*rc),M4.ry(b.yaw+lo*.75+job*.3),M4.rx(-b.aimP*(1-lo)+lo*.45-job*.25),M4.rz(job*.3),M4.sc(RAW,RAW,RAW),M4.tr(-.33,-8.8,8.2));b.gunM=M4.mul(GMt,SKEW);b.muz=M4.pt(b.gunM,MUZ);
  const heal=b.job==='heal'?1:0;[[5,job?[1.2,-1+Math.sin(b.t*9)*2,12]:[.9,7,15.5],1],[8,[-.9,3.2,1.6],-1]].forEach(([i,g,sg],q)=>{const S0=kid(i),L=AL[q],t=M4.pt(b.gunM,g);if(heal&&q===0)t[1]-=.12;let v=sub(t,S0),d=len(v);const mx=(L.a+L.b)*.995;if(d>mx){v=v.map(x=>x*mx/d);d=mx}const u=v.map(x=>x/d),x=(L.a*L.a-L.b*L.b+d*d)/(2*d),h=Math.sqrt(Math.max(0,L.a*L.a-x*x));let pole=[Y[0]*sg*.55,-1,Y[6]*sg*.55];const k=pole[0]*u[0]+pole[1]*u[1]+pole[2]*u[2];pole=norm([pole[0]-u[0]*k,pole[1]-u[1]*k,pole[2]-u[2]*k]);
    const El=[0,1,2].map(n=>S0[n]+u[n]*x+pole[n]*h),W1=[0,1,2].map(n=>S0[n]+v[n]);put(i,m3(arc(mv3(Y,L.u),norm(sub(El,S0))),Y),S0);const r2=m3(arc(mv3(Y,L.f),norm(sub(W1,El))),Y);put(i+1,r2,El);put(i+2,r2,W1)});
  b.J=T;const h=R[4];b.head=[T[4][0]+h[1]*.12+h[2]*.01,T[4][1]+h[4]*.12+h[5]*.01,T[4][2]+h[7]*.12+h[8]*.01]}

// ---- zone
function pickNext(){const z=zone,r=z.radius<14?0:z.radius*.58;let x=z.x,y=z.z,ok=false;
  // the next circle always fits inside this one, on open ground you can walk to
  for(let i=0;i<200&&!ok;i++){const a=rnd(6.283),o=(z.radius-r)*Math.sqrt(Math.random())*(i<120?.85:.5);x=z.x+Math.sin(a)*o;y=z.z+Math.cos(a)*o;const c=cell(x,y);ok=Math.abs(x)<118&&y<-52&&y>-262&&c>=0&&!W.block[c]&&!W.dead[c]}
  if(!ok){x=clamp(z.x,-118,118);y=clamp(z.z,-262,-52)}z.next={x,z:y,radius:r}}
function zoneTick(dt){const z=zone;if(!z.on)return;z.shrinkStartsIn-=dt;if(z.shrinkStartsIn<=0){if(!z.from){z.from={x:z.x,z:z.z,radius:z.radius};say('Zone is closing','',1.8);snd.wave()}const t=Math.min(1,-z.shrinkStartsIn/z.shrinkDuration);for(const k of['x','z','radius'])z[k]=mix(z.from[k],z.next[k],t);if(t===1){z.from=null;z.shrinkStartsIn=36;z.shrinkDuration=28;z.dps*=MODE[G.mode].zg;pickNext();placeBanks()}}
  if(G.state==='play'&&!gone()){const out=Math.hypot(pl.x-z.x,pl.z-z.z)>z.radius;pl.out=out;if(out){pl.zt=(pl.zt||0)+dt;pl.hp-=z.dps*dt;pl.since=0;if(pl.zt>.9){pl.zt=0;snd.hurt();pl.hurt=Math.min(1,pl.hurt+.3);hudK=''}if(pl.hp<=0){pl.hp=0;pl.killer='the zone';over()}}}}

// ---- match
function clearMatch(){RM.stop();you.team=undefined;bots=[];zs=[];parts=[];shells=[];tracers=[];shots=[];E.dec.n=0;decN=0;for(const c of W.pool)c.hide=true;for(const g of W.gas){g.hide=false;g.b.off=false;g.hp=45}brkReset();crowdReset();pl.dirs=[]}
function spread(n,min,pts=[]){const o=[];for(let t=0;o.length<n&&t<9000;t++){const x=rnd(-138,138),z=rnd(-282,-44),c=cell(x,z);if(W.block[c]||W.dead[c])continue;const m=min*(1-t/9000);if([...o,...pts].every(p=>Math.hypot(p.x-x,p.z-z)>m))o.push(cellPos(c))}return o}
function startMatch(mode){const M=MODE[mode];G.mode=mode;G.nm=Math.floor(rnd(20));clearMatch();view.me=null;
  Object.assign(G,{state:'play',wave:0,score:0,kills:0,heads:0,shots:0,hits:0,total:M.n,place:0,won:false});const a=spread(1,0)[0];
  Object.assign(pl,{x:a.x,y:88,z:a.z,vy:0,yaw:Math.atan2(a.x,a.z+150),pitch:-.55,hp:100,armor:0,meds:M.meds,heal:0,vx:0,vz:0,hurt:0,since:9,shake:0,camY:0,die:0,crouch:0,duck:false,run:0,air:true,ground:false,out:false,killer:'',zt:0});Object.assign(gun,{mag:MAG,res:M.res,cd:0,ads:0,adsOn:false,rel:0,rp:0,ry:0,draw:1,spr:0,flash:0});
  Object.assign(zone,{on:true,x:0,z:-150,radius:212,next:null,from:null,shrinkStartsIn:M.wait,shrinkDuration:42,dps:1.2});pickNext();
  spread(M.n-1,mode==='hard'?42:55,[a]).forEach((p,i)=>bots.push(makeBot(i+Math.floor(G.nm/3)*3,p.x,p.z,M.ai)));bots.forEach((b,i)=>{b.id='bot'+i;b.brain.id=b.id});mindStart();
  // zombies guard the busy places
  const hot=[[-95,-165],[-75,-205],[-110,-228],[10,-100],[-60,-100],[70,-98],[84,-190],[84,-240],[44,-262],[-30,-70],[40,-52]];for(let i=0;i<M.z;i++){const h=hot[i%hot.length],c=openCell(h[0]+rnd(-14,14),h[1]+rnd(-9,9),12);if(c<0)continue;const p=cellPos(c);if(Math.hypot(p.x-a.x,p.z-a.z)<14)continue;addZ(p,i%7===6&&mode!=='easy'?'brute':Math.random()<(mode==='hard'?.35:.2)?'run':'walk',M.zs)}
  G.zcap=M.z;G.zt=20;
  scatterLoot(LOOT[mode],a);
  au.carry=au.banked=au.lost=0;placeBanks();$('marks').innerHTML='';$('dirs').innerHTML='';$('feed').innerHTML='';show('');say('Drop in',`${M.n} players. Last one standing wins.`,4);hudK='';E.shadowDirty=true}
// Easy mode never leaves you empty: a box lands close by when you are nearly out
function mercy(dt){G.mt=(G.mt||0)-dt;if((G.mode!=='easy'&&G.mode!=='aura')||G.mt>0||pl.air||G.state!=='play'||G.bench||gun.mag+gun.res>=20)return;G.mt=18;if(W.pool.some(l=>!l.hide&&l.kind==='ammo'&&Math.hypot(l.x-pl.x,l.z-pl.z)<18&&l.y<ground(l.x,l.z)+1))return;for(let i=0;i<40;i++){const a=rnd(6.283),r=rnd(5,11),c=cell(pl.x+Math.cos(a)*r,pl.z+Math.sin(a)*r);if(c<0||W.block[c]||W.dead[c])continue;const p=cellPos(c),q=findPath(pl.x,pl.z,p.x,p.z,4000);if(q&&q.full){drop('ammo',p.x,p.z,p.y);snd.pick();line('Ammo dropped near you');return}}}
function matchTick(dt){zoneTick(dt);if(isNet())return netTick(dt);mercy(dt);if(isHunt())return huntTick(dt);G.zt-=dt;if(G.zt<0){G.zt=14;if(zs.filter(z=>!z.dead).length<G.zcap*Math.min(1,zone.radius/90)){const L=spread(8,0).filter(p=>Math.hypot(p.x-zone.x,p.z-zone.z)<zone.radius-4&&[pl,...bots.filter(b=>!b.dead)].every(q=>Math.hypot(q.x-p.x,q.z-p.z)>34));if(L[0])addZ(L[0],Math.random()<.3?'run':'walk',MODE[G.mode].zs)}}}
function win(){if(G.state!=='play'||G.bench||isHunt())return;G.won=true;G.place=1;G.score+=1000;auraEnd(true);finish(1700)}
function finish(ms){G.state='over';gun.adsOn=false;fireHeld=false;$('ads').classList.remove('on');const key='best-'+G.mode,o=store.get(key,{place:99,kills:0,wins:0});const n={place:Math.min(o.place,G.place),kills:Math.max(o.kills,G.kills),wins:o.wins+(G.won?1:0)};store.set(key,n);if(document.exitPointerLock&&document.pointerLockElement)document.exitPointerLock();
  setTimeout(()=>{if(G.state!=='over')return;$('oT').textContent=G.won?'Last one standing':'Knocked out';$('oWave').textContent='#'+G.place;$('oWaveL').textContent='of '+G.total;$('oScore').textContent=G.score.toLocaleString();$('oKills').textContent=G.kills;$('oHead').textContent=G.heads;$('oAcc').textContent=(G.shots?Math.round(G.hits/G.shots*100):0)+'%';$('oAura').textContent=auraLine();$('oBest').textContent=(G.won?'':`Taken out by ${pl.killer||'the infected'}. `)+`${MODE[G.mode].name}: ${n.wins} ${n.wins===1?'win':'wins'}, best place #${n.place}, most kills ${n.kills}`;show('over')},ms)}

// ---- minimap
let mapC=null,mapBig=false,mapT=0;
// how the small map is drawn. f: 1 puts +x on the right, -1 on the left. s: metres across the big map, cz: its middle, h: height of the picture
const MV={f:1,s:320,cz:-144,h:320};
function bakeMap(){const S=2,c=mapC=document.createElement('canvas');c.width=640;c.height=640;const x=c.getContext('2d'),X=v=>(v+160)*S,Z=v=>(-v+16)*S;/* north (river) up */const F=(a,b,w,h,f)=>{x.fillStyle=f;x.fillRect(X(a),Z(b),w*S,h*S)};F(-160,16,320,320,'#a88d63');F(-160,16,320,20,'#4d6a6a');F(-160,-4,320,37,'#c9ab77');F(-160,-57,320,4,'#5f564c');F(-160,-70,320,8,'#8a7250');F(-160,-130.5,320,9,'#5b5652');F(79.5,-139,9,147,'#5b5652');F(21,-245,46,34,'#8d877c');
  for(const g of W.grass){x.fillStyle='#7c8a45';x.beginPath();x.arc(X(g.x),Z(g.z),g.r*S,0,7);x.fill()}for(const b of W.boxes){if(b.gas||b.y1-ground(b.x,b.z)<1.3||b.y0>ground(b.x,b.z)+2)continue;x.save();x.translate(X(b.x),Z(b.z));x.rotate(b.big||b.hx>3?-Math.atan2(b.s,b.c)*-1:0);x.fillStyle=b.big?'#5a3324':b.mat==='metal'?'#6d5a72':'#6b4a34';x.fillRect(-b.hx*S,-b.hz*S,b.hx*2*S,b.hz*2*S);x.restore()}}
function drawMap(dt){mapT-=dt;if(mapT>0)return;mapT=.09;const c=$('map'),d=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(!w)return;if(c.width!==Math.round(w*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.fillStyle='#3d2c20';x.fillRect(0,0,w,h);const k=mapBig?w/MV.s:w/130,cx=mapBig?0:pl.x,cz=mapBig?MV.cz:pl.z,X=v=>w/2+MV.f*(v-cx)*k,Z=v=>h/2-(v-cz)*k;x.drawImage(mapC,X(-160*MV.f),Z(16),320*k,MV.h*k);
  if(zone.on){x.save();x.beginPath();x.rect(0,0,w,h);x.arc(X(zone.x),Z(zone.z),Math.max(.1,zone.radius*k),0,6.3,true);x.fillStyle='#c81f1c55';x.fill();x.restore();x.lineWidth=2;x.strokeStyle='#ff5a40';x.beginPath();x.arc(X(zone.x),Z(zone.z),Math.max(.1,zone.radius*k),0,6.3);x.stroke();if(zone.next){x.strokeStyle='#fff';x.lineWidth=1.5;x.beginPath();x.arc(X(zone.next.x),Z(zone.next.z),Math.max(2,zone.next.radius*k),0,6.3);x.stroke();if(!mapBig&&Math.hypot(pl.x-zone.next.x,pl.z-zone.next.z)>zone.next.radius){x.setLineDash([4,4]);x.beginPath();x.moveTo(w/2,h/2);x.lineTo(X(zone.next.x),Z(zone.next.z));x.stroke();x.setLineDash([])}}}
  for(const s of shots){x.fillStyle=`rgba(255,60,40,${Math.min(1,s.t)})`;x.beginPath();x.arc(clamp(X(s.x),5,w-5),clamp(Z(s.z),5,h-5),4,0,7);x.fill()}
  for(const p of au.pts){const a=X(p.x),b=Z(p.z);x.save();x.translate(clamp(a,7,w-7),clamp(b,7,h-7));x.rotate(.785);x.fillStyle='#ffc23d';x.strokeStyle='#2a1710';x.lineWidth=1.5;x.fillRect(-4.5,-4.5,9,9);x.strokeRect(-4.5,-4.5,9,9);x.restore()}
  if(isHunt()&&au.pts[0]){const p=au.pts[0],a=clamp(X(p.x),9,w-9),b=clamp(Z(p.z),9,h-9),t='BANK';x.fillStyle='#ffc23d';x.beginPath();x.arc(a,b,7+Math.sin(E.time*4)*1.2,0,7);x.fill();x.lineWidth=2;x.strokeStyle='#2a1710';x.stroke();x.font=`600 ${mapBig?16:13}px Mukta,sans-serif`;x.textAlign='center';const tw=x.measureText(t).width/2+3,ty=b>h-26?b-13:b+21,tx=clamp(a,tw,w-tw);x.lineWidth=3.5;x.strokeText(t,tx,ty);x.fillStyle='#fff';x.fillText(t,tx,ty);x.textAlign='start'}
  kashiMap(x,X,Z,w,h,mapBig);
  for(const b of bots)if(!b.dead&&mate(b)){x.save();x.translate(clamp(X(b.x),6,w-6),clamp(Z(b.z),6,h-6));x.rotate(Math.PI-b.yaw+Math.PI);x.fillStyle='#5aa9ff';x.strokeStyle='#0b1c33';x.lineWidth=1.5;x.beginPath();x.moveTo(0,-7);x.lineTo(5,5);x.lineTo(-5,5);x.closePath();x.fill();x.stroke();x.restore()}
  for(const b of bots)if(!b.dead&&!mate(b)&&(b.spot>0||isHunt()&&b.carry>=40)){x.fillStyle=isHunt()&&b.carry>=40?'#ffc23d':'#ff6a3a';x.beginPath();x.arc(X(b.x),Z(b.z),4.5,0,7);x.fill()}
  if(!mapBig)for(const l of W.pool)if(!l.hide&&Math.hypot(l.x-pl.x,l.z-pl.z)<16){x.fillStyle=l.kind==='ammo'?'#ffd069':l.kind==='med'?'#fff':'#9cc7ff';x.fillRect(X(l.x)-2,Z(l.z)-2,4,4)}
  x.save();x.translate(X(pl.x),Z(pl.z));x.rotate(-pl.yaw+Math.PI);x.fillStyle='#fff';x.strokeStyle='#2a1710';x.lineWidth=1.5;x.beginPath();x.moveTo(0,-8);x.lineTo(5.5,6);x.lineTo(0,3);x.lineTo(-5.5,6);x.closePath();x.fill();x.stroke();x.restore()}
const auraLine=()=>au.banked||au.lost?`Aura banked ${au.banked}${au.lost?`, lost ${au.lost}`:''}. Total ${au.total.toLocaleString()}`:`No Aura this time. Total ${au.total.toLocaleString()}`;
