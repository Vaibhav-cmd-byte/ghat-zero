// ---------------------------------------------------------------- match.js: 1v1, 4v4 teams, and the places they are played in
'use strict';
// Both are Friends matches (net.js, netbots.js) with rules on top. The room's creator picks the match and the place.
//  - 1v1: rounds. One kill ends a round, both start again at their own end, first to 5. A slow round closes the circle.
//  - 4v4: two sides, respawns, first to the target. Bots fill every empty place, and make room when a friend walks in.
//    Friends on the same side are playing together against bots. Nobody can hurt their own side.
// The same rules run on this phone alone against bots, with no internet: "solo".
const VS={ffa:{n:'Free for all',d:'Most kills wins',time:300},duel:{n:'1v1',d:'First to 5 rounds',time:420,goal:5},team:{n:'4v4',d:'Two teams of four',time:420,goal:30}};
// t: which matches a place suits. a, b: where each side starts, [x, z, height]. The first four keep their order: older versions know them by number
const PLACES=[
  {n:'The bazaar',d:'Shops and back lanes',x:4,z:-92,r:48,t:'ffa team',a:[[-25.5,-65.5],[-36.5,-104.5]],b:[[33.5,-65.5],[46.5,-86.5]]},
  {n:'Main street',d:'Houses you can enter',x:84,z:-196,r:45,t:'ffa team',a:[[66.5,-227.5],[105.5,-226.5]],b:[[71.5,-158.5],[96.5,-159.5]]},
  {n:'The basti',d:'Narrow shanty lanes',x:-88,z:-182,r:48,t:'ffa team',a:[[-123.5,-158.5],[-118.5,-212.5]],b:[[-47.5,-192.5],[-50.5,-170.5]]},
  {n:'Purani Kashi',d:'Galis below, roofs above',x:0,z:-167,r:44,rf:36,t:'ffa team',a:[[-26.5,-185.5],[-37.5,-154.5]],b:[[26.5,-193.5],[38.5,-161.5]]},
  {n:'The ghats',d:'Steps, promenade, trains',x:0,z:-46,r:42,t:'ffa team',a:[[-25.5,-19.5],[-35.5,-56.5]],b:[[28.5,-25.5],[29.5,-63.5]]},
  {n:'Goods yard',d:'Warehouse and open fields',x:40,z:-252,r:40,t:'ffa team',a:[[14.5,-228.5],[7.5,-263.5]],b:[[75.5,-250.5],[64.5,-277.5]]},
  {n:'Warehouse',d:'Crates and four doors',x:44,z:-262,r:20,t:'duel',a:[[28.5,-253.5]],b:[[60.5,-267.5]]},
  {n:'Twin chowks',d:'Tight galis',x:0,z:-167,r:24,t:'duel',a:[[-20.5,-165.5]],b:[[16.5,-170.5]]},
  {n:'Rail crossing',d:'Between two trains',x:5,z:-62,r:20,t:'duel',a:[[-9.5,-71.5]],b:[[16.5,-51.5]]},
  {n:'Petrol pump',d:'Pumps, trucks, a shop',x:54,z:-150,r:19,t:'duel',a:[[39.5,-141.5]],b:[[64.5,-162.5]]},
  {n:'Ghat steps',d:'Shrines above the river',x:0,z:-27,r:20,t:'duel',a:[[-17.5,-30.5]],b:[[15.5,-23.5]]},
  {n:'Rooftops',d:'Jump roof to roof',x:0,z:-167,r:22,t:'duel',roof:1,a:[[-17.6,-170.6,6.6]],b:[[16.5,-162.9,6.6]]}];

const DUEL={close:32,dur:28,r:6,freeze:2.2,after:2.6};
// A bot in a big match wins by numbers. Here it stands alone, so it shoots nearly like a person. dmg: a hit on you, first: how long its first shots go wide
const VSB={duel:{easy:{dmg:10,first:.6,react:.52,aimErr:.023,sight:.85,noise:.18,memory:8},medium:{dmg:17,first:.3,react:.32,aimErr:.0128,sight:1,noise:.1,memory:12},hard:{dmg:20,first:.2,react:.25,aimErr:.0094,sight:1.15,noise:.05,memory:20}},
  team:{easy:{dmg:8,first:.8,react:.72,aimErr:.029,sight:.7,noise:.22,memory:6},medium:{dmg:12.5,first:.5,react:.45,aimErr:.0185,sight:.9,noise:.12,memory:10},hard:{dmg:16,first:.35,react:.31,aimErr:.011,sight:1.05,noise:.05,memory:18}}};
const isVs=()=>isNet()&&net.mt!=='ffa',isDuel=()=>isNet()&&net.mt==='duel',frozen=()=>net.frz>0&&isDuel();
// on my side? Nobody is, when everyone plays for themselves
const mate=z=>!!z&&z!==you&&you.team!==undefined&&z.team===you.team;
const sideOf=q=>q===you||q===pl?you.team:q&&q.team;
const sameSide=(a,b)=>a!==b&&sideOf(a)!==undefined&&sideOf(a)===sideOf(b);
const other=s=>3-s;

// ---- where to start
// which end of the place belongs to a side. In a 1v1 the two swap ends every round
const vsEnd=s=>net.place[(s===2?1:0)^(net.flip?1:0)^(net.mt==='duel'?(net.ts[0]+net.ts[1])&1:0)?'b':'a'];
const vsOk=(x,z)=>{const c=cell(x,z);return c>=0&&!W.block[c]&&!W.dead[c]?c:-1};
function duelSpot(s){const P=pick(vsEnd(s));if(P[2])return{x:P[0],y:P[2],z:P[1]};for(let i=0;i<24;i++){const c=vsOk(P[0]+rnd(-1.8,1.8),P[1]+rnd(-1.8,1.8));if(c>=0)return cellPos(c)}return cellPos(openCell(P[0],P[1],5))}
// 4v4: the first start is at your own end. After that: away from the enemy and out of their sight, near your own end when it is still yours
function sideSpot(s,first){const foesL=[],mates=[];for(const b of bots)if(!b.dead)(b.team===s?mates:foesL).push(b);if(!gone())(net.side===s?mates:foesL).push(pl);const E0=vsEnd(s);
  if(first)for(let i=0;i<60;i++){const P=E0[i%E0.length],c=vsOk(P[0]+rnd(-5.5,5.5),P[1]+rnd(-5.5,5.5));if(c<0)continue;const p=cellPos(c);if(Math.hypot(p.x-zone.x,p.z-zone.z)<zone.radius-2&&mates.every(m=>Math.hypot(m.x-p.x,m.z-p.z)>1.7))return p}
  let best=null,bs=-1e9;for(let i=0;i<44;i++){const a=rnd(6.283),r=Math.sqrt(Math.random())*(zone.radius-3),c=vsOk(zone.x+Math.cos(a)*r,zone.z+Math.sin(a)*r);if(c<0)continue;const p=cellPos(c);let d=45,seen=0;for(const f of foesL){const q=Math.hypot(f.x-p.x,f.z-p.z);d=Math.min(d,q);if(!seen&&q<70&&clearLine(f.x,f.y+1.5,f.z,p.x,p.y+1.2,p.z))seen=1}
    const home=Math.min(...E0.map(q=>Math.hypot(q[0]-p.x,q[1]-p.z))),v=d-seen*30-home*.3-(d<14?25:0);if(v>bs){bs=v;best=p}}
  return best||cellPos(openCell(E0[0][0],E0[0][1],6))}

// ---- your side is blue and theirs is red, on every phone
const VSC={mate:[[.05,.14,.40],[.035,.09,.27]],foe:[[.42,.065,.04],[.27,.045,.03]]};
function vsDress(b){if(!b||!isVs()||!b.team)return;const c=VSC[mate(b)?'mate':'foe'];b.pal.set(c[0],3);b.pal.set(c[1],9)}

// ---- bots: one for a 1v1 nobody else has joined, eight chairs for a 4v4 (the ones a friend sits in stay empty)
const vsHere=id=>id===net.id||!!(net.peers.get(id)&&net.peers.get(id).open);
const vsHumans=s=>Object.keys(net.w).filter(id=>net.w[id]===s&&vsHere(id)).length;
function vsBots(B){if(net.mt==='team')return[1,1,1,1,2,2,2,2].map((s,i)=>({s,out:i%4>=4-vsHumans(s)}));if(net.mt==='duel'){const s=vsHumans(1)?2:1;return vsHumans(s)?[]:[{s}]}return Array.from({length:B.n},()=>({s:0}))}
function nbBench(b){b.out=true;b.dead=0;b.J=null;b.firing=false;bots=bots.filter(x=>x!==b);died(b.id);if(b.net){nbFresh(b.q);b.q.epS=null}}
let vsBenT=0;
function vsBench(dt){if((vsBenT-=dt)>0)return;vsBenT=1;const t=nowMs();for(const s of[1,2]){const h=(net.side===s?1:0)+[...net.peers.values()].filter(p=>p.open&&p.side===s&&t-p.snap<8000).length,L=net.nb.filter(b=>b.team===s),on=L.filter(b=>!b.out),want=clamp(4-h,0,4);
    if(on.length>want)nbBench(on.find(b=>b.dead)||on[on.length-1]);else if(on.length<want){const b=L.find(b=>b.out);if(b){b.out=false;nbRise(b);if(!bots.includes(b))bots.push(b)}}}}
// where a bot goes when it has nobody in sight. In a 4v4 some of them stay close to a friend on their side
const vsJit={easy:11,medium:7,hard:4};
function vsGoal(b){const D=p=>Math.hypot(p.x-b.x,p.z-b.z);if(b.g&&b.gT>E.time&&D(b.g)>4)return b.g;b.gT=E.time+rnd(1.6,3);let t=null,bd=1e9,J=net.mt==='duel'?vsJit[net.bots.l]||7:6;
  if(net.mt==='team'&&+b.id.slice(2)%2===0){const H=bots.filter(o=>o.net&&!o.net.bot&&!o.dead&&o.team===b.team);if(!gone()&&net.side===b.team)H.push(pl);for(const h of H)if(D(h)<bd){bd=D(h);t=h}if(t&&bd<13)t=null;else if(t)J=5}
  if(!t){bd=1e9;for(const o of bots)if(!o.dead&&o.team!==b.team){const d=D(o)*rnd(.8,1.25);if(d<bd){bd=d;t=o}}if(!gone()&&net.side!==b.team&&D(pl)<bd)t=pl}
  if(!t)return b.g=null;const c=openCell(t.x+rnd(-J,J),t.z+rnd(-J,J),5),p=c>=0?cellPos(c):null;return b.g=p&&Math.hypot(p.x-zone.x,p.z-zone.z)<zone.radius-2?p:{x:zone.x+(t.x-zone.x)*.8,y:0,z:zone.z+(t.z-zone.z)*.8}}

// ---- the score. Every phone counts, the owner's count is the official one (net.own: the longest-standing player in the match)
const vsMine=()=>net.ts[net.side-1]||0,vsTheirs=()=>net.ts[2-net.side]||0;
function vsDown(s){if(!isVs()||!s||net.over)return;net.ts[2-s]++;hudK='';if(net.mt!=='duel'||net.rs>0)return;net.rs=DUEL.after;net.frz=0;if(!gone())pl.safe=9;const w=s!==net.side;if(w&&Math.max(...net.ts)<VS.duel.goal)setTimeout(()=>{if(isDuel()&&!net.over&&net.rs>0)say('Round won',`${vsMine()} : ${vsTheirs()}`,1.5)},550)}
function vsTick(dt){const g=VS[net.mt].goal,o=nbOwner(),t=leftS(),[a,b]=net.ts;net.own=!!o.me;
  if(net.own){if((net.scT-=dt)<=0){net.scT=.5;netAll({k:'sc',s:net.ts,i:net.rid})}if(Math.max(a,b)>=g&&a!==b||t<=0){netAll({k:'end',s:net.ts,i:net.rid});netEnd();return true}}
  else if(t<=0&&(net.late+=dt)>2){netEnd();return true}
  if(net.mt==='team'){if(net.own)vsBench(dt);return false}
  // 1v1: the friend I was playing went away
  if(!net.solo&&!net.nb.length){if(vsHumans(other(net.side)))net.away=0;else if((net.away+=dt)>12){netEnd('left');return true}}
  if(net.rs>0){if((net.rs-=dt)<=0)vsRoundStart();return false}
  if(net.frz>0){net.frz-=dt;pl.safe=net.frz+.1;if(net.frz<=0){net.frz=0;pl.safe=0;say('Fight','',.7);snd.wave()}return false}
  net.rt+=dt;const k=clamp((net.rt-DUEL.close)/DUEL.dur,0,1);zone.radius=mix(net.place.r,DUEL.r,k);if(k>0&&!net.cl){net.cl=true;zone.next.radius=DUEL.r;say('The circle is closing','Get inside, or lose health',2);snd.wave()}
  return false}
// both back to their own ends, full health, a short look around, then fight
function vsRoundStart(){const[a,b]=net.ts,g=VS.duel.goal;Object.assign(net,{rs:0,rt:0,cl:false,frz:DUEL.freeze});zone.radius=net.place.r;zone.next.radius=net.place.r-.4;for(const c of W.pool)c.hide=true;netSpawn();gun.rel=0;if(NB.own)for(const q of net.nb)nbRise(q);
  say(Math.max(a,b)===g-1&&a!==b?'Match point':'Round '+(a+b+1),a+b?`${vsMine()} : ${vsTheirs()}`:'First to '+g,DUEL.freeze)}
// the owner's score, twice a second. A lower number is only believed when it keeps coming
function vsScore(p,m){if(!isVs()||net.over||m.i!==net.rid||nbOwner()!==p||!Array.isArray(m.s))return;for(const i of[0,1]){const v=num(m.s[i],0,999)|0;if(v>=net.ts[i]){if(v!==net.ts[i])hudK='';net.ts[i]=v;net.low[i]=0}else if(++net.low[i]>4){net.ts[i]=v;net.low[i]=0;hudK=''}}}
function vsOver(p,m){if(!Array.isArray(m.s))return;const s=m.s.map(v=>num(v,0,999)|0);if(isVs()&&!net.over&&m.i===net.rid&&(nbOwner()===p||net.own)){net.ts=[s[0]||0,s[1]||0];return netEnd()}if(net.duelOn&&net.duelOn.id===m.i){vsAfter(net.duelOn.w,s);net.duelOn=null;lobby()}}

// ---- the end
function vsResult(left){const a=vsMine(),b=vsTheirs(),won=left||a>b,draw=!left&&a===b;G.won=won;const k=net.mt==='duel'?'d':'t',r=store.get('vs',{}),q=r[k]||(r[k]=[0,0]);if(!draw)q[won?0:1]++;store.set('vs',r);const rec=`${VS[net.mt].n} record: ${q[0]} won, ${q[1]} lost.`;if(!net.solo)vsAfter(net.w,left?net.side===1?[1,0]:[0,1]:net.ts);
  return{title:draw?'Draw':won?'Victory':'Defeat',score:`${a} : ${b}`,note:(left?'Your friend left the match. ':'')+net.place.n+'. '+rec}}
// winner stays on, the loser goes to the back of the line. The room's creator keeps the line
const vsLine=()=>{const all=[{id:net.id,rank:net.rank},...ready()].sort((a,b)=>a.rank-b.rank).map(p=>p.id),q=(isLeader()?net.q:leader().q)||[];return q.filter(k=>all.includes(k)).concat(all.filter(k=>!q.includes(k)))};
function vsAfter(w,s){if(net.mt==='team'&&isNet()||!isLeader()||s[0]===s[1])return;const lose=Object.keys(w).find(id=>w[id]===(s[0]>s[1]?2:1));if(lose){net.q=vsLine().filter(k=>k!==lose).concat(lose);if(net.on)netAll(hello())}}
function vsTable(){const E0=$('sb'),row=(c,a)=>{const p=document.createElement('p');if(c)p.className=c;for(const[t,x]of a){const e=document.createElement(t);e.textContent=x;p.append(e)}E0.append(p)};E0.innerHTML='';E0.className='n4';const R=netRows();
  const put=(L,h,c)=>{row('h '+c,[['i',''],['span',h],['b','K'],['b','D']]);L.forEach((r,i)=>row(r.me?'me':'',[['i',i+1],['span',r.n],['b',r.k],['b',r.d]]))};
  if(net.mt==='team'){put(R.filter(r=>r.s===net.side),'Your team  '+vsMine(),'ta');put(R.filter(r=>r.s!==net.side),'Enemy team  '+vsTheirs(),'tb')}else put(R,'Player','')}

// ---- starting one
const allNew=()=>ready().every(p=>p.v>=2);
function vsPlace(t,a,o={}){const ok=i=>PLACES[i].t.split(' ').includes(t)&&!(o.bot&&PLACES[i].roof)&&!(o.old&&i>3);if(a>=0&&ok(a))return a;const L=PLACES.map((_,i)=>i).filter(ok),F=L.filter(i=>i!==net.lastA);return net.lastA=pick(F.length?F:L)}
// everyone gets the side they asked for, until it is full
function vsSplit(P){const n=[0,0,0],w={};for(const p of P){let s=p.sd===2?2:1;if(n[s]>=4)s=other(s);n[s]++;w[p.id]=s}return w}
function hostStart(){if(!isLeader()||net.solo||offMap().length)return;const c=mkCfg(),b=nbPick(),old=!allNew(),t=old?'ffa':c.t,P=[{id:net.id,rank:net.rank,sd:net.sd},...ready()].sort((x,y)=>x.rank-y.rank),w={};if(t==='ffa'&&P.length<2&&!b.n)return;
  if(t==='duel')vsLine().slice(0,2).forEach((id,i)=>w[id]=i+1);
  if(t==='team')Object.assign(w,vsSplit(P));
  const o={k:'start',v:2,t,a:vsPlace(t,c.a,{old,bot:t==='duel'&&P.length<2}),left:VS[t].time,n:pickNight(),b,f:Math.random()<.5?1:0,w,id:1+Math.floor(rnd(255))};netAll(o);vsBegin(o)}
function vsBegin(m){const t=VS[m.t]?m.t:'ffa',w=m.w&&typeof m.w==='object'?m.w:{},left=num(m.left,10,VS[t].time);net.duelOn=null;if(t!=='ffa'&&w[net.id]!==1&&w[net.id]!==2){if(t==='duel'){net.duelOn={w,id:m.id,end:Date.now()+left*1000};if(!isNet())lobby()}return}startNet({...m,t,w,left})}
// what a friend who walks in during a match needs to know. Older versions only understand a free for all
const vsRound=()=>!net.round||net.over||net.solo||leftS()<=8?null:{a:net.round.a,left:leftS(),b:net.bots,n:E.night?1:0,t:net.mt,f:net.flip,id:net.rid,sc:net.ts,w:{...net.w,...Object.fromEntries([[net.id,net.side],...ready().filter(p=>p.side).map(p=>[p.id,p.side])])}};
function vsWalkIn(m){const t=m.t,w=m.w&&typeof m.w==='object'?{...m.w}:{};if(net.round&&leftS()>0)return;
  if(t==='duel'&&!w[net.id]){net.duelOn={w,id:m.id,end:Date.now()+num(m.left,1,VS.duel.time)*1000};return lobby()}
  if(t==='team'&&!w[net.id]){const n=[0,0,0];for(const id in w)if(net.peers.has(id))n[w[id]]++;w[net.id]=n[1]===n[2]?net.sd:n[1]<n[2]?1:2}
  startNet({...m,w,left:num(m.left,1,VS[t]?VS[t].time:300)})}
// ... and what happens on the phones that are already playing
function vsJoined(p){if(net.mt==='ffa'){line(p.name+' joined');return netBodyFor(p)}p.side=net.w[p.id]||0;if(p.side){netBodyFor(p);net.away=0}else if(net.mt==='duel'&&net.nb.length&&isLeader()){say(p.name+' is here','Starting again with your friend',2);setTimeout(()=>{if(isDuel()&&net.nb.length&&ready().length)hostStart()},1200)}}
function vsLeft(p,bye){if(net.duelOn&&net.duelOn.w[p.id]){net.duelOn=null}if(!isVs()||G.state!=='play'||!p.side)return;if(net.mt==='duel'&&!net.nb.length){net.away=bye?9.5:0;say(p.name+(bye?' left':' lost connection'),bye?'':'Waiting for them to come back',3)}}

// ---- playing alone against bots, with or without internet
function vsOpen(t){if(net.on)return;mkSolo=true;G.sel=t;$('vsKit').append($('mkit'));show('vs');mkShow()}
function soloStart(){if(net.on)return;mkSolo=true;const c=mkCfg();net.id='me';net.rank=1;startNet({solo:1,t:c.t,a:vsPlace(c.t,c.a,{bot:1}),left:VS[c.t].time,n:pickNight(),b:nbPick(),f:Math.random()<.5?1:0,w:{me:1},id:0})}
function soloOut(){const t=net.mt==='team'?'team':'duel';netReset();clearMatch();zone.on=false;pl.down=0;G.mode='easy';G.state='menu';document.body.classList.remove('net','hunt','vs');vsOpen(t)}

// ---- choosing the match and the place: one set of controls, shown in the lobby and on the solo screen
let mkSolo=false,mkKey='';
const mkFits=(t,a)=>a>=0&&!!PLACES[a]&&PLACES[a].t.split(' ').includes(t),mkClean=m=>{const t=m&&VS[m.t]?m.t:'ffa',a=num(m&&m.a,-1,PLACES.length-1)|0;return{t,a:mkFits(t,a)?a:-1}};
const mkCfg=()=>{const s=store.get('match',{}),t=mkSolo?G.sel==='team'?'team':'duel':allNew()&&VS[s.t]?s.t:'ffa',c=mkClean({t,a:(s.a||{})[t]??-1});if(t==='ffa'&&!allNew()&&c.a>3)c.a=-1;return c};
function mkSet(t,a){const s=store.get('match',{});s.a=s.a||{};if(t){if(mkSolo){G.sel=t;store.set('mode2',t)}else s.t=t}if(a!==undefined)s.a[mkCfg().t]=a;store.set('match',s);audioInit();snd.click(2300,.12);if(net.on)netAll(hello());mkSolo?mkShow():lobby()}
function mkShow(C=mkCfg(),host=true){const alone=mkSolo||!ready().length,neu=mkSolo||allNew(),key=[C.t,C.a,host,mkSolo,alone,neu].join();if(key===mkKey)return;mkKey=key;$('mkit').className=host?'':'ro';$('vsH').textContent=C.t==='team'?'4v4 teams':'1v1';
  for(const b of $('mkT').children){const t=b.dataset.mt;b.setAttribute('aria-pressed',t===C.t);b.hidden=mkSolo&&t==='ffa'||!host&&t!==C.t;b.disabled=!host||t!=='ffa'&&!neu}
  const P=$('mkP');P.innerHTML='';for(const i of[-1,...PLACES.keys()]){if(i>=0&&!mkFits(C.t,i)||!host&&i!==C.a)continue;const b=document.createElement('button'),n=document.createElement('b'),q=PLACES[i];b.type='button';n.textContent=q?q.n:'Random';b.append(n);if(q)b.style.backgroundPosition=`${i%4*100/3}% ${Math.floor(i/4)*50}%`;else{b.className='rnd';b.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h3.500c5 0 6 10 11 10H21M3 17h3.500c2 0 3.300-1.600 4.400-3.600M13.500 9.300C14.500 7.900 15.700 7 17.500 7H21M18.500 4L21.500 7l-3 3M18.500 14l3 3-3 3"/></svg>')}
    b.setAttribute('aria-pressed',i===C.a);b.disabled=!host||!!q&&(q.roof&&alone||i>3&&!neu);b.title=q?q.d:'';b.addEventListener('click',()=>mkSet(null,i));P.append(b)}
  $('mkD').textContent=C.a<0?'A different place each time.':PLACES[C.a].d+(host&&PLACES.some((q,i)=>q.roof&&alone&&mkFits(C.t,i))?'':'')+'.';$('lbBot').hidden=!host;$('lbBots').parentNode.hidden=C.t!=='ffa';$('lbBotL').parentNode.hidden=C.t==='duel'&&!alone;$('lbBotL').disabled=C.t==='ffa'&&$('lbBots').value==='0'}
for(const b of $('mkT').children)b.addEventListener('click',()=>mkSet(b.dataset.mt));$('vsGo').addEventListener('click',()=>{netFs();soloStart()});$('vsX').addEventListener('click',()=>{mkSolo=false;show('menu')});

// ---- extra cover where a small place was too open. Never uses the world's random numbers: every phone must build the same city
function buildArenas(){
  // a small ghat shrine: plinth down into the steps, a painted cube, a stepped tower
  solid('Ghat_Shrine',(B,q)=>{B(-1.15,-2.4,-1.15,1.15,.3,1.15,'M_SandstoneOld');B(-.88,.3,-.88,.88,2.15,.88,'M_PlasterOchre');B(-1.02,2.15,-1.02,1.02,2.32,1.02,'M_PlasterRed');B(-.74,2.32,-.74,.74,2.74,.74,'M_PlasterOchre',false);B(-.52,2.74,-.52,.52,3.16,.52,'M_PlasterRed',false);B(-.3,3.16,-.3,.3,3.6,.3,'M_PlasterOchre',false);B(-.09,3.6,-.09,.09,4.05,.09,'M_Brass',false);
    for(const[z,s]of[[.885,1],[-.885,-1]]){B(-.42,.55,Math.min(z,z+s*.02),.42,1.55,Math.max(z,z+s*.02),'M_WindowDark',false);B(-.52,.45,Math.min(z,z+s*.06),.52,.55,Math.max(z,z+s*.06),'M_PlasterRed',false);B(-.52,1.55,Math.min(z,z+s*.06),.52,1.65,Math.max(z,z+s*.06),'M_PlasterRed',false)}});
  // a stone platform the boatmen sit on
  solid('Chabutra',B=>{B(-1.6,-2.4,-1.1,1.6,.95,1.1,'M_SandstoneOld');B(-1.7,.95,-1.2,1.7,1.1,1.2,'M_SandstoneSteps')});
  // one step of an old wall that runs down the ghat
  solid('Ghat_Wall',B=>{B(-.45,-2,-.85,.45,1.75,.85,'M_SandstoneOld');B(-.55,1.75,-.87,.55,1.92,.87,'M_SandstoneSteps')});
  // the gateman's hut at the crossing
  solid('Gumti',B=>{B(-1.35,-.1,-1.25,1.35,.15,1.25,'M_Concrete');B(-1.2,.15,-1.1,1.2,2.45,1.1,'M_PlasterCream');B(-1.5,2.45,-1.45,1.5,2.6,1.45,'M_CorrugatedGalv');B(-.45,.15,1.1,.35,2,1.13,'M_WoodShutter',false);B(-.5,1.05,-1.13,.5,1.85,-1.1,'M_WindowDark',false);B(1.2,1.05,-.45,1.23,1.85,.45,'M_WindowDark',false);B(-1.23,1.05,-.45,-1.2,1.85,.45,'M_WindowDark',false)});
  // goods waiting under a tarp, and a stack of old tyres
  solid('Cargo',B=>{B(-1.3,0,-.7,.05,1.3,.7,'M_WoodPlanks');B(.12,0,-.66,1.35,1.18,.66,'W_ContGreen');B(-1.15,1.3,-.58,-.1,2.05,.58,'M_WoodPlanks');B(.3,1.18,-.5,1.15,1.62,.5,'M_Cloth')});
  solid('Tyres',B=>{for(const[x,z,n]of[[-.62,0,5],[.1,.32,6],[.68,-.2,4]])for(let i=0;i<n;i++){const o=(i%2)*.05;B(x-.36+o,i*.21,z-.36,x+.36+o,i*.21+.2,z+.36,'A_Tyre',false)}});E.col.Tyres=[[0,.05,1.02,.62,0,1.08,'cloth']];
  const P=(n,x,z,yaw=0,o={})=>put(n,x,z,yaw,{lod:26,...o}),boat=(x,z,yaw)=>{const y=ground(x,z);place('Boat_Wooden_Varanasi',x,y,z,yaw,{lod:40});box(x,z,3.1,.72,y,y+.95,yaw,'wood')};
  // the ghat steps: shrines, platforms, two boats pulled up, and three old walls that run down towards the river
  const wall=(x,z)=>{for(let k=0;k<5;k++){const c=z+k*1.7,y=ground(x,c);P('Ghat_Wall',x,c,0,{y})}};wall(-6.6,-35.4);wall(1.1,-26.4);wall(13.2,-34.4);
  for(const[x,z]of[[-10.6,-35.4],[6.4,-36],[-10.4,-21.8],[14.6,-21.6],[-15.8,-27.2],[6.4,-21.4],[18.2,-30.6]])P('Ghat_Shrine',x,z);
  for(const[x,z]of[[-2.4,-32.8],[-4.6,-22.4],[8.4,-25.6]])P('Chabutra',x,z);boat(-11,-29.4,.08);boat(-5,-15.6,1.2);boat(5.4,-14.2,-1);
  // the rail crossing
  P('Gumti',-3.6,-64.9);P('Gumti',13.4,-53.4,Math.PI);P('Cargo',-10.6,-64.4,.5);P('Cargo',20.8,-65,1.4);P('Cargo',-12.2,-51.4,-.3);P('Cargo',3.6,-50.6,1.2);P('Cargo',15.6,-46.4,.2);P('Tyres',5.6,-69,.4);
  P('Truck',13.2,-65.9,.5);P('Wall_Corrugated_6m',-6.6,-54.7,1.35);P('Wall_Corrugated_6m',10.4,-49.4,.35);
  // the petrol pump
  P('Gumti',45.4,-154.2,Math.PI/2);P('Cargo',58.6,-142.8,.2);P('Cargo',45.4,-145.2,1.3);P('Tyres',52.6,-141.6,.2);P('Tyres',63.6,-159.4,1.5);P('Cargo',50.6,-161.8,.7);P('Cargo',60.8,-164.4,-.4);P('Cont_Red',43.6,-162.4,1.45);
  P('Wall_Boundary_10m',49.8,-150.4,1.5);P('Truck',62.6,-148.6,1.5);
}
