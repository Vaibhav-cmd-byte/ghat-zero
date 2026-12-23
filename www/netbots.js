// ---------------------------------------------------------------- netbots.js: enemy bots in Friends rooms
'use strict';
// The room's creator picks how many bots and how hard. One phone, the "owner", thinks for all of them: the longest-standing player
// who is still sending. It tells the others 10 times a second where the bots are; they draw them exactly like friends.
// If the owner leaves or puts the game in the background, the next player's phone takes the same bots over.
//  - You shoot a bot: your phone decides the hit, the owner takes the health off. A bot shoots you: the owner decides, your phone takes the damage.
const NB={max:8,dmg:{easy:4.5,medium:6,hard:9},word:{easy:'Easy',medium:'Medium',hard:'Hard'},own:false,flip:0,sendT:0,from:null};
net.nb=[];
const nbClean=b=>({n:num(b&&b.n,0,7)|0,l:b&&MODE[b.l]&&b.l!=='waves'&&NB.dmg[b.l]?b.l:'medium',nm:num(b&&b.nm,0,19)|0});
const nbPick=()=>nbClean({...store.get('nbots',{n:5,l:'medium'}),nm:Math.floor(rnd(20))});
const nbSay=b=>b&&b.n?`${b.n} ${NB.word[b.l]} bot${b.n>1?'s':''}`:'No bots';
const nbById=id=>net.nb.find(b=>b.id===id),netWho=id=>net.peers.get(id)||nbById(id);
// who thinks for the bots: a strong phone before a weak one, then the longest-standing player who was heard from in the last 3 s
// (a phone in the background goes quiet). Every phone must come to the same answer, so with an older version in the room only the rank counts
function nbOwner(){const t=nowMs(),P=[...net.peers.values()].filter(p=>p.open&&(net.mt==='ffa'||p.side)),weak=P.every(p=>p.lt!==undefined),key=(lt,r)=>(weak&&lt?1e7:0)+r;let o={rank:net.rank,me:1},k=key(E.lite,net.rank);for(const p of P)if(t-p.snap<3000&&key(p.lt,p.rank)<k){o=p;k=key(p.lt,p.rank)}return o}
const nbFresh=q=>Object.assign(q,{buf:[],off:null,os:undefined,dl:0,m0:1e15,m1:1e15,mt:0,iv:100,jit:0,shotN:null});
const nbSkill=()=>VSB[net.mt]&&VSB[net.mt][net.bots.l]||SKILL[net.bots.l];
function nbStart(B){net.nb=[];net.bots=B=nbClean(B);MODE.friends.dmg=(VSB[net.mt]&&VSB[net.mt][B.l]||{dmg:NB.dmg[B.l]}).dmg;minds.on=false;hunt.lead=null;for(const p of net.peers.values())p.snap=nowMs();NB.own=!!nbOwner().me;NB.flip=0;NB.from=null;
  vsBots(B).forEach((V,i)=>{G.nm=B.nm;const b=makeBot(i,zone.x,zone.z,B.l),h=(B.nm*31+i*17+7)>>>0,o=OUT[i%3],q=(a,k)=>a[(h>>k)%a.length];b.team=V.s||undefined;b.out=!!V.out;
    b.id='nb'+i;b.pal.set([...q([[.30,.19,.125],[.38,.255,.18],[.21,.13,.085]],1),...q(o[1],0),...q(o[2],2),...q(o[3],1)]);vsDress(b);b.deaths=0;b.ep=1;b.carry=0;b.greed=99;b.n=0;b.q=nbFresh({bot:b,id:b.id,name:b.name,open:true,snap:nowMs(),epS:null});if(NB.own&&!b.out){const p=nbSpot(b,true);Object.assign(b,{x:p.x,y:p.y,z:p.z,yaw:Math.atan2(zone.x-p.x,zone.z-p.z)});Object.assign(b.pos,{x:p.x,y:p.y,z:p.z})}net.nb.push(b);NB.own?nbTake(b):nbGive(b)});G.nm=0}
const nbSpot=(b,first)=>net.mt==='duel'?duelSpot(b.team):b.team?sideSpot(b.team,first):huntSpot(first?20:18);
// a bot (back) on its feet, on the owner's phone
function nbRise(b){const p=nbSpot(b);Object.assign(b,{x:p.x,y:p.y,z:p.z,dead:0,hp:MODE.friends.hp,k:'human',sink:0,push:0,ammo:30,reserve:90,meds:1,job:null,busy:false,st:0,vx:0,vz:0,yaw:Math.atan2(zone.x-p.x,zone.z-p.z),path:null,goal:null,g:null,sv:0,stuck:0,spot:0,J:null,head:null,first:undefined,ep:(b.ep+1)&255});b.pos.x=p.x;b.pos.y=p.y;b.pos.z=p.z;b.brain=makeBrain(b,nbSkill())}
function nbTake(b){const q=b.q;b.net=null;if(b.out){if(q.epS!==null)b.ep=q.epS;return}if(q.epS!==null)b.ep=q.epS;else if(!bots.includes(b)){if(NB.from!==null||b.x===zone.x&&b.z===zone.z){const s=nbSpot(b);Object.assign(b,{x:s.x,y:s.y,z:s.z})}bots.push(b)}b.path=b.goal=b.g=null;b.job=null;b.busy=false;b.acc=0;b.cd=0;b.safe=b.away=false;b.stuck=0;if(!b.dead)b.hp=Math.max(b.hp,1);b.brain=makeBrain(b,nbSkill())}
function nbGive(b){const q=b.q;nbFresh(q);q.snap=nowMs();q.epS=bots.includes(b)?b.ep:null;b.net=q;b.brain=NOBRAIN;b.firing=false}
// ---- once a frame, on every phone
function nbTick(dt){if(!net.nb.length)return;const o=nbOwner(),want=!!o.me;if(want!==NB.own){if((NB.flip+=dt)>.5){NB.flip=0;NB.own=want;NB.from=null;for(const b of net.nb)want?nbTake(b):nbGive(b)}}else NB.flip=0;
  if(!NB.own)return;
  for(const b of net.nb)if(b.out)continue;else if(b.dead>3.4&&net.mt!=='duel')nbRise(b);else if(!b.dead&&b.reserve<30)b.reserve=90;
  if((NB.sendT-=dt)<=0){NB.sendT=Math.max(0,NB.sendT+.1);if(ready().length)nbSend()}}
// straight to the friends I have a direct line to, through the server to the rest
function nbSend(){const t=Math.round(nowMs()),raw=nbPack(),far=[];let ab=null;for(const p of ready()){if(!NET.srvOn||!rtcUp(p)){far.push(p);continue}if(!ab){ab=new Uint8Array(raw.length+9);ab[0]=3;new DataView(ab.buffer).setFloat64(1,t);ab.set(raw,9)}try{p.rtc.dc.send(ab)}catch{far.push(p)}}if(far.length){const m={k:'bs',t,s:btoa(String.fromCharCode(...raw))};for(const p of far)netSend(p,m)}}
// 18 bytes a bot: 8 bots fit in one 200 byte message. 32 in the flags: this chair is empty, a friend sits there
function nbPack(){const L=net.nb,D=new DataView(new ArrayBuffer(L.length*18));L.forEach((b,i)=>{const o=i*18;D.setInt16(o,i16(b.x*100));D.setInt16(o+2,i16(b.y*100));D.setInt16(o+4,i16(b.z*100));D.setInt16(o+6,i16(wrapA(b.yaw)*10000));D.setInt8(o+8,clamp(Math.round(b.aimP*80),-127,127));D.setInt8(o+9,clamp(Math.round(b.vel.x*12),-127,127));D.setInt8(o+10,clamp(Math.round(b.vel.z*12),-127,127));
    D.setUint8(o+11,(b.stance==='crouch'?1:0)|(b.dead?2:0)|(b.job==='reload'?4:0)|(b.job==='heal'?8:0)|(b.rd>.5?16:0)|(b.out?32:0)|(b.stance==='prone'?128:0));D.setUint8(o+12,clamp(Math.ceil(b.hp),0,255));D.setUint8(o+13,b.n&255);D.setUint8(o+14,b.ep);D.setUint8(o+15,b.kills&255);D.setUint8(o+16,b.deaths&255)});return new Uint8Array(D.buffer)}
function nbState(p,m){if(NB.own||!isNet()||nbOwner()!==p||!m.s||m.s.length>300||!Number.isFinite(m.t))return;let a=m.s;if(typeof a==='string')try{a=Uint8Array.from(atob(a),c=>c.charCodeAt(0))}catch{return}const D=new DataView(a.buffer,a.byteOffset),same=NB.from===p.id;NB.from=p.id;
  net.nb.forEach((b,i)=>{const o=i*18,q=b.q;if(!b.net||o+18>a.length)return;if(!same)nbFresh(q);if(D.getUint8(o+11)&32){if(!b.out)nbBench(b);return}if(b.out){b.out=false;nbFresh(q);q.epS=null}b.kills=Math.max(b.kills,D.getUint8(o+15));b.deaths=Math.max(b.deaths,D.getUint8(o+16));
    netTake(q,{t:m.t,x:clamp(D.getInt16(o)/100,-LIM.x,LIM.x),y:D.getInt16(o+2)/100,z:clamp(D.getInt16(o+4)/100,LIM.z0,LIM.z1),yaw:D.getInt16(o+6)/10000,pit:D.getInt8(o+8)/80,vx:D.getInt8(o+9)/12,vz:D.getInt8(o+10)/12,f:D.getUint8(o+11),hp:D.getUint8(o+12),n:D.getUint8(o+13),ep:D.getUint8(o+14)})})}
// ---- hits
function nbHit(b,dmg,d,head){const o=nbOwner();if(!o.me)netSend(o,{k:'bh',i:+b.id.slice(2),d:Math.round(dmg),h:head?1:0,e:b.q.epS})}
function nbHurt(p,m){if(!NB.own||!isNet()||G.state!=='play'||!p.body)return;const b=net.nb[num(m.i,0,NB.max)|0],t=nowMs();if(!b||b.dead||b.out||m.e!==b.ep||sameSide(b,p.body))return;p.bw=(p.bw||[]).filter(x=>t-x<1000);if(p.bw.length>=16)return;p.bw.push(t);hurtBot(b,num(m.d,1,150),norm([b.x-p.body.x,.01,b.z-p.body.z]),p.body,!!m.h)}
function nbShoots(b,p){if(p.safe||!p.net.open)return;netSend(p.net,{k:'bf',i:+b.id.slice(2),e:p.net.epS})}
function nbShot(p,m){const b=net.nb[num(m.i,0,NB.max)|0];if(!b||nbOwner()!==p||!isNet()||G.state!=='play'||gone()||pl.safe>0||mate(b)||m.e!==(net.ep&255))return;const t=nowMs();NB.hw=(NB.hw||[]).filter(x=>t-x<1000);if(NB.hw.length>=30)return;NB.hw.push(t);net.lastBy=b.id;net.lastT=t;net.lastH=false;hurtP(MODE.friends.dmg,b.x,b.z,b.name)}
// a bot went down on the owner's phone
function nbKilled(b,by,head){b.deaths++;const id=by===you?net.id:by&&by.id||'';if(by&&by.q&&by!==b)by.kills++;netAll({k:'bd',i:+b.id.slice(2),by:id,h:head?1:0});vsDown(b.team);nbTell(b,id,head)}
function nbDied(p,m){if(NB.own||!isNet()||nbOwner()!==p)return;const b=net.nb[num(m.i,0,NB.max)|0];if(!b)return;if(!b.dead&&bots.includes(b))netFall(b);vsDown(b.team);nbTell(b,m.by,m.h)}
function nbTell(b,id,head){if(id===net.id){net.kills++;G.kills++;if(head)G.heads++;gun.res=Math.min(270,gun.res+30);snd.kill();feed((head?'Headshot: ':'You took out ')+b.name,1);killCard(b.name,[[head?'Headshot':'Kill',1]]);hudK=''}else{const k=netWho(id);line(k?`${k.name} took out ${b.name}`:b.name+' went down')}}
const nbRows=()=>net.nb.filter(b=>!b.out).map(b=>({n:b.name,k:b.kills,d:b.deaths,bot:1,s:b.team}));
// ---- the choice in the lobby
{const n=$('lbBots'),l=$('lbBotL'),c=nbPick();n.value=c.n;l.value=c.l;const set=()=>{store.set('nbots',{n:+n.value,l:l.value});l.disabled=!n.parentNode.hidden&&n.value==='0';if(net.on)netAll(hello());lobby()};n.onchange=l.onchange=set}
