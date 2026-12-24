// ---------------------------------------------------------------- me.js: your soldier (third person + Profile screen)
'use strict';
let SOLD=null,soldAsk=false;
// 1.2 MB that only third person and the Profile screen need: fetched the first time one of them asks
function soldierLoad(){if(soldAsk)return;soldAsk=true;const s=document.createElement('script'),v=(document.querySelector('script[src*="game.js"]')||{}).src||'';s.src='soldier.js'+(v.includes('?')?v.slice(v.indexOf('?')):'');s.onerror=()=>{s.remove();setTimeout(()=>soldAsk=false,5000)};document.head.append(s)}
function soldierMesh(){if(!SOLD&&!window.SOLDIER)soldierLoad();if(SOLD||!window.SOLDIER)return SOLD;const d=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),S=window.SOLDIER;SOLD=skinVAO({v:d(S.v),c:d(S.c),i:new Uint32Array(d(S.i).buffer)});window.SOLDIER=null;return SOLD}
// gear, jacket, trousers, boots/gloves/helmet
const KIT_PAL=new Float32Array([.085,.085,.075, .30,.28,.21, .20,.21,.16, .075,.075,.07]);
const me={id:'me',name:'You',x:0,y:0,z:0,yaw:0,vel:{x:0,z:0},sv:0,ph:0,aimP:0,st:0,hx:0,hz:0,rd:0,job:'',cd:0,t:0,stance:'stand',bones:new Float32Array(204),J:null,pal:KIT_PAL,seed:new Float32Array([.31,.57,.75,.10]),mesh:null};
// a plain body under the kit gives the face, neck and anything the outfit leaves open
const meBody={x:0,y:0,z:0,bones:me.bones,J:1,pal:new Float32Array([.34,.22,.15, .30,.28,.21, .20,.21,.16, .075,.075,.07]),seed:me.seed,mesh:null};
function poseMe(dt,still){const ox=me.x,oz=me.z;if(still){me.vel.x=me.vel.z=0}else{me.x=pl.x;me.y=pl.y;me.z=pl.z;me.yaw=pl.yaw+Math.PI;me.vel.x=pl.vx||0;me.vel.z=pl.vz||0;me.ph+=Math.hypot(me.x-ox,me.z-oz)*2.3;me.sv=clamp(pl.crouch||0,0,1);me.aimP=pl.pitch;me.rd=gun.rel>0?1:0;me.cd=gun.cd}
  me.t+=dt;poseH(me);meBody.x=me.x;meBody.y=me.y;meBody.z=me.z;me.mesh=soldierMesh();meBody.mesh=meshes.vest}
const tpOn=()=>opt.tp&&G.state==='play'&&!G.bench&&!!soldierMesh();
const tpK=()=>tpOn()?1-sstep(.15,.6,gun.ads):0;
// pull the camera behind the right shoulder, short of any wall
function tpCam(pos,yaw,pit){const k=tpK();if(k<=0)return pos;const f=[-Math.sin(yaw)*Math.cos(pit),Math.sin(pit),-Math.cos(yaw)*Math.cos(pit)],r=[Math.cos(yaw),0,-Math.sin(yaw)];let d=2.4;const at=d=>[pos[0]-f[0]*d+r[0]*.55*d/2.4,pos[1]-f[1]*d+.12,pos[2]-f[2]*d+r[2]*.55*d/2.4];
  while(d>.35){const q=at(d+.25);if(clearLine(pos[0],pos[1],pos[2],q[0],q[1],q[2]))break;d-=.25}const q=at(Math.max(.35,d));return pos.map((v,i)=>mix(v,q[i],k))}
function meList(){if(isRoam())return RM.bodies();if(tpK()<=.05||!(pl.hp>0||pl.down>0))return[];poseMe(0.016);return[meBody,me]}

// ---- Profile: your soldier on a quiet street, slowly turning
let profSpot=null,profYaw=0,profDrag=null;
function profCam(dt){if(!profSpot){let best=null,bs=-1;for(const[ax,az]of[[4,-92],[84,-196],[-88,-182],[-1,-46]])for(let i=0;i<60;i++){const c=cellPos(openCell(ax+rnd(-30,30),az+rnd(-30,30),6)),y=ground(c.x,c.z);let sc=0;for(let d=2;d<=18;d+=2)if(clearLine(c.x,y+1.2,c.z,c.x,y+1.2,c.z-d)&&clearLine(c.x-1.5,y+1.2,c.z+3,c.x-1.5,y+1.2,c.z-d))sc++;for(const d of[1.5,3])if(clearLine(c.x,y+1,c.z,c.x,y+1,c.z+d)&&clearLine(c.x,y+1,c.z,c.x-1.2,y+1,c.z+d))sc+=2;if(sc>bs){bs=sc;best={x:c.x,y,z:c.z}}}profSpot=best}const asp=canvas.width/canvas.height,P=profSpot,wide=asp>1;if(!profDrag)profYaw+=dt*.25;
  Object.assign(me,{x:P.x,y:P.y,z:P.z,yaw:profYaw,aimP:0,rd:0,cd:0});poseMe(dt,true);meBody.x=P.x;meBody.y=P.y;meBody.z=P.z;
  camF=makeCam([P.x-(wide?.95:0),P.y+(wide?1.08:1.25),P.z+(wide?3.3:4.2)],0,wide?-.04:-.08,0,(wide?34:46)*Math.PI/180,asp,1);return camF}
const profOpen=()=>!$('profile').hidden;
function profFill(){const h=store.get('hunt',{rounds:0,best:0,wins:0}),n=store.get('name','')||'Operator',wins=h.wins||0;$('pfName').textContent=n;
  const S=[['Aura',au.total||0],['Rounds',h.rounds||0],['Wins',wins],['Best round',h.best||0]];$('pfStats').innerHTML=S.map(([a,b])=>`<div><b>${b}</b><span>${a}</span></div>`).join('');
  const pis=wins>0;$('pfPistol').classList.toggle('lock',!pis);$('pfPistolS').textContent=pis?'Unlocked':'Win a round to unlock';$('pfTp').checked=!!opt.tp}
$('profB').addEventListener('click',()=>{profFill();show('profile')});$('pfX').addEventListener('click',()=>show('menu'));
$('pfTp').addEventListener('change',e=>{opt.tp=e.target.checked;store.set('opt',opt);const t=$('tpX');if(t)t.checked=opt.tp});
canvas.addEventListener('pointerdown',e=>{if(profOpen())profDrag={x:e.clientX,y:profYaw}});addEventListener('pointermove',e=>{if(profDrag)profYaw=profDrag.y+(e.clientX-profDrag.x)*.012});addEventListener('pointerup',()=>profDrag=null);
