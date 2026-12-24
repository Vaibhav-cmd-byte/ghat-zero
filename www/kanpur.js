// ---------------------------------------------------------------- kanpur: the real Kanpur, squeezed into one match map
// Road lines are traced from OpenStreetMap. (c) OpenStreetMap contributors, ODbL: keep the credit on the map screen.
'use strict';
const KN=(()=>{
// the old city is one switch away: ?map=old, or localStorage ghat-map = "old"
let want=true;try{want=!/[?&]map=old/.test(location.search)&&localStorage.getItem('ghat-map')!=='"old"'}catch(e){}
const K={on:want};
// map pixels (1 px = 1.07 m of Kanpur) -> game metres. The river bank becomes straight; 8.8 m of city is 1 m of game.
// Every phone must draw the same city. Browsers disagree in the last digit of cos, sin, exp and hypot, so those results are
// rounded before they decide anything, and lengths use sqrt, which is the same everywhere
const Q=v=>Math.round(v*65536)/65536,hyp=(a,b)=>Math.sqrt(a*a+b*b),Qc=y=>Q(Math.cos(y)),Qs=y=>Q(Math.sin(y));
const px=(x,y)=>{const dx=x-530,a=dx*.785+y*.619,p=-dx*.619+y*.785;return[-(a-1120)*.1215,-42-p*.1215]};
// [half carriageway, half width between shop fronts]
const WIDE={mall:[5.4,8.1],main:[4.9,7.6],road:[3.7,6],park:[3.2,5],gali:[1.2,1.75],ghat:[4.2,5.2]};
const P=a=>a.map(q=>px(q[0],q[1]));
const RD=[
 {n:'The Mall Road',s:19,k:'mall',cap:1,p:P([[128,1108],[398,1153],[598,1198],[757,1240],[843,1258],[978,1305],[1078,1343],[1278,1388],[1328,1408],[1368,1448],[1423,1513],[1489,1608],[1539,1678],[1552,1713],[1539,1768],[1519,1792],[1506,1872],[1501,1972],[1501,2072],[1504,2192],[1510,2260]])},
 {n:'Birhana Road',s:18,k:'main',p:P([[606,2862],[668,2767],[761,2650],[819,2567],[905,2436],[916,2391],[957,2347],[985,2322],[1074,2271],[1164,2226],[1247,2174],[1330,2109],[1385,2050],[1447,1974],[1503,1932]])},
 {n:'Kanpur\u2013Raebareli Road',s:-1,k:'main',cap:2,p:P([[606,2874],[700,2822],[840,2738],[987,2633],[1134,2530],[1279,2425],[1434,2313],[1510,2260],[1560,2215],[1705,2110],[1860,1998]])},
 {n:'Halsey Road',s:20,k:'road',cap:2,p:P([[596,2850],[600,2640],[597,2420],[560,2330],[500,2200],[430,2050],[353,1922],[240,1740],[200,1640],[150,1470]])},
 {n:'Meston Road',s:21,k:'road',p:P([[757,1240],[733,1261],[617,1439],[455,1672],[440,1755],[353,1922]])},
 {n:'Shiwala Road',s:22,k:'road',p:P([[916,2400],[895,2350],[880,2280],[880,2150],[886,2060],[905,1960],[935,1850],[990,1720],[1025,1600],[995,1545],[950,1500],[890,1455],[765,1425],[650,1390]])},
 {n:'Sarsaiya Ghat Road',s:23,k:'road',p:P([[757,1240],[830,1110],[910,1020],[1050,915],[1193,813],[1320,735],[1391,680]]).concat([[2.6,-46]])},
 {n:'PB Road',s:24,k:'road',p:P([[560,560],[660,600],[790,668],[900,668],[1000,690],[1100,755],[1193,813],[1380,915],[1540,975],[1590,1085],[1700,1150],[1800,1250],[1915,1360],[1930,1410],[1870,1480],[1690,1610],[1552,1705]])},
 {n:'Nana Rao Park Road',s:-1,k:'park',p:P([[1360,1440],[1376,1390],[1400,1340],[1480,1275],[1540,1235],[1580,1165],[1590,1085]])},
 {n:'Canning Road',s:-1,k:'road',p:P([[1503,1935],[1560,1975],[1679,2092],[1729,2130]])},
 {n:'King Edward Street',s:-1,k:'park',p:P([[1560,1712],[1630,1735],[1692,1822],[1706,1880],[1690,1935],[1640,1985],[1590,2010]])},
 {n:'Station Road',s:-1,k:'main',cap:2,p:[[-87,-311.5],[-108,-315],[-126,-317.6]]},
 {n:'Tatmill side',s:-1,k:'road',cap:2,p:[[-87,-311.5],[-88.5,-322],[-89.5,-347]]},
 {n:'Ghat road',s:-1,k:'ghat',cap:3,p:[[-138,-46.8],[138,-46.8]]},
];
const GL=[
 [[868,2495],[960,2560],[985,2633]],[[1100,2258],[1200,2340],[1290,2420]],[[1300,2130],[1385,2240],[1425,2320]],
 [[1150,2235],[1090,2130],[1000,2080],[890,2040]],[[1400,2035],[1330,1950],[1240,1840],[1130,1750],[1000,1690]],[[1240,1840],[1340,1750],[1440,1700],[1540,1690]],
 [[1130,1750],[1120,1640],[1150,1520],[1240,1385]],[[885,2060],[800,2060],[694,2100],[600,2140],[490,2190]],[[905,1960],[780,1880],[640,1830],[440,1790]],
 [[770,2640],[690,2560],[600,2540]],[[260,1770],[330,1560],[390,1400],[420,1290],[440,1165]],[[530,1570],[390,1400],[300,1360],[215,1215],[205,1125]],
 [[598,1198],[640,1080],[640,900],[690,620]],[[1000,1310],[1030,1190],[1080,1040],[1130,865]],[[1220,1375],[1250,1240],[1300,1080],[1330,890]],
].map(P);
GL.push([[62,-85],[61,-48]],[[32,-73],[33,-48]],[[-22,-62],[-21,-48]],[[-62,-62],[-62,-48]]);
K.roads=RD;
const RB=[{n:'Ghantaghar',x:-87,z:-311.5,r:5.6,o:12.8},{n:'Phool Bagh Chauraha',x:-101.8,z:-153.6,r:3.2,o:11},{n:'Bada Chauraha',x:21.2,z:-143.2,r:1.7,o:10.5}];
K.round=RB;
const PARK=[
 {n:'Nana Rao Park',p:P([[1640,1130],[1575,1240],[1452,1318],[1412,1370],[1410,1425],[1545,1625],[1580,1640],[1790,1492],[1892,1385],[1795,1290]])},
 {n:'Phool Bagh',p:P([[1580,1745],[1545,1890],[1576,1935],[1632,1950],[1670,1900],[1676,1840],[1625,1765]])}];
K.parks=PARK;
// landmarks on their real spots: front centre, the way the front faces, width, depth
const HERO=[
 {t:'station',n:'Kanpur Central',x:-113.4,z:-326.2,yaw:-.147,W:37,D:12},
 {t:'mall',n:'Mall',x:6.1,z:-127.6,yaw:-2.813,W:15,D:12,H:15},
 {t:'church',n:'Christ Church',x:-11.5,z:-139.3,yaw:.305,W:8,D:7.2},
 {t:'museum',n:'Kanpur Museum',x:-117.8,z:-126.4,yaw:2.473,W:13,D:8},
 {t:'temple',m:'Temple_Medium',n:'Dwarkadhish Temple',x:-47.9,z:-186.3,yaw:1.843,W:10,D:11},
 {t:'temple',m:'Temple_Riverside',n:'Tapeshwari Devi Temple',x:-91.3,z:-181.2,yaw:-1.808,W:8.6,D:9},
 {t:'temple',m:'Temple_Small',n:'Jagannath Temple',x:-35.6,z:-228.9,yaw:-2.112,W:5.4,D:5.6},
 {t:'metro',n:'Nayaganj',x:-110.7,z:-177.4,yaw:-.877,W:4.6,D:3.4},
 {t:'metro',n:'Bada Chauraha',x:8.6,z:-146.3,yaw:.329,W:4.6,D:3.4},
 {t:'metro',n:'Naveen Market',x:84,z:-164.6,yaw:-2.638,W:4.6,D:3.4},
 {t:'stadium',n:'Green Park',x:97.6,z:-95.2,yaw:-1.278,W:27,D:11}];
K.hero=HERO;
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// even half-metre steps along a line, corners softened, ends kept
function smooth(p,step=.5,sig=5){const s=[0];for(let i=1;i<p.length;i++)s.push(s[i-1]+hyp(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const L=s[s.length-1],n=Math.max(2,Math.round(L/step)),q=[];for(let i=0,k=0;i<=n;i++){const t=L*i/n;while(k<p.length-2&&s[k+1]<t)k++;const f=(t-s[k])/(s[k+1]-s[k]||1);q.push([p[k][0]+(p[k+1][0]-p[k][0])*f,p[k][1]+(p[k+1][1]-p[k][1])*f])}
  return q.map((_,i)=>{const w=Math.min(i,n-i,Math.round(sig*2/step));if(w<1)return[Q(q[i][0]),Q(q[i][1])];let a=0,b=0,c=0;for(let j=-w;j<=w;j++){const g=Math.exp(-(j*j)/(2*(w/2)*(w/2)));a+=q[i+j][0]*g;b+=q[i+j][1]*g;c+=g}return[Q(a/c),Q(b/c)]})}
const inPoly=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
// ---- the plan: which half metre is road, park or house. The same on every phone, because the random numbers are fixed
const X0=-160,Z0=-352,NX=640,NZ=736;
K.plan=()=>{const R=rng(20261224),r=(a,b)=>a+R()*(b-a),pk=a=>a[Math.floor(R()*a.length)];
  const occ=new Int16Array(NX*NZ),id=(x,z)=>{const i=Math.floor((x-X0)*2),j=Math.floor((z-Z0)*2);return i<0||j<0||i>=NX||j>=NZ?-1:i+j*NX};
  const disc=(x,z,q,v)=>{for(let a=-q;a<=q;a+=.5)for(let b=-q;b<=q;b+=.5)if(a*a+b*b<=q*q){const c=id(x+a,z+b);if(c>=0)occ[c]=v}};
  const all=[];RD.forEach(d=>{d.w=WIDE[d.k];d.l=smooth(d.p,.5,d.k==='ghat'?0:5);all.push(d)});GL.forEach((p,i)=>all.push({n:'gali '+i,k:'gali',s:-1,w:WIDE.gali,l:smooth(p,.5,3)}));K.all=all;
  // -1 open street, -3 park, -4 the ghat side
  for(const d of all)for(const q of d.l)disc(q[0],q[1],d.w[1]-.2,-1);for(const c of RB)disc(c.x,c.z,c.o+1.9,-1);
  {const h=HERO[0],c=Qc(h.yaw),s=Qs(h.yaw);for(let a=-h.W/2-1;a<h.W/2;a+=.5)for(let b=.3;b<9;b+=.5){const i=id(h.x+a*c+b*s,h.z-a*s+b*c);if(i>=0)occ[i]=-1}}
  for(const p of PARK){const xs=p.p.map(q=>q[0]),zs=p.p.map(q=>q[1]);for(let x=Math.min(...xs);x<Math.max(...xs);x+=.5)for(let z=Math.min(...zs);z<Math.max(...zs);z+=.5)if(inPoly(p.p,x,z)){const c=id(x,z);if(c>=0&&occ[c]===0)occ[c]=-3}}
  for(let i=0;i<NX;i++)for(let j=Math.floor((-41.8-Z0)*2);j<NZ;j++)occ[i+j*NX]=-4;
  const B=[];K.B=B;
  // does a W x D plot whose front centre is (x,z) and which faces yaw fit? ig: a neighbour it may touch
  const fits=(x,z,c,s,W,D,ig,m=.12)=>{const st=Math.max(.3,(W-2*m)/Math.ceil((W-2*m)/.7));for(let a=-W/2+m;a<=W/2-m+1e-6;a+=st)for(let b=-.2;b>=-D+m;b-=.7){const o=id(x+a*c+b*s,z-a*s+b*c);if(o<0||occ[o]<0||occ[o]>0&&occ[o]!==ig)return false}return true};
  const stamp=(x,z,c,s,W,D,v)=>{for(let a=-W/2;a<=W/2;a+=.35)for(let b=0;b>=-D;b-=.35){const o=id(x+a*c+b*s,z-a*s+b*c);if(o>=0&&occ[o]===0)occ[o]=v}};
  const add=(x,z,yaw,W,D,fl,o={})=>{const c=Qc(yaw),s=Qs(yaw);B.push({x,z,yaw,c,s,W,D,fl,H:o.H??fl*3.3+1.05,seed:r(1,99),sign:-1,...o});stamp(x,z,c,s,W,D,B.length);return B.length};
  for(const h of HERO)add(h.x,h.z,h.yaw,h.W,h.D,3,{hero:h,shop:0,k:'hero'});
  // Thakur Ji Sweets gets its plot first: right side of Birhana Road, as close to the real spot as a proper shop fits
  {const d=all.find(q=>q.n==='Birhana Road'),L=d.l,[tx,tz]=px(977,2314);let best=null;for(let i=4;i<L.length-4;i++){const a=L[i-3],b=L[i+3],l=hyp(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,sd=-1,nx=uz*sd,nz=-ux*sd,x=L[i][0]-nx*(d.w[1]+.12),z=L[i][1]-nz*(d.w[1]+.12),yaw=Math.atan2(nx,nz),e=hyp(x-tx,z-tz);if(best&&e>best.e)continue;for(const D of[7.4,6.2,5.2])if(fits(x,z,Qc(yaw),Qs(yaw),7.4,D,0)){best={x,z,yaw,D,e,i,sd};break}}
    if(best){add(best.x,best.z,best.yaw,7.4,best.D,3,{road:'Birhana Road',k:'main',shop:1,sign:0,t:best.i*.5,sd:best.sd});K.shop=B[B.length-1]}}
  // roads that leave the map end at a row of houses that looks back down the road
  for(const d of all)if(d.cap)for(const e of[1,2])if(d.cap&e){const L=d.l,q=e===1?L[0]:L[L.length-1],a=e===1?L[8]:L[L.length-9],l=hyp(q[0]-a[0],q[1]-a[1]),ux=(q[0]-a[0])/l,uz=(q[1]-a[1])/l,yaw=Math.atan2(-ux,-uz),g=d.w[1]+.25,n=d.k==='road'?2:3,w=(d.w[1]*2+3)/n;for(let i=0;i<n;i++){const o=(i-(n-1)/2)*w,c=Qc(yaw),s=Qs(yaw);add(q[0]+ux*g+o*c,q[1]+uz*g-o*s,yaw,w+.05,9,3+((i+e)%3),{road:d.n,k:d.k,shop:1,end:1})}}
  // rows of houses on both sides of every road, each one turned to face it. A few can be walked into
  const ORDER={main:0,mall:1,ghat:2,road:3,park:4,gali:5},GW=[6.8,8.2,9.6];let gk=0,since=4;
  // first the corners of the big crossings, so shops look at the crossing and not only blind side walls
  const rings=RB.map(c=>{const q=c.o-2,l=[],m=Math.round(q*12.566);for(let i=0;i<=m;i++){const t=i/m*6.28318;l.push([Q(c.x+Math.cos(t)*q),Q(c.z+Math.sin(t)*q)])}return{n:c.n,k:'ring',w:[1,c.o+2.15-q],l}});
  for(const d of[...rings,...all.slice().sort((a,b)=>ORDER[a.k]-ORDER[b.k])]){const g=d.k==='gali',L=d.l,n=L.length;
    for(const sd of[1,-1]){if((d.k==='ghat'||d.k==='ring')&&sd>0)continue;
      const F=L.map((q,i)=>{const a=L[Math.max(0,i-2)],b=L[Math.min(n-1,i+2)],dx=b[0]-a[0],dz=b[1]-a[1],l=hyp(dx,dz)||1;return[q[0]-dz/l*sd*d.w[1],q[1]+dx/l*sd*d.w[1]]});
      let i=0,last=0;while(i<n-2){let ok=false;const want=g?r(4.6,7):d.k==='ring'?r(5,7.6):d.k==='road'||d.k==='park'?r(5.6,9):r(6.4,10.4),ghar=!g&&d.k!=='ring'&&since>9&&(gk<9);const gi=gk%3;
        for(const W0 of ghar?[GW[gi],want,want*.72,4.2,2.6]:[want,want*.72,4.2,2.6]){const isG=ghar&&W0===GW[gi];let j=i;while(j<n-1&&hyp(F[j][0]-F[i][0],F[j][1]-F[i][1])<W0)j++;const W=hyp(F[j][0]-F[i][0],F[j][1]-F[i][1]);if(W<Math.min(2.4,W0*.8)||isG&&W<W0-.05)continue;
          const mx=(F[i][0]+F[j][0])/2,mz=(F[i][1]+F[j][1])/2,ex=(F[j][0]-F[i][0])/W,ez=(F[j][1]-F[i][1])/W,nx=ez*sd,nz=-ex*sd,yaw=Math.atan2(nx,nz),c=Qc(yaw),s=Qs(yaw);
          for(const D of isG?[8.5]:g?[6.5,5,3.6,2.4]:[11,9,7.4,6,4.6,3.2]){if(!fits(mx,mz,c,s,W,D,last))continue;const fl=isG?3:g?pk([1,2,2,3,3]):d.k==='road'?pk([2,2,3,3,4]):d.k==='ghat'?pk([1,2,2,3]):pk([2,3,3,3,4,4,5]);
            last=add(mx,mz,yaw,W+.06,D,isG?3:Math.min(fl,Math.max(1,Math.floor(Math.min(W,D)/1.6))),{road:d.n,k:d.k,shop:g?(R()<.18?1:0):1,t:i*.5,sd,...(isG?{ghar:`Ghar_${gk++%4}_${gi}`,shop:0}:{})});since=isG?0:since+1;ok=true;i=j;break}
          if(ok)break}
        if(!ok){i++;last=0}}}}
  // fill what is left behind the rows, so no block is hollow. Far from every road big plain blocks are enough
  const nearRoad=new Uint8Array(80*92);for(const d of all)if(d.k!=='gali'||1)for(const q of d.l)for(let a=-22;a<=22;a+=4)for(let b=-22;b<=22;b+=4){const i=Math.floor((q[0]+a-X0)/4),j=Math.floor((q[1]+b-Z0)/4);if(i>=0&&j>=0&&i<80&&j<92&&a*a+b*b<500)nearRoad[i+j*80]=1}
  let nb=0;for(const S of[9,7,5.4,4,2.8,2,15])for(let z=Z0+2;z<-43;z+=S>5?1.5:1)for(let x=X0+2;x<158;x+=S>5?1.5:1){const c0=id(x,z);if(c0<0||occ[c0]!==0)continue;if(S<15&&!nearRoad[Math.floor((x-X0)/4)+Math.floor((z-Z0)/4)*80])continue;
    let bd=1e9,by=0;if(S>2.5&&S<15)for(const b of B){if(b.back)continue;const e=(b.x-x)*(b.x-x)+(b.z-z)*(b.z-z);if(e<bd){bd=e;by=b.yaw}}
    const c=Qc(by),s=Qs(by),fx=x+S/2*s,fz=z+S/2*c;if(!fits(fx,fz,c,s,S,S,0,.1))continue;nb++;add(fx,fz,by,S,S,S>10?pk([2,3,3]):S>6?pk([2,3,3,4,4]):S>5?pk([2,3,3]):S>3.5?2:1,{back:1,shop:0,k:'back'})}
  K.occ=occ;K.id=id;K.R=R;K.nBack=nb;return K};
// ---- models: a small mesh builder, then animals, vehicles and landmarks (position 3, normal 3, colour 3, part, slot)
const R0=rng(77),R=(a,b)=>a+R0()*(b-a),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]};
class Mesh{
  constructor(){this.v=[]}
  put(p,n,c,o){this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],o.part||0,(o.slot||0)+10*(o.vis||0))}
  tri(a,b,c,na,nb,nc,col,o){this.put(a,na,col,o);this.put(b,nb,col,o);this.put(c,nc,col,o)}
  face(a,b,c,d,n,col,o){this.tri(a,b,c,n,n,n,col,o);this.tri(a,c,d,n,n,n,col,o)}
  box(c,s,col,o={}){
    const t=o.t??1,q=(x,y,z)=>{const k=y>0?t:1;let X=x*s[0]/2*k,Y=y*s[1]/2,Z=z*s[2]/2*k;if(o.rz){const a=Math.cos(o.rz),b=Math.sin(o.rz);[X,Y]=[a*X-b*Y,b*X+a*Y]}if(o.rx){const a=Math.cos(o.rx),b=Math.sin(o.rx);[Y,Z]=[a*Y-b*Z,b*Y+a*Z]}if(o.ry){const a=Math.cos(o.ry),b=Math.sin(o.ry);[X,Z]=[a*X+b*Z,-b*X+a*Z]}return[c[0]+X,c[1]+Y,c[2]+Z]};
    const f=(a,b,d,e)=>{const A=q(...a),B=q(...b),D=q(...d),E=q(...e);this.face(A,B,D,E,nrm(cross([B[0]-A[0],B[1]-A[1],B[2]-A[2]],[E[0]-A[0],E[1]-A[1],E[2]-A[2]])),col,o)};
    f([-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]);f([1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]);
    f([1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]);f([-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]);
    f([-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]);f([-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]);return this}
  cyl(a,b,ra,rb,n,col,o={}){
    const ax=nrm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),u=Math.abs(ax[2])>.95?[1,0,0]:nrm(cross(ax,[0,0,1])),w=cross(ax,u),sx=o.sx||1,sz=o.sz||1;
    const p=(c,r,i)=>{const t=i/n*6.28318,x=Math.cos(t)*sx,y=Math.sin(t)*sz;return[c[0]+(u[0]*x+w[0]*y)*r,c[1]+(u[1]*x+w[1]*y)*r,c[2]+(u[2]*x+w[2]*y)*r]};
    const m=i=>{const t=i/n*6.28318,x=Math.cos(t)/sx,y=Math.sin(t)/sz;return nrm([u[0]*x+w[0]*y,u[1]*x+w[1]*y,u[2]*x+w[2]*y])},na=ax.map(v=>-v);
    for(let i=0;i<n;i++){const c=o.cols?o.cols[i%o.cols.length]:col,A=p(a,ra,i),B=p(a,ra,i+1),C=p(b,rb,i+1),D=p(b,rb,i),N=m(i),O=m(i+1);
      this.tri(A,B,C,N,O,O,c,o);this.tri(A,C,D,N,O,N,c,o);if(!o.open){if(ra>.001)this.tri(a,B,A,na,na,na,c,o);if(rb>.001)this.tri(b,D,C,ax,ax,ax,c,o)}}return this}
  ell(c,r,nu,nv,col,o={}){
    const P=(i,j)=>{const a=i/nu*6.28318,b=j/nv*3.14159;let d=[Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)],p=[d[0]*r[0],d[1]*r[1],d[2]*r[2]],n=nrm([d[0]/r[0],d[1]/r[1],d[2]/r[2]]);
      if(o.rx){const k=Math.cos(o.rx),s=Math.sin(o.rx),q=v=>[v[0],k*v[1]-s*v[2],s*v[1]+k*v[2]];p=q(p);n=q(n)}return[[c[0]+p[0],c[1]+p[1],c[2]+p[2]],n]};
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const A=P(i,j),B=P(i+1,j),C=P(i+1,j+1),D=P(i,j+1);if(j)this.tri(A[0],B[0],C[0],A[1],B[1],C[1],col,o);if(j<nv-1)this.tri(A[0],C[0],D[0],A[1],C[1],D[1],col,o)}return this}
  lathe(k,n,col,o={}){                          // rings of [height, half width, half depth]
    const P=(j,i)=>{const t=i/n*6.28318,a=k[Math.max(0,j-1)],b=k[Math.min(k.length-1,j+1)],c=Math.cos(t),s=Math.sin(t),dy=b[0]-a[0]||1e-4,sl=-((b[1]-a[1])+(b[2]-a[2]))/2/dy;return[[c*k[j][1],k[j][0],s*k[j][2]],nrm([c/k[j][1],sl/((k[j][1]+k[j][2])/2),s/k[j][2]])]};
    for(let j=0;j<k.length-1;j++)for(let i=0;i<n;i++){const A=P(j,i),B=P(j,i+1),C=P(j+1,i+1),D=P(j+1,i);this.tri(A[0],B[0],C[0],A[1],B[1],C[1],col,o);this.tri(A[0],C[0],D[0],A[1],C[1],D[1],col,o)}return this}
  // side profile pushed out sideways (axis x) or cross-section pushed along the length (axis z)
  ext(p,h,col,o={}){
    let s=0;p.forEach((a,i)=>{const b=p[(i+1)%p.length];s+=a[0]*b[1]-b[0]*a[1]});const g=s<0?-1:1,X=o.x||0,q=o.z?(a,k)=>[a[0],a[1],(o.c||0)+k*h]:(a,k)=>[X+k*h,a[1],a[0]];
    for(const k of[-1,1]){const n=o.z?[0,0,k]:[k,0,0];for(let i=1;i<p.length-1;i++)this.tri(q(p[0],k),q(p[i],k),q(p[i+1],k),n,n,n,col,o)}
    p.forEach((a,i)=>{const b=p[(i+1)%p.length],e=nrm([(b[1]-a[1])*g,-(b[0]-a[0])*g,0]),n=o.z?[e[0],e[1],0]:[0,e[1],e[0]];this.face(q(a,-1),q(b,-1),q(b,1),q(a,1),n,col,o)});return this}
}
const W1=[1,1,1],BK=[.05,.05,.06],GR=[.3,.3,.32],SK=[.55,.34,.22];
function cow(){
  const m=new Mesh,o={slot:1},h={part:15,slot:1};
  m.ell([0,.98,-.12],[.33,.35,.76],14,9,W1,o).ell([0,1.02,.42],[.28,.35,.4],12,8,W1,o).ell([0,1.05,-.62],[.3,.31,.32],12,8,W1,o).ell([0,1.38,.4],[.11,.19,.19],8,6,W1,o).ell([0,.74,.56],[.05,.2,.24],8,5,W1,o);
  m.cyl([0,1.06,.62],[0,1.3,1.02],.2,.12,10,W1,{...h,sx:.8}).ell([0,1.29,1.16],[.125,.145,.2],10,7,W1,{...h,rx:.35}).ell([0,1.17,1.35],[.08,.085,.12],8,6,[.42,.3,.27],{part:15,rx:.35});
  for(const s of[1,-1]){
    m.ell([.2*s,1.33,1.04],[.12,.04,.065],7,4,W1,h).ell([.112*s,1.33,1.22],[.02,.024,.024],6,4,BK,{part:15});
    m.cyl([.07*s,1.4,1.07],[.16*s,1.55,1.06],.034,.024,7,[.32,.28,.24],{part:15}).cyl([.16*s,1.55,1.06],[.13*s,1.73,1.12],.024,.004,7,[.2,.17,.15],{part:15});
    for(const[z,p]of[[.46,s>0?11:12],[-.62,s>0?13:14]]){const k={part:p,slot:1};m.cyl([.17*s,.88,z],[.17*s,.44,z+.015],.105,.058,8,W1,k).cyl([.17*s,.45,z+.015],[.17*s,.08,z],.054,.044,8,W1,k).box([.17*s,.045,z+.01],[.1,.09,.13],[.1,.08,.07],{part:p})}
  }
  m.cyl([0,1.2,-.9],[0,.62,-1.02],.03,.016,6,W1,{part:16,slot:1}).ell([0,.54,-1.03],[.036,.11,.036],6,5,[.12,.09,.08],{part:16});return m}
function dog(){
  const m=new Mesh,o={slot:1},h={part:15,slot:1};
  m.ell([0,.43,-.02],[.095,.11,.27],10,7,W1,o).ell([0,.425,.17],[.095,.125,.13],9,6,W1,o).cyl([0,.46,.22],[0,.6,.34],.072,.054,8,W1,h).ell([0,.635,.385],[.068,.064,.088],9,6,W1,h).ell([0,.605,.485],[.034,.032,.07],7,5,W1,h).ell([0,.615,.552],[.016,.014,.012],5,4,BK,{part:15});
  for(const s of[1,-1]){m.cyl([.042*s,.68,.36],[.06*s,.765,.345],.026,.004,5,W1,h);for(const[z,p]of[[.18,s>0?11:12],[-.2,s>0?13:14]])m.cyl([.06*s,.4,z],[.06*s,.2,z-.015],.042,.024,6,W1,{part:p,slot:1}).cyl([.06*s,.21,z-.015],[.06*s,.01,z],.023,.022,6,W1,{part:p,slot:1})}
  m.cyl([0,.48,-.27],[0,.62,-.4],.024,.016,6,W1,{part:16,slot:1}).cyl([0,.62,-.4],[0,.7,-.32],.016,.007,6,W1,{part:16,slot:1});return m}
let RIDE=false;
const rider=(m,x,y,z,c,q=8)=>!RIDE?m:m.cyl([x,y,z],[x,y+.42,z],.15,.16,q,c,{sx:1.15,sz:.75}).ell([x,y+.43,z],[.2,.08,.1],q,4,c).ell([x,y+.62,z+.01],[.08,.11,.095],q,6,SK).ell([x,y+.655,z-.015],[.089,.095,.1],q,5,[.05,.035,.03]);
const wheel=(m,x,y,z,r,w=.09)=>m.cyl([x-w/2,y,z],[x+w/2,y,z],r,r,14,BK).cyl([x-w/2-.006,y,z],[x+w/2+.006,y,z],r*.5,r*.5,10,GR);
const LAMP=[1,.86,.6],TAIL=[1,.07,.03];
function autoR(){
  const m=new Mesh,G=[.06,.34,.17],Y=[.93,.66,.07];
  m.ext([[-1.28,.32],[.72,.3],[1.14,.44],[1.22,.66],[1.08,.98],[-1.28,.98]],.62,G).box([0,.99,-.1],[1.26,.05,2.3],Y);
  m.ext([[-1.28,.98],[-1.18,.98],[-1.1,1.56],[-1.22,1.56]],.61,Y).ext([[-1.26,1.53],[.86,1.55],[.7,1.74],[-1.06,1.77],[-1.22,1.69]],.66,Y);
  for(const s of[1,-1]){m.ext([[-1.26,.98],[-.62,.98],[-.76,1.56],[-1.22,1.56]],.015,Y,{x:.605*s}).box([.59*s,1.27,.06],[.045,.6,.045],BK).box([.58*s,1.26,.93],[.04,.62,.04],BK,{rx:-.42}).box([.48*s,.72,-1.29],[.13,.1,.03],TAIL,{slot:4});wheel(m,.53*s,.21,-.86,.21)}
  m.ext([[1.07,.99],[.85,1.55],[.82,1.55],[1.03,.99]],.55,BK,{slot:5}).box([0,1.12,-.86],[1.1,.55,.12],[.1,.05,.05]).box([0,.95,-.62],[1.1,.12,.5],[.1,.05,.05]).box([0,.5,-1.3],[.36,.13,.02],[.95,.75,.1]);
  m.box([0,1.3,-1.215],[.74,.26,.03],BK,{slot:5,rx:-.1}).box([0,.36,-1.31],[1.2,.07,.05],[.6,.6,.62]).box([0,.86,-1.29],[1.1,.03,.02],Y);rider(m,0,.95,.36,[.42,.36,.24]);rider(m,-.26,.98,-.6,[.55,.12,.2]);rider(m,.28,.98,-.62,[.2,.32,.5]);wheel(m,0,.21,1,.21);m.ell([0,.8,1.17],[.1,.1,.06],10,6,LAMP,{slot:4});return m}
function eRick(){
  const m=new Mesh,T={slot:1};
  m.ext([[-1.35,.36],[.95,.34],[1.28,.48],[1.3,.62],[-1.35,.6]],.52,W1,T).ext([[1,.5],[1.3,.5],[1.18,1.08],[1.04,1.08]],.42,W1,T).ext([[1.06,1.08],[1.11,1.08],[.88,1.7],[.84,1.7]],.45,BK,{slot:5}).ext([[-1.44,1.74],[1,1.72],[.92,1.84],[-1.36,1.88]],.62,W1,T);
  for(const s of[1,-1]){for(const z of[-1.32,-.2])m.box([.5*s,1.18,z],[.035,1.16,.035],[.75,.75,.78]);m.box([.45*s,1.4,.94],[.035,.72,.035],[.75,.75,.78],{rx:-.33});wheel(m,.47*s,.25,-.86,.25,.07);m.box([.4*s,.54,-1.37],[.1,.08,.03],TAIL,{slot:4})}
  m.box([0,.8,-1],[.94,.34,.5],[.16,.07,.06]).box([0,.78,.12],[.94,.3,.38],[.16,.07,.06]).box([0,1.13,-1.25],[.94,.46,.07],[.16,.07,.06]);
  rider(m,0,.92,.38,[.62,.6,.55]);rider(m,-.24,.96,-.98,[.7,.3,.08]);rider(m,.24,.96,-.98,[.25,.38,.3]);wheel(m,0,.25,1.02,.25,.07);m.ell([0,.84,1.24],[.09,.09,.05],10,6,LAMP,{slot:4});return m}
function car(){
  const m=new Mesh,T={slot:1};
  m.ext([[-1.8,.34],[1.7,.32],[1.84,.46],[1.82,.68],[1,.9],[-1.76,.93],[-1.88,.6]],.8,W1,T).ext([[1,.88],[.36,1.38],[-1.3,1.42],[-1.74,.92]],.7,BK,{slot:5}).ext([[.42,1.36],[.3,1.46],[-1.22,1.49],[-1.38,1.4]],.69,W1,T);
  for(const s of[1,-1]){m.box([.7*s,1.15,-.42],[.03,.5,.09],W1,T).box([.7*s,1.12,-1.36],[.03,.52,.16],W1,{...T,rx:.42}).box([.7*s,1.13,.68],[.03,.66,.06],W1,{...T,rx:-.9}).box([.58*s,.66,1.8],[.3,.13,.06],LAMP,{slot:4}).box([.64*s,.76,-1.82],[.2,.17,.06],TAIL,{slot:4}).box([.88*s,.98,.62],[.14,.1,.08],W1,T);wheel(m,.72*s,.3,1.14,.3,.18);wheel(m,.72*s,.3,-1.14,.3,.18)}
  m.box([0,.42,1.8],[1.5,.16,.08],BK).box([0,.42,-1.86],[1.5,.16,.08],BK).box([0,.56,-1.89],[.44,.12,.02],[.85,.85,.82]);return m}
function bikeP(){
  const m=new Mesh,C={slot:2},T={slot:1};
  for(const[z,w]of[[.66,.05],[-.62,.065]])m.cyl([-w/2,.3,z],[w/2,.3,z],.3,.3,16,BK).cyl([-w/2-.004,.3,z],[w/2+.004,.3,z],.235,.235,14,[.62,.63,.66]).cyl([-w/2-.03,.3,z],[w/2+.03,.3,z],.075,.075,8,GR);
  m.ext([[-.78,.72],[-.2,.62],[.24,.62],[.4,.86],[.14,.94],[-.3,.8],[-.8,.84]],.1,W1,T).box([0,.44,0],[.22,.28,.38],GR).cyl([0,.32,.64],[0,1,.38],.03,.03,6,GR).cyl([-.33,1.02,.34],[.33,1.02,.34],.018,.018,6,BK).ell([0,.88,.5],[.085,.085,.06],8,6,LAMP,{slot:4}).box([0,.76,-.82],[.14,.07,.04],TAIL,{slot:4});
  m.box([0,.9,-.3],[.22,.07,.62],BK).box([0,.1,.02],[.05,.22,.05],GR,{rz:.5});return m}
function thelaP(){
  const m=new Mesh,w=[.3,.17,.09];m.box([0,.84,0],[1.05,.08,1.8],w).box([.5,.92,0],[.05,.12,1.8],w).box([-.5,.92,0],[.05,.12,1.8],w);
  for(const s of[1,-1])for(const z of[.6,-.6]){m.box([.42*s,.5,z],[.06,.64,.06],w);m.cyl([.5*s-.018,.32,z],[.5*s+.018,.32,z],.32,.32,16,BK).cyl([.5*s-.022,.32,z],[.5*s+.022,.32,z],.285,.285,14,[.46,.42,.36]).cyl([.5*s-.05,.32,z],[.5*s+.05,.32,z],.05,.05,8,GR)}
  const f=[[.95,.42,.04],[.9,.72,.08],[.62,.08,.07],[.35,.55,.1]];for(let i=0;i<46;i++){const g=i%4;m.ell([R(-.4,.4),.92+R(0,.14),-.66+g*.44+R(-.17,.17)],[.075,.07,.075],6,4,f[g])}
  m.cyl([0,.84,-.2],[0,2.3,-.2],.025,.025,6,GR).cyl([0,2.12,-.2],[0,2.52,-.2],1.25,.03,12,W1,{open:1,cols:[[.82,.1,.08],[.95,.8,.2],[.1,.3,.62],[.95,.93,.88]]});return m}
function tower(){
  const m=new Mesh,B=[.5,.2,.14],C=[.8,.7,.54],D=[.1,.06,.06];
  m.cyl([0,0,0],[0,.42,0],5.6,5.5,36,[.62,.58,.52]).cyl([0,.4,0],[0,.5,0],5.1,5.1,36,[.14,.26,.09]);
  for(let i=0;i<26;i++){const a=i/26*6.283;m.box([Math.cos(a)*5.3,.72,Math.sin(a)*5.3],[.07,.62,.07],[.85,.6,.12]);if(i%2)m.ell([Math.cos(a)*4,.75,Math.sin(a)*4],[.5,.42,.5],7,5,[.1,.24,.08])}
  m.cyl([0,.96,0],[0,1.03,0],5.36,5.36,36,[.85,.6,.12],{open:1});
  m.box([0,1.7,0],[4,2.6,4],C).box([0,3.12,0],[4.4,.26,4.4],C).box([0,5.7,0],[2.9,5,2.9],B).box([0,8.3,0],[3.5,.28,3.5],C).box([0,9.75,0],[3.1,2.7,3.1],C).box([0,11.2,0],[3.8,.28,3.8],C);
  const mi=5.2,ho=.95;
  for(let k=0;k<4;k++){const a=k*Math.PI/2,s=Math.sin(a),c=Math.cos(a),at=(x,y,z)=>[c*x+s*z,y,-s*x+c*z];
    m.box(at(0,1.5,2.01),[1.3,2.1,.04],D,{ry:a}).box(at(0,5.4,1.46),[.62,2.4,.04],D,{ry:a}).box(at(0,5.4,1.47),[.9,.14,.08],C,{ry:a}).box(at(1.36,5.7,1.36),[.34,5,.34],C,{ry:a});
    m.cyl(at(0,9.75,1.5),at(0,9.75,1.6),1.16,1.16,28,[.3,.13,.1]).cyl(at(0,9.75,1.55),at(0,9.75,1.63),1.02,1.02,28,[1,.9,.68],{slot:4});
    for(let i=0;i<12;i++){const t=i/12*6.283;m.box(at(Math.sin(t)*.86,9.75+Math.cos(t)*.86,1.64),[.05,i%3?.12:.2,.02],D,{ry:a,rz:-t})}
    m.box(at(Math.sin(mi)*.36,9.75+Math.cos(mi)*.36,1.66),[.06,.8,.02],D,{ry:a,rz:-mi}).box(at(Math.sin(ho)*.25,9.75+Math.cos(ho)*.25,1.67),[.09,.54,.02],D,{ry:a,rz:-ho}).cyl(at(1.2,11.3,1.2),at(1.2,12.7,1.2),.16,.16,8,C)}
  m.box([0,12.8,0],[3.2,.2,3.2],C).ell([0,12.9,0],[1.42,1.5,1.42],16,10,[.72,.66,.56]).cyl([0,14.3,0],[0,15.4,0],.08,.01,6,[.85,.6,.12]);return m}
function bridge(){
  const m=new Mesh,G=[.2,.24,.26],S=[.46,.4,.34];
  m.box([0,6.75,0],[150,1.2,7],G).box([0,7.4,-3.5],[150,.12,.25],[.5,.22,.1]).box([0,7.4,3.5],[150,.12,.25],[.5,.22,.1]);
  for(let x=-40;x<=40;x+=1.6)m.box([x,6.75,-3.54],[.12,1.1,.1],[.14,.17,.19]);for(let x=-40;x<=40;x+=3.2)m.box([x,7.95,-3.5],[.07,1,.07],G);m.box([0,8.4,-3.5],[150,.07,.07],G);
  for(const s of[1,-1]){m.box([s*41,3.1,0],[66,6.2,6.4],S);for(let y=.6;y<6;y+=.62)m.box([s*8,y,-3.22],[.06,.04,.06],BK)}
  m.box([0,6.75,-3.6],[7,.5,.04],[.9,.7,.08]);for(let i=-4;i<4;i++)m.box([i*.86+.3,6.75,-3.63],[.3,.5,.02],BK,{rz:-.5});
  for(let x=-60;x<=60;x+=24)m.box([x+8,10,3.2],[.2,6,.2],[.5,.52,.54]).box([x+8,12.6,1.2],[.1,.1,4],[.5,.52,.54]);return m}
function loco(){
  const m=new Mesh,C=[.86,.8,.68],Rr=[.62,.06,.05];
  m.ext([[-9.2,1.1],[8.5,1.1],[9.3,1.5],[9.4,2.5],[8.8,3.6],[8.1,4],[-8.4,4],[-9.2,3.3]],1.5,Rr).box([0,2.1,0],[3.04,.5,17.6],C).box([0,.75,5.5],[2.5,.8,4],BK).box([0,.75,-5.5],[2.5,.8,4],BK).box([0,4.15,0],[2,.3,12],GR);
  m.ext([[9.2,2.75],[9.28,2.78],[8.86,3.52],[8.78,3.5]],1.2,BK,{slot:5}).cyl([0,4.3,2],[0,5.2,3],.05,.05,5,BK).cyl([0,5.2,3],[0,5.8,1.8],.05,.05,5,BK).box([0,5.85,1.8],[1.8,.05,.1],BK);for(const s of[1,-1])m.ell([.9*s,1.75,9.36],[.16,.16,.08],8,5,LAMP,{slot:4});return m}
function coach(){
  const m=new Mesh,B=[.05,.15,.42];
  m.ext([[-1.5,1.05],[1.5,1.05],[1.5,3.3],[1.2,3.86],[.55,4.1],[-.55,4.1],[-1.2,3.86],[-1.5,3.3]],10.8,B,{z:1}).box([0,1.75,0],[3.03,.22,21.5],[.55,.68,.8]).box([0,.72,7],[2.4,.7,3.2],BK).box([0,.72,-7],[2.4,.7,3.2],BK).box([0,.85,0],[2.2,.4,5],GR);
  for(const s of[1,-1]){for(let i=0;i<10;i++)m.box([1.505*s,2.62,-8.3+i*1.84],[.03,.72,1.05],[1,.7,.34],{slot:4});for(const z of[-10,10])m.box([1.505*s,2.3,z],[.03,2.1,.8],[.03,.08,.22])}return m}
// landmarks. Stylised from memory of their outline: swap these for models made from real photos
const CR=[.90,.82,.66],RB2=[.60,.20,.14],DK=[.10,.07,.07],GL_=[.10,.13,.16];
const archP=(x,y,w,h)=>{const r=w/2,p=[[x-r,y],[x+r,y]];for(let i=0;i<=8;i++){const t=i/8*Math.PI;p.push([x+Math.cos(t)*r,y+h-r+Math.sin(t)*r])}return p};
const arch=(m,x,y,w,h,z,c,o={})=>m.ext(archP(x,y,w,h),.04,c,{z:1,c:z,...o});
const dome=(m,x,y,z,r,c,n=18)=>m.cyl([x,y,z],[x,y+r*.35,z],r*.96,r*.96,n,CR).ell([x,y+r*.35,z],[r,r*1.05,r],n,9,c).cyl([x,y+r*1.35,z],[x,y+r*1.95,z],.09,.01,6,[.85,.6,.12]);
const kiosk=(m,x,y,z,r,c)=>{for(let i=0;i<4;i++){const a=i*1.5708+.7854;m.cyl([x+Math.cos(a)*r,y,z+Math.sin(a)*r],[x+Math.cos(a)*r,y+r*1.7,z+Math.sin(a)*r],.12,.12,6,CR)}m.box([x,y+r*1.78,z],[r*2.2,.18,r*2.2],CR);return dome(m,x,y+r*1.85,z,r*.95,c,12)};
function station(){const m=new Mesh;m.box([0,4.1,-6],[37,8.2,12],CR).box([0,8.4,-6],[37.7,.45,12.7],RB2).box([0,4.25,.1],[37.2,.35,.35],RB2).box([0,.3,.08],[37.1,.6,.3],RB2);
  for(let i=-8;i<=8;i++){if(Math.abs(i)<3)continue;const x=i*1.98;arch(m,x,.1,1.35,3.6,.03,DK);arch(m,x,.1,1.62,3.75,.0,[.98,.93,.8]);arch(m,x,4.9,1.05,2.5,.03,GL_,{slot:5});arch(m,x,4.75,1.3,2.8,.0,RB2);m.box([x+.99,2.1,.16],[.3,4.1,.34],[.97,.9,.76])}
  m.box([0,6.4,-4.4],[10.2,12.8,10.2],CR).box([0,13,-4.4],[10.9,.5,10.9],RB2).box([0,8.6,.78],[10.3,.3,.2],RB2);arch(m,0,.1,3.6,6.6,.76,DK);arch(m,0,.05,4.3,7.1,.72,RB2);for(const s of[1,-1]){arch(m,3.55*s,.1,1.7,4.6,.76,DK);arch(m,3.55*s,.1,2.1,4.9,.72,[.98,.93,.8]);arch(m,3.1*s,9.4,1.3,2.8,.76,GL_,{slot:5})}
  m.cyl([0,11,.7],[0,11,.86],1.15,1.15,24,RB2).cyl([0,11,.8],[0,11,.9],.98,.98,24,[1,.9,.7],{slot:4}).box([0,11.3,.93],[.07,.6,.03],DK).box([.22,11,.93],[.45,.08,.03],DK);
  dome(m,0,13.2,-4.4,3.7,[.72,.66,.56],24);for(const s of[1,-1]){kiosk(m,4.3*s,13.2,-.2,.8,[.72,.66,.56]);m.box([16.7*s,5.6,-1.4],[4,11.2,4.2],CR).box([16.7*s,11.3,-1.4],[4.5,.35,4.7],RB2);arch(m,16.7*s,5,1.6,4.2,.73,GL_,{slot:5});arch(m,16.7*s,.1,1.7,3.8,.73,DK);kiosk(m,16.7*s,11.4,-1.4,1.35,[.72,.66,.56])}
  return m}
function church(){const m=new Mesh,B=[.74,.55,.38],S2=[.92,.86,.74],Rf=[.36,.17,.13];m.box([0,2.5,-4.2],[6.4,5,5.8],B).ext([[-3.7,4.9],[3.7,4.9],[0,8.3]],3.05,Rf,{z:1,c:-4.2}).ext([[-3.2,5],[3.2,5],[0,7.9]],.06,B,{z:1,c:-1.24});
  for(const s of[1,-1]){for(const z of[-2.4,-4.2,-6])m.box([3.24*s,2.6,z],[.06,2.4,.7],[.9,.6,.25],{slot:4});for(const z of[-1.5,-3.3,-5.1,-6.9])m.box([3.4*s,2,z],[.4,4,.34],S2);arch(m,2.35*s,1.4,.7,2.6,-1.27,[.9,.6,.25],{slot:4})}
  m.box([0,5.2,-1.1],[2.9,10.4,2.2],B).box([0,10.5,-1.1],[3.3,.3,2.6],S2).cyl([0,10.6,-1.1],[0,17,-1.1],1.75,.04,8,Rf).box([0,17.5,-1.1],[.09,1.3,.09],[.9,.75,.3]).box([0,17.6,-1.1],[.6,.09,.09],[.9,.75,.3]);arch(m,0,.05,1.5,3.1,.02,DK);arch(m,0,0,1.9,3.4,0,S2);arch(m,0,7.6,1,2.2,.02,DK);m.cyl([0,5.6,-.02],[0,5.6,.06],.75,.75,16,[.9,.6,.25],{slot:4});for(const s of[1,-1])for(const z of[-.05,-2.15])m.cyl([1.4*s,10.5,z],[1.4*s,12.2,z],.2,.02,6,S2);return m}
function zmall(){const m=new Mesh,W2=[.80,.81,.84],R2=[.72,.07,.10];m.box([0,7.4,-6.1],[15,14.8,11.8],W2).box([0,14.95,-6.1],[15.3,.3,12.1],[.4,.42,.46]).box([-1.6,8.2,-.02],[10.6,11,.34],GL_,{slot:5}).box([-1.6,2.6,.25],[10.6,.22,1.2],R2);
  for(let i=0;i<=6;i++)m.box([-6.9+i*1.767,8.2,.2],[.09,11,.08],W2);for(let j=0;j<5;j++)m.box([-1.6,4.1+j*2.35,.2],[10.6,.16,.1],W2);m.box([5.9,7.6,-.1],[2.9,15.2,.7],R2);for(let j=0;j<4;j++)m.box([5.9,3.6+j*2.7,.3],[1.9,1.7,.08],[1,.8,.5],{slot:4});for(let i=0;i<4;i++)m.box([-5.5+i*2.6,1.25,.02],[2.1,2.3,.2],[1,.86,.62],{slot:4});return m}
function museum(){const m=new Mesh,B=[.62,.24,.16],S2=[.93,.85,.68];m.box([0,3.6,-4.1],[13,7.2,7.8],B).box([0,7.35,-4.1],[13.5,.35,8.3],S2).box([0,3.55,0],[13.1,.26,.5],S2);for(let i=-3;i<=3;i++){arch(m,i*1.75,.1,1.15,2.9,-.17,i?DK:[.2,.1,.05]);arch(m,i*1.75,.05,1.45,3.15,-.2,S2);arch(m,i*1.75,4.2,.95,2.3,-.17,GL_,{slot:5});arch(m,i*1.75,4.05,1.2,2.6,-.2,S2)}
  m.box([0,5,-1.5],[4,10,3.2],B).box([0,10.1,-1.5],[4.4,.3,3.6],S2);arch(m,0,.1,2,5.6,.12,DK);arch(m,0,.05,2.5,6,.09,S2);kiosk(m,0,10.2,-1.5,1.3,[.86,.8,.68]);for(const s of[1,-1]){m.cyl([6.2*s,0,-.8],[6.2*s,8.6,-.8],.85,.8,10,B);kiosk(m,6.2*s,8.6,-.8,.62,[.86,.8,.68])}return m}
function metroBox(){const m=new Mesh,B=[.10,.33,.68],W2=[.9,.91,.93];for(const s of[1,-1]){m.box([2.2*s,.6,-1.7],[.2,1.2,3.4],W2).box([2.2*s,1.9,-1.7],[.06,1.4,3.2],GL_,{slot:5});for(const z of[-.15,-3.25])m.box([2.2*s,1.5,z],[.14,3,.14],B)}m.box([0,1.5,-3.32],[4.4,3,.12],W2).box([0,3.1,-1.6],[5,.22,3.9],B).box([0,3.26,-1.6],[4.8,.12,3.7],W2).box([0,.05,-1.7],[4.2,.12,3.2],[.05,.05,.06]);for(let i=0;i<5;i++)m.box([0,.24-i*.02,-.5-i*.5],[4.1,.05,.1],[.9,.75,.15]);return m}
function stadium(){const m=new Mesh,C2=[.80,.78,.72],G2=[.10,.36,.20];m.box([0,3.6,-1.2],[27,7.2,2.4],C2).ext([[-27/2,7.2],[27/2,7.2],[27/2,7.7],[-27/2,7.7]],5.4,[.86,.87,.88],{z:1,c:-4.6}).box([0,6.2,.03],[27,.9,.1],G2).box([0,.35,.05],[27,.7,.16],G2);
  for(let i=-6;i<=6;i++){m.box([i*2.1,3.4,.14],[.34,6.8,.34],[.9,.88,.82]);if(i<6)m.box([i*2.1+1.05,1.35,.02],[1.35,2.5,.12],Math.abs(i+.5)<2?DK:[.16,.30,.46]).box([i*2.1+1.05,4.4,.02],[1.35,1.5,.12],DK)}
  for(const s of[1,-1]){m.cyl([10.8*s,0,-9],[10.8*s,24,-9],.42,.24,8,[.72,.74,.76]).box([10.8*s,25.4,-9],[5,3.4,.3],[.3,.32,.34],{rx:.22});for(let i=0;i<4;i++)for(let j=0;j<3;j++)m.box([10.8*s-1.75+i*1.17,24.4+j*1,-8.75+j*.2],[.85,.72,.12],[1,.96,.86],{slot:4,rx:.22})}return m}
function gate(){const m=new Mesh,B=[.80,.40,.18],S2=[.93,.80,.55];for(const s of[1,-1]){m.box([3.6*s,2.6,0],[1.3,5.2,1.3],B).box([3.6*s,.3,0],[1.6,.6,1.6],S2).box([3.6*s,5.3,0],[1.6,.25,1.6],S2);kiosk(m,3.6*s,5.4,0,.55,[.92,.55,.12])}m.box([0,4.75,0],[6,1.3,.8],B).box([0,5.5,0],[6.4,.22,1.1],S2);kiosk(m,0,5.6,0,.7,[.92,.55,.12]);return m}
// ---- shaders. They are added to the engine's own list, so the engine compiles and lights them like everything else
UNIT.uKS=13;UNIT.uKG=14;
const HASH=`float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
#define ROW (96./2048.)
vec3 board(sampler2D t,float id,vec2 q,vec2 gx,vec2 gy){vec2 c=vec2(mod(id,2.),floor(id*.5));vec3 r=textureGrad(t,vec2((c.x+clamp(q.x,.004,.996))*.5,(c.y+clamp(1.-q.y,.01,.99))*ROW),gx*vec2(.5,ROW),gy*vec2(.5,ROW)).rgb;return r*r;}
`;
const KBV=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 b0;layout(location=3)in vec4 b1;layout(location=4)in vec4 b2;uniform mat4 uVP;
vec3 kpos(out vec3 l){l=vec3(aP.x*b1.x,aP.y*b1.y,aP.z*b1.z);return vec3(b0.x+l.x*b0.z+l.z*b0.w,l.y,b0.y-l.x*b0.w+l.z*b0.z);}\n`;
// a house is one plain box. Shops, windows and the rooms behind them exist only in this shader
S.kb=[KBV+`out vec3 vL,vW;flat out vec3 vN,vLN;flat out vec4 vB,vK;flat out vec2 vY;
void main(){vec3 l;vW=kpos(l);vLN=aN;vN=vec3(aN.x*b0.z+aN.z*b0.w,aN.y,-aN.x*b0.w+aN.z*b0.z);vL=vec3(l.x+b1.x*.5,l.y,-l.z);vB=b1;vK=b2;vY=b0.zw;gl_Position=uVP*vec4(vW,1.);}`,
LIT+HASH+`in vec3 vL,vW;flat in vec3 vN,vLN;flat in vec4 vB,vK;flat in vec2 vY;uniform sampler2DArray uTA,uTB;uniform sampler2D uKS;out vec4 o;
#ifdef LITE
const float RM=24.;
#else
const float RM=58.;
#endif
const float FH=3.3;
const int KIND[16]=int[16](0,1,2,3,0,0,4,5,6,0,2,7,4,0,2,4);
vec3 paint(float s){float k=floor(h11(s*7.7)*9.);
 return k<1.?vec3(.86,.76,.56):k<2.?vec3(.58,.70,.64):k<3.?vec3(.84,.60,.52):k<4.?vec3(.56,.66,.76):k<5.?vec3(.86,.66,.36):k<6.?vec3(.78,.75,.70):k<7.?vec3(.70,.44,.36):k<8.?vec3(.74,.70,.52):vec3(.88,.80,.70);}
vec3 lampOf(int k){return k==3?vec3(.85,1.,1.02):k==4?vec3(.78,.92,1.12):k==1?vec3(1.08,.86,.58):vec3(1.08,.80,.50);}
const vec3 TX[8]=vec3[8](vec3(.42,.02,.05),vec3(.62,.30,.02),vec3(.01,.22,.22),vec3(.03,.08,.34),vec3(.45,.02,.20),vec3(.10,.26,.05),vec3(.62,.50,.34),vec3(.55,.10,.02));
vec3 cloth(float r){return TX[int(fract(r)*7.99)];}
const vec3 AVG[8]=vec3[8](vec3(.40,.22,.07),vec3(.30,.12,.06),vec3(.24,.10,.09),vec3(.34,.40,.38),vec3(.14,.20,.32),vec3(.20,.13,.08),vec3(.34,.31,.27),vec3(.26,.20,.16));
vec3 goods(int k,vec2 q,float id,float far){
 float rh=k==1?.62:.42,j=floor(q.y/rh),fy=fract(q.y/rh);vec3 wood=k==3?vec3(.60,.64,.62):k==1?vec3(.20,.10,.04):vec3(.13,.065,.03),c,av;
 if(k==0){float w=.40,i=floor(q.x/w),r=h21(vec2(i,j)+id*37.);vec2 f=vec2(fract(q.x/w),fy);vec3 t=r<.34?vec3(.88,.36,.03):r<.62?vec3(.80,.66,.42):r<.82?vec3(.62,.20,.03):vec3(.34,.50,.12);
  vec2 g=vec2(f.x*5.,(f.y-.16)*5.2);float d=length(fract(g)-.5);c=f.y>.16&&f.y<.74&&f.x>.05&&f.x<.95?t*(1.25-1.7*d*d)*(d<.5?1.:.35):vec3(.10,.055,.03);if(f.y>.09&&f.y<.16)c=vec3(.75,.74,.70);av=t*.62;}
 else if(k==1){float w=.46,i=floor(q.x/w),r=h21(vec2(i,j)+id*37.);vec2 f=vec2(fract(q.x/w)-.5,fy-.62)*vec2(w,rh);vec3 v=r<.7?vec3(.24,.008,.03):vec3(.02,.03,.13);float d=abs(length(f*vec2(1.,.82))-.13-.03*r);
  c=v;if(f.y<.05&&d<.016+.014*step(.5,r))c=vec3(1.25,.74,.18)*(.75+.6*step(.72,h21(floor(q*46.)+floor(uT*3.))));if(length(f-vec2(0.,-.2))<.026)c=vec3(1.35,.85,.3);av=v+vec3(.16,.09,.02);}
 else if(k==2){float w=.38,lh=.056,i=floor(q.x/w),l=floor(q.y/lh),r=h21(vec2(i,l)+id*37.),fx=fract(q.x/w);c=cloth(r)*(.55+.75*sin(3.1416*fract(q.y/lh)));if(abs(fx-.5)<.10&&r>.45)c=mix(c,vec3(.85,.58,.14),.6);if(fx<.05||fx>.95||fy>.80+.12*h21(vec2(j,i)))c=vec3(.05,.025,.015);av=cloth(h21(vec2(i,j)+id*37.))*.62;}
 else if(k==3){float w=.15,i=floor(q.x/w),r=h21(vec2(i,j)+id*37.),fx=fract(q.x/w);c=r<.4?vec3(.80,.84,.82):r<.6?vec3(.05,.34,.26):r<.8?vec3(.10,.26,.55):vec3(.72,.22,.18);if(abs(fy-.42)<.07&&r<.8)c=mix(c,vec3(.9),.7);if(fx<.07||fy>.45+.42*h11(r*91.))c=vec3(.24,.28,.27);av=vec3(.42,.48,.46);}
 else if(k==4){float w=.30,i=floor(q.x/w),r=h21(vec2(i,j)+id*37.);vec2 f=vec2(fract(q.x/w),fy);bool on=f.x>.26&&f.x<.74&&f.y>.14&&f.y<.92;c=vec3(.015,.025,.05);if(on)c=(r<.33?vec3(.10,.42,.95):r<.6?vec3(.75,.22,.55):r<.8?vec3(.95,.55,.12):vec3(.12,.65,.5))*(.45+.9*f.y);av=vec3(.14,.20,.32);}
 else if(k==6){float w=rh,i=floor(q.x/w),r=h21(vec2(i,j)+id*37.);vec2 f=vec2(fract(q.x/w),fy)-vec2(.5,.52);float d=length(f);vec3 t=r<.62?vec3(.66,.67,.68):r<.85?vec3(.78,.55,.20):vec3(.62,.30,.16);c=d<.42?t*(.45+.75*smoothstep(-.4,.5,f.y+f.x*.6)+.35*step(abs(d-.30),.02)):vec3(.07,.05,.04);av=t*.55;}
 else if(k==7){float w=.34;rh=.28;j=floor(q.y/rh);fy=fract(q.y/rh);float i=floor(q.x/w),r=h21(vec2(i,j)+id*37.);vec2 f=vec2(fract(q.x/w),fy);vec3 t=r<.3?vec3(.80,.79,.76):r<.5?vec3(.62,.08,.05):r<.7?vec3(.05,.12,.40):r<.85?vec3(.55,.32,.12):vec3(.06,.06,.07);c=t*(.75+.25*step(.12,f.y));vec2 g=(f-vec2(.5,.36))/vec2(.34,.17);g.y+=.5*g.x;if(length(g)<1.)c=r<.5?vec3(.05,.045,.045):vec3(.70,.66,.60);if(f.x<.05||f.y>.93)c=vec3(.10,.07,.05);av=t*.6;}
 else{float w=.062,i=floor(q.x/w),r=h21(vec2(i,j)+id*37.),fx=fract(q.x/w);c=mix(cloth(r),vec3(.40,.30,.18),.45)*(.55+.6*sin(3.1416*fx));if(fy>.60+.3*h11(r*57.))c=vec3(.035,.018,.01);av=mix(cloth(r),vec3(.40,.30,.18),.5)*.6;}
 if(fy<.075)c=wood;return mix(c,av,far);}
vec3 shop(vec2 p,vec3 rd,float w,float id,int k,float far){
 const float H=2.8,D=4.4;float tx=((rd.x>0.?w:0.)-p.x)/rd.x,ty=((rd.y>0.?H:0.)-p.y)/rd.y,tz=D/rd.z,t=min(tx,min(ty,tz));
 vec3 q=vec3(p,0.)+rd*t,c;vec3 lm=lampOf(k);float dl=length(q-vec3(w*.5,H-.2,D*.5)),li=1.75/(1.+.2*dl*dl),em=0.;
 if(t==tz||t==tx){c=goods(k,vec2(t==tz?q.x:q.z+5.,q.y),id,far);if(q.y<.42)c=vec3(.09,.045,.025);}
 else if(rd.y>0.){c=vec3(.55,.5,.44);em=step(abs(q.x-w*.5),.06)*step(abs(q.z-D*.5),.8)*3.;}
 else c=mix(vec3(.42,.36,.30),vec3(.24,.19,.16),mod(floor(q.x/.45)+floor(q.z/.45),2.));
 c=c*li*lm+em;
 float t3=2.05/rd.z;if(t3<t){vec2 h=p+rd.xy*t3-vec2(w*(.34+.32*h11(id*5.)),0.);h.x+=.03*sin(uT*.9+id*40.);
  float bd=max(abs(h.x)-.23+.5*max(h.y-1.36,0.),h.y-1.5),hd=length((h-vec2(0.,1.62))/vec2(.1,.13))-1.;
  if(hd<0.)c=(h.y>1.66?vec3(.03,.02,.02):vec3(.34,.18,.10))*1.1*lm;else if(bd<0.&&h.y>.0)c=mix(cloth(h11(id*9.)),vec3(.62,.58,.50),.55)*.8*lm;}
 float t1=1.05/rd.z;vec2 a=p+rd.xy*t1;float in1=step(.12,a.x)*step(a.x,w-.12);
 if(rd.y<0.){float t2=(.98-p.y)/rd.y;vec3 b=vec3(p,0.)+rd*t2;if(t2>0.&&t2<t&&b.z>1.05&&b.z<1.65&&b.x>.12&&b.x<w-.12)c=vec3(.62,.60,.56)*lm*1.3;}
 if(t1<t&&in1>.5&&a.y<.98){c=a.y>.92?vec3(.62,.60,.55)*lm:a.y>.12?goods(k,vec2(a.x+3.,(a.y-.12)*1.05),id+3.,far)*lm*1.35+vec3(.02):vec3(.07,.05,.04);}
 float t0=.32/rd.z;vec2 g=p+rd.xy*t0;if(k!=1&&k!=3&&t0<t&&g.y>1.98&&g.y<2.6&&g.x>0.&&g.x<w){vec2 e=vec2(g.x/.2,(g.y-1.98)/.155),i=floor(e),f=fract(e);if(h11(i.x+id*13.)>.42&&abs(f.x-.5)<.34&&f.y>.1)c=cloth(h11(i.x*3.+id))*(1.+.9*step(.55,f.y))*lm*1.25;}
 return c;}
vec3 home(vec2 p,vec3 rd,float w,float id,float on){
 const float H=3.05,D=3.6;float tx=((rd.x>0.?w:0.)-p.x)/rd.x,ty=((rd.y>0.?H:0.)-p.y)/rd.y,tz=D/rd.z,t=min(tx,min(ty,tz));vec3 q=vec3(p,0.)+rd*t;
 vec3 lm=id>.82?vec3(.70,.90,1.12):vec3(1.12,.70,.36);
 vec3 wl=mix(vec3(.52,.42,.30),.36+.24*cos(6.283*(h11(id*19.)+vec3(0.,.33,.67))),.55),c=wl;
 if(t==tz){vec2 a=abs(q.xy-vec2(w*.62,1.95))-vec2(.28,.36);float d=max(a.x,a.y);if(d<0.)c=d>-.05?vec3(.2,.1,.04):vec3(.75,.28,.1);if(q.x<w*.34&&q.y<1.95)c=vec3(.24,.13,.07)*(abs(fract(q.x/(w*.17))-.5)>.46?.4:1.);}
 else if(t!=tx)c=rd.y>0.?vec3(.72,.68,.62):vec3(.30,.22,.18);
 float dl=length(q-vec3(w*.5,H-.35,D*.5));c*=lm*1.6/(1.+.24*dl*dl);
 float fz=length((q-vec3(w*.5,H,D*.45)).xz);if(t==ty&&rd.y>0.&&fz<.62&&fract(atan(q.x-w*.5,q.z-D*.45)*.4775+uT*2.2)<.28)c*=.35;
 float t2=1.5/rd.z;if(h11(id*23.)>.72&&t2<t){vec2 h=p+rd.xy*t2-vec2(w*.5+.16*sin(uT*.35+id*30.),0.);float hd=length((h-vec2(0.,1.6))/vec2(.1,.13))-1.;if(hd<0.||(abs(h.x)<.22-.4*max(h.y-1.3,0.)&&h.y<1.46))c=vec3(.09,.05,.05);}
 float t1=.1/rd.z;vec2 g=p+rd.xy*t1;float cw=w*(.14+.2*h11(id*41.)),e=min(g.x,w-g.x);if(e<cw+w*.12)c=mix(cloth(h11(id*3.)),vec3(.5,.36,.24),.35)*(.6+.4*sin(g.x*46.))*mix(.22,.95,on);
 return on>.5?c:c*.06;}
void main(){
 vec2 gx=vec2(dFdx(vL.x),dFdx(vL.y)),gy=vec2(dFdy(vL.x),dFdy(vL.y)),gz=vec2(dFdx(vL.z),dFdy(vL.z));
 vec3 v=normalize(vW-uCam),n=vN;float dist=length(vW-uCam),far=smoothstep(RM*.4,RM,dist),W=vB.x,H=vB.y,s=vB.w,u=vL.x,y=vL.y;bool front=vLN.z>.5,side=abs(vLN.x)>.5,top=vLN.y>.5;
 vec2 tu=(top?vW.xz:vec2(front?u:vL.z+(side?0.:u),y))*.5;vec4 ta=texture(uTA,vec3(tu,1.)),tb=texture(uTB,vec3(tu,1.));vec3 mc=texture(uTB,vec3(vW.xz*.045+vW.y*.031,13.)).rgb;ta.rgb*=ta.rgb;
 vec3 wall=paint(s);wall*=wall*mix(1.,(ta.r*.5+ta.g*.35+ta.b*.15)*4.,.62)*(.72+.56*mc.r);
 float gr=vn(vec2(u*1.6+s*9.,y*.22+s))*.6+vn(vec2(u*5.,y*1.4+s*3.))*.4;wall*=.66+.5*gr;
 vec3 a=wall,e=vec3(0.);float gl=0.,ro=.86,ao=tb.a,bp=1.;float day=1.-uNt;
 if(front){
  float fl=floor(y/FH),fy=y-fl*FH;vec3 rd=vec3(v.x*vY.x-v.z*vY.y,v.y,-dot(v,n));rd=vec3(mix(rd.xy,vec2(1e-4),lessThan(abs(rd.xy),vec2(1e-4))),max(rd.z,1e-3)); /* never exactly straight on: that divides by zero and leaves a burning white dot */
  if(fl<.5&&vK.y>.5){
   float ns=max(1.,floor(W/3.6+.5)),sw=W/ns,si=floor(u/sw),su=u-si*sw,id=h11(s*31.+si*7.3);
   float sg=(vK.x>-.5)?vK.x:1.+floor(h11(s*13.+si*3.7)*14.99);int k=KIND[int(sg)];vec3 lm=lampOf(k);
   if(vK.x>-.5){ns=1.;}
   if(y>2.6&&y<3.26&&su>.06&&su<sw-.06){vec2 z=vec2(sw-.12,.66);vec3 t=board(uKS,sg,vec2(su-.06,y-2.6)/z,gx/z,gy/z);a=t*.8;e=t*mix(.05,.6+.3*h11(id*3.),uNt);ro=.5;bp=0.;}
   else if(y<2.54&&su>.1&&su<sw-.1){bp=0.;
    if(h11(id*77.)>.9&&sg>.5){float r=abs(fract(y*7.)-.5);a=mix(vec3(.12,.16,.2),vec3(.2,.1,.08),step(.5,h11(id)))*(.5+r);ro=.5;}
    else{a=vec3(0.);ro=.5;e=(dist<RM?shop(vec2(su,y),rd,sw,id,k,far):AVG[k]*lm*(1.3-.3*y))*mix(.62,.95,uNt);}}
   else a=wall*.8;
   a*=.55+.45*smoothstep(0.,.5,y);
  }else if(y<H-1.05){
   float nb=max(1.,floor(W/2.5+.5)),bw=W/nb,bi=floor(u/bw),bu=u-bi*bw,id=h21(vec2(bi*3.+s*57.,fl*5.+1.));bool dr=fl<.5?bi==floor(nb*.5):h11(s*3.3+fl*1.7)>.66;
   vec2 c=vec2(bw*.5,dr?1.2:1.62),hs=vec2(dr?.5:.64,dr?1.18:.74),q=abs(vec2(bu,fy)-c)-hs;float d=max(q.x,q.y),on=step(mix(.72,.4,uNt),id);
   vec3 fr=h11(s*5.)>.5?vec3(.05,.16,.13):vec3(.20,.09,.04);
   if(d<0.){bp=0.;if(d>-.055||abs(bu-c.x)<.022||(dr&&fl<.5)){a=fr*(dr&&fl<.5?.5+.6*step(.08,abs(fract(fy*1.1)-.5)):1.);ro=.6;}
     else{a=vec3(0.);e=(dist<RM?home(vec2(bu,fy),rd,bw,id,on):on>.5?vec3(.30,.17,.08):vec3(.01))*mix(.5,.8,uNt);gl=1.;}
     float b=smoothstep(.030,.012,abs(fract((bu-c.x)/.15+.5)-.5)*.15)+smoothstep(.022,.01,abs(fract(fy/.48)-.5)*.48);b=min(b,1.)*(1.-far)*(dr?.0:1.);a=mix(a,fr*.7,b);e*=1.-b*.92;}
   else if(d<.085)a=wall*1.35;
   if(bu>c.x-hs.x-.12&&bu<c.x+hs.x+.12&&fy>c.y+hs.y+.06&&fy<c.y+hs.y+.2)a=wall*1.25;
   a*=1.-.4*smoothstep(FH-.4,FH-.06,fy);if(fy<.1)a=wall*1.3;
   a*=1.-.35*smoothstep(.25,.0,abs(bu-c.x)-hs.x)*smoothstep(c.y-hs.y,c.y-hs.y-.9,fy)*vn(vec2(bu*9.,s));
  }else{float t=y-(H-1.05);a=t>.86?wall*1.35:wall*(.75+.25*step(.2,fract(u/.42))*step(.18,t)*step(t,.7));}
  if(abs(u-.24)<.05&&y>3.4){a=vec3(.04);ro=.5;}
  a*=.5+.5*smoothstep(0.,.35,min(u,W-u));
 }else if(!top){vec2 b=vec2(side?vL.z:u,y),bk=vec2(b.x/.46+.5*floor(b.y/.17),b.y/.17),bf=abs(fract(bk)-.5);vec3 brick=mix(vec3(.21,.085,.05)*(.65+.7*h21(floor(bk))),vec3(.20,.17,.14),mix(step(.44,max(bf.x*.98,bf.y)),.25,far))*(.6+.6*mc.r);a=mix(wall,brick,smoothstep(.56,.60,vn(b*.55+s)*.55+vn(b*1.9+s)*.3+vn(b*5.)*.15));
  if(side&&vK.y>.5&&H>8.&&vB.z>7.){float id=1.+floor(h11(s*2.3)*14.99),aw=6.2;vec2 z=vec2(aw,aw/3.4);vec2 q=vec2(vLN.x>0.?b.x-.6:aw+.6-b.x,y-3.9)/z;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float k=.88*(.45+.55*smoothstep(.2,.42,vn(b*2.6+s)));float sg=vLN.x>0.?1.:-1.;vec3 t=board(uKS,id,q,vec2(sg*gz.x,gx.y)/z,vec2(sg*gz.y,gy.y)/z);a=mix(a,t*(.65+.5*gr),k);}}
  a*=.6+.4*smoothstep(-.05,.9,y+mc.b*.5);
 }else a=mix(vec3(.20,.18,.16),wall*.55,.3)*(.6+.8*mc.r)*(.7+.6*step(.06,min(min(u,W-u),min(vL.z,vB.z-vL.z))));
#ifndef LITE
 if(bp>.5)n=bump(n,vW,tu,(tb.xy*2.-1.)*1.1);
#endif
 vec3 c=shade(a,ro,0.,n,vW,ao,0.);
 if(gl>.5){vec3 r=reflect(v,vN);float f=.05+.6*pow(clamp(1.-dot(vN,-v),0.,1.),4.);e=mix(e,skyCol(vec3(r.x,abs(r.y),r.z)),f*.7);}
 o=vec4(min(fogIt(c+e,vW),vec3(40.)),1.);}`];
S.kbd=[KBV+`void main(){vec3 l;gl_Position=uVP*vec4(kpos(l),1.);}`,`void main(){}`];
// balconies, awnings, AC boxes, boards, lane paint: one box, many copies
const KPV=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 q0;layout(location=3)in vec4 q1;layout(location=4)in vec4 q2;layout(location=5)in vec2 q3;uniform mat4 uVP;
vec3 kpos(out vec3 p){p=vec3(aP.x,aP.y,aP.z+.5);vec3 w=p*q1.xyz;w.y+=q1.w*(.5-p.z);return vec3(q0.x+w.x*q3.x+w.z*q3.y,q0.y+w.y,q0.z-w.x*q3.y+w.z*q3.x);}\n`;
S.kp=[KPV+`out vec3 vW,vN,vP,vLN;flat out vec4 vC,vK;void main(){vW=kpos(vP);vLN=aN;vN=vec3(aN.x*q3.x+aN.z*q3.y,aN.y,-aN.x*q3.y+aN.z*q3.x);vC=q2;vK=vec4(q0.w,q1.xyz);gl_Position=uVP*vec4(vW,1.);}`,
LIT+HASH+`in vec3 vW,vN,vP,vLN;flat in vec4 vC,vK;uniform sampler2DArray uTB;uniform sampler2D uKS;out vec4 o;
void main(){vec2 qx=dFdx(vP.xy),qy=dFdy(vP.xy);vec3 n=vN,a=vC.rgb,e=vec3(0.);a*=a;float k=vK.x,al=abs(vLN.x)>.5?vP.z*vK.w:vP.x*vK.y,ro=.7;
 if(k==1.){float b=abs(fract(al*7.)-.5);if(vP.y<.9&&b<.33)discard;ro=.5;}
 if(k==2.&&vLN.z>.5){float r=length(vec2(vP.x*vK.y+.12,(vP.y-.5)*vK.z));a*=r<.2?.18+.5*step(.5,fract(r*22.)):1.;}
 if(k==3.){a=mix(a,vec3(.8,.74,.62),step(.5,fract(al*1.6)));a*=.7+.3*step(.12,vP.y);ro=.95;}
 if(k==4.){a*=.6+.5*step(.2,fract(vW.y*7.));ro=.9;}
 if(k==5.)e=a*mix(.25,3.,uNt);
 if(k==6.&&abs(vLN.z)>.5){vec2 q=vec2(.5+vP.x*sign(vLN.z),vP.y);float sg=sign(vLN.z);vec3 t=board(uKS,vC.a,q,vec2(sg*qx.x,qx.y),vec2(sg*qy.x,qy.y));a=t*.85;e=t*uNt*.55;ro=.45;}
 if(k==7.){a*=.55+.6*texture(uTB,vec3(vW.xz*.6,13.)).r;ro=.8;}
 if(k==8.){a=mix(vec3(.62,.42,.02),vec3(.02),step(.5,fract((vP.x*vK.y+vP.y*vK.z)*2.2)));ro=.5;}
 vec3 c=shade(a,ro,0.,n,vW,1.,k==3.?.35:0.);o=vec4(fogIt(c+e,vW),1.);}`];
S.kpd=[KPV+`void main(){vec3 l;gl_Position=uVP*vec4(kpos(l),1.);}`,`void main(){}`];
// everything with a shape: animals, vehicles, train, landmarks. Legs and tails move on the graphics chip
const KMV=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in vec2 aM;layout(location=4)in vec4 i0;layout(location=5)in vec4 i1;layout(location=6)in vec4 i2;layout(location=7)in vec4 i3;
uniform mat4 uVP;uniform float uKT;uniform int uKind;uniform vec4 uPiv;
void rx(inout vec3 p,inout vec3 n,float y,float z,float a){float c=cos(a),s=sin(a);mat2 m=mat2(c,s,-s,c);p.yz=m*(p.yz-vec2(y,z))+vec2(y,z);n.yz=m*n.yz;}
vec3 kpos(out vec3 n){vec3 p=aP;n=aN;float pt=aM.x,ph=i1.x,am=i1.y;
 if(uKind==2){float sit=step(.5,i1.w)*step(i1.w,1.5),eat=step(1.5,i1.w);
  if(pt>10.5&&pt<14.5){bool fr=pt<12.5;float s=(pt==11.||pt==14.)?1.:-1.;
   if(sit>.5){p.y=.05+p.y*.16;p.x*=1.35;p.z+=fr?.2:.25;}else{float z0=fr?uPiv.y:uPiv.z;if(p.y<uPiv.x*.52)rx(p,n,uPiv.x*.52,z0,max(0.,-cos(ph)*s)*am*(fr?1.2:-.5));rx(p,n,uPiv.x,z0,sin(ph)*s*am);}}
  else if(pt==15.)rx(p,n,uPiv.x*1.2,uPiv.y+.1,sin(uKT*1.1+ph)*.05+eat*.95+sin(ph*2.)*am*.1);
  else if(pt==16.){float k=uPiv.x*1.35-p.y;p.x+=sin(uKT*(2.4+uPiv.w*6.)+ph)*(uPiv.w>.5?.12*step(uPiv.x*1.25,p.y):k*.28);}
  if(sit>.5&&(pt<10.5||pt>14.5))p.y-=uPiv.x*.62;}
 p*=i1.z;float c=cos(i0.w),s=sin(i0.w);n=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+i0.xyz;}\n`;
S.km=[KMV+`out vec3 vW,vN,vC;flat out float vS;void main(){vW=kpos(vN);float sl=aM.y;vec3 k=sl<.5?aC:sl<1.5?aC*i2.rgb:sl<2.5?aC*i3.rgb:aC;vC=sl>3.5?k:k*k;vS=sl;gl_Position=uVP*vec4(vW,1.);}`,
LIT+`in vec3 vW,vN,vC;flat in float vS;uniform sampler2DArray uTA,uTB;uniform float uRo;out vec4 o;
void main(){vec3 n=normalize(vN),v=normalize(uCam-vW),a=vC,e=vec3(0.);if(dot(n,v)<0.)n=-n;float ro=uRo;if(vS>4.5){a=vC*.35;ro=.08;}else if(vS>3.5){e=vC*mix(.10,1.7,uNt);a*=a*.7;}
 else if(uRo>.84){vec3 w=abs(n);vec2 q=(w.y>.6?vW.xz:w.x>w.z?vW.zy:vW.xy)*.5;vec4 t=texture(uTA,vec3(q,1.));t.rgb*=t.rgb;vec3 mc=texture(uTB,vec3(vW.xz*.045+vW.y*.031,13.)).rgb;a*=mix(1.,(t.r*.5+t.g*.35+t.b*.15)*4.,.42)*(.74+.5*mc.r)*(.65+.35*smoothstep(-.05,.9,vW.y));}
 vec3 c=shade(a,ro,0.,n,vW,1.,0.);o=vec4(fogIt(c+e,vW),1.);}`];
S.kmd=[KMV+`void main(){vec3 n;gl_Position=uVP*vec4(kpos(n),1.);}`,`void main(){}`];
// the ground: one flat sheet. A small picture says how far every spot is from the edge of the road
S.kg=[`layout(location=0)in vec2 aQ;uniform mat4 uVP;out vec3 vP;void main(){vP=vec3(aQ.x,0.,aQ.y);gl_Position=uVP*vec4(vP,1.);}`,
LIT+`in vec3 vP;uniform sampler2DArray uTA,uTB;uniform highp sampler2D uKG;out vec4 o;
void main(){vec4 m=texture(uKG,(vP.xz+vec2(184.,352.))/368.);float d=m.r,park=smoothstep(.45,.55,m.g),gali=smoothstep(.4,.6,m.b);vec2 p=vP.xz;
 vec3 mc=texture(uTB,vec3(p*.045,13.)).rgb,m2=texture(uTB,vec3(p*.013+.3,13.)).rgb;float road=1.-smoothstep(-.04,.04,d);
 float ly=road>.5&&gali<.5?10.:park>.5?3.:0.;vec2 uv=ly>9.?p*.7:ly>2.?p*.35:p*.62;vec4 a=texture(uTA,vec3(uv,ly)),b=texture(uTB,vec3(uv,ly));a.rgb*=a.rgb;float L=(a.r*.5+a.g*.35+a.b*.15)*4.;
 vec4 dt=texture(uTA,vec3(p*.35,3.));dt.rgb*=dt.rgb;float DL=(dt.r*.5+dt.g*.35+dt.b*.15)*4.;vec3 dust=vec3(.36,.27,.18)*DL;
 vec3 asph=vec3(.185,.176,.168)*(.55+.45*L)*(.72+.55*mc.r);float patchy=smoothstep(.60,.64,m2.g)*.4;asph*=1.-patchy;
 float dst=smoothstep(-1.9,-.05,d)*(.35+.75*mc.g)+smoothstep(.52,.80,mc.g)*.30;asph=mix(asph,dust*.8,clamp(dst,0.,.85));
 float ln=smoothstep(.05,.02,abs(d+.36))*smoothstep(.30,.52,mc.b+mc.r*.3)*(1.-gali);asph=mix(asph,vec3(.62,.60,.54),ln*.75);
 vec3 pav=mix(vec3(.40,.34,.27),vec3(.34,.31,.28),m2.r)*L*(.68+.62*mc.r);pav=mix(pav,dust,max(smoothstep(.55,.8,mc.g)*.6,smoothstep(3.4,4.8,d)));
 float st=step(.5,fract(dot(p,vec2(.74,.67))*.62));vec3 kerb=mix(vec3(.72,.52,.06),vec3(.05,.05,.05),st)*(.55+.5*mc.r);
 vec3 grass=mix(vec3(.13,.17,.045),vec3(.25,.21,.09),smoothstep(.35,.7,mc.g))*L;
 vec3 al=mix(pav,mix(asph,pav*.72,gali),road);if(gali<.5&&d>.04&&d<.27)al=kerb;al=mix(al,grass,park);al*=1.-.45*smoothstep(-.22,-.02,d)*road*(1.-gali);
 float ro=clamp(.9*(.55+.9*b.b),.1,1.),w=smoothstep(.60,.70,mc.g*.7+m2.b*.35)*road;al*=1.-.45*w;ro=mix(ro,.14,w);
 vec3 N=vec3(0.,1.,0.);
#ifndef LITE
 N=bump(N,vP,uv,(b.xy*2.-1.)*(1.-w*.8));
#endif
 vec3 c=shade(al,ro,0.,N,vP,b.a,0.);c+=al*vec3(1.5,.86,.40)*uNt*(1.-park)*(1.-gali)*.55*smoothstep(-4.,2.3,d)*smoothstep(3.6,2.6,d);
 o=vec4(fogIt(c,vP),1.);}`];
S.kl=[`layout(location=0)in vec3 aP;uniform mat4 uVP;out vec3 vP;void main(){vP=aP;gl_Position=uVP*vec4(aP,1.);}`,SKY+`in vec3 vP;out vec4 o;void main(){o=vec4(fogIt(vec3(.018),vP),1.);}`];
// ---- the city, built once at start
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const BOARDS=[['ठाकुर जी स्वीट्स','Thakur Ji Sweets','#7d0f1e','#ffd879'],['ज्वेलर्स','Jewellers','#2b0b10','#ffcf6a'],['साड़ी','Sarees','#a3164f','#ffe9f1'],['मेडिकल स्टोर','Medical Store','#f1f6f0','#0c7a48'],['चाय','Chai','#f0b41c','#5b1409'],['चाट भण्डार','Chaat Bhandar','#d5301a','#fff1bf'],['मोबाइल रिपेयर','Mobile Repair','#0c4cb0','#ffffff'],['बुक डिपो','Book Depot','#0d6a50','#ffffff'],['बर्तन','Bartan Store','#d3d6da','#8c1420'],['लस्सी','Lassi','#fff1d6','#c33f0a'],['टेलर्स','Tailors','#3a2a6c','#ffe6a3'],['जूते','Shoes','#f3c41c','#191919'],['फोटो स्टूडियो','Photo Studio','#101826','#86d6ff'],['पान','Paan','#12522c','#fde58a'],['कपड़ा','Cloth House','#8b1c62','#ffe2f3'],['इलेक्ट्रॉनिक्स','Electronics','#0a3990','#ffe24f'],
 ['कानपुर सेन्ट्रल','Kanpur Central','#f2c31b','#141414'],['घंटाघर','Ghantaghar','#0b4aa0','#ffffff'],['बिरहाना रोड','Birhana Road','#0b4aa0','#ffffff'],['माल रोड','The Mall Road','#0b4aa0','#ffffff'],['हैल्सी रोड','Halsey Road','#0b4aa0','#ffffff'],['मेस्टन रोड','Meston Road','#0b4aa0','#ffffff'],['शिवाला रोड','Shiwala Road','#0b4aa0','#ffffff'],['सरसैया घाट रोड','Sarsaiya Ghat Road','#0b4aa0','#ffffff'],['पी बी रोड','PB Road','#0b4aa0','#ffffff'],['सरसैया घाट','Sarsaiya Ghat','#8c2a10','#ffe7a8'],['नाना राव पार्क','Nana Rao Park','#1c5a2c','#fff6cf'],['फूल बाग','Phool Bagh','#1c5a2c','#fff6cf'],['ग्रीन पार्क','Green Park','#0d4a2a','#ffffff'],['ज़ेड स्क्वायर','Zed Square','#14161c','#ff4a3a'],['नयागंज','Metro \u00b7 Nayaganj','#1657a8','#ffffff'],['बड़ा चौराहा','Metro \u00b7 Bada Chauraha','#1657a8','#ffffff'],['नवीन मार्केट','Metro \u00b7 Naveen Market','#1657a8','#ffffff'],['कानपुर संग्रहालय','Kanpur Museum','#5a1f14','#ffe7b8'],['क्राइस्ट चर्च','Christ Church','#e9dfc6','#4a2016'],['कानपुर','Ghat Zero','#d8531a','#fff4d6']];
const cube=()=>{const v=[],F=[[[0,0,1],[[-.5,0,0],[.5,0,0],[.5,1,0],[-.5,1,0]]],[[-1,0,0],[[-.5,0,-1],[-.5,0,0],[-.5,1,0],[-.5,1,-1]]],[[1,0,0],[[.5,0,0],[.5,0,-1],[.5,1,-1],[.5,1,0]]],[[0,1,0],[[-.5,1,0],[.5,1,0],[.5,1,-1],[-.5,1,-1]]],[[0,0,-1],[[.5,0,-1],[-.5,0,-1],[-.5,1,-1],[.5,1,-1]]],[[0,-1,0],[[-.5,0,-1],[.5,0,-1],[.5,0,0],[-.5,0,0]]]];for(const[n,q]of F)for(const i of[0,1,2,0,2,3])v.push(...q[i],...n);return new Float32Array(v)};
const VB=(d,u)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,u||gl.STATIC_DRAW);return b};
const at=(i,n,st,of,dv)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,st*4,of*4);gl.vertexAttribDivisor(i,dv||0)};
const SPOT={};K.types=SPOT;                       // name -> {vao, n, list}
const kind=(name,mesh,k,o={})=>{const d=new Float32Array(mesh.v),n=d.length/11,vao=gl.createVertexArray();gl.bindVertexArray(vao);VB(d);at(0,3,11,0);at(1,3,11,3);at(2,3,11,6);at(3,2,11,9);const ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,64*64,gl.DYNAMIC_DRAW);for(let i=0;i<4;i++)at(4+i,4,16,i*4,1);gl.bindVertexArray(null);let r=0;for(let i=0;i<d.length;i+=11)r=Math.max(r,Math.hypot(d[i],d[i+1],d[i+2]));return SPOT[name]={name,vao,ib,n,k,r,ro:o.ro??.5,piv:o.piv||[0,0,0,0],far:o.far||95,big:o.big||0,list:[],buf:new Float32Array(64*16)}};
const spot=(name,x,z,yaw=0,o={})=>{const i={x,y:o.y||0,z,yaw,ph:o.ph||0,am:o.am||0,sc:o.sc||1,ty:o.ty||0,a:o.a||[1,1,1],b:o.b||[1,1,1],mv:!!o.mv};SPOT[name].list.push(i);return i};
const PR=[],LN=[];K.props=PR;
const prop=(x,y,z,yaw,sx,sy,sz,c,k=0,sl=0,sg=0)=>{PR.push([x,y,z,k,sx,sy,sz,sl,c[0],c[1],c[2],sg,Math.cos(yaw),Math.sin(yaw)])};
const wire=(a,b,sag)=>{let p=null;for(let i=0;i<=7;i++){const t=i/7,q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t];if(p)LN.push(...p,...q);p=q}};
const CLOTH=['#b3261e','#d9771a','#0f6b5c','#1d4f9c','#a01c60','#5f7f26','#cbb27a','#7a1e2c','#e0b02c'].map(hex);

K.build=()=>{const PI=Math.PI;W.GZ=352;LIM.z0=-329.4;/* the match server (server/src/index.js) drops moves beyond -330 */Object.assign(MV,{f:-1,s:368,cz:-168,h:368});
  K.plan();const R1=K.R,r=(a,b)=>a+R1()*(b-a),pk=a=>a[Math.floor(R1()*a.length)],occ=K.occ,id=K.id,B=K.B;
  buildPieces();
  // ---- models
  const V={ro:.45};kind('auto',autoR(),0,V);kind('erick',eRick(),0,V);kind('car',car(),0,{ro:.32});kind('bike',bikeP(),0,V);kind('thela',thelaP(),0,{ro:.8});
  kind('cow',cow(),2,{ro:.8,piv:[.88,.46,-.62,0]});kind('dog',dog(),2,{ro:.8,piv:[.4,.18,-.2,1],far:60});
  const G={ro:.86,far:400,big:1};for(const[n,f]of[['tower',tower],['bridge',bridge],['station',station],['church',church],['zmall',zmall],['museum',museum],['metrob',metroBox],['stadium',stadium],['gate',gate]])kind(n,f(),3,G);
  kind('loco',loco(),3,{ro:.5,far:400});kind('coach',coach(),3,{ro:.5,far:400});
  for(const[n,rr]of[['isle1',RB[1].r],['isle2',RB[2].r]]){const m=new Mesh;m.cyl([0,0,0],[0,.3,0],rr,rr-.06,30,[.8,.62,.1],{cols:[[.86,.64,.08],[.86,.64,.08],[.06,.06,.06]]}).cyl([0,.28,0],[0,.36,0],rr-.35,rr-.4,24,[.16,.30,.09]);kind(n,m,3,{ro:.86,far:200})}

  // ---- where two streets meet nothing may stand in the way
  const jn=new Uint8Array(NX*NZ),own=new Int16Array(NX*NZ);
  K.all.forEach((d,k)=>{for(let i=0;i<d.l.length;i+=1)for(let a=-d.w[1];a<=d.w[1];a+=.5)for(let b=-d.w[1];b<=d.w[1];b+=.5)if(a*a+b*b<=d.w[1]*d.w[1]){const c=id(d.l[i][0]+a,d.l[i][1]+b);if(c<0)continue;if(own[c]&&own[c]!==k+1)jn[c]=1;else own[c]=k+1}});
  for(const c of RB)for(let a=-c.o-1;a<=c.o+1;a+=.5)for(let b=-c.o-1;b<=c.o+1;b+=.5)if(a*a+b*b<(c.o+1)*(c.o+1)){const i=id(c.x+a,c.z+b);if(i>=0)jn[i]=1}
  K.jn=jn;
  const used=[[4,-70,2.5]],free=(x,z,q)=>{for(let a=-1;a<=1;a+=1)for(let b=-1;b<=1;b+=1){const c=id(x+a*q,z+b*q);if(c<0||occ[c]!==-1||jn[c])return false}for(const u of used)if(hyp(u[0]-x,u[1]-z)<u[2]+q)return false;return true},take=(x,z,q)=>used.push([x,z,q]);
  const SD=(d,i,sd,off)=>{const L=d.l,n=L.length,a=L[clamp(i-3,0,n-1)],b=L[clamp(i+3,0,n-1)],q=L[clamp(i,0,n-1)],l=hyp(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;return{x:q[0]-uz*sd*off,z:q[1]+ux*sd*off,ux,uz,nx:-uz*sd,nz:ux*sd}};
  K.side=SD;
  if(K.shop)take(K.shop.x+K.shop.s*2.6,K.shop.z+K.shop.c*2.6,3.9);

  // ---- houses: colliders, then everything that sticks out of them
  const hp=(b,lx,y,lz,sx,sy,sz,c,k,sl,sg,ry=0)=>prop(b.x+lx*b.c+lz*b.s,y,b.z-lx*b.s+lz*b.c,b.yaw+ry,sx,sy,sz,c,k,sl,sg);
  const hw=(b,lx,lz)=>[b.x+lx*b.c+lz*b.s,b.z-lx*b.s+lz*b.c];
  for(const b of B){if(b.hero)continue;if(b.ghar){put(b.ghar,b.x-b.s*4.25,b.z-b.c*4.25,b.yaw,{lod:26});take(b.x+b.s*1.5,b.z+b.c*1.5,2);continue}
    if(b.back&&b.W>10)continue;box(b.x-b.s*b.D/2,b.z-b.c*b.D/2,b.W/2,b.D/2,0,b.H,b.yaw,'plaster',b.W>3?{big:1}:{});if(b.back){if(b.W>6&&R1()<.5)hp(b,r(-2,2),b.H,-r(2,5),1.1,1.2,1.1,R1()<.6?[.12,.12,.13]:[.75,.75,.72]);continue}
    const w=b.W,g=b.k==='gali',ns=Math.max(1,Math.floor(w/3.6+.5)),sw=w/ns,mine=b.sign===0;
    if(b.shop&&!mine)for(let i=0;i<ns;i++){const lx=-w/2+(i+.5)*sw;if(R1()<.5)hp(b,lx,2.16,g?.36:.62,sw-.3,.05,g?.72:1.24,pk(CLOTH),3,g?.26:.40);if(R1()<.42){const cx=lx+r(-.8,.8),sx=r(.5,1),h=r(.3,.48);hp(b,cx,0,.34,sx,h,.5,pk([[.43,.29,.16],[.21,.33,.44],[.48,.42,.31]]),4)}if(R1()<.3&&b.fl>1)hp(b,lx,3.45,.6,1.05,.64,.07,[1,1,1],6,0,1+Math.floor(R1()*15),PI/2)}
    for(let f=1;f<b.fl;f++){const y=f*3.3;if(!(mine&&f>1)&&R1()<(g?.28:.62)&&w>3.4){const bw=w*r(.55,.95),lx=r(-.5,.5)*(w-bw),dp=g?.55:.9,col=pk([[.18,.29,.27],[.35,.18,.11],[.25,.25,.29],[.63,.54,.31]]);hp(b,lx,y-.1,dp/2,bw,.13,dp,[.62,.56,.48]);hp(b,lx,y,dp-.02,bw,.92,.05,col,1);for(const s of[1,-1])hp(b,lx+s*bw/2,y,dp/2,.05,.92,dp-.04,col,1);if(R1()<.55)hp(b,lx+r(-.3,.3)*bw,y+.3,dp+.03,r(.5,1.1),.8,.03,pk(CLOTH))}
      if(R1()<.42&&!mine)hp(b,(R1()<.5?1:-1)*w*.43,y+.35,.2,.82,.56,.36,[.86,.84,.78],2)}
    if(R1()<.7)hp(b,r(-1,1),b.H,-r(1.4,Math.max(1.6,b.D-1.6)),1.1,1.25,1.1,R1()<.6?[.1,.1,.11]:[.75,.75,.72]);
    if(mine){hp(b,0,6.75,.14,w*.94,1.25,.14,[1,1,1],6,0,0);hp(b,0,3.45,.5,1.2,.75,.08,[1,1,1],6,0,0,PI/2);hp(b,0,2.1,.8,w-.1,.05,1.6,[.62,.08,.12],3,.46);for(let i=0;i<14;i++){const[x,z]=hw(b,-w/2+(i+.5)*w/14,1.75);W.glows.push({x,y:2.08,z,c:[2.6,1.5,.5],s:.1})}for(const s of[1,-1]){const[x,z]=hw(b,s*w*.36,2.2);BP('Wooden_Bench',x,z,b.yaw,{lod:22});take(x,z,1)}const[lx,lz]=hw(b,0,1.8);lamp(lx,2.6,lz,10,[17,10.5,4.2],[2.4,1.5,.6],.3)}
  }
  // ---- landmarks
  const hb=(h,lx,lz,hx,hz,y0,y1,m='plaster',o={})=>box(h.x+lx*h.c+lz*h.s,h.z-lx*h.s+lz*h.c,hx,hz,y0,y1,h.yaw,m,o);
  for(const q of B){if(!q.hero)continue;const h=q.hero,t=h.t,H={...q,yaw:h.yaw};
    if(t==='station'){spot('station',h.x,h.z,h.yaw);hb(H,0,-6,18.6,6,0,8.6,'plaster',{big:1});hb(H,0,-4.4,5.2,5.2,0,13.2,'plaster');hp(H,0,8.9,.95,8.8,1.3,.14,[1,1,1],6,0,16);for(let i=-3;i<=3;i++){const[x,z]=hw(H,i*5.4,1);lamp(x,3.6,z,10,[15,10,5],[2.3,1.5,.7],.3)}}
    if(t==='mall'){spot('zmall',h.x,h.z,h.yaw);hb(H,0,-6,7.6,6,0,15,'metal',{big:1});hp(H,-1.6,12.6,.5,6.4,1.3,.12,[1,1,1],6,0,29)}
    if(t==='church'){spot('church',h.x,h.z,h.yaw);hb(H,0,-4,3.4,3.2,0,6.5,'plaster',{big:1});hb(H,0,-1.1,1.5,1.15,0,10.5);hp(H,-3.3,.6,.35,1.7,.75,.08,[1,1,1],6,0,34)}
    if(t==='museum'){spot('museum',h.x,h.z,h.yaw);hb(H,0,-4,6.8,4,0,7.4,'plaster',{big:1});hb(H,0,-1.6,2.1,1.7,0,10);hp(H,0,6.4,.2,3.6,.62,.1,[1,1,1],6,0,33)}
    if(t==='metro'){spot('metrob',h.x,h.z,h.yaw);hb(H,2.2,-1.7,.15,1.7,0,3.2,'metal');hb(H,-2.2,-1.7,.15,1.7,0,3.2,'metal');hb(H,0,-3.3,2.3,.12,0,3.2,'metal');hb(H,0,-1.6,2.5,1.95,3,3.35,'metal');hp(H,0,2.95,.42,3.9,.66,.1,[1,1,1],6,0,h.n==='Nayaganj'?30:h.n==='Bada Chauraha'?31:32);const[x,z]=hw(H,0,-1);lamp(x,2.8,z,8,[8,10,14],[1.6,2,2.6],.25)}
    if(t==='stadium'){spot('stadium',h.x,h.z,h.yaw);hb(H,0,-5,13.5,5,0,7.6,'plaster',{big:1});hp(H,0,4.6,.34,6.6,1.25,.12,[1,1,1],6,0,28);for(const s of[1,-1]){const[x,z]=hw(H,10.8*s,-8);lamp(x,24,z,40,[60,62,66],[4,4,4.2],1.6)}}
    if(t==='temple'){const m=E.mesh[h.m],[x,z]=hw(H,0,-h.D/2),hx=(m.max[0]-m.min[0])/2,hz=(m.max[2]-m.min[2])/2;put(h.m,x,z,h.yaw,{lod:40});if(h.m!=='Temple_Small')box(x,z,hx*.86,hz*.86,0,m.max[1]*.6,h.yaw,'stone',{big:1});const[lx,lz]=hw(H,0,.6);lamp(lx,2.4,lz,9,[13,7,2.2],[2.3,1.2,.35],.35)}
  }
  {const c=RB[0];spot('tower',c.x,c.z,.35);for(const a of[.35,1.135])box(c.x,c.z,4.7,4.7,0,1.02,a,'stone');box(c.x,c.z,2.15,2.15,0,14,.35,'stone');for(let i=0;i<4;i++)lamp(c.x+Math.cos(i*1.571+.35)*2.4,9.8,c.z+Math.sin(i*1.571+.35)*2.4,18,[26,19,10],[1.8,1.4,.8],.8);prop(c.x+5.9,0,c.z+2.6,-1.2,.1,2.6,.1,[.3,.3,.32]);prop(c.x+5.9,2.3,c.z+2.6,-1.2,2.4,.6,.08,[1,1,1],6,0,17)}
  {const c=RB[1];spot('isle1',c.x,c.z);box(c.x,c.z,c.r*.9,c.r*.9,0,.33,0,'stone');put('Chhatri_Stone',c.x,c.z,.5,{y:.3})}
  {const c=RB[2];spot('isle2',c.x,c.z);box(c.x,c.z,c.r*.9,c.r*.9,0,.33,0,'stone');put('Chhatri_Umbrella',c.x,c.z,0,{y:.3});put('Chowki_Platform',c.x,c.z+.1,.2,{y:.3})}
  // the railway: a bridge over the Tatmill side road, with trains that keep running
  spot('bridge',-89.4,-343.2);for(const s of[1,-1])box(-89.4+s*41,-343.2,33,3.2,0,6.2,0,'stone',{big:1});box(-89.4,-343.2,75,3.5,6.15,7.4,0,'metal');
  K.train=[spot('loco',-400,-343.2,PI/2,{y:7.42,mv:1})];for(let i=0;i<5;i++)K.train.push(spot('coach',-400,-343.2,PI/2,{y:7.42,mv:1}));K.tt=8;

  // ---- street furniture. A wire only ends where there really is a wall
  const wall=(d,i,sd)=>{const q=SD(d,i,sd,d.w[1]+.7),c=id(q.x,q.z),o=c<0?0:occ[c];if(o<=0)return null;const b=B[o-1];return b.hero?null:{...SD(d,i,sd,d.w[1]+.05),H:b.ghar?9:b.H}};
  const paints=['#e9e6df','#b3121d','#27466e','#9aa0a6','#1c1c20','#c9b48a','#2f6b4a'].map(hex),ePaint=['#c21f1f','#1557a8','#1c7a45','#d86a12'].map(hex);
  const vbox={auto:[[0,0,.66,1.25,0,1.75]],erick:[[0,0,.6,1.4,0,1.86]],car:[[0,0,.82,1.88,0,.95],[0,-.35,.7,1.05,.95,1.48]],bike:[[0,0,.3,.9,0,.95]],thela:[[0,0,.55,.95,0,1.0]]};
  const park=(n,x,z,yaw,o={})=>{const c=Math.cos(yaw),s=Math.sin(yaw);spot(n,x,z,yaw,{a:n==='erick'?pk(ePaint):pk(paints),b:pk(paints),...o});for(const[dx,dz,hx,hz,y0,y1]of vbox[n])box(x+dx*c+dz*s,z-dx*s+dz*c,hx,hz,y0,y1,yaw,n==='thela'?'wood':'metal')};
  const main=K.all.filter(d=>d.k!=='gali'&&d.k!=='ghat'),chai=[];
  for(const d of main){const L=d.l,n=L.length,wide=d.k==='main'||d.k==='mall';
    // poles with wires on one side, lamps on the other
    let prev=null;for(let i=14;i<n-6;i+=42){let q=null;for(const o of[0,6,-6,12]){const t=SD(d,i+o,1,d.w[0]+.4);if(free(t.x,t.z,.3)){q=t;break}}if(!q){prev=null;continue}put('Electric_Pole',q.x,q.z,Math.atan2(-q.uz,q.ux));take(q.x,q.z,.7);if(prev&&hyp(prev.x-q.x,prev.z-q.z)<34)for(const[o,h]of[[-.6,7.9],[-.2,8.1],[.25,8.05],[.6,7.8]])wire([prev.x+prev.nx*o,h,prev.z+prev.nz*o],[q.x+q.nx*o,h,q.z+q.nz*o],r(.4,1));
      for(let k=0;k<5;k++){const y=r(3.8,8),f=wall(d,i+Math.round(r(-16,16)),k<3?-1:1);if(f&&f.H>4.4)wire([q.x,7.7,q.z],[f.x,Math.min(y,f.H-.5),f.z],r(.2,.9))}prev=q}
    for(let i=32;i<n-6;i+=46){const q=SD(d,i,-1,d.w[0]+.35);if(!free(q.x,q.z,.3))continue;take(q.x,q.z,.6);const y=Math.atan2(-q.nx,-q.nz),hx=q.x-q.nx*1.5,hz=q.z-q.nz*1.5;prop(q.x,0,q.z,y,.13,6.4,.13,[.42,.43,.45]);prop(q.x-q.nx*.75,6.25,q.z-q.nz*.75,y,.07,.07,1.6,[.36,.37,.4]);prop(hx,6.12,hz,y,.24,.1,.56,[1,.84,.56],5);box(q.x,q.z,.09,.09,0,6.4,y,'metal');lamp(hx,6,hz,15,[36,23,11],[2.3,1.5,.7],.5)}
    // stalls on the kerb
    for(const sd of[1,-1])for(let i=Math.round(r(8,22));i<n-6;i+=Math.round(r(wide?15:20,wide?27:36))){const t=pk(['Veg_Cart','Veg_Cart','Chai_Stall','Matka_Stack','Wooden_Bench','Sack_Pile_01','Drum_Blue','thela','bikes','bikes','umb']),q=SD(d,i,sd,d.w[0]+(t==='bikes'?.55:.7)),y=Math.atan2(-q.nx,-q.nz)+r(-.12,.12);const rad=t==='bikes'?1.5:t==='Drum_Blue'?.5:1.15;if(!free(q.x,q.z,rad))continue;take(q.x,q.z,rad+.7);
      if(t==='bikes'){for(let k=-1;k<=1;k++)if(R1()<.85)park('bike',q.x+q.ux*k*1.02,q.z+q.uz*k*1.02,Math.atan2(q.nx,q.nz)+r(-.15,.15)+.35)}else if(t==='thela')park('thela',q.x,q.z,Math.atan2(q.ux,q.uz)+r(-.1,.1));
      else if(t==='umb'){BP('Chhatri_Umbrella',q.x,q.z,r(0,6),{lod:22});BP('Chowki_Platform',q.x+q.ux*.5,q.z+q.uz*.5,y,{lod:22})}else{BP(t,q.x,q.z,y,{lod:22});if(t==='Chai_Stall')chai.push(q)}}
    // parked by the road
    for(const sd of[1,-1])for(let i=Math.round(r(4,30));i<n-6;i+=Math.round(r(wide?22:34,wide?44:64))){const t=pk(['auto','auto','erick','erick','car','car','Auto']),q=SD(d,i,sd,d.w[0]-1.05);if(!free(q.x,q.z,1.55))continue;take(q.x,q.z,2.3);const y=Math.atan2(q.ux,q.uz)+(sd>0?0:PI)+r(-.07,.07);if(t==='Auto')put('Auto',q.x,q.z,y-PI/2,{lod:22});else park(t,q.x,q.z,y)}
    // cover in the middle of the wide roads: cows, sacks, a truck, barricades
    if(wide||d.n==='Halsey Road'||d.n==='PB Road')for(let i=Math.round(r(16,30));i<n-10;i+=Math.round(r(26,44))){const t=pk(['cow','cow','sack','bar','bar','Auto','truck']),q=SD(d,i,1,r(-1.5,1.5));if(!free(q.x,q.z,t==='truck'?2.4:1.5))continue;take(q.x,q.z,t==='truck'?4.4:2.6);const y=Math.atan2(q.ux,q.uz);
      if(t==='cow'){spot('cow',q.x,q.z,y+r(-2,2),{ty:1,a:pk(['#e2d8c8','#a9805a','#efe7da','#8d8278'].map(hex)),ph:r(0,6)});box(q.x,q.z,.55,.75,0,.95,y,'cloth')}
      else if(t==='sack')BP(pk(['Sack_Pile_01','Sack_Pile_02','Sack_Pile_03']),q.x,q.z,r(0,6),{lod:22});else if(t==='Auto')put('Auto',q.x,q.z,r(0,6),{lod:22});else if(t==='truck')put('Truck',q.x,q.z,y-PI/2+r(-.2,.2),{lod:24});
      else{const by=y+r(-.2,.2);prop(q.x,.42,q.z,by,2,.62,.07,[1,1,1],8);for(const s of[1,-1]){const c=Math.cos(by),z=Math.sin(by);prop(q.x+s*.9*c,0,q.z-s*.9*z,by,.07,1.06,.07,[.2,.2,.22]);prop(q.x+s*.9*c,0,q.z-s*.9*z,by,.08,.06,.8,[.2,.2,.22])}box(q.x,q.z,1.02,.12,0,1.06,by,'metal')}}
    // lane marks and name boards
    if(wide)for(let i=6;i<n-6;i+=13){const q=SD(d,i,1,0),c=id(q.x,q.z);if(c<0||jn[c])continue;prop(q.x,.01,q.z,Math.atan2(q.ux,q.uz),.13,.012,2.4,[.86,.85,.8],7)}
    if(d.s>=0)for(const i0 of[Math.min(46,n>>2),n-Math.min(46,n>>2)]){let q=null;for(let o=0;o<40&&!q;o+=4){const t=SD(d,i0+(i0<n/2?o:-o),1,d.w[0]+1.2);if(free(t.x,t.z,1.1))q=t}if(!q)continue;take(q.x,q.z,1.6);const y=Math.atan2(q.ux,q.uz),c=Math.cos(y),s=Math.sin(y);for(const k of[1,-1])prop(q.x+k*1.05*c,0,q.z-k*1.05*s,y,.08,2.7,.08,[.3,.31,.33]);prop(q.x,2.05,q.z,y,2.3,.62,.07,[1,1,1],6,0,d.s);box(q.x,q.z,1.1,.08,2,2.7,y,'metal')}
    // string lights from house to house
    if(wide)for(let i=20;i<n-20;i+=Math.round(r(24,40))){const a=wall(d,i,1),b=wall(d,i+Math.round(r(-4,4)),-1);if(!a||!b||a.H<7||b.H<7)continue;const y=r(5.4,6.4);wire([a.x,y,a.z],[b.x,y,b.z],1.2);for(let k=1;k<9;k++){const t=k/9;W.glows.push({x:a.x+(b.x-a.x)*t,y:y-1.2*4*t*(1-t)-.05,z:a.z+(b.z-a.z)*t,c:[2.3,1.4,.55],s:.09})}}
    for(let i=10;i<n-10;i+=Math.round(r(9,17))){const ya=r(4,9),yb=r(4,9),a=wall(d,i,1),b=wall(d,i+Math.round(r(-9,9)),-1);if(a&&b&&a.H>4.6&&b.H>4.6)wire([a.x,Math.min(ya,a.H-.6),a.z],[b.x,Math.min(yb,b.H-.6),b.z],r(.3,1.3))}}
  // the galis: washing, wires, pots, a bike
  for(const d of K.all)if(d.k==='gali'){const n=d.l.length;for(let i=12;i<n-12;i+=Math.round(r(10,20))){const a=wall(d,i,1),b=wall(d,i+Math.round(r(-3,3)),-1);if(!a||!b||Math.min(a.H,b.H)<4.6)continue;const y=Math.min(r(4.2,6.6),a.H-.4,b.H-.4);wire([a.x,y,a.z],[b.x,y,b.z],.18);const ya=Math.atan2(-(b.z-a.z),b.x-a.x);if(R1()<.75)for(let k=0;k<3;k++){const t=.2+k*.27;prop(a.x+(b.x-a.x)*t,y-.95,a.z+(b.z-a.z)*t,ya,.62,.85,.03,pk(CLOTH))}}
      for(let i=14;i<n-14;i+=Math.round(r(26,44))){const q=SD(d,i,R1()<.5?1:-1,d.w[1]-.42),c=id(q.x,q.z);if(c<0||jn[c])continue;const y=Math.atan2(q.ux,q.uz);if(R1()<.4)park('bike',q.x,q.z,y);else BP(pk(['Matka_Stack','Drum_Blue','Wooden_Bench']),q.x,q.z,y+PI/2,{lod:16});}
      for(let i=20;i<n-14;i+=36){const q=SD(d,i,1,d.w[1]-.12);lamp(q.x,3.3,q.z,9,LAN[0],LAN[1],LAN[2])}}
  // zebra crossings at the big crossings
  for(const c of RB)for(const d of main){if(d.k==='park')continue;const L=d.l;for(let i=1;i<L.length;i++){const a=hyp(L[i-1][0]-c.x,L[i-1][1]-c.z),b=hyp(L[i][0]-c.x,L[i][1]-c.z),q0=c.o+1.8;if((a<q0)!==(b<q0)){const q=SD(d,i,1,0),y=Math.atan2(q.ux,q.uz);for(let k=-Math.floor(d.w[0]/.95);k<=Math.floor(d.w[0]/.95);k++)prop(q.x+q.nx*k*.95,.011,q.z+q.nz*k*.95,y,.5,.012,2.6,[.86,.85,.8],7)}}}

  // the road to Tatmill is closed before the bridge
  for(let i=0;i<5;i++){const x=-93.6+i*2.35,z=-327.9;prop(x,.42,z,0,2.1,.62,.07,[1,1,1],8);for(const s of[1,-1]){prop(x+s*.92,0,z,0,.07,1.06,.07,[.2,.2,.22]);prop(x+s*.92,0,z,0,.08,.06,.8,[.2,.2,.22])}}box(-88.9,-327.9,5.9,.14,0,1.5,0,'metal');take(-89,-327,4.5);
  // ---- parks: railings, trees, tall grass
  W.grass=[];const TR=['Tree_A','Tree_A','Tree_B'],patches=[];
  PARK.forEach((p,k)=>{const cx=p.p.reduce((a,q)=>a+q[0],0)/p.p.length,cz=p.p.reduce((a,q)=>a+q[1],0)/p.p.length,pull=(x,z)=>{for(let t=0;t<8;t+=.4){const l=hyp(cx-x,cz-z),X=x+(cx-x)/l*t,Z=z+(cz-z)/l*t,c=id(X,Z);if(c>=0&&occ[c]===-3)return[X+(cx-x)/l*.35,Z+(cz-z)/l*.35]}return null},E0=[];
    for(let i=0;i<p.p.length;i++){const a=p.p[i],b=p.p[(i+1)%p.p.length],l=hyp(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.round(l/2.5));for(let j=0;j<m;j++){const q=pull(a[0]+(b[0]-a[0])*j/m,a[1]+(b[1]-a[1])*j/m);if(q)E0.push(q)}}
    const gates=k?[.3,.8]:[.08,.4,.62,.85];E0.forEach((a,i)=>{const b=E0[(i+1)%E0.length],l=hyp(b[0]-a[0],b[1]-a[1]);if(l>5||l<.3)return;const u=i/E0.length;if(gates.some(g=>Math.abs(u-g)<(k?.045:.018)))return;const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,y=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);prop(x,0,z,y,l+.05,.34,.26,[.62,.55,.45],4);prop(x,.34,z,y,l,.8,.05,[.14,.34,.2],1);prop(a[0],0,a[1],y,.16,1.3,.16,[.62,.55,.45]);box(x,z,l/2+.05,.13,0,1.16,y,'metal')});
    const xs=p.p.map(q=>q[0]),zs=p.p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),T=[];
    const inn=(x,z,q)=>{for(const[a,b]of[[q,0],[-q,0],[0,q],[0,-q]]){const c=id(x+a,z+b);if(c<0||occ[c]!==-3)return false}return true};
    for(let i=0;i<900&&T.length<(k?6:26);i++){const x=r(x0,x1),z=r(z0,z1);if(!inn(x,z,1.6)||T.some(t=>hyp(t[0]-x,t[1]-z)<5.4))continue;T.push([x,z]);put(pk(TR),x,z,r(0,6),{s:r(.8,1.3),lod:24,v:[r(.8,1.1),r(.85,1.1),r(.8,1.05)]})}
    for(let i=0;i<200&&patches.length<(k?7:6);i++){const x=r(x0,x1),z=r(z0,z1),q=k?3.4:r(6,8);if(inn(x,z,q*.7)&&patches.every(t=>hyp(t[0]-x,t[1]-z)>t[2]+q-2))patches.push([x,z,q,T])}
    if(!k){put('Chhatri_Stone',cx,cz,.3);for(let i=0;i<4;i++){const a=i*1.57+.4;put('Wooden_Bench',cx+Math.cos(a)*6,cz+Math.sin(a)*6,-a+1.57)}}
    const g=E0[Math.floor(gates[1]*E0.length)%E0.length],g2=E0[(Math.floor(gates[1]*E0.length)+1)%E0.length],y=Math.atan2(-(g2[1]-g[1]),g2[0]-g[0]);prop(g[0],2.5,g[1],y,3.4,.8,.1,[1,1,1],6,0,26+k);for(const s of[1.6,-1.6])prop(g[0]+s*Math.cos(y),0,g[1]-s*Math.sin(y),y,.2,3.3,.2,[.62,.55,.45])});

  // ---- the ghat side: the old steps, parapet, boats and the far bank stay
  const gr=(n,x,z,y,o)=>place(n,x,y,z,0,{cast:false,...o});
  buildMesh('FarBank',q=>{q([[-25,-.8,-20],[-25,1.4,4],[25,1.4,4],[25,-.8,-20]],'M_DryGround');q([[-25,1.4,4],[-25,2.2,52],[25,2.2,52],[25,1.4,4]],'M_DryGround')});
  for(let x=-160;x<=160;x+=20){if(Math.abs(x)<=40){const M=M4.tr(x,0,0),it=place(x===0?'GhatSteps_Platform_20m':'GhatSteps_Straight_20m',x,-12,0,0,{lod:x?26:60});it.far=x?{m:E.mesh.Bank,M}:null}else place('Bank',x,0,0)}
  for(let x=-140;x<=140;x+=20){place('Ghat_Parapet_20m',x,0,-41.5,0,{lod:22});for(const a of[-1,1]){box(x+a*5.5,-41.5,4.5,.33,0,1.15);box(x+a*6,-41.5,1.15,1.15,0,1.2);box(x+a*6,-41.5,1,1,3.05,4.6);for(const c of[-.75,.75])for(const d of[-.75,.75])box(x+a*6+c,-41.5+d,.12,.12,1.2,3.1);box(x+a*1.2,-41.5,.25,.35,0,2)}}
  for(const[a,z]of[[-16,-30],[18,-33],[28,-22],[-30,-20],[37,-36],[-44,-34],[-75,-30],[-110,-33],[80,-28],[118,-34]]){BP('Chhatri_Umbrella',a,z,r(0,6));if(R1()<.7)BP('Chowki_Platform',a+.9,z+.7,r(-.3,.3))}
  put('Temple_Small',-56,-37.4,0);put('Temple_Small',57,-37.4,0);for(const a of[-34,-13,22,39])put('Flag_Pole_Saffron',a,-39.2,r(0,6));
  for(const[a,z,y]of[[-22,3,.4],[-7,5.5,1.2],[15,2.6,.1],[31,6,2.6],[44,3.2,.3],[-41,5,1.9]])place('Boat_Wooden_Varanasi',a,-12.25,z,y,{lod:40,cast:false});
  for(let a=-200;a<=200;a+=50)place('FarBank',a,-12,172,0,{cast:false,v:[1.35,1.2,1]});
  // across the river: a low sandy bank with trees, as in Kanpur, not old Varanasi
  for(let x=-190;x<=190;x+=r(6,11))place(pk(TR),x,-10.2,r(186,214),r(0,6),{s:r(1.1,1.9),lod:20,cast:false,v:[r(.7,1),r(.75,1),r(.7,.95)]});
  {const gd=K.roads.find(d=>d.k==='ghat');for(const sd of[1,-1])for(let i=20;i<gd.l.length-20;i+=Math.round(r(20,34))){const q=SD(gd,i,sd,sd>0?3.4:4),t=pk(sd>0?['Veg_Cart','Chai_Stall','Matka_Stack','umb','bikes','Wooden_Bench']:['auto','erick','bikes','Sack_Pile_01','thela']);if(!free(q.x,q.z,1.2))continue;take(q.x,q.z,2);const y=Math.atan2(-q.nx,-q.nz);if(t==='bikes')for(let k=-1;k<=1;k++)park('bike',q.x+k*1.02,q.z,y+.3+r(-.1,.1));else if(t==='umb'){BP('Chhatri_Umbrella',q.x,q.z,r(0,6));BP('Chowki_Platform',q.x+.7,q.z,.1)}else if(vbox[t])park(t,q.x,q.z,PI/2+r(-.1,.1));else BP(t,q.x,q.z,y,{lod:22})}
   for(let x=-132;x<=132;x+=22){const q={x,z:-51.4};if(free(q.x,q.z,.3)){put('Electric_Pole',x,-51.4,0);take(x,-51.4,.7)}if(x<130)for(const[o,h]of[[-.6,7.9],[0,8.1],[.6,7.8]])wire([x,h,-51.4+o],[x+22,h,-51.4+o],.7)}}
  {const d=K.roads.find(q=>q.n==='Sarsaiya Ghat Road');let i=d.l.length-1;while(i>0&&d.l[i][1]>-54)i--;const q=SD(d,i,1,0),y=Math.atan2(q.ux,q.uz),c=Math.cos(y),s=Math.sin(y);spot('gate',q.x,q.z,y);for(const k of[1,-1]){box(q.x+k*3.6*c,q.z-k*3.6*s,.72,.72,0,6.6,y,'stone')}box(q.x,q.z,3,.45,4.1,5.6,y,'stone');prop(q.x,4.22,q.z,y,5.4,1,.96,[1,1,1],6,0,25)}
  for(const[n,a,z]of[['Tower_Highrise_05',150,-430],['Tower_Highrise_04',60,-440],['Tower_Highrise_04',-210,-400]])place(n,a,0,z,0,{cast:false});

  // ---- night, aarti and the small shrines on the steps come from the old code; what belongs to the old city is left out
  {const bc=buildChhajja,n0=W.lamps.length;buildChhajja=()=>{};buildKashi(rng(20261221));buildChhajja=bc;W.lamps=W.lamps.filter((l,i)=>i<n0||!(l.z===-82.1||l.y===5.4))}
  {const p0=put,b0=box;put=(n,x,z,y,o)=>z<-41?{bx:[]}:p0(n,x,z,y,o);buildArenas();put=p0}
  // gas cylinders near the chai stalls, fires in drums
  W.gas=chai.slice(0,16).map(q=>[q.x+q.ux*1.9,q.z+q.uz*1.9]).filter(([x,z])=>{const c=id(x,z);return c>=0&&occ[c]===-1}).map(([a,z])=>{const it=place('LPG_Cylinder',a,ground(a,z),z,r(0,6),{dyn:true,s:1.15});it.b=box(a,z,.2,.2,it.y,it.y+.8,0,'metal',{gas:it});it.hp=45;return it});
  W.fires=[];for(const d of main)if(d.k!=='park'&&W.fires.length<7){const q=SD(d,Math.round(d.l.length*.6),-1,d.w[0]+.6);if(free(q.x,q.z,.5)){put('Drum_Blue',q.x,q.z,0);take(q.x,q.z,1);W.fires.push([q.x,.98,q.z])}}
  // ---- animals that walk along the edge of a road
  K.walk=[];const cowC=['#e6ddcf','#8d8278','#b08a62','#d8cdbb','#3b332d'].map(hex),dogC=['#b98a55','#8a6a4c','#d9c7a6','#4a3a30','#c69a62','#9c7a58'].map(hex);
  for(const d of main.filter(q=>q.l.length>110)){for(const[t,n,off,v]of[['cow',d.k==='road'?1:2,d.w[0]-.7,.5],['dog',2,d.w[0]+.6,1.5]])for(let k=0;k<n;k++){const a=Math.round(r(16,d.l.length-60)),q=spot(t,0,0,0,{a:pk(t==='cow'?cowC:dogC),mv:1,am:.4,ph:r(0,6)});K.walk.push({q,d,t,s:a+r(0,30),i0:a,i1:a+Math.round(r(30,56)),dir:1,off:off*(R1()<.5?1:-1),v,fear:0,wait:r(0,6)})}}

  // ---- lists the rest of the game reads
  near.clear();indexBoxes();buildGrid();
  // walk-in houses stand at any angle here, and a 1 m grid can miss a slanted doorway: open it, then look again for ground nobody can reach
  for(const i of E.inst)if(/^Ghar_/.test(i.name)){const c=Math.cos(i.yaw),s=Math.sin(i.yaw);for(let u=6;u>=.9;u-=.2)for(const v of[-.4,0,.4]){const k=cell(i.x+v*c+u*s,i.z-v*s+u*c);if(k>=0)W.block[k]=0}}
  W.dead.fill(0);flow(4,-70,1e9);for(let i=0;i<W.dead.length;i++)if(!W.block[i]&&W.dist[i]>1e5)W.dead[i]=1;
  E.grass=[];for(const[x,z,q,T]of patches){const v=r(.75,1);W.grass.push({x,z,r:q,v});grassPatch(x,z,q,v,(a,b)=>{const c=id(a,b);return c>=0&&occ[c]===-3&&!T.some(t=>Math.hypot(t[0]-a,t[1]-b)<.5)})}
  W.cover=[];for(const b of W.boxes){if(b.gas||b.y1-ground(b.x,b.z)<1||b.y0>ground(b.x,b.z)+.6)continue;const m=Math.max(b.hx,b.hz);if(m<2.7&&Math.min(b.hx,b.hz)>.22)W.cover.push({x:b.x,z:b.z,radius:(b.hx+b.hz)/2+.15});else if(b.big)for(const a of[-1,1])for(const c of[-1,1]){const[p,q]=worldv(b,a*(b.hx-.8),c*(b.hz-.8));W.cover.push({x:b.x+p,z:b.z+q,radius:.95})}}
  W.cg=new Map();W.cover.forEach(c=>{const k=(c.x>>4)+','+(c.z>>4);(W.cg.get(k)||W.cg.set(k,[]).get(k)).push(c)});
  W.hide=[];E.inst.filter(i=>/^Ghar_/.test(i.name)).forEach(i=>{const c=Math.cos(i.yaw),s=Math.sin(i.yaw);for(const[a,y,b]of[[-1.6,.12,1.7],[1.3,3.36,1.6],[-1.3,6.6,1.6],[.6,9.85,.2]])W.hide.push([i.x+a*c+b*s,y,i.z-a*s+b*c])});
  if(K.shop){const[x,z]=hw(K.shop,0,1.1);W.hide.push([x,0,z],[x+.8,0,z+.3])}
  for(let i=0;i<9000&&W.hide.length<150;i++){const x=r(-145,145),z=r(-335,-8),c=cell(x,z);if(c<0||W.block[c]||W.dead[c])continue;let w=0;for(const o of[1,-1,320,-320])w+=W.block[c+o]||0;if(w&&w<4){const X=(c%320)-W.GX+.5,Z=-Math.floor(c/320)-.5;W.hide.push([X,ground(X,Z),Z])}}
  W.pool=[];for(const[k,n]of[['ammo',44],['med',26],['armor',12]])for(let i=0;i<n;i++){const it=place(k==='ammo'?'Crate_Ammo':k==='med'?'Crate_Med':'Crate_Armor',0,-50,0,0,{dyn:true});it.hide=true;it.kind=k;it.id=k+i;W.pool.push(it)}W.crates=W.pool;
  W.dropsAt=[[-1,-50],[16,-48],[-18,-48],[6,-62],[-30,-46],[30,-46],[9,-72],[-9,-68]];
  // a number that says which city this phone has built: online, only phones with the same one may share a match (net.js)
  {let h=2166136261;const m=v=>{h=Math.imul(h^(Math.round(v)&65535),16777619)};for(const q of B){m(q.x*8);m(q.z*8);m(q.W*8);m(q.H*8)}for(const q of W.brk){m(q.name.length*31+q.name.charCodeAt(0));m(q.x*8);m(q.z*8)}for(const q of W.gas){m(q.x*8);m(q.z*8)}K.sig=(h>>>0)||1}
  K.gpu();
  // a procession can walk down the straightest part of a road
  ROADS.length=0;for(const d of main){const L=d.l;let best=null;for(let i=10;i<L.length-90;i+=16)for(let j=L.length-10;j>i+92;j-=16){if(best&&j-i<=best[1]-best[0])break;const ax=L[i][0],az=L[i][1],dx=L[j][0]-ax,dz=L[j][1]-az,l=Math.hypot(dx,dz);let ok=true;for(let k=i;k<j;k+=6)if(Math.abs((L[k][0]-ax)*dz-(L[k][1]-az)*dx)/l>1.3){ok=false;break}if(ok){best=[i,j];break}}if(best)ROADS.push({a:L[best[0]],b:L[best[1]]})}
};
// ---- graphics memory: houses, small parts, wires, the sheet of ground, the painted boards
K.gpu=()=>{const cb=cube(),q=K.q={},cv=VB(cb);
  // houses
  const H=K.B.filter(b=>!b.hero&&!b.ghar).map(b=>({d:[b.x,b.z,b.c,b.s,b.W,b.H,b.D,b.seed,b.sign,b.shop?1:0,0,0],x:b.x-b.s*b.D/2,z:b.z-b.c*b.D/2,h:b.H/2,r:Math.hypot(b.W,b.H,b.D)/2,k:0}));K.H=H;
  const hv=()=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,cv);at(0,3,6,0);at(1,3,6,3);const b=VB(H.length*48,gl.DYNAMIC_DRAW);for(let i=0;i<3;i++)at(2+i,4,12,i*4,1);gl.bindVertexArray(null);return{a,b}};q.h=hv();q.hs=hv();K.hb=new Float32Array(H.length*12);
  // small parts, kept in 24 m tiles so far ones are never sent
  const T=new Map();for(const p of PR){const k=Math.floor(p[0]/24)+','+Math.floor(p[2]/24);(T.get(k)||T.set(k,[]).get(k)).push(p)}const pd=new Float32Array(PR.length*14);let n=0;K.T=[];for(const l of T.values()){const s=n;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,y1=0;l.sort((a,b)=>(a[3]===7)-(b[3]===7));let solidN=0;for(const p of l){pd.set(p,n++*14);const e=(p[4]+p[6])/2;x0=Math.min(x0,p[0]-e);x1=Math.max(x1,p[0]+e);z0=Math.min(z0,p[2]-e);z1=Math.max(z1,p[2]+e);y1=Math.max(y1,p[1]+p[5]);if(p[3]!==7)solidN++}K.T.push({s,n:l.length,sn:solidN,c:[(x0+x1)/2,y1/2,(z0+z1)/2],r:Math.hypot(x1-x0,z1-z0,y1)/2,d:0})}
  {const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,cv);at(0,3,6,0);at(1,3,6,3);const b=VB(pd);q.p={a,b};gl.bindVertexArray(null)}
  {const a=gl.createVertexArray();gl.bindVertexArray(a);VB(new Float32Array(LN));at(0,3,3,0);gl.bindVertexArray(null);q.l={a,n:LN.length/3}}
  {const a=gl.createVertexArray();gl.bindVertexArray(a);VB(new Float32Array([-420,-41,420,-41,-420,-560,420,-560]));at(0,2,2,0);gl.bindVertexArray(null);q.g=a}
  const tex=(im,f)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+15);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);f?gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,f,f,0,gl.RGBA,gl.FLOAT,im):gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);if(!f)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const x=!f&&gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,E.lite?2:6);return t};
  // how far every spot is from the kerb, where parks are, where galis are
  {const S=E.lite?768:1024,U=368/S,D=new Float32Array(S*S).fill(5),A=new Uint8Array(S*S),st=(x,z,w,g,X=x,Z=z)=>{const R=w+5.2,vx=X-x,vz=Z-z,vv=vx*vx+vz*vz||1,i0=Math.max(0,Math.floor((Math.min(x,X)+184-R)/U)),i1=Math.min(S-1,Math.ceil((Math.max(x,X)+184+R)/U)),j0=Math.max(0,Math.floor((Math.min(z,Z)+352-R)/U)),j1=Math.min(S-1,Math.ceil((Math.max(z,Z)+352+R)/U));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){let a=(i+.5)*U-184-x,b=(j+.5)*U-352-z;const t=Math.min(1,Math.max(0,(a*vx+b*vz)/vv));a-=vx*t;b-=vz*t;const e=Math.sqrt(a*a+b*b)-w,k=i+j*S;if(e<D[k]){D[k]=e;A[k]=g}}};
    for(const d of K.all.slice().sort((a,b)=>(a.k==='gali')-(b.k==='gali')))for(let i=0;i<d.l.length-1;i+=4){const e=d.l[Math.min(d.l.length-1,i+4)];st(d.l[i][0],d.l[i][1],d.w[0],d.k==='gali'?1:0,e[0],e[1])}for(const c of RB)st(c.x,c.z,c.o,0);
    const px4=new Float32Array(S*S*4);for(let j=0;j<S;j++)for(let i=0;i<S;i++){const k=i+j*S,c=K.id((i+.5)*U-184,(j+.5)*U-352);px4[k*4]=D[k];px4[k*4+1]=c>=0&&K.occ[c]===-3?1:0;px4[k*4+2]=A[k];px4[k*4+3]=1}K.gt=tex(px4,S)}
  {const z=E.lite?.5:1,c=document.createElement('canvas');c.width=1024*z;c.height=2048*z;const x=c.getContext('2d');K.boards=()=>{x.setTransform(z,0,0,z,0,0);x.textAlign='center';x.textBaseline='alphabetic';BOARDS.forEach(([h,e,bg,fg],i)=>{const X=i%2*512,Y=(i>>1)*96;x.fillStyle=bg;x.fillRect(X,Y,512,96);x.strokeStyle=fg;x.globalAlpha=.55;x.lineWidth=3;x.strokeRect(X+7,Y+6,498,84);x.globalAlpha=1;x.fillStyle=fg;const fit=(t,s,w,f)=>{x.font=`${w} ${s}px ${f}`;while(x.measureText(t).width>462&&s>12)x.font=`${w} ${--s}px ${f}`};fit(h,50,700,'Khand,Mukta,"Noto Sans Devanagari","Kohinoor Devanagari","Nirmala UI",sans-serif');x.fillText(h,X+256,Y+53);fit(e,26,700,'Mukta,"Noto Sans",system-ui,sans-serif');x.fillText(e,X+256,Y+82)});if(K.bt)gl.deleteTexture(K.bt);K.bt=tex(c)};K.boards();
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>K.boards()).catch(()=>{})}
};
// ---- draw: called by the engine once per frame, and by its shadow passes
const inst=(t,test)=>{let n=0;for(const i of t.list){if(!test(i,t))continue;if((n+1)*16>t.buf.length){const b=new Float32Array(t.buf.length*2);b.set(t.buf);t.buf=b}const o=n*16,d=t.buf;d[o]=i.x;d[o+1]=i.y;d[o+2]=i.z;d[o+3]=i.yaw;d[o+4]=i.ph;d[o+5]=i.am;d[o+6]=i.sc;d[o+7]=i.ty;d[o+8]=i.a[0];d[o+9]=i.a[1];d[o+10]=i.a[2];d[o+12]=i.b[0];d[o+13]=i.b[1];d[o+14]=i.b[2];n++}if(n){gl.bindBuffer(gl.ARRAY_BUFFER,t.ib);gl.bufferData(gl.ARRAY_BUFFER,t.buf.subarray(0,n*16),gl.STREAM_DRAW)}return n};
const meshesOf=(u,test)=>{gl.uniform1f(u.uKT,E.time);for(const k in SPOT){const t=SPOT[k],n=inst(t,test);if(!n)continue;gl.uniform1i(u.uKind,t.k);gl.uniform4fv(u.uPiv,t.piv);if(u.uRo)gl.uniform1f(u.uRo,t.ro);gl.bindVertexArray(t.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,t.n,n);E.tris+=t.n/3*n;E.draws++}};
const parts=(t,n)=>{for(let i=0;i<3;i++)gl.vertexAttribPointer(2+i,4,gl.FLOAT,false,56,t.s*56+i*16);gl.vertexAttribPointer(5,2,gl.FLOAT,false,56,t.s*56+48);gl.drawArraysInstanced(gl.TRIANGLES,0,36,n);E.tris+=n*12;E.draws++};
const partsOn=()=>{gl.bindVertexArray(K.q.p.a);gl.bindBuffer(gl.ARRAY_BUFFER,K.q.p.b);if(!K.q.p.on){for(let i=2;i<6;i++){gl.enableVertexAttribArray(i);gl.vertexAttribDivisor(i,1)}K.q.p.on=1}};
let sortT=0;
E.xw=(fr,c,z)=>{if(!K.on||!K.q)return;const p=c.pos,t0=E.draws;K.move(Math.min(.1,Math.max(0,E.time-(K.lt||0))));K.lt=E.time;
  bindTex(13,gl.TEXTURE_2D,K.bt);bindTex(14,gl.TEXTURE_2D,K.gt);
  // nearest first, so what stands behind a house is thrown away before it is coloured
  if(sortT--<=0){sortT=9;for(const h of K.H)h.k=Math.hypot(h.x-p[0],h.z-p[2]);K.H.sort((a,b)=>a.k-b.k)}
  let n=0;const lim=E.lite?150:290;for(const h of K.H){if(h.k>lim||!inFrustum(fr,[h.x,h.h,h.z],h.r))continue;K.hb.set(h.d,n++*12)}
  if(n){const u=use('kb');lightUniforms(u);gl.enable(gl.CULL_FACE);gl.bindVertexArray(K.q.h.a);gl.bindBuffer(gl.ARRAY_BUFFER,K.q.h.b);gl.bufferData(gl.ARRAY_BUFFER,K.hb.subarray(0,n*12),gl.STREAM_DRAW);gl.drawArraysInstanced(gl.TRIANGLES,0,30,n);E.tris+=n*10;E.draws++}
  {const u=use('kp'),far=(E.lite?52:105)*Math.sqrt(z);lightUniforms(u);gl.enable(gl.CULL_FACE);partsOn();for(const t of K.T){t.d=Math.hypot(t.c[0]-p[0],t.c[2]-p[2])-t.r;if(t.d<far&&inFrustum(fr,t.c,t.r))parts(t,t.n)}gl.disable(gl.CULL_FACE)}
  {const u=use('km'),k=(E.lite?.6:1)*Math.sqrt(z);lightUniforms(u);meshesOf(u,(i,t)=>Math.hypot(i.x-p[0],i.z-p[2])<(t.big?t.far:t.far*k)+(t.big?t.r:0)&&inFrustum(fr,[i.x,i.y+t.r*.3,i.z],t.r*1.05))}
  if(p[1]<40){const u=use('kl');lightUniforms(u);gl.bindVertexArray(K.q.l.a);gl.drawArrays(gl.LINES,0,K.q.l.n);E.draws++}
  {const u=use('kg');lightUniforms(u);gl.bindVertexArray(K.q.g);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);E.draws++}};
E.xs=(M,C)=>{if(!K.on||!K.q)return;const tr=E.tris,dr=E.draws;let n=0;for(const h of K.H)if(Math.hypot(h.x-C[0],h.z-C[2])-h.r<78)K.hb.set(h.d,n++*12);
  if(n){const u=use('kbd');gl.uniformMatrix4fv(u.uVP,false,M);gl.bindVertexArray(K.q.hs.a);gl.bindBuffer(gl.ARRAY_BUFFER,K.q.hs.b);gl.bufferData(gl.ARRAY_BUFFER,K.hb.subarray(0,n*12),gl.STREAM_DRAW);gl.drawArraysInstanced(gl.TRIANGLES,0,30,n)}
  {const u=use('kpd');gl.uniformMatrix4fv(u.uVP,false,M);partsOn();for(const t of K.T)if(t.sn&&Math.hypot(t.c[0]-C[0],t.c[2]-C[2])-t.r<62)parts(t,t.sn)}
  {const u=use('kmd');gl.uniformMatrix4fv(u.uVP,false,M);meshesOf(u,(i,t)=>!i.mv&&Math.hypot(i.x-C[0],i.z-C[2])-t.r<70)}E.tris=tr;E.draws=dr};
E.xd=(M,p)=>{if(!K.on||!K.q)return;const tr=E.tris,dr=E.draws,u=use('kmd');gl.uniformMatrix4fv(u.uVP,false,M);meshesOf(u,(i,t)=>i.mv&&!t.big&&t.k===2&&Math.hypot(i.x-p[0],i.z-p[2])<30);E.tris=tr;E.draws=dr};
// ---- cows and dogs stroll along their bit of road and bolt from gunfire; a train crosses the bridge now and then
K.move=dt=>{if(!K.walk||!dt)return;for(const w of K.walk){const q=w.q,cow=w.t==='cow';w.fear=Math.max(0,w.fear-dt);w.wait-=dt;let v=w.fear>0?(cow?3.4:5.2):w.wait>0?0:w.v;if(w.wait<-r1(6,14)){w.wait=r1(1.5,6);if(cow&&Math.random()<.4)q.ty=2}if(w.wait<=0||w.fear>0)q.ty=0;
    if(v){w.s+=w.dir*v*dt*2;if(w.s>w.i1){w.s=w.i1;w.dir=-1}if(w.s<w.i0){w.s=w.i0;w.dir=1}}
    const L=w.d.l,i=Math.min(L.length-2,Math.floor(w.s)),f=w.s-i,a=L[Math.max(0,i-3)],b=L[Math.min(L.length-1,i+4)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;q.x=mix(L[i][0],L[i+1][0],f)-uz*w.off;q.z=mix(L[i][1],L[i+1][1],f)+ux*w.off;const want=Math.atan2(ux*w.dir,uz*w.dir);let e=want-q.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));q.yaw+=e*Math.min(1,dt*4);q.am=damp(q.am,v?(cow?.34:.5)*(w.fear>0?1.6:1):0,6,dt);q.ph+=v*dt*(cow?3.3:7.5)}
  K.tt-=dt;if(K.tt<0&&!K.run){K.run={x:-250};if(typeof ksnd!=='undefined'&&A.c&&Math.hypot(pl.x+89,pl.z+343)<130)ksnd.horn(-110,-343)}
  if(K.run){K.run.x+=dt*11;K.train.forEach((t,i)=>t.x=K.run.x-(i?14+(i-1)*22+8:0));if(K.run.x>270){K.run=null;K.tt=r1(16,34);K.train.forEach(t=>t.x=-400)}}};
const r1=(a,b)=>a+Math.random()*(b-a);
K.scare=(x,z,R)=>{for(const w of K.walk||[]){const d=Math.hypot(w.q.x-x,w.q.z-z);if(d<R*.6){w.fear=r1(2.5,5);const i=Math.floor(w.s),L=w.d.l,a=L[Math.max(0,i-3)],b=L[Math.min(L.length-1,i+4)];if((b[0]-a[0])*(w.q.x-x)+(b[1]-a[1])*(w.q.z-z)<0)w.dir=-1;else w.dir=1}}};
// ---- the minimap: painted from the same plan. West is on the left, like the real map
K.bake=()=>{const c=mapC=document.createElement('canvas');c.width=640;c.height=736;const x=c.getContext('2d'),I=x.createImageData(640,736),d=I.data,roof=[[92,62,48],[104,74,54],[84,60,52],[110,82,62],[78,66,60]];for(let j=0;j<736;j++)for(let i=0;i<640;i++){const X=160-(i+.5)/2,Z=16-(j+.5)/2,o=K.occ[K.id(X,Z)];let q;if(Z>0)q=[70,106,110];else if(Z>-41.5)q=Math.floor(-Z*.7)%2?[196,166,116]:[204,176,126];else if(o===-1)q=[150,142,130];else if(o===-3)q=[98,122,62];else if(o===-4)q=[150,142,130];else if(o>0){const b=K.B[o-1];q=b.hero?[176,92,58]:b.ghar?[196,150,70]:b.sign===0?[240,180,50]:b.back?[70,52,44]:roof[o%5]}else q=[62,48,42];d.set([...q,255],(i+j*640)*4)}x.putImageData(I,0,0);
  const X=v=>(160-v)*2,Z=v=>(16-v)*2;for(const r of K.all){if(r.k==='gali')continue;x.strokeStyle=r.k==='mall'||r.k==='main'?'#f0dfae':'#d9cfba';x.lineWidth=r.w[0]*3.4;x.lineCap='round';x.lineJoin='round';x.beginPath();r.l.forEach((p,i)=>i?x.lineTo(X(p[0]),Z(p[1])):x.moveTo(X(p[0]),Z(p[1])));x.stroke()}
  for(const q of RB){x.fillStyle='#d9cfba';x.beginPath();x.arc(X(q.x),Z(q.z),q.o*1.7,0,7);x.fill();x.fillStyle='#7c8a45';x.beginPath();x.arc(X(q.x),Z(q.z),q.r*2,0,7);x.fill()}};
const PIN=[['Kanpur Central',-113,-326],['Ghantaghar',-87,-311],['Birhana Road',-82,-262],['Thakur Ji Sweets',-78,-226],['Phool Bagh',-104,-141],['Mall Road',50,-157],['Bada Chauraha',21,-143],['Nana Rao Park',-74,-92],['Sarsaiya Ghat',3,-36],['Shiwala',-42,-178],['Meston Road',20,-206],['Halsey Road',-8,-252],['Green Park',98,-96]];
K.labels=(x,X,Z,w,h,big)=>{if(!big)return;x.save();x.textAlign='center';x.lineJoin='round';const s=clamp(w/30,9,15);x.font=`600 ${s}px Mukta,sans-serif`;for(const[n,a,b]of PIN){const t=x.measureText(n).width/2+4,p=clamp(X(a),t,w-t),q=clamp(Z(b),s,h-6);x.lineWidth=3.5;x.strokeStyle='#1c120c';x.strokeText(n,p,q);x.fillStyle='#fff3d2';x.fillText(n,p,q)}x.font=`500 ${Math.max(9,s*.78)}px Mukta,sans-serif`;x.textAlign='right';x.lineWidth=3;x.strokeText('\u00a9 OpenStreetMap contributors',w-6,h-6);x.fillText('\u00a9 OpenStreetMap contributors',w-6,h-6);x.restore()};
K.menu=()=>{const b=K.shop,t=E.time*.05,asp=canvas.width/canvas.height,d=K.all.find(q=>q.n==='Birhana Road');let i=0,bd=1e9;d.l.forEach((q,k)=>{const e=Math.hypot(q[0]-b.x,q[1]-b.z);if(e<bd){bd=e;i=k}});const q=K.side(d,i+(asp<1?30:24),-b.sd,1.2),p=[q.x+Math.sin(t)*.7,1.75,q.z],tx=b.x+b.s*1.4-p[0],tz=b.z+b.c*1.4-p[2];camF=makeCam(p,Math.atan2(-tx,-tz)+Math.sin(t*.8)*.05+(asp<1?0:.18),.10,0,(asp<1?72:56)*Math.PI/180,asp,1);return camF};
if(K.on){
  {const bw=buildWorld;buildWorld=function(){return K.on?K.build():bw()}}
  {const bm=bakeMap;bakeMap=function(){return K.on?K.bake():bm()}}
  {const km=kashiMap;kashiMap=function(x,X,Z,w,h,big){K.labels(x,X,Z,w,h,big);km(x,X,Z,w,h,big)}}
  {const cp=crowdPanic;crowdPanic=function(x,z,k='shot',l=true){K.scare(x,z,k==='boom'?95:k==='step'?9:75);return cp(x,z,k,l)}}
  // people run into galis and houses that are really there
  {crowdSetup=function(){if(exits)return;exits=[];const add=(x,z,k)=>{const c=openCell(x,z,3);if(c>=0){const p=cellPos(c);exits.push({x:p.x,z:p.z,k})}};for(const d of K.all)if(d.k==='gali')for(const f of[.3,.7]){const q=d.l[Math.floor(d.l.length*f)];add(q[0],q[1],'gali')}
    for(const i of E.inst)if(/^Ghar_/.test(i.name)){const c=Math.cos(i.yaw),s=Math.sin(i.yaw);exits.push({x:i.x+2.8*s,z:i.z+2.8*c,k:'house'})}let n=0;for(const b of K.B)if(b.shop&&b.road&&n++%5===0)add(b.x+b.s*1.2,b.z+b.c*1.2,'house');for(const s of[-1,1])add(s*126,-46,'ghat');
    spots=[];for(const it of W.brk)if(/Veg_Cart|Chai_Stall|Matka|Chhatri/.test(it.name))spots.push({x:it.x,z:it.z,k:'shop',it});for(const it of W.brk)if(/Wooden_Bench|Chowki/.test(it.name))spots.push({x:it.x,z:it.z,k:'sit',it})}}
  // the old train is gone, so its event must never be picked
  {const ep=evtPick;evtPick=function(){for(let i=0;i<6;i++){const e=ep();if(e!=='train')return e}return null}}
  HUNT.arenas.length=0;HUNT.arenas.push(['Birhana Road',-86,-218,54],['Ghantaghar',-88,-288,50],['Phool Bagh',-100,-152,52],['Bada Chauraha',14,-142,54],['Sarsaiya Ghat',2,-58,50],['Shiwala galis',-46,-206,46]);
  PLACES.length=0;PLACES.push(
   {n:'Birhana Road',d:'Shops, galis, sweets',x:-86,z:-218,r:48,t:'ffa team',a:[[-101.5,-178.5],[-99.5,-184.5]],b:[[-83.5,-258.5],[-86.5,-251.5]]},
   {n:'Ghantaghar',d:'Clock tower and station',x:-90,z:-298,r:46,t:'ffa team',a:[[-84.5,-262.5],[-101.5,-262.5]],b:[[-118.5,-318.5],[-108.5,-317.5]]},
   {n:'Phool Bagh',d:'Crossing, park, metro',x:-100,z:-152,r:46,t:'ffa team',a:[[-88.5,-124.5],[-92.5,-131.5]],b:[[-120.5,-177.5],[-100.5,-184.5]]},
   {n:'Bada Chauraha',d:'Mall Road and Meston Road',x:14,z:-142,r:48,t:'ffa team',a:[[-20.5,-128.5],[-14.5,-130.5]],b:[[50.5,-157.5],[20.5,-180.5]]},
   {n:'Sarsaiya Ghat',d:'Steps, gate, the river',x:2,z:-52,r:44,t:'ffa team',a:[[-32.5,-47.5],[-26.5,-60.5]],b:[[38.5,-46.5],[36.5,-73.5]]},
   {n:'Nana Rao Park',d:'Trees and tall grass',x:-70,z:-92,r:44,t:'ffa team',a:[[-46.5,-70.5],[-52.5,-66.5]],b:[[-92.5,-110.5],[-84.5,-122.5]]},
   {n:'Clock tower',d:'Round the Ghantaghar',x:-88,z:-308,r:20,t:'duel',a:[[-86.5,-294.5]],b:[[-104.5,-315.5]]},
   {n:'Sweet shop',d:'Outside Thakur Ji Sweets',x:-83,z:-226,r:20,t:'duel',a:[[-90.5,-210.5]],b:[[-82.5,-242.5]]},
   {n:'Shiwala galis',d:'Tight lanes by the temple',x:-52,z:-204,r:22,t:'duel',a:[[-42.5,-188.5]],b:[[-62.5,-222.5]]},
   {n:'Station road',d:'Outside Kanpur Central',x:-112,z:-316,r:18,t:'duel',a:[[-100.5,-314.5]],b:[[-123.5,-318.5]]});
  {const e=document.createElement('style');e.textContent='#mkP button:not(.rnd){background-image:url(tex/places-kanpur.jpg)}';document.head.append(e)}
  PATH.length=0;PATH.push([-110,-315.5],[-86,-296],[-83.5,-258],[-86,-222],[-98,-184],[-101,-164],[-90,-132],[-60,-119],[-20,-128],[20,-134],[14,-90],[4,-56]);
}
return K})();
