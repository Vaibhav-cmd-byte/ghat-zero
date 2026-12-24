// ---------------------------------------------------------------- net.js: play with friends, phone to phone
'use strict';
// There is no game server. Every player holds a direct WebRTC link to every other player (a mesh).
// A small public matchmaker (PeerServer) only introduces the phones to each other; no game data passes through it.
//  - Movement: 20 small packets a second over a lossy, unordered channel. Each phone draws the others slightly in the
//    past, just enough to hide that link's jitter, and predicts ahead when a packet is late.
//  - Hits: the shooter decides, against exactly what was on their screen, so ping never makes a good shot miss.
//    The player who was hit checks the claim, takes the damage, and tells everyone if they went down.
const NET=Object.assign({host:'0.peerjs.com',port:443,secure:true,path:'/',key:'peerjs',max:8,time:300,
  ice:[{urls:'stun:stun.l.google.com:19302'},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}]},window.NETCFG||{});
MODE.friends={name:'Friends',n:NET.max,ai:'medium',z:0,dmg:6,zg:1,zs:1,hp:100,res:120,meds:2};
LOOT.friends={per:45,kill:{ammo:0,med:0,armor:0},zom:0,low:0};HELP.friends=1;
const net={on:false,code:'',id:'',rank:0,peers:new Map(),sock:null,door:null,round:null,kills:0,deaths:0,ep:0,shots:0,menu:false,sendT:0,over:false,lastBy:null,tries:0,
  // match.js: match type, my side (0 = none), the side I ask for, round id, who is on which side, score, solo = no friends, just bots
  mt:'ffa',side:0,sd:1,rid:0,w:{},ts:[0,0],low:[0,0],solo:false,place:null,rs:0,frz:0,rt:0,late:0,away:0,scT:0,own:false,duelOn:null,q:[],lastA:-1};
const isNet=()=>G.mode==='friends';
const VOW='BCDFGHJKLMNPQRSTVWXZ23456789',rid=n=>{const a=crypto.getRandomValues(new Uint8Array(n));return[...a].map(v=>VOW[v%VOW.length]).join('')};
const doorId=c=>'ghatzero1-'+c,nowMs=()=>performance.now();
const cleanName=s=>String(s??'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim().slice(0,14);
const codeLen=()=>NET.srvOn?6:4,cleanCode=s=>String(s??'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,codeLen());
const num=(v,a,b)=>Number.isFinite(+v)?clamp(+v,a,b):a;
let nameC=cleanName(store.get('name',''));const myName=()=>nameC||'Player';
const ready=()=>[...net.peers.values()].filter(p=>p.open);
const leader=()=>ready().reduce((a,p)=>p.rank<a.rank?p:a,{rank:net.rank,me:1});
const isLeader=()=>!!leader().me;

// ---- the matchmaker: one web socket that passes offers and answers around
function matchmaker(id,on){const S={id,tok:rid(10),dead:false,ok:false,n:0};
  const url=`${NET.secure?'wss':'ws'}://${NET.host}:${NET.port}${NET.path}peerjs?key=${NET.key}&id=${encodeURIComponent(id)}&token=${S.tok}&version=1.5.4`;
  S.send=(type,dst,payload)=>{if(S.ws&&S.ws.readyState===1)S.ws.send(JSON.stringify({type,dst,payload}))};
  S.close=()=>{S.dead=true;clearInterval(S.hb);clearTimeout(S.rt);try{S.ws.close()}catch{}};
  const open=()=>{let ws;try{ws=S.ws=new WebSocket(url)}catch{return on.fail?.('net')}
    ws.onmessage=e=>{if(S.dead||S.ws!==ws)return;let m;try{m=JSON.parse(e.data)}catch{return}if(m.type==='OPEN'){S.ok=true;S.n=0;on.open?.()}else if(m.type==='ID-TAKEN'){S.close();on.taken?.()}else if(m.type==='ERROR'||m.type==='INVALID-KEY'){on.fail?.('busy')}else on.msg?.(m)};
    ws.onclose=()=>{if(S.dead||S.ws!==ws)return;S.ok=false;if(++S.n>2)on.fail?.('net');S.rt=setTimeout(open,Math.min(15000,1500*S.n))}};
  S.hb=setInterval(()=>S.send('HEARTBEAT'),5000);open();return S}

// ---- rooms
function netError(t){net.err=t;lobby()}
function netFs(){audioInit();if(TOUCH)try{const r=document.documentElement.requestFullscreen?.({navigationUI:'hide'});r?.then(()=>screen.orientation?.lock?.('landscape').catch(()=>{})).catch(()=>{})}catch{}}
function netOpen(code,next){net.on=true;net.code=code;net.err='';net.id='gz'+rid(14);net.busy=true;clearTimeout(net.to);net.to=setTimeout(()=>{if(net.busy)netFail('Could not reach the matchmaker. Check your internet and try again.')},15000);
  net.sock=matchmaker(net.id,{open(){if(net.started)return;net.started=true;next()},msg:netSignal,taken(){netFail('Something went wrong. Try again.')},fail(){if(!net.started)netFail('Could not reach the matchmaker. Check your internet and try again.')}});lobby()}
function netFail(t){netReset();net.err=t;if(G.state==='menu')lobby()}
function netReset(){clearTimeout(net.to);for(const p of net.peers.values())netShut(p);net.peers.clear();net.sock?.close();net.door?.close();Object.assign(net,{on:false,sock:null,door:null,started:false,busy:false,round:null,code:'',rank:0,next:2,knocks:[],over:false,mt:'ffa',side:0,solo:false,w:{},rs:0,frz:0,duelOn:null,q:[],nb:[]});you.team=undefined}
function netCreate(){netReset();netFs();netOpen(rid(4),()=>{net.rank=1;net.next=2;openDoor(true)})}
function netJoin(code){netReset();netFs();code=cleanCode(code);if(code.length!==4){net.err='The room code has 4 letters or numbers.';return lobby()}/*p2p*/netOpen(code,()=>net.sock.send('OFFER',doorId(code),{knock:1}))}
// the leader keeps the room's door open so new friends can walk in with the code
function openDoor(first){if(net.door||!net.on)return;const D=net.door=matchmaker(doorId(net.code),{open(){if(first){net.busy=false;first=false;clearTimeout(net.to);lobby()}},
    taken(){if(net.door===D)net.door=null;if(first){net.code=rid(4);openDoor(true)}else setTimeout(()=>net.on&&isLeader()&&openDoor(),8000)},
    msg(m){if(m.type==='OFFER'&&m.payload?.knock&&m.src){const ids=[net.id,...ready().map(p=>p.id)];if(ids.length>=NET.max)return D.send('ANSWER',m.src,{full:1});
      // friends who knocked a moment ago are still connecting: count them in, so everyone ends up linked to everyone
      const t=nowMs();net.knocks=(net.knocks||[]).filter(k=>t-k.t<20000&&k.id!==m.src&&!ids.includes(k.id));if(ids.length+net.knocks.length>=NET.max)return D.send('ANSWER',m.src,{full:1});D.send('ANSWER',m.src,{room:ids.concat(net.knocks.map(k=>k.id)),rank:net.next=Math.max(net.next||2,net.rank+1,...ready().map(p=>p.rank+1),...net.knocks.map(k=>k.r+1)),host:net.id});net.knocks.push({id:m.src,t,r:net.next})}}})}
function netLeave(){if(net.on){netAll({k:'bye'});if(NET.srvOn)srvFlush()/* now, before the line is closed */}netReset();net.err='';if(G.mode==='friends'){clearMatch();zone.on=false;G.mode='easy';pl.down=0}G.sel=store.get('mode2','aura');if(!okSel(G.sel))G.sel='aura';G.state='menu';net.menu=false;document.body.classList.remove('net','hunt','vs')}

// ---- links
function netSignal(m){const src=String(m.src||''),P=m.payload||{};
  if(m.type==='EXPIRE'){if(net.busy&&src===doorId(net.code))netFail(`No room with the code ${net.code}. Ask your friend to check it, and to keep the room open.`);return}
  if(src===doorId(net.code)&&m.type==='ANSWER'){if(!net.busy)return;if(P.full)return netFail('That room is full.');if(!Array.isArray(P.room))return;net.rank=num(P.rank,2,1e6);net.hostId=String(P.host);for(const id of P.room.slice(0,NET.max))if(typeof id==='string'&&id!==net.id)link(id,true);clearTimeout(net.to);net.to=setTimeout(()=>{if(net.busy)netFail('Found the room, but the two phones could not reach each other. Try again with both on the same Wi-Fi or hotspot.')},20000);return}
  let p=net.peers.get(src);
  if(m.type==='OFFER'&&P.sdp){if(p&&p.open)return;if(p){netShut(p);net.peers.delete(src);}if(net.peers.size>=NET.max+2)return;p=link(src,false);p.pc.setRemoteDescription(P.sdp).then(()=>p.pc.setLocalDescription()).then(()=>{net.sock.send('ANSWER',src,{sdp:p.pc.localDescription});flushIce(p)}).catch(()=>{});return}
  if(!p)return;
  if(m.type==='ANSWER'&&P.sdp)p.pc.setRemoteDescription(P.sdp).then(()=>flushIce(p)).catch(()=>{});
  else if(m.type==='CANDIDATE'&&P.ice){if(p.pc.remoteDescription)p.pc.addIceCandidate(P.ice).catch(()=>{});else if(p.iq.length<60)p.iq.push(P.ice)}}
function flushIce(p){for(const c of p.iq.splice(0))p.pc.addIceCandidate(c).catch(()=>{})}
function link(id,call){const pc=new RTCPeerConnection({iceServers:NET.ice}),p={id,pc,call,iq:[],open:false,name:'Player',rank:1e9,ping:0,off:null,m0:1e15,m1:1e15,mt:0,iv:50,snap:nowMs(),jit:0,buf:[],kills:0,deaths:0,seen:nowMs(),body:null,shotN:null,t0:nowMs()};net.peers.set(id,p);
  // two channels agreed in advance: 0 = fast and lossy (movement), 1 = reliable (hits, names, rounds)
  p.fast=pc.createDataChannel('f',{negotiated:true,id:0,ordered:false,maxRetransmits:0});p.sure=pc.createDataChannel('s',{negotiated:true,id:1});p.fast.binaryType='arraybuffer';
  p.fast.onmessage=e=>{p.seen=nowMs();if(e.data instanceof ArrayBuffer)netFast(p,e.data)};p.sure.onmessage=e=>{p.seen=nowMs();if(typeof e.data!=='string'||e.data.length>2000)return;let m;try{m=JSON.parse(e.data)}catch{return}if(m&&typeof m==='object')netSure(p,m)};
  p.sure.onopen=()=>netSend(p,hello());p.sure.onclose=()=>netDrop(p);
  pc.onicecandidate=e=>{if(e.candidate)net.sock?.send('CANDIDATE',id,{ice:e.candidate.toJSON()})};
  pc.onconnectionstatechange=()=>{const s=pc.connectionState;if(s==='failed'||s==='closed')netDrop(p)};
  if(call)pc.setLocalDescription().then(()=>net.sock.send('OFFER',id,{sdp:pc.localDescription})).catch(()=>netDrop(p));return p}
function netShut(p){p.dead=true;if(p.rtc)rtcClose(p);for(const c of[p.fast,p.sure])if(c)c.onmessage=c.onclose=c.onopen=null;if(!p.pc)return;p.pc.onconnectionstatechange=p.pc.onicecandidate=null;setTimeout(()=>{try{p.pc.close()}catch{}},80)}
function netDrop(p,bye){if(p.dead)return;const was=p.open;netShut(p);if(net.peers.get(p.id)===p)net.peers.delete(p.id);if(p.body){bots=bots.filter(b=>b!==p.body);p.body=null;$('dirs').innerHTML=''}if(!was)return lobby();if(isNet()&&G.state==='play')line(p.name+(bye?' left':' lost connection'));vsLeft(p,bye);
  // everyone vanished at once without a goodbye: it was my own connection, so walk back in
  if(!bye&&!NET.srvOn&&net.on&&!ready().length&&net.rank>1&&!net.back){net.back=true;const c=net.code,go=G.state;setTimeout(()=>{net.back=false;if(!net.on||ready().length||net.code!==c)return;const r=net.round;if(go==='play')line('Reconnecting');netJoin(c);net.round=r},1200)}
  else if(net.on&&isLeader()&&!NET.srvOn)openDoor();lobby()}
const netSend=(p,m)=>{if(p.sure.readyState==='open')p.sure.send(JSON.stringify(m))},netAll=m=>{const s=JSON.stringify(m);for(const p of net.peers.values())if(p.sure.readyState==='open')p.sure.send(s)};
const leftS=()=>!net.round?0:Math.max(0,net.solo?net.round.left:(net.round.end-Date.now())/1000); /* alone, the clock stops with the game */
// v: 2 = knows 1v1, 4v4 and the places in match.js. mc: the match I would start. sd: the side I would like
// mp: the city this phone has built (KN.sig in kanpur.js, 0 = the old map). Phones with different cities cannot share a match:
// walls and starting places would not agree
const myMap=()=>KN.on?KN.sig:0,sameMap=p=>(p.mp||0)===myMap(),offMap=()=>ready().filter(p=>!sameMap(p)).map(p=>p.name);
const offMsg=L=>`${L.join(', ')} ${L.length>1?'have':'has'} a different version of the map. Update the game on every phone, then make a new room.`;
const hello=()=>{const R=vsRound(),ffa=R&&R.t==='ffa';return{k:'hi',v:2,mp:myMap(),rt:NET.srvOn&&RTC.on?1:0,lt:E.lite?1:0,n:myName(),r:net.rank,kl:net.kills,d:net.deaths,sd:net.sd,bc:nbPick(),mc:mkCfg(),q:net.q,round:ffa?R:null,rd:ffa?null:R}};

// ---- reliable messages
function netSure(p,m){if(p.open&&!sameMap(p)&&!['hi','bye','start'].includes(m.k))return;switch(m.k){
  case'hi':{const first=!p.open;p.name=cleanName(m.n)||'Player';p.rank=num(m.r,1,1e6);p.kills=num(m.kl,0,255);p.deaths=num(m.d,0,255);p.bc=nbClean(m.bc);p.v=num(m.v,0,99)|0;p.mp=num(m.mp,0,4294967295)>>>0;p.lt=m.lt===undefined?undefined:m.lt?1:0;if(m.rt&&NET.srvOn&&srv.slot<p.slot)rtcOpen(p,true);p.sd=m.sd===2?2:1;p.mc=mkClean(m.mc);p.q=Array.isArray(m.q)?m.q.slice(0,8).map(String):[];p.open=true;if(p.body)p.body.name=p.name;if(net.busy){net.busy=false;clearTimeout(net.to)}
    if(first){snd.pick();if(!sameMap(p)){if(isNet()&&G.state==='play')line(p.name+' has a different version of the map')}else if(isNet()&&G.state==='play')vsJoined(p);else if(m.rd&&typeof m.rd==='object')vsWalkIn(m.rd);else if(m.round&&(!net.round||leftS()<=0))startNet({...m.round,t:'ffa',left:num(m.round.left,1,NET.time)})}if(!isLeader()&&net.door){net.door.close();net.door=null}lobby();break}
  case'start':if(p.open&&p.rank===leader().rank&&!isLeader())sameMap(p)?vsBegin(m):lobby();break;
  case'rtc':if(NET.srvOn)rtcSignal(p,m);break;
  case'sc':vsScore(p,m);break;
  case'end':vsOver(p,m);break;
  case'bs':nbState(p,m);break;
  case'bh':nbHurt(p,m);break;
  case'bf':nbShot(p,m);break;
  case'bd':nbDied(p,m);break;
  case'evt':if(isNet()&&G.state==='play'&&!isLeader()&&(m.e==='holi'||m.e==='train'))kashiEvent(m,false);break;
  case'hit':netHurt(p,m);break;
  case'die':netDied(p,m);break;
  case'gas':{const g=W.gas[num(m.i,0,W.gas.length-1)|0];if(isNet()&&G.state==='play'&&g&&!g.hide){explode(g,(m.b&&nbById(String(m.b)))||p.body||undefined)}break}
  case'panic':if(isNet()&&G.state==='play')crowdPanic(num(m.x,-400,400),num(m.z,-400,400),'shot',false);break;
  case'brk':{const it=(W.brk||[])[num(m.i,0,(W.brk||[1]).length-1)|0];if(isNet()&&G.state==='play'&&it)brkBreak(it,p.body,true);break}
  case'sum':p.kills=num(m.kl,0,255);p.deaths=num(m.d,0,255);break;
  case'bye':netDrop(p,true)}}

// ---- fast packets: 0 = where I am, 1 = ping, 2 = pong
const AB=new ArrayBuffer(29),DV=new DataView(AB),i16=v=>clamp(Math.round(v),-32767,32767),wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
function netState(){const D=DV;D.setUint8(0,0);D.setFloat64(1,nowMs());D.setInt16(9,i16(pl.x*100));D.setInt16(11,i16(pl.y*100));D.setInt16(13,i16(pl.z*100));D.setInt16(15,i16(wrapA(pl.yaw+Math.PI)*10000));D.setInt16(17,i16(clamp(pl.pitch+gun.rp,-1.5,1.5)*10000));D.setInt8(19,clamp(Math.round(pl.vx*12),-127,127));D.setInt8(20,clamp(Math.round(pl.vz*12),-127,127));
  D.setUint8(21,(pl.crouch>.5?1:0)|(pl.down>0?2:0)|(gun.rel>0?4:0)|(pl.heal>0?8:0)|(pl.run>.5?16:0)|(net.menu?32:0)|(pl.safe>0?64:0));D.setUint8(22,clamp(Math.ceil(pl.hp),0,100));D.setUint8(23,net.shots&255);D.setUint8(24,net.kills&255);D.setUint8(25,net.deaths&255);D.setUint8(26,net.ep&255);D.setUint8(27,net.side);D.setUint8(28,net.rid);return AB}
function netFast(p,ab){const D=new DataView(ab);if(ab.byteLength<9)return;const k=D.getUint8(0),t=D.getFloat64(1),now=nowMs();if(!Number.isFinite(t))return;
  if(k===1){D.setUint8(0,2);if(p.fast.readyState==='open')p.fast.send(ab);return}
  if(k===2){const r=clamp(now-t,0,3000);p.ping=p.ping?p.ping*.8+r*.2:r;return}
  if(k===3)return nbState(p,{t,s:new Uint8Array(ab,9)}); /* bots, over a direct line */
  if(k!==0||ab.byteLength<27||!sameMap(p))return;
  // teams: only friends who are in this very match count, and their packets say which side they are on
  if(isVs()){if(ab.byteLength<29||D.getUint8(28)!==net.rid)return;const sd=D.getUint8(27);if(sd!==1&&sd!==2)return;if(p.side!==sd||!p.body){p.side=net.w[p.id]=sd;const b=netBodyFor(p);b.team=sd;vsDress(b)}}
  const s={t,x:D.getInt16(9)/100,y:D.getInt16(11)/100,z:D.getInt16(13)/100,yaw:D.getInt16(15)/10000,pit:D.getInt16(17)/10000,vx:D.getInt8(19)/12,vz:D.getInt8(20)/12,f:D.getUint8(21),hp:D.getUint8(22),n:D.getUint8(23),ep:D.getUint8(26)};
  s.x=clamp(s.x,-LIM.x,LIM.x);s.z=clamp(s.z,LIM.z0,LIM.z1);if(netTake(p,s)){p.kills=D.getUint8(24);p.deaths=D.getUint8(25)}}
// file one snapshot of a friend or a bot. True when it is the newest
function netTake(p,s){const t=s.t,now=nowMs();
  // learn the other phone's clock from its quickest packets; the spread of the rest is the jitter
  const B=p.buf;p.snap=now;for(let i=B.length-1;i>=0&&B[i].t>=t;i--)if(B[i].t===t)return false; /* seen already: it also came the other way */
  const o=now-t;if(now-p.mt>2500){p.mt=now;p.m1=p.m0;p.m0=o}p.m0=Math.min(p.m0,o);p.off=Math.min(p.m0,p.m1);p.jit+=(Math.min(300,o-p.off)-p.jit)*(o-p.off>p.jit?.25:.02);
  let i=B.length;if(i&&t-B[i-1].t>0&&t-B[i-1].t<400)p.iv+=(t-B[i-1].t-p.iv)*.08;while(i>0&&B[i-1].t>t)i--;const newest=i===B.length;B.splice(i,0,s);if(B.length>40)B.shift();return newest}
setInterval(()=>{if(!net.on)return;const b=new ArrayBuffer(9),D=new DataView(b);D.setUint8(0,1);D.setFloat64(1,nowMs());const t=nowMs(),big=ready().length>3&&(net.pt=(net.pt||0)+1)%3;/* a full room measures its pings less often */for(const p of[...net.peers.values()]){if(!big&&p.open&&p.fast.readyState==='open')p.fast.send(b);if(p.open?t-p.seen>25000:t-p.t0>30000)netDrop(p)}if(net.started&&!net.busy&&isLeader()&&!NET.srvOn)openDoor();if(!$('lobby').hidden)lobby()},1000);

// ---- a friend's body: a bot without a brain, driven by packets
const NOBRAIN={hear(){},died(){},hurt(){},dealt(){},update(){return{}}};
function netBodyFor(p){if(p.body)return p.body;let h=7;for(const c of p.id)h=(h*31+c.charCodeAt(0))>>>0;const b=makeBot(h%3,zone.x,zone.z,'medium');b.id=p.id;b.name=p.name;b.net=p;b.brain=NOBRAIN;const o=OUT[h%3],q=(a,k)=>a[(h>>>k)%a.length];b.pal.set([...q([[.30,.19,.125],[.38,.255,.18],[.21,.13,.085]],3),...q(o[1],6),...q(o[2],9),...q(o[3],12)]);if(p.side){b.team=p.side;vsDress(b)}p.body=b;p.buf=[];p.shotN=null;p.epS=null;return b}
function netBodies(dt){for(const p of net.peers.values())if(p.open&&p.body)netPose(p.body,dt);for(const b of net.nb)if(b.net&&!b.out)netPose(b,dt)}
// where was this player at sender-time T? Between two packets: blend. Past the newest: predict from speed, up to a quarter second
function netAt(p,T){const B=p.buf;if(!B.length)return null;const L=B[B.length-1];if(T>=L.t){const e=Math.min(250,T-L.t)/1000,k=L.f&2?0:e;return{...L,x:L.x+L.vx*k,z:L.z+L.vz*k,late:T-L.t}}
  let i=B.length-1;while(i>0&&B[i-1].t>T)i--;if(!i)return B[0];const a=B[i-1],b=B[i];if(a.ep!==b.ep)return a;const u=(T-a.t)/(b.t-a.t);return{...a,x:mix(a.x,b.x,u),y:mix(a.y,b.y,u),z:mix(a.z,b.z,u),yaw:a.yaw+wrapA(b.yaw-a.yaw)*u,pit:mix(a.pit,b.pit,u),vx:mix(a.vx,b.vx,u),vz:mix(a.vz,b.vz,u)}}
const netDelay=p=>clamp(p.iv+5+p.jit*1.6,55,320); /* a slow phone sends fewer packets, a shaky link sends them unevenly: wait just long enough for both */
function netPose(b,dt){const p=b.net,want=netDelay(p);p.dl=p.dl?damp(p.dl,want,1.5,dt):want;p.os=p.os===undefined||Math.abs(p.off-p.os)>300?p.off:damp(p.os,p.off,2,dt);const s=netAt(p,nowMs()-p.os-p.dl);b.away=nowMs()-p.snap>2500;if(!s||p.epS===null&&s.f&2)return;if(p.epS===null)bots.push(b);
  if(s.f&2){if(!b.dead)netFall(b);return}
  if(b.dead||p.epS!==s.ep){if(b.dead&&p.epS===s.ep)return;/* told they are down before the old packets ran out */p.epS=s.ep;Object.assign(b,{x:s.x,y:s.y,z:s.z,dead:0,k:'human',sink:0,push:0,st:0,sv:0,spot:0,J:null,head:null,vis:undefined,ex:0,ez:0})}
  // slide out small errors instead of snapping
  let x=s.x,z=s.z;const ox=b.x,oz=b.z,gap=Math.hypot(x-ox,z-oz);if(gap<3){const k=1-Math.exp(-28*dt);x=ox+(x-ox)*k;z=oz+(z-oz)*k}b.x=x;b.z=z;if(s.late>0)pushOut(b,.27,s.y,1.6,.52);b.y=Math.abs(s.y-b.y)<2?damp(b.y,s.y,26,dt):s.y;
  b.pos.x=b.x;b.pos.y=b.y;b.pos.z=b.z;b.vel.x=damp(b.vel.x,s.vx,16,dt);b.vel.z=damp(b.vel.z,s.vz,16,dt);b.yaw=s.yaw;b.aimP=s.pit;b.hp=s.hp;b.stance=s.f&128?'prone':s.f&1?'crouch':'stand';b.job=s.f&4?'reload':s.f&8?'heal':null;b.safe=!!(s.f&64);b.away=b.away||!!(s.f&32);
  const v=Math.hypot(b.vel.x,b.vel.z),d=Math.hypot(b.x-pl.x,b.z-pl.z);b.ph+=v*dt*(b.stance==='stand'?2.3:3.2);b.t+=dt;b.cd-=dt;b.st=Math.max(0,b.st-dt*4);b.rd=damp(b.rd,s.f&16&&!(s.n!==p.shotN)?1:0,8,dt);b.sv=damp(b.sv,b.stance==='prone'?2:b.stance==='crouch'?1:0,9,dt);b.stepT=(b.stepT||0)+dt;if(v>1&&b.stepT>.42){b.stepT=0;if(d<(v>5?32:15))snd.bstep(b.x,b.z,v>5)}
  poseH(b);if(p.shotN===null)p.shotN=s.n;let n=(s.n-p.shotN)&255;p.shotN=s.n;if(n>100)n=0;b.firing=n>0;for(let i=0;i<Math.min(n,2);i++)netShot(b,d)}
// what a friend's shot looks and sounds like here. It is only for show: hits arrive as messages
function netShot(b,dp){b.cd=.1;const e=[b.x,b.y+AI.BODY[b.stance].eye,b.z],cp=Math.cos(b.aimP),j=()=>rnd(-.008,.008),d=norm([Math.sin(b.yaw)*cp+j(),Math.sin(b.aimP)+j(),Math.cos(b.yaw)*cp+j()]),w=rayW(e,d,120),L=w?w.t:120,p=[e[0]+d[0]*L,e[1]+d[1]*L,e[2]+d[2]*L],m=b.muz||e;snd.far(b.x,b.z,dp);if(NB.own)noise(b.id,b,'shot',150);if(b.q)crowdPanic(b.x,b.z,'shot',false);if(!mate(b))shots.push({x:b.x,z:b.z,t:1.3});if(shots.length>24)shots.shift();
  part({x:m[0],y:m[1],z:m[2],l:.05,s0:.22,s1:.3,r:11,gc:6,b:2.4,a:.9,k:2,dr:0});const T=[p[0]-m[0],p[1]-m[1],p[2]-m[2]],l=Math.hypot(...T);if(l>5&&Math.random()<.7)tracers.push({f:m,d:norm(T),L:l,t:0});if(w&&w.mat&&Math.hypot(p[0]-pl.x,p[2]-pl.z)<45)impact(w.p,w.n,w.mat);
  const q=clamp((pl.x-e[0])*d[0]+(pl.y+1.4-e[1])*d[1]+(pl.z-e[2])*d[2],0,L);if(q>3&&Math.hypot(e[0]+d[0]*q-pl.x,e[1]+d[1]*q-pl.y-1.4,e[2]+d[2]*q-pl.z)<2)snd.whiz(e[0]+d[0]*q,e[2]+d[2]*q)}
function netFall(b){b.dead=.001;b.hp=0;b.gunM=null;b.firing=false;b.fall=Math.random()<.5?1:-1;b.push=1.2;b.pd=b.pd||[0,0,0];b.k='walk';if(Math.hypot(b.x-pl.x,b.z-pl.z)<70)snd.thud(b.x,b.z)}

// ---- hits
function netHit(b,dmg,d,head){const p=b.net;if(b.dead||!p||!p.open)return;b.st=Math.min(1,b.st+.4);b.hx=-(d[0]*Math.cos(b.yaw)-d[2]*Math.sin(b.yaw));b.hz=d[0]*Math.sin(b.yaw)+d[2]*Math.cos(b.yaw);b.pd=d;if(b.safe)return;if(p.bot)return nbHit(b,dmg,d,head);netSend(p,{k:'hit',d:Math.round(head?50:dmg*.66),h:head?1:0,e:p.epS,x:+b.x.toFixed(1),z:+b.z.toFixed(1)})}
function netHurt(p,m){if(!isNet()||G.state!=='play'||gone()||pl.safe>0||!p.body||mate(p.body)||m.e!==(net.ep&255))return;const t=nowMs();p.hw=(p.hw||[]).filter(x=>t-x<1000);if(p.hw.length>=16)return; /* nobody fires faster than this rifle */p.hw.push(t);
  if(!(Math.hypot(num(m.x,-999,999)-pl.x,num(m.z,-999,999)-pl.z)<9))return; /* they shot at somewhere I have not been lately */net.lastBy=p.id;net.lastT=t;net.lastH=!!m.h;hurtP(num(m.d,1,60),p.body.x,p.body.z,p.name)}
function netDown(){if(pl.down>0)return;const by=net.lastBy&&nowMs()-net.lastT<8000?netWho(net.lastBy):null;net.deaths++;died('you');if(NB.own&&by&&by.q)by.kills++;pl.hp=0;pl.down=3;gun.adsOn=false;fireHeld=false;$('ads').classList.remove('on');netAll({k:'die',by:by?by.id:'',h:net.lastH?1:0});net.lastBy=null;vsDown(net.side);say('Down',by?`${by.name} got you`:pl.killer?`Taken out by ${pl.killer}`:'',2.4);hudK='';net.sendT=0}
function netDied(p,m){if(!isNet())return;if(p.body&&!p.body.dead){netFall(p.body);died(p.id)}if(p.side)vsDown(p.side);if(NB.own){const b=nbById(m.by);if(b)b.kills++}if(m.by===net.id){if(G.state!=='play'&&!net.over)return;net.kills++;G.kills++;if(m.h)G.heads++;gun.res=Math.min(270,gun.res+30);snd.kill();feed((m.h?'Headshot: ':'You took out ')+p.name,1);killCard(p.name,[[m.h?'Headshot':'Kill',1]]);hudK=''}else{const k=netWho(m.by);line(k?`${k.name} took out ${p.name}`:p.name+' went down')}}

// ---- a round
// o = what the room's creator decided. t: match, a: place, left: seconds, b: bots, n: night, f: ends swapped, w: who is on which side, id, sc: score so far
function startNet(o){const t=VS[o.t]?o.t:'ffa',T=t!=='ffa',A=num(o.a,0,PLACES.length-1)|0,P=PLACES[A],M=MODE.friends,left=num(o.left,1,VS[t].time);if(G.bench){G.bench=null;window.SPEC=false;document.body.classList.remove('bench')}hunt.gd=null;document.body.classList.remove('guide');document.body.classList.add('net','hunt');document.body.classList.toggle('vs',T);G.mode='friends';if(!o.solo)G.sel='friends';G.nm=0;
  Object.assign(net,{mt:t,solo:!!o.solo,place:P,rid:num(o.id,0,255)|0,flip:o.f?1:0,w:T?{...o.w}:{},ts:[0,1].map(i=>num(o.sc&&o.sc[i],0,999)|0),low:[0,0],rs:0,rt:0,frz:0,late:0,away:0,scT:0,cl:false,own:false,duelOn:null});net.side=T?net.w[net.id]===2?2:1:0;if(T)net.w[net.id]=net.side;
  if(o.n!==undefined)KS.forceN=o.n?1:0;clearMatch();you.team=net.side||undefined;for(const p of net.peers.values()){p.body=null;p.kills=p.deaths=0;p.side=T?num(net.w[p.id],0,2)|0:0}E.canopy.hide=true;view.me=null;
  Object.assign(net,{round:{a:A,end:Date.now()+left*1000,left},kills:0,deaths:0,shots:0,ep:(net.ep+1)&255,menu:false,over:false,lastBy:null,lootT:0,bk:''});
  Object.assign(G,{state:'play',wave:0,score:0,kills:0,heads:0,shots:0,hits:0,total:ready().length+1,place:0,won:false,rest:0,toSpawn:0});const R=T?P.r:P.rf||P.r;Object.assign(zone,{on:true,x:P.x,z:P.z,radius:R,next:{x:P.x,z:P.z,radius:R-.4},from:null,shrinkStartsIn:1e9,shrinkDuration:30,dps:9});
  au.carry=au.banked=au.lost=au.hold=0;au.pts=[];hunt.lead=null;pl.fast=pl.pow=pl.soft=1;pl.down=9;for(const p of ready())if(!T||p.side)netBodyFor(p);nbStart(o.b);G.total+=net.nb.length;Object.assign(gun,{mag:MAG,res:M.res,cd:0,ads:0,adsOn:false,rel:0,rp:0,ry:0,draw:1,spr:0,flash:0});if(t!=='duel')netSpawn(true);
  $('halo').style.opacity=0;$('crown').hidden=true;$('near').hidden=true;$('shareB').hidden=true;$('lvl').textContent='';$('marks').innerHTML='';$('dirs').innerHTML='';$('feed').innerHTML='';hud.z='';hudK='';marksTick.q=0;E.shadowDirty=true;show('');lock();
  if(t==='duel')vsRoundStart();else if(T)say(P.n,`${VS[t].n}. Blue is your side. First to ${VS[t].goal}.`,3.4);else say(P.n,net.nb.length?`${G.total-net.nb.length} player${G.total-net.nb.length>1?'s':''} and ${nbSay(net.bots)}. Most kills wins.`:`${G.total} players. Most kills wins.`,3);last=nowMs()}
function netSpawn(first){const d=net.mt==='duel';huntPut(d?duelSpot(net.side):net.side?sideSpot(net.side,first):huntSpot(26));if(d)pl.safe=DUEL.freeze+.1;pl.meds=d?1:MODE.friends.meds;gun.mag=MAG;gun.res=d?90:Math.max(gun.res,90);net.ep=(net.ep+1)&255;net.sendT=0;hudK=''}
function netTick(dt){if(net.over)return;if(net.solo)net.round.left-=dt;const vs=net.mt!=='ffa',duel=net.mt==='duel';if(!vs&&leftS()<=0)return netEnd();nbTick(dt);if(vs&&vsTick(dt))return;
  if(!duel){if(pl.down>0&&pl.down<9){pl.down-=dt;if(pl.down<=0)netSpawn()}else if(pl.safe>0){pl.safe-=dt;if(gun.trig)pl.safe=0}
    // ammo and medkit boxes are your own: friends do not see or take them
    if((net.lootT-=dt)<=0){net.lootT=9;for(const[k,n]of[['ammo',6],['med',3]])for(let i=W.pool.filter(l=>!l.hide&&l.kind===k).length;i<n;i++){const p=huntSpot(0);drop(k,p.x,p.z,p.y)}}}
  net.rows=netRows();G.place=net.rows.findIndex(r=>r.me)+1;G.total=net.rows.length}
function netPump(dt){if(!net.on||!isNet()||G.state!=='play'&&G.state!=='over')return;net.sendT-=dt;if(net.sendT>0)return;net.sendT=Math.max(0,net.sendT+(ready().length>4?.066:.05));/* a full room sends a little less */const s=netState();for(const p of net.peers.values())if(p.open&&p.fast.readyState==='open'&&p.fast.bufferedAmount<4000)p.fast.send(s)}
const netRows=()=>[{n:myName(),k:net.kills,d:net.deaths,me:1,s:net.side},...ready().filter(p=>!isVs()||p.side).map(p=>({n:p.name,k:p.kills,d:p.deaths,p:Math.round(p.ping),away:p.body&&p.body.away,s:p.side})),...nbRows()].sort((a,b)=>b.k-a.k||a.d-b.d);
const mmss=t=>`${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`;
function netHud(){const t=Math.ceil(leftS()),R=net.rows||[],vs=isVs(),T0=vs?R.filter(r=>net.mt==='duel'||r.s===net.side):R;$('wvL').textContent='';$('wvR').textContent='';let x;
  if(vs){const du=net.mt==='duel',c=net.cl?0:Math.ceil(DUEL.close-net.rt);x=pl.out?'Outside the circle!':net.place.n;$('wv').textContent=du?'Round '+(net.ts[0]+net.ts[1]+(net.rs>0?0:1)):VS[net.mt].n;
    const k=[vsMine(),vsTheirs(),du?c:t,net.cl,t].join();if(netHud.k!==k){netHud.k=k;$('tsA').textContent=vsMine();$('tsB').textContent=vsTheirs();$('tsT').textContent=du?net.cl?'Closing':mmss(c):mmss(t);$('tsT').className=du&&net.cl||!du&&t<=20?'low':'';$('tsG').textContent=du?net.cl?'Get inside':'Circle closes':'First to '+VS[net.mt].goal;$('tsAn').textContent=du?'You':'Your team';$('tsBn').textContent=du?(R.find(r=>r.s!==net.side)||{n:'Friend'}).n:'Enemy'}}
  else{$('wv').textContent=mmss(t);x=pl.out?'Outside the circle!':R.length<2?'Waiting for friends':`${nth(G.place||1)} of ${G.total}`}
  if(hud.z!==x){hud.z=x;$('lf').textContent=x;$('lf').className=pl.out?'low':''}$('sc').textContent=net.kills;
  const T=T0.slice(0,6);if(!T.some(r=>r.me)&&G.place)T[5]=R[G.place-1];const k=JSON.stringify(T.map(r=>[r.n,r.k,r.me?0:Math.round(r.p/5),r.away]));if(net.bk!==k){net.bk=k;const B=$('board');B.innerHTML='';for(const r of T){const p=document.createElement('p'),n=document.createElement('span'),b=document.createElement('b'),s=document.createElement('small');if(r.me)p.className='me';n.textContent=r.n;s.textContent=r.me?'you':r.bot?'bot':r.away?'away':r.p+' ms';if(!r.me&&!r.bot&&!r.away)s.className=r.p<90?'g':r.p<180?'y':'r';b.textContent=r.k;p.append(n,s,b);B.append(p)}}}
function netEnd(why){const vs=isVs();net.over=true;netAll({k:'sum',kl:net.kills,d:net.deaths});G.state='over';pl.down=0;net.menu=false;net.frz=0;gun.adsOn=false;fireHeld=false;$('ads').classList.remove('on');const V=vs?vsResult(why==='left'):null;say(V?V.title:'Time',V?V.score:'',1.4);if(document.pointerLockElement)document.exitPointerLock();
  setTimeout(()=>{if(G.state!=='over'||!isNet())return;const R=netRows(),w=R[0],tie=R[1]&&R[1].k===w.k&&R[1].d===w.d;if(!V)G.won=!!w.me&&!tie;G.won?snd.win():snd.wave();$('oT').textContent=V?V.title:tie?'Draw':w.me?'You won':w.n+' won';$('oT').className=G.won?'win':'';vsTable();$('oWave').textContent=V?V.score:'#'+(R.findIndex(r=>r.me)+1);$('oWaveL').textContent=V?net.mt==='duel'?'rounds':'score':'place';$('oScore').textContent=net.kills;$('oScoreL').textContent='kills';$('oKills').textContent=net.deaths;$('oKillsL').textContent='times down';$('oHead').textContent=G.heads;$('oHeadL').textContent='headshot kills';$('oAcc').textContent=(G.shots?Math.round(G.hits/G.shots*100):0)+'%';$('oAccL').textContent='accuracy';$('oAura').textContent=V?V.note:net.place.n;$('oBest').textContent='';$('again').textContent=net.solo?'Play again':'Back to room';net.round=null;show('over')},1300)}

// ---- lobby
function netRoom(){clearMatch();zone.on=false;pl.down=0;net.menu=false;G.mode='easy';G.state='menu';you.team=undefined;document.body.classList.remove('net','hunt','vs');show('lobby');lobby()}
function lobby(){const L=$('lobby');if(!L||L.hidden)return;if(mkSolo||$('mkit').parentNode!==$('lbKit')){mkSolo=false;$('lbKit').append($('mkit'))}const room=net.on&&!net.busy;L.classList.toggle('room',room);$('lbIn').hidden=room;$('lbRoom').hidden=$('lbTop').hidden=!room;$('lbWait').hidden=!net.busy;$('lbForm').hidden=!!net.busy;$('lbErr').textContent=net.err||'';if(!room){$('lbGo').hidden=true;$('lbHint').textContent='';return}
  const host=isLeader(),lead=leader(),C=host?mkCfg():lead.mc||{t:'ffa',a:-1},bc=host?nbPick():lead.bc||nbClean(),n=ready().length,old=ready().filter(p=>!(p.v>=2)).map(p=>p.name),off=offMap(),on=net.duelOn;$('lbCode').textContent=net.code;mkShow(C,host);if(on&&(on.end<Date.now()||!Object.keys(on.w).some(id=>net.peers.has(id))))net.duelOn=null;
  // the players: a list, a waiting line for 1v1, or two sides for 4v4
  const all=[{id:net.id,name:myName(),me:1,rank:net.rank,sd:net.sd},...ready()].sort((a,b)=>a.rank-b.rank),U=$('lbList'),W2=C.t==='team'?vsSplit(all):null,line2=C.t==='duel'?vsLine():null;
  const row=(E0,r,t)=>{const e=document.createElement('p'),b=document.createElement('b'),q=document.createElement('span');b.textContent=r.name;q.textContent=[t,r.me?'you':r.rank===undefined?'':r.ping?Math.round(r.ping)+' ms':'connected',!t&&!W2&&r.rank===lead.rank?'starts the game':''].filter(Boolean).join(', ');if(r.rank===undefined)e.className='bot';e.append(b,q);E0.append(e)};U.innerHTML='';U.className=W2?'two':'';
  if(W2){const mine=W2[net.id];for(const sd of[mine,other(mine)]){const D=document.createElement('div'),h=document.createElement('small'),P=all.filter(r=>W2[r.id]===sd);D.className=sd===mine?'ta':'tb';h.textContent=sd===mine?'Your side':'Other side';D.append(h);for(const r of P)row(D,r);const k=4-P.length;if(k>0)row(D,{name:`+ ${k} bot${k>1?'s':''}`});U.append(D)}}
  else if(line2)line2.forEach((id,i)=>{const r=all.find(q=>q.id===id);if(r)row(U,r,all.length>2?i<2?'plays':i===2?'next':'waiting':'')});else for(const r of all)row(U,r);
  if(line2&&all.length<2)row(U,{name:'1 bot'});
  const sw=$('lbSide'),full=W2&&all.filter(r=>W2[r.id]!==W2[net.id]).length>=4;sw.hidden=!W2||n<1;sw.disabled=!!full;
  const go=$('lbGo');go.hidden=!host;go.disabled=!!net.duelOn||off.length>0||C.t==='ffa'&&!n&&!bc.n;const nm=id=>(all.find(r=>r.id===id)||{name:'a friend'}).name,V=VS[C.t],bots=C.t==='ffa'?nbSay(bc):C.t==='team'?`${NB.word[bc.l]} bots fill the empty places`:'';
  $('lbHint').textContent=off.length?offMsg(off):net.duelOn?`${Object.keys(net.duelOn.w).map(nm).join(' and ')} are playing 1v1. You can play when they finish.`:old.length?`${host?'':`Waiting for ${lead.name} to start. `}${old.join(', ')} ${old.length>1?'have':'has'} an older version. 1v1, 4v4 and the new places need the update.`:!host?`Waiting for ${lead.name} to start. ${V.n}${C.a<0?'':' at '+PLACES[C.a].n}.${bots?' '+bots+'.':''}`:!n?`Send the link or the code to your friends.${C.t==='team'?' Friends on your side play with you against the bots.':C.t==='duel'?' Until one joins, you play a bot.':bc.n?' You can also start now with the bots.':''}`:C.t==='duel'&&n>1?'First two in the line play. The winner stays on.':C.t==='team'?`Friends on the same side play together. ${NB.word[bc.l]} bots fill the empty places.`:`${n+1} of ${NET.max} players. Start when everyone is in.`}
const roomLink=()=>SHARE_URL+'?room='+net.code+(NET.srvOn?'&server=1':'&server=0');
{const nm=$('lbName'),cd=$('lbCodeIn');nm.value=cleanName(store.get('name',''));const saveName=()=>{const n=cleanName(nm.value);nm.value=n;if(!n){net.err='Type your name first.';lobby();nm.focus();return false}store.set('name',nameC=n);net.err='';return true};
  $('netB').addEventListener('click',()=>{audioInit();show('lobby');lobby()});$('lbNew').addEventListener('click',()=>saveName()&&netCreate());$('lbJoin').addEventListener('click',()=>saveName()&&netJoin(cd.value));cd.addEventListener('input',()=>{const v=cleanCode(cd.value);if(cd.value!==v)cd.value=v});for(const e of[nm,cd])e.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.target.blur();if(cleanCode(cd.value).length===codeLen())$('lbJoin').click()}});
  $('lbGo').addEventListener('click',()=>{netFs();hostStart()});$('lbSide').addEventListener('click',()=>{const all=[{id:net.id,rank:net.rank,sd:net.sd},...ready()].sort((a,b)=>a.rank-b.rank);net.sd=other(vsSplit(all)[net.id]||1);netAll(hello());lobby()});
  $('lbX').addEventListener('click',()=>{netLeave();show('menu')});$('lbStop').addEventListener('click',()=>{netReset();lobby()});
  $('lbShare').addEventListener('click',async()=>{const t=`Play Ghat Zero with me. Room code ${net.code}:`,b=$('lbShare'),say=x=>{b.textContent=x;setTimeout(()=>b.textContent='Send the link',2500)};try{if(navigator.share){await navigator.share({title:'Ghat Zero',text:t,url:roomLink()});return}}catch(e){if(e.name==='AbortError')return}try{await navigator.clipboard.writeText(t+' '+roomLink());say('Copied')}catch{$('lbHint').textContent=roomLink()}})}
// opened from a friend's link: go straight to the lobby with the code filled in
const OLDROOM='That is a code from an older version. Ask your friend to update the game and make a new room.';
function netBoot(){const c=netBack()||cleanCode(new URLSearchParams(location.search).get('room'));if(NET.srvOn&&c.length===4){net.err=OLDROOM;show('lobby');lobby();return true}if(c.length!==codeLen())return false;$('lbCodeIn').value=c;try{history.replaceState(null,'',location.pathname)}catch{}show('lobby');lobby();if(netBack.go)netJoin(c);return true}
// the page had to reload itself (the phone took the graphics away): walk back into the same room
function netBack(){try{const c=cleanCode(sessionStorage.getItem('gzback'));sessionStorage.removeItem('gzback');netBack.go=NET.srvOn&&c.length===6;return netBack.go?c:''}catch{return''}}
addEventListener('pagehide',()=>{if(net.on)netAll({k:'bye'})});
