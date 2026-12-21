// ---------------------------------------------------------------- guide.js: the story, the first lesson, and "what do I do now"
'use strict';
// ---- the story. Everyone you bring home needs Aura, and every rival is saving someone too
const PEOPLE=[
  {n:'Chhotu',who:'your little brother',need:300,look:'kid',he:'he',at:[[.2,'He looked up when you said his name.'],[.5,'He remembers the kite you two lost on the roof.'],[.8,'He asked if there is any jalebi left.']],home:'Chhotu is home. He says you took too long. Then he does not let go of your hand.',perk:'Chhotu packs your bag: one extra medkit'},
  {n:'Nani',who:'your grandmother',need:700,look:'nani',he:'she',at:[[.25,'She is humming something. You know the tune.'],[.6,'She asked if you have eaten.']],home:'Nani is home. The kitchen light is on again.',perk:'Nani looks after you: you heal twice as fast'},
  {n:'Raju',who:'the chaiwala',need:1200,look:'man',he:'he',at:[[.25,'He is wiping a counter that is not there.'],[.6,'He knows your order: two sugars, extra ginger.']],home:'Raju is home. The first kettle in days is on, and the lane smells of ginger.',perk:'Raju pours you a chai: you move faster'},
  {n:'Masterji',who:'your old teacher',need:1800,look:'sir',he:'he',at:[[.25,'He corrected your grammar. That is him all right.'],[.6,'He is counting the lamps on the river.']],home:'Masterji is home. School starts Monday. Nobody is happy about it.',perk:'Masterji plans ahead: you start with more ammo'},
  {n:'Meera',who:'your best friend',need:2600,look:'girl',he:'she',at:[[.25,'She laughed, for a second.'],[.6,'She says you still owe her a boat ride.']],home:'Meera is home. The boat is waiting at the ghat.',perk:'Meera holds the lamp: you bank faster'}];
const SORRY=['Sorry. My sister needs this.','My father is still out there.','I have a daughter to bring home.','You would do the same.','Nothing personal. My brother is one of them.','I promised my mother.'];
const story={n:store.get('story',0),news:[],home:[]};
function storyAt(n=story.n){let i=0;while(i<PEOPLE.length&&n>=PEOPLE[i].need)n-=PEOPLE[i++].need;return{i,p:PEOPLE[i],have:n}}
const perk=i=>isHunt()&&storyAt().i>i;
const healTime=()=>perk(1)?1.6:3.2,bankTime=()=>perk(4)?1.4:2.2;
function storyAdd(n){let left=n;while(left>0){const s=storyAt();if(!s.p){story.n+=left;break}const k=Math.min(left,s.p.need-s.have),a=s.have/s.p.need,b=(s.have+k)/s.p.need;for(const[f,t]of s.p.at)if(a<f&&b>=f)story.news.push(t);story.n+=k;left-=k;if(b>=1){story.home.push(s.i);story.news=[]}}store.set('story',story.n);
  const s=storyAt();if(isHunt()&&!hunt.gd){const h=story.home.length?PEOPLE[story.home[story.home.length-1]]:null;say(s.p?`${n} for ${PEOPLE[Math.min(hunt.whoI??s.i,4)].n}`:n+' banked',h&&s.i===story.home[story.home.length-1]+1&&s.have<n?`${h.n} is coming home`:s.p?`${s.p.n}: ${s.have} of ${s.p.need}`:'Everyone is home',2)}}
// a person drawn as a shadow that fills with light as you bank
const LOOKS={kid:'M50 44a15 15 0 1 1 .1 0zM34 50q16-7 32 0l5 38-8 2-3-20v50H51V96h-2v24H40V70l-3 20-8-2z',nani:'M50 34a15 15 0 1 1 .1 0zM62 9a8 8 0 1 1-3 9zM31 42q19-10 38 0l7 40-7 4 5 34H26l5-34-7-4z',man:'M50 28a14 14 0 1 1 .1 0zM30 36q20-9 40 0l6 42-8 2-5-26v66H52V80h-4v40H37V54l-5 26-8-2z',sir:'M50 28a14 14 0 1 1 .1 0zM38 11h24l-3-8H41zM30 36q20-9 40 0l5 34h9v50h-4V75H69l-6-20v65H37V55l-5 25-8-2z',girl:'M50 32a14 14 0 1 1 .1 0zM62 14q10 16 5 34l-5-1q3-16-4-28zM33 40q17-8 34 0l6 34-7 3-4-14 9 38H63v19h-9v-19h-8v19h-9v-19H29l9-38-4 14-7-3z'};
let ids=0;
function figure(look,f){const id='fg'+(++ids),y=122-119*clamp(f,0,1);return`<svg viewBox="18 0 68 122" aria-hidden="true"><defs><clipPath id="${id}"><path d="${LOOKS[look]}"/></clipPath></defs><path d="${LOOKS[look]}" fill="#120a06" fill-opacity=".72" stroke="#ffd069" stroke-opacity=".55" stroke-width="1.6"/><g clip-path="url(#${id})"><rect class="lit" x="0" y="${y}" width="100" height="125" fill="#ffc23d"/></g></svg>`}
function storyCard(e){const s=storyAt(),d=story.i0;if(!e)return;if(!s.p){e.innerHTML=figure('kid',1)+'<div><b>Everyone is home</b><span>The ghats are bright again. Now play for your best round.</span></div>';return}e.innerHTML=figure(s.p.look,s.have/s.p.need)+`<div><b>Bring ${s.p.n} home</b><span>${s.have} of ${s.p.need} Aura</span><u><s style="transform:scaleX(${s.have/s.p.need})"></s></u><em></em></div>`;e.querySelector('em').textContent=story.news.length?story.news[story.news.length-1]:s.i?'':s.have?'':`${s.p.n} is ${s.p.who}.`}
function storyShow(id){if(id==='menu'){const s=storyAt();$('tag').textContent=s.p?`The stronger your aura, the more they hunt you.`:'Everyone is home. The hunt goes on.';story.news=[];storyCard($('who'))}if(id==='over')storyCard($('oStory'));
  if((id==='over'||id==='menu')&&story.home.length){const p=PEOPLE[story.home.shift()];$('hmF').innerHTML=figure(p.look,1);$('hmT').textContent=p.n+' is home';$('hmA').textContent=p.home.replace(/^[^.]*\.\s*/,'');$('hmB').textContent=p.perk+'.';const s=storyAt();$('hmC').textContent=s.p?`Next: ${s.p.n}, ${s.p.who}.`:'That was the last one. You did it.';story.back=id;return'homeC'}return id}
$('hmOk').addEventListener('click',()=>show(story.back||'menu'));
$('inF').innerHTML=figure('kid',.12);
$('inOk').addEventListener('click',()=>{store.set('intro',1);begin()});
$('howB').addEventListener('click',()=>{G.sel='aura';store.set('mode2','aura');for(const c of document.querySelectorAll('[data-mode]'))c.setAttribute('aria-pressed',c.dataset.mode==='aura');store.set('guide',0);show('intro')});
// the first Play tells the story, the next tap starts
const wantIntro=()=>!window.NOGUIDE&&G.sel==='aura'&&!store.get('intro',0);

// ---- the place on the map: the person you are saving stands in the gold light, and fills with it
function whoHome(at){let best=at,n=-1;if(!at)for(let i=0;i<36;i++){const p=huntSpot(0),c=cell(p.x,p.z);let w=0;for(const o of[1,-1,320,-320])w+=W.block[c+o]||0;if(w||Math.hypot(p.x-zone.x,p.z-zone.z)>zone.radius*.72)continue;const k=openSpots(p,5,16).length;if(k>n){n=k;best=p}}best=best||huntSpot(0);au.pts=[best];au.hold=0;whoStand(best)}
function whoStand(p){const s=storyAt();hunt.whoI=s.i;hunt.who=null;if(!s.p)return;addZ(p,'walk',1);const w=zs.pop();if(!w)return;Object.assign(w,{x:p.x,z:p.z,y:p.y,s:s.p.look==='kid'?.74:.94,vx:0,vz:0,rim:new Float32Array(4)});w.f=s.have/s.p.need;hunt.who=w}
function whoTick(dt){const w=hunt.who,s=storyAt();if(hunt.whoI!==s.i&&au.pts[0]){burst(au.pts[0].x,au.pts[0].y,au.pts[0].z,40);whoStand(au.pts[0]);return}if(!w)return;w.t+=dt*.6;w.f=damp(w.f,s.have/s.p.need,2,dt);let a=Math.atan2(pl.x-w.x,pl.z-w.z)-w.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));const dx=pl.x-w.x,dz=pl.z-w.z,d=Math.hypot(dx,dz);if(d<14)w.yaw+=a*(1-Math.exp(-3*dt));if(d<.95&&d>.01){pl.x=w.x+dx/d*.95;pl.z=w.z+dz/d*.95}
  w.rim.set([2.6,1.6,.4,.25+1.5*w.f+(au.hold>0?.6:0)]);poseZ(w);if(au.hold>0&&Math.random()<dt*60&&d>.1){const k=rnd(.1,.5);part({x:pl.x-dx*k,y:pl.y+1.1+rnd(-.2,.2),z:pl.z-dz*k,vx:-dx/d*3,vy:rnd(-.1,.4),vz:-dz/d*3,dr:.6,l:d/3.2,s0:.07,s1:.03,r:9,gc:5,b:1.2,a:.9,k:2})}}

// ---- the lesson: four things to do, nobody shoots back, the clock waits
const GD=4;
const seen=(x,z)=>clearLine(pl.x,pl.y+1.5,pl.z,x,ground(x,z)+1.1,z);
function openSpots(o,r0,r1){const L=[];for(let i=0;i<40;i++){const a=i*.157+rnd(.1),r=rnd(r0,r1),c=cell(o.x+Math.cos(a)*r,o.z+Math.sin(a)*r);if(c<0||W.block[c]||W.dead[c])continue;const p=cellPos(c);if(Math.hypot(p.x-zone.x,p.z-zone.z)<zone.radius-5&&clearLine(o.x,o.y+1.5,o.z,p.x,p.y+1.1,p.z))L.push(p)}return L}
function guideSpot(r0,r1){const L=openSpots(pl,r0,r1);if(L.length){const f=[-Math.sin(pl.yaw),-Math.cos(pl.yaw)];return L.sort((a,b)=>((b.x-pl.x)*f[0]+(b.z-pl.z)*f[1])/Math.hypot(b.x-pl.x,b.z-pl.z)-((a.x-pl.x)*f[0]+(a.z-pl.z)*f[1])/Math.hypot(a.x-pl.x,a.z-pl.z))[0]}const c=openCell(pl.x+rnd(-r1,r1)*.6,pl.z+rnd(-r1,r1)*.6);return cellPos(c)}
function guideStart(){let best=null,n=-1;for(let i=0;i<30;i++){const p=huntSpot(0),k=openSpots(p,9,20).length;if(k>n){n=k;best=p}}clearMatch();bots=[];zs=[];huntPut(best);hunt.gd={s:0,t:0};pl.meds=1;zs=[];document.body.classList.add('guide');guideStep(1)}
function guideStep(s){const g=hunt.gd,T=TOUCH;g.s=s;g.t=0;const set=(a,b)=>{$('gdN').textContent=s<=GD?`${s} of ${GD}`:'';$('gdA').textContent=a;$('gdB').textContent=b};if(s>1)snd.pick();
  if(s===1){const p=guideSpot(9,15),who=storyAt().p;whoHome(p);pl.yaw=Math.atan2(pl.x-p.x,pl.z-p.z);set(who?`Find ${who.n}`:'Find the gold light','Follow the gold trail. '+(T?'Left thumb walks. Right thumb looks around.':'WASD to walk. Move the mouse to look.'))}
  if(s===2){const p=guideSpot(9,16);addZ(p,'walk',.45);g.z=zs[zs.length-1];set('Drop the infected',(T?opt.auto?'Point at him. The gun fires by itself.':'Point at him and hold the red button.':'Aim with the mouse, left button fires.')+' He only sleeps it off, and you get his Aura.')}
  if(s===3){const p=guideSpot(11,18),b=makeBot(1,p.x,p.z,'aura');b.id='bot0';b.brain=makeBrain(b);b.carry=60;b.bank=0;b.hold=0;b.hp=60;b.dummy=1;b.greed=99;bots.push(b);g.b=b;set(`${b.name} is glowing`,'He carries 60 Aura. Whoever drops him takes all of it.')}
  if(s===4){const w=storyAt().p;set(w?`Bring it back to ${w.n}`:'Bring it to the light',`You glow now, so everyone can see you. Stand ${w?`next to ${w.n}`:'in the light'} until the Aura is handed over.`)}
  if(s===5){const p=storyAt().p;set('That is how you bring them home',`Now for real: 7 rivals, 3 minutes. ${p?p.n+' needs '+(p.need-storyAt().have)+' more.':''}`)}}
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
function goalNow(){const D=p=>Math.hypot(p.x-pl.x,p.z-pl.z),g=hunt.gd,s=storyAt().p,near=()=>au.pts.reduce((a,b)=>!a||D(b)<D(a)?b:a,null);
  if(g){if(g.s===1)return{p:au.pts[0],t:s?s.n:'The light',trail:1};if(g.s===2&&!g.z.dead)return{p:g.z,t:'The infected'};if(g.s===3&&!g.b.dead)return{p:g.b,t:'Take his Aura'};if(g.s===4)return{p:near(),t:s?'Back to '+s.n:'Bank it',trail:1};return null}
  if(pl.down>0)return null;const b=near(),L=hunt.lead;if(pl.out)return{p:{x:zone.x,z:zone.z},t:'Get back in the circle',trail:1};
  if(b&&au.carry>=90)return{p:b,t:`They all want you! ${s?s.n:'Light'}`,trail:1,hot:1};if(b&&(au.carry>=40||(au.carry>0&&hunt.t<24)))return{p:b,t:s?`Bring ${au.carry} to ${s.n}`:`Bank ${au.carry}`,trail:1};
  const h=hunt.thief;if(h&&!h.dead&&h.carry>=20)return{p:h,t:`Get it back: ${h.name} has ${h.carry}`,hot:1};if(L&&L!==you&&!L.dead)return{p:L,t:`Take ${L.name}'s ${L.carry} Aura`};
  let k=null;for(const o of bots)if(!o.dead&&(!k||D(o)<D(k)))k=o;return k?{p:k,t:'Hunt '+k.name}:null}
function goalHud(dt){const N=$('near');goalP=isHunt()&&G.state==='play'&&!gone()&&!mapBig?goalNow():null;if(N.hidden===!!goalP)N.hidden=!goalP;if(!goalP)return;const g=goalP,d=Math.hypot(g.p.x-pl.x,g.p.z-pl.z);$('nearA').style.transform=`rotate(${Math.atan2(g.p.x-pl.x,-(g.p.z-pl.z))+pl.yaw}rad)`;const t=`${g.t}${d>3?`, ${Math.round(d)} m`:''}`;if(N.t!==t){N.t=t;$('nearT').textContent=t}N.classList.toggle('hot',!!g.hot);
  const T=goalHud;if(!g.trail||d<3.2){T.path=null;return}if(!T.path||(T.t=(T.t||0)-dt)<=0){T.t=.7;const q=[{x:pl.x,z:pl.z},...(findPath(pl.x,pl.z,g.p.x,g.p.z,9000)||[{x:g.p.x,z:g.p.z}])],o=[];let r=1.6;for(let i=1;i<q.length&&o.length<22;i++){const a=q[i-1],b=q[i],l=Math.hypot(b.x-a.x,b.z-a.z);for(;r<l&&o.length<22;r+=.75)o.push([a.x+(b.x-a.x)*r/l,a.z+(b.z-a.z)*r/l]);r-=l}T.path=o}
  if((T.e=(T.e||0)-dt)<=0&&T.path.length){T.e=.032;T.i=((T.i||0)+1)%T.path.length;const[x,z]=T.path[T.i];part({x,y:floorAt(x,z,pl.y+.6,.8)+.12,z,vy:.12,dr:.4,l:.95,s0:.1,s1:.03,r:8,gc:4.6,b:1,a:.85,k:2})}}

// ---- moments: a big number, a short slow-down, a reason to grin
function pop(n,c){const e=$('pop');e.innerHTML='<b></b><span></span>';e.firstChild.textContent=n;e.lastChild.textContent=c;e.className='';void e.offsetWidth;e.className='on'}
function burst(x,y,z,n){for(let i=0;i<n;i++){const a=rnd(6.283),v=rnd(1.5,5);part({x,y:y+rnd(.4,1.4),z,vx:Math.cos(a)*v,vy:rnd(.5,3.5),vz:Math.sin(a)*v,dr:2.6,l:rnd(.5,1.1),s0:rnd(.05,.12),s1:.01,r:9,gc:5,b:1.2,a:.9,k:2})}}
const chimes=(f,n)=>{for(let i=0;i<n;i++)tone({type:'triangle',f0:f*[1,1.25,1.5,2,2.5][i],d:.22,g:.13,at:i*.07})};
function tookAura(v,c,n){const H=hunt;H.streak=E.time-(H.lastK||-99)<9?(H.streak||1)+1:1;H.lastK=E.time;const rev=H.thief===v&&c>0;if(rev)H.thief=null;const cap=rev?'Got it back':c>=40?`Stolen from ${v.name}`:H.streak>=4?'Unstoppable':H.streak===3?'Three in a row':H.streak===2?'Two in a row':v.name+' down';pop('+'+n,cap);burst(v.x,v.y,v.z,Math.min(34,10+c/3));if(c>=40||rev){H.slo=.42;pl.shake=Math.max(pl.shake,.3)}chimes(rev?560:440+Math.min(4,H.streak)*50,c>=40||rev?4:Math.min(3,H.streak+1))}
const slomo=dt=>{const H=hunt;if(!(H.slo>0)||G.state!=='play')return dt;H.slo-=dt;return dt*.32};
