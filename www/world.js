// ---------------------------------------------------------------- world: Varanasi ghat map, colliders, infected body, hands
'use strict';
// Units: metres. y = 0 is the promenade, the Ganga is at y = -12. +z is the river, -z is the road and shops.
const W={boxes:[],cyl:[],fires:[],spawns:[],drops:[],GX:160,GZ:304};
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const LIM={x:150,z0:-292,z1:-5.2};
function ground(x,z){if(z>=0)return-14.7;if(z<=-40)return 0;const i=clamp(Math.floor(-z*4),0,159);if(Math.abs(x)<10)return KIT.plat[i][clamp(Math.floor((x+10)*4),0,79)]/100;return KIT.prof[i]}
function box(x,z,hx,hz,y0,y1,yaw=0,mat='stone',o={}){const b={x,z,hx,hz,y0,y1,c:Math.cos(yaw),s:Math.sin(yaw),mat,...o};W.boxes.push(b);return b}
// put a kit piece down together with its collider(s): [dx,dz,hx,hz,y0,y1,mat]
const COL={Bldg:null,Train_EMU_Car:[[0,0,10.7,1.6,-.2,4.2,'metal']],Train_EMU_Cab:[[0,0,11,1.6,-.2,4.2,'metal']],
  Shed_Tin_01:[[0,-.4,1.3,.33,0,.9,'wood'],[0,-2.4,1.5,.1,0,2.5,'metal'],[0,-1.2,1.75,1.55,2.55,2.95,'metal']],Shed_Tin_02:[[0,-.4,1.6,.33,0,.9,'wood'],[0,-2.6,1.8,.1,0,2.5,'metal'],[0,-1.3,2.05,1.65,2.55,2.95,'metal']],Shed_Tin_03:[[0,-.4,1.9,.33,0,.9,'wood'],[0,-2.8,2.1,.1,0,2.5,'metal'],[0,-1.4,2.35,1.75,2.55,2.95,'metal']],
  Chhatri_Umbrella:[[0,0,.08,.08,0,2.5,'wood']],Chowki_Platform:[[0,0,.95,.65,0,.45,'wood']],Chhatri_Stone:[[0,0,2.1,2.1,0,.62,'stone'],[-1.1,-1.1,.2,.2,.6,3,'stone'],[1.1,-1.1,.2,.2,.6,3,'stone'],[-1.1,1.1,.2,.2,.6,3,'stone'],[1.1,1.1,.2,.2,.6,3,'stone'],[0,0,1.5,1.5,3,5,'stone']],
  Electric_Pole:[[0,0,.17,.17,0,9,'metal']],Wall_Boundary_10m:[[0,0,5,.2,0,2.4,'stone']],Flag_Pole_Saffron:[[0,0,.15,.15,0,6,'wood']],Temple_Small:[[0,0,1.45,1.45,0,6.5,'stone']],
  Sack_Pile_01:[[0,0,.9,.72,0,.95,'cloth']],Sack_Pile_02:[[0,0,1.4,.85,0,1.5,'cloth']],Sack_Pile_03:[[0,0,1.25,.85,0,1.5,'cloth']],Drum_Blue:[[0,0,.28,.28,0,.95,'metal']],Veg_Cart:[[-.1,0,1.0,.48,0,1.0,'wood']],Chai_Stall:[[.1,-.4,1.15,.85,0,1.1,'metal'],[.1,-.4,1.3,1,2.2,2.6,'metal']],
  Wooden_Bench:[[0,0,.75,.18,0,.46,'wood']],Matka_Stack:[[0,0,.8,.42,0,.85,'stone']],Auto:[[0,0,1.3,.68,.2,1.05,'metal'],[-.35,0,.95,.68,1,1.82,'metal']],Wall_Corrugated_6m:[[0,0,3,.12,0,2.5,'metal']],GhatSteps_SideWall:null};
function put(n,x,z,yaw=0,o={}){const y=o.y??ground(x,z);const it=place(n,x,y,z,yaw,o);const c=Math.cos(yaw),s=Math.sin(yaw);if(/^(Bldg|Shanty|Tenement|Trial_House|Shack|ArtDeco|Tower)/.test(n)){const m=it.m,k=o.s||1,hx=((m.max[0]-m.min[0])/2-.25)*k,hz=-m.min[2]/2*k,H=/Shanty_1|Trial|Shack/.test(n)?2.7:/2F|Village/.test(n)?6:m.max[1]*k-2;const cz=-hz;box(x+cz*s,z+cz*c,hx,hz,y,y+H,yaw,/Shack/.test(n)?'metal':'plaster',{big:1})}
  if(E.col[n])for(const[X,Z,hx,hz,y0,y1,mat]of E.col[n])box(x+X*c+Z*s,z-X*s+Z*c,hx,hz,y+y0,y+y1,yaw,mat);
  for(const[dx,dz,hx,hz,y0,y1,mat]of COL[n]||[])if(!o.ghost)it.b=box(x+dx*c+dz*s,z-dx*s+dz*c,hx,hz,y+y0,y+y1,yaw,mat,{it});return it}
// a prop that breaks when shot: remember its own collision boxes
function brkPut(n,x,z,yaw=0,o={}){const nb=W.boxes.length,it=put(n,x,z,yaw,{...o,dyn:true});it.bx=W.boxes.slice(nb);for(const b of it.bx)b.brk=it;it.hp=it.hp0=BRK_HP[n];(W.brk||(W.brk=[])).push(it);return it}
const BP=(n,x,z,yaw,o)=>typeof BRK_HP!=='undefined'&&BRK_HP[n]?brkPut(n,x,z,yaw,o):put(n,x,z,yaw,o);
// small builder for pieces the kit lacks (same vertex format)
function buildMesh(name,fn){name=String(name);const V=[],I=[],mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9],mi=n=>KIT.mats.findIndex(m=>m[0]===n);
  fn((p,mat,uv,nn)=>{const a=p[0],b=p[1],c=p[2],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=nn||norm([u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]),k=V.length/16,ax=Math.abs(n[1])>.7?[0,2]:Math.abs(n[0])>.7?[2,1]:[0,1];
    p.forEach((q,i)=>{const d=new DataView(new ArrayBuffer(16));q.forEach((x,j)=>{d.setInt16(j*2,clamp(Math.round(x*600),-32767,32767),true);mn[j]=Math.min(mn[j],x);mx[j]=Math.max(mx[j],x);d.setInt8(8+j,Math.round(n[j]*127))});d.setUint8(6,mi(mat));const t=uv?uv[i]:[q[ax[0]]/2,q[ax[1]]/2];d.setInt16(12,clamp(t[0]*1200,-32767,32767),true);d.setInt16(14,clamp(t[1]*1200,-32767,32767),true);V.push(...new Uint8Array(d.buffer))});I.push(k,k+1,k+2,k,k+2,k+3)});
  E.mesh[name]={vao:kitVAO(buf(gl.ARRAY_BUFFER,new Uint8Array(V)),buf(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I)),0),off:0,n:I.length,lo:I.length,min:mn,max:mx}}


E.col={};
// box-built pieces: B adds six faces and, unless told not to, a collider
function solid(name,fn){const C=[];buildMesh(name,q=>{const B=(x0,y0,z0,x1,y1,z1,m,c=true,cm)=>{const T=typeof m==='string'?{s:m,t:m}:m,f=(p,k)=>q(p,k);f([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],T.s);f([[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],T.s);f([[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],T.s);f([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],T.s);f([[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],T.t);if(y0>.05)f([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],T.t);
    if(c)C.push([(x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,y0,y1,cm||(/Wood|Siding|Floor|Hay|Bark/.test(T.s)?'wood':/Cont|Truck|Steel|Metal/.test(T.s)?'metal':'plaster')])};fn(B,q,C)});E.col[name]=C}
// a wall with holes in it. ax 'x' runs along x at z=c, 'z' runs along z at x=c. holes: [from,to,y0,y1]
function wallH(B,ax,c,t,a,b,y0,y1,holes,m,inner){const P=(u0,v0,u1,v1)=>{if(u1-u0<.02||v1-v0<.02)return;ax==='x'?B(u0,v0,c-t/2,u1,v1,c+t/2,m):B(c-t/2,v0,u0,c+t/2,v1,u1,m)};let u=a;for(const h of holes.slice().sort((p,q)=>p[0]-q[0])){P(u,y0,h[0],y1);P(h[0],y0,h[1],h[2]);P(h[0],h[3],h[1],y1);u=h[1];
    const f=.07,F=(u0,v0,u1,v1)=>ax==='x'?B(u0,v0,c-t/2-.04,u1,v1,c+t/2+.04,'W_Trim',false):B(c-t/2-.04,v0,u0,c+t/2+.04,v1,u1,'W_Trim',false);F(h[0]-f,h[2],h[0],h[3]+f);F(h[1],h[2],h[1]+f,h[3]+f);F(h[0]-f,h[3],h[1]+f,h[3]+f);if(h[2]>.4)F(h[0]-f*1.6,h[2]-f,h[1]+f*1.6,h[2])}P(u,y0,b,y1)}
// two-storey western house you can walk into, with stairs to the roof
function house(name,o){const{w,d,fl,m,sign,porch}=o,H=3.05,hw=w/2,hd=d/2,t=.2;solid(name,(B,q)=>{B(-hw,-.2,-hd,hw,.1,hd,'W_Floor');for(let f=0;f<fl;f++){const y=f*(H+.18)+.1,door=[-1.05,1.05,y,y+2.35],wn=(a,b)=>[a,b,y+.95,y+2.15];const fr=[],bk=[],n=Math.max(1,Math.floor((hw-1.9)/2.3));for(let i=0;i<n;i++){const c=2.4+i*2.3;if(c+.6<hw-.3){fr.push(wn(c-.55,c+.55),wn(-c-.55,-c+.55));if(f===0)bk.push(wn(c-.55,c+.55))}}
      wallH(B,'x',hd-t/2,t,-hw,hw,y,y+H,f?[...fr,wn(-.55,.55)]:[...fr,door],m);wallH(B,'x',-hd+t/2,t,-hw,hw,y,y+H,f===0?[[hw-2.7,hw-.7,y,y+2.3]]:[],m);const sd=d>7?[wn(-.2,.9),wn(1.7,2.7)]:[wn(.2,1.3)];wallH(B,'z',-hw+t/2,t,-hd+t,hd-t,y,y+H,sd,m);wallH(B,'z',hw-t/2,t,-hd+t,hd-t,y,y+H,sd,m);
      // floor above with a stair hole along the back wall: flight goes right on even floors, left on odd
      const y1=y+H,s=f%2?-1:1,x0=-s*(hw-.5),L=10*.33,za=-hd+.25,zb=za+1.25,hx0=Math.min(x0,x0+s*L),hx1=Math.max(x0,x0+s*L),off=f===0?1.5:.25,Z0=za+(f===0?1.3:0),Z1=Z0+1.25;const S={s:'W_Inner',t:f===fl-1?'W_RoofDark':'W_Floor'};
      if(fl>1){B(-hw,y1,Z1,hw,y1+.18,hd,S);B(-hw,y1,-hd,hw,y1+.18,Z0,S);B(-hw,y1,Z0,hx0,y1+.18,Z1,S);B(hx1,y1,Z0,hw,y1+.18,Z1,S);for(let i=0;i<10;i++){const a=x0+s*i*.33,b=a+s*.33;B(Math.min(a,b),y,Z0+.06,Math.max(a,b),y+(i+1)*(H+.18)/10,Z1-.06,'W_Floor')}}else B(-hw,y1,-hd,hw,y1+.18,hd,S);
      if(f>0){B(hw-1.75,y,hd-2.35,hw-.55,y+1.05,hd-1.3,'M_WoodPlanks');B(-hw+.45,y,-.2,-hw+2.25,y+.62,.75,'M_WoodShutter')}
      B(-hw-.05,y1-.02,-hd-.05,hw+.05,y1+.2,-hd+.02,'W_Trim',false);B(-hw-.05,y1-.02,hd-.02,hw+.05,y1+.2,hd+.05,'W_Trim',false)}
    const top=fl*(H+.18)+.1;if(fl>1)B(-hw+.55,top,-.5,-hw+1.85,top+1.25,.8,m);for(const[a,b,c,e]of[[-hw,-hd,hw,-hd+.18],[-hw,-hd,-hw+.18,hd],[hw-.18,-hd,hw,hd]])B(a,top,b,c,top+.95,e,m);const ph=sign?1.7:1.05;if(o.gap){B(-hw,top,hd-.2,-.75,top+ph,hd,m);B(.75,top,hd-.2,hw,top+ph,hd,m);B(-hw-.1,top+ph,hd-.28,-.75,top+ph+.16,hd+.1,'W_Trim',false);B(.75,top+ph,hd-.28,hw+.1,top+ph+.16,hd+.1,'W_Trim',false)}else{B(-hw,top,hd-.2,hw,top+ph,hd,m);B(-hw-.1,top+ph,hd-.28,hw+.1,top+ph+.16,hd+.1,'W_Trim',false)}
    if(sign)q([[-hw*.72,top+.25,hd+.03],[hw*.72,top+.25,hd+.03],[hw*.72,top+1.55,hd+.03],[-hw*.72,top+1.55,hd+.03]],'M_Signboard',[[0,0],[1,0],[1,1],[0,1]]);
    if(porch){B(-hw,-.1,hd,hw,.08,hd+1.9,'W_Floor');for(let x=-hw+.15;x<=hw;x+=(w-.3)/3)B(x-.07,.08,hd+1.7,x+.07,2.75,hd+1.84,'W_Trim');B(-hw-.1,2.75,hd,hw+.1,2.88,hd+2,'W_RoofDark')}
    // furniture: something to hide behind
    B(hw-2.2,.1,.3,hw-.9,.85,1.1,'M_WoodPlanks');B(-hw+.4,.1,hd-1.5,-hw+1.1,1.9,hd-.5,'M_WoodShutter')})}
function buildPieces(){
  for(const[c,mt]of['M_PlasterBlue','M_PlasterTeal','M_PlasterYellow','M_PlasterCream'].entries())[6.8,8.2,9.6].forEach((w,j)=>house(`Ghar_${c}_${j}`,{w,d:8.4,fl:3,m:mt,sign:0,gap:1}));house('House_White',{w:9.4,d:8.4,fl:2,m:'W_SidingWhite',porch:1});house('House_Red',{w:9.4,d:8.4,fl:2,m:'W_SidingRed',porch:1});house('House_Blue',{w:10.4,d:8.8,fl:2,m:'W_SidingBlue',porch:1});house('Shop_Brick',{w:11,d:9,fl:2,m:'W_Brick',sign:1});house('Shop_Cream',{w:9.6,d:8.6,fl:2,m:'W_SidingCream',sign:1,porch:1});house('Shop_Green',{w:8.6,d:8,fl:1,m:'W_SidingGreen',sign:1,porch:1});house('Haveli',{w:11,d:9.4,fl:2,m:'M_PlasterOchre'});house('Haveli_Pink',{w:10,d:9,fl:2,m:'M_PlasterRed',sign:1});
  solid('Warehouse',(B,q)=>{const w=12,d=8,h=6.2;B(-w,-.2,-d,w,.05,d,'M_Concrete');wallH(B,'x',d-.1,.2,-w,w,0,h,[[-3,3,0,4.2]],'W_ContGreen');wallH(B,'x',-d+.1,.2,-w,w,0,h,[[-8,-4,0,4]],'W_ContGreen');for(const s of[-1,1])wallH(B,'z',s*(w-.1),.2,-d+.2,d-.2,0,h,[[-1.2,1.2,0,2.6],[-5.5,-3.5,3.2,4.6],[3.5,5.5,3.2,4.6]],'W_ContGreen');B(-w-.3,h,-d-.3,w+.3,h+.2,d+.3,'M_CorrugatedGalv');for(const x of[-6,0,6]){B(x-.12,0,-d+.2,x+.12,h,-d+.5,'M_Steel',false);B(x-.12,0,d-.5,x+.12,h,d-.2,'M_Steel',false);B(x-.1,h-.5,-d,x+.1,h,d,'M_Steel',false)}
    for(const[x,z,n]of[[8,4,2],[9.4,4.2,1],[8.4,-4.6,1],[-9,4.8,2],[-1,-5.6,1],[3.4,-1,1]])for(let i=0;i<n;i++)B(x-.65,i*1.2+.05,z-.65,x+.65,i*1.2+1.22,z+.65,'M_WoodPlanks')});
  for(const c of['Red','Blue','Green'])solid('Cont_'+c,B=>{B(-3.05,.12,-1.2,3.05,2.6,1.2,'W_Cont'+c);for(const x of[-3.07,3.0])for(const z of[-1.23,1.13])B(x,0,z,x+.1,2.66,z+.1,'M_Steel',false);B(-3.1,2.55,-1.24,3.1,2.66,1.24,'M_Steel',false);B(3.05,.2,-.03,3.1,2.5,.03,'M_Steel',false);B(3.05,1,-.6,3.13,1.1,.6,'M_Steel',false)});
  solid('Gas',(B,q)=>{B(-6,-.1,-3.4,6,.14,3.4,'M_Concrete');B(-6.6,4.4,-3.8,6.6,5.1,3.8,{s:'W_SidingRed',t:'W_RoofDark'});for(const x of[-4.4,4.4])B(x-.2,.1,-.2,x+.2,4.4,.2,'W_Trim');for(const x of[-1.8,1.8]){B(x-.4,.14,-.3,x+.4,1.9,.3,'W_SidingRed',true,'metal');B(x-.3,1.2,.3,x+.3,1.65,.33,'M_WindowDark',false)}for(const z of[3.83,-3.83])q(z>0?[[-3,4.45,z],[3,4.45,z],[3,5.05,z],[-3,5.05,z]]:[[3,4.45,z],[-3,4.45,z],[-3,5.05,z],[3,5.05,z]],'M_Signboard',[[0,0],[1,0],[1,1],[0,1]])});
  solid('WaterTower',(B,q)=>{for(const x of[-1.6,1.6])for(const z of[-1.6,1.6])B(x-.14,0,z-.14,x+.14,8,z+.14,'M_WoodPlanks');B(-2.3,8,-2.3,2.3,8.2,2.3,'M_WoodPlanks');const n=14,R=2;for(let i=0;i<n;i++){const a=i/n*6.283,b=(i+1)/n*6.283,p=(a,r,y)=>[Math.cos(a)*r,y,-Math.sin(a)*r];q([p(a,R,8.2),p(b,R,8.2),p(b,R,11.4),p(a,R,11.4)],'M_WoodPlanks');q([p(a,R+.2,11.3),p(b,R+.2,11.3),p(b,.05,12.8),p(a,.05,12.8)],'M_MetalRust')}});
  solid('Truck',(B,q,C)=>{const m='W_Truck';B(-2.4,.5,-.95,2.3,.95,.95,m,false);B(.95,.95,-.9,2.25,1.2,.9,m,false);const X=(x0,x1,x2,x3,y0,y1,w0,w1,k)=>{q([[x0,y0,w0],[x3,y0,w0],[x2,y1,w1],[x1,y1,w1]],k);q([[x3,y0,-w0],[x0,y0,-w0],[x1,y1,-w1],[x2,y1,-w1]],k);q([[x3,y0,w0],[x3,y0,-w0],[x2,y1,-w1],[x2,y1,w1]],k);q([[x0,y0,-w0],[x0,y0,w0],[x1,y1,w1],[x1,y1,-w1]],k)};X(-.45,-.3,.45,.95,.95,1.72,.9,.76,'M_WindowDark');B(-.32,1.7,-.78,.47,1.78,.78,m,false);for(const s of[-1,1]){B(-2.4,.95,s*.9-.05,-.45,1.3,s*.9+.05,m,false);B(2.28,.62,s*.62-.16,2.34,.86,s*.62+.16,'A_Lamp',false)}B(-2.42,.95,-.9,-2.32,1.3,.9,m,false);B(-2.55,.4,-.9,-2.4,.62,.9,'M_Steel',false);B(2.3,.38,-.95,2.48,.62,.95,'M_Steel',false);B(2.3,.68,-.4,2.33,.9,.4,'W_RoofDark',false);
    for(const x of[-1.5,1.5])for(const s of[-1,1])for(let i=0;i<12;i++){const a=i/12*6.283,b=(i+1)/12*6.283,p=(a,r,z)=>[x+Math.cos(a)*r,.4+Math.sin(a)*r,z],z1=s*.98,z0=s*.76;s>0?q([p(a,.4,z0),p(a,.4,z1),p(b,.4,z1),p(b,.4,z0)],'A_Tyre'):q([p(a,.4,z1),p(a,.4,z0),p(b,.4,z0),p(b,.4,z1)],'A_Tyre');s>0?q([p(a,0,z1),p(a,.4,z1),p(b,.4,z1),p(b,0,z1)],i%2?'A_Tyre':'M_Steel'):q([p(b,0,z1),p(b,.4,z1),p(a,.4,z1),p(a,0,z1)],i%2?'A_Tyre':'M_Steel')}C.push([0,0,2.4,.95,.2,1.2,'metal'],[.1,0,.6,.85,1.1,1.78,'metal'])});
  solid('CrateW',B=>{B(-.6,0,-.6,.6,1.2,.6,'M_WoodPlanks');for(const a of[-.62,.52])for(const b of[-.62,.52])B(a,0,b,a+.1,1.22,b+.1,'M_WoodShutter',false)});solid('Hay',B=>{B(-1.1,0,-.55,1.1,.95,.55,'W_Hay')});solid('Fence',B=>{for(const x of[-2.4,0,2.4])B(x-.07,0,-.07,x+.07,1.25,.07,'W_Trim',false);for(const y of[.4,.85])B(-2.5,y,-.03,2.5,y+.14,.03,'W_Trim',false);E.col.Fence=0},0);
  const R=rng(77),rr=(a,b)=>a+R()*(b-a);
  const tree=(name,h,rad,blobs,mat)=>{buildMesh(name,(q)=>{const n=7;let p0=[0,0],r0=.24;for(let i=0;i<5;i++){const y0=i*h/5,y1=(i+1)*h/5,p1=[p0[0]+rr(-.16,.16),p0[1]+rr(-.16,.16)],r1=r0*.8;for(let k=0;k<n;k++){const a=k/n*6.283,b=(k+1)/n*6.283;q([[p0[0]+Math.cos(a)*r0,y0,p0[1]-Math.sin(a)*r0],[p0[0]+Math.cos(b)*r0,y0,p0[1]-Math.sin(b)*r0],[p1[0]+Math.cos(b)*r1,y1,p1[1]-Math.sin(b)*r1],[p1[0]+Math.cos(a)*r1,y1,p1[1]-Math.sin(a)*r1]],'W_Bark')}p0=p1;r0=r1}
      const L=[];for(const[bx,by,bz,br]of blobs)for(let i=0;i<Math.floor(br*br*84);i++){const v=norm([rr(-1,1),rr(-.75,1),rr(-1,1)]),k=br*(.72+.33*R()),c=[bx+v[0]*k,by+v[1]*k*.78,bz+v[2]*k];L.push([c,v])}
      for(const[c,v]of L){const u=norm([rr(-1,1),rr(-.5,.5),rr(-1,1)]),w=norm([v[1]*u[2]-v[2]*u[1]+rr(-.4,.4),v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]+rr(-.4,.4)]),s=rr(.17,.31);q([[c[0]-u[0]*s,c[1]-u[1]*s,c[2]-u[2]*s],[c[0]-w[0]*s*.6,c[1]-w[1]*s*.6-.06,c[2]-w[2]*s*.6],[c[0]+u[0]*s,c[1]+u[1]*s,c[2]+u[2]*s],[c[0]+w[0]*s*.6,c[1]+w[1]*s*.6+.06,c[2]+w[2]*s*.6]],mat,[[c[0],c[2]],[c[0]+.2,c[2]],[c[0]+.2,c[2]+.2],[c[0],c[2]+.2]],v)}});E.col[name]=[[0,0,.26,.26,0,h,'wood']];E.mesh[name].lo=Math.floor(E.mesh[name].n/6*.4)*6};
  tree('Tree_A',3.4,.25,[[0,4.6,0,1.9],[1.3,4,.5,1.25],[-1.2,4.2,-.6,1.3],[.2,5.7,-.3,1.2]],'W_Leaf');tree('Tree_B',2.7,.22,[[0,3.7,0,1.5],[.9,3.3,-.8,1.0],[-.8,3.4,.7,1.1]],'W_LeafDry');
  buildMesh('Rock',q=>{const n=9,m=6,P=(i,j)=>{const a=(i%n)/n*6.283,b=j/m*3.14159-1.5708,k=1+.22*Math.sin(a*3+j*1.7)+.16*Math.sin(a*5.3+j*3.1);return[Math.cos(a)*Math.cos(b)*1.25*k,.45+Math.sin(b)*.95*k,-Math.sin(a)*Math.cos(b)*1.05*k]};for(let i=0;i<n;i++)for(let j=0;j<m;j++)q([P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)],'W_Rock')});E.col.Rock=[[0,0,1.05,.9,0,1.15,'stone']];
  const flat=(name,w,d,mat)=>buildMesh(name,q=>q([[-w/2,0,d/2],[w/2,0,d/2],[w/2,0,-d/2],[-w/2,0,-d/2]],mat));flat('Fld_Dry',100,70,'M_DryGround');flat('Fld_Dirt',100,70,'M_Dirt');flat('Road_A',50,9,'W_Asphalt');flat('Road_D',50,4,'M_Trail');flat('Dash',2.4,.16,'W_Line');flat('Yard',46,34,'M_Concrete');
  buildMesh('Bank',q=>{let i=0;while(i<160){let j=i;while(j<160&&Math.abs(KIT.prof[j]-KIT.prof[i])<.06)j++;const y=KIT.prof[i],z0=-i/4,z1=-j/4,nx=j<160?KIT.prof[j]:0;q([[-10,y,z0],[10,y,z0],[10,y,z1],[-10,y,z1]],'M_SandstoneSteps');if(nx>y)q([[-10,y,z1],[10,y,z1],[10,nx,z1],[-10,nx,z1]],'M_SandstoneOld');i=j}});
  buildMesh('Canopy',q=>{const n=16,m=5;for(let i=0;i<n;i++)for(let j=0;j<m;j++){const p=(a,b)=>{const u=a/n*6.283,v=b/m*1.35;return[Math.cos(u)*Math.sin(v)*3.6,Math.cos(v)*2.1+.0,-Math.sin(u)*Math.sin(v)*3.6]};q([p(i,j+1),p(i+1,j+1),p(i+1,j),p(i,j)],i%4<2?'W_Chute':'W_ChuteB')}for(let i=0;i<8;i++){const a=i/8*6.283,x=Math.cos(a)*3.5,z=-Math.sin(a)*3.5;q([[x-.02,.45,z],[x+.02,.45,z],[.17,-5,0],[.13,-5,0]],'W_RoofDark')}});
  solid('Crate_Armor',B=>{B(-.24,.05,-.12,.24,.6,.12,'W_Armor',false);B(-.15,.6,-.1,-.06,.72,.1,'W_Armor',false);B(.06,.6,-.1,.15,.72,.1,'W_Armor',false);for(const y of[.14,.32])for(const x of[-.17,0,.17])B(x-.07,y,.12,x+.07,y+.14,.17,'A_Ammo',false)});
  E.col.Fence=[[0,0,2.4,.06,0,.9,'wood']]}

function buildWorld(){const R=rng(20261221),r=(a,b)=>a+R()*(b-a),pk=a=>a[Math.floor(R()*a.length)],PI=Math.PI;buildPieces();
  buildMesh('FarGhat',q=>{for(let i=0;i<16;i++){const y0=i*.78,y1=y0+.78,z0=-i*2.5,z1=z0-2.5;q([[-25,y0,z0],[25,y0,z0],[25,y1,z0],[-25,y1,z0]],'M_SandstoneOld');q([[-25,y1,z0],[25,y1,z0],[25,y1,z1],[-25,y1,z1]],'M_SandstoneSteps')}});
  buildMesh('Wires',q=>{for(const[o,h]of[[-1.2,7.9],[-.6,8.2],[.5,8.15],[-.9,6.4]])for(let i=0;i<10;i++){const f=t=>[(t/10-.5)*22,h-1.0*(1-Math.pow(t/5-1,2)),-o];const a=f(i),b=f(i+1),w=.014;q([[a[0],a[1]-w,a[2]],[b[0],b[1]-w,b[2]],[b[0],b[1]+w,b[2]],[a[0],a[1]+w,a[2]]],'M_Rubber')}});
  const gr=(n,x,z,y,o)=>place(n,x,y,z,0,{cast:false,...o});
  // ---- 1. river bank, promenade, railway, road
  
  for(let x=-160;x<=160;x+=20){if(Math.abs(x)<=40){const M=M4.tr(x,0,0),it=place(x===0?'GhatSteps_Platform_20m':'GhatSteps_Straight_20m',x,-12,0,0,{lod:x?26:60});it.far=x?{m:E.mesh.Bank,M}:null}else place('Bank',x,0,0)}
  for(let x=-140;x<=140;x+=20){place('Ghat_Parapet_20m',x,0,-41.5,0,{lod:22});for(const a of[-1,1]){box(x+a*5.5,-41.5,4.5,.33,0,1.15);box(x+a*6,-41.5,1.15,1.15,0,1.2);box(x+a*6,-41.5,1,1,3.05,4.6);for(const c of[-.75,.75])for(const d of[-.75,.75])box(x+a*6+c,-41.5+d,.12,.12,1.2,3.1);box(x+a*1.2,-41.5,.25,.35,0,2)}}
  for(let x=-60;x<=60;x+=20)for(const z of[-50,-70])place('Ground_Tile_20m',x,-.03,z,0,{cast:false,v:z===-50?[1.05,.98,.9]:[.92,.9,.88]});
  for(let x=-450;x<=450;x+=100)for(const z of[-75,-145,-215,-285,-355,-425])gr((x+z)%3?'Fld_Dry':'Fld_Dirt',x,z,-.09-(z%2?0:.0),{v:[r(.9,1.02),r(.9,1),r(.86,.98)]});
  for(let x=-150;x<=150;x+=20){place('Rail_Track_20m',x,-.75,-59,0,{lod:22});gr('Road_Dusty_20m',x,-74,0)}
  put('Train_EMU_Cab',-15.4,-59,0,{y:.15,lod:26});for(const x of[-38,-60.6,48.6,71])put('Train_EMU_Car',x,-59,0,{y:.15,lod:26});put('Train_EMU_Car',26,-59.1,.012,{y:.15,lod:26});
  // shop rows with galis between them
  const row=['Bldg_Village_04','Bldg_Town_02','Bldg_Village_02','Bldg_Town_01','Bldg_Village_08','Bldg_Town_05','Bldg_Town_04','Bldg_Village_06','Bldg_Town_08','Bldg_Village_05','Bldg_Town_03','Bldg_Village_01','Bldg_Town_06','Bldg_Town_07'],gali=[-66,-31,3,34,68];
  const GW=[6.8,8.2,9.6];let gk=0;
  const street=(names,z,yaw,x0,x1,gaps,gw,lod,jit,walk)=>{let x=x0,k=Math.floor(R()*names.length),g=0;while(x<x1){let n=names[k++%names.length],m=E.mesh[n],w=m.max[0]-m.min[0];
    if(walk&&k%3===0){const i=w>=9.4?2:w>=8?1:0;n=`Ghar_${gk++%4}_${i}`;w=GW[i];while(g<gaps.length&&x>=gaps[g]-gw)g++;if(g<gaps.length&&x+w>gaps[g]-gw){x=gaps[g++]+gw;continue}put(n,x+w/2,z+(1.3-4.2)*Math.cos(yaw),yaw,{lod});x+=w+.1;continue}while(g<gaps.length&&x>=gaps[g]-gw)g++;if(g<gaps.length&&x+w>gaps[g]-gw){x=gaps[g++]+gw;continue}put(n,x+w/2,z+r(-jit,jit),yaw,{lod,v:[r(.9,1.08),r(.9,1.05),r(.88,1.04)]});x+=w+r(0,.12)}};
  street(row,-87,0,-98,98,gali,1.9,26,.3,1);street(row,-112,0,-98,98,[-80,-50,-14,20,52,82],2,18,.3);street(row,-122.5,PI,-98,98,[-80,-50,-14,20,52,82],2,18,.2);
  put('Haveli',-112,-88,0);put('Haveli_Pink',112,-88,0,{sign:2});put('Haveli',-128,-112,PI/2);put('Haveli_Pink',126,-113,-PI/2,{sign:6});put('Haveli',-134,-88,0);put('House_White',136,-88,0);
  for(const[a,z,t]of[[-20,-79.6,1],[-11,-79.8,3],[14,-79.6,2],[24.5,-79.7,1],[42,-79.6,3],[-42,-79.7,2],[84,-79.6,1],[-88,-79.7,3]])if(!E.inst.some(i=>/^Ghar_/.test(i.name)&&Math.abs(i.x-a)<8.5&&Math.abs(i.z-z)<12))put('Shed_Tin_0'+t,a,z,r(-.05,.05));
  for(let a=-121;a<=121;a+=22){put('Electric_Pole',a,-82.6);place('Wires',a+11,0,-82.6,0,{cast:false})}
  put('Chhatri_Stone',-25,-50,0);put('Chhatri_Stone',30,-49.5,0);put('Chhatri_Stone',-95,-50,0);put('Chhatri_Stone',98,-49.5,0);
  for(const[a,z]of[[-8,-46.5],[13,-52.5],[-37,-47],[42,-47],[-16,-30],[18,-33],[28,-22],[-30,-20],[37,-36],[-44,-34],[-75,-30],[-110,-33],[80,-28],[118,-34],[-82,-48],[74,-47]]){BP('Chhatri_Umbrella',a,z,r(0,6));if(R()<.7)BP('Chowki_Platform',a+.9,z+.7,r(-.3,.3))}
  put('Temple_Small',-56,-37.4,0);put('Temple_Small',57,-37.4,0);for(const a of[-34,-13,22,39])put('Flag_Pole_Saffron',a,-39.2,r(0,6));
  for(const[n,a,z,y]of[['Sack_Pile_02',-3,-49,.2],['Sack_Pile_01',-.9,-48.7,1],['Sack_Pile_03',9,-46.3,2.8],['Sack_Pile_02',20,-54.6,0],['Sack_Pile_01',-16,-54.5,.4],['Sack_Pile_03',-35,-54,1.4],['Sack_Pile_02',2,-63.6,.1],['Sack_Pile_01',8.6,-62.7,.7],['Sack_Pile_03',-28,-68.5,.3],['Sack_Pile_02',36,-67.8,3.2],
    ['Drum_Blue',7.4,-47.4,0],['Drum_Blue',7.9,-46.7,0],['Drum_Blue',-18.4,-55.2,0],['Drum_Blue',12.7,-67.5,0],['Drum_Blue',-6,-67.2,0],['Drum_Blue',-6.6,-67.6,0],['Veg_Cart',17.5,-46.8,.5],['Veg_Cart',-9.5,-69,2.7],['Veg_Cart',31,-80.6,.1],['Chai_Stall',-24.8,-80.6,PI],['Chai_Stall',36,-54.2,.1],['Matka_Stack',-31,-53,0],['Matka_Stack',19.5,-80.8,0],
    ['Wooden_Bench',-22.6,-79,.1],['Wooden_Bench',38.6,-53.2,.3],['Wooden_Bench',-11,-43.4,0],['Wooden_Bench',14,-43.4,0],['Auto',-3,-72.4,.35],['Auto',20,-75.6,-2.9],['Auto',-37,-75,.1],['Auto',5,-55.4,2.2],['Auto',44,-73,1.9],['Auto',-62,-71,1.3],['Auto',-24,-45.2,-.2],['Auto',92,-72,.3],['Auto',-104,-76,3],['Truck',63,-74.6,.1],['Truck',-82,-73.4,3.0],
    ['Wall_Corrugated_6m',-76,-52,1.5],['Wall_Corrugated_6m',82,-53,1.64],['Sack_Pile_02',-70,-50,1.5],['Sack_Pile_02',72,-54,1.4],['Sack_Pile_03',88,-52,1.7],['Sack_Pile_02',-104,-47,.4],['Sack_Pile_03',112,-48,1]])BP(n,a,z,y,{lod:22});
  // more stalls along the bazaar road: cover that does not last
  for(const[n,a,z,y]of[['Veg_Cart',-52,-79.2,.1],['Matka_Stack',-47,-79.4,0],['Chai_Stall',-6,-79.4,PI],['Veg_Cart',6,-80.2,-.1],['Matka_Stack',53,-79.5,0],['Veg_Cart',58,-79.2,.2],['Chai_Stall',76,-79.6,PI],['Veg_Cart',-73,-80,.1],['Matka_Stack',-2,-55.6,0],['Veg_Cart',-44,-55.4,-.2],['Matka_Stack',46,-56.4,0],['Veg_Cart',24,-46.2,2.9]])BP(n,a,z,y,{lod:22});
  // ---- 2. highway between old town and the south
  for(let x=-150;x<=150;x+=50)gr('Road_A',x,-135,.0);for(let x=-168;x<=168;x+=7)gr('Dash',x,-135,.012,{lod:20});
  for(const[n,a,z,y]of[['Truck',-20,-133.4,.1],['Auto',14,-136.8,3.2],['Truck',52,-136.6,3.3],['Auto',-70,-133.2,.2],['Cont_Blue',11,-138.8,.35],['Cont_Red',104,-131.6,-.2],['Truck',-112,-136.5,3.1],['Sack_Pile_02',32,-131.8,.4],['Sack_Pile_03',-44,-138.6,1.2]])put(n,a,z,y,{lod:24});
  // ---- 3. the basti (south-west): shanty rows back to back with narrow lanes
  const sh=['Shanty_1F_01','Shanty_2F_01','Shanty_1F_04','Trial_House_05','Shanty_1F_02','Shanty_2F_03','Shanty_1F_08','Trial_House_01','Shack_Corrugated_01','Shanty_2F_05','Shanty_1F_06','Trial_House_08','Tenement_3F_02','Tenement_4F_03'];
  for(let i=0;i<5;i++){const z=-153-i*20.5,gp=[-126,-104,-84,-64].map(a=>a+(i%2?6:0));street(sh.filter((_,k)=>k<12||i%2),z,0,-146,-44,gp,1.7,14,.15);street(sh.filter((_,k)=>k<12),z-13.6,PI,-146,-44,gp,1.7,14,.15);for(let a=-138;a<-48;a+=r(16,26))place(pk(['Trial_Laundry_Cross_01','Trial_Laundry_Cross_03']),a,0,z+3.4,0,{cast:true,lod:12})}
  for(let i=0;i<4;i++)gr('Road_D',-121,-170.4-i*20.5,-.03),gr('Road_D',-71,-170.4-i*20.5,-.03);
  put('Gateway_Concrete',-95,-142.6,0,{ghost:1});box(-97.2,-142.6,.3,.4,0,4,0);box(-92.8,-142.6,.3,.4,0,4,0);
  for(const[n,a,z,y]of[['Drum_Blue',-101,-149.6,0],['Veg_Cart',-76,-149.2,.2],['Sack_Pile_01',-56,-149.4,1],['Chai_Stall',-112,-148.4,0],['Matka_Stack',-134,-170,0],['Drum_Blue',-90,-170.8,0],['Wooden_Bench',-58,-190.9,0],['Tarp_Canopy_3m',-120,-211.6,0],['Drum_Blue',-72,-211.6,0],['Sack_Pile_03',-40,-160,.3],['Sack_Pile_02',-39,-196,1.8],['Auto',-37,-178,1.2],['Auto',-41,-220,.4]])put(n,a,z,y,{lod:16});
  // ---- 4. the western town (south-east): one main street, houses you can enter
  for(let z=-160;z>=-260;z-=50)place('Road_A',84,.0,z,PI/2,{cast:false});for(let z=-144;z>-284;z-=7)place('Dash',84,.012,z,PI/2,{cast:false,lod:20});
  [['Shop_Brick',13],['Shop_Cream',9],['House_Red',-1],['Shop_Green',11],['Shop_Brick',14],['House_White',-1]].forEach(([n,s],i)=>put(n,70,-152-i*18.5,PI/2,{sign:s}));
  [['Shop_Cream',12],['Shop_Brick',8],['House_Blue',-1],['Shop_Green',14],['Shop_Cream',10],['House_Red',-1]].forEach(([n,s],i)=>put(n,98,-153-i*18.5,-PI/2,{sign:s}));
  for(const[n,a,z,y]of[['House_White',118,-160,-PI/2],['House_Blue',119,-184,PI],['House_Red',134,-172,-PI/2],['House_White',136,-206,-PI/2],['House_Blue',118,-224,PI],['House_Red',50,-200,PI/2],['House_White',48,-226,PI/2]])put(n,a,z,y);
  put('Gas',54,-150,0,{sign:11});place('Yard',44,-.04,-262,0,{cast:false});put('Warehouse',44,-262,0);for(const[c,a,z,y,h]of[['Red',22,-252,0,0],['Blue',22,-255,0,0],['Green',22,-252.6,0,1],['Red',24,-268,PI/2,0],['Blue',28,-274,.1,0],['Green',60,-250,PI/2,0],['Blue',63,-250.4,PI/2,0],['Red',61.4,-250.2,PI/2,1],['Green',62,-272,.3,0],['Blue',38,-248,0,0]])put('Cont_'+c,a,z,y,{y:h*2.66});
  put('WaterTower',108,-250,0);put('ArtDeco_Apt_01',138,-136,-PI/2,{lod:70});put('ArtDeco_Apt_02',134,-250,-PI/2,{lod:70});put('ArtDeco_Apt_04',84,-287,0,{lod:70,ghost:1});
  for(const[n,a,z,y]of[['Truck',79,-158,1.6],['Truck',89.4,-196,-1.5],['Auto',88.6,-176,1.4],['Truck',80,-232,1.7],['Truck',58,-156.5,.3],['CrateW',76.6,-170,.2],['CrateW',91.4,-188,.5],['CrateW',91.6,-189.4,.1],['Hay',76.4,-206,.4],['Hay',92,-215,1.2],['Drum_Blue',91.5,-164,0],['Drum_Blue',76.8,-226,0],['Chai_Stall',91.6,-240,-PI/2],['Sack_Pile_02',84,-247,.4],['CrateW',36,-251,.3],['CrateW',50,-274,.8],['Veg_Cart',77,-188,1.5]])put(n,a,z,y,{lod:24});
  for(const[a,z,y]of[[110,-168,0],[114,-168,0],[126,-196,0],[131,-196,0],[42,-212,PI/2],[42,-217,PI/2],[126,-214,PI/2]])put('Fence',a,z,y);
  // ---- 4b. Purani Kashi: the galis maze in the middle fields
  buildMaze(R);
  // ---- 5. fields in the middle and along the south: tall grass, trees, hay, rocks
  W.grass=[];const free=(x,z,m=0)=>!nearBoxes(x,z).some(b=>{const[a,c]=local(b,x,z);return Math.abs(a)<b.hx+m&&Math.abs(c)<b.hz+m});
  const patches=[[-18,-160,11],[6,-172,13],[-22,-188,12],[12,-198,12],[-6,-214,14],[24,-222,10],[-26,-236,12],[4,-244,13],[-12,-266,14],[-46,-262,11],[-80,-268,13],[-112,-272,12],[-134,-258,9],[30,-184,9],[34,-166,8],[106,-272,11],[130,-274,12],[108,-206,7],[128,-150,8],[-140,-125,9],[-108,-127,7],[-60,-102.5,6],[60,-103,6],[142,-66,10],[-142,-66,10],[-118,-55,8],[118,-60,9],[140,-188,7],[-24,-146,7]].filter(([x,z,q])=>!inMaze(x,z,q*.6));
  near.clear();indexBoxes();
  const TR=['Tree_A','Tree_A','Tree_B'],tr=(x,z,s)=>{if(!free(x,z,1.2)||inMaze(x,z,2.5)||(z>-131&&z<-123)||Math.abs(z+135)<5.5)return;put(pk(TR),x,z,r(0,6),{s:s||r(.85,1.35),lod:24,v:[r(.8,1.1),r(.85,1.1),r(.8,1.05)]})};
  for(const[x,z,q]of patches){for(let i=0;i<2+R()*2;i++)tr(x+r(-q,q),z+r(-q,q));if(R()<.75)put('Rock',x+r(-q,q)*.8,z+r(-q,q)*.8,r(0,6),{s:1,lod:30,v:[r(.8,1.1),r(.8,1),r(.75,.95)]});if(R()<.35)put('Hay',x+r(-q,q),z+r(-q,q),r(0,3))}
  for(let i=0;i<46;i++)tr(r(-148,148),r(-291,-140));for(let i=0;i<12;i++)tr((R()<.5?-1:1)*r(104,148),r(-126,-46));for(let x=-170;x<=170;x+=r(7,12))tr(x,-296-r(0,12),r(1.1,1.6));for(const s of[-1,1])for(let z=-60;z>-292;z-=r(9,14))tr(s*(153+r(0,8)),z,r(1.1,1.6));
  for(let i=0;i<12;i++){const x=r(-34,36),z=r(-285,-142);if(!inMaze(x,z,2))put('Rock',x,z,r(0,6),{lod:30})}
  // gas cylinders
  W.gas=[[-5,-50.3],[21.6,-53.2],[-26.6,-79.4],[12.9,-79.1],[8.8,-64.4],[-20,-69.6],[34.4,-55.2],[-14,-37.5],[16,-38],[-101,-150.6],[-88,-190.6],[-60,-211],[56.4,-147],[57.2,-147.4],[76.2,-172],[92.6,-207],[39,-259],[48,-258],[-114,-149]].map(([a,z])=>{const it=place('LPG_Cylinder',a,ground(a,z),z,r(0,6),{dyn:true,s:1.15});it.b=box(a,z,.2,.2,it.y,it.y+.8,0,'metal',{gas:it});it.hp=45;return it});
  for(const[a,z,y]of[[-22,3,.4],[-7,5.5,1.2],[15,2.6,.1],[31,6,2.6],[44,3.2,.3],[-41,5,1.9]])place('Boat_Wooden_Varanasi',a,-12.25,z,y,{lod:40,cast:false});
  // ---- 6. horizon: old city across the water, towers behind the south edge
  for(let a=-200;a<=200;a+=50)place('FarGhat',a,-12,168,PI,{cast:false,v:[1,.95,.88]});
  const far=['Bldg_Riverfront_01','Bldg_Riverfront_08','Bldg_Riverfront_02','Bldg_Riverfront_11','Palace_Darbhanga','Bldg_Riverfront_05','Bldg_Riverfront_07','Bldg_Riverfront_09','Bldg_Riverfront_14','Bldg_Riverfront_04','Bldg_Riverfront_12'];let x=-178,k=0;
  while(x<178){const n=far[k++%far.length],m=E.mesh[n],w=m.max[0]-m.min[0];place(n,x+w/2,.4,210+r(-2,2),PI,{cast:false,lod:130,v:[r(.85,1.1),r(.85,1.05),r(.85,1.05)]});x+=w+r(0,2.4)}
  place('Temple_Medium',-52,.4,203,PI,{cast:false,s:1.2});place('Temple_Riverside',38,-6,186,PI,{cast:false,s:1.25});
  for(const[n,a,z]of[['Tower_Highrise_05',60,-390],['Tower_Highrise_04',110,-370],['Tower_Highrise_05',-120,-400],['Tower_Highrise_04',10,-410],['Tower_Highrise_04',-60,-380],['Tower_Highrise_05',170,-380]])place(n,a,0,z,0,{cast:false});
  buildKashi(R);
  buildArenas();
  W.fires=[[7.4,.98,-47.4],[12.7,.98,-67.5],[-18.4,.98,-55.2],[-101,.98,-149.6],[-72,.98,-211.6],[91.5,.98,-164],[76.8,.98,-226]];
  near.clear();indexBoxes();buildGrid();
  // tall grass really hides you, and the bots know it
  E.grass=[];for(const[x,z,q]of patches){const v=r(.75,1);W.grass.push({x,z,r:q,v});grassPatch(x,z,q,v,(a,b)=>free(a,b,.1)&&Math.abs(b+135)>4.7)}
  // cover points for the brain: small things whole, big buildings by their corners
  W.cover=[];for(const b of W.boxes){if(b.gas||b.y1-ground(b.x,b.z)<1||b.y0>ground(b.x,b.z)+.6)continue;const m=Math.max(b.hx,b.hz);if(m<2.7&&Math.min(b.hx,b.hz)>.22)W.cover.push({x:b.x,z:b.z,radius:(b.hx+b.hz)/2+.15});else if(b.big)for(const a of[-1,1])for(const c of[-1,1]){const[p,q]=worldv(b,a*(b.hx-.8),c*(b.hz-.8));W.cover.push({x:b.x+p,z:b.z+q,radius:.95})}}
  W.cg=new Map();W.cover.forEach(c=>{const k=(c.x>>4)+','+(c.z>>4);(W.cg.get(k)||W.cg.set(k,[]).get(k)).push(c)});
  // hidden loot: indoors, upstairs, on roofs, in galis, behind walls
  W.hide=[];const inH=(n,fn)=>E.inst.filter(i=>n.test(i.name)).forEach(i=>{const c=Math.cos(i.yaw),s=Math.sin(i.yaw);for(const[a,y,b]of fn)W.hide.push([i.x+a*c+b*s,y,i.z-a*s+b*c])});
  inH(/^(House|Haveli|Shop_(Brick|Cream))/,[[-2.2,.12,1.6],[2.6,3.36,1.2],[-2,6.6,1.5]]);inH(/^Ghar_/,[[-1.6,.12,1.7],[1.3,3.36,1.6],[-1.3,6.6,1.6],[.6,9.85,.2]]);inH(/^Shop_Green/,[[-2,.12,.6]]);inH(/^Warehouse/,[[9.8,.06,-6],[-9.6,.06,-5],[5.5,.06,5.8]]);W.hide.push(...KS.hide);
  for(let i=0;i<4000&&W.hide.length<150;i++){const x=r(-145,145),z=r(-288,-8),c=cell(x,z);if(c<0||W.block[c]||W.dead[c])continue;let w=0;for(const o of[1,-1,320,-320])w+=W.block[c+o]||0;if(w&&w<4){const X=(c%320)-W.GX+.5,Z=-Math.floor(c/320)-.5;W.hide.push([X,ground(X,Z),Z])}}
  W.pool=[];for(const[k,n]of[['ammo',44],['med',26],['armor',12]])for(let i=0;i<n;i++){const it=place(k==='ammo'?'Crate_Ammo':k==='med'?'Crate_Med':'Crate_Armor',0,-50,0,0,{dyn:true});it.hide=true;it.kind=k;it.id=k+i;W.pool.push(it)}W.crates=W.pool;
  W.dropsAt=[[-1,-52],[26,-46],[-30,-49],[4,-70],[-18,-77.5],[30,-77.5],[-12,-39.4],[40,-51]]}

// ---- collision helpers --------------------------------------------------------
const local=(b,x,z)=>{const dx=x-b.x,dz=z-b.z;return[dx*b.c-dz*b.s,dx*b.s+dz*b.c]};
const worldv=(b,x,z)=>[x*b.c+z*b.s,-x*b.s+z*b.c];
const near=new Map(),NONE=[];
function indexBoxes(){near.clear();for(const b of W.boxes){const ex=Math.abs(b.hx*b.c)+Math.abs(b.hz*b.s)+.6,ez=Math.abs(b.hx*b.s)+Math.abs(b.hz*b.c)+.6;for(let i=Math.floor((b.x-ex)/4);i<=Math.floor((b.x+ex)/4);i++)for(let j=Math.floor((b.z-ez)/4);j<=Math.floor((b.z+ez)/4);j++){const k=i*1000+j;let l=near.get(k);if(!l)near.set(k,l=[]);l.push(b)}}}
const nearBoxes=(x,z)=>near.get(Math.floor(x/4)*1000+Math.floor(z/4))||NONE;
let stampN=1;
// push a circle out of every box that is in the way at this height
function pushOut(o,r,feet,h,step){for(let it=0;it<2;it++)for(const b of nearBoxes(o.x,o.z)){if(b.off||b.y1<feet+step||b.y0>feet+h)continue;const[lx,lz]=local(b,o.x,o.z),px=b.hx+r-Math.abs(lx),pz=b.hz+r-Math.abs(lz);if(px<=0||pz<=0)continue;
    let qx=0,qz=0;const ex=Math.abs(lx)-b.hx,ez=Math.abs(lz)-b.hz;if(ex>0&&ez>0){const d=Math.hypot(ex,ez);if(d>=r)continue;qx=Math.sign(lx)*ex/d*(r-d);qz=Math.sign(lz)*ez/d*(r-d)}else if(px<pz)qx=px*(Math.sign(lx)||1);else qz=pz*(Math.sign(lz)||1);const[wx,wz]=worldv(b,qx,qz);o.x+=wx;o.z+=wz}}
function floorAt(x,z,feet,step,r=.2){let g=ground(x,z);for(const b of nearBoxes(x,z)){if(b.off||b.y1<=g||b.y1>feet+step)continue;const[lx,lz]=local(b,x,z);if(Math.abs(lx)<b.hx+r&&Math.abs(lz)<b.hz+r)g=b.y1}return g}
// nearest world hit along a ray: {t,n,mat,b}
function hitBox(b,o,d,t0){const px=o[0]-b.x,pz=o[2]-b.z,lx=px*b.c-pz*b.s,lz=px*b.s+pz*b.c,dx=d[0]*b.c-d[2]*b.s,dz=d[0]*b.s+d[2]*b.c;let a=-1e9,c=1e9,ax=0,sg=1;for(let i=0;i<3;i++){const P=i===0?lx:i===1?o[1]-(b.y0+b.y1)/2:lz,D=i===0?dx:i===1?d[1]:dz,H=i===0?b.hx:i===1?(b.y1-b.y0)/2:b.hz;if(Math.abs(D)<1e-8){if(Math.abs(P)>H)return 0;continue}let u=(-H-P)/D,v=(H-P)/D,s=-1;if(u>v){const w=u;u=v;v=w;s=1}if(u>a){a=u;ax=i;sg=s}if(v<c)c=v}if(a>c||a<.02||a>=t0)return 0;hitBox.ax=ax;hitBox.sg=sg;return a}
// walk the 4 m cells along a ray; fn(box list) returns true to stop
function walkCells(o,d,max,fn){let i=Math.floor(o[0]/4),j=Math.floor(o[2]/4);const si=d[0]>0?1:-1,sj=d[2]>0?1:-1,tx=Math.abs(d[0])<1e-9?1e9:4/Math.abs(d[0]),tz=Math.abs(d[2])<1e-9?1e9:4/Math.abs(d[2]);let a=Math.abs(d[0])<1e-9?1e9:((d[0]>0?i+1:i)*4-o[0])/d[0],b=Math.abs(d[2])<1e-9?1e9:((d[2]>0?j+1:j)*4-o[2])/d[2],t=0;for(let n=0;n<200;n++){const l=near.get(i*1000+j);const e=Math.min(a,b);if(l&&fn(l,e))return;t=e;if(t>max)return;if(a<b){i+=si;a+=tx}else{j+=sj;b+=tz}}}
function rayWorld(o,d,max){let t=max,n=null,mat='stone',hb=null;const st=++stampN;walkCells(o,d,max,(l,e)=>{for(const b of l){if(b.st===st||b.off)continue;b.st=st;const h=hitBox(b,o,d,t);if(!h)continue;t=h;hb=b;mat=b.mat;const ax=hitBox.ax,s=hitBox.sg;n=ax===1?[0,s,0]:ax===0?(w=>[w[0],0,w[1]])(worldv(b,s,0)):(w=>[w[0],0,w[1]])(worldv(b,0,s))}return t<=e});
  const G=(x,z)=>z>-9?Math.max(-12.02,ground(x,z)):ground(x,z);
  if(o[2]<=-40.01&&o[2]+d[2]*t<=-40.01){if(d[1]<-1e-6){const g=-o[1]/d[1];if(g>0&&g<t){t=g;n=[0,1,0];mat='dirt';hb=null}}}
  else for(let q=.35,s=.35;q<t;q+=s){const x=o[0]+d[0]*q,z=o[2]+d[2]*q;if(o[1]+d[1]*q<G(x,z)){let a=q-s,b=q;for(let i=0;i<6;i++){const m=(a+b)/2;if(o[1]+d[1]*m<G(o[0]+d[0]*m,o[2]+d[2]*m))b=m;else a=m}t=a;const zz=o[2]+d[2]*b,xx=o[0]+d[0]*b,gg=ground(xx,zz);n=gg-(o[1]+d[1]*a)>.06&&zz<0&&zz>-40?[0,0,1]:[0,1,0];mat=gg<-12.02&&zz>-9?'water':zz>-40?'stone':'dirt';hb=null;break}if(q>40)s=.8}
  return n?{t,n,mat,b:hb}:null}
// quick yes/no line of sight
function clearLine(ax,ay,az,bx,by,bz){const L=Math.hypot(bx-ax,by-ay,bz-az)||1,o=[ax,ay,az],d=[(bx-ax)/L,(by-ay)/L,(bz-az)/L];let ok=true;const st=++stampN;walkCells(o,d,L-.1,l=>{for(const b of l){if(b.st===st||b.off||b.gas)continue;b.st=st;if(hitBox(b,o,d,L-.1)){ok=false;return true}}});if(ok&&(az>-40||bz>-40))for(let q=1.5;q<L-1;q+=1.5)if(ay+d[1]*q<ground(ax+d[0]*q,az+d[2]*q))return false;return ok}

// ---- navigation: one distance field from the player, everyone walks downhill ----
function buildGrid(){const w=W.GX*2,h=W.GZ,B=W.block=new Uint8Array(w*h),H=W.gh=new Float32Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=i-W.GX+.5,z=-j-.5,g=H[i+j*w]=ground(x,z);if(Math.abs(x)>LIM.x-1||z<LIM.z0+1||z>-6.5)B[i+j*w]=1;for(const b of nearBoxes(x,z)){/* gas cylinders count too: walk around them, not into them */if(b.y1<g+.5||b.y0>g+1.6)continue;const[lx,lz]=local(b,x,z);/* thin walls must still cover a whole cell, or routes leak through them */if(Math.abs(lx)<b.hx+Math.max(.3,.53-b.hx)&&Math.abs(lz)<b.hz+Math.max(.3,.53-b.hz)){B[i+j*w]=1;break}}}W.dist=new Float32Array(w*h);W.q=new Int32Array(w*h*2);
  // anything not reachable from the road is dead ground
  W.dead=new Uint8Array(w*h);flow(4,-70,1e9);for(let i=0;i<w*h;i++)if(!B[i]&&W.dist[i]>1e5)W.dead[i]=1;
  W.gs=new Float32Array(w*h);W.par=new Int32Array(w*h);W.stamp=new Int32Array(w*h);W.sn=0}
function openCell(x,z,R=9){const c=cell(clamp(x,-LIM.x+2,LIM.x-2),clamp(z,LIM.z0+2,-8)),w=W.GX*2;if(c>=0&&!W.block[c]&&!W.dead[c])return c;const i0=c%w,j0=Math.floor(c/w);for(let r=1;r<=R;r++)for(let a=-r;a<=r;a++)for(const[i,j]of[[i0+a,j0-r],[i0+a,j0+r],[i0-r,j0+a],[i0+r,j0+a]]){if(i<1||j<1||i>=w-1||j>=W.GZ-1)continue;const n=i+j*w;if(!W.block[n]&&!W.dead[n])return n}return-1}
const cellPos=c=>{const w=W.GX*2,x=(c%w)-W.GX+.5,z=-Math.floor(c/w)-.5;return{x,y:ground(x,z),z}};
// A* on the 1 m grid, then pulled tight
const HP={k:new Float32Array(60000),v:new Int32Array(60000),n:0};
function hpush(k,v){let i=HP.n++;const K=HP.k,V=HP.v;while(i>0){const p=(i-1)>>1;if(K[p]<=k)break;K[i]=K[p];V[i]=V[p];i=p}K[i]=k;V[i]=v}
function hpop(){const K=HP.k,V=HP.v,r=V[0],n=--HP.n,k=K[n],v=V[n];let i=0;for(;;){let c=i*2+1;if(c>=n)break;if(c+1<n&&K[c+1]<K[c])c++;if(K[c]>=k)break;K[i]=K[c];V[i]=V[c];i=c}K[i]=k;V[i]=v;return r}
function walkable(a,b){const w=W.GX*2;let x0=a%w,y0=Math.floor(a/w);const x1=b%w,y1=Math.floor(b/w),n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))*2;let p=a;for(let i=1;i<=n;i++){const X=Math.round(x0+(x1-x0)*i/n),Y=Math.round(y0+(y1-y0)*i/n),c=X+Y*w;if(W.block[c]||Math.abs(W.gh[c]-W.gh[p])>1.05)return false;if(c!==p&&Math.abs(c-p)!==1&&Math.abs(c-p)!==w){const px=p%w,py=Math.floor(p/w);if(W.block[px+Y*w]||W.block[X+py*w])return false}p=c}return true}
// first cell of a route: when I stand hard against a wall, pick a free cell on MY side of it
function startCell(x,z){const c=cell(x,z);if(c>=0&&!W.block[c]&&!W.dead[c])return c;const y=ground(x,z)+.9,w=W.GX*2;let b=-1,bd=9;if(c>=0)for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const n=c+i+j*w;if(n<0||n>=W.block.length||W.block[n]||W.dead[n])continue;const p=cellPos(n),d=Math.hypot(p.x-x,p.z-z);if(d<bd&&clearLine(x,y,z,p.x,y,p.z)){bd=d;b=n}}return b>=0?b:openCell(x,z,3)}
function findPath(ax,az,bx,bz,maxN=16000){const s=startCell(ax,az),g=openCell(bx,bz);if(s<0||g<0)return null;const w=W.GX*2,S=++W.sn,G=W.gs,P=W.par,T=W.stamp,B=W.block,H=W.gh,gx=g%w,gy=Math.floor(g/w),h=c=>{const a=Math.abs(c%w-gx),b=Math.abs(Math.floor(c/w)-gy);return(a+b-.59*Math.min(a,b))*1.25};HP.n=0;G[s]=0;P[s]=-1;T[s]=S;hpush(h(s),s);let n=0,best=s,bh=1e9;
  while(HP.n&&n++<maxN){const c=hpop();if(c===g){best=g;break}const q=h(c);if(q<bh){bh=q;best=c}const i=c%w,gc=G[c];for(let k=0;k<8;k++){const dx=k<4?(k===0?1:k===1?-1:0):(k&1?1:-1),dy=k<4?(k===2?1:k===3?-1:0):(k&2?1:-1),m=c+dx+dy*w;if(i+dx<0||i+dx>=w||m<0||m>=B.length||B[m])continue;if(k>3&&(B[c+dx]||B[c+dy*w]))continue;if(Math.abs(H[m]-H[c])>1.05)continue;const e=gc+(k>3?1.41:1)+((B[m+1]||B[m-1]||B[m+w]||B[m-w])?.35:0);if(T[m]!==S||e<G[m]-.001){T[m]=S;G[m]=e;P[m]=c;if(HP.n<59000)hpush(e+h(m),m)}}}
  const L=[];for(let c=best;c>=0;c=P[c])L.push(c);L.reverse();const o=[];let i=0;while(i<L.length-1){let j=Math.min(L.length-1,i+40);while(j>i+1&&!walkable(L[i],L[j]))j=j-i>8?j-4:j-1;o.push(cellPos(L[j]));i=j}o.full=best===g;o.goal=cellPos(g);findPath.n=n;return o}
const cell=(x,z)=>{const i=Math.floor(x+W.GX),j=Math.floor(-z);return i<0||j<0||i>=W.GX*2||j>=W.GZ?-1:i+j*W.GX*2};
function flow(px,pz,lim=95){const w=W.GX*2,D=W.dist,Q=W.q,B=W.block,H=W.gh;D.fill(1e6);let s=cell(px,pz);if(s<0)return;let a=0,b=0;const seed=c=>{if(c>=0&&c<B.length&&D[c]>1){D[c]=0;Q[b++]=c}};seed(s);if(B[s])for(const o of[1,-1,w,-w,w+1,w-1,-w+1,-w-1])if(!B[s+o])seed(s+o);
  while(a<b){const c=Q[a++],i=c%w,d=D[c];if(d>lim)continue;for(const[o,k]of[[1,1],[-1,1],[w,1],[-w,1],[w+1,1.41],[w-1,1.41],[-w+1,1.41],[-w-1,1.41]]){const n=c+o;if(n<0||n>=B.length||Math.abs(n%w-i)>1||B[n])continue;if(k>1&&(B[c+(o>0?w:-w)]||B[c+(o===w+1||o===-w+1?1:-1)]))continue;if(H[c]-H[n]>1.05)continue;const e=d+k;if(e<D[n]-.01){D[n]=e;if(b<Q.length)Q[b++]=n}}}}
function flowDir(x,z){const c=cell(x,z),w=W.GX*2;if(c<0)return null;let best=W.dist[c]>1e5?1e6:W.dist[c],dir=null;const i=c%w;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const n=c+dx-dz*w;if(n<0||n>=W.dist.length||Math.abs(n%w-i)>1)continue;if(dx&&dz&&(W.block[c+dx]||W.block[c-dz*w]))continue;const d=W.dist[n]+(dx&&dz?.0:0);if(d<best){best=d;const cx=(n%w)-W.GX+.5,cz=-Math.floor(n/w)-.5;dir=norm([cx-x,0,cz-z])}}return dir}

// ---- infected: skeleton + sculpted body ----------------------------------------
// 0 pelvis 1 spine 2 chest 3 neck 4 head | 5 6 7 left arm | 8 9 10 right arm | 11 12 13 left leg | 14 15 16 right leg
const PAR=[-1,0,1,2,3,2,5,6,2,8,9,0,11,12,0,14,15];
const J=[[0,.95,0],[0,1.07,0],[0,1.24,-.01],[0,1.47,-.015],[0,1.555,0],[.185,1.42,-.01],[.235,1.145,-.02],[.262,.90,.015],[-.185,1.42,-.01],[-.235,1.145,-.02],[-.262,.90,.015],[.095,.93,0],[.108,.50,.012],[.115,.085,-.02],[-.095,.93,0],[-.108,.50,.012],[-.115,.085,-.02]];
function bodyMesh(kind,L=1){const f=kind==='brute'?1.34:1;if(E.bod)return{...skinVAO(E.bod[kind+L]),f};const man=/^h_/.test(kind),sk={v:[],c:[],i:[]},p=[],c=(n,m,a,b,r,r2,k)=>p.push({t:'c',n,m,a,b,r,r2,k}),e=(n,m,a,b,k)=>p.push({t:'e',n,m,a,b,k});const t=x=>[x[0]*(1+(f-1)*.45),x[1],x[2]];
  // m: 0 skin 1 shirt 2 trousers 3 hair/shoes 4 eyes
  e(2,1,[0,1.31,-.008],[.165*f,.165,.112*f],.05);e(1,1,[0,1.10,.012],[.140*f,.17,.104*f*f],.06);c(2,1,[.07,1.405,-.02],t([.165,1.405,-.02]),.066*f,.062*f,.05);c(2,1,[-.07,1.405,-.02],t([-.165,1.405,-.02]),.066*f,.062*f,.05);c(1,1,[-.045*f,.935,.005],[.045*f,.935,.005],.112*f,.112*f,.03);
  c(3,0,[0,1.38,-.02],[0,1.56,.0],.058*f,.052*f,.02);c(2,1,[-.045,1.448,-.018],[.045,1.448,-.018],.052,.052,.03);
  c(0,2,[-.05*f,.87,-.005],[.05*f,.87,-.005],.108*f,.108*f,.03);
  for(const s of[1,-1]){const A=s>0?5:8,L=s>0?11:14,j=i=>[J[i][0]*(1+(f-1)*.45),J[i][1],J[i][2]];
    c(A,1,j(A),mixv(j(A),j(A+1),.62),.062*f,.066*f,.03);c(A,0,mixv(j(A),j(A+1),.5),j(A+1),.047*f,.041*f,.012);c(A+1,0,j(A+1),j(A+2),.043*f,.028*f,.02);
    c(L,2,j(L),j(L+1),.088*f,.066*f,.03);c(L+1,2,j(L+1),[j(L+2)[0],.13,j(L+2)[2]],.066*f,.062*f,.03);
    c(L+2,3,[J[L+2][0],.055,-.05],[J[L+2][0]+s*.012,.043,.115],.052,.042,.02);c(L+2,3,[J[L+2][0],.13,-.022],[J[L+2][0],.06,-.03],.045,.05,.02)}
  if(kind==='h_kurta'){ // long kurta to the knee, gamcha round the neck
    c(0,1,[-.05,.93,0],[.05,.93,0],.125,.125,.04);for(const s of[1,-1]){c(s>0?11:14,1,[s*.075,.88,.0],[s*.10,.60,.012],.112,.118,.05);const A=s>0?5:8;c(A+1,1,J[A+1],mixv(J[A+1],J[A+2],.8),.05,.045,.02)}c(2,3,[-.06,1.44,.02],[.07,1.43,.05],.06,.055,.02);c(2,3,[.07,1.41,.09],[.085,1.16,.115],.035,.03,.02)}
  if(kind==='h_vest'){ // plate carrier with pouches
    e(2,3,[0,1.28,.0],[.178,.155,.135],.012);c(1,3,[-.09,1.10,.105],[.09,1.10,.105],.045,.045,.01);for(const s of[1,-1])c(2,3,[s*.09,1.44,.05],[s*.09,1.44,-.07],.03,.03,.01)}
  if(kind==='h_coat'){ // western duster coat and bandana
    for(const s of[1,-1]){c(s>0?11:14,1,[s*.085,.9,-.03],[s*.115,.42,-.06],.112,.12,.04);const A=s>0?5:8;c(A+1,1,J[A+1],mixv(J[A+1],J[A+2],.92),.053,.05,.02)}c(0,1,[-.06,.92,-.01],[.06,.92,-.01],.128,.128,.04);c(2,3,[-.05,1.455,.03],[.05,1.455,.03],.064,.064,.02)}
  const wr=(x,y,z)=>(Math.sin(y*47+Math.sin(x*22)*2+z*13)*.0028+Math.sin(x*31-y*19)*.0018);
  netMesh(p,[-.42*f,-.02,-.24],[.42*f,1.60,.24],.0205*(L>1?1.75:1),sk,L>1?null:wr);
  // head at a finer grid
  const h=[],hc=(m,a,b,r,r2,k,o)=>h.push({t:'c',n:4,m,a,b,r,r2,k,...o}),he=(m,a,b,k,o)=>h.push({t:'e',n:4,m,a,b,k,...o});const hair=(x,y,z)=>y>1.70+z*.35-Math.abs(x)*.12+.006*Math.sin(x*190)+(z<-.02?-.055:0)?3:0;
  he(0,[0,1.688,-.012],[.076,.095,.096],.02,{mf:hair});he(0,[0,1.612,.032],[.055,.062,.06],.035);hc(0,[-.028,1.572,.062],[.028,1.572,.062],.02,.02,.03);hc(0,[-.04,1.70,.071],[.04,1.70,.071],.016,.016,.018);hc(0,[0,1.688,.084],[0,1.648,.103],.0085,.013,.012);
  for(const s of[1,-1]){hc(0,[s*.05,1.655,.048],[s*.034,1.632,.07],.019,.015,.02);he(0,[s*.029,1.676,.088],[.0165,.0105,.014],.01,{sub:1,k:.012});he(4,[s*.029,1.676,.0735],[.0105,.0095,.0095],.001);he(0,[s*.077,1.665,-.012],[.009,.028,.018],.008)}
  he(0,[0,1.606,.095],[.027,.017,.028],.004,{sub:1,k:.008});he(3,[0,1.606,.066],[.026,.019,.012],.002);for(let i=-2;i<=2;i++)hc(4,[i*.009,1.6195,.0865-Math.abs(i)*.002],[i*.009,1.613,.0865-Math.abs(i)*.002],.0032,.0025,.001);
  if(man){for(const s of[1,-1])hc(3,[s*.029,1.676,.081],[s*.029,1.676,.083],.0052,.0052,.001)}
  if(kind==='h_kurta'){he(3,[0,1.735,-.012],[.094,.058,.112],.012);hc(3,[-.07,1.745,.05],[.07,1.72,.055],.026,.026,.02);hc(3,[.05,1.70,-.10],[.06,1.56,-.125],.026,.018,.02)}
  if(kind==='h_vest'){he(1,[0,1.722,-.012],[.101,.088,.122],.01);he(1,[0,1.70,.07],[.075,.012,.055],.012)}
  if(kind==='h_coat'){he(3,[0,1.752,-.008],[.083,.075,.10],.012);he(3,[0,1.728,.0],[.175,.0115,.195],.012)}
  hc(0,[0,1.50,-.012],[0,1.60,-.005],.05,.05,.03);
  netMesh(h,kind==='h_coat'?[-.19,1.50,-.215]:[-.115,1.50,-.15],kind==='h_coat'?[.19,1.85,.21]:[.115,1.84,.145],.0088*(L>1?2.1:1),sk,(x,y,z)=>hair(x,y,z)===3?.0025*Math.sin(x*260+z*90)*Math.sin(z*210+y*120):0);
  for(const s of[1,-1]){const g=[],n=s>0?7:10,o=[J[n][0]*(1+(f-1)*.45),J[n][1],J[n][2]],q=(a,b,r,r2)=>g.push({t:'c',n,m:0,a:[o[0]+a[0]*s*f,o[1]+a[1]*f,o[2]+a[2]*f],b:[o[0]+b[0]*s*f,o[1]+b[1]*f,o[2]+b[2]*f],r:r*f,r2:r2*f,k:.008});
    q([0,.03,0],[.002,-.03,.004],.027,.027);q([.002,-.055,-.012],[.002,-.055,.026],.017,.017);for(let i=0;i<4;i++){const z=.034-i*.018;q([.004,-.07,z],[.0,-.108,z+.004],.0095,.0085);q([.0,-.108,z+.004],[-.016,-.138,z+.004],.0085,.0065)}q([-.004,-.03,.03],[-.014,-.075,.052],.011,.008);
    netMesh(g,[o[0]-.05*f,o[1]-.16*f,o[2]-.055*f],[o[0]+.05*f,o[1]+.045*f,o[2]+.075*f],.0078*(L>1?1.8:1),sk)}
  return{...skinVAO(sk),f}}
function bodyPair(k){const a=bodyMesh(k);a.lo=bodyMesh(k,2);return a}
const mixv=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
// ---- first person gloves, in the rifle model's own units (1 unit = 2 cm) ---------
function handMesh(right){if(E.bod)return skinVAO(E.bod[right?'handr':'handl']);const p=[],q=(m,a,b,r,r2,k=.35)=>p.push({t:'c',n:0,m,a,b,r,r2,k});let lo,hi;
  if(right){q(1,[-.75,4.1,2.6],[-.95,1.9,1.7],1.25,1.2);q(1,[-1.2,3.9,3.6],[-1.3,1.6,2.6],1.0,.95);q(1,[-.3,4.5,2.0],[-.4,3,1.6],1.0,1.0);
    for(const[y,z,l]of[[3.75,5.9,0],[2.4,5.45,.05],[1.05,4.95,.15]]){q(1,[-1.65,y+.1,z-2.6],[-1.45,y,z-.1],.74,.7,.2);q(1,[-1.45,y,z-.1],[.9-l,y-.05,z+.35],.7,.66,.2);q(1,[.9-l,y-.05,z+.35],[1.75-l,y-.1,z-1.1],.64,.55,.2)}
    q(1,[-1.6,4.9,3.4],[-1.65,5.75,6.2],.72,.62,.25);q(1,[-1.65,5.75,6.2],[-.55,5.7,7.9],.6,.5,.2);q(1,[-.4,4.9,2.2],[1.45,5.3,2.8],.72,.62,.3);q(1,[1.45,5.3,2.8],[1.75,5.35,4.6],.6,.5,.2);
    q(1,[-.85,2.9,1.4],[-1.7,2.2,-.9],1.15,1.2,.6);q(2,[-1.7,2.2,-.9],[-2.1,1.9,-1.9],1.45,1.5,.1);q(0,[-2.0,1.95,-1.7],[-6.5,-1.8,-15],1.55,2.3,.4);lo=[-9.6,-5,-18];hi=[2.8,7,9]}
  else{q(1,[.5,6.55,19],[.5,6.4,22.4],1.05,1.0,.5);q(1,[1.2,6.7,18.4],[1.2,6.6,21.6],1.0,.9,.5);
    [18.9,20.4,21.9,23.3].forEach((z,i)=>{const s=i===3?.9:1;q(1,[.3,6.5,z-.4],[-1.75,6.95,z],.72*s,.68*s,.2);q(1,[-1.75,6.95,z],[-2.65,8.5,z+.2],.66*s,.62*s,.2);q(1,[-2.65,8.5,z+.2],[-2.35,9.8,z+.2],.6*s,.5*s,.2)});
    q(1,[1.6,6.9,18.3],[2.85,8.2,19.8],.82,.7,.3);q(1,[2.85,8.2,19.8],[2.75,9.6,21.6],.66,.54,.2);q(1,[1.1,6.4,17.8],[2.2,5.4,15.6],1.15,1.2,.6);q(2,[2.2,5.4,15.6],[2.7,5,14.8],1.45,1.5,.1);q(0,[2.6,5.1,15],[10.5,-1.6,3],1.55,2.4,.4);lo=[-3.8,-5,0];hi=[14,11,25]}
  const sk={v:[],c:[],i:[]};netMesh(p,lo,hi,.26,sk,(x,y,z)=>{const d=right?-z:15-z*1;return d>1.4?.07*Math.sin(d*2.1+Math.sin(x+y)*1.2):0});return skinVAO(sk)}
