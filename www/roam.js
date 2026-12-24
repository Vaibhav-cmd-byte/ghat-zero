// ---------------------------------------------------------------- roam.js: Free Roam
// No guns and no zombies: walk, ride a bike, drive a car or an auto, take the metro. The city has traffic and people,
// and if you hit them, crash about or take what is not yours, the police come after you.
'use strict';
const isRoam=()=>G.mode==='roam';
const RM={on:false};
(()=>{

// ---- the road map: crossings, and the lanes between them. People drive on the left here
RM.lanes=K=>{const hyp=(a,b)=>Math.sqrt(a*a+b*b),R=K.all.filter(d=>d.k!=='gali'&&d.n!=='Tatmill side'),N=[],E=[],OFF={mall:1.75,main:1.6,road:1.02,park:.85,ghat:1.5};
  for(const c of K.round)N.push({x:c.x,z:c.z,r:c.o-1.2,ring:(c.r+c.o)/2-.6,rb:c,e:[]});
  const node=(x,z,r)=>{for(const n of N)if(hyp(n.x-x,n.z-z)<(n.rb?n.rb.o+4:9)){if(!n.rb)n.r=Math.max(n.r,r);return n}const n={x,z,r,e:[]};N.push(n);return n};
  const at=R.map(()=>[]),near=(d,x,z)=>{let b=0,bd=1e9;d.l.forEach((p,i)=>{const e=hyp(p[0]-x,p[1]-z);if(e<bd){bd=e;b=i}});return[b,bd]};
  // crossings: a roundabout on the road, a road that ends on another one, two roads that cross
  R.forEach((d,a)=>{for(const n of N)if(n.rb){const[i,e]=near(d,n.x,n.z);if(e<n.rb.o-1)at[a].push([i,n])}});
  R.forEach((A,a)=>R.forEach((B,b)=>{if(a===b)return;for(const i of[0,A.l.length-1]){const p=A.l[i],[j,e]=near(B,p[0],p[1]);if(e<B.w[1]+2.5){const n=node(B.l[j][0],B.l[j][1],Math.max(A.w[0],B.w[0])+1.2);at[a].push([i,n]);at[b].push([j,n])}}
    if(a<b){let k=-99;for(let i=4;i<A.l.length-4;i++){const[j,e]=near(B,A.l[i][0],A.l[i][1]);if(e<.6&&i-k>30){k=i;const n=node(A.l[i][0],A.l[i][1],Math.max(A.w[0],B.w[0])+1.2);at[a].push([i,n]);at[b].push([j,n])}}}}));
  R.forEach((d,a)=>{const L=d.l,m=L.length-1;let s=[];for(const[i,n]of at[a].sort((p,q)=>p[0]-q[0]))if(!s.some(q=>q[1]===n))s.push([i,n]);
    for(const i of[0,m])if(!s.some(q=>Math.abs(q[0]-i)<16)){const n={x:L[i][0],z:L[i][1],r:2.6,end:1,e:[]};N.push(n);s.push([i,n])}s.sort((p,q)=>p[0]-q[0]);
    for(let k=0;k<s.length-1;k++){const[i0,n0]=s[k],[i1,n1]=s[k+1];let p=i0,q=i1;while(p<i1&&hyp(L[p][0]-n0.x,L[p][1]-n0.z)<n0.r)p++;while(q>p&&hyp(L[q][0]-n1.x,L[q][1]-n1.z)<n1.r)q--;if(q-p<8)continue;
      const C=[];for(let i=p;i<=q;i+=2){const u=L[Math.max(0,i-3)],v=L[Math.min(m,i+3)],l=hyp(v[0]-u[0],v[1]-u[1])||1;C.push([L[i][0],L[i][1],(v[0]-u[0])/l,(v[1]-u[1])/l])}
      const o=OFF[d.k]||1,mk=(c,g)=>c.map(([x,z,ux,uz])=>{ux*=g;uz*=g;return[x+uz*o,z-ux*o,ux,uz]}),e1={d,a:n0,b:n1,p:mk(C,1)},e2={d,a:n1,b:n0,p:mk(C.slice().reverse(),-1)};e1.back=e2;e2.back=e1;for(const e of[e1,e2]){e.id=E.length;e.len=(e.p.length-1)*1;E.push(e);e.a.e.push(e)}}});
  // the way across a crossing, from the end of one lane to the start of the next
  const herm=(P,Q,k)=>{const D=hyp(Q[0]-P[0],Q[1]-P[1]),n=Math.max(2,Math.round(D/.9)),T=D*k,o=[];for(let i=1;i<n;i++){const t=i/n,t2=t*t,t3=t2*t,a=2*t3-3*t2+1,b=t3-2*t2+t,c=-2*t3+3*t2,d=t3-t2;o.push([a*P[0]+b*P[2]*T+c*Q[0]+d*Q[2]*T,a*P[1]+b*P[3]*T+c*Q[1]+d*Q[3]*T])}return o};
  const join=(e,f)=>{const n=e.b,P=e.p[e.p.length-1],Q=f.p[0];if(n.rb&&f!==e.back||n.rb&&n.e.length>1){const c=n.rb,a0=Math.atan2(P[1]-c.z,P[0]-c.x),a1=Math.atan2(Q[1]-c.z,Q[0]-c.x);let w=(a1-a0+12.566371)%6.283185;if(w>1.5){const r=n.ring,s=a0+.62,g=w-1.24,m=Math.max(1,Math.round(g*r/1.1)),o=[];for(let i=0;i<=m;i++){const t=s+g*i/m;o.push([c.x+Math.cos(t)*r,c.z+Math.sin(t)*r,-Math.sin(t),Math.cos(t)])}
        return[...herm(P,o[0],1.0),...o,...herm(o[o.length-1],Q,1.0)]}}
    return herm(P,Q,f===e.back?2.2:1.15)};
  RM.N=N;RM.E=E;RM.join=join;
  // where may a lane lead? Not straight back, unless there is no other way
  for(const e of E){const o=e.b.e.filter(f=>f!==e.back);e.next=(o.length?o:e.b.e).map(f=>({f,p:join(e,f)}))}
  return E};
// ---- what you can drive. off: circles along the body for collisions, r their size; hw, hl half width and length; turn: tightest corner, grip: how hard it can corner
const VT={
 bikeX:{n:'bike',say:'the bike',r:.33,off:[.56,-.56],hw:.34,hl:1,max:13.5,rev:2.2,acc:8.5,brk:15,turn:2.3,grip:15,lean:1,m:.35,cam:[4.1,.72],eye:[0,1.62,.05]},
 carX:{n:'car',say:'the car',r:.80,off:[1.06,0,-1.06],hw:.82,hl:1.88,max:15.2,rev:4.5,acc:6.4,brk:14,turn:3.7,grip:13.5,lean:0,m:1.4,cam:[6,1.15],eye:[0,1.22,.98]},
 auto:{n:'auto',say:'the auto',r:.62,off:[.64,-.64],hw:.66,hl:1.27,max:9.6,rev:3,acc:4.8,brk:10,turn:2.6,grip:9,lean:0,m:.8,cam:[5,1.25],eye:[0,1.30,1.22]},
 erick:{n:'e-rickshaw',say:'the e-rickshaw',r:.60,off:[.78,-.78],hw:.62,hl:1.4,max:8.2,rev:3,acc:4.2,brk:9,turn:2.7,grip:8,lean:0,m:.75,cam:[5.1,1.3],eye:[0,1.30,1.26]},
 jeep:{n:'police jeep',say:'the jeep',r:.84,off:[1.1,0,-1.1],hw:.86,hl:1.98,max:14.6,rev:6,acc:7.4,brk:15,turn:3.7,grip:14,lean:0,m:1.7,cam:[6.4,1.3],eye:[.35,1.35,.1]}};
const FROM={bike:'bikeX',car:'carX',auto:'auto',erick:'erick'};
// what drives by on its own: name, half width, half length, speed, how common
const TF=[{t:'autoP',hw:.64,hl:1.26,v:6.2,w:5},{t:'erickP',hw:.58,hl:1.35,v:4.6,w:5},{t:'bike',hw:.32,hl:.95,v:7.8,w:7,rider:1},{t:'car',hw:.80,hl:1.86,v:7,w:4}];
const DEST=[['Bada Chauraha',21,-134],['Thakur Ji Sweets',-80,-226],['Sarsaiya Ghat',3,-50],['Phool Bagh',-101,-145],['Nayaganj',-122,-171],['Green Park',88,-92],['Christ Church',-12,-133],['Ghantaghar',-87,-302],['Nana Rao Park',-62,-96],['Meston Road',19,-206],['Kanpur Central',-113,-318]];
const R1=(a,b)=>a+Math.random()*(b-a),one=a=>a[Math.floor(Math.random()*a.length)],angd=a=>Math.atan2(Math.sin(a),Math.cos(a));
Object.assign(RM,{car:null,veh:[],cars:[],jeeps:[],cops:[],stars:0,ann:0,lost:0,t:0,cash:0,dest:0,trip:null,bub:[],busy:null,fp:false,go:0,br:0,skid:0});
const say2=(q,t,s=2.2)=>{if(RM.bub.length<5&&!RM.bub.some(b=>b.q===q))RM.bub.push({q,t,s})};
// a short line of text at the top of the screen, also used by the metro
RM.note=(t,s=3.2)=>{const e=document.getElementById('note');if(!e)return;e.textContent=t;e.className='on';RM.noteT=s};
RM.noteTick=dt=>{if(RM.noteT>0&&(RM.noteT-=dt)<=0)document.getElementById('note').className=''};

RM.start=()=>{const K=KN;if(!RM.E)RM.lanes(K);if(!RM.rd)RM.roadCells();RM.build();
  clearMatch();G.mode='roam';G.nm=0;zone.on=false;au.carry=au.banked=au.lost=0;au.pts=[];$('marks').innerHTML='';$('dirs').innerHTML='';K.clearRoads(true);
  for(const c of W.crates)c.hide=true;Object.assign(G,{state:'play',wave:0,score:0,kills:0,heads:0,shots:0,hits:0,left:0,toSpawn:0,next:0,rest:9,won:false});
  Object.assign(gun,{mag:MAG,res:0,cd:0,ads:0,adsOn:false,rel:0,rp:0,ry:0,draw:0,spr:0,flash:0,trig:false,kp:0,ky:0,kz:0});fireHeld=false;
  Object.assign(RM,{on:true,car:null,cars:[],jeeps:[],cops:[],stars:0,ann:0,lost:0,t:0,cash:store.get('cash',500),bub:[],busy:null,trip:null,dest:0,hold:0,skid:0,free:0,said:{}});RM.sync0();
  const S=K.stands[2],p=S&&S.v[1]||{x:-113,z:-320};RM.place(p.x+2.4,p.z+2.6,Math.atan2(-(p.x-(p.x+2.4)),-(p.z-(p.z+2.6))));pl.pitch=-.12;
  document.body.classList.add('roam');show('');RM.goal(0);RM.seed();RM.hudInit();
  say('Free Roam','Bike, car or metro. Behave, or the police come.',4);if(!store.get('roamseen',0)){store.set('roamseen',1);/* 0: only on foot, 1: only at the wheel, 2: any time */RM.tipQ=TOUCH?[['Walk up to a bike or car and tap the button to take it',0],['Left thumb steers. GO and BRAKE are on the right',1],['The orange M is the metro. Walk down and board',2],['Tap the map, then a place on it, to go there',2]]:[['Walk up to a bike or car and press E',0],['W A S D to drive, Space for the handbrake, H for the horn',1],['The orange M is the metro. Walk down and board',2],['N picks another place, M opens the map, V changes the view',2]]}else RM.tipQ=[];RM.tipT=5};
RM.place=(x,z,yaw)=>{const c=openCell(x,z,4),q=c>=0&&W.block[cell(x,z)]?cellPos(c):{x,z};Object.assign(pl,{x:q.x,y:0,z:q.z,vx:0,vz:0,vy:0,yaw,pitch:-.1,hp:100,armor:0,meds:0,heal:0,hurt:0,since:9,dirs:[],shake:0,camY:0,roll:0,die:0,down:0,crouch:0,duck:false,run:0,air:false,ground:true,out:false,killer:''});RM.cy=yaw+Math.PI};
// leaving the mode: everything that was taken goes back to its place
RM.stop=()=>{if(!RM.on)return;RM.on=false;RM.quiet();for(const p of KN.parked)if(p.took){p.took=false;p.i.off=false;for(const b of p.bx)b.off=false}for(const l of[RM.veh,RM.cars,RM.jeeps])for(const q of l)RM.drop(q);for(const c of RM.cops)RM.dropCop(c);RM.veh=[];RM.cars=[];RM.jeeps=[];RM.cops=[];RM.car=null;KN.clearRoads(false);E.dec.n=0;E.shadowDirty=true;document.body.classList.remove('roam','driving','wanted','rmhurt');if(RM.me)RM.me.helm.y=-500};
// ---- vehicles that move
RM.mk=(t,x,z,yaw,o={})=>{const i=KN.api.spot(t,x,z,yaw,{mv:1,a:o.a||[1,1,1],b:o.b||[1,1,1]});i.sh=1;return{t,T:VT[t],x,z,yaw,v:0,st:0,ph:0,lean:0,slip:0,yr:0,i,a:i.a,b:i.b,...o}};
RM.drop=q=>{for(const i of[q.i,q.r])if(i){for(const n in KN.types){const l=KN.types[n].list,k=l.indexOf(i);if(k>=0)l.splice(k,1)}}q.gone=true};
RM.sync=q=>{const i=q.i;i.x=q.x;i.z=q.z;i.yaw=q.yaw;i.ph=q.ph;i.am=q.st*.55;i.ty=q.lean;if(q.r){const r=q.r;r.x=q.x;r.z=q.z;r.yaw=q.yaw;r.ty=q.lean}};
// ---- where jeeps may drive: every square metre of road that is not blocked, and how far each one is from a goal
RM.roadCells=()=>{const w=W.GX*2,n=W.block.length,M=RM.rd=new Uint8Array(n);for(const d of KN.all){if(d.k==='gali'||d.n==='Tatmill side')continue;const r=d.w[0]-.7;for(let i=0;i<d.l.length;i+=2)for(let a=-r;a<=r;a+=.8)for(let b=-r;b<=r;b+=.8)if(a*a+b*b<=r*r){const c=cell(d.l[i][0]+a,d.l[i][1]+b);if(c>=0)M[c]=1}}for(const c of KN.round)for(let a=-c.r-2.1;a<=c.r+2.1;a+=.5)for(let b=-c.r-2.1;b<=c.r+2.1;b+=.5)if(Math.hypot(a,b)<=c.r+2.1){const k=cell(c.x+a,c.z+b);if(k>=0)M[k]=0}
  for(const c of KN.round)for(let a=-c.o+.6;a<c.o-.5;a+=.7)for(let b=-c.o+.6;b<c.o-.5;b+=.7){const l=Math.hypot(a,b);if(l<c.o-.6&&l>c.r+2.1){const k=cell(c.x+a,c.z+b);if(k>=0)M[k]=1}}
  // not where something stands: parked cars, trees, huts, the clock tower
  for(let c=0;c<n;c++)if(M[c]){const p=cellPos(c);for(const b of nearBoxes(p.x,p.z)){if(b.y1<.4||b.y0>1.2||KN.mid.box.includes(b))continue;const l=local(b,p.x,p.z);if(Math.abs(l[0])<b.hx+.75&&Math.abs(l[1])<b.hz+.75){M[c]=0;break}}}
  RM.fw=w;RM.fA=new Float32Array(n);RM.fB=new Float32Array(n);RM.fq=new Int32Array(n)};
RM.roadNear=(x,z,R=14)=>{let b=-1,bd=1e9;for(let a=-R;a<=R;a++)for(let e=-R;e<=R;e++){const d=a*a+e*e;if(d<bd){const c=cell(x+a,z+e);if(c>=0&&RM.rd[c]){bd=d;b=c}}}return b};
RM.field=(F,x,z)=>{const w=RM.fw,Q=RM.fq,M=RM.rd,s=RM.roadNear(x,z);F.fill(1e6);if(s<0)return false;let a=0,b=0;F[s]=0;Q[b++]=s;while(a<b){const c=Q[a++],d=F[c]+1,i=c%w;for(const n of[c+1,c-1,c+w,c-w]){if(n<0||n>=F.length||!M[n]||F[n]<=d||Math.abs(n%w-i)>1)continue;F[n]=d;Q[b++]=n}}return true};
// is the straight way from here to there all road?
RM.clear=(x,z,X,Z)=>{const L=Math.hypot(X-x,Z-z),n=Math.ceil(L/.6);for(let i=2;i<=n;i++){const c=cell(x+(X-x)*i/n,z+(Z-z)*i/n);if(c<0||!RM.rd[c])return false}return true};
// the point to steer for: as far down the way as one can see in a straight line, at most n steps
RM.aim=(F,x,z,n)=>{let b=null;for(let k=n;k>2;k-=2){const t=RM.down(F,x,z,k);if(!t)return null;if(RM.clear(x,z,t[0],t[1]))return t;b=t}return RM.down(F,x,z,2)||b};
// walk n steps downhill in a field
RM.down=(F,x,z,n)=>{const w=RM.fw;let c=cell(x,z);if(c<0||F[c]>1e5)c=RM.roadNear(x,z,6);if(c<0||F[c]>1e5)return null;for(let k=0;k<n;k++){let b=c,bd=F[c];const i=c%w;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const m=c+dx+dy*w;if(m<0||m>=F.length||Math.abs(m%w-i)>1)continue;if(dx&&dy&&(F[c+dx]>1e5||F[c+dy*w]>1e5))continue;const f=F[m]+(dx&&dy?-.4:0);if(f<bd){bd=f;b=m}}if(b===c)break;c=b}const p=cellPos(c);return[p.x,p.z,F[c]]};
// ---- driving: quick to learn, a little slide in the corners. Everything solid in the city is a box, so a vehicle is two or three circles that boxes push out
RM.drive=(q,dt,gas,brk,steer,hand,who)=>{const T=q.T,top=T.max*(q.top||1);let v=q.v;
  if(gas>0)v+=v<-.2?T.brk*gas*dt:T.acc*gas*Math.max(0,1-Math.pow(Math.max(0,v)/top,2.4))*dt;if(brk>0){if(v>.3)v=Math.max(0,v-T.brk*brk*dt);else v=Math.max(-T.rev,v-T.acc*.6*brk*dt)}
  if(!gas&&!brk)v-=Math.sign(v)*Math.min(Math.abs(v),(1.3+Math.abs(v)*.22)*dt);if(v>top)v-=Math.min(v-top,6*dt);if(hand)v-=Math.sign(v)*Math.min(Math.abs(v),(5+Math.abs(v)*.35)*dt);
  q.st=damp(q.st,steer,steer?8:11,dt);const a=Math.abs(v),yr=q.st*Math.min(a/T.turn,T.grip/Math.max(a,1))*Math.sign(v)*(hand&&a>4?1.45:1);q.yr=damp(q.yr,yr,12,dt);q.yaw+=q.yr*dt;
  // the way it really goes trails behind the way it points, most of all with the handbrake
  const loose=hand&&a>4?1:.16;q.slip=clamp(q.slip+q.yr*dt*loose,-.75,.75);q.slip=damp(q.slip,0,hand?1.6:q.slip*q.slip>.02?3.4:9,dt);q.skid=a>4&&(Math.abs(q.slip)>.17||brk>.8&&v>7||hand);
  const n=Math.max(1,Math.ceil(a*dt/.28)),h=dt/n;let imp=0,inx=0,inz=0,hb=null;
  for(let k=0;k<n;k++){const dir=q.yaw-q.slip;q.x+=Math.sin(dir)*v*h;q.z+=Math.cos(dir)*v*h;
    let px=0,pz=0;for(const o of T.off){const s=Math.sin(q.yaw),c=Math.cos(q.yaw),p={x:q.x+s*o,z:q.z+c*o};
      // stalls and pots break if you are fast enough
      if(a>3.2)for(const b of nearBoxes(p.x,p.z))if(b.brk&&!b.off&&!b.brk.hide){const l=local(b,p.x,p.z);if(Math.abs(l[0])<b.hx+T.r+.08&&Math.abs(l[1])<b.hz+T.r+.08){RM.smash(q,b.brk,who);v*=.74}}
      const x0=p.x,z0=p.z;pushOut(p,T.r,0,1.05,.2);RM.keep(p,T.r);const dx=p.x-x0,dz=p.z-z0;if(dx||dz){q.x+=dx;q.z+=dz;px+=dx;pz+=dz;if(o)q.yaw+=clamp((dx*c-dz*s)/o*.55,-.09,.09)}}
    const L=Math.hypot(px,pz);if(L>1e-4){const nx=px/L,nz=pz/L,vn=(Math.sin(dir)*nx+Math.cos(dir)*nz)*v;if(vn<-.05){const f=-vn/Math.max(Math.abs(v),.01);if(-vn>imp){imp=-vn;inx=nx;inz=nz;hb=RM.touch(q,nx,nz)}v*=1-f*f*.97;if(f>.8&&imp>3)v=-Math.sign(v)*Math.min(1.6,imp*.14)}}}
  q.v=v;q.ph+=v*dt/(T.lean?.3:.31);q.lean=T.lean?damp(q.lean,-clamp(q.yr*v*.052,-.62,.62),7,dt):damp(q.lean,clamp(q.yr*v*.0032,-.05,.05),6,dt);
  if(imp>2.2)RM.crash(q,imp,inx,inz,hb,who);return imp};
// places no vehicle may enter: the steps to the river, the stairs of the metro, the closed road to Tatmill
RM.keep=(p,r)=>{if(p.z>-42.6-r)p.z=-42.6-r;if(p.z<LIM.z0+r)p.z=LIM.z0+r;p.x=clamp(p.x,-LIM.x+r,LIM.x-r);for(const S of KN.metro.st){const a=p.x-S.x,b=p.z-S.z;if(a*a+b*b>260)continue;const[X,Z]=S.l(p.x,p.z),h=2.86+r;if(Math.abs(X)<h&&Z>-r&&Z<10.6+r){const w=S.w(Math.sign(X||1)*h,Z);p.x=w[0];p.z=w[1]}}};
RM.touch=(q,nx,nz)=>{const x=q.x-nx*(q.T.r+.25),z=q.z-nz*(q.T.r+.25);for(const o of[...q.T.off,0]){const X=x+Math.sin(q.yaw)*o,Z=z+Math.cos(q.yaw)*o;for(const b of nearBoxes(X,Z)){if(b.off||b.y1<.3||b.y0>1.1)continue;const l=local(b,X,Z);if(Math.abs(l[0])<b.hx+.3&&Math.abs(l[1])<b.hz+.3)return b}}return null};
RM.parkedOf=b=>KN.parked.find(p=>p.bx.includes(b));
RM.crash=(q,imp,nx,nz,b,who)=>{const me=q===RM.car,x=q.x-nx*q.T.r,z=q.z-nz*q.T.r;if((q.ct||0)>E.time)return;q.ct=E.time+.35;RS.crash(x,z,imp,b&&b.mat);
  for(let i=0;i<Math.min(18,3+imp*1.4);i++)part({x,y:rnd(.3,.8),z,vx:nx*rnd(.5,3)+rnd(-1.4,1.4),vy:rnd(.4,2.8),vz:nz*rnd(.5,3)+rnd(-1.4,1.4),g:9,dr:.6,l:rnd(.15,.45),s0:.012,s1:.004,r:9,gc:5,b:1.8,k:1,st:.022});if(imp>5)for(let i=0;i<5;i++)part({x,y:.4,z,vx:nx*rnd(.2,1)+rnd(-.5,.5),vy:rnd(.2,.8),vz:nz*rnd(.2,1)+rnd(-.5,.5),dr:1.5,l:rnd(.7,1.4),s0:.2,s1:1,r:.42,gc:.38,b:.33,a:.4});
  if(!me)return;pl.shake=Math.max(pl.shake,Math.min(1.1,imp*.09));buzz(Math.min(90,imp*9));const p=b&&RM.parkedOf(b);if(p&&imp>3.4)RM.crime('crash',x,z,p);
  if(q.T.lean&&imp>8.2)RM.fall(q,imp,nx,nz);else if(imp>10)RM.pain((imp-9)*5)};
// off the bike: it slides one way, you tumble the other
RM.fall=(q,imp,nx,nz)=>{q.v*=-.25;q.lie=1;RM.leave(true);pl.vx=nx*3.2;pl.vz=nz*3.2;RM.tumble=1.15;RM.pain(8+(imp-8)*4);RS.shout(pl.x,pl.z,1)};
RM.pain=d=>{pl.hp=Math.max(0,pl.hp-d);pl.since=0;pl.hurt=Math.min(1,pl.hurt+.25+d*.01);snd.hurt();if(pl.hp<=0)RM.hosp()};
RM.smash=(q,it,who)=>{brkBreak(it,you);if(q===RM.car){pl.shake=Math.max(pl.shake,.45);RM.crime('stall',it.x,it.z)}};
// two things on wheels meet: push them apart, share the speed by weight. Returns how hard it was
RM.meet=(a,b)=>{const Ta=a.T,Tb=b.T;if(Math.abs(a.x-b.x)+Math.abs(a.z-b.z)>7)return 0;let D=0,nx=0,nz=0,oa=0;for(const o of Ta.off){const ax=a.x+Math.sin(a.yaw)*o,az=a.z+Math.cos(a.yaw)*o;for(const p of Tb.off){const dx=ax-b.x-Math.sin(b.yaw)*p,dz=az-b.z-Math.cos(b.yaw)*p,l=Math.hypot(dx,dz)||.01,d=Ta.r+Tb.r-l;if(d>D){D=d;nx=dx/l;nz=dz/l;oa=o}}}
  if(D<=0)return 0;const s=Tb.m/(Ta.m+Tb.m);a.x+=nx*D*s;a.z+=nz*D*s;b.x-=nx*D*(1-s);b.z-=nz*D*(1-s);const va=[Math.sin(a.yaw)*a.v,Math.cos(a.yaw)*a.v],vb=[Math.sin(b.yaw)*b.v,Math.cos(b.yaw)*b.v],r=(va[0]-vb[0])*nx+(va[1]-vb[1])*nz;if(r>=0)return 0;
  const j=-1.15*r/(1/Ta.m+1/Tb.m);a.v+=j/Ta.m*(nx*Math.sin(a.yaw)+nz*Math.cos(a.yaw));b.v-=j/Tb.m*(nx*Math.sin(b.yaw)+nz*Math.cos(b.yaw));if(oa)a.yaw+=clamp((nx*Math.cos(a.yaw)-nz*Math.sin(a.yaw))/oa*D*.3,-.06,.06);b.kx=(b.kx||0)-nx*Math.min(4,j/Tb.m*.5);b.kz=(b.kz||0)-nz*Math.min(4,j/Tb.m*.5);RM.hx=(a.x*Tb.r+b.x*Ta.r)/(Ta.r+Tb.r);RM.hz=(a.z*Tb.r+b.z*Ta.r)/(Ta.r+Tb.r);RM.hn=[nx,nz];return-r};

// ---- getting in and out
RM.reach=(q,T)=>{const dx=pl.x-q.x,dz=pl.z-q.z,s=Math.sin(q.yaw),c=Math.cos(q.yaw),X=Math.max(0,Math.abs(dx*c-dz*s)-T.hw),Z=Math.max(0,Math.abs(dx*s+dz*c)-T.hl);return Math.hypot(X,Z)};
RM.look=()=>{if(RM.car||pl.y>.5||pl.y<-.3||RM.busy)return null;let b=null,bd=1.35;for(const q of RM.veh){const d=RM.reach(q,q.T);if(d<bd){bd=d;b={q,T:q.T,rent:1}}}for(const p of KN.parked){if(p.took||Math.abs(p.x-pl.x)>4||Math.abs(p.z-pl.z)>4)continue;const T=VT[FROM[p.n]],d=RM.reach(p,T);if(d<bd){bd=d;b={p,T,rent:p.rent}}}
  for(const q of RM.cars){if(q.v>1.2||q.T.n==='bike'&&!q.r)continue;const d=RM.reach(q,q.T);if(d<bd-.4){bd=d;b={c:q,T:q.T,rent:0}}}return b};
RM.enter=o=>{if(!o||RM.car)return;let q=o.q;if(o.p){const p=o.p;p.took=true;p.i.off=true;for(const b of p.bx)b.off=true;E.shadowDirty=true;q=RM.mk(FROM[p.n],p.x,p.z,p.yaw,{a:p.i.a,b:p.i.b});RM.veh.push(q)}
  else if(o.c){const c=o.c;q=RM.mk({autoP:'auto',erickP:'erick',bike:'bikeX',car:'carX'}[c.t],c.x,c.z,c.yaw,{a:c.i.a,b:c.i.b});RM.veh.push(q);const s=Math.sin(c.yaw),k=Math.cos(c.yaw);RM.evict(c.x+k*1.5,c.z-s*1.5);RM.drop(c);RM.cars.splice(RM.cars.indexOf(c),1)}
  q.lie=0;q.lean=0;RM.car=q;q.v=q.v||0;pl.vx=pl.vz=0;pl.crouch=0;pl.duck=false;RM.free=0;RS.start(q);document.body.classList.add('driving');RM.used=q.T.n;if(!o.rent)RM.crime(o.c?'jack':'theft',q.x,q.z,q);
  if(!RM.said.drive){RM.said.drive=1}while(RM.veh.length>7){const i=RM.veh.findIndex(v=>v!==q&&Math.hypot(v.x-pl.x,v.z-pl.z)>30);if(i<0)break;RM.drop(RM.veh[i]);RM.veh.splice(i,1)}};
RM.leave=(hard)=>{const q=RM.car;if(!q)return;const v0=q.v,bail=!hard&&Math.abs(v0)>6;const s=Math.sin(q.yaw),c=Math.cos(q.yaw),T=q.T;let best=null;for(const[a,b]of[[T.hw+.5,0],[-T.hw-.5,0],[T.hw+.5,-.8],[-T.hw-.5,-.8],[0,-T.hl-.6],[0,T.hl+.6]]){const x=q.x+a*c+b*s,z=q.z-a*s+b*c,p={x,z};pushOut(p,.32,0,1.75,.52);const e=Math.hypot(p.x-x,p.z-z);if(!best||e<best.e-.05)best={e,x:p.x,z:p.z};if(e<.02)break}
  pl.x=best.x;pl.z=best.z;pl.y=0;pl.vx=pl.vz=pl.vy=0;pl.ground=true;RM.car=null;if(!hard){q.v*=.3}RS.quiet();document.body.classList.remove('driving');RM.cy=q.yaw;/* jumping off at speed hurts */if(bail){pl.vx=s*v0*.6;pl.vz=c*v0*.6;RM.tumble=1.1;q.v=v0*.7;q.lie=T.lean;RM.pain(4+Math.abs(v0))}};
// ---- traffic: everybody keeps to a lane, slows for corners and stops for what is in front
RM.nCars=()=>E.lite?9:MOBILE_()?15:22;
const MOBILE_=()=>TOUCH&&Math.min(screen.width,screen.height)<900;
const wpick=()=>{let s=0;for(const f of TF)s+=f.w;let r=Math.random()*s;for(const f of TF)if((r-=f.w)<0)return f;return TF[0]};
const PAINT=[[.82,.80,.76],[.62,.05,.07],[.10,.20,.40],[.50,.52,.55],[.08,.08,.09],[.66,.58,.44],[.13,.34,.22],[.86,.86,.88]],EPAINT=[[.72,.08,.08],[.06,.30,.62],[.08,.44,.24],[.80,.36,.05]],SHIRTS=[[.12,.22,.45],[.55,.12,.12],[.70,.66,.55],[.14,.36,.28],[.55,.36,.12],[.30,.30,.34],[.62,.62,.64]],HELM=[[.10,.10,.12],[.16,.18,.26],[.30,.08,.08],[.22,.22,.24]];
RM.lay=(q,pts)=>{const P=q.P;for(const p of pts){const l=P[P.length-1],d=l?Math.hypot(p[0]-l[0],p[1]-l[1]):0;if(l&&d<.05)continue;P.push([p[0],p[1],l?l[2]+d:0])}};
RM.ahead=q=>{while(q.P[q.P.length-1][2]-q.s<24){const n=one(q.e.next);RM.lay(q,n.p);RM.lay(q,n.f.p);q.e=n.f}if(q.k>70){q.P.splice(0,50);q.k-=50}};
RM.on_=(q,s)=>{const P=q.P;let i=q.k;while(i>0&&P[i][2]>s)i--;while(i<P.length-2&&P[i+1][2]<s)i++;const a=P[i],b=P[i+1],f=clamp((s-a[2])/(b[2]-a[2]||1),0,1);return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,i]};
RM.sit=q=>{const h=q.f.hl*.62,A=RM.on_(q,q.s+h),B=RM.on_(q,q.s-h);q.k=B[2];q.x=(A[0]+B[0])/2+q.ox;q.z=(A[1]+B[1])/2+q.oz;const y=Math.atan2(A[0]-B[0],A[1]-B[1])+q.oy;if(q.la){q.x+=Math.cos(y)*q.la;q.z-=Math.sin(y)*q.la}q.yr=clamp(angd(y-q.yaw)/Math.max(.004,q.dt||.016),-3,3);q.yaw=y};
RM.addCar=(e,k,f=wpick())=>{const a=e.p[k],q=RM.mk(f.t,a[0],a[1],0,{a:one(f.t==='erickP'?EPAINT:PAINT),b:one(PAINT)});Object.assign(q,{f,e,P:[],s:f.hl+.1,k:0,ox:0,oz:0,oy:0,kx:0,kz:0,hit:0,wait:0,ghost:0,honk:0,la:0,lt:0,ltT:0,vm:f.v*R1(.85,1.12),T:{n:f.t==='bike'?'bike':f.t==='car'?'car':f.t==='autoP'?'auto':'e-rickshaw',say:f.t==='bike'?'the bike':f.t==='car'?'the car':f.t==='autoP'?'the auto':'the e-rickshaw',r:f.hw,off:f.hl>1.1?[f.hl-f.hw,0,f.hw-f.hl]:[.55,-.55],hw:f.hw,hl:f.hl,m:f.t==='bike'?.4:f.t==='car'?1.3:.8}});
  RM.lay(q,e.p.slice(k));RM.ahead(q);q.v=q.vm*.7;if(f.rider){q.r=KN.api.spot('rider',q.x,q.z,0,{mv:1,a:one(SHIRTS),b:one(HELM)});q.r.sh=1}RM.sit(q);RM.sync(q);RM.cars.push(q);return q};
const seenAt=(x,z)=>{if(!camF)return true;const dx=x-camF.pos[0],dz=z-camF.pos[2],d=Math.hypot(dx,dz);if((dx*camF.fwd[0]+dz*camF.fwd[2])<d*.35)return false;return clearLine(camF.pos[0],Math.max(1.4,camF.pos[1]),camF.pos[2],x,1.1,z)};
RM.spotCar=near=>{const R=E.lite?74:98;for(let i=0;i<40;i++){const e=one(RM.E);if(e.p.length<6||Math.random()*90>e.p.length)continue;const k=Math.floor(Math.random()*(e.p.length-4)),p=e.p[k],d=Math.hypot(p[0]-pl.x,p[1]-pl.z);if(d>R-6||d<(near?13:34)||!near&&d<64&&seenAt(p[0],p[1]))continue;if([...RM.cars,...RM.veh,...RM.jeeps].some(q=>Math.hypot(q.x-p[0],q.z-p[1])<7.5))continue;return[e,k]}return null};
RM.seed=()=>{for(let i=0;i<RM.nCars();i++){const s=RM.spotCar(true);if(s)RM.addCar(...s)}crowdSetup();for(let i=0;i<(E.lite?9:18);i++){const p=spawnPoint(false);if(p&&Math.abs(p.y)<.6){const c=mkCiv(p);crowd.push(c);calmNext(c)}}};
RM.traffic=dt=>{const R=E.lite?80:106;if(pl.y<-3)return;
  if(RM.cars.length<RM.nCars()&&Math.random()<dt*2.5){const s=RM.spotCar(false);if(s)RM.addCar(...s)}
  // everything a driver has to watch out for
  const O=RM.obs=[],add=(q,ref)=>{const s=Math.sin(q.yaw),c=Math.cos(q.yaw);for(const o of q.T.off)O.push([q.x+s*o,q.z+c*o,q.T.r,s*q.v,c*q.v,ref])};for(const q of RM.cars)add(q,q);for(const q of RM.jeeps)add(q,q);for(const q of RM.veh)add(q,q);
  if(!RM.car)O.push([pl.x,pl.z,.42,pl.vx,pl.vz,pl]);for(const c of crowd)if(c.st!=='safe')O.push([c.x,c.z,.3,c.vx,c.vz,c]);for(const c of RM.cops)O.push([c.x,c.z,.3,c.vx,c.vz,c]);for(const w of KN.walk)if(w.t==='cow'&&Math.abs(w.q.x-pl.x)<90)O.push([w.q.x,w.q.z,.55,0,0,w]);
  const D=[.9,2.3,4,6.2,9,12.4];
  for(let n=RM.cars.length-1;n>=0;n--){const q=RM.cars[n],f=q.f,pd=Math.hypot(q.x-pl.x,q.z-pl.z);if(pd>R&&!seenAt(q.x,q.z)||pd>R+30){RM.drop(q);RM.cars.splice(n,1);continue}
    q.dt=dt;q.hit=Math.max(0,q.hit-dt);q.ghost=Math.max(0,q.ghost-dt);let vt=q.hit>0?0:q.vm,by=null;const v=q.v,s=Math.sin(q.yaw),c=Math.cos(q.yaw);
    // the corner ahead
    {const a=RM.on_(q,q.s+f.hl+1.5+v*.5),b=RM.on_(q,q.s+f.hl+4+v*.5),t=Math.abs(angd(Math.atan2(b[0]-a[0],b[1]-a[1])-q.yaw));vt=Math.min(vt,Math.max(2.3,q.vm*(1-t*.62)))}
    if(vt>0){const far=f.hl+2.4+v*1.3,S=[],L=q.lt||q.la*.6;for(const d of D)if(d<far){const p=RM.on_(q,q.s+f.hl+d);S.push([p[0]+c*L,p[1]-s*L,0,d])}for(const o of O){if(o[5]===q||q.ghost>0&&o[5].f)continue;const dx=o[0]-q.x,dz=o[1]-q.z;if(dx*dx+dz*dz>(far+4)*(far+4)||dx*s+dz*c<0)continue;const r=f.hw+o[2]+.2;for(const p of S){const a=p[0]-o[0],b=p[1]-o[1];if(a*a+b*b>r*r)continue;const gap=Math.max(0,p[3]-o[2]-.55),u=Math.sqrt(9*gap)+Math.max(0,o[3]*s+o[4]*c)*.95;if(u<vt){vt=u;by=o[5]}break}}}
    q.v=v<vt?Math.min(vt,v+(f.t==='bike'?4.2:2.9)*dt):Math.max(vt,v-10*dt);q.wait=q.v<.25?q.wait+dt:0;
    // two drivers who wait for each other: one of them goes. And everyone uses the horn
    if(q.wait>2.6&&by&&by.f)q.ghost=3;
    // something stands in the lane and does not move: go round it on the right
    if(q.wait>1.9&&by&&!by.f&&q.lt===0&&by!==RM.car){q.lt=-(f.hw+(by.T?by.T.hw:by.t==='cow'?.6:.35)+.5);q.ltT=3.2;q.wait=0}if(q.lt&&q.v>.6&&(q.ltT-=dt)<0)q.lt=0;if(q.wait>7&&q.lt)q.ghost=3;q.la=Math.abs(q.la-q.lt)<.01?q.lt:damp(q.la,q.lt,Math.min(2.2,.5+q.v*.4),dt);const mine=by===pl||by&&by===RM.car||by&&RM.veh.includes(by);if(q.wait>1.1&&pd<34&&(q.honk-=dt)<0){q.honk=R1(mine?1.2:3,mine?2.8:9);RS.horn(q.x,q.z,f.t==='bike'?1:f.t==='car'?0:2);if(mine&&Math.random()<.35)say2(q,one(['Side do bhai!','Hato hato!','Aage badho!','Jaam laga diya!']))}
    q.s+=q.v*dt;RM.ahead(q);
    // pushed out of the lane by a crash: slide, then find the way back
    if(q.kx||q.kz||q.ox||q.oz){q.ox+=q.kx*dt;q.oz+=q.kz*dt;q.kx=damp(q.kx,0,5,dt);q.kz=damp(q.kz,0,5,dt);if(q.hit<=0){const k=Math.exp(-(.35+q.v*.22)*dt);q.ox*=k;q.oz*=k;q.oy*=k}if(Math.abs(q.ox)+Math.abs(q.oz)<.004&&!q.hit)q.ox=q.oz=q.kx=q.kz=q.oy=0}
    RM.sit(q);q.ph+=q.v*dt/.3;q.lean=f.t==='bike'?damp(q.lean,-clamp(q.yr*q.v*.05,-.45,.45),6,dt):0;q.st=clamp(q.yr*.25,-.5,.5);RM.sync(q)}};
// my vehicle, or a jeep, against everybody else on wheels
RM.bumpAll=(a,dt)=>{const me=a===RM.car;for(const l of[RM.cars,RM.jeeps,RM.veh])for(const b of l){if(b===a)continue;const x=b.x,z=b.z,y=b.yaw,imp=RM.meet(a,b);if(b.f&&(b.x!==x||b.z!==z)){b.ox+=b.x-x;b.oz+=b.z-z;b.oy+=angd(b.yaw-y);b.v=Math.max(0,b.v)}
    if(imp>.8){if(b.f)b.hit=Math.max(b.hit,1.1+imp*.28);if((a.ct2||0)<E.time){a.ct2=E.time+.3;RS.crash(RM.hx,RM.hz,imp,'metal');for(let i=0;i<Math.min(14,imp*2);i++)part({x:RM.hx,y:rnd(.3,.8),z:RM.hz,vx:rnd(-2,2),vy:rnd(.4,2.8),vz:rnd(-2,2),g:9,dr:.6,l:rnd(.15,.4),s0:.012,s1:.004,r:9,gc:5,b:1.8,k:1,st:.022});
        if(me||b===RM.car){pl.shake=Math.max(pl.shake,Math.min(1,imp*.1));buzz(Math.min(80,imp*9))}if(me&&imp>3&&b.f){RM.crime('crash',b.x,b.z,b,Math.min(1.6,imp/6));if(Math.random()<.7)say2(b,one(['Meri gaadi!','Kaun bharega?','Abhi li thi yaar!','Dekh ke chalao!']))}
        if(me&&a.T.lean&&imp>9)RM.fall(a,imp,...RM.hn)}}}};
// cows stand their ground, dogs run
RM.herd=dt=>{for(const w of KN.walk){const q=w.q;for(const a of[RM.car,...RM.jeeps]){if(!a)continue;const dx=a.x-q.x,dz=a.z-q.z,d=Math.hypot(dx,dz);if(d>9)continue;if(w.t==='dog'){if(d<6&&Math.abs(a.v)>3)w.fear=Math.max(w.fear,1.6);continue}for(const o of a.T.off){const X=a.x+Math.sin(a.yaw)*o-q.x,Z=a.z+Math.cos(a.yaw)*o-q.z,l=Math.hypot(X,Z)||.01,D=a.T.r+.62-l;if(D>0){a.x+=X/l*D;a.z+=Z/l*D;if(Math.abs(a.v)>2.5&&a===RM.car){RS.moo(q.x,q.z);say2({x:q.x,y:.6,z:q.z},one(['Mooo!','Maaa!']),1.4);RS.crash(q.x,q.z,2,'cloth')}a.v*=.25;w.fear=2.2}}}}};
// ---- people: they jump out of the way, fall and get up again, shout, and call the police
const SAY={dodge:['Arre bhai!','Dekh ke chala!','Oye!','Dheere bhai!','Andha hai kya?','Bach gaya!'],down:['Hai Ram!','Police bulao!','Pakdo isko!','Meri kamar!'],theft:['Chor! Chor!','Pakdo chor ko!','Meri gaadi!'],push:['Dhakka kyun?','Oye, kya hai?','Tameez se!'],cop:['Ruk ja!','Bhaag mat!','Pakdo!','Rukta hai ya nahi!'],drive:['Gaadi side me laga!','Rok gaadi!','Bhaag mat!','Kagaz dikha!']};
RM.knock=(c,vx,vz,k=1)=>{if(c.st==='down')return;civDone(c,false);c.st='down';c.dead=.001;const f=Math.sin(c.yaw)*vx+Math.cos(c.yaw)*vz;c.fall=f>0?1:-1;c.tm=R1(2.6,4.4);c.rm=1;c.kv=[vx*k,vz*k];c.path=null;c.slot=null;c.sit=0;c.cr=0;c.cover=0;RS.thud(c.x,c.z);if(Math.random()<.8)say2(c,one(SAY.down))};
RM.people=dt=>{const mv=[RM.car,...RM.jeeps].filter(q=>q&&Math.abs(q.v)>.5),all=[...RM.cars,...RM.veh,...RM.jeeps];
  for(const c of[...crowd,...RM.cops]){if(c.st==='safe')continue;
    if(c.st==='down'){if(c.cop){c.tm-=dt;c.dead=Math.min(1,c.dead+dt*1.6)}if(c.kv){c.x+=c.kv[0]*dt;c.z+=c.kv[1]*dt;pushOut(c,.3,c.y,1,.4);const k=Math.exp(-3.6*dt);c.kv[0]*=k;c.kv[1]*=k}if(c.rm&&c.tm<.12){c.rm=0;c.kv=null;c.dead=0;c.cr=1;c.st=c.cop?'up':'idle';c.tm=R1(.6,1.2);c.src=[pl.x,pl.z];c.mad=1}continue}
    if(c.st==='jump'){if(c.cop){c.tm-=dt;c.x+=c.vx*dt;c.z+=c.vz*dt;pushOut(c,.28,c.y,1.7,.5)}if(c.tm<=0){c.st=c.cop?'up':'idle';c.tm=R1(.7,1.5);c.vx=c.vz=0;c.yaw=Math.atan2(pl.x-c.x,pl.z-c.z)}continue}
    if(c.y>.6||c.y<-.6)continue;
    for(const q of mv){const dx=c.x-q.x,dz=c.z-q.z;if(dx*dx+dz*dz>420)continue;const s=Math.sin(q.yaw),k=Math.cos(q.yaw),g=Math.sign(q.v)||1,X=dx*k-dz*s,Z=(dx*s+dz*k)*g,v=Math.abs(q.v),T=q.T,me=q===RM.car;
      if(Math.abs(X)<T.hw+.24&&Z>-T.hl-.1&&Z<T.hl+.3){if(v>2.7&&(me||!c.cop)){RM.knock(c,s*g*v*.75+k*Math.sign(X)*1.4,k*g*v*.75-s*Math.sign(X)*1.4);q.v*=T.lean?.72:.88;if(me){pl.shake=Math.max(pl.shake,.5);buzz(50);RM.crime(c.cop?'cop':'hit',c.x,c.z,c)}}else{const e=Math.sign(X||1)*(T.hw+.26)-X;c.x+=k*e;c.z-=s*e}break}
      // see it coming
      if(v>3.6&&Z>0&&Z<v*1.05+2.2&&Math.abs(X)<T.hw+.75&&!(c.dgT>E.time)){c.dgT=E.time+1.6;if(Math.random()<.92-v*.016){const e=Math.sign(X||Math.random()-.5)*5.2;civDone(c,false);c.vx=k*e;c.vz=-s*e;c.yaw=Math.atan2(c.vx,c.vz);c.st='jump';c.tm=R1(.3,.46);c.path=null;c.slot=null;c.sit=0;if(me&&Math.random()<.45)say2(c,one(SAY.dodge),1.5)}break}}
    for(const q of all){const dx=c.x-q.x,dz=c.z-q.z;if(Math.abs(dx)+Math.abs(dz)>3.4)continue;const s=Math.sin(q.yaw),k=Math.cos(q.yaw),X=dx*k-dz*s,Z=dx*s+dz*k,a=q.T.hw+.26-Math.abs(X),b=q.T.hl+.26-Math.abs(Z);if(a>0&&b>0){if(a<b){const e=Math.sign(X||1)*a;c.x+=k*e;c.z-=s*e}else{const e=Math.sign(Z||1)*b;c.x+=s*e;c.z+=k*e}}}}};
// on foot I cannot walk through a car, and running into people is rude
RM.foot=dt=>{if(pl.y>.6||pl.y<-.5)return;const p=pl;for(const q of[...RM.cars,...RM.jeeps,...RM.veh]){const dx=p.x-q.x,dz=p.z-q.z;if(Math.abs(dx)+Math.abs(dz)>4)continue;const s=Math.sin(q.yaw),k=Math.cos(q.yaw),X=dx*k-dz*s,Z=dx*s+dz*k,a=q.T.hw+.33-Math.abs(X),b=q.T.hl+.33-Math.abs(Z);if(a<=0||b<=0)continue;if(a<b){const e=Math.sign(X||1)*a;p.x+=k*e;p.z-=s*e}else{const e=Math.sign(Z||1)*b;p.x+=s*e;p.z+=k*e;if(Z*q.v>0&&Math.abs(q.v)>3.4&&!(RM.tumble>0)){RM.tumble=1;p.vx=s*q.v*.7;p.vz=k*q.v*.7;RM.pain(Math.abs(q.v)*2.4);RS.thud(p.x,p.z)}}}
  if((pl.v||0)>5.2)for(const c of crowd){if(c.st==='down'||c.st==='jump'||c.st==='safe'||c.st==='sit')continue;const dx=c.x-p.x,dz=c.z-p.z,d=Math.hypot(dx,dz);if(d<.62&&!(c.dgT>E.time)){c.dgT=E.time+3;c.vx=dx/(d||1)*3;c.vz=dz/(d||1)*3;c.st='jump';c.tm=.3;c.path=null;say2(c,one(SAY.push),1.5);RM.crime('bump',c.x,c.z,c)}}};
RM.push=()=>{if(RM.car||RM.busy||(RM.pushT||0)>E.time)return;RM.pushT=E.time+.55;RM.shove=.34;let b=null,bd=1.75;const f=RM.me?[Math.sin(RM.me.yaw),Math.cos(RM.me.yaw)]:[0,1];for(const c of[...crowd,...RM.cops]){if(c.st==='down'||c.st==='safe')continue;const dx=c.x-pl.x,dz=c.z-pl.z,d=Math.hypot(dx,dz);if(d<bd&&Math.abs(c.y-pl.y)<.8&&(dx*f[0]+dz*f[1])>d*.2){bd=d;b=c}}if(!b){nz({type:'bandpass',f0:700,f1:300,d:.12,g:.1});return}const dx=(b.x-pl.x)/bd,dz=(b.z-pl.z)/bd;if(Math.random()<.55)RM.knock(b,dx*3.4,dz*3.4);else{b.vx=dx*3.6;b.vz=dz*3.6;b.st='jump';b.tm=.34;b.path=null;RS.thud(b.x,b.z,.5)}say2(b,one(SAY.push));RM.crime(b.cop?'cop':'push',b.x,b.z,b)};
RM.evict=(x,z)=>{const c=mkCiv({x,y:0,z});c.st='idle';c.tm=3;c.yaw=Math.atan2(pl.x-x,pl.z-z);crowd.push(c);say2(c,one(SAY.theft),3)};
// ---- the police. Stars come from what you do, and only if somebody sees it. They go when nobody of theirs has seen you for a while
const LAW={hit:[1,'You knocked somebody down'],crash:[.45,'You hit a vehicle'],stall:[.55,'You broke a stall'],theft:[1,'That was not yours'],jack:[1.3,'You took it from the driver'],path:[.28,'Get off the footpath'],push:[.5,'Stop pushing people'],bump:[.12,'Watch where you run'],cop:[1.6,'You hit a policeman']};
RM.witness=(x,z,R)=>[...crowd,...RM.cops].some(c=>c.st!=='safe'&&Math.hypot(c.x-x,c.z-z)<R&&clearLine(c.x,1.5,c.z,x,1,z))||RM.cars.some(q=>Math.hypot(q.x-x,q.z-z)<R*.7);
RM.crime=(k,x,z,src,scale=1)=>{if(RM.busy||!RM.on)return;const[w,t]=LAW[k],last=RM.lastC||(RM.lastC={});if((last[k]||0)>E.time)return;last[k]=E.time+(k==='hit'?.25:.9);if((k==='theft'||k==='path'||k==='stall')&&!RM.witness(x,z,k==='theft'?17:24)){if(k==='theft')RM.note('Nobody saw you take it');return}
  RM.at=[pl.x,pl.z];RM.lost=0;RM.ann+=w*scale;let up=0;while(RM.ann>=.999&&RM.stars<5){RM.ann-=1;RM.stars++;up++}RM.ann=clamp(RM.ann,0,.95);G.score+=1;
  if(up){RS.star();document.body.classList.add('wanted');say(['','Police!','Police jeeps!','More police!','All units!','The whole city is after you!'][RM.stars],t+(RM.stars===1?'. Get away and hide, or take the metro.':'.'),2.6);RM.sendT=Math.min(RM.sendT||0,.7);RM.scatter(x,z)}else RM.note(t)};
RM.scatter=(x,z)=>{for(const c of crowd)if(c.st!=='down'&&c.st!=='safe'&&c.st!=='jump'&&Math.hypot(c.x-x,c.z-z)<8&&Math.random()<.5){civDone(c,false);c.src=[x,z];c.st='watch';c.stare=1;c.tm=R1(1.5,3.5);c.path=null}};
const KHAKI=[.44,.34,.19,.40,.31,.17,.075,.04,.028];
RM.addCop=(p,st='post')=>{const c=mkCiv({x:p.x,y:0,z:p.z}),sp=KN.api.spot;Object.assign(c,{cop:1,fem:false,mesh:meshes.f_cop||meshes.coat,pal:new Float32Array([...c.pal.slice(0,3),...KHAKI]),seed:new Float32Array([rnd(),rnd(),.4,0]),run:6,st,home:[p.x,p.z],sp:R1(5.55,6.05),s:R1(.99,1.05),yaw:p.yaw||0,stk_:sp('stick',p.x,p.z,0,{mv:1}),say:R1(0,2)});RM.cops.push(c);return c};
RM.dropCop=c=>{const l=KN.types.stick.list,k=l.indexOf(c.stk_);if(k>=0)l.splice(k,1)};
RM.sees=(x,z,y=1.6)=>{if(pl.y<-1)return false;const d=Math.hypot(x-pl.x,z-pl.z);return d<7||d<46&&clearLine(x,y,z,pl.x,pl.y+1.2,pl.z)};
RM.copTick=(c,dt)=>{const dx=pl.x-c.x,dz=pl.z-c.z,d=Math.hypot(dx,dz)||.01;c.t+=dt;if(c.st==='down'||c.st==='jump'){if(d<80)poseC(c);return}let tx=0,tz=0,sp=0;c.cr=damp(c.cr,0,6,dt);
  if(c.st==='up'){c.tm-=dt;if(c.tm<=0)c.st=RM.stars?'chase':'back'}
  else if(c.st==='post'){if(RM.stars&&d<60&&(RM.sees(c.x,c.z)||d<26))c.st='chase';else{c.hy=Math.sin(c.t*.5+c.lane*7)*.9;const h=Math.hypot(c.home[0]-c.x,c.home[1]-c.z);if(h>1.2){tx=(c.home[0]-c.x)/h;tz=(c.home[1]-c.z)/h;sp=1.5}}}
  else if(c.st==='chase'){c.hy=0;if(!RM.stars||RM.busy){c.st='back';c.tm=R1(1,3)}else{const near=RM.car?RM.reach.call(null,RM.car,RM.car.T):0,direct=d<11&&Math.abs(pl.y-c.y)<1.6&&clearLine(c.x,c.y+1.2,c.z,pl.x,pl.y+1,pl.z);let f=direct?[dx/d,0,dz/d]:flowDir(c.x,c.z);sp=RM.lost>3?1.9:c.sp+RM.stars*.13;if(!f)sp=0;else{tx=f[0];tz=f[2]}
      const g=RM.car?RM.nearCar(c.x,c.z)<.75:d<1.02&&Math.abs(pl.y-c.y)<1.2;if(g){sp=0;c.yaw+=angd(Math.atan2(dx,dz)-c.yaw)*Math.min(1,dt*9);if(!RM.car||Math.abs(RM.car.v)<1.5)RM.hold+=dt*(RM.car?.62:1.05);c.cover=0}
      if((c.say-=dt)<0&&d<26&&RM.lost<2){c.say=R1(3,7);say2(c,one(RM.car?SAY.drive:SAY.cop));if(Math.random()<.5)RS.whistle(c.x,c.z)}}}
  else if(c.st==='back'){if(RM.stars){c.st='chase'}else{if((c.tm-=dt)<0||!c.wp||Math.hypot(c.wp.x-c.x,c.wp.z-c.z)<1){c.tm=R1(5,9);const k=openCell(c.x+R1(-14,14),c.z+R1(-14,14),4);c.wp=k>=0?cellPos(k):null}if(c.wp){const l=Math.hypot(c.wp.x-c.x,c.wp.z-c.z)||1;tx=(c.wp.x-c.x)/l;tz=(c.wp.z-c.z)/l;sp=1.5}if(!c.post&&d>30&&!seenAt(c.x,c.z)||d>90&&!c.post)c.out=1}}
  if(sp){for(const o of RM.cops)if(o!==c){const ex=c.x-o.x,ez=c.z-o.z,e=Math.hypot(ex,ez);if(e<.8&&e>.01){tx+=ex/e*(.8-e)*2;tz+=ez/e*(.8-e)*2}}const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l}
  if(c.sq>0){c.sq-=dt;[tx,tz]=[tx*.4-tz*.9*c.sd,tz*.4+tx*.9*c.sd]}
  c.vx=damp(c.vx,tx*sp,7,dt);c.vz=damp(c.vz,tz*sp,7,dt);const ox=c.x,oz=c.z;c.x+=c.vx*dt;c.z+=c.vz*dt;pushOut(c,.27,c.y,1.7,.5);c.y=floorAt(c.x,c.z,c.y,.55,.16);const mv=Math.hypot(c.x-ox,c.z-oz)/Math.max(dt,1e-4);c.ph+=mv*dt*(mv>3?2.7:2.3);if(mv>.3)c.yaw+=angd(Math.atan2(c.vx,c.vz)-c.yaw)*(1-Math.exp(-9*dt));
  if(sp>1&&mv<sp*.25){if((c.stk+=dt)>.7){c.stk=0;c.sq=.7;c.sd=Math.random()<.5?1:-1}}else c.stk=0;if(d<90)poseC(c)};
RM.nearCar=(x,z)=>{const q=RM.car;if(!q)return 99;const dx=x-q.x,dz=z-q.z,s=Math.sin(q.yaw),c=Math.cos(q.yaw);return Math.hypot(Math.max(0,Math.abs(dx*c-dz*s)-q.T.hw),Math.max(0,Math.abs(dx*s+dz*c)-q.T.hl))};
// a jeep follows the road towards you, then drives straight at you. If you are on foot it stops and two men jump out
RM.jeepTick=(q,dt)=>{const dx=pl.x-q.x,dz=pl.z-q.z,d=Math.hypot(dx,dz),S=RM.stars;let gas=0,brk=0,steer=0;q.top=.9+.035*S;
  if(S&&!RM.busy&&pl.y>-1){const vx=RM.car?Math.sin(RM.car.yaw)*RM.car.v:pl.vx,vz=RM.car?Math.cos(RM.car.yaw)*RM.car.v:pl.vz;let t=null;if(d<17&&clearLine(q.x,1,q.z,pl.x,1,pl.z)&&(d<9||RM.roadNear(pl.x,pl.z,2)>=0))t=[pl.x+vx*.4,pl.z+vz*.4];else t=RM.aim(RM.fA,q.x,q.z,Math.round(6+Math.abs(q.v)*.8));
    if(t){let a=angd(Math.atan2(t[0]-q.x,t[1]-q.z)-q.yaw);const A=Math.abs(a);steer=clamp(a*2.1,-1,1);const vt=q.T.max*q.top*(1-Math.min(.72,A*.62)),stop=!RM.car&&d<9.5||RM.car&&d<4.2&&Math.abs(RM.car.v)<1.5;if(stop||q.v>vt+1)brk=1;else gas=1;
      if(stop&&Math.abs(q.v)<1.2&&!(q.men>0)&&d<13&&RM.cops.filter(c=>c.st==='chase').length<(E.lite?4:7)){q.men=2;const s=Math.sin(q.yaw),c=Math.cos(q.yaw);for(const e of[1,-1]){const n=RM.addCop({x:q.x+c*1.25*e+s*.3,z:q.z-s*1.25*e+c*.3},'chase');n.sp+=.25}}
      if(gas&&Math.abs(q.v)<.9){if((q.stuck=(q.stuck||0)+dt)>.9){q.stuck=0;q.rev=1.1;q.rs=-Math.sign(steer||1)}}else q.stuck=0}else brk=1;if(!RM.car&&d>16&&q.men>0)q.men=0;if(RM.car&&d>12)q.men=0}
  else{brk=1;q.idle=(q.idle||0)+dt}if(S)q.idle=0;
  if(q.rev>0){q.rev-=dt;gas=0;brk=1;steer=q.rs}RM.drive(q,dt,gas,brk,steer,false,'police');RM.bumpAll(q,dt);RM.sync(q)};
RM.send=()=>{const S=RM.stars,lite=E.lite,men=RM.cops.filter(c=>c.st==='chase').length,wm=Math.min([0,2,3,3,4,5][S],lite?3:9),wj=Math.min([0,0,1,2,3,4][S],lite?2:9);
  if(men<wm&&!RM.car){const p=spawnPoint(true);if(p&&Math.abs(p.y)<.5)RM.addCop(p,'chase')}else if(men<Math.min(2,wm)&&RM.car&&S===1){const p=spawnPoint(true);if(p&&Math.abs(p.y)<.5)RM.addCop(p,'chase')}
  if(RM.jeeps.length<wj&&pl.y>-1)for(let i=0;i<24;i++){const e=one(RM.E),k=1+Math.floor(Math.random()*(e.p.length-2)),p=e.p[k],d=Math.hypot(p[0]-pl.x,p[1]-pl.z);if(d<38||d>92||seenAt(p[0],p[1]))continue;const c=cell(p[0],p[1]);if(c<0||RM.fA[c]>140)continue;if([...RM.cars,...RM.veh,...RM.jeeps].some(q=>Math.hypot(q.x-p[0],q.z-p[1])<6))continue;const t=RM.down(RM.fA,p[0],p[1],6)||p,q=RM.mk('jeep',p[0],p[1],Math.atan2(t[0]-p[0],t[1]-p[1]));q.v=7;RM.jeeps.push(q);break}};
RM.police=dt=>{if(!RM.stars&&RM.ann>0)RM.ann=Math.max(0,RM.ann-dt*.012);RM.hold=Math.max(0,RM.hold-dt*.42);
  if(RM.stars&&!RM.busy){let see=RM.cops.some(c=>c.st==='chase'&&RM.sees(c.x,c.z))||RM.jeeps.some(q=>RM.sees(q.x,q.z,1.7));if(see){RM.lost=0;RM.at=[pl.x,pl.z]}else RM.lost+=dt;if((RM.fT=(RM.fT||0)-dt)<0){RM.fT=RM.jeeps.length?.3:.6;if(pl.y>-1)RM.field(RM.fA,pl.x,pl.z)}
    if(RM.lost>7+RM.stars*2){RM.stars=0;RM.ann=0;RM.lost=0;document.body.classList.remove('wanted');RM.note('The police lost you');RS.free()}else if((RM.sendT=(RM.sendT||0)-dt)<0){RM.sendT=RM.stars>2?1.6:2.4;RM.send()}
    if(RM.hold>=1)RM.bust()}
  for(let i=RM.cops.length-1;i>=0;i--){const c=RM.cops[i];RM.copTick(c,dt);const far=Math.hypot(c.x-pl.x,c.z-pl.z);if(c.out||c.st==='chase'&&far>75){RM.dropCop(c);RM.cops.splice(i,1);continue}}
  for(let i=RM.jeeps.length-1;i>=0;i--){const q=RM.jeeps[i];RM.jeepTick(q,dt);const far=Math.hypot(q.x-pl.x,q.z-pl.z);if(far>115||(q.idle||0)>4&&far>26&&!seenAt(q.x,q.z)){RM.drop(q);RM.jeeps.splice(i,1)}}
  // the men who always stand at the police posts
  if((RM.postT=(RM.postT||0)-dt)<0){RM.postT=2;for(const p of KN.posts){const d=Math.hypot(p.x-pl.x,p.z-pl.z);if(p.c&&!RM.cops.includes(p.c))p.c=null;if(!p.c&&d<70&&(d>24||RM.t<1)&&!RM.stars){p.c=RM.addCop({x:p.fx+(p.x-p.fx)*.25,z:p.fz+(p.z-p.fz)*.25,yaw:p.yaw});p.c.post=1}}}
  // driving where people walk
  const q=RM.car;if(q&&Math.abs(q.v)>4.6&&pl.y>-1){const c=cell(q.x,q.z);RM.pathT=c>=0&&!RM.rd[c]&&RM.onPath(q.x,q.z)?(RM.pathT||0)+dt:0;if(RM.pathT>1.1){RM.pathT=0;RM.crime('path',q.x,q.z)}}else RM.pathT=0};
RM.onPath=(x,z)=>{let b=99;for(const d of KN.all){if(d.k==='gali')continue;const L=d.l;for(let i=0;i<L.length;i+=6){const e=Math.hypot(L[i][0]-x,L[i][1]-z)-d.w[0];if(e<b)b=e}}for(const c of KN.round)b=Math.min(b,Math.hypot(c.x-x,c.z-z)-c.o);return b>.35&&b<3.4};
const veil=(a,b)=>{$('rmX').innerHTML='<b></b><span></span>';$('rmX').firstChild.textContent=a;$('rmX').lastChild.textContent=b;$('rmX').className='on'};
RM.bust=()=>{const S=Math.max(1,RM.stars),f=S*100;RM.busy={k:'bust',t:0};RM.cash=Math.max(0,RM.cash-f);store.set('cash',RM.cash);RS.busted();buzz(200);veil('Pakde gaye!','Challan ₹'+f+'. Drive nicely next time.')};
RM.hosp=()=>{if(RM.busy)return;RM.busy={k:'hosp',t:0};RM.cash=Math.max(0,RM.cash-100);store.set('cash',RM.cash);RS.busted();veil('Hospital','₹100 for the bandage. Go slow.')};
RM.busyTick=dt=>{const b=RM.busy;b.t+=dt;if(b.t>2.4&&!b.moved){b.moved=1;const q=RM.car;if(q){RM.leave(true);if(b.k==='bust'){RM.drop(q);RM.veh.splice(RM.veh.indexOf(q),1)}}for(const c of RM.cops)RM.dropCop(c);for(const j of RM.jeeps)RM.drop(j);RM.cops=[];RM.jeeps=[];Object.assign(RM,{stars:0,ann:0,lost:0,hold:0,tumble:0});document.body.classList.remove('wanted');const P=KN.posts.slice().sort((a,b)=>Math.hypot(a.x-pl.x,a.z-pl.z)-Math.hypot(b.x-pl.x,b.z-pl.z))[0];RM.place(P.fx,P.fz,P.yaw+Math.PI/2);RM.ck=1;crowdReset();RM.goal(RM.dest)}if(b.t>3){RM.busy=null;$('rmX').className=''}};
// ---- what you see of yourself, and from where
const rig=(c,p,x,y,z,root)=>{const S=c.s,R=[],T=[],o=c.bones;for(let i=0;i<17;i++){const q=eul3(...p[i]),a=PAR[i];if(a<0){R[0]=m3(root,q);T[0]=[x,y,z]}else{R[i]=m3(R[a],q);const d=[J[i][0]-J[a][0],J[i][1]-J[a][1],J[i][2]-J[a][2]],r=R[a];T[i]=[T[a][0]+(r[0]*d[0]+r[1]*d[1]+r[2]*d[2])*S,T[a][1]+(r[3]*d[0]+r[4]*d[1]+r[5]*d[2])*S,T[a][2]+(r[6]*d[0]+r[7]*d[1]+r[8]*d[2])*S]}
    const r=R[i],b=J[i];for(let k=0;k<3;k++){const n=i*12+k*4;o[n]=r[k*3]*S;o[n+1]=r[k*3+1]*S;o[n+2]=r[k*3+2]*S;o[n+3]=T[i][k]-(r[k*3]*b[0]+r[k*3+1]*b[1]+r[k*3+2]*b[2])*S}}c.J=T;const h=R[4];c.head=[T[4][0]+h[1]*.13*S,T[4][1]+h[4]*.13*S,T[4][2]+h[7]*.13*S]};
// sitting on a bike or behind a handlebar, hands on the grips. One foot goes down when the bike stands
RM.ride=(c,q)=>{c.x=q.x;c.y=0;c.z=q.z;const p=[];for(let i=0;i<17;i++)p.push([0,0,0]);const bike=!!q.T.lean,s=Math.sin(q.yaw),k=Math.cos(q.yaw),L=q.lean,seat=bike?[0,.93,-.2]:q.t==='auto'?[0,.80,.12]:[0,.86,.18],tuck=bike?clamp(q.v/14,0,1):0,rest=bike?clamp(1-Math.abs(q.v)/1.4,0,1):0,st=q.st;c.rest=damp(c.rest||0,rest,8,.016);const r=c.rest;
  p[0]=[.02+tuck*.1,0,0];p[1]=[.10+tuck*.10,0,0];p[2]=[.12+tuck*.10,st*.12,0];p[3]=[-.08-tuck*.1,st*.22,0];p[4]=[-.10-tuck*.12,st*.2,-L*.4];
  for(const[o,g]of[[11,1],[14,-1]]){const down=g>0?r:0;p[o]=bike?[mix(-1.18,-.30,down),0,g*mix(.17,.30,down)]:[-1.42,0,g*.12];p[o+1]=bike?[mix(1.62,.42,down),0,0]:[1.36,0,0];p[o+2]=[bike?mix(-.30,-.10,down):.05,0,0]}
  for(const[o,g]of[[5,1],[8,-1]]){const t=st*g*.16;p[o]=bike?[-1.02-tuck*.10+t,0,g*.17]:[-1.0+t,0,g*.1];p[o+1]=[bike?-.34:-.55,0,0];p[o+2]=[.1,0,0]}
  const X=seat[0]*Math.cos(L)-seat[1]*Math.sin(L),Y=seat[0]*Math.sin(L)+seat[1]*Math.cos(L);rig(c,p,q.x+X*k+seat[2]*s,Y,q.z-X*s+seat[2]*k,eul3(0,q.yaw,L))};
RM.mkMe=()=>{const c=mkCiv({x:0,y:0,z:0});Object.assign(c,{mesh:meshes.f_me||meshes.vest,fem:false,s:1,me:1,st:'walk',lane:0,seed:new Float32Array([.3,.6,.4,0]),pal:new Float32Array([.40,.27,.19,.66,.10,.08,.08,.12,.22,.045,.035,.03])});c.helm=KN.api.spot('helmet',0,-500,0,{mv:1,a:[.80,.12,.08]});return c};
RM.bodies=()=>{const o=[],m=RM.me||(RM.me=RM.mkMe()),q=RM.car,now=E.time,dt=clamp(now-(m.lt||now),0,.05);m.lt=now;let show=!RM.fp&&(RM.cd||3)>.75||RM.tumble>0;m.helm.y=-500;m.helm.x=pl.x;m.helm.z=pl.z;
  if(q){if(q.T.lean||q.t==='auto'||q.t==='erick'){if(!RM.fp||q.T.lean){RM.ride(m,q);if(!RM.fp)o.push(m);if(q.T.lean&&!RM.fp){m.helm.x=m.head[0];m.helm.y=m.head[1];m.helm.z=m.head[2];m.helm.yaw=q.yaw+q.st*.4;m.helm.ty=q.lean}}}}
  else{m.x=pl.x;m.y=pl.y+(pl.camY||0)*.6;m.z=pl.z;m.t=now;const ox=pl.vx||0,oz=pl.vz||0,v=Math.hypot(ox,oz);m.vx=ox;m.vz=oz;m.cr=(pl.crouch||0)*.8;m.sit=0;m.ph+=v*dt*(v>4.6?2.5:2.25);if(v>.35&&!(RM.tumble>0))m.yaw+=angd(Math.atan2(ox,oz)-m.yaw)*(1-Math.exp(-11*dt));if(m.yaw0!==RM.cy){m.yaw0=RM.cy;m.yaw=RM.cy}
    if(RM.tumble>0){m.st='down';m.dead=Math.min(1,(1.2-RM.tumble)*2.2+.001);m.fall=1;poseZ(m)}else{m.st='walk';m.dead=0;m.arm_=RM.shove;if(RM.shove>0){RM.shove-=dt;m.cover=0}poseC(m)}if(show)o.push(m)}
  for(const c of RM.cops)if(c.J){o.push(c);const w=c.J[10];c.stk_.x=w[0];c.stk_.y=w[1]-.08;c.stk_.z=w[2]}
  RM.marks();return o};
RM.cam=dt=>{const asp=canvas.width/canvas.height,q=RM.car,t=E.time,sh=pl.shake*pl.shake*.05;let base=opt.fov*Math.PI/180;if(asp<1)base=Math.min(1.5,base*1.16);
  const yaw=pl.yaw+Math.sin(t*41)*sh,pit=clamp(pl.pitch+Math.sin(t*37+1)*sh,-1.3,1.1),f=[-Math.sin(yaw)*Math.cos(pit),Math.sin(pit),-Math.cos(yaw)*Math.cos(pit)],r=[Math.cos(yaw),0,-Math.sin(yaw)];let P,d,up,side=0,fov=base;
  if(q){const T=q.T,s=Math.sin(q.yaw),c=Math.cos(q.yaw),k=clamp(Math.abs(q.v)/T.max,0,1);fov*=1+k*k*.13;if(RM.fp){const e=T.eye;return makeCam([q.x+e[0]*c+e[2]*s-Math.sin(q.lean)*e[1]*c,e[1],q.z-e[0]*s+e[2]*c+Math.sin(q.lean)*e[1]*s],yaw,pit,q.lean*.5,fov,asp,1)}P=[q.x,1.12,q.z];d=T.cam[0]+k*.8;up=T.cam[1]}
  else{if(RM.fp)return makeCam([pl.x,pl.y+mix(1.62,1,pl.crouch||0)+pl.camY,pl.z],yaw,pit,0,fov,asp,1);P=[pl.x,pl.y+mix(1.5,1.05,pl.crouch||0)+pl.camY,pl.z];d=pl.y<-1?2.2:2.9;up=.18;side=pl.y<-1?.25:.42}
  const o=[-f[0]*d+r[0]*side,-f[1]*d+up,-f[2]*d+r[2]*side],L=Math.hypot(...o),v=o.map(x=>x/L),h=rayWorld(P,v,L+.3);let k=h?Math.max(.12,(h.t-.24)/L):1;k=Math.min(1,k);
  // and not inside a car that happens to stand behind you
  if(pl.y>-1)for(let n=0;n<7&&k>.25;n++){const x=P[0]+o[0]*k,y=P[1]+o[1]*k,z=P[2]+o[2]*k;let hit=false;if(y<2.15)for(const l of[RM.cars,RM.jeeps,RM.veh]){for(const c of l){if(c===q)continue;const dx=x-c.x,dz=z-c.z;if(dx*dx+dz*dz>7)continue;const s=Math.sin(c.yaw),e=Math.cos(c.yaw);if(Math.abs(dx*e-dz*s)<c.T.hw+.28&&Math.abs(dx*s+dz*e)<c.T.hl+.28&&(c.T.hw>.5||y<1.7)){hit=true;break}}if(hit)break}if(!hit)break;k*=.86}
 RM.ck=k<(RM.ck??1)?k:damp(RM.ck??1,k,5,dt);k=RM.ck;RM.cd=L*k;const p=[P[0]+o[0]*k,P[1]+o[1]*k,P[2]+o[2]*k];if(pl.y>-.5)p[1]=Math.max(p[1],.28);const R=KN.metro.ride;if(R){const c=R.c,a=p[0]-c.x,b=p[2]-c.z,X=clamp(a*c.c-b*c.s,-1.04,1.04),Z=clamp(a*c.s+b*c.c,-4.6,c.cab?3.9:4.6);p[0]=c.x+X*c.c+Z*c.s;p[2]=c.z-X*c.s+Z*c.c;p[1]=Math.min(p[1],pl.y+1.98)}
  return makeCam(p,yaw,pit,0,fov,asp,1)};
// soft shadows under everything that moves, so it stands on the road and does not float
RM.marks=()=>{const d=E.dec.d,M=E.dec.max;let n=0;const c=camF?camF.pos:[pl.x,2,pl.z],put=(x,y,z,w,a,yaw,k)=>{if(n>=M||(x-c[0])**2+(z-c[2])**2>3600)return;let u=yaw/6.2831853;u-=Math.floor(u);d.set([x,y+.004,z,w,a,0,0,k,0,1,0,2+Math.min(.9999,u)],n++*12)};
  if(!(pl.y<-3)){for(const l of[RM.cars,RM.veh,RM.jeeps])for(const q of l)put(q.x,0,q.z,q.T.hw*1.28+.08,(q.T.hl+.28)/(q.T.hw*1.28+.08),q.yaw,q.T.hw<.5?.62:.85);for(const q of crowd)if(q.st!=='safe'&&q.y<.4&&q.y>-.4)put(q.x,Math.max(0,q.y),q.z,.3,1,0,.6);for(const q of RM.cops)put(q.x,Math.max(0,q.y),q.z,.3,1,0,.6)}if(!RM.car&&pl.ground)put(pl.x,pl.y,pl.z,.3,1,0,.62);E.dec.n=n};
// ---- on the screen: stars, money, speed, where to go, buttons
const IC={horn:'<path d="M4 9.500v5h3.500L13 19V5L7.500 9.500zM16.500 9a4 4 0 010 6M19 6.500a8 8 0 010 11"/>',out:'<path d="M10 4H5v16h5M12 12h8M16.500 8l4 4-4 4"/>',push:'<path d="M3 12h9M8 7l5 5-5 5M17 5v14M21 8v8"/>',eye:'<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',star:'<path d="M12 2.300l2.900 6.200 6.800.8-5 4.700 1.300 6.700-6-3.300-6 3.300 1.300-6.700-5-4.700 6.800-.8z" fill="currentColor" stroke="none"/>',nav:'<path d="M12 2l7 19-7-4.500L5 21z" fill="currentColor" stroke="none"/>'},svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
RM.build=()=>{if(RM.built)return;RM.built=true;const st=document.createElement('style');st.textContent=`
#rm,#rmT{display:none}.playing.roam #rm{display:block}#rm{position:fixed;inset:0;pointer-events:none;text-shadow:0 1px 3px #000a}#rm>*{position:absolute}
.roam #ammo,.roam #cross,.roam #hit,.roam #wave,.roam #pts,.roam #aur,.roam #near,.roam #kc,.roam #board,.roam #crown,.roam:not(.rmhurt) #life,.roam #gd,.roam #ts,.roam #tip,.roam #dirs,.roam #marks,.roam #prog,.roam #fire,.roam #fire2,.roam #ads,.roam #rel,.roam #med,.roam #duck,.driving #jump{display:none!important}
#rmD{left:calc(22px + var(--sl));top:calc(14px + var(--st));display:flex;align-items:center;gap:10px;background:#0a0d0fc8;padding:7px 16px 6px 10px;pointer-events:auto;border:0;color:var(--ink);font:15px/1.15 Mukta,sans-serif;text-align:left;cursor:pointer}#rmD b{display:block;font-size:25px;color:#fff}#rmD svg{width:26px;height:26px;fill:none;color:#ffb52e;flex:none}#rmD small{font-size:14px;color:var(--dim)}
#rmS{left:50%;top:calc(12px + var(--st));transform:translateX(-50%);display:flex;gap:3px;opacity:0;transition:opacity .3s}.wanted #rmS{opacity:1}#rmS i{width:30px;height:30px;color:#eef1f038}#rmS i.on{color:#ffc93c}#rmS.hid i.on{animation:sb .7s infinite alternate}@keyframes sb{to{opacity:.25}}#rmS svg{width:100%;height:100%;filter:drop-shadow(0 1px 2px #000)}
#rmC{right:calc(80px + var(--sr));top:calc(18px + var(--st));font:600 32px/1 Teko,sans-serif;color:#9fe08a}#rmV{right:calc(26px + var(--sr));bottom:calc(18px + var(--sb));text-align:right;display:none}.driving #rmV{display:block}#rmV b{font-size:66px}#rmV span{font-size:16px;color:var(--dim);margin-left:6px}.touch #rmV{right:50%;transform:translateX(50%);bottom:calc(4px + var(--sb))}.touch #rmV b{font-size:44px}
#rmA{left:50%;bottom:calc(96px + var(--sb));transform:translateX(-50%);background:#0a0d0fd0;padding:8px 16px 7px 10px;font-size:17px;white-space:nowrap;display:flex;gap:10px;align-items:center}#rmA kbd{font:600 21px/1 Teko,sans-serif;background:#eef1f0;color:#0a0d0f;padding:5px 9px 2px;text-shadow:none}#rmA[hidden]{display:none}.touch #rmA{display:none}#rmA.no{color:#ff9d84}
#rmH{left:50%;top:44%;width:170px;margin-left:-85px;text-align:center;font-size:15px}#rmH i{display:block;height:8px;background:#0008;margin-top:4px}#rmH i i{margin:0;background:#ff5a40;transform-origin:left;height:100%}
#rmB p{position:absolute;left:0;top:0;white-space:nowrap;background:#fffdf6;color:#1b1410;font:600 15px/1.2 Mukta,sans-serif;padding:4px 10px 3px;border-radius:9px;text-shadow:none;margin:0}#rmB p::after{content:"";position:absolute;left:50%;bottom:-5px;margin-left:-5px;border:5px solid transparent;border-top-color:#fffdf6;border-bottom:0}
#rmX{inset:0;background:#0a0d0f;opacity:0;transition:opacity .9s;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px}#rmX.on{opacity:.94}#rmX b{font-size:clamp(54px,11vw,120px);color:#ffb52e;text-transform:uppercase}#rmX span{font-size:19px}
.roam #msg{top:24%!important}.playing.roam #rmT{display:block}#touch .rb{flex-direction:column;font:600 25px/1 Teko,sans-serif!important;letter-spacing:.03em;padding-top:4px!important}#touch .rb span{font:600 12px/1 Mukta,sans-serif;letter-spacing:0;margin-top:1px}
#touch #rmGo{--s:98px;right:calc(24px + var(--sr));bottom:calc(58px*var(--b,1) + var(--sb));background:#1d7a3ee6}#touch #rmBr{--s:78px;right:calc(24px + 110px*var(--b,1) + var(--sr));bottom:calc(30px*var(--b,1) + var(--sb));background:#b32a1ae6;font-size:20px!important}#touch #rmHo{right:calc(26px + 112px*var(--b,1) + var(--sr));bottom:calc(122px*var(--b,1) + var(--sb))}#touch #rmOut{right:calc(26px + var(--sr));bottom:calc(172px*var(--b,1) + var(--sb))}
#touch #rmAct{--s:96px;right:calc(26px + var(--sr));bottom:calc(66px*var(--b,1) + var(--sb));background:#1d7a3ee6;font-size:20px!important;text-align:center}#touch #rmAct.no{background:#a8641ae6}#touch #rmPu{right:calc(26px + 108px*var(--b,1) + var(--sr));bottom:calc(40px*var(--b,1) + var(--sb))}#touch #rmVi{--s:46px;left:calc(134px + var(--sl));top:calc(82px + var(--st));bottom:auto;right:auto}
body:not(.driving) #rmGo,body:not(.driving) #rmBr,body:not(.driving) #rmHo,body:not(.driving) #rmOut,.driving #rmAct,.driving #rmPu,#touch .rb[hidden]{display:none!important}body:not(.roam) .rb{display:none!important}
.touch.roam #map{top:calc(82px + var(--st))}@media(orientation:portrait){#rmS{top:calc(104px + var(--st));left:66%}#rmS i{width:26px;height:26px}#rmC{top:calc(70px + var(--st));right:calc(22px + var(--sr))}#rmD{max-width:calc(100vw - 104px)}#rmD small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#rmD b{font-size:22px}}`;document.head.append(st);
  const d=document.createElement('div');d.id='rm';d.innerHTML=`<button id="rmD" aria-label="Pick another place">${svg('nav')}<span><b></b><small></small></span></button><div id="rmS">${`<i>${svg('star')}</i>`.repeat(5)}</div><div id="rmC"></div><div id="rmV"><b class="num">0</b><span>km/h</span></div><div id="rmA" hidden></div><div id="rmH" hidden>They have you!<i><i></i></i></div><div id="rmB"></div><div id="rmX"></div>`;$('hud').after(d);
  const mk=(id,h,label,on,off)=>{const b=document.createElement('button');b.id=id;b.className='rb';b.innerHTML=h;b.setAttribute('aria-label',label);b.addEventListener('touchstart',e=>{e.preventDefault();b.classList.add('on');on()},{passive:false});for(const t of['touchend','touchcancel'])b.addEventListener(t,e=>{b.classList.remove('on');off&&off()});$('touch').append(b);return b};
  mk('rmGo','GO','Accelerate',()=>RM.go=1,()=>RM.go=0);mk('rmBr','BRAKE','Brake and reverse',()=>RM.br=1,()=>RM.br=0);mk('rmHo',svg('horn')+'<span>Horn</span>','Horn',()=>RM.horn());mk('rmOut',svg('out')+'<span>Exit</span>','Get out',()=>RM.leave());mk('rmAct','','Take it',()=>RM.act()).hidden=true;mk('rmPu',svg('push')+'<span>Push</span>','Push',()=>RM.push());mk('rmVi',svg('eye'),'Change the view',()=>RM.view());
  const nx=e=>{e.preventDefault();e.stopPropagation();RM.goal(RM.dest+1,true)};$('rmD').addEventListener('touchstart',nx,{passive:false});$('rmD').addEventListener('click',nx);
  // on the big map a tap on a name sets the way there
  $('map').addEventListener('touchstart',e=>{if(!isRoam()||!mapBig)return;const t=e.changedTouches[0],b=$('map').getBoundingClientRect(),w=b.width,h=b.height,k=w/MV.s;let j=-1,bd=30;DEST.forEach(([n,x,z],i)=>{const X=w/2+MV.f*x*k,Z=h/2-(z-MV.cz)*k,d=Math.hypot(X-(t.clientX-b.left),Z-(t.clientY-b.top));if(d<bd){bd=d;j=i}});if(j<0)return;e.preventDefault();e.stopImmediatePropagation();RM.goal(j,true);bigMap()},{capture:true,passive:false});
  addEventListener('keydown',e=>{if(!isRoam()||G.state!=='play'||e.repeat||RM.busy)return;const c=e.code;if(c==='KeyE'||c==='Enter')RM.car?RM.leave():RM.act();if(c==='KeyH')RM.horn();if(c==='KeyN')RM.goal(RM.dest+1,true);if(c==='KeyV')RM.view();if(c==='KeyF'&&!RM.car)RM.push()});
  canvas.addEventListener('mousedown',e=>{if(isRoam()&&!TOUCH&&G.state==='play'&&locked&&e.button===0)RM.car?RM.horn():RM.push()});
  {const km=kashiMap;kashiMap=function(x,X,Z,w,h,big){if(isRoam())RM.map(x,X,Z,w,h,big);km(x,X,Z,w,h,big)}}
};
RM.view=()=>{RM.fp=!RM.fp;RM.ck=1;RM.note(RM.fp?'Your own eyes':'Camera behind you',1.6)};
RM.horn=()=>{const q=RM.car;if(!q||(RM.hornT||0)>E.time)return;RM.hornT=E.time+.45;RS.horn(q.x,q.z,q.T.lean?1:q.t==='carX'?0:2,1);for(const c of crowd){if(c.st==='safe'||c.st==='down'||c.st==='jump'||c.st==='sit')continue;const dx=c.x-q.x,dz=c.z-q.z,s=Math.sin(q.yaw),k=Math.cos(q.yaw),X=dx*k-dz*s,Z=dx*s+dz*k;if(Z>0&&Z<15&&Math.abs(X)<2.1){const e=Math.sign(X||Math.random()-.5)*3.4;civDone(c,false);c.vx=k*e;c.vz=-s*e;c.st='jump';c.tm=R1(.35,.6);c.path=null}}for(const o of RM.cars){if(o.hit>0)continue;const dx=o.x-q.x,dz=o.z-q.z;if(Math.hypot(dx,dz)<13&&dx*Math.sin(q.yaw)+dz*Math.cos(q.yaw)>0&&Math.random()<.6){o.vm=Math.min(o.f.v*1.5,o.vm+1.6)}}};
RM.act=()=>{if(RM.car||RM.busy)return;const o=RM.look();if(o)RM.enter(o)};
RM.hudInit=()=>{RM.hk='';RM.dk='';$('rmX').className='';$('rmB').innerHTML='';RM.go=RM.br=0;document.body.classList.remove('driving','wanted')};
RM.hud=dt=>{if(msgT>0){msgT-=dt;if(msgT<=0)$('msg').className=''}const q=RM.car,sp=q?Math.round(Math.abs(q.v)*3.6):0,hid=RM.lost>1.2;const k=[RM.stars,hid,RM.cash,sp].join();if(k!==RM.hk){RM.hk=k;[...$('rmS').children].forEach((e,i)=>e.className=i<RM.stars?'on':'');$('rmS').className=hid?'hid':'';$('rmC').textContent='₹'+RM.cash.toLocaleString('en-IN');$('rmV').firstChild.textContent=sp}
  const hurt=pl.hp<99.5;if(hurt!==RM.hurt){RM.hurt=hurt;document.body.classList.toggle('rmhurt',hurt)}if(hurt){const h=Math.ceil(pl.hp);if(h!==RM.hpT){RM.hpT=h;$('hp').textContent=h;$('hpb').style.transform=`scaleX(${pl.hp/100})`;$('life').className=pl.hp<30?'low':'';$('arb').style.transform='scaleX(0)'}}
  // what can I take?
  if((RM.lookT=(RM.lookT||0)-dt)<0){RM.lookT=.12;const o=RM.look();RM.cand=o;const t=o?(o.rent?'Take ':'Take ')+o.T.say:'',A=$('rmA'),B=$('rmAct'),no=!!o&&!o.rent;A.hidden=!o;B.hidden=!o;if(o&&RM.dk!==t+no){RM.dk=t+no;A.innerHTML='<kbd>E</kbd><span></span>';A.lastChild.textContent=t+(no?' (not yours)':'');A.className=no?'no':'';B.textContent=o.T.n==='police jeep'?'Jeep':o.T.n==='e-rickshaw'?'E-rick':o.T.n[0].toUpperCase()+o.T.n.slice(1);B.classList.toggle('no',no)}if(!o)RM.dk=''}
  const H=$('rmH');H.hidden=!(RM.hold>.04&&!RM.busy);if(!H.hidden)H.lastChild.firstChild.style.transform=`scaleX(${Math.min(1,RM.hold)})`;
  if((RM.navT=(RM.navT||0)-dt)<0){RM.navT=.2;const D=DEST[RM.dest],t=RM.down(RM.fB,pl.x,pl.z,16),c=RM.roadNear(pl.x,pl.z,16),m=c>=0&&RM.fB[c]<1e5?RM.fB[c]*.92:Math.hypot(D[1]-pl.x,D[2]-pl.z),g=m<22||!t?[D[1],D[2]]:t;RM.nav=g;$('rmD').querySelector('b').textContent=D[0];$('rmD').querySelector('small').textContent=(m<1000?Math.round(m/5)*5+' m':'')+(TOUCH?'. Tap for another place':'. N: another place')}
  if(RM.nav)$('rmD').firstChild.style.transform=`rotate(${Math.atan2(RM.nav[0]-pl.x,-(RM.nav[1]-pl.z))+pl.yaw}rad)`;
  drawMap(dt);
  // words over people's heads
  const K=$('rmB');let n=0;const m=camF.vp;for(let i=RM.bub.length-1;i>=0;i--){const b=RM.bub[i];b.s-=dt;if(b.s<=0||b.q.st==='safe'||b.q.gone){RM.bub.splice(i,1);continue}const h=b.q.st==='down'?.7:b.q.T?1.95:(b.q.s?1.95*b.q.s:1.6),x=b.q.x,y=(b.q.y||0)+h,z=b.q.z,w=m[3]*x+m[7]*y+m[11]*z+m[15];if(w<.6||w>42)continue;const p=M4.pt(m,[x,y,z]),X=(p[0]/w*.5+.5)*innerWidth,Y=(.5-p[1]/w*.5)*innerHeight;if(X<40||X>innerWidth-40||Y<40||Y>innerHeight-30)continue;let e=K.children[n];if(!e){e=document.createElement('p');K.append(e)}if(e.t!==b.t){e.t=b.t;e.textContent=b.t}e.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,-100%) scale(${clamp(9/w,.72,1.05).toFixed(2)})`;n++}while(K.children.length>n)K.lastChild.remove();
  if(RM.tipQ.length){const dr=!!RM.car;if(dr)RM.tipQ=RM.tipQ.filter(t=>t[1]);RM.tipT-=dt;const i=dr?RM.tipQ.findIndex(t=>t[1]===1):-1,j=i>=0?i:RM.tipT<0&&msgT<=0?RM.tipQ.findIndex(t=>t[1]===2||!dr&&!t[1]):-1;if(j>=0){RM.note(RM.tipQ.splice(j,1)[0][0],4.6);RM.tipT=6.2}}};
// ---- where to go: the way there on the map, and what the trip was worth
RM.goal=(i,mine)=>{RM.dest=(i+DEST.length)%DEST.length;const D=DEST[RM.dest];if(Math.hypot(D[1]-pl.x,D[2]-pl.z)<20)return RM.goal(RM.dest+1,mine);RM.field(RM.fB,D[1],D[2]);const c=RM.roadNear(pl.x,pl.z,20);RM.trip={t:RM.t,len:c>=0&&RM.fB[c]<1e5?RM.fB[c]:0,by:{},bad:G.score,x:pl.x,z:pl.z};RM.route=null;RM.navT=0;au.pts=[];RM.pin={x:D[1],z:D[2],y:0};if(mine)RM.note('On the map: the way to '+D[0],2)};
const BY={foot:'On foot',metro:'By metro',bike:'By bike',car:'By car',auto:'By auto','e-rickshaw':'By e-rickshaw'};
RM.trips=dt=>{const T=RM.trip;if(!T||RM.busy)return;const m=KN.metro.ride?'metro':RM.car?RM.car.T.n:'foot',d=Math.hypot(pl.x-T.x,pl.z-T.z);if(d<4)T.by[m]=(T.by[m]||0)+d;T.x=pl.x;T.z=pl.z;if(T.next){if((T.next-=dt)<=0)RM.goal(RM.dest+1+Math.floor(Math.random()*3));return}
  const D=DEST[RM.dest];if(pl.y>-1&&Math.hypot(D[1]-pl.x,D[2]-pl.z)<10){const by=Object.entries(T.by).sort((a,b)=>b[1]-a[1])[0][0],s=Math.round(RM.t-T.t),clean=G.score===T.bad,pay=Math.max(20,Math.round(T.len*.4/10)*10)+(clean?30:0);RM.cash+=pay;store.set('cash',RM.cash);RS.win();say(D[0],`${BY[by]} in ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}. ₹${pay}${clean?', clean trip':''}${/Sweets/.test(D[0])?'. Garam jalebi lo!':''}`,3.6);T.next=5;RM.pin=null}};
RM.map=(x,X,Z,w,h,big)=>{if((RM.rtT=(RM.rtT||0)-1)<=0){RM.rtT=6;const r=[];if(RM.fB&&RM.pin){let c=RM.roadNear(pl.x,pl.z,18);const W2=RM.fw,F=RM.fB;for(let k=0;c>=0&&F[c]>0&&F[c]<1e5&&k<900;k++){if(k%3===0){const p=cellPos(c);r.push([p.x,p.z])}let b=c,bd=F[c];const i=c%W2;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const m=c+dx+dy*W2;if(m<0||m>=F.length||Math.abs(m%W2-i)>1)continue;const f=F[m]+(dx&&dy?-.4:0);if(f<bd){bd=f;b=m}}if(b===c)break;c=b}r.push([RM.pin.x,RM.pin.z])}RM.route=r}
  if(RM.route&&RM.route.length>1){x.save();x.lineJoin=x.lineCap='round';for(const[c,l]of[['#5b2a00',big?8:7],['#ffb52e',big?4.5:4]]){x.strokeStyle=c;x.lineWidth=l;x.beginPath();x.moveTo(X(pl.x),Z(pl.z));for(const p of RM.route)x.lineTo(X(p[0]),Z(p[1]));x.stroke()}x.restore()}
  const dot=(a,b,c,r)=>{x.fillStyle=c;x.strokeStyle='#1c120c';x.lineWidth=1.5;x.beginPath();x.arc(clamp(X(a),6,w-6),clamp(Z(b),6,h-6),r,0,7);x.fill();x.stroke()};
  for(const q of RM.veh)if(q!==RM.car)dot(q.x,q.z,'#7fd0ff',big?4.5:3.5);for(const S of KN.stands)for(const p of S.v)if(!p.took&&(p.n==='car'||p===S.v[1]))dot(p.x,p.z,'#7fd0ff',big?4.5:3.5);const bl=E.time%.6<.3;for(const q of RM.jeeps)dot(q.x,q.z,bl?'#ff3b30':'#2f6bff',5);for(const c of RM.cops)if(c.st==='chase')dot(c.x,c.z,bl?'#ff3b30':'#2f6bff',3.6);
  if(RM.pin)dot(RM.pin.x,RM.pin.z,'#ffb52e',big?8:7)};
// ---- sound: engine, horns, tyres, siren. All made here, like the rest of the game
const RS={n:null,
 make(){if(this.n||!A.c||!A.noise)return this.n;const c=A.c,N=this.n={},g=(v=0)=>{const q=c.createGain();q.gain.value=v;return q},f=(t,h,q=.7)=>{const b=c.createBiquadFilter();b.type=t;b.frequency.value=h;b.Q.value=q;return b};
  N.a=c.createOscillator();N.a.type='sawtooth';N.b=c.createOscillator();N.b.type='square';N.f=f('lowpass',420,1.2);N.e=g();const ga=g(.55),gb=g(.35);N.a.connect(ga);N.b.connect(gb);ga.connect(N.f);gb.connect(N.f);N.f.connect(N.e);N.e.connect(A.m);N.a.start();N.b.start();
  const s=c.createBufferSource();s.buffer=A.noise;s.loop=true;const sf=f('bandpass',1250,1.4);N.sk=g();s.connect(sf);sf.connect(N.sk);N.sk.connect(A.m);const wf=N.wf=f('lowpass',500);N.w=g();s.connect(wf);wf.connect(N.w);N.w.connect(A.m);s.start();
  N.s=c.createOscillator();N.s.type='sawtooth';const xf=f('bandpass',1300,.9);N.sg=g();N.s.connect(xf);xf.connect(N.sg);N.sg.connect(A.m);N.s.start();return N},
 start(q){this.make();if(!A.c)return;nz({type:'bandpass',f0:500,f1:900,d:.28,g:.16});tone({type:'sawtooth',f0:55,f1:95,d:.35,g:.12,at:.12})},
 tick(dt){const N=this.make();if(!N)return;const c=A.c.currentTime,q=RM.car,set=(p,v,k=.06)=>p.setTargetAtTime(v,c,k);if(q){const v=Math.abs(q.v),x=v/q.T.max*4.1,gear=Math.min(4,Math.floor(x)),u=gear?.45+.55*(x-gear):.3+.7*x,th=RM.gas||0,b=q.T.lean?58:q.T.n==='car'?46:62,h=b*(1+u*1.55);set(N.a.frequency,h);set(N.b.frequency,h*.5);set(N.f.frequency,260+u*620+th*420);set(N.e.gain,.035+.05*u+.055*th);set(N.sk.gain,q.skid?.10*clamp(v/9,.2,1):0,.03);set(N.w.gain,Math.min(.09,v*v*.0005))}else{set(N.e.gain,0,.1);set(N.sk.gain,0);set(N.w.gain,0)}
  let g=0;for(const j of RM.jeeps)if(!(j.idle>1)){const d=Math.hypot(j.x-pl.x,j.z-pl.z);g=Math.max(g,1/(1+d*d*.0022))}if(pl.y<-3)g*=.12;set(N.sg.gain,g*.055,.12);set(N.s.frequency,860+380*Math.sin(E.time*4.4),.03)},
 quiet(){const N=this.n;if(!N||!A.c)return;const c=A.c.currentTime;for(const k of['e','sk','w','sg'])N[k].gain.setTargetAtTime(0,c,.05)},
 horn(x,z,k=0,own){const[p,g0]=pan(x,z),g=(own?.16:.20*g0);const F=[[392,494],[620,740],[466,587]][k];for(const f of F)tone({type:'square',f0:f,d:own?.36:R1(.16,.4),g:g*.5,a:.01,pan:p})},
 crash(x,z,i,m){const[p,g]=pan(x,z),k=clamp(i/9,.15,1.2)*g;nz({f0:2600,f1:140,d:.22,g:.8*k,pan:p,rev:.3});tone({f0:110,f1:42,d:.2,g:.7*k,pan:p});if(m==='metal'||!m)tone({type:'triangle',f0:rnd(700,1500),f1:rnd(300,600),d:.3,g:.18*k,pan:p});if(i>5)nz({type:'highpass',f0:4200,d:.35,g:.2*k,pan:p,at:.05})},
 thud(x,z,k=1){const[p,g]=pan(x,z);nz({f0:600,f1:90,d:.14,g:.55*g*k,pan:p});tone({f0:95,f1:45,d:.13,g:.45*g*k,pan:p})},
 shout(x,z,k){const[p,g]=pan(x,z);for(const[f,a]of[[720,1],[1150,.5]])tone({type:'sawtooth',f0:f*.5*rnd(.9,1.1),f1:f*.36,d:.22,g:.05*g*a*k,a:.02,pan:p})},
 moo(x,z){const[p,g]=pan(x,z);tone({type:'sawtooth',f0:145,f1:112,d:.9,g:.14*g,a:.12,pan:p,rev:1});tone({type:'triangle',f0:290,f1:220,d:.8,g:.08*g,a:.15,pan:p})},
 whistle(x,z){const[p,g]=pan(x,z);for(let i=0;i<3;i++)tone({type:'triangle',f0:2350+i*40,f1:2500,d:.13,g:.09*g,at:i*.14,pan:p})},
 star(){tone({type:'square',f0:440,d:.12,g:.09});tone({type:'square',f0:587,d:.12,g:.09,at:.13});tone({type:'square',f0:440,d:.2,g:.09,at:.26})},free(){for(const[i,f]of[392,494,587].entries())tone({type:'triangle',f0:f,d:.3,g:.12,at:i*.1})},busted(){for(const[i,f]of[330,277,220,165].entries())tone({type:'sawtooth',f0:f,d:.42,g:.09,at:i*.2,rev:1})},win(){for(const[i,f]of[523,659,784,1047].entries())tone({type:'triangle',f0:f,d:.45,g:.13,at:i*.09,rev:1})}};
RM.quiet=()=>RS.quiet();
// ---- one step of Free Roam. Called by the main loop instead of the soldier's step
RM.sync0=()=>{for(const l of[RM.veh])for(const q of l)RM.drop(q);RM.veh=[]};
RM.step=dt=>{RM.t+=dt;RM.noteTick(dt);if(RM.busy)RM.busyTick(dt);const k=keys,lock=!!RM.busy||RM.tumble>0;if(RM.tumble>0)RM.tumble-=dt;const sx=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0)+stick[0],sy=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0)+stick[1];
  gun.trig=gun.adsOn=false;gun.ads=0;fireHeld=false;const q=RM.car;
  if(q){let gas=0,brk=0;if(!lock){const m=Math.hypot(stick[0],stick[1]);if(RM.go||RM.br){gas=RM.go;brk=RM.br}else if(m>.18){if(stick[1]<-.5)brk=-stick[1];else gas=Math.min(1,m*1.15)}if(k.KeyW||k.ArrowUp)gas=1;if(k.KeyS||k.ArrowDown)brk=1}
    RM.gas=gas;const s=opt.sens;const ax=look[0]*s,ay=look[1]*s*(opt.invert?-1:1);look[0]=look[1]=0;if(Math.abs(ax)+Math.abs(ay)>.0006)RM.free=1.3;pl.yaw-=ax;pl.pitch=clamp(pl.pitch-ay,-1.1,.6);
    RM.drive(q,dt,gas,brk,lock?0:clamp(-sx,-1,1),!lock&&!!k.Space);if(RM.car){RM.bumpAll(q,dt)}if(RM.car){RM.herd(dt);pl.x=q.x;pl.z=q.z;pl.y=0;pl.v=0;pl.vx=Math.sin(q.yaw)*q.v;pl.vz=Math.cos(q.yaw)*q.v;pl.camY=0;pl.ground=true;pl.crouch=0;pl.shake=Math.max(0,pl.shake-dt*1.9);pl.since+=dt;pl.hurt=Math.max(0,pl.hurt-dt*.9);
      // the camera swings back behind you when you leave it alone
      if((RM.free-=dt)<=0){const back=q.v<-1.2&&!RM.fp;pl.yaw+=angd(q.yaw+(back?0:Math.PI)-pl.yaw)*(1-Math.exp(-dt*(RM.fp?9:Math.abs(q.v)>.8?3.1:1.2)));pl.pitch=damp(pl.pitch,RM.fp?-.06:-.10,2.4,dt)}
      if(q.skid&&Math.random()<dt*26){const b=-q.T.hl*.7;part({x:q.x+Math.sin(q.yaw)*b,y:.12,z:q.z+Math.cos(q.yaw)*b,vx:rnd(-.4,.4),vy:rnd(.2,.6),vz:rnd(-.4,.4),dr:1.2,l:rnd(.6,1.1),s0:.14,s1:.8,r:.5,gc:.47,b:.42,a:.28})}}}
  else{const k0=keys,s0=stick;if(lock){keys={};stick=[0,0]}player(dt);if(lock){keys=k0;stick=s0}RM.foot(dt)}
  for(const v of RM.veh){if(v!==q&&(Math.abs(v.v)>.05||v.kx||v.kz)){RM.drive(v,dt,0,.25,0,false);v.x+=(v.kx||0)*dt;v.z+=(v.kz||0)*dt;v.kx=damp(v.kx||0,0,5,dt);v.kz=damp(v.kz||0,0,5,dt);if(Math.abs(v.kx)+Math.abs(v.kz)<.05)v.kx=v.kz=0}if(v!==q){v.st=damp(v.st,0,4,dt);v.lean=damp(v.lean,v.T.lean?(v.lie?1.35:.13):0,v.lie?7:5,dt);v.skid=false}RM.sync(v)}
  if(pl.y>-3)RM.traffic(dt);RM.people(dt);RM.police(dt);RM.trips(dt);if(pl.hp<100&&pl.since>4&&!RM.busy)pl.hp=Math.min(100,pl.hp+dt*9);RS.tick(dt);
  // head lamps at night
  if(E.night&&RM.car){const s=Math.sin(q.yaw),c=Math.cos(q.yaw);KS.dyn.push([q.x+s*5.5,1.1,q.z+c*5.5,12,17,15,11])}};
})();
