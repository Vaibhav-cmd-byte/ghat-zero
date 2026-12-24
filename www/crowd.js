// ---------------------------------------------------------------- crowd.js: people on the ghat who panic at gunfire, and stalls that break
'use strict';
// ---- breakable stalls ------------------------------------------------
const BRK_HP={Matka_Stack:14,Wooden_Bench:55,Chhatri_Umbrella:40,Chowki_Platform:70,Veg_Cart:90,Chai_Stall:140};
const BRK_COL={Matka_Stack:[.55,.27,.14],Chhatri_Umbrella:[.6,.16,.1]};
function brkHit(it,dmg,by,p){if(!it||it.hide)return;it.hp-=dmg;const c=BRK_COL[it.name]||[.34,.22,.12];if(p)for(let i=0;i<3;i++)part({x:p[0],y:p[1],z:p[2],vx:rnd(-1.5,1.5),vy:rnd(.5,2.5),vz:rnd(-1.5,1.5),g:1,dr:1,l:rnd(.4,.8),s0:.03,s1:.02,r:c[0],gc:c[1],b:c[2],a:1});if(it.hp<=0)brkBreak(it,by)}
function brkBreak(it,by,remote){if(!it||it.hide)return;it.hide=true;for(const b of it.bx)b.off=true;const c=BRK_COL[it.name]||[.34,.22,.12],y=it.y+.5,big=it.hp0>60;
  for(let i=0;i<(big?34:20);i++){const a=rnd(6.283),s=rnd(1,big?5.5:3.5);part({x:it.x+rnd(-.4,.4),y:y+rnd(0,.5),z:it.z+rnd(-.4,.4),vx:Math.cos(a)*s,vy:rnd(1,5),vz:Math.sin(a)*s,g:1,dr:.7,l:rnd(.6,1.4),s0:rnd(.04,.09),s1:.03,r:c[0]*rnd(.7,1.2),gc:c[1]*rnd(.7,1.2),b:c[2]*rnd(.7,1.2),a:1})}
  for(let i=0;i<8;i++){const a=rnd(6.283);part({x:it.x,y:y,z:it.z,vx:Math.cos(a)*rnd(.3,1.4),vy:rnd(.2,1),vz:Math.sin(a)*rnd(.3,1.4),g:-.1,dr:1.4,l:rnd(1.2,2.4),s0:.3,s1:1.2,r:.16,gc:.13,b:.1,a:.45})}
  snd.impact(it.x,it.z,it.name==='Matka_Stack'?'stone':'wood');snd.thud(it.x,it.z);const d=Math.hypot(it.x-pl.x,it.z-pl.z);if(d<12)pl.shake=Math.max(pl.shake,.35*(1-d/12));
  crowdPanic(it.x,it.z,'boom',!remote);for(const c2 of crowd)if(c2.st==='hide'&&Math.hypot(c2.x-it.x,c2.z-it.z)<2.5){c2.st='duck';c2.tm=.2}
  if(!remote&&isNet()&&(by===you||by&&by.q&&!by.net))netAll({k:'brk',i:W.brk.indexOf(it)})}
function brkReset(){for(const it of W.brk||[]){it.hide=false;it.hp=it.hp0;for(const b of it.bx)b.off=false}}

// ---- the crowd -------------------------------------------------------
const CROWD_N=22;let crowd=[],crowdQ=[],calmT=99,panicSent=-9,exits=null,spots=null;
const crowdOn=()=>G.state==='play'&&!G.bench&&G.mode!=='waves'&&!isDuel()&&!(typeof hunt!=='undefined'&&hunt.gd);
const CIV_LOOKS=['kurta','vest','coat'];
function crowdReset(){crowd=[];crowdQ=[];calmT=99}
function openNear(x,z){const c=cell(x,z);return c>=0&&!W.block[c]&&!W.dead[c]}
function crowdSetup(){if(exits)return;exits=[];const add=(x,z,k)=>{const c=openCell(x,z,3);if(c>=0){const p=cellPos(c);exits.push({x:p.x,z:p.z,k})}};
  for(const i of E.inst)if(/^Ghar_/.test(i.name)){const c=Math.cos(i.yaw),s=Math.sin(i.yaw),b=4.2-1.4;exits.push({x:i.x+b*s,z:i.z+b*c,k:'house'})}
  for(const g of[-66,-31,3,34,68])add(g,-102,'gali');for(const s of[-1,1]){add(s*138,-74,'road');add(s*138,-46,'ghat');add(s*120,-100,'road')}
  spots=[];for(const it of W.brk)if(/Veg_Cart|Chai_Stall|Matka|Chhatri/.test(it.name))spots.push({x:it.x,z:it.z,k:'shop',it});for(const it of W.brk)if(/Wooden_Bench|Chowki/.test(it.name))spots.push({x:it.x,z:it.z,k:'sit',it})}
// ordinary people: [body, how common, tops, bottoms]
const FOLKS=[['f_man',9,[[.50,.62,.72],[.72,.70,.66],[.16,.26,.42],[.55,.20,.16],[.24,.36,.28],[.62,.52,.34],[.35,.30,.42],[.70,.56,.60]],[[.16,.15,.15],[.09,.12,.20],[.28,.24,.19],[.38,.35,.30]]],
 ['f_kurta',5,[[.74,.70,.62],[.80,.78,.74],[.62,.44,.18],[.44,.54,.62],[.56,.22,.14],[.40,.46,.30]],[[.78,.76,.72],[.74,.71,.64]]],
 ['f_saree',4,[[.62,.07,.16],[.72,.36,.06],[.07,.34,.30],[.42,.09,.38],[.10,.20,.48],[.66,.50,.14]],[[.80,.52,.10],[.55,.08,.12],[.12,.30,.18],[.74,.66,.50]]],
 ['f_suit',4,[[.08,.40,.42],[.66,.20,.36],[.70,.58,.24],[.24,.22,.50],[.20,.44,.22],[.74,.70,.64]],[[.80,.42,.12],[.78,.74,.66],[.50,.10,.22],[.12,.14,.30]]]],SKINC=[[.40,.27,.19],[.34,.22,.15],[.30,.19,.125],[.46,.32,.225],[.25,.155,.10]],HAIRC=[[.035,.028,.025],[.05,.035,.03],[.028,.024,.024]];
function mkFolk(p){let r=rnd(22),f=FOLKS[0];for(const q of FOLKS)if((r-=q[1])<0){f=q;break}const c=mkCiv0(p);c.mesh=meshes[f[0]];c.fem=/saree|suit/.test(f[0]);c.s=c.fem?rnd(.86,.93):rnd(.95,1.03);c.pal=new Float32Array([...pick(SKINC),...pick(f[2]),...pick(f[3]),...pick(HAIRC)]);c.seed=new Float32Array([rnd(),rnd(),.4,0]);if(f[0]==='f_saree'){c.run=rnd(3.2,4.2);c.spd=rnd(.9,1.25)}return c}
const mkCiv=p=>meshes.f_man?mkFolk(p):mkCiv0(p);
function mkCiv0(p){const o=OUT[Math.floor(rnd(3))],look=CIV_LOOKS[Math.floor(rnd(3))];return{civ:1,x:p.x,y:p.y,z:p.z,yaw:rnd(-3,3),vx:0,vz:0,ph:rnd(6),t:rnd(9),hp:1,mesh:meshes[look],s:rnd(.94,1.04),bones:new Float32Array(204),J:null,
  pal:new Float32Array([...pick([[.30,.19,.125],[.38,.255,.18],[.21,.13,.085],[.44,.31,.235]]),...pick(o[1]),...pick(o[2]),...pick(o[3])]),seed:new Float32Array([rnd(),rnd(),.75,.10]),
  k:'walk',arm:.2,atk:0,st:'idle',lean:0,sp:1.4,fall:1,hx:0,hz:0,dead:0,tm:rnd(1,4),path:null,cr:0,sit:0,cover:0,hy:0,lane:rnd(-.45,.45),spd:rnd(1.1,1.6),run:rnd(4.6,6.4),brave:Math.random(),src:null,stk:0,helped:false,slot:null}}
function spawnPoint(far){const fw=camF?[camF.fwd[0],camF.fwd[2]]:[0,-1];for(let i=0;i<30;i++){const sp=spots&&spots.length&&Math.random()<.45?spots[Math.floor(rnd(spots.length))]:null,a=rnd(6.283),r=far?rnd(24,40):rnd(8,36);let x=pl.x+Math.cos(a)*r,z=pl.z+Math.sin(a)*r;if(sp&&Math.hypot(sp.x-pl.x,sp.z-pl.z)<45&&(!far||Math.hypot(sp.x-pl.x,sp.z-pl.z)>22)){x=sp.x+rnd(-4,4);z=sp.z+rnd(-4,4)}if(!openNear(x,z))continue;const c=cellPos(cell(x,z)),y=ground(c.x,c.z);if(Math.abs(y-pl.y)>3&&pl.y<4)continue;
    if(far&&(Math.cos(a)*fw[0]+Math.sin(a)*fw[1])>.2&&clearLine(pl.x,pl.y+1.6,pl.z,c.x,y+1.2,c.z))continue;return{x:c.x,y,z:c.z}}return null}
function goTo(c,x,z,run){c.path=null;crowdQ.push([c,x,z,run])}
function calmNext(c){c.cr=0;c.cover=0;const r=Math.random(),near=(k,R)=>{let b=null,bd=R;for(const s of spots)if(s.k===k&&!s.it.hide&&!crowd.some(o=>o!==c&&o.slot===s)){const d=Math.hypot(s.x-c.x,s.z-c.z);if(d<bd){bd=d;b=s}}return b};c.slot=null;
  if(r<.3){const s=near('shop',30);if(s){c.slot=s;c.st='toShop';const a=rnd(6.283);goTo(c,s.x+Math.cos(a)*1.3,s.z+Math.sin(a)*1.3);return}}
  if(r<.5){const s=near('sit',30);if(s){c.slot=s;c.st='toSit';goTo(c,s.x,s.z+.55);return}}
  if(r<.62&&c.z>-40&&c.z<-6){c.st='squat';c.tm=rnd(8,20);return}
  for(let i=0;i<8;i++){const a=rnd(6.283),d=rnd(6,18);let x=c.x+Math.cos(a)*d,z=c.z+Math.sin(a)*d;if(Math.hypot(x-pl.x,z-pl.z)>45){x=(x+pl.x)/2;z=(z+pl.z)/2}if(openNear(x,z)){c.st='walk';goTo(c,x,z);return}}c.st='idle';c.tm=rnd(2,5)}
// someone heard it: freeze, duck, then run or hide, each in their own time
function crowdPanic(x,z,kind='shot',local=true){if(isRoam()){RM.scatter(x,z);return}if(!crowd.length&&!crowdOn())return;const R=kind==='boom'?95:kind==='step'?9:75,was=calmT>4;calmT=0;
  if(local&&isNet()&&was&&E.time-panicSent>3){panicSent=E.time;netAll({k:'panic',x:Math.round(x),z:Math.round(z)})}
  for(const c of crowd){if(c.st==='safe'||c.st==='down')continue;const d=Math.hypot(c.x-x,c.z-z);if(d>R)continue;
    if(['flee','hide'].includes(c.st)){if(d<14&&Math.random()<.5){c.src=[x,z];if(c.st==='flee'){c.path=null;c.st='duck';c.tm=rnd(.1,.4)}}continue}
    if(['freeze','duck'].includes(c.st))continue;c.src=[x,z];c.slot=null;c.st='freeze';c.tm=rnd(.12,.6)+d*.004;c.path=null}}
function pickExit(c){const[sx,sz]=c.src;let best=null,bs=1e9;for(const e of exits){const dc=Math.hypot(e.x-c.x,e.z-c.z),ds=Math.hypot(e.x-sx,e.z-sz),ax=e.x-c.x,az=e.z-c.z,bx=c.x-sx,bz=c.z-sz,dot=(ax*bx+az*bz)/((dc||1)*(Math.hypot(bx,bz)||1));
  if(dc>120)continue;const sc=dc-Math.min(ds,45)*.7-dot*14+rnd(0,12)+(e.k==='house'?-4:0);if(sc<bs){bs=sc;best=e}}return best}
function coverSpot(c){const[sx,sz]=c.src;for(let i=0;i<14;i++){const a=rnd(6.283),r=rnd(2,9),x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r;if(!openNear(x,z))continue;const p=cellPos(cell(x,z)),y=ground(p.x,p.z);if(Math.hypot(p.x-sx,p.z-sz)<Math.hypot(c.x-sx,c.z-sz)-2)continue;if(!clearLine(sx,y+1.2,sz,p.x,y+.7,p.z))return p}return null}
function crowdHelp(x,z){if(isNet())return;for(const c of crowd)if((c.st==='flee'||c.st==='hide'||c.st==='duck')&&Math.hypot(c.x-x,c.z-z)<14)c.helped=true}
function civHit(c,d){if(c.st==='down')return;civDone(c,false);c.st='down';c.dead=.001;c.fall=Math.random()<.5?1:-1;c.push=1.2;c.pd=d;c.tm=7;snd.flesh(c.x,c.z);crowdPanic(c.x,c.z,'shot',true);
  if(!isNet()){au.carry=Math.max(0,au.carry-20);hudK='';killCard('',[['Civilian hit','−20']])}}
function rayC(o,d,max){let best=null;for(const c of crowd){if(!c.J||c.st==='safe'||c.st==='down')continue;const dx=c.x-o[0],dz=c.z-o[2],q=dx*d[0]+dz*d[2];if(q<0||q>max+1)continue;const T=c.J;
  for(const[a,b,r]of[[T[0],T[3],.19],[T[4],T[4],.13],[T[11],T[13],.1],[T[14],T[16],.1]]){const h=raySphereCaps(o,d,a,b,r);if(h&&h<max&&(!best||h<best.t))best={t:h,c,p:[o[0]+d[0]*h,o[1]+d[1]*h,o[2]+d[2]*h]}}}return best}
function steer(c,tx,tz,sp,dt){let dx=tx-c.x,dz=tz-c.z,L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;// lane offset so nobody walks the exact same line
  const lx=-dz*c.lane*(c.st==='flee'?1:.3),lz=dx*c.lane*(c.st==='flee'?1:.3);let ax=dx+lx*.4,az=dz+lz*.4;
  for(const o of crowd){if(o===c||o.st==='safe')continue;const ex=c.x-o.x,ez=c.z-o.z,e=Math.hypot(ex,ez);if(e<.75&&e>.01){ax+=ex/e*(.75-e)*2.4;az+=ez/e*(.75-e)*2.4}}
  {const ex=c.x-pl.x,ez=c.z-pl.z,e=Math.hypot(ex,ez);if(e<1.1&&e>.01){ax+=ex/e*1.6;az+=ez/e*1.6}}
  const A=Math.hypot(ax,az)||1;c.vx=damp(c.vx,ax/A*sp,c.st==='flee'?7:4,dt);c.vz=damp(c.vz,az/A*sp,c.st==='flee'?7:4,dt);const want=Math.atan2(c.vx,c.vz);let w=want-c.yaw;w=Math.atan2(Math.sin(w),Math.cos(w));if(Math.hypot(c.vx,c.vz)>.2)c.yaw+=w*(1-Math.exp(-(c.st==='flee'?9:5)*dt));return L}
function followPath(c,sp,dt){if(!c.path||!c.path.length)return true;while(c.path.length>1&&Math.hypot(c.path[0].x-c.x,c.path[0].z-c.z)<.9)c.path.shift();const q=c.path[0],L=steer(c,q.x,q.z,sp,dt);if(c.path.length===1&&L<.6){c.path=null;return true}return false}
function crowdTick(dt){calmT+=dt;if(!crowdOn()){if(crowd.length&&G.state!=='play')crowd=[];return}crowdSetup();
  // keep about 22 people around you; refill out of sight, recycle the far ones
  const live=crowd.filter(c=>c.st!=='safe');if(calmT>20&&live.length<(isNet()?E.lite?6:10:E.lite?12:isRoam()?26:CROWD_N)&&!pl.air&&Math.random()<dt*3){const p=spawnPoint(crowd.length>0);if(p){const c=mkCiv(p);crowd.push(c);calmNext(c)}}
  if(calmT>20)crowd=crowd.filter(c=>c.keep?c.st!=='safe':!(c.st==='safe'||(c.st!=='down'&&Math.hypot(c.x-pl.x,c.z-pl.z)>70)));
  for(let n=0;n<3&&crowdQ.length;n++){const[c,x,z,run]=crowdQ.shift();if(!crowd.includes(c))continue;const p=findPath(c.x,c.z,x,z,run?9000:5000);c.path=p&&p.length?p:null;if(!c.path){if(run)c.exitTry=(c.exitTry||0)+1;else{c.st='idle';c.tm=rnd(1,3)}}}
  for(const c of crowd){c.t+=dt;const ox=c.x,oz=c.z;c.tm-=dt;
    switch(c.st){
    case'priest':case'pray':c.vx=damp(c.vx,0,8,dt);c.vz=damp(c.vz,0,8,dt);c.hy=0;c.yaw=damp(c.yaw,0,3,dt);if(!KS.aarti){c.pr=0;c.keep=0;calmNext(c)}break;
    case'march':kashiMarch(c,dt);break;
    case'idle':c.vx=damp(c.vx,0,6,dt);c.vz=damp(c.vz,0,6,dt);if(c.tm<=0)calmNext(c);break;
    case'walk':case'toShop':case'toSit':case'toAarti':if(followPath(c,c.spd,dt)&&!crowdQ.some(q=>q[0]===c)){if(c.st==='toAarti'){c.st=KS.aarti?'pray':'idle';c.tm=rnd(1,3)}else if(c.st==='toShop'&&c.slot){c.st='shop';c.tm=rnd(6,16);c.yaw=Math.atan2(c.slot.x-c.x,c.slot.z-c.z)}else if(c.st==='toSit'&&c.slot&&!c.slot.it.hide){c.st='sit';c.tm=rnd(10,26);c.x=c.slot.x;c.z=c.slot.z+.35;c.yaw=c.slot.it.yaw||0}else{c.st='idle';c.tm=rnd(1,4)}}break;
    case'shop':case'squat':c.vx=c.vz=0;c.hy=Math.sin(c.t*.6)*.25;if(c.tm<=0||(c.slot&&c.slot.it.hide))calmNext(c);break;
    case'sit':c.vx=c.vz=0;if(c.tm<=0||c.slot.it.hide){c.y=ground(c.x,c.z);calmNext(c)}break;
    case'freeze':c.vx=damp(c.vx,0,12,dt);c.vz=damp(c.vz,0,12,dt);c.hy=clamp(Math.atan2(c.src[0]-c.x,c.src[1]-c.z)-c.yaw,-1.2,1.2);if(c.tm<=0){if(c.slot&&c.st==='freeze'&&c.sit)c.y=ground(c.x,c.z);c.slot=null;if(c.brave<.3){c.st='decide'}else{c.st='duck';c.tm=rnd(.3,1.2)}}break;
    case'duck':c.vx=damp(c.vx,0,10,dt);c.vz=damp(c.vz,0,10,dt);if(c.tm<=0)c.st='decide';break;
    case'grab':if(c.box&&c.box.hide||c.tm<=0){c.wj=null;c.st='flee';c.path=null;c.exitTry=0;break}if(c.path||crowdQ.some(q=>q[0]===c))followPath(c,c.run,dt);else if(Math.hypot(c.box.x-c.x,c.box.z-c.z)<1.6){c.box.hide=true;line('Someone ran off with '+(c.box.kind==='ammo'?'an ammo box':'a med kit'));c.st='flee';c.path=null;c.exitTry=0}else c.tm=0;break;
    case'watch':c.vx=damp(c.vx,0,10,dt);c.vz=damp(c.vz,0,10,dt);if(c.src){let w=Math.atan2(c.src[0]-c.x,c.src[1]-c.z)-c.yaw;c.yaw+=Math.atan2(Math.sin(w),Math.cos(w))*Math.min(1,dt*4)}if(c.tm<=0)c.st='decide';break;
    case'decide':{c.hy=0;if(c.wj&&c.wj.d.action==='wander')c.stare=1,civDone(c,true);if(!c.stare&&civDecide(c))break;c.stare=0;const hide=Math.random()<.25&&coverSpot(c);if(hide){c.st='toHide';goTo(c,hide.x,hide.z,true)}else{c.ex=pickExit(c);c.st='flee';c.exitTry=0;if(c.ex)goTo(c,c.ex.x,c.ex.z,true)}break}
    case'toHide':if(!c.path&&!crowdQ.some(q=>q[0]===c)){c.st='hide';c.tm=rnd(6,14)}else{const k=c.src?Math.hypot(c.x-c.src[0],c.z-c.src[1]):99;followPath(c,c.run*(k<20?1:.8),dt)}break;
    case'hide':c.vx=damp(c.vx,0,10,dt);c.vz=damp(c.vz,0,10,dt);if(c.src)c.yaw+=Math.atan2(Math.sin(Math.atan2(c.x-c.src[0],c.z-c.src[1])-c.yaw),Math.cos(Math.atan2(c.x-c.src[0],c.z-c.src[1])-c.yaw))*dt*3;if(calmT>14&&c.tm<=0){c.st='decide';c.src=c.src||[pl.x,pl.z]}break;
    case'flee':{const waiting=crowdQ.some(q=>q[0]===c);if(waiting||!c.path){if(!waiting&&!c.ex)c.ex=pickExit(c);if(!waiting&&!c.path&&c.exitTry<3&&c.ex&&Math.hypot(c.ex.x-c.x,c.ex.z-c.z)>2){c.ex=pickExit(c);if(c.ex)goTo(c,c.ex.x,c.ex.z,true)}
        // until the route is ready, just get away from the sound
        const[sx,sz]=c.src;const ax=c.x-sx,az=c.z-sz,L=Math.hypot(ax,az)||1;steer(c,c.x+ax/L*4,c.z+az/L*4,c.run*.7,dt)}
      else if(followPath(c,c.run,dt)){c.st='safe';civDone(c,true);if(!isNet()&&(c.helped||Math.hypot(c.x-pl.x,c.z-pl.z)<12)){earn(8);killCard('',[['Civilian safe',8]])}}
      if(Math.hypot(c.x-pl.x,c.z-pl.z)<9&&Math.random()<dt)c.helped=c.helped||false;break}
    case'down':c.vx=c.vz=0;c.dead=Math.min(1,c.dead+dt*1.6);if(c.tm<=0)c.st='safe';break}
    // move, slide off walls, follow the floor
    if(c.st!=='sit'&&c.st!=='down'){c.x+=c.vx*dt;c.z+=c.vz*dt;pushOut(c,.28,c.y,1.7,.5);c.y=floorAt(c.x,c.z,c.y,.55,.16)}
    const sp=Math.hypot(c.x-ox,c.z-oz)/Math.max(dt,1e-4);c.ph+=sp*dt*(c.st==='flee'?3:2.3);
    // stuck while running: step aside, then try another way
    if((c.st==='flee'||c.st==='toHide')&&c.path){if(sp<.35){c.stk+=dt;if(c.stk>1.1){c.stk=0;c.lane=-c.lane;c.x+=rnd(-.4,.4);c.z+=rnd(-.4,.4);if(Math.random()<.5){c.path=null;if(c.st==='flee'&&c.ex)goTo(c,c.ex.x,c.ex.z,true)}}}else c.stk=0}
    const busy=c.st==='freeze'||c.st==='duck'||c.st==='decide'||c.st==='hide'||c.st==='squat';c.cr=damp(c.cr,busy?1:0,8,dt);c.cover=damp(c.cover,c.st==='duck'||c.st==='hide'&&Math.random()<1?1:0,8,dt);c.sit=damp(c.sit,c.st==='sit'?1:0,6,dt);
    const D=Math.hypot(c.x-pl.x,c.z-pl.z);if(c.st!=='safe'&&(D<45||((c.t*20|0)%2)===0))poseC(c)}}
function crowdList(){return crowdOn()?crowd.filter(c=>c.J&&c.st!=='safe'):[]}
// a person standing, walking, running, crouching with hands over the head, or sitting
function poseC(c){if(c.st==='down'){poseZ(c);return}const p=[];for(let i=0;i<17;i++)p.push([0,0,0]);const sp=Math.hypot(c.vx,c.vz),mv=clamp(sp/1.3,0,1),run=clamp((sp-2.2)/3,0,1),ph=c.ph,s=Math.sin(ph),t=c.t,A=mix(.36,.8,run)*mv,cr=c.cr*(1-c.sit),st=c.sit;
  p[0]=[.03+run*.14+cr*.1,s*.06*mv,0];p[1]=[.04+run*.14+cr*.32,-s*.05*mv,0];p[2]=[.03+run*.1+cr*.22,0,Math.sin(t*.8)*.03*(1-mv)];p[3]=[-.04+cr*.25,c.hy*.4+Math.sin(t*.4+c.lane*9)*.12*(1-mv)*(1-cr),0];p[4]=[-.06-run*.12+cr*.25+st*.05,c.hy*.6,0];
  for(const[o,q,sg]of[[11,0,1],[14,Math.PI,-1]]){const sn=Math.sin(ph+q),k=Math.max(0,Math.cos(ph+q));p[o]=[-sn*A-run*.12-cr*1.15-st*1.5,0,sg*(.04+cr*.12)];p[o+1]=[mix(.6,1.3,run)*k*mv+.05+cr*2.1+st*1.5,0,0];p[o+2]=[-.05-cr*.95+st*.05,0,0]}
  for(const[o,q,sg]of[[5,Math.PI,1],[8,0,-1]]){const sn=Math.sin(ph+q),hand=c.cover;p[o]=[mix(sn*A*1.1-run*.3-st*.45-cr*.5,-2.75,hand),0,sg*mix(.07+run*.06,.5,hand)];p[o+1]=[mix(-.16-run*1.2-st*.55-cr*.6,-2.0,hand),0,0];p[o+2]=[0,0,0]}
  if(c.st==='priest'){const a=t*2.3;p[5]=[-2.35+Math.sin(a)*.4,0,.25+Math.cos(a)*.4];p[6]=[-.35,0,0];p[8]=[-1.05,0,-.3];p[9]=[-1+Math.sin(t*11)*.25,0,0]}else if(c.st==='pray'){p[5]=[-1.15,0,.42];p[6]=[-1.55,0,0];p[8]=[-1.15,0,-.42];p[9]=[-1.55,0,0]}else if(c.st==='march'){if(c.torch){p[5]=[-2.5,0,.18];p[6]=[-.25,0,0]}else if(c.drum){p[5]=[-.85,0,.35];p[6]=[-1.3+Math.sin(t*14)*.35,0,0];p[8]=[-.85,0,-.35];p[9]=[-1.3+Math.cos(t*14)*.35,0,0]}}
  const py=mix(mix(.95,.52,cr),.52,st),bob=(Math.abs(Math.cos(ph))*.045-.03)*mv*(1+run*.6),S=c.s,R=[],T=[],o=c.bones,root=eul3(0,c.yaw,0),sy=c.y+(st>.5&&c.slot?(c.slot.it.name==='Chowki_Platform'?.0:-.02):0);
  for(let i=0;i<17;i++){const q=eul3(...p[i]),a=PAR[i];if(a<0){R[0]=m3(root,q);T[0]=[c.x,sy+(py+bob)*S,c.z]}else{R[i]=m3(R[a],q);const d=[J[i][0]-J[a][0],J[i][1]-J[a][1],J[i][2]-J[a][2]],r=R[a];T[i]=[T[a][0]+(r[0]*d[0]+r[1]*d[1]+r[2]*d[2])*S,T[a][1]+(r[3]*d[0]+r[4]*d[1]+r[5]*d[2])*S,T[a][2]+(r[6]*d[0]+r[7]*d[1]+r[8]*d[2])*S]}
    const r=R[i],b=J[i];for(let k=0;k<3;k++){const n=i*12+k*4;o[n]=r[k*3]*S;o[n+1]=r[k*3+1]*S;o[n+2]=r[k*3+2]*S;o[n+3]=T[i][k]-(r[k*3]*b[0]+r[k*3+1]*b[1]+r[k*3+2]*b[2])*S}}
  c.J=T}
