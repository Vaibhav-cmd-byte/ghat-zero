// ---------------------------------------------------------------- kashi: night & Ganga aarti, the chhajja rooftop route, the Purani Kashi galis maze, live events
// Night is a uniform in the engine (sky, stars, moon, dim ambient) plus up to six real lamp lights picked nearest the camera.
// Events: Ganga Aarti (night), Holi colour storm (day), Shobha Yatra procession, the train leaving and coming back.
const KS={hide:[],night:0,mt:0,aarti:null,aartiDone:false,holi:null,yatra:null,train:null,next:45,last:'',forceN:null,dyn:[],diyas:[],beat:0,step:0,snd:{}};
W.lamps=[];W.glows=[];
const MZ={x0:-38.5,z0:-142,nx:11,nz:7};MZ.w=6.6*MZ.nx+4.4;MZ.d=6.6*MZ.nz+4.4;
const inMaze=(x,z,m=0)=>x>MZ.x0-m&&x<MZ.x0+MZ.w+m&&z<MZ.z0+m&&z>MZ.z0-MZ.d-m;
const mzS=i=>Math.floor(i/2)*6.6+(i%2?4.4:0),mzW=i=>i%2?2.2:4.4;
const lamp=(x,y,z,R,c,gc,gs=.5)=>W.lamps.push({x,y,z,R,c,gc,gs});
const LAN=[[16,9,3.2],[1.9,1.05,.38],.42];   // lantern: light colour, glow colour, glow size

// mesh vertices are 16-bit (about +-54 m), so big pieces are built around their own centre
function solidAt(name,cx,cz,fn){solid(name,(B,q)=>fn((x0,y0,z0,x1,y1,z1,m)=>B(x0-cx,y0,z0-cz,x1-cx,y1,z1-cz,m,false),(p,m,uv,nn)=>q(p.map(v=>[v[0]-cx,v[1],v[2]-cz]),m,uv,nn)))}
// ---- the maze: a perfect maze on an 11 x 7 grid of rooms, then braided so it loops, two chowks, roofs at 6.6 m you can run and jump across
function buildMaze(R){const nx=MZ.nx,nz=MZ.nz,TX=2*nx+1,TZ=2*nz+1,open=new Uint8Array(TX*TZ),id=(i,j)=>i+j*TX,pk=a=>a[Math.floor(R()*a.length)],D4=[[1,0],[-1,0],[0,1],[0,-1]];
  for(let j=1;j<TZ;j+=2)for(let i=1;i<TX;i+=2)open[id(i,j)]=1;
  const seen=new Uint8Array(nx*nz),st=[[Math.floor(nx/2),Math.floor(nz/2)]];seen[st[0][0]+st[0][1]*nx]=1;
  while(st.length){const[a,b]=st[st.length-1],nb=D4.filter(([dx,dz])=>{const u=a+dx,v=b+dz;return u>=0&&v>=0&&u<nx&&v<nz&&!seen[u+v*nx]});if(!nb.length){st.pop();continue}const[dx,dz]=pk(nb);open[id(2*a+1+dx,2*b+1+dz)]=1;seen[a+dx+(b+dz)*nx]=1;st.push([a+dx,b+dz])}
  const deg=(a,b)=>D4.filter(([dx,dz])=>open[id(2*a+1+dx,2*b+1+dz)]).length;
  for(let b=0;b<nz;b++)for(let a=0;a<nx;a++)if(deg(a,b)===1&&R()<.7){const nb=D4.filter(([dx,dz])=>{const u=a+dx,v=b+dz;return u>=0&&v>=0&&u<nx&&v<nz&&!open[id(2*a+1+dx,2*b+1+dz)]});if(nb.length){const[dx,dz]=pk(nb);open[id(2*a+1+dx,2*b+1+dz)]=1}}
  for(let k=0;k<8;k++){const a=Math.floor(R()*(nx-1)),b=Math.floor(R()*(nz-1)),[dx,dz]=pk([[1,0],[0,1]]);open[id(2*a+1+dx,2*b+1+dz)]=1}
  const force=new Uint8Array(TX*TZ);
  MZ.ch=[[2,2],[7,3]].map(([a,b])=>{for(let u=0;u<3;u++)for(let v=0;v<3;v++)open[id(2*a+1+u,2*b+1+v)]=1;for(let u=0;u<3;u++)force[id(2*a+1+u,2*b)]=1;return{x:MZ.x0+mzS(2*a+1)+4.4,z:MZ.z0-mzS(2*b+1)-4.4,x0:MZ.x0+mzS(2*a+1),zn:MZ.z0-mzS(2*b+1)}});
  for(const a of[1,5,9])open[id(2*a+1,0)]=1;for(const a of[2,6,9])open[id(2*a+1,TZ-1)]=1;for(const b of[1,5])open[id(0,2*b+1)]=1;for(const b of[2,5])open[id(TX-1,2*b+1)]=1;
  for(let i=0;i<TX;i++){force[id(i,0)]=1;force[id(i,TZ-1)]=1}
  MZ.open=open;MZ.TX=TX;MZ.TZ=TZ;
  const X=i=>MZ.x0+mzS(i),Zt=j=>MZ.z0-mzS(j),wall=(i,j)=>i>=0&&j>=0&&i<TX&&j<TZ&&!open[id(i,j)];
  const tileAt=(x,z)=>{if(!inMaze(x,z))return-1;let i=0,j=0;while(i<TX-1&&X(i+1)<=x)i++;while(j<TZ-1&&Zt(j+1)>=z)j++;return id(i,j)};MZ.tileAt=tileAt;
  // greedy rectangles of wall tiles, at most three tiles each way, so the skyline reads as separate houses
  const used=new Uint8Array(TX*TZ),rects=[],hgt=new Float64Array(TX*TZ);
  for(let j=0;j<TZ;j++)for(let i=0;i<TX;i++){if(!wall(i,j)||used[id(i,j)])continue;let i1=i;while(i1+1<TX&&i1-i<2&&wall(i1+1,j)&&!used[id(i1+1,j)])i1++;let j1=j;
    while(j1+1<TZ&&j1-j<2){let ok=true;for(let u=i;u<=i1;u++)if(!wall(u,j1+1)||used[id(u,j1+1)])ok=false;if(!ok)break;j1++}
    let f=0;for(let u=i;u<=i1;u++)for(let v=j;v<=j1;v++){used[id(u,v)]=1;f|=force[id(u,v)]}
    const r=R(),h=f?6.6:r<.8?6.6:r<.94?9.8:3.4;for(let u=i;u<=i1;u++)for(let v=j;v<=j1;v++)hgt[id(u,v)]=h;rects.push({xa:X(i),xb:X(i1)+mzW(i1),zb:Zt(j),za:Zt(j1)-mzW(j1),h,i,i1,j,j1})}
  MZ.hgt=hgt;
  const PL=['M_PlasterBlue','M_PlasterTeal','M_PlasterYellow','M_PlasterCream','M_PlasterOchre','M_PlasterRed','M_PlasterPeeling','M_PlasterWorn','M_PlasterWhite','M_PlasterBlueVivid','M_BrickPlaster','M_ClayPlaster','M_PlasterMossy','M_PlasterPainted'];
  const col=[],cb=(x0,y0,z0,x1,y1,z1,mat,big)=>col.push([(x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,y0,y1,mat,big]);
  const openAt=(x,z)=>{const t=tileAt(x,z);return t<0||!!open[t]};
  // 1. the houses themselves, with a low roof curb, and the lane floor
  const MC=[MZ.x0+MZ.w/2,MZ.z0-MZ.d/2];
  solidAt('Maze',MC[0],MC[1],(B,q)=>{q([[MZ.x0-2,.025,MZ.z0+2],[MZ.x0+MZ.w+2,.025,MZ.z0+2],[MZ.x0+MZ.w+2,.025,MZ.z0-MZ.d-2],[MZ.x0-2,.025,MZ.z0-MZ.d-2]],'M_SandstoneOld');
    for(const r of rects){const m=pk(PL);r.m=m;B(r.xa,0,r.za,r.xb,r.h,r.zb,{s:m,t:r.h>7?'W_RoofDark':'M_Concrete'},false);cb(r.xa,0,r.za,r.xb,r.h,r.zb,'plaster',1);
      if(r.h<7)for(const[a,b,c,d]of[[r.xa,r.za,r.xb,r.za+.16],[r.xa,r.zb-.16,r.xb,r.zb],[r.xa,r.za,r.xa+.16,r.zb],[r.xb-.16,r.za,r.xb,r.zb]]){B(a,r.h,b,c,r.h+.26,d,m,false);cb(a,r.h,b,c,r.h+.26,d,'plaster')}
      else{B(r.xa,r.h,r.za,r.xb,r.h+.9,r.za+.18,m,false);B(r.xa,r.h,r.zb-.18,r.xb,r.h+.9,r.zb,m,false);B(r.xa,r.h,r.za,r.xa+.18,r.h+.9,r.zb,m,false);B(r.xb-.18,r.h,r.za,r.xb,r.h+.9,r.zb,m,false)}}});
  // 2. what makes it Banaras: windows, shutters, doors, little shop boards, chhajja ledges, lanterns, laundry
  let nq=0;solidAt('MazeDeco',MC[0],MC[1],(B,q)=>{const Q=(p,m,uv)=>{nq++;q(p,m,uv)};
    const dec=(ax,c,sg,u0,u1,y0,y1,m,uv)=>{const cc=c+sg*.025;if(ax==='z')Q(sg>0?[[u0,y0,cc],[u1,y0,cc],[u1,y1,cc],[u0,y1,cc]]:[[u1,y0,cc],[u0,y0,cc],[u0,y1,cc],[u1,y1,cc]],m,uv);else Q(sg>0?[[cc,y0,u1],[cc,y0,u0],[cc,y1,u0],[cc,y1,u1]]:[[cc,y0,u0],[cc,y0,u1],[cc,y1,u1],[cc,y1,u0]],m,uv)};
    const UV=[[0,0],[1,0],[1,1],[0,1]];
    for(const r of rects){const faces=[['z',r.zb,1,r.xa,r.xb],['z',r.za,-1,r.xa,r.xb],['x',r.xb,1,r.za,r.zb],['x',r.xa,-1,r.za,r.zb]];
      for(const[ax,c,sg,a,b]of faces){const L=b-a;if(L<1.4)continue;const mid=(a+b)/2,px=ax==='z'?mid:c+sg*1.1,pz=ax==='z'?c+sg*1.1:mid;if(!openAt(px,pz))continue;
        const n=Math.max(1,Math.floor((L-.5)/2.2)),sp=L/n;
        for(let k=0;k<n;k++){const u=a+sp*(k+.5);
          if(k===Math.floor(n/2)&&R()<.55){dec(ax,c,sg,u-.55,u+.55,0,2.15,'M_WoodShutter');if(R()<.4)dec(ax,c,sg,u-.85,u+.85,2.35,2.85,'M_Signboard',UV)}
          else if(R()<.35)dec(ax,c,sg,u-.42,u+.42,1.05,2.05,R()<.5?'M_WindowDark':'M_WoodShutter');
          for(const y of r.h>7?[3.95,7.05]:r.h>5?[3.95]:[])if(R()<.85)dec(ax,c,sg,u-.42,u+.42,y,y+1.05,R()<.7?'M_WindowDark':'M_WoodShutter')}
        if(r.h>5&&R()<.45){const o=sg*.42;ax==='z'?B(a+.2,3.28,Math.min(c,c+o),b-.2,3.4,Math.max(c,c+o),'M_Concrete',false):B(Math.min(c,c+o),3.28,a+.2,Math.max(c,c+o),3.4,b-.2,'M_Concrete',false)}
        if(R()<.3){const x=ax==='z'?mid:c+sg*.28,z=ax==='z'?c+sg*.28:mid;lamp(x,3.05,z,9,LAN[0],LAN[1],LAN[2]);ax==='z'?B(x-.09,2.9,Math.min(c,c+sg*.2),x+.09,3.2,Math.max(c,c+sg*.2),'M_Steel',false):B(Math.min(c,c+sg*.2),2.9,z-.09,Math.max(c,c+sg*.2),3.2,z+.09,'M_Steel',false)}}}
    // laundry across lanes that run between two walls
    for(let j=1;j<TZ-1;j++)for(let i=1;i<TX-1;i++){if(!open[id(i,j)]||R()>.16)continue;const cx=X(i)+mzW(i)/2,cz=Zt(j)-mzW(j)/2,y=3.75;
      if(wall(i,j-1)&&wall(i,j+1)){const z0=Zt(j)-mzW(j),z1=Zt(j);Q([[cx-.012,y,z1],[cx+.012,y,z1],[cx+.012,y,z0],[cx-.012,y,z0]],'M_Rubber');for(let k=0;k<3;k++){const z=z0+.3+k*.62;Q([[cx,y-.75,z+.5],[cx,y-.75,z],[cx,y,z],[cx,y,z+.5]],'M_Cloth');Q([[cx,y-.75,z],[cx,y-.75,z+.5],[cx,y,z+.5],[cx,y,z]],'M_Cloth')}}
      else if(wall(i-1,j)&&wall(i+1,j)){const x0=X(i),x1=X(i)+mzW(i);Q([[x0,y,cz+.012],[x1,y,cz+.012],[x1,y,cz-.012],[x0,y,cz-.012]],'M_Rubber');for(let k=0;k<3;k++){const x=x0+.3+k*.62;Q([[x,y-.75,cz],[x+.5,y-.75,cz],[x+.5,y,cz],[x,y,cz]],'M_Cloth');Q([[x+.5,y-.75,cz],[x,y-.75,cz],[x,y,cz],[x+.5,y,cz]],'M_Cloth')}}}});
  // 3. roof bridges across lanes, water tanks on roofs, and four stairs up
  solidAt('MazeRoof',MC[0],MC[1],(B,q)=>{const plank=(x0,z0,x1,z1)=>{B(x0,6.44,z0,x1,6.6,z1,'M_WoodPlanks',false);cb(x0,6.44,z0,x1,6.6,z1,'wood')};
    for(let j=1;j<TZ-1;j+=2)for(let i=1;i<TX-1;i+=2){if(R()>.3)continue;const cx=X(i)+1.1,cz=Zt(j)-1.1;
      if(wall(i-1,j)&&wall(i+1,j)&&hgt[id(i-1,j)]===6.6&&hgt[id(i+1,j)]===6.6)plank(X(i)-.25,cz-.5,X(i)+2.45,cz+.5);
      else if(wall(i,j-1)&&wall(i,j+1)&&hgt[id(i,j-1)]===6.6&&hgt[id(i,j+1)]===6.6)plank(cx-.5,Zt(j)-2.45,cx+.5,Zt(j)+.25)}
    MZ.roofs=[];for(const r of rects)if(r.h===6.6&&(r.xb-r.xa)*(r.zb-r.za)>14){MZ.roofs.push([(r.xa+r.xb)/2,(r.za+r.zb)/2]);if(R()<.3)KS.hide.push([(r.xa+r.xb)/2,6.66,(r.za+r.zb)/2]);if(R()<.22){const x=r.xa+1.2+R()*(r.xb-r.xa-2.4),z=r.za+1.2+R()*(r.zb-r.za-2.4);B(x-.55,6.6,z-.55,x+.55,7.85,z+.55,'W_RoofDark',false);cb(x-.55,6.6,z-.55,x+.55,7.85,z+.55,'plaster')}}
    const stair=(x0,z0,dir,w)=>{for(let k=0;k<20;k++){const a=x0+dir*k*.345,b=a+dir*.345,y=(k+1)*.33,lo=k<2?0:y-.18;B(Math.min(a,b),lo,z0,Math.max(a,b),y,z0+w,'M_SandstoneOld',false);cb(Math.min(a,b),lo,z0,Math.max(a,b),y,z0+w,'stone');if(k%5===4)B(Math.min(a,b)+.1,0,z0+.1,Math.min(a,b)+.22,lo,z0+.22,'M_WoodPlanks',false)}const e=x0+dir*20*.345,ea=Math.min(e,e+dir*.12),eb=Math.max(e,e+dir*.12);B(ea,6.6,z0,eb,7.6,z0+w,'M_WoodPlanks',false);cb(ea,6.6,z0,eb,7.6,z0+w,'wood')};
    stair(MZ.x0+27,MZ.z0+.02,1,1);stair(MZ.x0+49,MZ.z0-MZ.d-1.02,1,1);for(const c of MZ.ch)stair(c.x0+.6,c.zn-1.02,1,1)});
  put('Maze',MC[0],MC[1],0,{y:0,lod:400});put('MazeDeco',MC[0],MC[1],0,{y:0,lod:400,cast:false});put('MazeRoof',MC[0],MC[1],0,{y:0,lod:400});
  for(const[x,z,hx,hz,y0,y1,mat,big]of col)box(x,z,hx,hz,y0,y1,0,mat,big?{big:1}:{});
  // the chowks: a small temple in one, a peepal tree and a platform in the other
  const[c0,c1]=MZ.ch;put('Temple_Small',c0.x,c0.z-.6,0);put('Tree_A',c1.x+1.6,c1.z-1,0,{s:1.2,lod:24});put('Chowki_Platform',c1.x-1.6,c1.z-1.2,.1);BP('Matka_Stack',c1.x-2.6,c1.z+1.8,0);
  for(const c of MZ.ch)for(const[a,b]of[[-3.8,-3.8],[3.8,-3.8],[-3.8,3.2],[3.8,3.2]])lamp(c.x+a,3.2,c.z+b,9,LAN[0],LAN[1],LAN[2]);
  if(nq>15500)console.warn('maze decals near the mesh limit',nq)}

// ---- the chhajja route: a plank walk along the bazaar facades at roof height, joining every walk-in Ghar roof, with three stairs up from the street
function buildChhajja(){const z0=-85.75,z1=-84.02,y=9.79,xa=-98.1,xb=104.4,rise=y/30,run=.345,ST=[-76,-9.6,56.3],col=[],cb=(x0,y0,a,x1,y1,b,m)=>col.push([(x0+x1)/2,(a+b)/2,(x1-x0)/2,(b-a)/2,y0,y1,m]);
  const P=[],B=(...a)=>P.push(['B',a]),q=(...a)=>P.push(['q',a]);{for(let x=xa;x<xb;x+=10)B(x,y-.16,z0,Math.min(xb,x+10),y,z1,{s:'M_WoodPlanks',t:'M_WoodPlanks'},false);cb(xa,y-.16,z0,xb,y,z1,'wood');
    for(let x=xa+.3;x<xb;x+=5.5)B(x-.07,0,z1-.22,x+.07,y-.16,z1-.08,'M_WoodPlanks',false);
    const gaps=ST.map(s=>[s+30*run-1.45,s+30*run+.25]);let a=xa;const seg=(u,v)=>{if(v-u<.2)return;for(let w=u;w<v;w+=10){const e=Math.min(v,w+10);B(w,y+.95,z1-.08,e,y+1.05,z1,'M_WoodPlanks',false);B(w,y+.45,z1-.07,e,y+.53,z1-.01,'M_WoodPlanks',false)}for(let x=u;x<v;x+=1.1)B(x,y,z1-.07,x+.05,y+.95,z1-.02,'M_WoodPlanks',false);cb(u,y,z1-.1,v,y+1.05,z1,'wood')};
    for(const[g0,g1]of gaps){seg(a,g0);a=g1}seg(a,xb);B(xa,y,z0,xa+.08,y+1.05,z1,'M_WoodPlanks',false);cb(xa,y,z0,xa+.08,y+1.05,z1,'wood');B(xb-.08,y,z0,xb,y+1.05,z1,'M_WoodPlanks',false);cb(xb-.08,y,z0,xb,y+1.05,z1,'wood');
    for(const s of ST)for(let k=0;k<30;k++){const u=s+k*run,v=u+run,t=(k+1)*rise,lo=k<2?0:t-.17;B(u,lo,z1,v,t,z1+1,'M_WoodPlanks',false);cb(u,lo,z1,v,t,z1+1,'wood');if(k%6===5){B(u+.1,0,z1+.86,u+.2,lo,z1+.96,'M_WoodPlanks',false);B(u+.1,t,z1+.92,u+.16,t+.95,z1+.98,'M_WoodPlanks',false)}}for(const s of ST){const e=s+30*run;B(e,y,z1,e+.08,y+1.05,z1+1,'M_WoodPlanks',false);cb(e,y,z1,e+.1,y+1.05,z1+1,'wood')}}
  const N=4,span=(xb-xa)/N;for(let k=0;k<N;k++){const a=xa+k*span,c=a+span/2,last=k===N-1;solidAt('Chhajja'+k,c,-85,(Bo,qo)=>{for(const[t,g]of P){const mx=t==='B'?(g[0]+g[3])/2:g[0].reduce((s,v)=>s+v[0],0)/g[0].length;if(mx<a||(mx>=a+span&&!last))continue;t==='B'?Bo(...g):qo(...g)}});put('Chhajja'+k,c,-85,0,{y:0,lod:400})}for(const[x,z,hx,hz,y0,y1,m]of col)box(x,z,hx,hz,y0,y1,0,m);
  // string lights along the rail, a lamp every so often, loot up there
  const CL=[[2.2,1.1,.25],[2.2,.35,.25],[.5,1.8,.5],[.6,.9,2.4],[2.1,1.7,.4]];let k=0;for(let x=xa+.6;x<xb;x+=2.4)W.glows.push({x,y:y+1.22,z:z1-.04,c:CL[k++%5],s:.13});
  for(let x=xa+8;x<xb;x+=21)lamp(x,y+1.7,z1-.3,10,[13,8,3.4],[1.8,1.15,.5],.45);
  for(const x of[-70,-38,-6,14,40,62,96])KS.hide.push([x,y+.06,(z0+z1)/2])}

// ---- night lamps around the old town, the ghat and the aarti stands; diyas on the river
function buildKashi(R){buildChhajja();
  for(let a=-121;a<=121;a+=22)lamp(a,8.6,-82.1,16,[46,30,14],[2.3,1.55,.75],.6);
  for(let x=-140;x<=140;x+=20)for(const s of[-1,1])lamp(x+s*6,4.45,-41.5,13,[30,19,9],[2.4,1.6,.8],.55);
  for(const it of E.inst)if(/^(Chai_Stall|Veg_Cart)$/.test(it.name)&&it.z<-40)lamp(it.x,2.35,it.z,7,[9,5.2,1.8],[1.9,1.1,.35],.3);
  for(const it of E.inst)if(/^(Temple_Small|Chhatri_Stone)$/.test(it.name))lamp(it.x,2.2,it.z+1.6,9,[12,6,1.8],[2.2,1.1,.3],.35);
  for(let z=-154;z>=-250;z-=18)for(const x of[76.5,91.5])lamp(x,5.4,z,14,[34,24,13],[2.2,1.6,.9],.5);
  // aarti platform: five chowkis for the priests at the water's edge, lamp pillars behind them
  solid('Deep_Stambh',(B)=>{B(-.32,0,-.32,.32,.18,.32,'M_Steel',false);B(-.06,.18,-.06,.06,2.1,.06,'M_Steel',false);for(const[y,r]of[[.9,.42],[1.45,.32],[1.95,.22]])B(-r,y,-r,r,y+.06,r,'M_Steel',false)});E.col.Deep_Stambh=[[0,0,.3,.3,0,.6,'metal']];
  KS.stands=[-8,-4,0,4,8].map(x=>{put('Chowki_Platform',x,-9.4,0,{y:-6.95});return{x,z:-9.4,y:-6.95+.5}});
  KS.pillars=[-10,-6,-2,2,6,10].map(x=>{put('Deep_Stambh',x,-12.6,0,{y:-6.95});for(const[y,r]of[[.98,.36],[1.53,.26],[2.03,.17]])for(let a=0;a<6;a++)W.glows.push({x:x+Math.cos(a)*r,y:-6.95+y,z:-12.6+Math.sin(a)*r,c:[2.4,1.2,.35],s:.07,f:1});lamp(x,-5.2,-12.6,8,[10,5,1.4],[2.2,1.1,.35],.32);return x});
  for(let i=0;i<80;i++)KS.diyas.push({x:R()*150-75,z:R()*26-2,p:R()*6.3,v:.15+R()*.25});
  KS.trainCars=E.inst.filter(i=>/^Train_EMU/.test(i.name)&&i.x<0);for(const t of KS.trainCars){t.x0=t.x;t.dyn=true}
  KS.cart=place('Veg_Cart',0,-50,0,0,{dyn:true});KS.cart.hide=true;KS.cart.lc=KS.cart.m.min.map((v,i)=>(v+KS.cart.m.max[i])/2)}

// ---- night on/off for a match
function setNight(n){E.night=n?1:0;E.sun=n?norm([.42,.62,.66]):norm([-.52,.33,.79]);E.sunC=n?[.34,.42,.62]:[2.75,1.86,1.10];E.shadowDirty=true;document.body.classList.toggle('night',!!n)}
function pickNight(){const t=opt.tod||'mix';return t==='night'?1:t==='day'?0:Math.random()<.5?1:0}
function kashiReset(){endAarti(true);endHoli();endYatra();trainSet(0);KS.train=null;KS.mt=0;KS.aartiDone=false;KS.next=rnd(38,50);KS.last='';const n=KS.forceN!=null?KS.forceN:pickNight();KS.forceN=null;setNight(G.bench?0:n)}
{const cm=clearMatch;clearMatch=function(){cm();kashiReset()}}

// ---- sound: bells, conch, drone, dhol, horn
function kOsc(o){if(!A.c)return null;const c=A.c,t=c.currentTime+(o.at||0),g=c.createGain(),f=c.createBiquadFilter(),p=c.createStereoPanner();f.type='lowpass';f.frequency.value=o.lp||1400;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.g,t+(o.a||.3));if(o.d){g.gain.setValueAtTime(o.g,t+o.d-(o.r||.6));g.gain.linearRampToValueAtTime(0,t+o.d)}p.pan.value=o.pan||0;f.connect(g);g.connect(p);p.connect(A.m);if(o.rev){const rg=c.createGain();rg.gain.value=o.rev;p.connect(rg);rg.connect(A.rev)}
  const os=o.fs.map(fr=>{const s=c.createOscillator();s.type=o.type||'sawtooth';s.frequency.value=fr;if(o.vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=o.vib;lg.gain.value=fr*.012;l.connect(lg);lg.connect(s.frequency);l.start(t);if(o.d)l.stop(t+o.d+.1)}s.connect(f);s.start(t);if(o.d)s.stop(t+o.d+.1);return s});return{g,os,stop(){try{const n=c.currentTime;g.gain.cancelScheduledValues(n);g.gain.setValueAtTime(g.gain.value,n);g.gain.linearRampToValueAtTime(0,n+1.2);os.forEach(s=>s.stop(n+1.3))}catch(e){}}}}
const ksnd={bell(x,z,f=1){const[p,g]=pan(x,z);const k=.09*g*f;for(const[r,a,d]of[[1,1,2.4],[2.76,.4,1.3],[5.4,.2,.6]])tone({f0:f*1180*r*rnd(.98,1.02),d,g:k*a,pan:p,rev:1})},
  big(x,z){const[p,g]=pan(x,z);for(const[r,a,d]of[[1,1,3.5],[2.4,.5,2],[3.9,.25,1.2]])tone({f0:392*r,d,g:.12*g*a,pan:p,rev:1})},
  conch(x,z){const[p,g]=pan(x,z);kOsc({fs:[233,233*1.004,466],g:.11*Math.max(.35,g),a:.9,d:3.2,r:1,lp:1500,vib:5.2,pan:p,rev:.6})},
  dhol(x,z,hi){const[p,g]=pan(x,z);if(hi)tone({type:'triangle',f0:330,f1:210,d:.12,g:.3*g,pan:p});else{tone({f0:118,f1:52,d:.3,g:.6*g,pan:p});nz({f0:700,f1:120,d:.09,g:.22*g,pan:p})}},
  manjira(x,z){const[p,g]=pan(x,z);tone({type:'triangle',f0:rnd(4100,4500),d:.35,g:.045*g,pan:p,rev:.5});tone({type:'triangle',f0:rnd(5600,6000),d:.2,g:.03*g,pan:p})},
  horn(x,z){const[p,g]=pan(x,z);kOsc({fs:[311,392],g:.16*Math.max(.25,g),a:.08,d:1.9,r:.25,lp:2200,pan:p,rev:.5});kOsc({fs:[311,392],g:.14*Math.max(.25,g),a:.08,d:1.1,r:.2,lp:2200,pan:p,rev:.5,at:2.2})},
  clack(x,z){const[p,g]=pan(x,z);if(g<.08)return;nz({type:'bandpass',f0:2400,q:2,d:.05,g:.35*g,pan:p});nz({type:'bandpass',f0:1800,q:2,d:.05,g:.3*g,pan:p,at:.11});nz({f0:300,d:.2,g:.25*g,pan:p})},
  cheer(x,z){const[p,g]=pan(x,z);nz({type:'bandpass',f0:1100,q:.6,d:1.8,a:.25,g:.3*Math.max(.3,g),pan:p,rev:.6});for(let i=0;i<5;i++)tone({type:'triangle',f0:rnd(500,900),f1:rnd(900,1400),d:.2,g:.04,at:rnd(0,1),pan:p})}};

// ---- Ganga Aarti
function startAarti(){if(KS.aarti||!E.night||isDuel())return;KS.aarti={t:0,dur:64,pr:[]};KS.aartiDone=true;ksnd.conch(0,-12);ksnd.big(0,-12);
  if(A.c){const[p,g]=pan(0,-12);KS.snd.drone=kOsc({fs:[110,110.7,165,220.3],g:.05,a:4,lp:520,pan:p,vib:.3})}
  if(crowdOn())for(const s of KS.stands){const c=mkCiv({x:s.x,y:s.y,z:s.z});Object.assign(c,{st:'priest',pr:1,keep:1,yaw:0,tm:99});if(meshes.f_kurta){c.mesh=meshes.f_kurta;c.fem=false;c.s=1}c.pal.set([.86,.42,.08],3);c.pal.set([.9,.86,.78],6);c.pal.set(c.pal.slice(0,3),9);crowd.push(c);KS.aarti.pr.push(c)}
  say('Ganga Aarti',isHunt()&&!isNet()?'Bank Aura now for double. The ghat heals you.':'The ghat heals you while the lamps burn.',3.2)}
function endAarti(silent){const a=KS.aarti;if(!a)return;KS.aarti=null;if(KS.snd.drone){KS.snd.drone.stop();KS.snd.drone=null}for(const c of a.pr)if(crowd.includes(c)){c.keep=0;c.pr=0;if(c.st==='priest')calmNext(c)}if(!silent&&G.state==='play')line('The aarti is over')}
{const cn=calmNext;calmNext=function(c){if(KS.aarti&&!c.keep&&Math.hypot(c.x,c.z+20)<75&&Math.random()<.65){const x=rnd(-30,30),z=Math.abs(x)<10?rnd(-14,-20):rnd(-14,-30),cc=openCell(x,z,3);if(cc>=0){const p=cellPos(cc);c.st='toAarti';c.spd=rnd(1,1.4);goTo(c,p.x,p.z,false);return}}cn(c)}}
{const bk=bank;bank=function(n,why){if(KS.aarti&&isHunt()&&!isNet()&&n>0){n*=2;why='Aarti blessing ×2'}return bk(n,why)}}

// ---- Holi: a colour storm you can hide inside; nobody sees in or out
function startHoli(x,z){const g=ground(x,z);KS.holi={x,z,y:g,R:9,t:0,life:26};ksnd.cheer(x,z);for(let i=0;i<4;i++)ksnd.dhol(x,z,i%2);say('Holi hai!','A colour storm in the street. Nobody can see through it.',3)}
function endHoli(){KS.holi=null;const e=$('holi');if(e)e.style.opacity=0}
const HC=[[1,.18,.55],[.25,.95,.3],[1,.85,.15],[.2,.5,1],[1,.45,.1],[.75,.25,1]];
function segCirc(ax,az,bx,bz,cx,cz,r){const dx=bx-ax,dz=bz-az,L=dx*dx+dz*dz||1,t=clamp(((cx-ax)*dx+(cz-az)*dz)/L,0,1),px=ax+dx*t-cx,pz=az+dz*t-cz;return px*px+pz*pz<r*r}
{const cl=clearLine;clearLine=function(ax,ay,az,bx,by,bz){const h=KS.holi;if(h&&h.t>1.5&&h.t<h.life-2.5&&Math.min(ay,by)<h.y+5.5&&segCirc(ax,az,bx,bz,h.x,h.z,h.R*.78))return false;return cl(ax,ay,az,bx,by,bz)}}

// ---- Shobha Yatra: a procession with a band and a decorated cart walks down the nearest road
const ROADS=[{a:[-135,-74.6],b:[135,-74.6]},{a:[-140,-135.2],b:[140,-135.2]},{a:[84.3,-148],b:[84.3,-280]}];
function startYatra(){if(!crowdOn())return false;let best=null;for(const r of ROADS){const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,s=clamp((pl.x-r.a[0])*ux+(pl.z-r.a[1])*uz,0,L),d=Math.hypot(r.a[0]+ux*s-pl.x,r.a[1]+uz*s-pl.z);if(d<48&&(!best||d<best.d))best={r,L,ux,uz,s,d}}
  if(!best)return false;let{L,ux,uz,s}=best,dir=Math.random()<.5?1:-1;if(s-dir*42<4||s-dir*42>L-4)dir=-dir;const s0=clamp(s-dir*42,4,L-4),a=best.r.a;
  const Y=KS.yatra={a,ux:ux*dir,uz:uz*dir,px:-uz*dir,pz:ux*dir,s:0,base:[a[0]+ux*s0,a[1]+uz*s0],len:dir>0?L-s0-4:s0-4,mem:[],t:0,off:0};Y.len=Math.min(Y.len,96);
  for(let i=0;i<12;i++){const[tx,tz]=yatraSlot(Y,i),c=mkCiv({x:tx,y:ground(tx,tz),z:tz});Object.assign(c,{st:'march',keep:1,yi:i,yaw:Math.atan2(Y.ux,Y.uz),torch:E.night&&[0,2,9,11].includes(i),drum:i===1||i===4});if(i<6){c.pal.set([.92,.82,.25],3)}crowd.push(c);Y.mem.push(c)}
  const C=KS.cart;C.hide=false;say('Shobha Yatra',isRoam()?'A procession is coming down the road. Go slow.':'A procession is coming down the road. Do not shoot the crowd.',3);return true}
function yatraSlot(Y,i){const row=Math.floor(i/3),col=i%3-1,s=Y.s-row*1.35-(row>=2?2.6:0),x=Y.base[0]+Y.ux*s+Y.px*(col*1.15+Y.off),z=Y.base[1]+Y.uz*s+Y.pz*(col*1.15+Y.off);return[x,z]}
function kashiMarch(c,dt){const Y=KS.yatra;if(!Y){c.keep=0;c.st='idle';c.tm=rnd(1,3);return}const[tx,tz]=yatraSlot(Y,c.yi),d=Math.hypot(tx-c.x,tz-c.z);steer(c,tx,tz,d>1.6?2:d<.2?0:1.2,dt)}
function endYatra(){const Y=KS.yatra;KS.yatra=null;if(KS.cart)KS.cart.hide=true;if(!Y)return;for(const c of Y.mem)if(crowd.includes(c)){c.keep=0;if(c.st==='march'){c.st='idle';c.tm=rnd(.5,2)}}}

// ---- the train: the parked EMU leaves west, the rails stand open, then it comes back
function boxKeys(b){const ex=Math.abs(b.hx*b.c)+Math.abs(b.hz*b.s)+.6,ez=Math.abs(b.hx*b.s)+Math.abs(b.hz*b.c)+.6,K=[];for(let i=Math.floor((b.x-ex)/4);i<=Math.floor((b.x+ex)/4);i++)for(let j=Math.floor((b.z-ez)/4);j<=Math.floor((b.z+ez)/4);j++)K.push(i*1000+j);return K}
function boxMove(b,dx){for(const k of boxKeys(b)){const l=near.get(k);if(l){const i=l.indexOf(b);if(i>=0)l.splice(i,1)}}b.x+=dx;for(const k of boxKeys(b)){let l=near.get(k);if(!l)near.set(k,l=[]);l.push(b)}}
function trainSet(off){for(const t of KS.trainCars||[]){const dx=t.x0+off-t.x;if(!dx)continue;t.x+=dx;t.M[12]+=dx;t.c[0]+=dx;if(t.b)boxMove(t.b,dx)}KS.toff=off}
function startTrain(){KS.train={t:0,ph:'go',hit:0};ksnd.horn(-38,-59);say('The train is leaving','The rail cover is going. It will be back.',3)}
function trainTick(dt){const T=KS.train;if(!T)return;T.t+=dt;let off=KS.toff||0;
  if(T.ph==='go'){const u=T.t/22;off=-320*u*u;if(u>=1){T.ph='gone';T.t=0;off=-320}}
  else if(T.ph==='gone'){off=-320;if(T.t>38){T.ph='back';T.t=0;ksnd.horn(-200,-59);line('Train coming back: clear the tracks')}}
  else{const u=Math.min(1,T.t/24),e=1-(1-u)*(1-u);off=-320*(1-e);if(u>=1){off=0;KS.train=null}}
  const v=(off-(KS.toff||0))/Math.max(dt,1e-3);trainSet(off);const sp=Math.abs(v);
  if(sp>1.5){KS.clk=(KS.clk||0)-dt*sp/22;if(KS.clk<0){KS.clk=1;const c=KS.trainCars[0];if(c)ksnd.clack(clamp(pl.x,c.x-35,c.x+12),-59)}}
  if(sp>2.5&&!gone()&&pl.down<=0)for(const t of KS.trainCars){const b=t.b;if(!b)continue;const[lx,lz]=local(b,pl.x,pl.z);if(Math.abs(lx)<b.hx+.45&&Math.abs(lz)<b.hz+.45&&pl.y<b.y1&&E.time-T.hit>1.5){T.hit=E.time;hurtP(55,b.x,b.z,'the train');pl.shake=1;break}}}

// ---- the event clock
function evtPick(){const opts=[];const nearRail=Math.abs(pl.z+59)<70&&Math.abs(pl.x)<120;if(!E.night)opts.push('holi');if(crowdOn()&&!isNet())opts.push('yatra');if(nearRail&&!KS.train&&(KS.toff||0)===0)opts.push('train');const o=opts.filter(e=>e!==KS.last);return o.length?o[Math.floor(rnd(o.length))]:opts[0]}
function holiSpot(){const fw=camF?[camF.fwd[0],camF.fwd[2]]:[0,-1],L=Math.hypot(...fw)||1;for(let i=0;i<20;i++){const r=rnd(10,26),a=rnd(-.8,.8),c=Math.cos(a),s=Math.sin(a),dx=(fw[0]*c-fw[1]*s)/L,dz=(fw[0]*s+fw[1]*c)/L,x=pl.x+dx*r,z=pl.z+dz*r;if(openNear(x,z)&&z<-42&&!(zone.on&&Math.hypot(x-zone.x,z-zone.z)>zone.radius-8))return[x,z]}return[pl.x+rnd(-6,6),pl.z+rnd(-6,6)]}
function kashiEvent(m,local){if(m.e==='holi')startHoli(num(m.x,-150,150),num(m.z,-300,0));else if(m.e==='train')startTrain();else if(m.e==='yatra')return startYatra();if(local&&isNet()&&(m.e==='holi'||m.e==='train'))netAll({k:'evt',e:m.e,x:m.x,z:m.z});return true}
function kashiTick(dt){if(G.state!=='play'||G.bench){KS.dyn=[];return}if(typeof hunt!=='undefined'&&hunt.gd){if(E.night)setNight(0);return}KS.mt+=dt;KS.dyn=[];
  if(E.night&&!KS.aarti&&!KS.aartiDone&&KS.mt>(isHunt()?62:75))startAarti();
  // aarti: priests swing big flames, bells, the ghat heals
  const a=KS.aarti;if(a){a.t+=dt;if(a.t>a.dur)endAarti();else{const pts=a.pr.filter(c=>c.st==='priest'&&c.J).map(c=>c.J[7]);if(!pts.length)for(const s of KS.stands)pts.push([s.x+Math.sin(E.time*2.2+s.x)*.4,s.y+1.9+Math.cos(E.time*2.2+s.x)*.4,s.z+.2]);
      for(const p of pts){for(let i=0;i<dt*(E.lite?16:42);i++)part({x:p[0]+rnd(-.12,.12),y:p[1]+.12,z:p[2]+rnd(-.12,.12),vx:rnd(-.25,.25),vy:rnd(.7,1.4),vz:rnd(-.25,.25),dr:.8,l:rnd(.3,.55),s0:.15,s1:.03,r:7,gc:3,b:.8,a:.95,k:2});KS.dyn.push([p[0],p[1]+.3,p[2],12,22,10,3])}
      if(Math.random()<dt*2.6)ksnd.bell(rnd(-9,9),-10,rnd(.85,1.25));if(Math.random()<dt*.45)ksnd.big(0,-11);KS.beat-=dt;if(KS.beat<0){KS.beat=.62;ksnd.dhol(0,-13,KS.step++%4===2)}
      if(KS.snd.drone){const[,g]=pan(0,-12);KS.snd.drone.g.gain.setTargetAtTime(.06*g+.004,A.c.currentTime,.3)}
      if(!gone()&&pl.z>-42&&Math.abs(pl.x)<45&&pl.hp<100&&pl.down<=0){pl.hp=Math.min(100,pl.hp+dt*6);hudK=''}}}
  // holi cloud
  const h=KS.holi;if(h){h.t+=dt;if(h.t>h.life)endHoli();else{const k=h.t<2?h.t/2:h.t>h.life-3?(h.life-h.t)/3:1;for(let i=0;i<dt*(E.lite?22:46)*k;i++){const a2=rnd(6.283),r=Math.sqrt(Math.random())*h.R,c=HC[Math.floor(rnd(HC.length))];part({x:h.x+Math.cos(a2)*r,y:h.y+rnd(.2,2.6),z:h.z+Math.sin(a2)*r,vx:rnd(-.5,.5),vy:rnd(.05,.4),vz:rnd(-.5,.5),dr:.35,l:rnd(2.6,4),s0:rnd(.9,1.5),s1:rnd(2.2,3.4),r:c[0],gc:c[1],b:c[2],a:.6,k:0})}
      const d=Math.hypot(pl.x-h.x,pl.z-h.z),e=$('holi');if(e)e.style.opacity=(clamp((h.R*.95-d)/4,0,1)*.6*k).toFixed(3)}}
  // procession: walk, drum, throw marigold
  const Y=KS.yatra;if(Y){Y.t+=dt;const live=Y.mem.filter(c=>c.st==='march'&&crowd.includes(c));if(live.length<5||Y.s>Y.len||Y.t>110)endYatra();else{Y.s+=dt*1.15;
      const fx=Y.base[0]+Y.ux*(Y.s+1.5),fz=Y.base[1]+Y.uz*(Y.s+1.5);let want=0;for(const o of[0,1.2,-1.2,2.4,-2.4,3.4,-3.4]){let ok=true;for(const c of[-1.2,0,1.2])if(!openNear(fx+Y.px*(o+c),fz+Y.pz*(o+c)))ok=false;if(ok){want=o;break}}Y.off=damp(Y.off,want,1.2,dt);
      const cs=Y.s-2*1.35-1.3,cx=Y.base[0]+Y.ux*cs+Y.px*Y.off,cz=Y.base[1]+Y.uz*cs+Y.pz*Y.off,C=KS.cart,cy=ground(cx,cz);C.x=cx;C.z=cz;C.M=M4.mul(M4.tr(cx,cy,cz),M4.ry(Math.atan2(Y.px,Y.pz)));C.c=M4.pt(C.M,C.lc);
      if(E.night)for(let i=0;i<5;i++){const t=(i-2)*.5;KS.dyn.length<12&&i===2&&KS.dyn.push([cx,cy+2.2,cz,10,10,5,1.6])}
      for(const c of live){if(c.torch&&c.J){const p=c.J[7];for(let i=0;i<dt*26;i++)part({x:p[0]+rnd(-.08,.08),y:p[1]+.3,z:p[2]+rnd(-.08,.08),vy:rnd(.6,1.2),dr:.8,l:rnd(.25,.45),s0:.12,s1:.03,r:7,gc:3,b:.8,a:.9,k:2});KS.dyn.push([p[0],p[1]+.4,p[2],9,10,5,1.4])}}
      if(Math.random()<dt*1.5){const c=live[Math.floor(rnd(live.length))];for(let i=0;i<8;i++)part({x:c.x,y:c.y+1.9,z:c.z,vx:rnd(-1.2,1.2),vy:rnd(2,3.5),vz:rnd(-1.2,1.2),g:1,dr:1.2,l:rnd(1.2,2),s0:.04,s1:.035,r:1.1,gc:.45,b:.05,a:1,k:3})}
      KS.beat-=dt;if(KS.beat<0){KS.beat=.26;const p=[1,0,1,1,0,1,0,2][KS.step++%8],lx=Y.base[0]+Y.ux*Y.s,lz=Y.base[1]+Y.uz*Y.s;if(p)ksnd.dhol(lx,lz,p===2);if(KS.step%4===0)ksnd.manjira(lx,lz)}}}
  trainTick(dt);
  // the clock: leaders decide online, everyone offline
  if(!isDuel()&&(!isNet()||isLeader())){KS.next-=dt;if(KS.next<=0&&!KS.holi&&!KS.yatra&&!KS.train&&!(KS.aarti)){KS.next=rnd(55,80);const e=evtPick();if(e){const[x,z]=e==='holi'?holiSpot():[0,0];if(kashiEvent({e,x:Math.round(x),z:Math.round(z)},true)===false)KS.next=12;KS.last=e}}
    if(E.night&&!KS.aartiDone&&KS.mt>50)KS.next=Math.max(KS.next,(isHunt()?62:75)-KS.mt+70)}}

// ---- lights and glows the renderer picks up every frame
function kashiLights(L,C){const cp=camF?camF.pos:[pl.x,pl.y,pl.z],cand=[];W.fires.forEach((f,i)=>{const k=1+.22*Math.sin(E.time*13+i*2)+.14*Math.sin(E.time*31+i);cand.push([f[0],f[1]+.45,f[2],9,4.6*k,1.9*k,.5*k])});
  if(E.night){for(const l of W.lamps)cand.push([l.x,l.y,l.z,l.R,l.c[0],l.c[1],l.c[2]]);for(const l of KS.dyn){const k=1+.18*Math.sin(E.time*15+l[0]);cand.push([l[0],l[1],l[2],l[3],l[4]*k,l[5]*k,l[6]*k])}}
  for(const c of cand)c.d=Math.hypot(c[0]-cp[0],c[1]-cp[1],c[2]-cp[2]);cand.sort((a,b)=>a.d-b.d);const n=E.lite?2:E.night?6:2,cut=cand[n]?cand[n].d:1e9;
  for(let i=0;i<n&&i<cand.length;i++){const c=cand[i],f=clamp((cut-c.d)/6,0,1);if(f<=0)continue;L.set([c[0],c[1],c[2],c[3]],8+i*4);C.set([c[4]*f,c[5]*f,c[6]*f],6+i*3)}}
function kashiGlow(add,dt){if(!E.night||!camF)return;const c=camF.pos,f=camF.fwd;let n=0;const g=(x,y,z,s,r,gg,b)=>{const dx=x-c[0],dy=y-c[1],dz=z-c[2],d=Math.sqrt(dx*dx+dy*dy+dz*dz);if(d>150||(dx*f[0]+dy*f[1]+dz*f[2])<-2)return;add(x,y,z,s*(1+d*.015),r,gg,b,1,0,0,0,4+(n++%97)/100)};
  for(const l of W.lamps)g(l.x,l.y,l.z,l.gs,l.gc[0],l.gc[1],l.gc[2]);for(const w of W.glows){const k=w.f?1+.25*Math.sin(E.time*14+w.x*7):1;g(w.x,w.y,w.z,w.s,w.c[0]*k,w.c[1]*k,w.c[2]*k)}
  for(const d of KS.diyas){d.x+=d.v*(dt||.016);if(d.x>80)d.x=-80;const k=1+.3*Math.sin(E.time*9+d.p);g(d.x,-12.18+Math.sin(E.time*1.3+d.p)*.03,d.z,.11,2.4*k,1.2*k,.35*k)}
  if(KS.aarti)for(let i=0;i<40;i++){const a=i*2.4+E.time*.05,x=Math.sin(a*3.1)*14+((E.time*.3+i*3.7)%30)-15,z=2+(i%10)*1.3;g(x,-12.18,z,.12,2.4,1.2,.35)}}
function kashiMap(x,X,Z,w,h,big){const lab=(px,pz,t,col)=>{const a=clamp(X(px),9,w-9),b=clamp(Z(pz),9,h-9);x.fillStyle=col;x.beginPath();x.arc(a,b,6+Math.sin(E.time*4)*1.2,0,7);x.fill();x.lineWidth=2;x.strokeStyle='#2a1710';x.stroke();x.font=`600 ${big?15:12}px Mukta,sans-serif`;x.textAlign='center';const ty=b>h-26?b-12:b+19;x.lineWidth=3.5;x.strokeText(t,a,ty);x.fillStyle='#fff';x.fillText(t,a,ty);x.textAlign='start'};
  if(KS.aarti)lab(0,-12,'AARTI','#ff9a2e');if(KS.holi)lab(KS.holi.x,KS.holi.z,'HOLI','#ff4fa3');if(KS.yatra)lab(KS.yatra.base[0]+KS.yatra.ux*KS.yatra.s,KS.yatra.base[1]+KS.yatra.uz*KS.yatra.s,'YATRA','#f5c542');if(KS.train)lab(KS.trainCars[0]?.x??0,-59,'TRAIN','#8fd3ff')}

// ---- a death camera that never ends up inside a wall
function dieCam(pos,yaw){const d=pl.die||0;if(d<=0)return pos;const k=sstep(0,1,d),o=[pl.x,pl.y+1.05,pl.z],t=[pos[0]+Math.sin(yaw)*1.9*k,pl.y+1.05+1.25*k,pos[2]+Math.cos(yaw)*1.9*k],v=[t[0]-o[0],t[1]-o[1],t[2]-o[2]],L=Math.hypot(...v)||1,dir=v.map(a=>a/L),h=rayWorld(o,dir,L+.4),m=h?Math.max(0,Math.min(L,h.t-.35)):L;return[o[0]+dir[0]*m,o[1]+dir[1]*m,o[2]+dir[2]*m]}
