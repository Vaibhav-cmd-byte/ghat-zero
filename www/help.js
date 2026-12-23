// ---------------------------------------------------------------- help.js: spotting, aim help, tips, Aura, speed test
'use strict';
// How much help each mode gives. 2 = full (Easy), 1 = some, 0 = none. Settings can override it.
const HELP={easy:2,medium:1,hard:0,waves:1};
const helpLv=()=>opt.help==='auto'?HELP[G.mode]??1:+opt.help;
// brains for the modes that need gentler or sharper bots than the stock presets
const SKILL={easy:{react:.95,aimErr:.036,sight:.55,noise:.28,memory:5},medium:{react:.55,aimErr:.022,sight:.75,noise:.12,memory:10},hard:{react:.32,aimErr:.011,sight:.95,noise:.05,memory:18}};
const angTo=(p,c)=>{const dx=p[0]-c.pos[0],dy=p[1]-c.pos[1],dz=p[2]-c.pos[2],d=Math.hypot(dx,dy,dz)||1;return[Math.acos(clamp((dx*c.fwd[0]+dy*c.fwd[1]+dz*c.fwd[2])/d,-1,1)),d]};
const foes=()=>bots.length?bots.concat(zs):zs.slice();

// ---- spotting: who can I really see right now? Drives the glow, the markers and the aim help
let spotN=0;
function spotTick(dt){const H=helpLv(),c=camF;if(!c)return;spotN++;const L=foes();for(let i=0;i<L.length;i++){const z=L[i];if(z.dead){z.spot=0;z.vis=false;continue}z.spot=Math.max(0,(z.spot||0)-dt);
    if((spotN+i)%7===0||z.vis===undefined){const h=z.head||[z.x,z.y+1.5,z.z],[a,d]=angTo(h,c);z.d=d;z.vis=d<110&&a<1.15&&(clearLine(c.pos[0],c.pos[1],c.pos[2],h[0],h[1],h[2])||clearLine(c.pos[0],c.pos[1],c.pos[2],z.x,z.y+.9,z.z));
      if(z.vis){const near=z.brain?(H===2?85:60):(H===2?38:0),aimed=a<(gun.ads>.5?.05:.13);if(mate(z))z.spot=0;else if(z.net&&!z.net.bot&&!isVs())z.spot=.4;else if(H===2&&d<near||H===1&&d<near&&(aimed||z.cmd&&z.cmd.fire||z.net&&z.firing))z.spot=H===2?.5:1.6}}
    // rim light: warm for players, sick green for zombies, stronger while spotted
    const k=(H===2?.95:H===1?.6:.26)+(z.spot>0?.35:0),r=z.rim||(z.rim=new Float32Array(4));if(z.brain&&isHunt()&&z.carry>=20)r.set([2.4,1.5,.35,.7+.9*glow(z.carry)]);else if(mate(z))r.set([.25,.75,2.3,.95]);else if(z.brain)r.set([1.5,.62,.25,k]);else r.set([.55,1.35,.42,k*.9])}}
function marksTick(){const K=$('marks'),H=helpLv();let n=0;const used=[];if(BR()&&G.state==='play'&&(!gone()||isVs())&&(H>0||isVs())&&!mapBig)for(const z of foes().sort((a,b)=>(a.d||999)-(b.d||999))){const M8=mate(z);if(z.dead||!M8&&(!(z.spot>0)||!z.vis||!H||gone())||(isHunt()&&z===hunt.lead))continue;const m=camF.vp,h=z.head||[z.x,z.y+1.6,z.z],p=[h[0],h[1]+.36,h[2]],w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];if(w<.5)continue;const q=M4.pt(m,p),X=(q[0]/w*.5+.5)*innerWidth,Y=(.5-q[1]/w*.5)*innerHeight;if(X<0||X>innerWidth||Y<0||Y>innerHeight||isVs()&&Y<84&&Math.abs(X-innerWidth/2)<135)continue;
      let e=K.children[n];if(!e||e.tagName!=='DIV'){e=document.createElement('div');e.innerHTML='<b></b><u><s></s></u><i></i>';if(K.children[n])K.replaceChild(e,K.children[n]);else K.append(e)}n++;let t=M8?z.name:z.brain?`${z.name} ${Math.round(z.d)}m`:'';if(t){const m=mood(z);if(m)t=z.bkT>E.time?`${z.name}: ${m}`:`${t} · ${m}`}if(t){if(used.some(u=>Math.abs(u[0]-X)<(minds.on?150:92)&&Math.abs(u[1]-Y)<20))t='';else used.push([X,Y])}if(e.t!==t){e.t=t;e.firstChild.textContent=t}e.className=M8?z.vis?'mate':'mate far':z.brain?'bot':'zed';e.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`;if(z.brain)e.children[1].firstChild.style.transform=`scaleX(${clamp(z.hp/z.maxHp,0,1)})`}
  if(BR())while(K.children.length>n)K.lastChild.remove();
  // pointer to the closest player when nobody is in sight, so nobody wanders around lost
  if(isHunt())return;const N=$('near');let show=false;if(BR()&&!isHunt()&&G.state==='play'&&!gone()&&H>0){let b=null,bd=1e9;for(const z of bots){if(z.dead||mate(z))continue;const d=Math.hypot(z.x-pl.x,z.z-pl.z);if(d<bd){bd=d;b=z}}const seen=bots.some(z=>!z.dead&&!mate(z)&&z.vis&&z.d<85);marksTick.q=seen?0:(marksTick.q||0)+1;if(b&&!seen&&marksTick.q>(isDuel()?750:H===2?90:420)){show=true;const a=Math.atan2(b.x-pl.x,-(b.z-pl.z))+pl.yaw;$('nearA').style.transform=`rotate(${a}rad)`;const t=`${isVs()?'Nearest enemy':'Nearest player'} ${Math.round(bd/5)*5} m`;if(N.t!==t){N.t=t;$('nearT').textContent=t}}}if(N.hidden===show)N.hidden=!show}
// gentle pull towards a visible enemy near the crosshair (touch only)
function aimPull(dt,moving){if(!TOUCH||!opt.assist||G.state!=='play'||gone()||!camF)return;const H=helpLv(),ads=gun.ads>.5,cone=[.045,.085,.15][H]*(ads?.45:1),c=camF;let b=null,bs=1e9;for(const z of foes()){if(z.dead||!z.vis||mate(z)||z.d>(ads?100:60))continue;const p=z.J&&z.J[2]?[z.J[2][0],z.J[2][1]+.12,z.J[2][2]]:[z.x,z.y+1.2,z.z],[a,d]=angTo(p,c),lim=Math.max(cone,.45/d);if(a<lim&&a+d*.0008<bs){bs=a+d*.0008;b=p}}
  if(!b||!(moving||gun.trig))return;const dx=b[0]-c.pos[0],dy=b[1]-c.pos[1],dz=b[2]-c.pos[2];let y=Math.atan2(-dx,-dz)-(pl.yaw+gun.ry);y=Math.atan2(Math.sin(y),Math.cos(y));const p=Math.atan2(dy,Math.hypot(dx,dz))-(pl.pitch+gun.rp),k=1-Math.exp(-dt*([1.1,3,5.5][H]+(gun.trig?[1,2.5,5][H]:0)));pl.yaw+=y*k;pl.pitch=clamp(pl.pitch+p*k,-1.45,1.45)}
const fatShot=()=>TOUCH?[.015,.05,.10][helpLv()]:[0,.015,.04][helpLv()];

// ---- short tips, first Easy matches only
let tips=[],tipT=0,tipSeen=store.get('tips',{});
function tip(k,t,max=2){if(helpLv()<1||(tipSeen[k]||0)>=max||tips.some(q=>q[0]===k))return;tips.push([k,t])}
function tipTick(dt){tipT-=dt;const e=$('tip');if(tipT<=0){if(tips.length&&G.state==='play'&&!gone()&&msgT<=0){const[k,t]=tips.shift();tipSeen[k]=(tipSeen[k]||0)+1;store.set('tips',tipSeen);e.textContent=t;e.className='on';tipT=4.2}else if(e.className){e.className='';tipT=.6}}
  if(!BR()||G.state!=='play'||gone()||helpLv()<1)return;const T=TOUCH;if(!isHunt())tip('move',T?'Left thumb moves. Push it all the way up to sprint.':'WASD to move, Shift to sprint.');if(!isHunt()&&helpLv()===2)tip('mark','Players you can see get a name tag and an orange glow. Zombies glow green.');if(!isHunt()&&!isNet())tip('zone','White ring on the map: get inside it before the red zone closes.');
  if(gun.mag+gun.res<30&&!isNet())tip('ammo','Low on ammo. Yellow squares on the map are ammo boxes.',3);if(pl.hp<55&&pl.meds>0)tip('heal',T?'Tap the plus button to heal.':'Press H to heal.',3);if(!isHunt()&&au.carry>=40)tip('bank','You are carrying Aura. Stand in a gold light to bank it, or you lose it when you die.',3)}

// ---- Aura: earn by killing, bank it to keep it, die and lose what you carry
const GUNSKIN=[['Factory',0,[1,1,1]],['Desert',150,[1.75,1.35,.85]],['River blue',400,[.65,1.05,1.75]],['Saffron',800,[2.3,1.05,.35]],['Sindoor',1400,[2.3,.42,.32]],['Gold',2500,[3.2,2.3,.85]]];
const au={total:store.get('aura',0),skin:store.get('skin',0),carry:0,banked:0,lost:0,hold:0,pts:[]};if(!GUNSKIN[au.skin]||GUNSKIN[au.skin][1]>au.total)au.skin=0;
function earn(n){if(isHunt())n=gain(Math.round(n*.7));au.carry+=n;hudK=''}
function bank(n,why){if(n<=0)return;const old=au.total;au.total+=n;au.banked+=n;store.set('aura',au.total);hudK='';killCard('',[['Aura banked',n]]);if(isHunt()){burst(pl.x,pl.y,pl.z,30);chimes(392,5);if(hunt.gd)pop('+'+n,'banked')}feed(why||'Aura banked',n);snd.win();const u=GUNSKIN.find(s=>s[1]>old&&s[1]<=au.total);if(u)say('New gun skin: '+u[0],'Pick it from the menu',2.6)}
function placeBanks(){au.pts=[];au.hold=0;if(G.mode==='waves'){for(const[x,z]of[[4,-70],[-25,-46],[30,-54]]){const c=openCell(x,z);if(c>=0)au.pts.push(cellPos(c))}return}
  const z=zone.next&&zone.next.radius>6?zone.next:zone;for(let t=0;t<400&&au.pts.length<3;t++){const a=rnd(6.283),r=Math.sqrt(Math.random())*z.radius*.8,c=cell(clamp(z.x+Math.cos(a)*r,-140,140),clamp(z.z+Math.sin(a)*r,-282,-44));if(c<0||W.block[c]||W.dead[c])continue;let w=0;for(const o of[1,-1,320,-320])w+=W.block[c+o]||0;const p=cellPos(c);if(!w&&au.pts.every(q=>Math.hypot(q.x-p.x,q.z-p.z)>z.radius*.45))au.pts.push(p)}}
function auraTick(dt){let on=false;if(G.state==='play'&&!gone()&&au.carry>0&&(!hunt.gd||hunt.gd.s===4))for(const p of au.pts)if(Math.hypot(p.x-pl.x,p.z-pl.z)<(isHunt()?2.7:2.1)&&Math.abs(pl.y-p.y)<2.5){on=true;au.hold+=dt;if(au.hold>=bankTime()){const n=au.carry;au.carry=0;au.hold=0;bank(n)}}if(!on)au.hold=0;
  for(const p of au.pts)if(Math.hypot(p.x-pl.x,p.z-pl.z)<50&&Math.random()<dt*9){const a=rnd(6.283),r=rnd(.4,1.9);part({x:p.x+Math.cos(a)*r,y:p.y+.1,z:p.z+Math.sin(a)*r,vy:rnd(.7,1.9),dr:.1,l:rnd(1.2,2.4),s0:.03,s1:.008,r:8,gc:5,b:1.4,a:.9,k:2})}}
function auraEnd(won){au.lost=0;if(won){const n=au.carry+100;au.carry=0;bank(n,'Winner bonus, all banked')}else{au.lost=au.carry;au.carry=0}hudK=''}
function skinPanel(){const e=$('skins');$('auTot').textContent=au.total.toLocaleString();$('auM').textContent=au.total.toLocaleString();e.innerHTML='';GUNSKIN.forEach((s,i)=>{const b=document.createElement('button'),ok=au.total>=s[1];b.type='button';b.disabled=!ok;b.setAttribute('aria-pressed',i===au.skin);const c=s[2].map(v=>Math.round(255*Math.pow(clamp(v*.17,0,1),1/2.2)));b.innerHTML=`<i style="background:rgb(${c})"></i><b></b><span></span>`;b.children[1].textContent=s[0];b.children[2].textContent=ok?(i===au.skin?'Equipped':'Tap to equip'):`${s[1].toLocaleString()} Aura`;b.onclick=()=>{au.skin=i;store.set('skin',i);skinPanel()};e.append(b)})}

// ---- automatic quality: drop effects first, resolution last, so far enemies stay sharp
const STEPS=[q=>{q.atmos=false},q=>{q.grass=Math.min(q.grass,.35);q.gd=30;q.cull=Math.max(q.cull,.028);q.msaa=0},q=>{q.scale=.88},q=>{q.sd=512;q.pcf=0;q.cull=.036;q.lodk=.6},q=>{q.scale=.74},q=>{q.scale=.64;q.grass=.2}];
// Lite starts low already, so its steps go further down
const STEPS_L=[q=>{q.scale=.78},q=>{q.cull=.05;q.lodk=.22;q.gd=0;q.grass=0},q=>{q.scale=.66},q=>{q.scale=.54}],steps=()=>E.lite?STEPS_L:STEPS;
function applySteps(n){E.half=false;E.step=clamp(n,0,steps().length);const b=PRESET[E.lite?'lite':E.qk==='auto'?(TOUCH?'medium':'high'):E.qk];const q={...b,scale:E.qk==='auto'&&!E.lite?1:b.scale};q.ss=E.q.ss;q.tex=E.q.tex;q.sd=E.q.sd;for(let i=0;i<E.step;i++)steps()[i](q);q.sd=E.q.sd;E.q=q;E.dyn=1;targets.k=0;resize(true)}
let slow=0;
function pace(ms){E.fps=E.fps?E.fps*.93+1000/ms*.07:1000/ms;if(G.bench||opt.quality!=='auto')return;ft.push(ms);if(ft.length<50)return;ft.sort((a,b)=>a-b);const m=ft[32];ft=[];const lim=E.step<3?24:31;/* nothing left to lower and still not smooth: an even 30 looks better than a jumpy 40 */if(E.step>=steps().length&&m>19&&m<32)E.half=true;if(m>lim){if(++slow>=(m>38?1:2)&&E.step<steps().length){slow=0;applySteps(E.step+1);store.set(E.lite?'lstep':'step',E.step)}}else slow=0}

// ---- speed test: the heavy scene (15 players, 20 zombies) on a fixed camera path
const PATH=[[-70,-73],[-20,-76],[40,-72],[78,-100],[84,-150],[84,-215],[40,-236],[-6,-215],[-20,-170],[-50,-146],[-92,-150],[-95,-200]];
let benchN=0;
function bench(){audioInit();const keep=G.sel;G.sel='hard';start();G.sel=keep;G.bench={t:0,f:[],lv0:E.step||0};window.SPEC=true;pl.air=false;E.canopy.hide=true;pl.armor=0;gun.draw=3;$('msg').className='';msgT=0;document.body.classList.add('bench');zone.shrinkStartsIn=99;last=performance.now()}
function benchTick(dt){const B=G.bench;B.t+=dt;const T=20,u=clamp(B.t/T,0,.9999)*(PATH.length-1),i=Math.floor(u),f=u-i,a=PATH[i],b=PATH[i+1];pl.x=mix(a[0],b[0],f);pl.z=mix(a[1],b[1],f);pl.y=1.2;const w=Math.atan2(-(b[0]-a[0]),-(b[1]-a[1]));let d=w-pl.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));pl.yaw+=d*(1-Math.exp(-dt*2.2));pl.pitch=-.05;pl.hp=100;pl.vx=pl.vz=0;pl.v=0;$('benchT').textContent=`Speed test: ${Math.ceil(T-B.t)} s`;if(B.t>=T)benchEnd()}
function benchEnd(){const f=G.bench.f.slice(20).sort((a,b)=>a-b),avg=f.length/f.reduce((a,b)=>a+b,0)*1000,low=1000/(f[Math.floor(f.length*.99)]||33);G.bench=null;window.SPEC=false;document.body.classList.remove('bench');G.state='menu';clearMatch();zone.on=false;const v=avg>=50?'Very smooth. You can try High graphics.':avg>=30?'Smooth enough to play.':avg>=22?'A bit slow. Set Graphics to Low.':'Too slow for this phone right now. Set Graphics to Low and tell the developer these numbers.';
  $('bAvg').textContent=Math.round(avg);$('bLow').textContent=Math.round(low);$('bRes').textContent=E.rt.w+' x '+E.rt.h;$('bV').textContent=v;E.last={avg,low};show('benchR')}
