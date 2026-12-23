// ---------------------------------------------------------------- netsrv.js: Friends mode through the Ghat Zero match server
'use strict';
// Friends mode uses this by default. ?server=<address> points at another server for testing;
// ?server=0 turns it off and goes back to phone-to-phone links (net.js).
// Each friend still looks like a "peer" to net.js, but every message goes through one WebSocket to the room on the server.
{const q=new URLSearchParams(location.search),v=q.get('server'),cfg0='__GZ_SERVER__',cfg=(window.NETCFG&&NETCFG.srv)||(cfg0.startsWith('__')?'https://ghat-zero.vaibhavsinghthakur27.workers.dev':cfg0);
 const base=v&&/^(https?|wss?):\/\//.test(v)?v:v==='0'?null:cfg;
 NET.srvOn=!!base;NET.srv=base?base.replace(/^http/,'ws').replace(/\/$/,''):null;if(base&&!/^wss:|^ws:\/\/(localhost|127\.)/.test(NET.srv))NET.srv=NET.srv.replace(/^ws:/,'wss:')}
const srv={ws:null,ping:0,pingN:0,tries:0,slot:-1,want:false,lastB:-1,pend:new Map(),pid:''};
function srvPid(){try{let p=sessionStorage.getItem('gzpid');if(!p){p=rid(16);sessionStorage.setItem('gzpid',p)}return p}catch{return srv.pid||(srv.pid=rid(16))}}
if(NET.srvOn){$('lbCodeIn').maxLength=6;$('lbCodeIn').placeholder='6 letters';
  netCreate=function(){netReset();netFs();const job=srv.job={},ab=new AbortController(),to=setTimeout(()=>ab.abort(),12000);net.on=true;net.busy=true;net.err='';lobby();fetch(NET.srv.replace(/^ws/,'http')+'/api/new',{method:'POST',signal:ab.signal}).then(r=>r.json()).then(j=>{clearTimeout(to);if(!net.on||srv.job!==job)return;srvOpen(j.code,true)}).catch(()=>srv.job===job&&net.on&&netFail('Could not reach the game server. Check your internet and try again.'))};
  netJoin=function(code){netReset();netFs();srv.job=null;code=cleanCode(code);if(code.length!==6){net.err=code.length===4?OLDROOM:'The room code has 6 letters.';return lobby()}net.on=true;net.busy=true;net.err='';lobby();srvOpen(code,false)};
  openDoor=function(){}}
function srvOpen(code,create){srvClose();net.code=code;srv.want=true;srv.code=code;srv.create=create;srv.tries=0;srvDial()}
function srvDial(){const u=`${NET.srv}/api/room/${srv.code}?pid=${srvPid()}&name=${encodeURIComponent(myName())}&create=${srv.create?1:0}`;let ws;try{ws=new WebSocket(u)}catch{return netFail('Could not reach the game server.')}ws.binaryType='arraybuffer';srv.ws=ws;
  clearTimeout(srv.to);srv.to=setTimeout(()=>{if(srv.ws===ws&&ws.readyState!==1){try{ws.close()}catch{}}},9000);
  ws.onmessage=e=>{if(srv.ws!==ws)return;if(typeof e.data==='string')srvText(e.data);else srvBin(e.data)};
  ws.onclose=e=>{if(srv.ws!==ws)return;srv.ws=null;if(!srv.want||!net.on)return;
    if(e.code===4000)return;/* refused: the reason came first */if(e.code===4001)return;
    // lost it: walk back in with the same phone id, the room keeps the slot for 20 s
    if(++srv.tries>(net.started?8:3))return netFail(net.started?'Lost the connection to the game server.':'Could not reach the game server. Check your internet and try again.');if(G.state==='play'&&srv.tries===1)line('Reconnecting');if(net.started)srv.create=false;net.busy=!net.started;setTimeout(()=>{if(srv.want&&net.on)srvDial()},Math.min(4000,400*srv.tries));lobby()}}
const srvClose=()=>{srv.want=false;try{srv.ws?.close(1000)}catch{}srv.ws=null};
function srvText(t){let m;try{m=JSON.parse(t)}catch{return}if(!m||typeof m!=='object')return;
  if(m.sys==='err'){srv.want=false;return netFail(m.why==='none'?`No room with the code ${srv.code}. Ask your friend to check it.`:m.why==='full'?'That room is full.':'The server said no. Try again.')}
  if(m.sys==='you'){if(!net.on)return srvClose();/* cancelled while connecting */srv.slot=m.s;net.id='s'+m.s;srv.tries=0;net.rank=m.s+1;net.busy=false;net.started=true;clearTimeout(net.to);net.sock={close:srvClose,send(){}};for(const o of m.peers||[])srvPeer(o.s,o.n);if(srv.back){netAll(hello());if(G.state==='play')line('Back in')}srv.back=true;srvPingNow();lobby();return}
  if(m.sys==='fix'){if(isNet()&&G.state==='play'&&pl.down<=0){const x=num(m.x,-200,200),z=num(m.z,-330,30),y=num(m.y,-20,160);pl.x=x;pl.z=z;pl.y=Math.max(y,floorAt(x,z,y+.5,.6));pl.vx=pl.vz=pl.vy=0;srv.fixes=(srv.fixes||0)+1}return}
  if(m.sys==='join'){const p=srvPeer(m.s,m.n);netSend(p,hello());return}
  if(m.sys==='left'){const p=net.peers.get('s'+m.s);if(p)netDrop(p,!!m.b);/* b: they pressed quit */return}
  if(Number.isInteger(m.f)&&m.m&&typeof m.m==='object'){const p=net.peers.get('s'+m.f)||srvPeer(m.f,'Player');p.seen=nowMs();netSure(p,m.m)}}
function srvBin(ab){const b=new Uint8Array(ab);if(b.length<2)return;const f=b[0];
  if(f===254){const t=new DataView(ab).getFloat64(2),r=clamp(nowMs()-t,0,5000);srv.ping=srv.pingN++?srv.ping*.75+r*.25:r;return}
  const p=net.peers.get('s'+f);if(!p)return;p.seen=nowMs();netFast(p,ab.slice(1))}
// a friend, as net.js expects one: two "channels" that both go through the server
function srvPeer(s,n){const id='s'+s;let p=net.peers.get(id);if(p&&!p.dead)return p;
  p={id,slot:s,pc:null,call:false,iq:[],open:false,name:cleanName(n)||'Player',rank:s+1,ping:0,off:null,m0:1e15,m1:1e15,mt:0,iv:50,snap:nowMs(),jit:0,buf:[],kills:0,deaths:0,seen:nowMs(),body:null,shotN:null,t0:nowMs()};
  p.fast={readyState:'open',send:ab=>{if(!rtcSend(p,ab))srvFast(s,ab)},get bufferedAmount(){return srv.ws?srv.ws.bufferedAmount:0}};p.sure={readyState:'open',send:t=>srvSure(s,t)};net.peers.set(id,p);setTimeout(()=>{if(!p.dead)netSend(p,hello())},0);return p}
// ---- a direct line between two phones, on top of the server
// The server carries everything, always. Each pair of phones also tries to open a direct, lossy line for movement and bots: lower ping,
// and a lost packet never holds up the next one. When the networks do not allow it, or it drops, movement goes through the server again.
const RTC={ice:[{urls:['stun:stun.cloudflare.com:3478','stun:stun.l.google.com:19302']}],on:!!window.RTCPeerConnection&&new URLSearchParams(location.search).get('direct')!=='0'};
const rtcUp=p=>!!(p.rtc&&p.rtc.up&&p.rtc.dc.readyState==='open');
function rtcOpen(p,call){if(!RTC.on||p.dead||p.rtc||(p.rtcN=(p.rtcN||0)+1)>3)return p.rtc;let pc,dc;try{pc=new RTCPeerConnection({iceServers:RTC.ice});dc=pc.createDataChannel('f',{negotiated:true,id:0,ordered:false,maxRetransmits:0})}catch{return null}
  const R=p.rtc={pc,dc,iq:[],up:false,n:0};dc.binaryType='arraybuffer';dc.onmessage=e=>{if(p.dead||!(e.data instanceof ArrayBuffer)||e.data.byteLength>400)return;p.seen=nowMs();netFast(p,e.data)};
  pc.onicecandidate=e=>{if(e.candidate)netSend(p,{k:'rtc',c:e.candidate.toJSON()})};pc.oniceconnectionstatechange=()=>{const s=pc.iceConnectionState;R.up=s==='connected'||s==='completed';if(s==='failed'){rtcClose(p);if(call)setTimeout(()=>rtcOpen(p,true),15000)}};
  if(call)pc.createOffer().then(o=>pc.setLocalDescription(o)).then(()=>netSend(p,{k:'rtc',o:pc.localDescription.sdp})).catch(()=>rtcClose(p));return R}
function rtcSignal(p,m){if(typeof m.o==='string'&&p.rtc)rtcClose(p);const R=p.rtc||(typeof m.o==='string'?rtcOpen(p,false):null);if(!R)return;const pc=R.pc,remote=(type,sdp)=>pc.setRemoteDescription({type,sdp}).then(()=>{for(const c of R.iq.splice(0))pc.addIceCandidate(c).catch(()=>{})});
  if(typeof m.o==='string')remote('offer',m.o).then(()=>pc.createAnswer()).then(a=>pc.setLocalDescription(a)).then(()=>netSend(p,{k:'rtc',a:pc.localDescription.sdp})).catch(()=>rtcClose(p));
  else if(typeof m.a==='string')remote('answer',m.a).catch(()=>rtcClose(p));else if(m.c&&typeof m.c==='object'){if(pc.remoteDescription)pc.addIceCandidate(m.c).catch(()=>{});else if(R.iq.length<40)R.iq.push(m.c)}}
function rtcClose(p){const R=p.rtc;if(!R)return;p.rtc=null;R.pc.onicecandidate=R.pc.oniceconnectionstatechange=R.dc.onmessage=null;try{R.pc.close()}catch{}}
// true: sent, and the server does not need it. One movement packet in five still goes there too, for its speed check and as a safety net
function rtcSend(p,ab){if(!rtcUp(p)||p.rtc.dc.bufferedAmount>3000)return false;try{p.rtc.dc.send(ab)}catch{return false}return new Uint8Array(ab)[0]!==0||!!(p.rtc.n++%5)}
// net.js sends the same packet to each friend; the server can copy it, so send it once. A pong answers one friend's clock, so it goes only to them
function srvFast(s,ab){const ws=srv.ws;if(!ws||ws.readyState!==1)return;const src=new Uint8Array(ab),pong=src[0]===2;if(!pong){const key=src[0]*1e15+new DataView(ab).getFloat64(1);if(key===srv.lastB)return;srv.lastB=key}const b=new Uint8Array(src.length+1);b[0]=pong?s:255;b.set(src,1);ws.send(b)}
function srvSure(s,t){if(!srv.pend.size)queueMicrotask(srvFlush);(srv.pend.get(t)||srv.pend.set(t,new Set()).get(t)).add(s)}
function srvFlush(){const ws=srv.ws,all=[...net.peers.values()].filter(p=>!p.dead).length;for(const[t,S]of srv.pend){if(!ws||ws.readyState!==1)break;if(S.size>=all&&all>1)ws.send(`{"to":-1,"m":${t}}`);else for(const s of S)ws.send(`{"to":${s},"m":${t}}`)}srv.pend.clear()}
function srvPingNow(){const ws=srv.ws;if(!ws||ws.readyState!==1)return;const b=new ArrayBuffer(10),D=new DataView(b);D.setUint8(0,254);D.setUint8(1,1);D.setFloat64(2,nowMs());ws.send(b)}
setInterval(()=>{if(NET.srvOn&&net.on)srvPingNow()},2000);
// your ping to the server, live in the lobby and on the scoreboard
// with a direct line to everyone, that is the ping that matters
setInterval(()=>{if(!NET.srvOn||!net.on)return;const L=ready(),D=L.filter(rtcUp),all=L.length>0&&D.length===L.length,ms=Math.round(all?Math.max(...D.map(p=>p.ping)):srv.ping),live=isNet()&&G.state==='play',e=$('lbPing'),h=$('netPing');
  e.textContent=srv.ws&&srv.ws.readyState===1&&srv.pingN?`Ping ${Math.round(srv.ping)} ms${D.length?`. Direct line to ${D.map(p=>p.name).join(', ')}`:''}`:srv.want?'Connecting':'';h.hidden=!live;h.textContent=ms+(all?' ms direct':' ms');h.className=ms<90?'g':ms<180?'y':'r';
  // a slow line for 8 seconds: say what helps, once per match
  if(!live||ms<230)net.slow=0;else if((net.slow=(net.slow||0)+.5)===8)tips.push(['slow',`Slow connection (${ms} ms). Try the other one: Wi-Fi or mobile data.`])},500);
