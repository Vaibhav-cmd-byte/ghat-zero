// ---------------------------------------------------------------- guide.js: the first lesson, "what do I do now", and the small celebrations
'use strict';
const healTime=()=>3.2,bankTime=()=>2.2;
$('howB').addEventListener('click',()=>{G.sel='aura';store.set('mode2','aura');for(const c of document.querySelectorAll('[data-mode]'))c.setAttribute('aria-pressed',c.dataset.mode==='aura');store.set('guide',0);begin()});
// the gold light goes in the most open spot of the inner circle, so there is always a way in
function bankSpot(at){let best=at,n=-1;if(!at)for(let i=0;i<36;i++){const p=huntSpot(0),c=cell(p.x,p.z);let w=0;for(const o of[1,-1,320,-320])w+=W.block[c+o]||0;if(w||Math.hypot(p.x-zone.x,p.z-zone.z)>zone.radius*.72)continue;const k=openSpots(p,5,16).length;if(k>n){n=k;best=p}}best=best||huntSpot(0);au.pts=[best];au.hold=0}

// ---- the lesson: four things to do, nobody shoots back, the clock waits
const GD=4;
const seen=(x,z)=>clearLine(pl.x,pl.y+1.5,pl.z,x,ground(x,z)+1.1,z);
function openSpots(o,r0,r1){const L=[];for(let i=0;i<40;i++){const a=i*.157+rnd(.1),r=rnd(r0,r1),c=cell(o.x+Math.cos(a)*r,o.z+Math.sin(a)*r);if(c<0||W.block[c]||W.dead[c])continue;const p=cellPos(c);if(Math.hypot(p.x-zone.x,p.z-zone.z)<zone.radius-5&&clearLine(o.x,o.y+1.5,o.z,p.x,p.y+1.1,p.z))L.push(p)}return L}
function guideSpot(r0,r1){const L=openSpots(pl,r0,r1);if(L.length){const f=[-Math.sin(pl.yaw),-Math.cos(pl.yaw)];return L.sort((a,b)=>((b.x-pl.x)*f[0]+(b.z-pl.z)*f[1])/Math.hypot(b.x-pl.x,b.z-pl.z)-((a.x-pl.x)*f[0]+(a.z-pl.z)*f[1])/Math.hypot(a.x-pl.x,a.z-pl.z))[0]}const c=openCell(pl.x+rnd(-r1,r1)*.6,pl.z+rnd(-r1,r1)*.6);return cellPos(c)}
function guideStart(){let best=null,n=-1;for(let i=0;i<30;i++){const p=huntSpot(0),k=openSpots(p,9,20).length;if(k>n){n=k;best=p}}clearMatch();bots=[];zs=[];huntPut(best);hunt.gd={s:0,t:0};pl.meds=1;zs=[];document.body.classList.add('guide');guideStep(1)}
function guideStep(s){const g=hunt.gd,T=TOUCH;g.s=s;g.t=0;const set=(a,b)=>{$('gdN').textContent=s<=GD?`${s} of ${GD}`:'';$('gdA').textContent=a;$('gdB').textContent=b};if(s>1)snd.pick();
  if(s===1){const p=guideSpot(9,15);bankSpot(p);pl.yaw=Math.atan2(pl.x-p.x,pl.z-p.z);set('Find the bank','Follow the gold trail to the light. '+(T?'Left thumb walks. Right thumb looks around.':'WASD to walk. Move the mouse to look.'))}
  if(s===2){const p=guideSpot(9,16);addZ(p,'walk',.45);g.z=zs[zs.length-1];set('Drop the infected',(T?opt.auto?'Point at him. The gun fires by itself.':'Point at him and hold the red button.':'Aim with the mouse, left button fires.')+' He only sleeps it off, and you get his Aura.')}
  if(s===3){const p=guideSpot(11,18),b=makeBot(1,p.x,p.z,'aura');b.id='bot0';b.brain=makeBrain(b);b.carry=60;b.bank=0;b.hold=0;b.hp=60;b.dummy=1;b.greed=99;bots.push(b);g.b=b;set(`${b.name} is glowing`,'He carries 60 Aura. Whoever drops him takes all of it.')}
  if(s===4)set('Bank it','You glow now, so everyone can see you. Stand in the light until the bar fills.');
  if(s===5)set('Training complete','Now for real: 7 rivals, 3 minutes. Most Aura banked wins.')}
function guideTick(dt){const g=hunt.gd;g.t+=dt;pl.safe=9;pl.hp=Math.max(pl.hp,60);gun.res=Math.max(gun.res,60);hunt.lead=g.b&&!g.b.dead?g.b:au.carry>=HUNT.lit?you:null;const q=glow(au.carry);pl.fast=1+.25*q;pl.pow=1+.3*q;G.place=1;
  if(g.b&&!g.b.dead&&Math.random()<dt*18)huntFlame(g.b,.6);
  if(g.s===1&&Math.hypot(au.pts[0].x-pl.x,au.pts[0].z-pl.z)<3)guideStep(2);
  else if(g.s===2&&g.z.dead){if(!g.w)g.w=Math.max(.9,3-g.t);if((g.w-=dt)<=0){g.w=0;guideStep(3)}}
  else if(g.s===3&&g.b.dead){if(!g.w)g.w=Math.max(1.1,3-g.t);if((g.w-=dt)<=0){g.w=0;guideStep(4)}}
  else if(g.s===4&&au.carry===0)guideStep(5);
  else if(g.s===5&&g.t>3.6)guideDone()}
function guideOff(){hunt.gd=null;document.body.classList.remove('guide')}
function guideDone(){if(!hunt.gd)return;store.set('guide',1);guideOff();start()}
for(const ev of['click','touchstart'])$('gdX').addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();guideDone()},{passive:false});
addEventListener('keydown',e=>{if(e.code==='Enter'&&hunt.gd&&G.state==='play')guideDone()});

// ---- what now: one line with an arrow, always there, and a gold trail on the ground when there is Aura to bank
let goalP=null;
function goalNow(){const D=p=>Math.hypot(p.x-pl.x,p.z-pl.z),g=hunt.gd,near=()=>au.pts.reduce((a,b)=>!a||D(b)<D(a)?b:a,null);
  if(g){if(g.s===1)return{p:au.pts[0],t:'The light',trail:1};if(g.s===2&&!g.z.dead)return{p:g.z,t:'The infected'};if(g.s===3&&!g.b.dead)return{p:g.b,t:'Take his Aura'};if(g.s===4)return{p:near(),t:'Bank it',trail:1};return null}
  if(pl.down>0)return null;const b=near(),L=hunt.lead;if(pl.out)return{p:{x:zone.x,z:zone.z},t:'Get back in the circle',trail:1};
  if(b&&au.carry>=90)return{p:b,t:'They all want you! Light',trail:1,hot:1};if(b&&(au.carry>=40||(au.carry>0&&hunt.t<24)))return{p:b,t:`Bank ${au.carry}`,trail:1};
  const h=hunt.thief;if(h&&!h.dead&&h.carry>=20)return{p:h,t:`Get it back: ${h.name} has ${h.carry}`,hot:1};if(L&&L!==you&&!L.dead)return{p:L,t:`Take ${L.name}'s ${L.carry} Aura`};
  let k=null;for(const o of bots)if(!o.dead&&(!k||D(o)<D(k)))k=o;return k?{p:k,t:'Hunt '+k.name}:null}
function goalHud(dt){const N=$('near');goalP=isHunt()&&G.state==='play'&&!gone()&&!mapBig?goalNow():null;if(N.hidden===!!goalP)N.hidden=!goalP;if(!goalP)return;const g=goalP,d=Math.hypot(g.p.x-pl.x,g.p.z-pl.z);$('nearA').style.transform=`rotate(${Math.atan2(g.p.x-pl.x,-(g.p.z-pl.z))+pl.yaw}rad)`;const t=`${g.t}${d>3?`, ${Math.round(d)} m`:''}`;if(N.t!==t){N.t=t;$('nearT').textContent=t}N.classList.toggle('hot',!!g.hot);
  const T=goalHud;if(!g.trail||d<3.2){T.path=null;return}if(!T.path||(T.t=(T.t||0)-dt)<=0){T.t=.7;const q=[{x:pl.x,z:pl.z},...(findPath(pl.x,pl.z,g.p.x,g.p.z,9000)||[{x:g.p.x,z:g.p.z}])],o=[];let r=1.6;for(let i=1;i<q.length&&o.length<22;i++){const a=q[i-1],b=q[i],l=Math.hypot(b.x-a.x,b.z-a.z);for(;r<l&&o.length<22;r+=.75)o.push([a.x+(b.x-a.x)*r/l,a.z+(b.z-a.z)*r/l]);r-=l}T.path=o}
  if((T.e=(T.e||0)-dt)<=0&&T.path.length){T.e=.032;T.i=((T.i||0)+1)%T.path.length;const[x,z]=T.path[T.i];part({x,y:floorAt(x,z,pl.y+.6,.8)+.12,z,vy:.12,dr:.4,l:.95,s0:.1,s1:.03,r:8,gc:4.6,b:1,a:.85,k:2})}}

// ---- moments: a big number, a short slow-down, a reason to grin
function pop(n,c){killCard('',[[c,String(n).replace('+','')]])}
// COD-style kill card: ELIMINATED + name under the crosshair, score lines stacking to the right
let kcT=0;
function killCard(name,lines){const e=$('kc'),s=$('kcS');if(name){const n=$('kcN');n.innerHTML='<small>Eliminated</small><b></b>';n.lastChild.textContent=name;n.className='';void n.offsetWidth;n.className='on'}
  for(const l of lines){if(!l)continue;const p=document.createElement('p');p.innerHTML='<b></b><span></span>';p.firstChild.textContent=(String(l[1])[0]==='−'?'':'+')+l[1];p.lastChild.textContent=l[0];s.prepend(p);while(s.children.length>4)s.lastChild.remove()}
  clearTimeout(kcT);kcT=setTimeout(()=>{s.innerHTML=''},1900)}
function burst(x,y,z,n){for(let i=0;i<n;i++){const a=rnd(6.283),v=rnd(1.5,5);part({x,y:y+rnd(.4,1.4),z,vx:Math.cos(a)*v,vy:rnd(.5,3.5),vz:Math.sin(a)*v,dr:2.6,l:rnd(.5,1.1),s0:rnd(.05,.12),s1:.01,r:9,gc:5,b:1.2,a:.9,k:2})}}
const chimes=(f,n)=>{for(let i=0;i<n;i++)tone({type:'triangle',f0:f*[1,1.25,1.5,2,2.5][i],d:.22,g:.13,at:i*.07})};
function tookAura(v,c,n){const H=hunt;H.streak=E.time-(H.lastK||-99)<9?(H.streak||1)+1:1;H.lastK=E.time;const rev=H.thief===v&&c>0;if(rev)H.thief=null;killCard(v.name,[['Kill',gain(20)],c&&['Aura steal',c],rev&&['Revenge',0],H.streak===2&&['Double kill',0],H.streak===3&&['Triple kill',0],H.streak>=4&&['Unstoppable',0]].map(l=>l&&l[1]===0?[l[0],'25']:l));burst(v.x,v.y,v.z,Math.min(34,10+c/3));if(c>=40||rev){H.slo=.42;pl.shake=Math.max(pl.shake,.3)}chimes(rev?560:440+Math.min(4,H.streak)*50,c>=40||rev?4:Math.min(3,H.streak+1))}
const slomo=dt=>{const H=hunt;if(!(H.slo>0)||G.state!=='play')return dt;H.slo-=dt;return dt*.32};
