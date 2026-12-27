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
 [[598,1198],[640,1080],[640,900],[690,620]],[[1220,1375],[1250,1240],[1300,1080],[1330,890]],
].map(P);
GL.push([[62,-85],[61,-48]],[[32,-73],[33,-48]],[[-22,-62],[-21,-48]],[[-62,-62],[-62,-48]],[[-24.2,-122.1],[-21.9,-115.5],[-18.2,-105.2],[-15.6,-100.6],[-8,-98.6],[3,-99.4],[17,-101.3]],[[1.5,-99.3],[5.5,-91.5],[13.8,-79.4]]);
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
 {t:'mall',n:'Mall',x:6.7,z:-116.7,yaw:0,W:1,D:1,H:20},
 {t:'church',n:'Christ Church',x:-11.5,z:-139.3,yaw:.305,W:8,D:7.2},
 {t:'museum',n:'Kanpur Museum',x:-117.8,z:-126.4,yaw:2.473,W:13,D:8},
 {t:'temple',m:'Temple_Medium',n:'Dwarkadhish Temple',x:-47.9,z:-186.3,yaw:1.843,W:10,D:11},
 {t:'temple',m:'Temple_Riverside',n:'Tapeshwari Devi Temple',x:-91.3,z:-181.2,yaw:-1.808,W:8.6,D:9},
 {t:'temple',m:'Temple_Small',n:'Jagannath Temple',x:-35.6,z:-228.9,yaw:-2.112,W:5.4,D:5.6},
 // metro: mir 1 = the door is at the viewer's right end of the front, -1 = at the left end. The stairs go down towards the other end
 {t:'metro',n:'Bada Chauraha',x:2.4,z:-144.23,yaw:.3415,W:10.5,D:5.6,mir:1,i:0},
 {t:'metro',n:'Nayaganj',x:-113.3,z:-180.7,yaw:-.869,W:10.5,D:5.6,mir:-1,i:1},
 {t:'metro',n:'Kanpur Central',x:-116.7,z:-308.57,yaw:2.998,W:10.5,D:5.6,mir:1,i:2},
 {t:'stadium',n:'Green Park',x:97.6,z:-95.2,yaw:-1.278,W:27,D:11}];
K.hero=HERO;
// the mall's walls, from the real outline: along Sarsaiya Ghat Road, round the corner that looks at the crossing, along the Mall Road.
// u runs in metres from left to right as seen from the street; n is the way out of the wall
const MALL={c:[6.7,-116.656],R:8.5,us:[-.9422,.335],un:[-.335,-.9422],o:[4,-114]};
MALL.s0=[MALL.c[0]+MALL.R*MALL.un[0],MALL.c[1]+MALL.R*MALL.un[1]];
MALL.S=(t,q=0)=>[Q(MALL.s0[0]+MALL.us[0]*t-MALL.un[0]*q),Q(MALL.s0[1]+MALL.us[1]*t-MALL.un[1]*q)]; /* t along the Mall Road, q into the block */
MALL.line=(()=>{const o=[],put=(x,z,a,b)=>{const p=o[o.length-1];o.push({x,z,nx:a,nz:b,u:p?p.u+hyp(x-p.x,z-p.z):0})};put(13.1,-104.6,.97,-.243);put(14.6,-110.6,.985,-.17);const A=-1.9124;for(let i=0;i<=16;i++){const t=A*i/16,c=Qc(t),s=Qs(t);put(Q(MALL.c[0]+MALL.R*c),Q(MALL.c[1]+MALL.R*s),c,s)}for(const t of[2.4,4.8,7.2]){const q=MALL.S(t);put(q[0],q[1],MALL.un[0],MALL.un[1])}return o})();
MALL.poly=[...MALL.line.map(p=>[p.x,p.z]),MALL.S(25),MALL.S(25,14),[-13.6,-102.2],[-8,-100.8],[3,-101.6],[12.6,-103.2]];
// the paved ground between those walls and the two roads
MALL.court=[[13.1,-104.6],[15.6,-105],[17.1,-111.4],[17.8,-117],[18,-123],[17.4,-130.5],[17,-134],[14,-131.3],[9.95,-129.7],[1.2,-126.6],[-10.1,-122.9],[-15.3,-121],[-22.4,-117.8],MALL.S(25),MALL.S(7.2),[3.9,-124.6],[8,-124.9],[13.2,-121.8],[15,-116.7]];
K.mall=MALL;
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
  {const fill=(p,v)=>{const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);for(let x=Math.floor(Math.min(...xs));x<=Math.max(...xs);x+=.5)for(let z=Math.floor(Math.min(...zs));z<=Math.max(...zs);z+=.5)if(inPoly(p,x+.25,z+.25)){const c=id(x+.25,z+.25);if(c>=0&&(v>0||occ[c]===0))occ[c]=v}};K.fill=fill;fill(MALL.court,-1)}
  for(const p of PARK){const xs=p.p.map(q=>q[0]),zs=p.p.map(q=>q[1]);for(let x=Math.min(...xs);x<Math.max(...xs);x+=.5)for(let z=Math.min(...zs);z<Math.max(...zs);z+=.5)if(inPoly(p.p,x,z)){const c=id(x,z);if(c>=0&&occ[c]===0)occ[c]=-3}}
  for(let i=0;i<NX;i++)for(let j=Math.floor((-41.8-Z0)*2);j<NZ;j++)occ[i+j*NX]=-4;
  const B=[];K.B=B;
  // does a W x D plot whose front centre is (x,z) and which faces yaw fit? ig: a neighbour it may touch
  const fits=(x,z,c,s,W,D,ig,m=.12)=>{const st=Math.max(.3,(W-2*m)/Math.ceil((W-2*m)/.7));for(let a=-W/2+m;a<=W/2-m+1e-6;a+=st)for(let b=-.2;b>=-D+m;b-=.7){const o=id(x+a*c+b*s,z-a*s+b*c);if(o<0||occ[o]<0||occ[o]>0&&occ[o]!==ig)return false}return true};
  const stamp=(x,z,c,s,W,D,v)=>{for(let a=-W/2;a<=W/2;a+=.35)for(let b=0;b>=-D;b-=.35){const o=id(x+a*c+b*s,z-a*s+b*c);if(o>=0&&occ[o]===0)occ[o]=v}};
  const add=(x,z,yaw,W,D,fl,o={})=>{const c=Qc(yaw),s=Qs(yaw);B.push({x,z,yaw,c,s,W,D,fl,H:o.H??fl*3.3+1.05,seed:r(1,99),sign:-1,...o});stamp(x,z,c,s,W,D,B.length);return B.length};
  for(const h of HERO){const v=add(h.x,h.z,h.yaw,h.W,h.D,3,{hero:h,shop:0,k:'hero'});if(h.t==='mall')K.fill(MALL.poly,v)}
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
// ---- vehicles you see up close: the bike and the car you drive, the police jeep, riders, caps
// parts: 21 front wheel, 22 back wheel, 23 what turns with the handlebar. Slots 6 and 7 blink red and blue
const PIX={P:'111101111100100',O:'111101101101111',L:'100100100100111',I:'111010010010111',C:'111100100100111',E:'111100111100111',U:'101101101101111',7:'111001001001001',8:'111101111101111',1:'010110010010111',2:'111001111100111',0:'111101101101111',5:'111100111001111',3:'111001111001111'};
// letters made of flat squares. c centre, r to the right, n normal, h letter height
const text=(m,t,c,r,u,n,h,col,o={})=>{const s=h/5,w=(t.length*4-1)*s,P=(x,y)=>[c[0]+r[0]*x+u[0]*y,c[1]+r[1]*x+u[1]*y,c[2]+r[2]*x+u[2]*y];[...t].forEach((ch,k)=>{const g=PIX[ch];if(!g)return;for(let j=0;j<5;j++)for(let a=0;a<3;a++){if(g[j*3+a]!=='1')continue;let b=a;while(b<2&&g[j*3+b+1]==='1')b++;const x0=-w/2+(k*4+a)*s,x1=-w/2+(k*4+b+1)*s,y1=h/2-j*s;m.face(P(x0,y1-s),P(x1,y1-s),P(x1,y1),P(x0,y1),n,col,o);a=b}});return m};
const CHR=[.72,.73,.76],DG=[.17,.17,.18];
const spokes=(m,x,y,z,r,w,n,col,o)=>{for(let i=0;i<n;i++){const a=i/n*6.28318;m.box([x,y+Math.cos(a)*r*.5,z+Math.sin(a)*r*.5],[w,r,r*.2],col,{...o,rx:a})}return m};
function bikeX(){
  const m=new Mesh,T={slot:1},F={part:23},FT={part:23,slot:1};
  for(const[z,p,w]of[[.66,21,.085],[-.62,22,.105]]){const o={part:p};m.cyl([-w/2,.3,z],[w/2,.3,z],.3,.3,24,BK,o).cyl([-w/2-.003,.3,z],[w/2+.003,.3,z],.245,.245,24,CHR,o).cyl([-w/2-.006,.3,z],[w/2+.006,.3,z],.215,.215,24,[.07,.07,.075],o).cyl([-.09,.3,z],[.09,.3,z],.05,.05,10,CHR,o);spokes(m,0,.3,z,.215,w+.02,5,[.42,.42,.44],o)}
  // what the handlebar turns: fork, mudguard, lamp, bar, mirrors
  for(const s of[1,-1]){m.cyl([.085*s,.3,.66],[.085*s,.98,.36],.027,.03,8,CHR,F).cyl([.085*s,.3,.66],[.085*s,.58,.536],.036,.036,8,DG,F).cyl([.13*s,1.02,.33],[.34*s,1.07,.24],.014,.014,6,CHR,F).cyl([.24*s,1.045,.283],[.37*s,1.075,.228],.024,.024,8,BK,F).cyl([.2*s,1.05,.3],[.29*s,1.27,.27],.007,.007,5,BK,F).ell([.31*s,1.3,.265],[.072,.045,.02],10,6,BK,F).ell([.31*s,1.3,.25],[.062,.036,.012],10,6,[.5,.56,.6],F).ell([.17*s,.93,.47],[.03,.025,.03],8,5,[1,.5,.08],F)}
  m.box([0,1,.34],[.26,.05,.1],DG,F).ell([0,.93,.44],[.135,.14,.13],12,8,W1,FT).ell([0,.92,.53],[.095,.095,.055],14,8,LAMP,{part:23,slot:4}).box([0,1.05,.38],[.17,.03,.1],BK,{...F,rx:-.5});
  for(let i=0;i<7;i++){const a=-.95+i*.3;m.box([0,.3+Math.cos(a)*.34,.66+Math.sin(a)*.34],[.11,.016,.115],W1,{part:23,slot:1,rx:a})}
  // tank, seat, side panels, tail
  m.ell([0,.86,.12],[.155,.125,.27],14,9,W1,T).ell([0,.965,.16],[.045,.02,.045],10,5,CHR).box([0,.72,.02],[.1,.1,.6],BK,{rx:.12});
  m.ell([0,.80,-.2],[.13,.055,.22],12,7,BK).ell([0,.83,-.52],[.125,.058,.24],12,7,BK).box([0,.79,-.38],[.2,.06,.62],BK);
  for(const s of[1,-1])m.ell([.115*s,.62,-.22],[.03,.12,.17],10,7,W1,T).ell([.1*s,.72,-.66],[.03,.06,.2],8,6,W1,T).cyl([.12*s,.86,-.6],[.09*s,.9,-.85],.012,.012,6,CHR).cyl([.16*s,.74,-.8],[.2*s,.74,-.82],.012,.012,5,BK).ell([.22*s,.74,-.82],[.032,.025,.025],8,5,[1,.5,.08]).cyl([.04*s,.3,-.62],[.12*s,.68,-.5],.016,.016,6,CHR).cyl([.12*s,.4,-.58],[.13*s,.70,-.42],.034,.034,8,[.55,.1,.06]);
  m.cyl([-.09,.9,-.85],[.09,.9,-.85],.012,.012,6,CHR).box([0,.78,-.83],[.13,.07,.05],TAIL,{slot:4});for(let i=0;i<6;i++){const a=-.25-i*.3;m.box([0,.3+Math.cos(a)*.37,-.62+Math.sin(a)*.37],[.13,.016,.125],DG,{rx:a})}
  // the number plate: UP 78 is Kanpur
  m.box([0,.6,-.97],[.2,.13,.012],[.92,.92,.88],{rx:-.2});text(m,'UP78',[0,.6,-.979],[-1,0,0],[0,.98,.2],[0,.2,-.98],.062,[.03,.03,.03]);
  // engine, exhaust, pegs, stand
  m.box([0,.36,-.02],[.2,.2,.36],[.36,.36,.38]);for(let i=0;i<5;i++)m.box([0,.48+i*.032,.1],[.2,.014,.17],[.46,.46,.48],{rx:.25});for(const s of[1,-1])m.cyl([.09*s,.36,-.04],[.15*s,.36,-.04],.1,.085,14,[.5,.5,.52]);
  m.cyl([-.05,.46,.18],[-.13,.27,.2],.02,.02,8,CHR).cyl([-.13,.27,.2],[-.15,.28,-.3],.022,.024,8,CHR).cyl([-.15,.28,-.3],[-.18,.36,-.86],.045,.05,12,CHR).cyl([-.18,.36,-.86],[-.181,.362,-.875],.03,.03,10,BK);
  m.cyl([-.26,.3,-.08],[.26,.3,-.08],.018,.018,6,BK).cyl([.1,.28,-.12],[.2,.06,-.02],.012,.012,5,BK).cyl([.14,.52,.2],[.2,.3,.24],.012,.012,5,CHR).cyl([-.14,.52,.2],[-.2,.3,.24],.012,.012,5,CHR);return m}
function carX(){
  const m=new Mesh,T={slot:1},GL={slot:5};
  // lower body, bonnet, cabin
  m.ext([[-1.78,.3],[1.66,.28],[1.8,.4],[1.82,.62],[1.72,.72],[.98,.86],[-1.74,.92],[-1.86,.78],[-1.86,.44]],.78,W1,T);for(const s of[1,-1])m.ext([[-1.72,.44],[1.62,.42],[1.7,.62],[.95,.78],[-1.7,.82]],.02,W1,{slot:1,x:.79*s}).box([.795*s,.36,0],[.04,.13,2.9],DG).box([.812*s,.56,-.05],[.008,.03,2.6],DG);
  m.ext([[-1.66,.9],[1.02,.85],[.38,1.38],[-1.36,1.40]],.655,[.04,.045,.05],GL);m.ext([[.44,1.345],[.3,1.42],[-1.2,1.47],[-1.42,1.39],[-1.3,1.36]],.64,W1,T);
  const pil=(a,b,r=.035)=>{for(const s of[1,-1])m.cyl([a[0]*s,a[1],a[2]],[b[0]*s,b[1],b[2]],r,r*.85,6,W1,T)};pil([.7,.86,1],[.62,1.39,.38]);pil([.69,.9,-.32],[.64,1.41,-.32],.045);pil([.7,.9,-1.62],[.62,1.41,-1.34],.06);
  for(const s of[1,-1]){m.box([.7*s,.885,-.32],[.05,.03,2.62],BK);m.box([.665*s,1.39,-.48],[.03,.03,1.75],W1,T);
    m.box([.6*s,.62,1.785],[.34,.16,.07],LAMP,{slot:4,ry:.18*s}).box([.6*s,.62,1.775],[.4,.21,.06],CHR,{ry:.18*s}).box([.69*s,.78,-1.83],[.15,.24,.06],TAIL,{slot:4}).box([.69*s,.62,-1.85],[.15,.07,.05],[1,.5,.08]);
    m.ell([.87*s,.95,.66],[.085,.065,.05],10,6,W1,T).box([.79*s,.92,.66],[.1,.02,.03],BK).box([.808*s,.70,.18],[.012,.022,.13],DG).box([.808*s,.71,-.86],[.012,.022,.13],DG).box([.802*s,.62,-.32],[.006,.5,.012],[.1,.1,.1]).box([.802*s,.62,.62],[.006,.42,.012],[.1,.1,.1]);
    for(const[z,p]of[[1.14,21],[-1.14,22]]){m.cyl([.60*s,.31,z],[.795*s,.31,z],.37,.37,18,BK);const o={part:p};m.cyl([.62*s,.3,z],[.80*s,.3,z],.3,.3,20,[.06,.06,.065],o).cyl([.79*s,.3,z],[.806*s,.3,z],.2,.2,18,CHR,o);spokes(m,.808*s,.3,z,.19,.012,6,[.3,.3,.32],o).cyl([.8*s,.3,z],[.82*s,.3,z],.045,.045,8,CHR,o)}}
  m.box([0,.38,1.82],[1.5,.17,.1],DG).box([0,.56,1.835],[.78,.1,.04],BK).box([0,.565,1.85],[.72,.012,.03],CHR).box([0,.40,-1.86],[1.52,.2,.1],DG).box([0,.62,-1.865],[.62,.16,.02],[.9,.9,.86]);text(m,'UP78',[0,.62,-1.878],[-1,0,0],[0,1,0],[0,0,-1],.095,[.03,.03,.03]);
  m.box([0,.38,1.88],[.46,.11,.01],[.9,.9,.86]);text(m,'UP78',[0,.38,1.888],[1,0,0],[0,1,0],[0,0,1],.07,[.03,.03,.03]);
  m.box([0,.905,-1.7],[.5,.03,.06],CHR).box([.25,1.02,-1.63],[.42,.015,.02],BK,{rz:.25}).cyl([-.5,.27,-1.84],[-.5,.27,-1.95],.03,.03,8,CHR);return m}
function jeep(){
  const m=new Mesh,WH=[.94,.94,.95],BL=[.05,.12,.42],GL={slot:5};
  m.ext([[-1.95,.42],[1.8,.4],[1.92,.55],[1.9,.86],[1.05,1.02],[-1.95,1.04]],.84,WH);m.ext([[-1.92,1.02],[.98,1.0],[.52,1.62],[-1.86,1.66]],.74,[.04,.045,.05],GL);m.ext([[.58,1.58],[.48,1.68],[-1.78,1.74],[-1.93,1.66],[-1.9,1.6]],.76,WH);
  for(const s of[1,-1]){m.box([.852*s,.74,-.05],[.02,.16,3.75],BL).box([.852*s,.62,-.05],[.018,.05,3.75],[.75,.09,.07]);text(m,'POLICE',[.866*s,.9,-.35],[0,0,-s],[0,1,0],[s,0,0],.17,BL);
    for(const[a,b,r]of[[[.76,1.0,1],[.72,1.62,.52],.045],[[.76,1.02,-.3],[.74,1.64,-.3],.05],[[.78,1.02,-1.86],[.74,1.65,-1.84],.08],[[.77,1.02,-1.1],[.74,1.65,-1.1],.05]])m.cyl([a[0]*s,a[1],a[2]],[b[0]*s,b[1],b[2]],r,r,6,WH);
    m.box([.62*s,.72,1.88],[.3,.2,.06],LAMP,{slot:4}).box([.74*s,.82,-1.96],[.13,.34,.04],TAIL,{slot:4}).ell([.94*s,1.08,.72],[.09,.08,.05],10,6,BK).box([.85*s,1.05,.72],[.12,.025,.03],BK).box([.9*s,.40,0],[.13,.05,1.9],DG);
    for(const[z,p]of[[1.2,21],[-1.2,22]]){m.cyl([.62*s,.42,z],[.86*s,.42,z],.46,.46,16,BK);const o={part:p};m.cyl([.64*s,.37,z],[.87*s,.37,z],.37,.37,20,[.06,.06,.065],o).cyl([.86*s,.37,z],[.878*s,.37,z],.21,.21,16,[.62,.63,.66],o);spokes(m,.88*s,.37,z,.2,.012,5,[.25,.25,.27],o)}}
  m.box([0,.5,1.94],[1.66,.2,.12],DG).box([0,.74,1.93],[.8,.22,.04],BK);for(let i=-3;i<=3;i++)m.box([i*.11,.74,1.95],[.03,.2,.03],CHR);for(const s of[1,-1])m.cyl([.42*s,.4,2.04],[.42*s,.98,2.0],.03,.03,8,BK);for(const y of[.55,.76,.96])m.cyl([-.42,y,2.03],[.42,y,2.03],.024,.024,6,BK);
  m.box([0,.52,-1.99],[1.66,.18,.12],DG).cyl([0,.98,-1.98],[0,.98,-2.14],.33,.33,18,BK).cyl([0,.98,-2.13],[0,.98,-2.15],.24,.24,16,WH);text(m,'112',[0,.98,-2.155],[-1,0,0],[0,1,0],[0,0,-1],.15,BL);text(m,'POLICE',[0,.965,1.44],[1,0,0],[0,.16,-.98],[0,.98,.16],.2,BL);
  m.box([0,1.79,.05],[1.18,.05,.24],BK).box([.32,1.86,.05],[.5,.11,.2],[1,.06,.04],{slot:6}).box([-.32,1.86,.05],[.5,.11,.2],[.08,.2,1],{slot:7}).box([0,1.86,.05],[.1,.11,.2],WH);return m}
// a person on a bike or behind a handlebar, for the traffic. Slot 1 shirt, slot 2 trousers
function riderP(seat=[0,.86,-.16],hand=[.3,1.05,.22],foot=[.2,.34,-.06],helmet=true){const m=new Mesh,S={slot:1},P={slot:2},[X,Y,Z]=seat,a=[X,Y+.02,Z],b=[X,Y+.47,Z+.10];
  m.cyl(a,b,.135,.165,9,W1,{...S,sx:1.2,sz:.78}).ell([X,Y+.5,Z+.11],[.2,.075,.11],9,5,W1,S).cyl([X,Y+.5,Z+.11],[X,Y+.62,Z+.13],.05,.048,7,SK).ell([X,Y+.72,Z+.15],[.082,.108,.098],10,7,SK);
  if(helmet)m.ell([X,Y+.745,Z+.14],[.125,.13,.14],12,8,W1,P).ell([X,Y+.72,Z+.235],[.085,.05,.05],10,5,BK,{slot:5});else m.ell([X,Y+.76,Z+.13],[.09,.09,.1],10,5,[.05,.035,.03]);
  for(const s of[1,-1]){const sh=[X+.19*s,Y+.47,Z+.10],h=[X+hand[0]*s,hand[1],hand[2]],e=[(sh[0]+h[0])/2+.05*s,(sh[1]+h[1])/2-.09,(sh[2]+h[2])/2-.04],hip=[X+.085*s,Y,Z+.04],f=[X+foot[0]*s,foot[1],foot[2]],k=[X+.15*s,(Y+foot[1])/2+.12,Math.max(Z,foot[2])+.34];
    m.cyl(sh,e,.052,.043,7,W1,S).cyl(e,h,.038,.032,7,SK).ell(h,[.04,.035,.05],7,5,SK).cyl(hip,k,.082,.06,8,W1,P).cyl(k,f,.058,.045,8,W1,P).ell([f[0],f[1]-.02,f[2]+.05],[.045,.04,.11],7,5,[.06,.05,.05])}return m}
function helmetP(){const m=new Mesh;return m.ell([0,.03,-.01],[.135,.15,.155],16,11,W1,{slot:1}).ell([0,.02,.075],[.108,.066,.085],14,8,BK,{slot:5}).ell([0,-.075,.07],[.095,.055,.085],12,6,W1,{slot:1})}
function stickP(){return new Mesh().cyl([0,-.42,0],[0,.42,0],.017,.02,7,[.45,.28,.12])}
// a police post by the road: a small hut in red and blue with a counter and an awning. Its board is a painted prop
function chowki(){const m=new Mesh,R=[.62,.10,.08],B=[.07,.13,.40],W=[.9,.88,.82];
  m.box([0,.08,0],[2.5,.16,2.1],[.5,.48,.45]).box([0,.62,0],[2.2,.92,1.8],R).box([0,1.12,0],[2.24,.1,1.84],W).box([0,1.62,-.86],[2.2,.95,.08],B).box([0,2.2,0],[2.6,.12,2.4],B).box([0,2.3,0],[2.7,.07,2.5],R);for(const s of[1,-1]){m.box([1.06*s,1.62,0],[.08,.95,1.8],B).box([1.06*s,1.62,.86],[.1,.95,.1],W).box([1.075*s,1.66,.05],[.08,.6,1.1],BK,{slot:5})}
  m.box([0,1.2,.92],[2.2,.06,.34],[.4,.26,.14]).cyl([.95,2.3,-.9],[.95,4.6,-.9],.03,.025,7,[.8,.8,.82]).box([.62,4.35,-.9],[.62,.4,.02],B).box([.62,4.35,-.9],[.62,.13,.022],[.75,.1,.08]);return m}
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
// a quad whose corners carry their own distance along the wall, so tile joints and glass panes follow a curve
Mesh.prototype.qu=function(P,N,U,c,slot){for(const i of[0,1,2,0,2,3]){const p=P[i],n=N.length>1?N[i]:N[0];this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],U[i],slot)}return this};
// ---- the mall at Bada Chauraha, modelled from photos of the real one: curved two-tone walls that lean out, a round window that looks
// at the crossing, a glass hall between two wings, columns on the terrace, and a wavy roof with six domes held up by a steel tree.
// The sign and the shop names on it are made up
const MROOF=(()=>{const g=(t,k)=>Math.exp(-(t/k)*(t/k)),sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
  const wall=t=>t<0?8.5-Math.sqrt(Math.max(0,72.25-t*t)):0,q0=t=>(wall(t)+1.3)*(1-sm(3.5,9.5,t))+(-2.9+1.2*sm(16,28,t))*sm(3.5,9.5,t),q1=t=>21-.36*Math.max(0,t);
  const h=(t,q)=>{const b=2.5*(t<8?g(t-8,9.5):g(t-8,15));return 17.1+b-(.35+.12*b)*sm(3,20,q)-1.1*sm(21,28.5,t)*sm(9,-3,q)+.30*Math.sin(q*.42+t*.16)*sm(2,7,q)};
  return{q0,q1,h,tl:b=>-4.9+4.3*b,tr:b=>27.6-1.4*b}})();
function zmall(){const m=new Mesh,L=MALL.line,[ox,oz]=MALL.o,BZ=[.53,.45,.37],SV=[.74,.745,.74],WT=[.90,.90,.89],WH=[.95,.95,.94],DKG=[.40,.41,.42],H1=8.6,H2=15.2,LN=.75,Um=L[L.length-1].u,ys=Math.atan2(MALL.un[0],MALL.un[1]),un=[MALL.un[0],0,MALL.un[1]],us=[MALL.us[0],0,MALL.us[1]],neg=v=>v.map(x=>-x),up=[0,1,0];
  const at=u=>{if(u>=Um){const p=L[L.length-1];return{x:p.x+us[0]*(u-Um),z:p.z+us[2]*(u-Um),nx:un[0],nz:un[2]}}let i=0;while(i<L.length-2&&L[i+1].u<u)i++;const a=L[i],b=L[i+1],f=(u-a.u)/(b.u-a.u),nx=a.nx+(b.nx-a.nx)*f,nz=a.nz+(b.nz-a.nz)*f,l=Math.hypot(nx,nz);return{x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,nx:nx/l,nz:nz/l}};
  const W=(u,y,off)=>{const p=at(u);return[p.x+p.nx*off-ox,y,p.z+p.nz*off-oz]},Nm=(u,k=0)=>{const p=at(u);return nrm([p.nx,k,p.nz])},S=(t,q,y)=>{const p=MALL.S(t,q);return[p[0]-ox,y,p[1]-oz]};
  const sb=(t,q,y,w,h,d,c,o={})=>m.box(S(t,q,y),[w,h,d],c,{ry:ys,...o});
  // one strip of wall from (a0,ya) to (b1,yb): a0,b0 = its left and right end at the bottom, a1,b1 at the top; o0,o1 = how far it stands out
  const strip=(a0,b0,a1,b1,ya,yb,o0,o1,c,sl,k=0,n=0)=>{n=n||Math.max(1,Math.ceil((b1-a1)/.85));for(let i=0;i<n;i++){const f=i/n,g=(i+1)/n,a=a0+(b0-a0)*f,b=a0+(b0-a0)*g,A=a1+(b1-a1)*f,B=a1+(b1-a1)*g;m.qu([W(a,ya,o0),W(b,ya,o0),W(B,yb,o1),W(A,yb,o1)],[Nm(a,k),Nm(b,k),Nm(B,k),Nm(A,k)],[a,b,B,A],c,sl)}};
  // the end of a strip, seen from the side
  const cheek=(ua,ub,ya,yb,oa,ob,d,sd,c,sl)=>{const p=W(ua,ya,oa),q=W(ub,yb,ob),e=at(ua),v=[e.nx*d,0,e.nz*d],r=q.map((x,i)=>x-v[i]),s=p.map((x,i)=>x-v[i]),t=[e.nz*sd,0,-e.nx*sd];m.qu([p,s,r,q],[t],[0,d,d,0],c,sl)};
  const uw=L[2].u+8.5*.98,NT=9.6,SB=-.95,e0=Um-2,e1=Um-.2,e2=Um+.6,wl=uw-4.3,wr=uw+3.5;
  // left wing, a step back; then the big curve, with a white field round the window; its right edge leans over the entrance
  strip(0,NT+1.3,0,NT+.1,0,H1,SB-LN,SB,SV,7,-.08);strip(0,NT+.1,0,NT+.1,H1+.12,H2,SB,SB,BZ,6);
  strip(NT+1.3,e0,NT,e1,0,H1,-LN,0,SV,7,-.08,30);strip(NT,wl,NT,wl,H1+.12,H2,0,0,BZ,6);strip(wl,wr,wl,wr,H1+.12,H2,.03,.03,WT,7);strip(wr,e1,wr,e2,H1+.12,H2,0,0,BZ,6);
  cheek(NT+1.3,NT,0,H1,-LN,0,1.2,1,WT,7);cheek(NT,NT,H1,H2,0,0,1.2,1,WT,7);cheek(e0,e1,0,H1,-LN,0,3.4,-1,SV,7);cheek(e1,e2,H1+.12,H2,0,0,3.4,-1,BZ,6);
  // the dark line between the two colours, the lit edge on top, the parapet
  for(const[a,b,o]of[[0,NT,SB],[NT,e2,0]]){strip(a,b,a,b,H1,H1+.12,o-.08,o-.08,[.12,.11,.10],0);strip(a,b,a,b,H2,H2+.14,o+.07,o+.07,[1,.78,.42],4);const n=Math.ceil((b-a)/.9);for(let i=0;i<n;i++){const A=a+(b-a)*i/n,B=a+(b-a)*(i+1)/n;m.qu([W(A,H2+.14,o+.09),W(B,H2+.14,o+.09),W(B,H2+.14,o-.42),W(A,H2+.14,o-.42)],[up],[0,0,0,0],[.72,.72,.71],0);m.qu([W(A,H2+.14,o-.42),W(B,H2+.14,o-.42),W(B,14.1,o-.42),W(A,14.1,o-.42)],[neg(Nm(A))],[0,0,0,0],[.80,.80,.79],0)}}
  // the terrace: paving, white columns, the set-back glass storey, and the plant that keeps the place cool
  {const c=[-1-ox,14.12,-112-oz],P=MALL.poly;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];m.tri(c,[a[0]-ox,14.12,a[1]-oz],[b[0]-ox,14.12,b[1]-oz],up,up,up,[.62,.57,.50],{slot:13})}}
  const rh=(t,q)=>MROOF.h(t,q)-.46,tq=p=>{const x=p[0]+ox-MALL.s0[0],z=p[2]+oz-MALL.s0[1];return[x*us[0]+z*us[2],-(x*un[0]+z*un[2])]};
  for(let u=NT+5.2;u<Um-.5;u+=2.95){const p=W(u,14.1,-1.75),[t,q]=tq(p);if(q<MROOF.q0(t)-.05)continue;m.cyl(p,[p[0],rh(t,q),p[2]],.27,.27,14,WH)}
  for(let i=0;i<12;i++){const a=NT+6+i*(Um-NT-7)/12,b=NT+6+(i+1)*(Um-NT-7)/12,A=W(a,14.1,-4.4),B=W(b,14.1,-4.4),[ta,qa]=tq(A),[tb,qb]=tq(B);m.qu([A,B,[B[0],rh(tb,qb),B[2]],[A[0],rh(ta,qa),A[2]]],[Nm(a)],[a,b,b,a],[.18,.25,.26],8)}
  for(const[t,q,w,h,d,c]of[[-6.6,11.6,1.7,1.4,1.3,[.80,.81,.80]],[-5.4,13.7,1.7,1.4,1.3,[.80,.81,.80]],[-4.3,15.8,1.7,1.4,1.3,[.78,.79,.78]],[-6.0,9.2,2.2,.9,1.6,[.20,.42,.64]],[-3.4,18.2,2.4,1.5,1.7,[.20,.42,.64]],[-3.2,10.6,1.2,2.2,2.4,WH],[-2.2,13.4,1.2,2.2,2.4,WH]])sb(t,q,14.1+h/2,w,h,d,c);
  // the round window: a thick terracotta ring that stands out from the curve, dark glass with a grid
  {const t=-.98,c=Math.cos(t),s=Math.sin(t),P=(r,y=0,a=0)=>[MALL.c[0]+c*r-s*a-ox,7.6+y,MALL.c[1]+s*r+c*a-oz],R=8.5,RD=[.56,.27,.17];m.cyl(P(R-1.3),P(R+.75),3.15,3.15,44,RD,{open:1}).cyl(P(R+.75),P(R+.55),3.15,2.72,44,RD,{open:1}).cyl(P(R+.05),P(R+.55),2.72,2.72,44,RD,{open:1});
    const g=[c,0,s];for(let i=0;i<44;i++){const a=i/44*6.28318,b=(i+1)/44*6.28318;m.tri(P(R+.2),P(R+.2,Math.sin(a)*2.75,Math.cos(a)*2.75),P(R+.2,Math.sin(b)*2.75,Math.cos(b)*2.75),g,g,g,[.22,.27,.29],{slot:5})}
    for(let i=-3;i<=3;i++){const w=Math.sqrt(Math.max(0,7.4-(i*.72)*(i*.72)));m.cyl(P(R+.24,-w,i*.72),P(R+.24,w,i*.72),.035,.035,4,[.62,.64,.64]).cyl(P(R+.24,i*.72,-w),P(R+.24,i*.72,w),.035,.035,4,[.62,.64,.64])}
    // small white shop plates on the white field
    for(let i=0;i<6;i++)for(let j=0;j<8;j++){const u=wl+.25+i*1.24,y=H1+.42+j*.78,du=u+.52-uw,dy=y+.33-7.6;if(Math.hypot(du,dy)<3.75||y>H2-.7)continue;m.qu([W(u,y,.09),W(u+1.08,y,.09),W(u+1.08,y+.68,.09),W(u,y+.68,.09)],[Nm(u+.5)],[0,1,1,0].map(v=>v+(i+j*7)*2),[.96,.96,.95],9)}}
  // boards: the name on the parapet, shops on the walls
  const board=(u,y,w,h,off,i)=>{const p=at(u),r=[p.nz*w/2,0,-p.nx*w/2];m.box(W(u,y,off-.07),[w+.12,h+.12,.12],[.10,.10,.11],{ry:Math.atan2(p.nx,p.nz)});plate(m,W(u,y,off),r,h/2,[p.nx,0,p.nz],i)},lean=y=>-LN*(1-y/H1);
  board(uw-.4,H2+.62,5.5,1.02,.12,0);for(const[u,y,i]of[[wr+3.1,11.2,1],[wr+7.3,11.2,2],[wr+3.1,6.6,3],[wr+7.3,6.6,4]])board(u,y,3.75,1.42,(y<H1?lean(y):0)+.55,i);board(4.6,11.6,3.4,1.3,SB+.2,13);board(5.2,6.7,3.2,1.2,SB+lean(6.7)+.2,3);
  // lit shop windows along the foot of the wall
  const win=(u,o)=>{const a=u-.85,b=u+.85,f=o+lean(1.2)+.10,g=o+lean(2.5)+.10;m.qu([W(a,.35,f),W(b,.35,f),W(b,2.35,g),W(a,2.35,g)],[Nm(u)],[0,1.7,1.7,0].map(v=>v+Math.round(u*7)*4),[.9,.8,.6],17);for(const x of[a,b]){const p=at(x);m.box(W(x,1.35,f+.03),[.09,2.08,.12],[.30,.31,.32],{ry:Math.atan2(p.nx,p.nz)})}for(const y of[.32,2.4]){const p=at(u);m.box(W(u,y,f+.03),[1.8,.09,.12],[.30,.31,.32],{ry:Math.atan2(p.nx,p.nz)})}};
  for(const u of[2,4.7,7.4])win(u,SB);for(const u of[NT+4,NT+6.9,NT+9.8,NT+12.7,NT+15.6,NT+18.5,NT+21.4])win(u,0);
  {const p=at(NT+.5);for(let k=0;k<3;k++)m.box(W(NT+.4,.09+k*.16,.9-k*.36),[2.6,.18,.8],[.72,.63,.52],{ry:Math.atan2(p.nx,p.nz)})}
  // glass hall: rooms and floors behind the glass exist only in the shader
  m.qu([S(4.4,3.1,0),S(15.2,3.1,0),S(15.2,3.1,17.6),S(4.4,3.1,17.6)],[un],[0,10.8,10.8,0],[.2,.3,.33],8);
  sb(10.6,1.6,3.75,8.4,.26,3.4,WH);sb(10.6,1.6,3.58,8,.06,3,[1,.9,.7],{slot:4});for(let i=0;i<=6;i++)sb(7.6+i,2.95,1.35,.09,2.7,.14,ST_);sb(10.6,2.95,2.72,6.1,.1,.14,ST_);for(let k=0;k<3;k++)sb(10.4,1.9+k*.4-.5,.07+k*.0,8.2-k*.3,.1,.8,[.72,.63,.52]);
  // wing two: brown wall, a glass bay, then a silver front that steps forward with a slanted edge
  const wq=(t0,t1,T0,T1,ya,yb,q,c,sl)=>m.qu([S(t0,q,ya),S(t1,q,ya),S(T1,q,yb),S(T0,q,yb)],[un],[t0+60,t1+60,T1+60,T0+60],c,sl),sideL=(t0,T0,ya,yb,q0,q1,c,sl)=>m.qu([S(t0,q1,ya),S(t0,q0,ya),S(T0,q0,yb),S(T0,q1,yb)],[neg(us)],[0,q1-q0,q1-q0,0],c,sl);
  wq(15.2,19.6,15.2,19.6,0,H2,0,BZ,6);sideL(15.2,15.2,0,H2,0,3.2,BZ,6);wq(17,25,19.2,25,0,H1,-.6,SV,7);sideL(17,19.2,0,H1,-.6,0,WT,7);wq(19.2,25,19.2,25,H1+.12,H2,-.6,BZ,6);sideL(19.2,19.2,H1+.12,H2,-.6,0,BZ,6);wq(19.2,25,19.2,25,H1,H1+.12,-.52,[.12,.11,.10],0);
  sb(17.35,-.5,7.4,2,8.2,1,[.42,.58,.58],{slot:5});for(const x of[16.35,17.35,18.35])sb(x,-1,7.4,.08,8.3,.08,WH);for(let j=0;j<7;j++)sb(17.35,-1,3.3+j*1.36,2.06,.07,.08,WH);sb(17.35,-.62,9.2,1.2,2.2,.1,[.10,.46,.50],{slot:4});sb(17.35,-.62,6.4,1.2,2.2,.1,[.80,.44,.12],{slot:4});
  for(const[t0,t1,q]of[[15.2,19.2,-.08],[19.2,25,-.68]])m.qu([S(t0,q,H2),S(t1,q,H2),S(t1,q,H2+.14),S(t0,q,H2+.14)],[un],[0,1,1,0],[1,.78,.42],4),m.qu([S(t0,q,H2+.14),S(t1,q,H2+.14),S(t1,q+.5,H2+.14),S(t0,q+.5,H2+.14)],[up],[0,0,0,0],[.72,.72,.71],0),m.qu([S(t0,q+.5,H2+.14),S(t1,q+.5,H2+.14),S(t1,q+.5,14.1),S(t0,q+.5,14.1)],[neg(un)],[0,0,0,0],[.80,.80,.79],0);
  const rb=(t,y,i)=>{sb(t,-.72,y,2.56,1.06,.12,[.10,.10,.11]);plate(m,S(t,-.8,y),[us[0]*1.22,0,us[2]*1.22],.46,un,i)};rb(20.9,11.6,4);rb(23.6,11.6,13);rb(20.9,10.3,2);rb(23.6,10.3,1);
  for(const t of[19.6,21.7,23.8]){m.qu([S(t-.85,-.66,.35),S(t+.85,-.66,.35),S(t+.85,-.66,2.35),S(t-.85,-.66,2.35)],[un],[0,1.7,1.7,0].map(v=>v+Math.round(t*7)*4),[.9,.8,.6],17);for(const x of[-.85,.85])sb(t+x,-.68,1.35,.09,2.08,.12,[.30,.31,.32]);for(const y of[.32,2.4])sb(t,-.68,y,1.8,.09,.12,[.30,.31,.32])}
  for(let k=0;k<5;k++){const t=16.6+k*2.05,q=1.4;m.cyl(S(t,q,14.1),S(t,q,rh(t,q)),.24,.24,12,WH)}m.qu([S(15.6,4.2,14.1),S(25,4.2,14.1),S(25,4.2,rh(25,4.2)),S(15.6,4.2,rh(15.6,4.2))],[un],[0,9.4,9.4,0],[.18,.25,.26],8);
  // the sides nobody photographs
  {const P=[S(25,-.6,0),S(25,14,0),...MALL.poly.slice(MALL.line.length+2).map(p=>[p[0]-ox,0,p[1]-oz]),W(0,0,SB)];let u=200;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],l=Math.hypot(b[0]-a[0],b[2]-a[2]),nn=[-(b[2]-a[2])/l,0,(b[0]-a[0])/l];for(const[ya,yb,c,sl]of[[0,H1,SV,7],[H1,H2+.14,BZ,6]])m.qu([[a[0],ya,a[2]],[b[0],ya,b[2]],[b[0],yb,b[2]],[a[0],yb,a[2]]],[nn],[u,u+l,u+l,u],c,sl);u+=l}}
  // the roof: one wavy sheet, white steel below, a white edge, an open frame at the right end
  const RF=MROOF,nt=34,nq=12,rp=(i,j,k=0)=>{const b=j/nq,t=RF.tl(b)+(RF.tr(b)-RF.tl(b))*i/nt,q=RF.q0(t)+(RF.q1(t)-RF.q0(t))*b;return{t,q,p:S(t,q,RF.h(t,q)+k)}},rn=(i,j)=>{const a=rp(Math.max(0,i-1),j).p,b=rp(Math.min(nt,i+1),j).p,c=rp(i,Math.max(0,j-1)).p,d=rp(i,Math.min(nq,j+1)).p,x=nrm(cross([d[0]-c[0],d[1]-c[1],d[2]-c[2]],[b[0]-a[0],b[1]-a[1],b[2]-a[2]]));return x[1]<0?neg(x):x};
  for(let i=0;i<nt;i++)for(let j=0;j<nq;j++){const A=rp(i,j),B=rp(i+1,j),C=rp(i+1,j+1),D=rp(i,j+1),N=[rn(i,j),rn(i+1,j),rn(i+1,j+1),rn(i,j+1)];m.qu([A.p,B.p,C.p,D.p],N,[A.t,B.t,C.t,D.t],[.60,.61,.65],10);const k=-.42;m.qu([rp(i,j,k).p,rp(i+1,j,k).p,rp(i+1,j+1,k).p,rp(i,j+1,k).p],N.map(neg),[A.t,B.t,C.t,D.t],WH,12)}
  const rim=(a,b,N)=>{const A=rp(...a),B=rp(...b);m.qu([rp(...a,-.46).p,rp(...b,-.46).p,rp(...b,.10).p,rp(...a,.10).p],[N],[A.t,B.t,B.t,A.t],WH,0)};for(let i=0;i<nt;i++){rim([i,0],[i+1,0],un);rim([i,nq],[i+1,nq],neg(un))}for(let j=0;j<nq;j++){rim([0,j],[0,j+1],neg(us));rim([nt,j],[nt,j+1],us)}
  for(let t=-3.4;t<27;t+=2.4){const a=RF.q0(t)+.12;let p=null;for(let i=0;i<=4;i++){const q=a+i*2.1,c=S(t,q,rh(t,q)-.06);if(p)m.cyl(p,c,.085,.085,4,WH);p=c}}
  for(let k=0;k<4;k++){const t=18+k*2.25,q=RF.q0(t)+1.7,f=(a,b,e)=>S(t+a,q+b,RF.h(t+a,q+b)+e);m.qu([f(-.85,-.95,.05),f(.85,-.95,.05),f(.85,.95,.05),f(-.85,.95,.05)],[up],[0,0,0,0],[.10,.11,.12],0);for(const[a,b,c,d]of[[-1,-1.1,1,-1.1],[-1,1.1,1,1.1],[-1,-1.1,-1,1.1],[1,-1.1,1,1.1]])m.cyl(f(a,b,.1),f(c,d,.1),.11,.11,4,WH)}
  // domes of blue glass in black rings, and the white seams between the sheets of the roof
  for(const[t,q,a,b]of[[-.4,8.4,1.8,1.25],[4.6,14.6,2,1.3],[8.4,6.2,2.05,1.35],[10.4,15.2,1.9,1.25],[14.2,8.0,2.05,1.35],[18.4,13,2.2,1.4]]){const D=(r,k,e)=>{const x=k/24*6.28318,T=t+Math.cos(x)*a*r,J=q+Math.sin(x)*b*r;return S(T,J,RF.h(t,q)+e)},nd=(r,k)=>{const x=k/24*6.28318;return nrm([us[0]*Math.cos(x)*r-un[0]*Math.sin(x)*r,1.1,us[2]*Math.cos(x)*r-un[2]*Math.sin(x)*r])};
    for(let k=0;k<24;k++){const R3=[0,.36,.7,1],E3=[.98,.84,.52,.12];for(let j=0;j<3;j++)m.qu([D(R3[j],k,E3[j]),D(R3[j+1],k,E3[j+1]),D(R3[j+1],k+1,E3[j+1]),D(R3[j],k+1,E3[j])],[nd(R3[j],k),nd(R3[j+1],k),nd(R3[j+1],k+1),nd(R3[j],k+1)],[k,k,k+1,k+1],[.33,.56,.80],16);m.qu([D(1,k,.14),D(1.2,k,.20),D(1.2,k+1,.20),D(1,k+1,.14)],[up],[0,0,0,0],[.07,.07,.08],0);m.qu([D(1.2,k,.20),D(1.23,k,-.25),D(1.23,k+1,-.25),D(1.2,k+1,.20)],[nd(1.6,k)],[0,0,0,0],[.07,.07,.08],0)}}
  // the steel tree at the entrance
  {const b=(t,q,y)=>S(t,q,y),t0=9.4,q0=-1.6;m.cyl(b(t0,q0,0),b(t0,q0,.5),.55,.5,16,[.60,.60,.60]).cyl(b(t0,q0,0),b(t0,q0,10.4),.34,.3,16,WH);for(const[t,q]of[[5.4,-1.2],[13.4,-2.3],[9.4,-2.4],[8,2.2],[11.4,2.2]])m.cyl(b(t0,q0,10.1),b(t,q,rh(t,q)),t===t0?.24:.17,.12,10,WH)}
  // stone paving between the walls and the kerb line, walked along both at once
  {const Y=.03,T=(a,b,d)=>m.tri([a[0]-ox,Y,a[1]-oz],[b[0]-ox,Y,b[1]-oz],[d[0]-ox,Y,d[1]-oz],up,up,up,[.70,.63,.54],{slot:13}),O=[[13.1,-104.6],[15.4,-105],[16.7,-111.4],[17.5,-117],[17.5,-123],[17,-130.4],[16.4,-132],[12.9,-130.4],[7,-128.2],[1.2,-126.2],[-4.5,-124.3],[-10.1,-122.5],[-15.2,-120.6],[-20.3,-118.4],[-22.2,-117.4]],IN=[...MALL.line.map(p=>[p.x-p.nx*1.8,p.z-p.nz*1.8]),MALL.S(7.2,3.2),MALL.S(15.2,3.2),MALL.S(15.2,.5),MALL.S(25,.5)];let i=0,j=0;const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);while(i<O.length-1||j<IN.length-1){const di=i<O.length-1?D(O[i+1],IN[j]):1e9,dj=j<IN.length-1?D(O[i],IN[j+1]):1e9;if(di<dj){T(O[i],O[i+1],IN[j]);i++}else{T(O[i],IN[j+1],IN[j]);j++}}}
  return m}
// where the mall is solid: [t or outline part, ...] turned into boxes by the builder. Planters in front of it: [u, length] along the wall
const MPLANT=[[1.4,3],[5.6,3.2],[12.6,3.4],[17.2,2.2],[22.4,2.2],[25.6,3],[29.6,3],[33.2,2.6]],MPLANT2=[18.6,20.7,22.8,24.6];
// a clipped round bush
function bush(){const m=new Mesh,R1=rng(5);for(let i=0;i<5;i++){const a=i*1.256,r=i?.2:0;m.ell([Math.cos(a)*r,.26+(i?0:.08),Math.sin(a)*r],[.26+R1()*.06,.27,.26+R1()*.06],7,5,i%2?[.19,.34,.12]:[.25,.42,.15])}return m}
const ST_=[.70,.71,.72];
// a tall palm, as they stand in front of the mall
function palm(){const m=new Mesh,TR=[.52,.47,.40],G1=[.20,.36,.12],G2=[.30,.44,.16];m.cyl([0,0,0],[.06,1.8,.02],.2,.15,8,TR).cyl([.06,1.8,.02],[.1,3.9,.05],.15,.12,8,TR).cyl([.1,3.9,.05],[.1,4.8,.05],.13,.09,8,[.34,.46,.20]);
  for(let i=0;i<13;i++){const a=i*2.4,e=.95-.09*(i%7),c=Math.cos(a),s=Math.sin(a),l=2.3+.25*(i%3);let p=[.1,4.75,.05],v=e;for(let k=0;k<4;k++){const q=[p[0]+c*l/4*Math.cos(v),p[1]+l/4*Math.sin(v),p[2]+s*l/4*Math.cos(v)],w=[.16,.42,.46,.3,.04],wa=w[k],wb=w[k+1],col=i%2?G1:G2;for(const sd of[1,-1]){const n=nrm([-s*sd*.35,1,c*sd*.35]),A=[p[0]-s*sd*wa,p[1]-wa*.55,p[2]+c*sd*wa],B=[q[0]-s*sd*wb,q[1]-wb*.55,q[2]+c*sd*wb];m.tri(p,q,B,n,n,n,col,{});m.tri(p,B,A,n,n,n,col,{})}p=q;v-=.5}}return m}
function museum(){const m=new Mesh,B=[.62,.24,.16],S2=[.93,.85,.68];m.box([0,3.6,-4.1],[13,7.2,7.8],B).box([0,7.35,-4.1],[13.5,.35,8.3],S2).box([0,3.55,0],[13.1,.26,.5],S2);for(let i=-3;i<=3;i++){arch(m,i*1.75,.1,1.15,2.9,-.17,i?DK:[.2,.1,.05]);arch(m,i*1.75,.05,1.45,3.15,-.2,S2);arch(m,i*1.75,4.2,.95,2.3,-.17,GL_,{slot:5});arch(m,i*1.75,4.05,1.2,2.6,-.2,S2)}
  m.box([0,5,-1.5],[4,10,3.2],B).box([0,10.1,-1.5],[4.4,.3,3.6],S2);arch(m,0,.1,2,5.6,.12,DK);arch(m,0,.05,2.5,6,.09,S2);kiosk(m,0,10.2,-1.5,1.3,[.86,.8,.68]);for(const s of[1,-1]){m.cyl([6.2*s,0,-.8],[6.2*s,8.6,-.8],.85,.8,10,B);kiosk(m,6.2*s,8.6,-.8,.62,[.86,.8,.68])}return m}
function stadium(){const m=new Mesh,C2=[.80,.78,.72],G2=[.10,.36,.20];m.box([0,3.6,-1.2],[27,7.2,2.4],C2).ext([[-27/2,7.2],[27/2,7.2],[27/2,7.7],[-27/2,7.7]],5.4,[.86,.87,.88],{z:1,c:-4.6}).box([0,6.2,.03],[27,.9,.1],G2).box([0,.35,.05],[27,.7,.16],G2);
  for(let i=-6;i<=6;i++){m.box([i*2.1,3.4,.14],[.34,6.8,.34],[.9,.88,.82]);if(i<6)m.box([i*2.1+1.05,1.35,.02],[1.35,2.5,.12],Math.abs(i+.5)<2?DK:[.16,.30,.46]).box([i*2.1+1.05,4.4,.02],[1.35,1.5,.12],DK)}
  for(const s of[1,-1]){m.cyl([10.8*s,0,-9],[10.8*s,24,-9],.42,.24,8,[.72,.74,.76]).box([10.8*s,25.4,-9],[5,3.4,.3],[.3,.32,.34],{rx:.22});for(let i=0;i<4;i++)for(let j=0;j<3;j++)m.box([10.8*s-1.75+i*1.17,24.4+j*1,-8.75+j*.2],[.85,.72,.12],[1,.96,.86],{slot:4,rx:.22})}return m}
function gate(){const m=new Mesh,B=[.80,.40,.18],S2=[.93,.80,.55];for(const s of[1,-1]){m.box([3.6*s,2.6,0],[1.3,5.2,1.3],B).box([3.6*s,.3,0],[1.6,.6,1.6],S2).box([3.6*s,5.3,0],[1.6,.25,1.6],S2);kiosk(m,3.6*s,5.4,0,.55,[.92,.55,.12])}m.box([0,4.75,0],[6,1.3,.8],B).box([0,5.5,0],[6.4,.22,1.1],S2);kiosk(m,0,5.6,0,.7,[.92,.55,.12]);return m}
// ---- the metro. Every station is built in its own frame: z runs along the tracks from the street door (0) down the stairs (4.2 to 15.2),
// through the ticket hall (to 23.4), along the platform (to 53.4) and past its end (57). x is to the left of that walk, 0 in the middle
const PF=-6.6,TB=-7.65,HC=-3.1,PX=3.05,TX=4.5,WX=6.65,S0=4.2,S1=15.2,ZG=23.4,ZP=53.4,ZE=57,OP=10.25,CARL=4.87;
const stairY=s=>-Math.min(1,Math.max(0,(s-S0)/(S1-S0)))*-PF,ceilY=s=>-.45-(Math.min(S1,Math.max(OP,s))-OP)/(S1-OP)*(-.45-HC),vaultY=x=>-3.7+2.1*Math.sqrt(Math.max(0,1-x*x/(WX*WX)));
const mWH=[.95,.95,.94],mOR=[.95,.38,.07],mGR=[.66,.67,.69],mDK=[.10,.10,.11],mST=[.78,.79,.80],mTL=[.60,.61,.63];
// board i of the second picture on a flat rectangle: c centre, r half width vector, h half height, n normal
// e: how much of the board's left and right end to leave out, for short words that should look bigger
const plate=(m,c,r,h,n,i,e=0)=>{const P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[c[0]+r[0]*a,c[1]+h*b,c[2]+r[2]*a]);[0,1,2,0,2,3].forEach(k=>{const p=P[k];m.v.push(p[0],p[1],p[2],n[0],n[1],n[2],k===1||k===2?1-e:e,k>1?1:0,i/64,0,24)});return m};
const wallX=(m,x,nx,z0,z1,y0,y1,c,slot)=>m.qu([[x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0]],[[nx,0,0]],[z0,z1,z1,z0],c,slot),wallZ=(m,z,nz,x0,x1,y0,y1,c,slot)=>m.qu([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]],[[0,0,nz]],[x0,x1,x1,x0],c,slot),flatY=(m,y,ny,x0,x1,z0,z1,c,slot)=>m.qu([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],[[0,ny,0]],[0,0,0,0],c,slot);
// the house on the street, seen from outside. m: 1 = its front is on the +x side, -1 = on the other
function metroTop(m){const M=new Mesh,X=2.8*m,T={slot:11},WT=[.90,.90,.88];
  M.box([X-.12*m,1.45,.275],[.24,2.9,.55],mTL,T).box([X-.12*m,1.45,3.95],[.24,2.9,.4],mTL,T).box([X-.12*m,.42,7.32],[.24,.84,6.35],mTL,T);
  M.box([X-.14*m,1.87,7.32],[.05,2.06,6.35],[.40,.46,.48],{slot:5});for(let i=0;i<=6;i++)M.box([X-.09*m,1.87,4.15+i*1.058],[.09,2.06,.06],mST);for(const y of[.86,1.55,2.86])M.box([X-.09*m,y,7.32],[.1,.06,6.35],mST);
  M.box([X+.04*m,3.8,5.25],[.36,1.82,10.7],mTL,T).box([0,2.36,.12],[5.36,4.7,.24],mTL,T).box([0,2.36,10.38],[5.36,4.7,.24],mTL,T).box([-X+.12*m,2.36,5.25],[.24,4.7,10.5],mTL,T).box([0,4.78,5.25],[5.7,.16,10.6],[.46,.46,.47]);
  M.box([-.55*m,6.8,7.45],[4.4,3.9,6.1],WT,T).box([-.55*m,8.05,7.45],[4.5,.5,6.2],mOR).box([-.55*m,8.8,7.45],[4.6,.14,6.3],[.5,.5,.5]);
  for(const z of[.5,3.8]){M.box([X+1*m,.95,z],[2,.05,.05],mST).box([X+1*m,.52,z],[2,.04,.04],mST);for(const a of[.05,1,1.95])M.box([X+a*m,.48,z],[.05,.96,.05],mST)}
  for(const z of[5,6.3,7.6,8.9]){const x=X+.62*m;M.cyl([x,0,z],[x,.5,z],.24,.33,12,[.48,.42,.30]).cyl([x,.46,z],[x,.5,z],.28,.28,10,[.18,.12,.08])}
  flatY(M,.028,1,Math.min(X,X+2.9*m),Math.max(X,X+2.9*m),-.4,10.9,[.66,.65,.63],13);
  // a sign post you can find from far away: a black slab, an orange ring and an M
  {const x=X+1.95*m,z=-.62;M.box([x,2.45,z],[1.15,4.9,.24],[.12,.12,.13]).box([x,.95,z],[1.19,.34,.28],mOR);for(const s of[1,-1]){M.cyl([x,4.05,z+.13*s],[x,4.05,z+.17*s],.46,.46,26,[1,.42,.08],{slot:4}).cyl([x,4.05,z+.15*s],[x,4.05,z+.185*s],.35,.35,24,[.05,.05,.05]);for(const a of[1,-1])M.box([x+a*.18,4.05,z+.2*s],[.07,.36,.03],[1,.97,.9],{slot:4}).box([x+a*.082,4.085,z+.2*s],[.062,.27,.03],[1,.97,.9],{slot:4,rz:-a*.56});
    for(let i=0;i<5;i++)M.box([x,3.1-i*.3,z+.125*s],[.7-(i%2)*.2,.09,.02],[.75,.74,.70])}}
  return M}
// what you see once you are through the door, and the way down
function metroIn(m){const M=new Mesh,X=2.49*m,W={},q=(x,nx,a,b,y0,y1,c=mGR,s=22)=>wallX(M,x,nx,a,b,y0,y1,c,s);
  flatY(M,.016,1,-2.55,2.55,.24,S0,[.5,.5,.5],20);for(const s of[1,-1]){flatY(M,.016,1,Math.min(s*1.6,s*2.55),Math.max(s*1.6,s*2.55),S0,OP,[.5,.5,.5],20);M.box([s*1.68,.5,(S0+OP)/2],[.07,1,OP-S0],mWH).cyl([s*1.68,1.03,S0],[s*1.68,1.03,OP],.035,.035,8,mST,{slot:26})}
  q(-X,m,.24,10.26,0,4.45);q(X,-m,.24,.55,0,4.45);q(X,-m,3.75,4.15,0,4.45);q(X,-m,.55,3.75,2.75,4.45);q(X,-m,4.15,10.26,0,.84);q(X,-m,4.15,10.26,2.88,4.45);q(X,-m,4.15,10.26,.84,2.88,[.5,.5,.5],32);
  wallZ(M,.3,1,-2.55,2.55,0,4.45,mGR,22);wallZ(M,10.2,-1,-2.55,2.55,-.46,4.45,mGR,22);flatY(M,4.45,-1,-2.55,2.55,.24,10.26,mWH,21);for(const x of[-1.3,1.3])M.box([x,4.38,5.2],[.16,.08,8.6],mWH,{slot:4});
  const N=22;for(const s of[1,-1])for(let i=0;i<N;i++){const a=S0+(S1-S0)*i/N,b=S0+(S1-S0)*(i+1)/N,ta=a<OP-.01?0:ceilY(a),tb=b<=OP+.01?0:ceilY(b);M.qu([[s*1.6,stairY(a)-.25,a],[s*1.6,stairY(b)-.25,b],[s*1.6,tb,b],[s*1.6,ta,a]],[[-s,0,0]],[a,b,b,a],mGR,22)}
  {const a=nrm([0,-1,(ceilY(S1)-ceilY(OP))/(S1-OP)]);M.qu([[-1.6,ceilY(OP),OP],[1.6,ceilY(OP),OP],[1.6,HC,S1],[-1.6,HC,S1]],[a],[0,0,0,0],mWH,21);for(const x of[-.9,.9])M.cyl([x,ceilY(OP)-.05,OP+.2],[x,HC-.05,S1-.1],.07,.07,6,mWH,{slot:4})}
  // fixed steps on one side, a moving stair on the other
  const n=38,r=-PF/n,g=(S1-S0)/n,e0=.62,e1=1.52;for(let i=0;i<n;i++){const z=S0+i*g,y=-(i+1)*r;for(const[x0,x1,sl]of[[-1.6,.5,30]]){const o=[[x0,y,z],[x1,y,z],[x1,y,z+g],[x0,y,z+g]];M.qu(o,[[0,1,0]],[0,0,1,1],mGR,sl);M.qu([[x0,y,z],[x1,y,z],[x1,y+r,z],[x0,y+r,z]],[[0,0,1]],[0,0,0,0],mGR,sl)}
    for(const f of[0,1]){const P=f?[[e0,y,z],[e1,y,z],[e1,y+r,z],[e0,y+r,z]]:[[e0,y,z],[e1,y,z],[e1,y,z+g],[e0,y,z+g]],nn=f?[0,0,1]:[0,1,0];for(const k of[0,1,2,0,2,3])M.v.push(...P[k],...nn,.4,.4,.42,200+(f?0:k>1?.95:0),31)}}
  const dz=S1-S0,sl=Math.atan2(-PF,dz),rail=(x,h,c,rr,o={})=>M.cyl([x,h,S0-.15],[x,PF+h,S1+.15],rr,rr,8,c,o);rail(-1.5,.92,mST,.028,{slot:26});rail(.5,.98,mDK,.05);rail(1.58,.98,mDK,.05);rail(.38,.92,mST,.024,{slot:26});
  for(const x of[.5,1.56])M.qu([[x,-.1,S0-.2],[x,PF-.1,S1+.2],[x,PF+.95,S1+.2],[x,.95,S0-.2]],[[-1,0,0]],[0,0,0,0],[.50,.52,.54],26);
  M.qu([[-1.6,-.30,S0-.3],[1.63,-.30,S0-.3],[1.63,PF-.30,S1+.1],[-1.6,PF-.30,S1+.1]],[nrm([0,1,.6])],[0,0,0,0],mDK,0);
  M.box([1.07,.02,S0-.3],[1,.05,.7],[.5,.5,.52],{slot:26}).box([1.07,PF+.02,S1+.35],[1,.05,.7],[.5,.5,.52],{slot:26});
  M.box([0,-.86,OP+.42],[2.6,.54,.08],mDK);plate(M,[0,-.86,OP+.37],[-1.25,0,0],.24,[0,0,-1],8);return M}
// ticket hall, platform and its end. x is mirrored on purpose: both tracks look the same
function metroHall(){const M=new Mesh,F=[.5,.5,.5];
  flatY(M,PF,1,-2.95,2.95,S1,ZG,F,20);flatY(M,PF,1,-PX,PX,ZG,ZP+.6,F,20);flatY(M,HC,-1,-3,3,S1,ZG,mWH,21);for(const s of[1,-1])wallZ(M,S1,1,Math.min(s*1.6,s*2.95),Math.max(s*1.6,s*2.95),PF,HC,mGR,22);
  for(const s of[1,-1]){const x=s*2.95;wallX(M,x,-s,S1,ZG,PF,HC,mGR,22);
    // the painted wall
    {const a=16.7,b=22.9,y0=PF+.62,y1=PF+2.75,P=[[x-.03*s,y0,a],[x-.03*s,y0,b],[x-.03*s,y1,b],[x-.03*s,y1,a]],U=s>0?[1,0,0,1]:[0,1,1,0];for(const k of[0,1,2,0,2,3])M.v.push(...P[k],-s,0,0,U[k],k>1?1:0,0,0,23);M.box([x-.03*s,y1+.05,(a+b)/2],[.08,.1,b-a+.1],mDK).box([x-.03*s,y0-.05,(a+b)/2],[.08,.1,b-a+.1],mDK)}
    // the mouth of the platform: wall over the tracks and at the corner
    wallZ(M,ZG,1,Math.min(s*2.95,s*PX),Math.max(s*2.95,s*PX),PF,HC,mGR,22);wallX(M,s*PX,s,S1-.05,ZG,TB,-3.4,[.34,.34,.35],22);wallX(M,s*PX,s,ZG,ZP+.6,TB,PF,[.12,.12,.12],0);
    M.box([s*(PX-.06),PF+.012,(ZG+ZP)/2],[.12,.02,ZP-ZG],mWH).qu([[s*2.18,PF+.008,ZG],[s*2.58,PF+.008,ZG],[s*2.58,PF+.008,ZP],[s*2.18,PF+.008,ZP]],[[0,1,0]],[0,0,0,0],mOR,25);
    wallX(M,s*WX,-s,S1-.05,ZE+.01,TB,-3.7,mGR,22);wallX(M,s*WX,-s,S1-.05,ZG,-3.7,-3.4,mGR,22);flatY(M,TB,1,Math.min(s*PX,s*WX),Math.max(s*PX,s*WX),S1,ZE,[.20,.20,.20],0);for(const r of[-.72,.72]){M.box([s*TX+r,TB+.12,(S1+ZE)/2],[.07,.16,ZE-S1],[.42,.40,.38],{slot:26});for(let z=S1+.4;z<ZE;z+=.9)M.box([s*TX+r,TB+.03,z],[.34,.07,.22],[.16,.16,.16])}flatY(M,-3.4,-1,Math.min(s*PX,s*WX),Math.max(s*PX,s*WX),S1-.05,ZG,[.2,.2,.2],0);
    // lit pictures and the name on the far wall of each track
    for(const zc of[26.45,38.45,50.45]){const a=zc-2.6,b=zc+2.6,x2=s*(WX-.05),y0=PF+.55,y1=PF+2.35,P=[[x2,y0,a],[x2,y0,b],[x2,y1,b],[x2,y1,a]],U=s>0?[1,0,0,1]:[0,1,1,0];for(const k of[0,1,2,0,2,3])M.v.push(...P[k],-s,0,0,U[k],k>1?1:0,0,0,23);for(const y of[y0-.05,y1+.05])M.box([x2,y,zc],[.09,.1,5.3],mST)}
    // strip lights that hang over the platform, between the orange ribs
    for(let k=0;k<5;k++)M.box([s*1.5,-2.02,ZG+3+k*6],[.17,.07,5],mWH,{slot:4}).box([s*1.5,-1.95,ZG+3+k*6],[.25,.07,5.1],mGR);for(let k=0;k<2;k++)M.box([s*1.5,HC-.04,S1+2+k*4],[.17,.06,3.4],mWH,{slot:4})}
  // the vault, and the orange ribs under it
  for(let i=0;i<18;i++){const a=Math.cos(Math.PI*(i+1)/18)*-WX,b=Math.cos(Math.PI*i/18)*-WX,ya=vaultY(a),yb=vaultY(b),N=x=>nrm([-x*.32,-1,0]);M.qu([[b,yb,ZG],[a,ya,ZG],[a,ya,ZE],[b,yb,ZE]],[N(b),N(a),N(a),N(b)],[0,0,0,0],mWH,21)}
  for(let k=0;k<6;k++){const z=ZG+.05+k*6;let p=null;for(let i=0;i<=18;i++){const x=Math.cos(Math.PI*i/18)*-(WX-.16),q=[x,(vaultY(x*1.0)-.16),z];if(p)M.cyl(p,q,.15,.15,7,mOR,{open:1});p=q}for(const s of[1,-1])M.cyl([s*(WX-.16),vaultY(WX-.16)-.16,z],[s*(WX-.16),PF+.4,z],.15,.15,7,mOR,{open:1})}
  // walls above the ticket hall and over the two tunnel mouths
  for(const[z,nz]of[[ZG,1],[ZE,-1]])for(let i=0;i<18;i++){const a=Math.cos(Math.PI*(i+1)/18)*-WX,b=Math.cos(Math.PI*i/18)*-WX,lo=nz>0?(x=>Math.abs(x)<=PX?HC:-3.4):()=>-3.4;M.qu([[b,Math.min(lo((a+b)/2),vaultY(b)),z],[a,Math.min(lo((a+b)/2),vaultY(a)),z],[a,vaultY(a),z],[b,vaultY(b),z]],[[0,0,nz]],[b,a,a,b],mWH,0)}
  wallZ(M,ZE,-1,-2.25,2.25,TB,-3.4,[.4,.4,.41],22);mouths(M,ZE,2.25,[.4,.4,.41]);mouths(M,S1-.03,PX,[.34,.34,.35]);for(const s of[1,-1])M.box([s*3.27,-3.235,ZG-.07],[.68,.33,.1],mGR);
  // past the platform: a rail, steps down to the track, and a warning
  for(const s of[1,-1]){M.box([s*1.95,PF+.5,ZP+.2],[2.1,.06,.06],mOR).box([s*1.95,PF+.95,ZP+.2],[2.1,.06,.06],mOR);for(const a of[.95,1.95,2.95])M.box([s*a,PF+.48,ZP+.2],[.06,.96,.06],mOR);wallX(M,s*PX,s,ZP+.6,ZP+.61,TB,PF,mDK,0)}
  for(let i=0;i<6;i++){const y=PF-(i+1)*(PF-TB)/6,z=ZP+.6+i*.3;M.qu([[-PX,y,z],[PX,y,z],[PX,y,z+.3],[-PX,y,z+.3]],[[0,1,0]],[0,0,1,1],mGR,30);M.qu([[-PX,y,z],[PX,y,z],[PX,y+(PF-TB)/6,z],[-PX,y+(PF-TB)/6,z]],[[0,0,1]],[0,0,0,0],mGR,30);for(const s of[1,-1])wallX(M,s*PX,s,z,z+.3,TB,y,mDK,0)}flatY(M,TB,1,-PX,PX,ZP+2.4,ZE,[.20,.20,.20],0);
  // columns with benches between them
  for(let k=0;k<5;k++){const z=ZG+3+k*6;M.cyl([0,PF,z],[0,vaultY(0),z],.34,.34,22,mWH).cyl([0,PF,z],[0,PF+.24,z],.37,.37,22,mDK).cyl([0,PF+2.55,z],[0,PF+2.62,z],.37,.37,22,mOR);if(k<4){const zb=z+3;M.box([0,PF+.45,zb],[.86,.07,1.9],mST,{slot:26}).box([0,PF+.72,zb],[.05,.46,1.9],mST,{slot:26});for(const a of[-.8,.8])M.box([0,PF+.22,zb+a],[.5,.44,.06],mDK)}}
  // ticket gates: four posts, three lanes, flaps folded in
  for(const x of[-2.1,-.7,.7,2.1]){M.box([x,PF+.5,21.6],[.22,1,1.35],mST,{slot:26}).box([x,PF+1.01,21.6],[.24,.04,1.38],mDK);for(const s of[1,-1])M.box([x,PF+.86,21.6+s*.685],[.16,.12,.01],[.15,.95,.35],{slot:4}).box([x,PF+1.04,21.6+s*.45],[.15,.03,.2],mOR,{slot:4});for(const s of[1,-1])M.box([x+s*.15,PF+.62,21.6],[.1,.5,.05],mOR)}for(const s of[1,-1])M.box([s*2.58,PF+.55,21.6],[.72,1.1,.06],[.55,.62,.64],{slot:26});
  // ticket machines
  for(const z of[16.1])for(const s of[1])M.box([s*2.66,PF+.9,z],[.5,1.8,.86],mOR).box([s*2.4,PF+1.25,z],[.03,.5,.6],[.35,.70,1],{slot:4}).box([s*2.4,PF+.7,z],[.03,.14,.4],mDK);
  for(const x of[-1,1])M.cyl([x,HC,21.2],[x,PF+3.02,21.2],.02,.02,4,mST);M.box([0,PF+2.76,21.2],[2.75,.56,.1],mDK);plate(M,[0,PF+2.76,21.14],[-1.35,0,0],.255,[0,0,-1],8);plate(M,[0,PF+2.76,21.26],[1.35,0,0],.255,[0,0,1],9);return M}
// station name: over the street door, in the ticket hall, on the far walls. i: which station
function metroName(i,m){const M=new Mesh,X=2.8*m,o=10+i;return{top:plate(new Mesh,[X+.23*m,3.82,5.25],[0,0,-4.1*m],.77,[m,0,0],5+i).box([X+.03*m,2.55,2.15],[.1,.3,3],mDK)&&(()=>{const t=new Mesh;plate(t,[X+.23*m,3.82,5.25],[0,0,-4.1*m],.77,[m,0,0],5+i);t.box([X-.02*m,2.58,2.15],[.08,.30,3.1],mDK);plate(t,[X+.03*m,2.58,2.15],[0,0,-.8*m],.15,[m,0,0],o);return t})(),
  in:(()=>{const t=new Mesh;for(const s of[1,-1])for(const z of[32.45,44.45])plate(t,[s*(WX-.06),PF+1.75,z],[0,0,s*2],.375,[-s,0,0],o);
    // a round board on a post, orange rim
    for(const[x,z]of[[-2.05,18.6]]){const y=PF+1.75;t.cyl([x,PF,z],[x,y,z],.05,.05,10,mDK);for(const s of[1,-1]){const zz=z+s*.06;t.cyl([x,y,z],[x,y,zz],.62,.62,34,mOR).cyl([x,y,z],[x,y,zz+s*.012],.5,.5,30,[.09,.09,.10]);plate(t,[x,y,zz+s*.02],[s*.485,0,0],.158,[0,0,s],o,.213)}}return t})()}}
// three metres of tunnel, and the wide one behind the last stop where trains change over
function metroTube(){const M=new Mesh,C=[.52,.51,.49],h=2.3,z=1.505;for(const s of[1,-1]){wallX(M,s*h,-s,-z,z,TB,-4.5,C,27);M.qu([[s*h,-4.5,-z],[s*h,-4.5,z],[s*1.25,-3.4,z],[s*1.25,-3.4,-z]],[nrm([-s*.7,-.7,0])],[0,0,0,0],C,27);for(const y of[-5.05,-5.25,-5.45])M.box([s*(h-.05),y,0],[.09,.07,2*z],[.16,.16,.17],{slot:27});for(const r of[0])M.box([s*.72,TB+.12,0],[.07,.16,2*z],[.5,.48,.46],{slot:27})}
  flatY(M,-3.4,-1,-1.25,1.25,-z,z,C,27);flatY(M,TB,1,-h,h,-z,z,[.44,.43,.42],28);M.box([-(h-.12),-4.72,0],[.16,.14,.9],[1,.86,.6],{slot:4});return M}
function metroWide(){const M=new Mesh,C=[.52,.51,.49],h=6.8,z=1.505;for(const s of[1,-1]){wallX(M,s*h,-s,-z,z,TB,-3.4,C,27);for(const o of[0,TX,-TX])if(o||s)M.box([o+s*.72,TB+.12,0],[.07,.16,2*z],[.5,.48,.46],{slot:27})}flatY(M,-3.4,-1,-h,h,-z,z,C,27);flatY(M,TB,1,-h,h,-z,z,[.44,.43,.42],28);M.box([-(h-.12),-4.72,0],[.16,.14,.9],[1,.86,.6],{slot:4});return M}
// where two tunnels leave a wide hall, and the mouths of the tunnels at both ends of a station: everything that is not opening
const tri3=(M,z,P,c,slot)=>{for(const p of P)M.v.push(p[0],p[1],z,0,0,1,...c,p[0],slot)};
function metroPort(){const M=new Mesh,C=[.52,.51,.49];wallZ(M,0,-1,-2.2,2.2,TB,-3.4,C,27);for(const s of[1,-1]){tri3(M,0,[[s*2.2,-4.5],[s*3.25,-3.4],[s*2.2,-3.4]],C,27);tri3(M,0,[[s*6.8,-4.5],[s*5.75,-3.4],[s*6.8,-3.4]],C,27)}return M}
const mouths=(M,z,x0,c)=>{for(const s of[1,-1]){const q=(a,b)=>wallZ(M,z,1,Math.min(s*a,s*b),Math.max(s*a,s*b),TB,-3.4,c,22);if(x0>2.2)q(2.2,x0);q(WX,6.8);const y0=-4.5+(x0-2.2)/1.05*1.1;tri3(M,z,[[s*x0,y0],[s*3.25,-3.4],[s*x0,-3.4]],c,22);tri3(M,z,[[s*WX,-3.4-(WX-5.75)/1.05*1.1],[s*5.75,-3.4],[s*WX,-3.4]],c,22)}};
function metroEnd(){const M=new Mesh;wallZ(M,0,1,-7,7,TB,-3.3,[.3,.3,.3],27);wallZ(M,0,-1,-7,7,TB,-3.3,[.3,.3,.3],27);return M}
// a car you can stand in: y 0 is its floor. cab: 1 = the driver's end is at +z
const DOORS=[-3,0,3];
function metroCar(cab){const M=new Mesh,H=CARL,E={slot:29},SV=[.80,.81,.82],zb=cab?H-.85:H;
  M.box([0,-.06,0],[2.72,.12,2*H],[.42,.43,.45]).box([0,-.45,0],[2.5,.66,2*H-.5],[.13,.13,.14],E);for(const z of[-3.1,3.1])M.box([0,-.75,z],[2.1,.5,1.9],[.09,.09,.09],E);
  const seg=[[-H,-3.64],[-2.36,-.64],[.64,2.36],[3.64,H]];
  for(const s of[1,-1]){for(const[a,b]of seg){const c=(a+b)/2,l=b-a,x=s*1.35;M.box([x+s*.02,.44,c],[.08,.9,l],SV,E).box([x+s*.065,.70,c],[.02,.2,l],mOR,E).box([x-s*.03,.44,c],[.04,.9,l],[.86,.86,.85]).box([x,2.05,c],[.1,.36,l],[.88,.88,.88],E);for(const e of[a+.05,b-.05])M.box([x,1.4,e],[.1,1.05,.1],[.12,.12,.13],E);if(l>1.6)M.box([x,1.4,c],[.09,1.05,.05],[.12,.12,.13],E)}
    M.box([s*1.35,2.16,0],[.1,.16,2*H],[.88,.88,.88],E).box([s*1.35,2.045,0],[.11,.06,2*H],mOR,E);for(const z of DOORS){M.box([s*1.27,2.12,z],[.05,.2,1.28],[.10,.10,.12]);M.box([s*1.24,2.12,z],[.02,.06,.9],[1,.55,.12],{slot:4})}
    // door leaves. part 101: the +x side, 102: the other; the sign says which way they slide
    for(const z of DOORS)for(const d of[1,-1]){const o={slot:29,part:d*(s>0?101:102)},c=z+d*.31;M.box([s*1.33,.46,c],[.05,.92,.6],[.70,.71,.73],o).box([s*1.33,1.94,c],[.05,.16,.6],[.70,.71,.73],o);for(const e of[-.27,.27])M.box([s*1.33,1.4,c+e],[.05,.96,.07],[.18,.18,.19],o);M.box([s*1.36,.7,c],[.02,.2,.6],mOR,o)}
    // seats between the doors, poles at them, a grab rail with loops
    for(const[a,b]of cab?seg.slice(0,3):seg){const c=(a+b)/2,l=b-a-.25;if(l<.9)continue;M.box([s*1.08,.42,c],[.46,.08,l],[.93,.42,.10]).box([s*1.27,.72,c],[.06,.5,l],[.93,.42,.10]).box([s*1.1,.2,c],[.36,.38,l],[.55,.56,.58]);for(const e of[a+.08,b-.08])M.cyl([s*.86,.0,e],[s*.86,2.1,e],.022,.022,6,mST,{slot:26})}
    M.cyl([s*.72,1.86,-H+.3],[s*.72,1.86,zb-.2],.02,.02,6,mST,{slot:26});for(let z=-H+.7;z<zb-.4;z+=.62)M.box([s*.72,1.76,z],[.025,.18,.03],mDK).box([s*.72,1.65,z],[.03,.05,.13],mWH);
    M.box([s*.5,2.17,(zb-H)/2],[.2,.05,H+zb-.5],mWH,{slot:4})}
  // roof
  M.ext([[-1.4,2.22],[1.4,2.22],[1.12,2.5],[.6,2.6],[-.6,2.6],[-1.12,2.5]],H,SV,{z:1,...E});M.qu([[-1.3,2.2,-H],[1.3,2.2,-H],[1.3,2.2,zb],[-1.3,2.2,zb]],[[0,-1,0]],[0,0,0,0],[.90,.90,.89],0);M.box([0,2.18,(zb-H)/2],[.42,.03,H+zb-1],[.62,.63,.65]);
  // open ends with a gangway, or the cab
  const gang=z=>{const d=Math.sign(z);for(const s of[1,-1])M.box([s*1.0,1.1,z-d*.04],[.74,2.2,.08],[.82,.82,.82]).box([s*.6,1.02,z+d*.1],[.07,2.05,.3],[.14,.14,.15]);M.box([0,2.12,z-d*.04],[1.3,.2,.08],[.82,.82,.82]).box([0,-.02,z+d*.1],[1.2,.06,.3],[.3,.3,.31]).box([0,2.03,z+d*.1],[1.2,.06,.3],[.14,.14,.15])};
  gang(-H);if(!cab){gang(H);return M}
  M.box([0,1.1,zb],[2.6,2.2,.08],[.82,.82,.82]).box([0,1.02,zb-.05],[.72,1.96,.03],[.70,.71,.72]).box([0,1.5,zb-.07],[.4,.5,.02],mDK);
  {const p=(x,y,z)=>[x,y,z],F=H+.05,N=H+.78;const f=(P,n,c,o)=>M.face(...P,nrm(n),c,o);
    // the nose: orange cheeks, a black mask with the windscreen, lamps low down
    for(const s of[1,-1]){f([p(s*1.4,-.55,H),p(s*1.22,-.55,N-.1),p(s*1.16,1.05,N),p(s*1.4,1.05,H)],[s,0,.3],mOR,E);f([p(s*1.4,1.05,H),p(s*1.16,1.05,N),p(s*1.0,2.32,H+.42),p(s*1.4,2.3,H)],[s,.2,.3],mOR,E);f([p(s*1.22,-.55,N-.1),p(s*.98,-.55,N),p(s*.95,1.05,N+.06),p(s*1.16,1.05,N)],[s*.5,0,1],mOR,E);f([p(s*1.16,1.05,N),p(s*.95,1.05,N+.06),p(s*.84,2.34,H+.46),p(s*1.0,2.32,H+.42)],[s*.5,.3,1],mOR,E);
      M.box([s*.72,.40,N+.05],[.36,.13,.05],[1,.97,.9],{slot:4}).box([s*.72,.22,N+.05],[.3,.05,.05],[1,.12,.06],{slot:4})}
    f([p(-.98,-.55,N),p(.98,-.55,N),p(.95,.62,N+.05),p(-.95,.62,N+.05)],[0,0,1],[.09,.09,.10],E);f([p(-.95,.62,N+.05),p(.95,.62,N+.05),p(.84,2.34,H+.46),p(-.84,2.34,H+.46)],[0,.22,1],[.04,.05,.06],{slot:5});f([p(-1.4,2.3,H),p(1.4,2.3,H),p(.84,2.36,H+.46),p(-.84,2.36,H+.46)],[0,1,.3],mOR,E);
    M.box([0,-.42,N+.1],[.4,.2,.34],[.12,.12,.12],E).box([0,2.13,H+.60],[1.1,.24,.06],[.02,.02,.02],{rx:-.18});plate(M,[0,2.13,H+.645],[.53,0,0],.1,[0,0,1],12)}return M}
// marigold garlands, as on the day the line opened. One train wears them
function garland(){const M=new Mesh,H=CARL,G=[[1,.55,.05],[1,.72,.10],[.93,.32,.05],[.98,.92,.80],[.62,.10,.30]],R1=rng(9),b=(x,y,z,r,k)=>M.ell([x,y,z],[r,r,r],6,4,G[k]);
  const arc=(P,n,r)=>{for(let i=0;i<=n;i++){const t=i/n*(P.length-1),k=Math.min(P.length-2,Math.floor(t)),f=t-k,a=P[k],c=P[k+1];b(a[0]+(c[0]-a[0])*f+(R1()-.5)*.05,a[1]+(c[1]-a[1])*f+(R1()-.5)*.05,a[2]+(c[2]-a[2])*f+.05,r*(.8+R1()*.45),Math.floor(R1()*5))}};
  for(const s of[1,-1]){arc([[s*1.08,-.3,H+.80],[s*1.05,.62,H+.86],[s*.92,2.3,H+.5],[0,2.52,H+.46]],34,.085);arc([[s*1.0,.55,H+.88],[s*.5,.18,H+.92],[0,.02,H+.93]],20,.075)}
  for(const[x,y]of[[0,.12],[-.55,-.2],[.55,-.2],[0,-.35]])for(let i=0;i<20;i++)b(x+(R1()-.5)*.42,y+(R1()-.5)*.34,H+.92+R1()*.12,.06+R1()*.04,Math.floor(R1()*5));return M}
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
 o=vec4(min(fogIt(c+e,vW),vec3(40.)),mask(c,e));}`];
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
 vec3 c=shade(a,ro,0.,n,vW,1.,k==3.?.35:0.);o=vec4(fogIt(c+e,vW),mask(c,e));}`];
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
 if(uKind==0){if(pt>20.5&&pt<22.5)rx(p,n,uPiv.x,pt<21.5?uPiv.y:uPiv.z,ph);
  if(pt>20.5&&pt<23.5&&(pt<21.5||pt>22.5)){float x0=sign(aP.x)*uPiv.w,c=cos(am),s=sin(am);vec2 q=vec2(p.x-x0,p.z-uPiv.y);p.x=x0+c*q.x+s*q.y;p.z=uPiv.y-s*q.x+c*q.y;n.xz=vec2(c*n.x+s*n.z,-s*n.x+c*n.z);}
  float c=cos(i1.w),s=sin(i1.w);p.xy=vec2(c*p.x-s*p.y,s*p.x+c*p.y);n.xy=vec2(c*n.x-s*n.y,s*n.x+c*n.y);}
 p*=i1.z;float c=cos(i0.w),s=sin(i0.w);n=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+i0.xyz;}\n`;
S.km=[KMV+`out vec3 vW,vN,vC;flat out float vS;void main(){vW=kpos(vN);float sl=aM.y;vec3 k=sl<.5?aC:sl<1.5?aC*i2.rgb:sl<2.5?aC*i3.rgb:aC;vC=sl>3.5?k:k*k;vS=sl;gl_Position=uVP*vec4(vW,1.);}`,
LIT+`in vec3 vW,vN,vC;flat in float vS;uniform sampler2DArray uTA,uTB;uniform float uRo,uKT;out vec4 o;
void main(){vec3 n=normalize(vN),v=normalize(uCam-vW),a=vC,e=vec3(0.);if(dot(n,v)<0.)n=-n;float ro=uRo;if(vS>5.5){float b=step(.5,fract(uKT*1.6+(vS>6.5?.5:0.)))*step(.3,fract(uKT*9.));e=vC*vC*(.25+5.*b);a=vC*.4;}else if(vS>4.5){a=vC*.35;ro=.08;}else if(vS>3.5){e=vC*mix(.10,1.7,uNt);a*=a*.7;}
 else if(uRo>.84){vec3 w=abs(n);vec2 q=(w.y>.6?vW.xz:w.x>w.z?vW.zy:vW.xy)*.5;vec4 t=texture(uTA,vec3(q,1.));t.rgb*=t.rgb;vec3 mc=texture(uTB,vec3(vW.xz*.045+vW.y*.031,13.)).rgb;a*=mix(1.,(t.r*.5+t.g*.35+t.b*.15)*4.,.42)*(.74+.5*mc.r)*(.65+.35*smoothstep(-.05,.9,vW.y));}
 vec3 c=shade(a,ro,0.,n,vW,1.,0.);o=vec4(fogIt(c+e,vW),mask(c,e));}`];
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
 o=vec4(fogIt(c,vP),mask(c,vec3(0.)));}`];
S.kl=[`layout(location=0)in vec3 aP;uniform mat4 uVP;out vec3 vP;void main(){vP=aP;gl_Position=uVP*vec4(aP,1.);}`,SKY+`in vec3 vP;out vec4 o;void main(){o=vec4(fogIt(vec3(.018),vP),1.);}`];
// ---- the mall, the station houses, and everything below the road
UNIT.uKM=14;
const KZV=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in vec2 aM;layout(location=4)in vec4 i0;layout(location=5)in vec4 i1;layout(location=6)in vec4 i2;layout(location=7)in vec4 i3;
uniform mat4 uVP;uniform float uKT;
vec3 kpos(out vec3 n,out vec3 l){vec3 p=aP;n=aN;float pt=aM.x,ap=abs(pt); /* part 101 and 102: door leaves on the left and the right side. 200: a moving stair */
 if(ap>100.5&&ap<102.5&&aM.y>28.5&&aM.y<29.5)p.z+=sign(pt)*(ap<101.5?i1.x:i1.y)*.6;else if(ap>199.5&&aM.y>30.5){float d=fract(uKT*1.9);p.y+=d*.1737;p.z-=d*.2895;}
 l=p;
#ifdef BEND
 /* a piece of tunnel: a.y how much it bends, a.z how long it is (1 = three metres). Its ends meet the next piece exactly */
 if(i1.w>6.5){float q=p.z*i2.b,k=i2.g,t=k*q,ct=cos(t),st=sin(t);l.z=q*(1.+k*4.5);p=vec3(k==0.?p.x:(1.-ct)/k+p.x*ct,p.y,k==0.?q:st/k-p.x*st);n=vec3(n.x*ct+n.z*st,n.y,n.z*ct-n.x*st);}
#endif
 float c=cos(i0.w),s=sin(i0.w);n=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+i0.xyz;}\n`;
// the second picture: a painted wall for the stations on top, name boards below it (13 cells, two in a row)
const ATL=`vec3 sgn(sampler2D t,vec3 q){float i=floor(q.z*64.+.5);vec2 u=vec2((mod(i,2.)+clamp(q.x,.004,.996))*.5,(352.+(floor(i*.5)+clamp(1.-q.y,.01,.99))*96.)/1024.);vec3 r=texture(t,u).rgb;return r*r;}
float jn(float x,float w){float f=fwidth(x);return clamp((w+f*.6-abs(fract(x+.5)-.5))/max(f,1e-4),0.,1.)*smoothstep(.45,.12,f);} /* 1 on a joint, fades when joints get too small to see */
`;
const KZF=`vW=kpos(vN,vL);vLN=aN;float sl=aM.y;vC=sl>3.5&&sl<4.5||sl>23.5&&sl<24.5?aC:aC*aC;vS=sl;vU=aM.x;gl_Position=uVP*vec4(vW,1.);`;
S.kz=[KZV+`out vec3 vW,vN,vC,vL,vLN;out float vU;flat out float vS;void main(){${KZF}}`,
LIT+HASH+ATL+`in vec3 vW,vN,vC,vL,vLN;in float vU;flat in float vS;uniform sampler2DArray uTA,uTB;uniform sampler2D uKM;out vec4 o;
const vec3 SH[6]=vec3[6](vec3(.75,.10,.16),vec3(.08,.32,.62),vec3(.86,.52,.08),vec3(.10,.45,.34),vec3(.50,.14,.50),vec3(.85,.80,.72));
// floors, shops and moving stairs of the glass hall: no geometry, only a ray through the pane
vec3 hall(vec2 p,vec3 rd){const float FH=3.9,D1=3.4,D2=9.5;float te=1.7/rd.z;vec2 q0=p+rd.xy*te;float fe=floor(q0.y/FH),dir=mod(fe,2.)<.5?1.:-1.,x0=dir>0.?2.2:8.8,ey=fe*FH+(q0.x-x0)*dir*.62,ed=q0.y-ey;
 if(ed>-.42&&ed<.0&&q0.x>1.9&&q0.x<9.1&&fe<3.5)return ed>-.09?vec3(1.3,1.1,.8):vec3(.20,.21,.23);if(ed>.0&&ed<.72&&q0.x>1.9&&q0.x<9.1&&fe<3.5&&ed>.64)return vec3(.05);
 vec2 q1=p+rd.xy*(D1/rd.z);float fl=floor(q1.y/FH),fy=q1.y-fl*FH;if(fy>FH-.5)return mix(vec3(.72,.70,.66),vec3(1.7,1.35,.85),step(fy,FH-.38));
 vec3 g=vec3(0.);float gk=0.;if(fy<1.05&&fl>.5){gk=.28;g=vec3(.32,.42,.42);if(fy>.98)return vec3(.45,.46,.48);if(abs(fract(q1.x/1.3)-.5)>.48)gk=.75;}
 float H=FH-.5,tb=(D2-D1)/rd.z,ty=rd.y>0.?(H-fy)/rd.y:-fy/rd.y,t=min(tb,ty);vec3 q=vec3(q1.x,fy,D1)+rd*t,c;
 if(t==tb){float w=3.5,b=floor(q.x/w),u=q.x-b*w,r=h21(vec2(b+3.,fl*7.+1.));vec3 k=SH[int(r*5.99)];c=vec3(1.05,1.,.92)*(.75+.3*fract(r*7.));if(q.y>2.55)c=mix(k*1.25,vec3(1.35),step(.35,u/w)*step(u/w,.65)*step(2.72,q.y)*step(q.y,3.02));else{float m=fract(u/.7+r);c*=.55+.45*step(.12,m);c=mix(c,k*.8,step(.55,fract(r*13.))*step(q.y,1.6)*step(.2,m)*step(m,.8));if(u<.18||u>w-.18)c=vec3(.75);}}
 else if(rd.y>0.)c=vec3(.80,.78,.74)+vec3(1.3,1.15,.9)*step(abs(fract(q.x/1.9)-.5),.12)*step(abs(fract(q.z/1.9)-.5),.12);else c=vec3(.52,.48,.42)*(.8+.4*step(.03,abs(fract(q.x/.8)-.5)*.8));
 return mix(c,g,gk);}
void main(){vec3 n=normalize(vN),v=normalize(uCam-vW),a=vC,e=vec3(0.);if(dot(n,v)<0.)n=-n;float ro=.6,me=0.,s=vS;vec3 mc=texture(uTB,vec3(vW.xz*.045+vW.y*.031,13.)).rgb;
 if(s<3.5)a*=.78+.36*mc.r;
 else if(s<4.5){e=vC*mix(.45,2.3,uNt);a*=.5;}
 else if(s<5.5){a*=.42;ro=.07;e=a*.5*uNt;}
 else if(s<7.5){bool br=s<6.5;vec2 g=br?vec2(vU/1.7,vW.y/.62):vec2(vU/1.15,vW.y/.86);float j=max(jn(g.x,br?.005:.007),jn(g.y,br?.013:.010));vec2 c=floor(g+.5);a*=.95+.10*h21(c+(br?3.:71.));a*=1.-(br?.42:.30)*j;a*=.90+.18*mc.r;a*=.88+.12*smoothstep(0.,1.6,vW.y);ro=br?.42:.34;me=br?.12:.28;e=a*vec3(.20,.21,.24)*(1.-uNt);
  float h=vW.y,up=br?1.1*exp(-(h-8.6)*.34)+.7*exp(-(15.2-h)*.7):.95*exp(-h*.30)+.25;e+=a*vec3(1.5,.96,.50)*up*uNt;}
 else if(s<8.5){vec3 T=normalize(cross(vec3(0.,1.,0.),n)),d=-v,rd=vec3(dot(d,T),d.y,max(dot(d,-n),.02));rd.xy=mix(rd.xy,vec2(1e-3),lessThan(abs(rd.xy),vec2(1e-3)));vec2 p=vec2(vU,vW.y);e=hall(p,rd)*mix(.55,.95,uNt);a=vec3(0.);vec3 r=reflect(-v,n);float f=.06+.75*pow(1.-max(dot(n,v),0.),4.);e=mix(e,skyCol(vec3(r.x,abs(r.y),r.z)),f*.8);
  float m=max(jn(vU/1.35,.022),jn(vW.y/1.95,.016));a=vec3(.62)*m;e*=1.-m;ro=.4;}
 else if(s<9.5){vec2 q=vec2(fract(vU*.5)*2.,fract(vW.y));vec2 c=vec2(fract(vU),fract((vW.y-7.3)/.76)*1.15);float i=floor(vU),r=h11(i*3.1);float w=step(abs(c.y-.5),.10+.08*fract(r*5.))*step(abs(c.x-.5),.22+.2*r)*step(.35,h21(vec2(floor(c.x*(9.+6.*r)),i)));a=mix(a,r<.4?vec3(.02):r<.7?vec3(.10,.10,.12):vec3(.30,.04,.05),w*.85);ro=.5;e=a*vec3(1.25,1.02,.72)*.55*uNt;}
 else if(s<10.5){float sm=jn(vU/.62,.03);a*=1.-.22*sm;float w=vU*.36+1.5*sin(vL.x*.18+vL.z*.21)+.9*sin(vL.z*.37-vL.x*.11);a*=1.-.72*jn(w*.42,.022);a*=.82+.3*mc.r;ro=.38;me=.45;}
 else if(s<11.5){vec2 g=(abs(vLN.y)>.5?vL.xz:abs(vLN.x)>.5?vL.zy:vL.xy)/vec2(.9,.6);float j=max(jn(g.x,.010),jn(g.y,.014));a*=.95+.1*h21(floor(g+.5)+9.);a*=1.-.36*j;a*=.90+.18*mc.r;a*=.8+.2*smoothstep(0.,1.2,vW.y);ro=.4;e=a*vec3(.16,.17,.19)*(1.-uNt)+a*vec3(1.1,.95,.72)*(.35*exp(-vW.y*.3)+.10)*uNt;}
 else if(s<12.5){float p=jn(vU/1.05,.05);a*=.72+.28*(1.-p);e=a*mix(vec3(.30,.32,.35),vec3(1.55,1.02,.52)*.62,uNt);ro=.6;}
 else if(s<13.5){vec2 g=vW.xz/.62;float j=max(jn(g.x,.014),jn(g.y,.014)),k=h21(floor(g+.5));a*=.80+.34*k;a*=1.-.45*j;a=mix(a,a*vec3(.62,.60,.60),step(.86,fract((vW.x+vW.z)*.11)));a*=.74+.5*mc.r;ro=.45;}
 else if(s<16.5){float g=max(jn(vU*.5,.05),jn(vL.y*2.4,.05));a=mix(a*.45,vec3(.75,.82,.88),g*.7);ro=.08;e=a*vec3(1.1,.95,.7)*.35*uNt;}
 else if(s<17.5){vec3 T=normalize(cross(vec3(0.,1.,0.),normalize(vec3(vN.x,0.,vN.z)))),d=-v,rd=vec3(dot(d,T),d.y,max(dot(d,-n),.05));float id=floor(vU/4.),u=vU-id*4.;vec2 p=vec2(u,vW.y-.3)+rd.xy*(1.1/rd.z);float r=h11(id*3.7);vec3 w=mix(vec3(1.05,.74,.36),vec3(.95,.90,.80),r);e=w*(.55+.5*smoothstep(-.4,2.2,p.y));float k=floor(p.x/.55),h=h21(vec2(k,id));vec2 q=vec2(fract(p.x/.55)-.5,p.y);float bd=max(abs(q.x)-.26+.22*max(q.y-1.05,0.),q.y-1.45);if(h>.3&&bd<0.&&q.y>.1)e=mix(SH[int(h*5.99)],vec3(.5),.35)*.55;if(p.y<.1)e=vec3(.28,.20,.12);e*=mix(.42,.95,uNt);a=vec3(0.);ro=.1;}
 else{a=sgn(uKM,vC);e=a*mix(.10,.95,uNt);ro=.45;}
 vec3 c=shade(a,ro,me,n,vW,1.,0.);if(s>4.5&&s<5.5||s>15.5&&s<17.5){vec3 r=reflect(-v,n);c+=skyCol(vec3(r.x,abs(r.y),r.z))*(.10+.7*pow(1.-max(dot(n,v),0.),4.));}
 o=vec4(min(fogIt(c+e,vW),vec3(30.)),mask(c,e));}`];
// below the road nothing is lit by the sun: strip lights, polished stone that mirrors them, dark tunnels with a lamp now and then
S.kq=['#define BEND\n'+KZV+`out vec3 vW,vN,vC,vL,vLN;out float vU;flat out float vS;flat out vec2 vY;flat out vec4 vI;void main(){${KZF}vY=vec2(cos(i0.w),sin(i0.w));vI=vec4(i2.rgb,i1.x);}`,
SKY+HASH+ATL+`in vec3 vW,vN,vC,vL,vLN;in float vU;flat in float vS;flat in vec2 vY;flat in vec4 vI;uniform sampler2DArray uTB;uniform sampler2D uKM;uniform vec4 uHL;uniform float uKT;out vec4 o;
vec3 roofAt(vec2 q,float b){float w=.10+b*.10,l=exp(-pow((abs(q.x)-1.5)/w,2.));float z=q.y/6.;vec3 c=vec3(.52,.52,.51)*(1.-.10*step(.5,fract(q.y*2.5)));c=mix(c,vec3(.80,.22,.03),exp(-pow((fract(z+.1)-.5)*6./(.22+b*.2),2.))*step(23.,q.y));return c+vec3(2.7,2.65,2.5)*l*smoothstep(.02,.06,abs(fract(z+.1)-.5));}
void main(){vec3 n=normalize(vN),d=vW-uCam;float D=length(d);d/=D;if(dot(n,d)>0.)n=-n;vec3 a=vC,e=vec3(0.);float s=vS,L=1.,env=vI.r;vec3 F=vec3(.42,.42,.43);
 vec3 amb=mix(vec3(.60,.59,.58),vec3(1.06,1.05,1.02),n.y*.5+.5);
 if(s<3.5)a*=amb;
 else if(s<4.5){a=vec3(0.);e=vC*1.9;}
 else if(s<5.5){a*=.5;e=vec3(.10,.11,.12);}
 else if(s<20.5){float hc=vL.z<15.2?3.4:4.6;vec2 g=vL.xz/.8;float j=max(jn(g.x,.004),jn(g.y,.004));vec2 c=floor(g+.5);float sp=vn(vL.xz*70.)*.6+vn(vL.xz*31.)*.4,k=h21(c);a=vec3(.40,.40,.405)*(.86+.18*sp*smoothstep(9.,1.,D))*(.95+.1*k);
  if(vL.z>16.&&vL.z<23.&&mod(c.x+c.y*2.,7.)<1.)a=vec3(.045);a*=1.-.5*j;
  vec3 r=reflect(d,vec3(0.,1.,0.)),rl=vec3(r.x*vY.x-r.z*vY.y,max(r.y,.02),r.x*vY.y+r.z*vY.x);vec2 q=vL.xz+rl.xz*(hc/rl.y);float fr=.05+.85*pow(1.-max(r.y,0.),5.);vec3 rf=roofAt(q,min(hc/rl.y*.12,3.));
  a=a*amb+rf*fr*smoothstep(-14.,-4.,-abs(q.x));}
 else if(s<21.5){float sl=jn(vL.z/.2,.17);a*=mix(.60,.82,1.-sl);if(vL.z<23.3){float dg=fract((vL.z+vL.x*.55)/3.4);a=mix(a,vec3(.72,.17,.02)*(1.-.5*sl),step(.72,dg));}a*=.9;}
 else if(s<22.5){float u=abs(vLN.x)>.5?vL.z:vL.x,y=vL.y+6.6;float j=jn(u/.75,.012);a*=.84+.1*h11(floor(u/.75+.5));a*=1.-.4*j;if(vC.r>.3&&vL.z<23.3&&fract(u/6.)>.93)a=vec3(.72,.17,.02);if(y<.22)a=vec3(.03);a*=amb*(.80+.2*smoothstep(0.,1.4,y));}
 else if(s<23.5){vec2 u=vec2(clamp(vC.r,0.,1.),clamp(vC.g,0.,1.));u=vec2(sqrt(u.x),sqrt(u.y));vec3 t=texture(uKM,vec2(u.x,(1.-u.y)*352./1024.)).rgb;a=t*t*1.05;}
 else if(s<24.5){vec3 t=sgn(uKM,vC);a=t*.35;e=t*.95;}
 else if(s<25.5){vec2 g=fract(vL.xz*8.)-.5;a=vec3(.80,.52,.03)*(.72+.45*smoothstep(.36,.2,length(g))*smoothstep(12.,2.,D));a*=amb;}
 else if(s<26.5){vec3 r=reflect(d,n);float k=.5+.5*r.y;a=a*(.35+.65*k)*amb+vec3(.5)*pow(max(k,0.),8.);}
 else if(s<28.5){float z=vI.a+vL.z,lp=fract(z/9.)*9.-4.5;float y=vL.y+6.6;a*=.7+.5*texture(uTB,vec3(vec2(z,vL.y+vL.x)*.21,13.)).r;if(s<27.5)a*=1.-.35*jn(z/3.,.012);else a*=mix(1.,.55,step(abs(vL.x),1.25)*step(.62,fract(z/.62)));
  vec3 lq=vec3(vL.x+1.9,y-1.9,lp);float l2=dot(lq,lq);vec3 lamp=vec3(1.5,1.22,.86)*2.6/(1.+l2*1.1);a*=vec3(.045,.05,.06)+lamp*mix(.6,1.,n.y*.5+.5)+vec3(1.04)*env;F=mix(vec3(.018,.02,.026),F,min(1.,env));
  vec3 h=uHL.xyz-vW;float hd=dot(h,h);a+=vC*uHL.w*22./(8.+hd)*vec3(1.,.95,.85);}
 else if(s<29.5){vec3 r=reflect(d,n);float k=smoothstep(-.4,.9,r.y);a=a*(mix(.35,1.,k)*amb*env+vec3(.015))+vec3(.30)*pow(k,6.)*env;F*=env;}
 else if(s<30.5){a=vec3(.40,.395,.39)*(.82+.3*vn(vL.xz*60.));if(n.y<.5)a*=.62;else if(vU>.84&&vU<.97)a=vec3(.72,.48,.03);a*=amb;}
 else if(s<31.5){a=vec3(.16,.165,.17);if(n.y>.5)a*=.6+.8*step(.5,fract(vL.x*26.));if(n.y>.5&&vU>.9)a=vec3(.75,.55,.03);a*=amb;}
 else{e=mix(vec3(.62,.70,.80),vec3(.03,.035,.05),uNt)*(.6+.4*smoothstep(0.,2.8,vL.y));a*=.05;}
 float f=1.-exp(-D*.0085);vec3 c=mix(a+e,F,f*(s>3.5&&s<4.5?.35:1.));o=vec4(min(c,vec3(20.)),1.);}`];
// ---- the city, built once at start
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const BOARDS=[['ठाकुर जी स्वीट्स','Thakur Ji Sweets','#7d0f1e','#ffd879'],['ज्वेलर्स','Jewellers','#2b0b10','#ffcf6a'],['साड़ी','Sarees','#a3164f','#ffe9f1'],['मेडिकल स्टोर','Medical Store','#f1f6f0','#0c7a48'],['चाय','Chai','#f0b41c','#5b1409'],['चाट भण्डार','Chaat Bhandar','#d5301a','#fff1bf'],['मोबाइल रिपेयर','Mobile Repair','#0c4cb0','#ffffff'],['बुक डिपो','Book Depot','#0d6a50','#ffffff'],['बर्तन','Bartan Store','#d3d6da','#8c1420'],['लस्सी','Lassi','#fff1d6','#c33f0a'],['टेलर्स','Tailors','#3a2a6c','#ffe6a3'],['जूते','Shoes','#f3c41c','#191919'],['फोटो स्टूडियो','Photo Studio','#101826','#86d6ff'],['पान','Paan','#12522c','#fde58a'],['कपड़ा','Cloth House','#8b1c62','#ffe2f3'],['इलेक्ट्रॉनिक्स','Electronics','#0a3990','#ffe24f'],
 ['कानपुर सेन्ट्रल','Kanpur Central','#f2c31b','#141414'],['घंटाघर','Ghantaghar','#0b4aa0','#ffffff'],['बिरहाना रोड','Birhana Road','#0b4aa0','#ffffff'],['माल रोड','The Mall Road','#0b4aa0','#ffffff'],['हैल्सी रोड','Halsey Road','#0b4aa0','#ffffff'],['मेस्टन रोड','Meston Road','#0b4aa0','#ffffff'],['शिवाला रोड','Shiwala Road','#0b4aa0','#ffffff'],['सरसैया घाट रोड','Sarsaiya Ghat Road','#0b4aa0','#ffffff'],['पी बी रोड','PB Road','#0b4aa0','#ffffff'],['सरसैया घाट','Sarsaiya Ghat','#8c2a10','#ffe7a8'],['नाना राव पार्क','Nana Rao Park','#1c5a2c','#fff6cf'],['फूल बाग','Phool Bagh','#1c5a2c','#fff6cf'],['ग्रीन पार्क','Green Park','#0d4a2a','#ffffff'],['बड़ा चौराहा','Bada Chauraha','#0b4aa0','#ffffff'],['नयागंज','Nayaganj','#0b4aa0','#ffffff'],['मेट्रो','Metro','#17181b','#ff7a2a'],['लेदर हाउस','Leather House','#3a1c0c','#ffd9a0'],['कानपुर संग्रहालय','Kanpur Museum','#5a1f14','#ffe7b8'],['क्राइस्ट चर्च','Christ Church','#e9dfc6','#4a2016'],['कानपुर','Ghat Zero','#d8531a','#fff4d6'],['पुलिस चौकी','Police Chowki','#123a7a','#ffffff']];
const cube=()=>{const v=[],F=[[[0,0,1],[[-.5,0,0],[.5,0,0],[.5,1,0],[-.5,1,0]]],[[-1,0,0],[[-.5,0,-1],[-.5,0,0],[-.5,1,0],[-.5,1,-1]]],[[1,0,0],[[.5,0,0],[.5,0,-1],[.5,1,-1],[.5,1,0]]],[[0,1,0],[[-.5,1,0],[.5,1,0],[.5,1,-1],[-.5,1,-1]]],[[0,0,-1],[[.5,0,-1],[-.5,0,-1],[-.5,1,-1],[.5,1,-1]]],[[0,-1,0],[[-.5,0,-1],[.5,0,-1],[.5,0,0],[-.5,0,0]]]];for(const[n,q]of F)for(const i of[0,1,2,0,2,3])v.push(...q[i],...n);return new Float32Array(v)};
const VB=(d,u)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,u||gl.STATIC_DRAW);return b};
const at=(i,n,st,of,dv)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,st*4,of*4);gl.vertexAttribDivisor(i,dv||0)};
const SPOT={};K.types=SPOT;                       // name -> {vao, n, list}
const kind=(name,mesh,k,o={})=>{const d=new Float32Array(mesh.v),n=d.length/11,vao=gl.createVertexArray();gl.bindVertexArray(vao);VB(d);at(0,3,11,0);at(1,3,11,3);at(2,3,11,6);at(3,2,11,9);const ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,64*64,gl.DYNAMIC_DRAW);for(let i=0;i<4;i++)at(4+i,4,16,i*4,1);gl.bindVertexArray(null);let r=0;for(let i=0;i<d.length;i+=11)r=Math.max(r,Math.hypot(d[i],d[i+1],d[i+2]));return SPOT[name]={name,vao,ib,n,k,r,g:o.g||0,ro:o.ro??.5,piv:o.piv||[0,0,0,0],far:o.far||95,big:o.big||0,list:[],buf:new Float32Array(64*16)}};
const spot=(name,x,z,yaw=0,o={})=>{const i={x,y:o.y||0,z,yaw,ph:o.ph||0,am:o.am||0,sc:o.sc||1,ty:o.ty||0,a:o.a||[1,1,1],b:o.b||[1,1,1],mv:!!o.mv};SPOT[name].list.push(i);return i};
const PR=[],LN=[];K.props=PR;
const prop=(x,y,z,yaw,sx,sy,sz,c,k=0,sl=0,sg=0)=>{PR.push([x,y,z,k,sx,sy,sz,sl,c[0],c[1],c[2],sg,Math.cos(yaw),Math.sin(yaw)])};
const wire=(a,b,sag)=>{let p=null;for(let i=0;i<=7;i++){const t=i/7,q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t];if(p)LN.push(...p,...q);p=q}};
const CLOTH=['#b3261e','#d9771a','#0f6b5c','#1d4f9c','#a01c60','#5f7f26','#cbb27a','#7a1e2c','#e0b02c'].map(hex);

// the mall: the model, what is solid in it, and what stands in front of it
function mallBuild(){const L=MALL.line,Um=L[L.length-1].u,S=MALL.S,yS=Math.atan2(MALL.un[0],MALL.un[1]),NT=9.6,at=u=>{let i=0;while(i<L.length-2&&L[i+1].u<u)i++;const a=L[i],b=L[i+1],f=(u-a.u)/(b.u-a.u),nx=a.nx+(b.nx-a.nx)*f,nz=a.nz+(b.nz-a.nz)*f,l=hyp(nx,nz);return{x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,nx:nx/l,nz:nz/l}};
  spot('zmall',MALL.o[0],MALL.o[1],0);const sb=(t,q,hx,hz,y0,y1,m='metal',o={})=>{const[a,b]=S(t,q);box(a,b,hx,hz,y0,y1,yS,m,o)},wb=(a,b,o,d,y0,y1,m='metal')=>{const p=at((a+b)/2);box(p.x+p.nx*(o-d),p.z+p.nz*(o-d),(b-a)/2+.12,d,y0,y1,Math.atan2(p.nx,p.nz),m)};
  for(let i=0;i<4;i++)wb(NT*i/4,NT*(i+1)/4,-1.45,.8,0,15.34);for(let i=0;i<11;i++)wb(NT+(Um-NT)*i/11,NT+(Um-NT)*(i+1)/11,-.5,.8,0,15.34);
  sb(9.9,3.7,5.7,.6,0,17);sb(10.6,1.6,4.2,1.7,3.6,3.9);sb(16.2,.8,1.05,.8,0,15.34);sb(21.1,.2,3.95,.8,0,15.34);sb(24.4,6.7,.6,7.3,0,15.34);sb(9.4,-1.6,.42,.42,0,17,'metal');sb(12,8,12.3,5.5,0,14.1,'plaster',{big:1});sb(5,16.6,8.2,3.2,0,14.1);sb(-2.7,9,2.9,4.8,0,14.1);
  {const P=[S(25,14),...MALL.poly.slice(MALL.line.length+2),MALL.poly[0]];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],l=hyp(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;box((a[0]+b[0])/2-nx*.7,(a[1]+b[1])/2-nz*.7,l/2,.7,0,15.34,Math.atan2(nx,nz),'metal')}}
  // the roof, in steps small enough to walk up: somebody will land there by parachute
  for(let t=-3.6;t<27;t+=2.3)for(let q=MROOF.q0(t)+1.1;q<MROOF.q1(t)-.6;q+=2.3){const h=MROOF.h(t,q);sb(t,q,1.18,1.18,h-.5,h+.03)}
  for(let k=0;k<5;k++)sb(16.6+k*2.05,1.4,.2,.2,14,17.4);
  // planters with round bushes along the wall, palms by the road
  const pot=(x,z,y,w)=>{prop(x,0,z,y,w,.46,.84,[.63,.61,.58],4);prop(x,.42,z,y,w-.14,.07,.70,[.20,.14,.09]);box(x,z,w/2,.42,0,.56,y,'stone');const n=Math.round(w/.6),c=Math.cos(y),s=Math.sin(y);for(let i=0;i<n;i++){const o=(i-(n-1)/2)*.6;spot('bush',x+o*c,z-o*s,y+i*1.7,{y:.44,sc:.82+.2*((i*7)%3)/2})}};
  for(const[u,w]of[[3.35,1.7],[6.05,1.7],[12.1,1.8],[15.05,1.8],[18,1.7],[20.85,1.7],[23.75,1.8],[26.65,1.9],[29.55,1.9],[32.6,2]]){const p=at(u),o=u<NT?-.35:.62;pot(p.x+p.nx*o,p.z+p.nz*o,Math.atan2(p.nx,p.nz),w)}for(const t of[17.9,20.65,22.75,24.7]){const[a,b]=S(t,-1.35);pot(a,b,yS,t>18&&t<24?1.3:1)}
  for(const[u,o]of[[2.5,1.4],[7.6,1.5],[12.6,2.1],[15.8,2.6],[18.6,3.7],[21.2,5],[24,4.4],[27,2.9],[30.4,2.35],[33.8,2.35]]){const p=at(u),x=p.x+p.nx*o,z=p.z+p.nz*o;spot('palm',x,z,u*2.1,{sc:.92+.1*((u*10)%3)/2});box(x,z,.17,.17,0,4.6,0,'wood')}for(const t of[16.4,19.5,22.6]){const[a,b]=S(t,-2.5);spot('palm',a,b,t*1.9,{sc:1.02});box(a,b,.17,.17,0,4.6,0,'wood')}
  // lamps that wash the walls at night
  for(const u of[4.8,14,20.6,28,33.5]){const p=at(u),o=u<NT?1.2:2.1;lamp(p.x+p.nx*o,1.2,p.z+p.nz*o,13,[15,10.5,6],[1.2,.8,.4],.12)}for(const[t,q,h]of[[10.4,.4,3],[21,-2.2,1.2],[13,1,8]]){const[a,b]=S(t,q);lamp(a,h,b,14,[18,14,8.5],[1.6,1.2,.7],.2)}}

K.build=()=>{const PI=Math.PI;W.GZ=352;LIM.z0=-329.4;/* the match server (server/src/index.js) drops moves beyond -330 */Object.assign(MV,{f:-1,s:368,cz:-168,h:368});
  K.plan();const R1=K.R,r=(a,b)=>a+R1()*(b-a),pk=a=>a[Math.floor(R1()*a.length)],occ=K.occ,id=K.id,B=K.B;
  buildPieces();
  // ---- models
  const V={ro:.45};kind('auto',autoR(),0,V);kind('erick',eRick(),0,V);kind('car',car(),0,{ro:.32});kind('bike',bikeP(),0,V);kind('thela',thelaP(),0,{ro:.8});
  {const D={ro:.36,far:140};kind('bikeX',bikeX(),0,{...D,piv:[.3,.66,-.62,0]});kind('carX',carX(),0,{ro:.26,far:140,piv:[.3,1.14,-1.14,.71]});kind('jeep',jeep(),0,{ro:.3,far:140,piv:[.37,1.2,-1.2,.75]});kind('rider',riderP(),0,{ro:.7,far:70});kind('driver',riderP([0,.58,-.02],[.2,1.02,.62],[.13,.4,.52],false),0,{ro:.7,far:60});kind('helmet',helmetP(),0,{ro:.25,far:60});kind('stick',stickP(),0,{ro:.6,far:40});
    RIDE=true;kind('autoP',autoR(),0,V);kind('erickP',eRick(),0,V);RIDE=false;kind('chowki',chowki(),3,{ro:.8,far:200})}
  kind('cow',cow(),2,{ro:.8,piv:[.88,.46,-.62,0]});kind('dog',dog(),2,{ro:.8,piv:[.4,.18,-.2,1],far:60});
  const G={ro:.86,far:400,big:1};for(const[n,f]of[['tower',tower],['bridge',bridge],['station',station],['church',church],['museum',museum],['stadium',stadium],['gate',gate]])kind(n,f(),3,G);
  {const G1={far:400,big:1,g:1},G2={far:400,big:1,g:2};kind('zmall',zmall(),3,G1);kind('mtopa',metroTop(1),3,G1);kind('mtopb',metroTop(-1),3,G1);kind('mina',metroIn(1),3,G2);kind('minb',metroIn(-1),3,G2);kind('mhall',metroHall(),3,G2);for(const h of HERO)if(h.t==='metro'){MT.add(h);const n=metroName(h.i,h.mir);kind('mnt'+h.i,n.top,3,G1);kind('mni'+h.i,n.in,3,G2)}
    for(const[n,f]of[['mtube',metroTube()],['mwide',metroWide()],['mend',metroEnd()],['mport',metroPort()],['mcar',metroCar(0)],['mcab',metroCar(1)],['mgar',garland()]])kind(n,f,3,G2);kind('palm',palm(),3,{ro:.8,far:130});kind('bush',bush(),3,{ro:.8,far:60})}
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
    if(t==='mall')mallBuild();
    if(t==='church'){spot('church',h.x,h.z,h.yaw);hb(H,0,-4,3.4,3.2,0,6.5,'plaster',{big:1});hb(H,0,-1.1,1.5,1.15,0,10.5);hp(H,-3.3,.6,.35,1.7,.75,.08,[1,1,1],6,0,34)}
    if(t==='museum'){spot('museum',h.x,h.z,h.yaw);hb(H,0,-4,6.8,4,0,7.4,'plaster',{big:1});hb(H,0,-1.6,2.1,1.7,0,10);hp(H,0,6.4,.2,3.6,.62,.1,[1,1,1],6,0,33)}
    if(t==='stadium'){spot('stadium',h.x,h.z,h.yaw);hb(H,0,-5,13.5,5,0,7.6,'plaster',{big:1});hp(H,0,4.6,.34,6.6,1.25,.12,[1,1,1],6,0,28);for(const s of[1,-1]){const[x,z]=hw(H,10.8*s,-8);lamp(x,24,z,40,[60,62,66],[4,4,4.2],1.6)}}
    if(t==='temple'){const m=E.mesh[h.m],[x,z]=hw(H,0,-h.D/2),hx=(m.max[0]-m.min[0])/2,hz=(m.max[2]-m.min[2])/2;put(h.m,x,z,h.yaw,{lod:40});if(h.m!=='Temple_Small')box(x,z,hx*.86,hz*.86,0,m.max[1]*.6,h.yaw,'stone',{big:1});const[lx,lz]=hw(H,0,.6);lamp(lx,2.4,lz,9,[13,7,2.2],[2.3,1.2,.35],.35)}
  }
  MT.build(box,spot,take);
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
  K.parked=[];const park=(n,x,z,yaw,o={})=>{const c=Math.cos(yaw),s=Math.sin(yaw),i=spot(o.as||n,x,z,yaw,{a:n==='erick'?pk(ePaint):pk(paints),b:pk(paints),...o}),bx=vbox[n].map(([dx,dz,hx,hz,y0,y1])=>box(x+dx*c+dz*s,z-dx*s+dz*c,hx,hz,y0,y1,yaw,n==='thela'?'wood':'metal'));if(n!=='thela')K.parked.push({n,x,z,yaw,i,bx});return K.parked[K.parked.length-1]};
  // Free Roam: a police post near each big crossing, and by every metro station three bikes and a car that anybody may take
  K.posts=[];for(const[n,f,sd]of[['Station Road',.42,1],['The Mall Road',.40,-1],['Birhana Road',.93,1]]){const d=K.all.find(q=>q.n===n),i0=Math.round(d.l.length*f);for(let k=0;k<80;k++){const q=SD(d,i0+(k%2?1:-1)*(k>>1)*2,k%4<2?sd:-sd,d.w[0]+1.42);if(!free(q.x,q.z,1.35))continue;take(q.x,q.z,2.6);const y=Math.atan2(-q.nx,-q.nz),c=Math.cos(y),s=Math.sin(y);spot('chowki',q.x,q.z,y);box(q.x,q.z,1.12,.94,0,2.34,y,'wood');prop(q.x+1.12*s,1.86,q.z+1.12*c,y,2.2,.42,.05,[1,1,1],6,0,36);K.posts.push({x:q.x,z:q.z,yaw:y,fx:q.x-q.nx*2.6,fz:q.z-q.nz*2.6});break}}
  K.stands=MT.st.map(S=>{const[x,z]=S.w(S.m*5.4,2.1);let d=null,i0=0,bd=1e9;for(const r of K.all)if(r.k==='main'||r.k==='mall'||r.k==='road')r.l.forEach((q,i)=>{const e=hyp(q[0]-x,q[1]-z);if(e<bd){bd=e;d=r;i0=i}});const v=[];for(const[t,w]of[['bike',1.5],['car',1.9]])for(let k=6;k<110;k++){const q=SD(d,i0+(k%2?1:-1)*k,k%4<2?1:-1,d.w[0]-(t==='bike'?.35:1.1));if(!free(q.x,q.z,w))continue;take(q.x,q.z,w+.9);if(t==='bike')for(const j of[-1,0,1])v.push(park('bike',q.x+q.ux*j*1.05,q.z+q.uz*j*1.05,Math.atan2(-q.nx,-q.nz)+.12,{as:E.lite?0:'bikeX',a:[[.70,.06,.07],[.05,.06,.08],[.05,.16,.45]][j+1]}));else v.push(park('car',q.x,q.z,Math.atan2(q.ux,q.uz)+(q.nx*q.uz-q.nz*q.ux>0?PI:0),{as:E.lite?0:'carX',a:[.80,.08,.07]}));break}for(const p of v)p.rent=1;return{S,v}});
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
    const mk=[E.inst.length,W.boxes.length,PR.length,(W.brk||[]).length,SPOT.cow.list.length];
    if(wide||d.n==='Halsey Road'||d.n==='PB Road')for(let i=Math.round(r(16,30));i<n-10;i+=Math.round(r(26,44))){const t=pk(['cow','cow','sack','bar','bar','Auto','truck']),q=SD(d,i,1,r(-1.5,1.5));if(!free(q.x,q.z,t==='truck'?2.4:1.5))continue;take(q.x,q.z,t==='truck'?4.4:2.6);const y=Math.atan2(q.ux,q.uz);
      if(t==='cow'){spot('cow',q.x,q.z,y+r(-2,2),{ty:1,a:pk(['#e2d8c8','#a9805a','#efe7da','#8d8278'].map(hex)),ph:r(0,6)});box(q.x,q.z,.55,.75,0,.95,y,'cloth')}
      else if(t==='sack')BP(pk(['Sack_Pile_01','Sack_Pile_02','Sack_Pile_03']),q.x,q.z,r(0,6),{lod:22});else if(t==='Auto')put('Auto',q.x,q.z,r(0,6),{lod:22});else if(t==='truck')put('Truck',q.x,q.z,y-PI/2+r(-.2,.2),{lod:24});
      else{const by=y+r(-.2,.2);prop(q.x,.42,q.z,by,2,.62,.07,[1,1,1],8);for(const s of[1,-1]){const c=Math.cos(by),z=Math.sin(by);prop(q.x+s*.9*c,0,q.z-s*.9*z,by,.07,1.06,.07,[.2,.2,.22]);prop(q.x+s*.9*c,0,q.z-s*.9*z,by,.08,.06,.8,[.2,.2,.22])}box(q.x,q.z,1.02,.12,0,1.06,by,'metal')}}
    {const M=K.mid=K.mid||{inst:[],box:[],prop:[],brk:[],cow:[]};M.inst.push(...E.inst.slice(mk[0]));M.box.push(...W.boxes.slice(mk[1]));M.prop.push(...PR.slice(mk[2]));M.brk.push(...(W.brk||[]).slice(mk[3]));M.cow.push(...SPOT.cow.list.slice(mk[4]))}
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
  const T=new Map();for(const p of PR){const k=Math.floor(p[0]/24)+','+Math.floor(p[2]/24);(T.get(k)||T.set(k,[]).get(k)).push(p)}const pd=new Float32Array(PR.length*14);let n=0;K.T=[];for(const l of T.values()){const s=n;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,y1=0;l.sort((a,b)=>(a[3]===7)-(b[3]===7));let solidN=0;for(const p of l){p.gi=n;pd.set(p,n++*14);const e=(p[4]+p[6])/2;x0=Math.min(x0,p[0]-e);x1=Math.max(x1,p[0]+e);z0=Math.min(z0,p[2]-e);z1=Math.max(z1,p[2]+e);y1=Math.max(y1,p[1]+p[5]);if(p[3]!==7)solidN++}K.T.push({s,n:l.length,sn:solidN,c:[(x0+x1)/2,y1/2,(z0+z1)/2],r:Math.hypot(x1-x0,z1-z0,y1)/2,d:0})}
  {const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,cv);at(0,3,6,0);at(1,3,6,3);const b=VB(pd);q.p={a,b};gl.bindVertexArray(null)}
  {const a=gl.createVertexArray();gl.bindVertexArray(a);VB(new Float32Array(LN));at(0,3,3,0);gl.bindVertexArray(null);q.l={a,n:LN.length/3}}
  {const a=gl.createVertexArray();gl.bindVertexArray(a);
    // three holes for the stairs: a grid whose lines pass round each hole, then a frame of eight triangles inside that cell. No corner touches the middle of an edge, so no cracks
    const xs=[-420,420],zs=[-41,-560],cells=[];for(const S of MT.st){const c=[[-1.6,S0],[1.6,S0],[1.6,OP],[-1.6,OP]].map(p=>S.w(...p)),x=c.map(p=>p[0]),z=c.map(p=>p[1]),b=[Math.min(...x)-.6,Math.max(...x)+.6,Math.min(...z)-.6,Math.max(...z)+.6];xs.push(b[0],b[1]);zs.push(b[2],b[3]);cells.push({b,c})}xs.sort((a,b)=>a-b);zs.sort((a,b)=>a-b);
    const v=[],T=(a,b,c)=>v.push(...a,...b,...c),inC=(X,Z)=>cells.find(k=>X>k.b[0]&&X<k.b[1]&&Z>k.b[2]&&Z<k.b[3]);for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++){const x0=xs[i],x1=xs[i+1],z0=zs[j],z1=zs[j+1];if(inC((x0+x1)/2,(z0+z1)/2))continue;T([x0,z0],[x1,z0],[x1,z1]);T([x0,z0],[x1,z1],[x0,z1])}
    for(const k of cells){const bx=[k.b[0],...xs.filter(x=>x>k.b[0]&&x<k.b[1]),k.b[1]],bz=[k.b[2],...zs.filter(z=>z>k.b[2]&&z<k.b[3]),k.b[3]],O=[...bx.map(x=>[x,k.b[2]]),...bz.slice(1).map(z=>[k.b[1],z]),...bx.slice(0,-1).reverse().map(x=>[x,k.b[3]]),...bz.slice(1,-1).reverse().map(z=>[k.b[0],z])],m=[(k.b[0]+k.b[1])/2,(k.b[2]+k.b[3])/2],an=p=>Math.atan2(p[1]-m[1],p[0]-m[0]),H=k.c.slice().sort((a,b)=>an(a)-an(b));O.sort((a,b)=>an(a)-an(b));let i=0,j=0;const A=n=>an(O[n%O.length])+6.283185307*Math.floor(n/O.length),B=n=>an(H[n%4])+6.283185307*Math.floor(n/4);while(i<O.length||j<4){if(j>=4||i<O.length&&A(i+1)<=B(j+1)){T(O[i%O.length],O[(i+1)%O.length],H[j%4]);i++}else{T(O[i%O.length],H[(j+1)%4],H[j%4]);j++}}}
    VB(new Float32Array(v));at(0,2,2,0);gl.bindVertexArray(null);q.g=a;q.gn=v.length/2}
  const tex=(im,f)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+15);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);f?gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,f,f,0,gl.RGBA,gl.FLOAT,im):gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);if(!f)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const x=!f&&gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,E.lite?2:6);return t};K.tex=tex;
  // how far every spot is from the kerb, where parks are, where galis are
  {const S=E.lite?768:1024,U=368/S,D=new Float32Array(S*S).fill(5),A=new Uint8Array(S*S),st=(x,z,w,g,X=x,Z=z)=>{const R=w+5.2,vx=X-x,vz=Z-z,vv=vx*vx+vz*vz||1,i0=Math.max(0,Math.floor((Math.min(x,X)+184-R)/U)),i1=Math.min(S-1,Math.ceil((Math.max(x,X)+184+R)/U)),j0=Math.max(0,Math.floor((Math.min(z,Z)+352-R)/U)),j1=Math.min(S-1,Math.ceil((Math.max(z,Z)+352+R)/U));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){let a=(i+.5)*U-184-x,b=(j+.5)*U-352-z;const t=Math.min(1,Math.max(0,(a*vx+b*vz)/vv));a-=vx*t;b-=vz*t;const e=Math.sqrt(a*a+b*b)-w,k=i+j*S;if(e<D[k]){D[k]=e;A[k]=g}}};
    for(const d of K.all.slice().sort((a,b)=>(a.k==='gali')-(b.k==='gali')))for(let i=0;i<d.l.length-1;i+=4){const e=d.l[Math.min(d.l.length-1,i+4)];st(d.l[i][0],d.l[i][1],d.w[0],d.k==='gali'?1:0,e[0],e[1])}for(const c of RB)st(c.x,c.z,c.o,0);
    const px4=new Float32Array(S*S*4);for(let j=0;j<S;j++)for(let i=0;i<S;i++){const k=i+j*S,c=K.id((i+.5)*U-184,(j+.5)*U-352);px4[k*4]=D[k];px4[k*4+1]=c>=0&&K.occ[c]===-3?1:0;px4[k*4+2]=A[k];px4[k*4+3]=1}K.gt=tex(px4,S)}
  {const z=E.lite?.5:1,c=document.createElement('canvas');c.width=1024*z;c.height=2048*z;const x=c.getContext('2d');K.boards=()=>{x.setTransform(z,0,0,z,0,0);x.textAlign='center';x.textBaseline='alphabetic';BOARDS.forEach(([h,e,bg,fg],i)=>{const X=i%2*512,Y=(i>>1)*96;x.fillStyle=bg;x.fillRect(X,Y,512,96);x.strokeStyle=fg;x.globalAlpha=.55;x.lineWidth=3;x.strokeRect(X+7,Y+6,498,84);x.globalAlpha=1;x.fillStyle=fg;const fit=(t,s,w,f)=>{x.font=`${w} ${s}px ${f}`;while(x.measureText(t).width>462&&s>12)x.font=`${w} ${--s}px ${f}`};fit(h,50,700,'Khand,Mukta,"Noto Sans Devanagari","Kohinoor Devanagari","Nirmala UI",sans-serif');x.fillText(h,X+256,Y+53);fit(e,26,700,'Mukta,"Noto Sans",system-ui,sans-serif');x.fillText(e,X+256,Y+82)});if(K.bt)gl.deleteTexture(K.bt);K.bt=tex(c);MT.paint()};K.boards();
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>K.boards()).catch(()=>{})}
};
// ---- draw: called by the engine once per frame, and by its shadow passes
const inst=(t,test)=>{let n=0;for(const i of t.list){if(i.off||!test(i,t))continue;if((n+1)*16>t.buf.length){const b=new Float32Array(t.buf.length*2);b.set(t.buf);t.buf=b}const o=n*16,d=t.buf;d[o]=i.x;d[o+1]=i.y;d[o+2]=i.z;d[o+3]=i.yaw;d[o+4]=i.ph;d[o+5]=i.am;d[o+6]=i.sc;d[o+7]=i.ty;d[o+8]=i.a[0];d[o+9]=i.a[1];d[o+10]=i.a[2];d[o+12]=i.b[0];d[o+13]=i.b[1];d[o+14]=i.b[2];n++}if(n){gl.bindBuffer(gl.ARRAY_BUFFER,t.ib);gl.bufferData(gl.ARRAY_BUFFER,t.buf.subarray(0,n*16),gl.STREAM_DRAW)}return n};
// g: 0 street things, 1 the mall and the station houses, 2 everything below the road
const meshesOf=(u,test,g=0)=>{gl.uniform1f(u.uKT,E.time);for(const k in SPOT){const t=SPOT[k];if(t.g!==g)continue;const n=inst(t,test);if(!n)continue;if(u.uKind){gl.uniform1i(u.uKind,t.k);gl.uniform4fv(u.uPiv,t.piv)}if(u.uRo)gl.uniform1f(u.uRo,t.ro);gl.bindVertexArray(t.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,t.n,n);E.tris+=t.n/3*n;E.draws++}};
const parts=(t,n)=>{for(let i=0;i<3;i++)gl.vertexAttribPointer(2+i,4,gl.FLOAT,false,56,t.s*56+i*16);gl.vertexAttribPointer(5,2,gl.FLOAT,false,56,t.s*56+48);gl.drawArraysInstanced(gl.TRIANGLES,0,36,n);E.tris+=n*12;E.draws++};
const partsOn=()=>{gl.bindVertexArray(K.q.p.a);gl.bindBuffer(gl.ARRAY_BUFFER,K.q.p.b);if(!K.q.p.on){for(let i=2;i<6;i++){gl.enableVertexAttribArray(i);gl.vertexAttribDivisor(i,1)}K.q.p.on=1}};
let sortT=0;
E.xw=(fr,c,z)=>{if(!K.on||!K.q)return;const p=c.pos,see=MT.eye(p);if(see===2)return MT.draw(fr,c);K.move(Math.min(.1,Math.max(0,E.time-(K.lt||0))));K.lt=E.time;
  bindTex(13,gl.TEXTURE_2D,K.bt);bindTex(14,gl.TEXTURE_2D,K.gt);
  // nearest first, so what stands behind a house is thrown away before it is coloured
  if(sortT--<=0){sortT=9;for(const h of K.H)h.k=Math.hypot(h.x-p[0],h.z-p[2]);K.H.sort((a,b)=>a.k-b.k)}
  let n=0;const lim=E.lite?150:290;for(const h of K.H){if(h.k>lim||!inFrustum(fr,[h.x,h.h,h.z],h.r))continue;K.hb.set(h.d,n++*12)}
  if(n){const u=use('kb');lightUniforms(u);gl.enable(gl.CULL_FACE);gl.bindVertexArray(K.q.h.a);gl.bindBuffer(gl.ARRAY_BUFFER,K.q.h.b);gl.bufferData(gl.ARRAY_BUFFER,K.hb.subarray(0,n*12),gl.STREAM_DRAW);gl.drawArraysInstanced(gl.TRIANGLES,0,30,n);E.tris+=n*10;E.draws++}
  {const u=use('kp'),far=(E.lite?52:105)*Math.sqrt(z);lightUniforms(u);gl.enable(gl.CULL_FACE);partsOn();for(const t of K.T){t.d=Math.hypot(t.c[0]-p[0],t.c[2]-p[2])-t.r;if(t.d<far&&inFrustum(fr,t.c,t.r))parts(t,t.n)}gl.disable(gl.CULL_FACE)}
  {const u=use('km'),k=(E.lite?.6:1)*Math.sqrt(z);lightUniforms(u);meshesOf(u,(i,t)=>Math.hypot(i.x-p[0],i.z-p[2])<(t.big?t.far:t.far*k)+(t.big?t.r:0)&&inFrustum(fr,[i.x,i.y+t.r*.3,i.z],t.r*1.05))}
  {const u=use('kz');lightUniforms(u);bindTex(14,gl.TEXTURE_2D,K.mt);meshesOf(u,(i,t)=>inFrustum(fr,[i.x,i.y+t.r*.3,i.z],t.r*1.05),1);bindTex(14,gl.TEXTURE_2D,K.gt)}
  if(see)MT.draw(fr,c);
  if(p[1]<40){const u=use('kl');lightUniforms(u);gl.bindVertexArray(K.q.l.a);gl.drawArrays(gl.LINES,0,K.q.l.n);E.draws++}
  {const u=use('kg');lightUniforms(u);gl.bindVertexArray(K.q.g);gl.drawArrays(gl.TRIANGLES,0,K.q.gn);E.draws++}};
E.xs=(M,C)=>{if(!K.on||!K.q)return;const tr=E.tris,dr=E.draws;let n=0;for(const h of K.H)if(Math.hypot(h.x-C[0],h.z-C[2])-h.r<78)K.hb.set(h.d,n++*12);
  if(n){const u=use('kbd');gl.uniformMatrix4fv(u.uVP,false,M);gl.bindVertexArray(K.q.hs.a);gl.bindBuffer(gl.ARRAY_BUFFER,K.q.hs.b);gl.bufferData(gl.ARRAY_BUFFER,K.hb.subarray(0,n*12),gl.STREAM_DRAW);gl.drawArraysInstanced(gl.TRIANGLES,0,30,n)}
  {const u=use('kpd');gl.uniformMatrix4fv(u.uVP,false,M);partsOn();for(const t of K.T)if(t.sn&&Math.hypot(t.c[0]-C[0],t.c[2]-C[2])-t.r<62)parts(t,t.sn)}
  {const u=use('kmd');gl.uniformMatrix4fv(u.uVP,false,M);for(const g of[0,1])meshesOf(u,(i,t)=>!i.mv&&Math.hypot(i.x-C[0],i.z-C[2])-t.r<70,g)}E.tris=tr;E.draws=dr};
E.xd=(M,p)=>{if(!K.on||!K.q)return;const tr=E.tris,dr=E.draws,u=use('kmd');gl.uniformMatrix4fv(u.uVP,false,M);meshesOf(u,(i,t)=>i.mv&&!t.big&&(t.k===2||i.sh)&&Math.hypot(i.x-p[0],i.z-p[2])<30);E.tris=tr;E.draws=dr};
// ---- cows and dogs stroll along their bit of road and bolt from gunfire; a train crosses the bridge now and then
K.move=dt=>{if(!K.walk||!dt)return;for(const w of K.walk){const q=w.q,cow=w.t==='cow';w.fear=Math.max(0,w.fear-dt);w.wait-=dt;let v=w.fear>0?(cow?3.4:5.2):w.wait>0?0:w.v;if(w.wait<-r1(6,14)){w.wait=r1(1.5,6);if(cow&&Math.random()<.4)q.ty=2}if(w.wait<=0||w.fear>0)q.ty=0;
    if(v){w.s+=w.dir*v*dt*2;if(w.s>w.i1){w.s=w.i1;w.dir=-1}if(w.s<w.i0){w.s=w.i0;w.dir=1}}
    const L=w.d.l,i=Math.min(L.length-2,Math.floor(w.s)),f=w.s-i,a=L[Math.max(0,i-3)],b=L[Math.min(L.length-1,i+4)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;q.x=mix(L[i][0],L[i+1][0],f)-uz*w.off;q.z=mix(L[i][1],L[i+1][1],f)+ux*w.off;const want=Math.atan2(ux*w.dir,uz*w.dir);let e=want-q.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));q.yaw+=e*Math.min(1,dt*4);q.am=damp(q.am,v?(cow?.34:.5)*(w.fear>0?1.6:1):0,6,dt);q.ph+=v*dt*(cow?3.3:7.5)}
  K.tt-=dt;if(K.tt<0&&!K.run){K.run={x:-250};if(typeof ksnd!=='undefined'&&A.c&&Math.hypot(pl.x+89,pl.z+343)<130)ksnd.horn(-110,-343)}
  if(K.run){K.run.x+=dt*11;K.train.forEach((t,i)=>t.x=K.run.x-(i?14+(i-1)*22+8:0));if(K.run.x>270){K.run=null;K.tt=r1(16,34);K.train.forEach(t=>t.x=-400)}}};
// Free Roam wants open roads: what stands in the middle as cover for gunfights goes away, and comes back for the other modes
K.clearRoads=on=>{const M=K.mid;if(!M||!!K.open===on)return;K.open=on;for(const i of M.inst)i.hide=on;for(const b of M.box)b.off=on;for(const i of M.brk)i.hide=on;for(const c of M.cow)c.sc=on?.0001:1;gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,K.q.p.b);for(const p of M.prop)gl.bufferSubData(gl.ARRAY_BUFFER,p.gi*56+16,new Float32Array(on?[0,0,0]:[p[4],p[5],p[6]]));E.shadowDirty=true};
const r1=(a,b)=>a+Math.random()*(b-a);
K.scare=(x,z,R)=>{for(const w of K.walk||[]){const d=Math.hypot(w.q.x-x,w.q.z-z);if(d<R*.6){w.fear=r1(2.5,5);const i=Math.floor(w.s),L=w.d.l,a=L[Math.max(0,i-3)],b=L[Math.min(L.length-1,i+4)];if((b[0]-a[0])*(w.q.x-x)+(b[1]-a[1])*(w.q.z-z)<0)w.dir=-1;else w.dir=1}}};
// ---- the minimap: painted from the same plan. West is on the left, like the real map
K.bake=()=>{const c=mapC=document.createElement('canvas');c.width=640;c.height=736;const x=c.getContext('2d'),I=x.createImageData(640,736),d=I.data,roof=[[92,62,48],[104,74,54],[84,60,52],[110,82,62],[78,66,60]];for(let j=0;j<736;j++)for(let i=0;i<640;i++){const X=160-(i+.5)/2,Z=16-(j+.5)/2,o=K.occ[K.id(X,Z)];let q;if(Z>0)q=[70,106,110];else if(Z>-41.5)q=Math.floor(-Z*.7)%2?[196,166,116]:[204,176,126];else if(o===-1)q=[150,142,130];else if(o===-3)q=[98,122,62];else if(o===-4)q=[150,142,130];else if(o>0){const b=K.B[o-1];q=b.hero?[176,92,58]:b.ghar?[196,150,70]:b.sign===0?[240,180,50]:b.back?[70,52,44]:roof[o%5]}else q=[62,48,42];d.set([...q,255],(i+j*640)*4)}x.putImageData(I,0,0);
  const X=v=>(160-v)*2,Z=v=>(16-v)*2;for(const r of K.all){if(r.k==='gali')continue;x.strokeStyle=r.k==='mall'||r.k==='main'?'#f0dfae':'#d9cfba';x.lineWidth=r.w[0]*3.4;x.lineCap='round';x.lineJoin='round';x.beginPath();r.l.forEach((p,i)=>i?x.lineTo(X(p[0]),Z(p[1])):x.moveTo(X(p[0]),Z(p[1])));x.stroke()}
  for(const q of RB){x.fillStyle='#d9cfba';x.beginPath();x.arc(X(q.x),Z(q.z),q.o*1.7,0,7);x.fill();x.fillStyle='#7c8a45';x.beginPath();x.arc(X(q.x),Z(q.z),q.r*2,0,7);x.fill()}};
const PIN=[['Kanpur Central',-113,-326],['Ghantaghar',-87,-311],['Birhana Road',-82,-262],['Thakur Ji Sweets',-78,-226],['Phool Bagh',-104,-141],['Mall Road',50,-157],['Bada Chauraha',21,-143],['Nana Rao Park',-74,-92],['Sarsaiya Ghat',3,-36],['Shiwala',-42,-178],['Meston Road',20,-206],['Halsey Road',-8,-252],['Green Park',98,-96]];
K.labels=(x,X,Z,w,h,big)=>{MT.map(x,X,Z,w,h,big);if(!big)return;x.save();x.textAlign='center';x.lineJoin='round';const s=clamp(w/30,9,15);x.font=`600 ${s}px Mukta,sans-serif`;for(const[n,a,b]of PIN){const t=x.measureText(n).width/2+4,p=clamp(X(a),t,w-t),q=clamp(Z(b),s,h-6);x.lineWidth=3.5;x.strokeStyle='#1c120c';x.strokeText(n,p,q);x.fillStyle='#fff3d2';x.fillText(n,p,q)}x.font=`500 ${Math.max(9,s*.78)}px Mukta,sans-serif`;x.textAlign='right';x.lineWidth=3;x.strokeText('\u00a9 OpenStreetMap contributors',w-6,h-6);x.fillText('\u00a9 OpenStreetMap contributors',w-6,h-6);x.restore()};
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
// ---- the metro under the city: Bada Chauraha, Nayaganj, Kanpur Central. You walk down, wait, step in, ride and walk up somewhere else.
// Trains are a function of the clock and nothing else, so every phone in a room sees the same train at the same place
const MT=K.metro={st:[],P:[],lv:false,ride:null,on:false,halls:[]};
const MD=7,AC=3.2,VM=12,MN=6,WAIT=1.2,ZM=-110; /* ZM: nothing of the metro lies nearer to the river than this */
const mrun=d=>{const ta=VM/AC,da=VM*ta/2;if(d<2*da){const h=Math.sqrt(d/AC);return{T:2*h,at:t=>t<h?[AC*t*t/2,AC*t]:[d-AC*(2*h-t)*(2*h-t)/2,AC*(2*h-t)]}}const tc=(d-2*da)/VM,T=2*ta+tc;return{T,at:t=>t<ta?[AC*t*t/2,AC*t]:t<ta+tc?[da+VM*(t-ta),VM]:[d-AC*(T-t)*(T-t)/2,AC*(T-t)]}};
const s01=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
// a station's own frame from its street door
MT.add=h=>{const c=Qc(h.yaw),s=Qs(h.yaw),m=h.mir,f=[-m*c,m*s],C=[h.x-s*h.D/2,h.z-c*h.D/2],y=Math.atan2(f[0],f[1]),S={i:h.i,m,n:h.n,x:Q(C[0]-f[0]*h.W/2),z:Q(C[1]-f[1]*h.W/2),yaw:y,c:Q(Math.cos(y)),s:Q(Math.sin(y)),f};
  S.w=(x,z)=>[S.x+x*S.c+z*S.s,S.z-x*S.s+z*S.c];S.l=(X,Z)=>{const a=X-S.x,b=Z-S.z;return[a*S.c-b*S.s,a*S.s+b*S.c]};return MT.st[h.i]=S};
// the line of the tunnels: straight through every station, round corners between them
MT.line=()=>{const[B,N,C]=MT.st,at=(S,s)=>S.w(0,s),meet=(p,d,q,e)=>{const k=d[0]*e[1]-d[1]*e[0],t=((q[0]-p[0])*e[1]-(q[1]-p[1])*e[0])/k;return[p[0]+d[0]*t,p[1]+d[1]*t]},n=[-N.f[0],-N.f[1]],xS=-137.25;
  const V=[at(B,-45.5),meet([B.x,B.z],B.f,[N.x,N.z],n),meet([N.x,N.z],n,[xS,-200],[0,-1]),meet([xS,-200],[0,-1],[C.x,C.z],C.f),at(C,105.5)],R=[0,21.9,30,20,0],P=MT.P,SG=MT.sg=[];let u=0;
  const put=(x,z,h)=>{const p=P[P.length-1];if(p){u+=hyp(x-p.x,z-p.z);h+=Math.round((p.h-h)/6.2831853)*6.2831853}P.push({u,x,z,h})},go=(a,b)=>{const l=hyp(b[0]-a[0],b[1]-a[1]),h=Math.atan2(b[0]-a[0],b[1]-a[1]),k=Math.ceil(l/.5);for(let i=0;i<=k;i++)if(i||!P.length)put(a[0]+(b[0]-a[0])*i/k,a[1]+(b[1]-a[1])*i/k,h)};
  let a=V[0];for(let i=1;i<V.length-1;i++){const d=nrm([V[i][0]-V[i-1][0],0,V[i][1]-V[i-1][1]]),e=nrm([V[i+1][0]-V[i][0],0,V[i+1][1]-V[i][1]]),h0=Math.atan2(d[0],d[2]),h1=h0+Math.atan2(d[2]*e[0]-d[0]*e[2],d[0]*e[0]+d[2]*e[2]),w=h1-h0,T=R[i]*Math.tan(Math.abs(w)/2),b=[V[i][0]-d[0]*T,V[i][1]-d[2]*T],w0=u;go(a,b);SG.push([w0,u,0]);const w1=u,g=Math.sign(w),k=Math.ceil(R[i]*Math.abs(w)/.5),cx=b[0]+Math.cos(h0)*R[i]*g,cz=b[1]-Math.sin(h0)*R[i]*g;for(let j=1;j<=k;j++){const h=h0+w*j/k;put(cx-Math.cos(h)*R[i]*g,cz+Math.sin(h)*R[i]*g,h)}SG.push([w1,u,g/R[i]]);a=[V[i][0]+e[0]*T,V[i][1]+e[2]*T]}const w0=u;go(a,V[V.length-1]);SG.push([w0,u,0]);MT.L=u;
  MT.at=v=>{v=Math.min(MT.L,Math.max(0,v));let i=0,j=P.length-1;while(j-i>1){const k=(i+j)>>1;P[k].u<=v?i=k:j=k}const p=P[i],q=P[j],f=(v-p.u)/(q.u-p.u||1);return{x:p.x+(q.x-p.x)*f,z:p.z+(q.z-p.z)*f,h:p.h+(q.h-p.h)*f}};
  // where each station's z = 0 lies on the line, and which way its frame runs
  const u0=(S,d)=>{const[X,Z]=S.w(0,40);let b=0,bd=1e9;for(const p of P){const e=(p.x-X)*(p.x-X)+(p.z-Z)*(p.z-Z);if(e<bd){bd=e;b=p.u+(X-p.x)*Math.sin(p.h)+(Z-p.z)*Math.cos(p.h)}}S.u=b-40*d;S.d=d};u0(B,1);u0(N,-1);u0(C,1);for(const S of MT.st)S.mid=S.u+S.d*(ZG+ZP)/2;
  const U1=B.u+1.5,U2=C.u+58.5;MT.k=v=>v<U1?s01(1-(U1-v)/14):v>U2?s01(1-(v-U2)/14):1;
  // one round trip, leg by leg. d: +1 on the way to Kanpur Central, -1 on the way back
  const lg=MT.legs=[],stop=(S,d)=>lg.push({T:MD,a:S.mid,b:S.mid,S,d}),ride=(x,y,d,to)=>{const r=mrun(Math.abs(y-x));lg.push({T:r.T,a:x,b:y,r,d,to})},rest=(x,d)=>lg.push({T:WAIT,a:x,b:x,d}),tB=B.u-28.6,tC=C.u+88.6;
  stop(B,1);ride(B.mid,N.mid,1,N);stop(N,1);ride(N.mid,C.mid,1,C);stop(C,1);ride(C.mid,tC,1);rest(tC,1);ride(tC,C.mid,-1,C);stop(C,-1);ride(C.mid,N.mid,-1,N);stop(N,-1);ride(N.mid,B.mid,-1,B);stop(B,-1);ride(B.mid,tB,-1);rest(tB,-1);ride(tB,B.mid,1,B);let t=0;for(const l of lg){l.t=t;t+=l.T}MT.cyc=t};
// one clock for everyone: the room's round clock online, the phone's own time alone
MT.now=()=>isNet()&&net.round?1e4-leftS():E.time;
MT.train=(k,t)=>{let q=(t+k*MT.cyc/MN)%MT.cyc;if(q<0)q+=MT.cyc;const L=MT.legs;let i=L.length-1;while(L[i].t>q)i--;const l=L[i],e=q-l.t;if(l.S)return{u:l.a,v:0,d:l.d,S:l.S,e,o:s01((e-.5)/.8)*(1-s01((e-MD+1.6)/.8)),i};if(!l.r)return{u:l.a,v:0,d:l.d,e,o:0,i};const[s,v]=l.r.at(e),g=Math.sign(l.b-l.a);return{u:l.a+g*s,v:v*g,d:l.d,e,o:0,i,to:l.to,left:l.T-e}};
MT.pos=(u,d)=>{const a=MT.at(u),o=d*TX*MT.k(u);return[a.x+Math.cos(a.h)*o,a.z-Math.sin(a.h)*o]};
// car j (-1, 0, 1) of a train: middle, and the way its +z points. The front and the back car both have their cab outside
MT.car=(T,j)=>{const u=T.u+j*10,A=MT.pos(u-3.1,T.d),B=MT.pos(u+3.1,T.d),y=Math.atan2(B[0]-A[0],B[1]-A[1])+(j<0?Math.PI:0);return{x:(A[0]+B[0])/2,z:(A[1]+B[1])/2,y,c:Math.cos(y),s:Math.sin(y),j,cab:j!==0}};
const inHall=u=>{for(const S of MT.st){const z=(u-S.u)*S.d;if(z>S1&&z<ZE+1)return 1}return 0};
const envAt=u=>Math.max(...MT.st.map(S=>{const z=(u-S.u)*S.d;return s01((z-ZG+5)/4)*(1-s01((z-ZE)/4))}))*.95+.05;

// ---- walls, floors and models
MT.build=(box,spot,take)=>{MT.line();
  for(const S of MT.st){const m=S.m,X=2.8*m,b=(x,z,hx,hz,y0,y1,mat='plaster',o={})=>{const[a,c]=S.w(x,z);box(a,c,hx,hz,y0,y1,S.yaw,mat,o)};
    spot(m>0?'mtopa':'mtopb',S.x,S.z,S.yaw);spot('mnt'+S.i,S.x,S.z,S.yaw);spot(m>0?'mina':'minb',S.x,S.z,S.yaw);spot('mhall',S.x,S.z,S.yaw);spot('mni'+S.i,S.x,S.z,S.yaw);
    // on the street
    b(X-.12*m,.275,.12,.275,0,4.7);b(X-.12*m,7.125,.12,3.375,0,4.7);b(X-.12*m,2.15,.12,1.6,2.75,4.7);b(-X+.12*m,5.25,.12,5.25,0,4.7);b(0,.12,2.8,.12,0,4.7);b(0,10.38,2.8,.12,-.46,4.7);b(0,5.25,2.8,5.25,4.45,4.86);b(-.55*m,7.45,2.2,3.05,4.86,8.87);
    for(const s of[1,-1]){b(s*1.68,(S0+OP)/2,.05,(OP-S0)/2,-.4,1.05,'metal');b(s*1.74,(S0+S1)/2,.12,(S1-S0)/2,TB,-.02);b(s*2.3,S1+.08,.68,.08,TB,HC)}b(X+1.95*m,-.62,.57,.13,0,4.9,'metal');for(const z of[.5,3.8])b(X+1*m,z,1,.04,0,.97,'metal');for(const z of[5,6.3,7.6,8.9]){b(X+.62*m,z,.27,.27,0,1.05,'stone');const[a,c]=S.w(X+.62*m,z);spot('palm',a,c,z*2.3,{y:.34,sc:.26})}
    // nothing may stand in front of the door
    for(const z of[-.6,1.5,3.6,6,8.4])for(const e of[1.4,3.6]){const[a,c]=S.w(X+e*m,z);take(a,c,1.7)}
    // the stairs
    const n=38,g=(S1-S0)/n,r=-PF/n;for(let i=0;i<n;i++)b(0,S0+(i+.5)*g,1.6,g/2+.01,-(i+1)*r-.45,-(i+1)*r,'stone');for(let i=0;i<4;i++){const z=OP+(S1-OP)*(i+.5)/4;b(0,z,1.7,(S1-OP)/8+.02,ceilY(z)-.02,-.05)}
    // ticket hall and platform
    b(0,(S1+ZP+.6)/2,PX,(ZP+.6-S1)/2,TB,PF,'stone');for(const s of[1,-1]){b(s*3,(S1+ZG)/2,.05,(ZG-S1)/2,TB,HC);b(s*(WX+.2),(S1+ZE)/2,.2,(ZE-S1)/2,TB-.3,-1.4);b(s*TX,(S1+ZG)/2,1.6,(ZG-S1)/2,-3.4,-3)}
    b(0,(S1+ZG)/2,3.1,(ZG-S1)/2,HC,-2.6);b(0,(ZG+ZE)/2,WX,(ZE-ZG)/2,-1.75,-.4);b(0,ZE+.1,2.2,.1,TB-.3,-3.4);b(0,ZE+.1,WX,.1,-3.4,-1.4);b(0,ZG-.12,WX,.1,-3,-1.4);
    for(let k=0;k<5;k++){b(0,ZG+3+k*6,.3,.3,PF,-1.6,'stone');if(k<4){b(0,ZG+6+k*6,.43,.95,PF,PF+.48,'metal');b(0,ZG+6+k*6,.04,.95,PF,PF+.95,'metal')}}for(const x of[-2.1,-.7,.7,2.1])b(x,21.6,.13,.69,PF,PF+1.05,'metal');for(const s of[1,-1]){b(s*2.58,21.6,.36,.05,PF,PF+1.1,'metal');b(s*1.95,ZP+.2,1.05,.05,PF,PF+1,'metal')}b(2.66,16.1,.26,.43,PF,PF+1.8,'metal');b(-2.05,18.6,.07,.07,PF,PF+2.3,'metal');
    for(let i=0;i<6;i++)b(0,ZP+.75+i*.3,PX,.16,TB,PF-(i+1)*(PF-TB)/6,'stone')}
  // tunnels: a piece about every three metres on each track, bent where the line bends, a wide hall behind the last stop at both ends
  const[B,N,C]=MT.st,tube=(U0,U1,wide)=>{for(const[A,Z,k]of MT.sg){const u0=Math.max(U0,A),u1=Math.min(U1,Z);if(u1-u0<.01)continue;const n=Math.max(1,Math.round((u1-u0)/3)),L=(u1-u0)/n;for(let i=0;i<n;i++){const u=u0+L*(i+.5),a=MT.at(u),e=envAt(u);for(const d of wide?[0]:[1,-1]){const o=TX*d,x=a.x+Math.cos(a.h)*o,z=a.z-Math.sin(a.h)*o,y=a.h+(d<0?Math.PI:0),h=wide?6.9:2.42,q=1-k*o;spot(wide?'mwide':'mtube',x,z,y,{ph:d<0?-u:u,ty:7,a:[e,(d<0?-k:k)/q,L*q/3]});for(const s of[1,-1])box(x+Math.cos(y)*h*s,z-Math.sin(y)*h*s,.1,L*(1-k*(o+(d<0?-h:h)*s))/2+.16,TB-.3,-3.3,y,'plaster')}}}};
  tube(.4,B.u+1.5,1);tube(B.u+1.5,B.u+S1-.03);tube(B.u+ZE,N.u-ZE);tube(N.u-S1+.03,C.u+S1-.03);tube(C.u+ZE,C.u+58.5);tube(C.u+58.5,MT.L-.4,1);for(const u of[.4,MT.L-.4]){const a=MT.at(u);spot('mend',a.x,a.z,a.h);box(a.x,a.z,7,.12,TB-.3,-3.3,a.h)}for(const u of[B.u+1.5,C.u+58.5]){const a=MT.at(u);spot('mport',a.x,a.z,a.h,{ph:u,a:[envAt(u),0,0]});box(a.x,a.z,2.1,.12,TB-.3,-3.3,a.h)}
  // the trains themselves
  MT.T=[];for(let k=0;k<MN;k++){const o={mv:1,a:[1,0,0]};MT.T.push({c:[spot('mcab',0,-500,0,o),spot('mcar',0,-500,0,o),spot('mcab',0,-500,0,o)],g:k===0?[spot('mgar',0,-500,0,{mv:1}),spot('mgar',0,-500,0,{mv:1})]:null})}
  MT.hook();MT.on=true};
MT.hole=(x,z)=>{for(const S of MT.st){const a=x-S.x,b=z-S.z;if(a>17||a<-17||b>17||b<-17)continue;const X=a*S.c-b*S.s,Z=a*S.s+b*S.c;if(X>-1.6&&X<1.6&&Z>S0&&Z<OP)return true}return false};
// which station hall is this spot in? gives the station and the place in its frame
MT.where=(x,z)=>{for(const S of MT.st){const[X,Z]=S.l(x,z);if(Math.abs(X)<WX+.3&&Z>-1&&Z<ZE+.5)return{S,X,Z}}return null};
MT.close=(x,z)=>{let b=null,bd=1e9;for(const S of MT.st){const w=S.w(0,30),d=Math.hypot(x-w[0],z-w[1]);if(d<bd){bd=d;b=S}}return b};
// which way for one that hunts you through a station: door, stairs, gates, along the platform. No answer: it walks the streets
MT.stairs=(z,dt)=>{const low=pl.y<-.9,near=low?MT.close(pl.x,pl.z):null,S=z.lv||near,[X,Z]=S.l(z.x,z.z),m=S.m,go=(x,k)=>{const w=S.w(x,k);return norm([w[0]-z.x,0,w[1]-z.z])},c1=v=>clamp(v,-1.05,1.05);
  if(!z.lv){if(!(X*m>-1.6&&X*m<5.2&&Math.abs(Z-2.15)<1.5))return null;z.lv=S;z.lx=z.x;z.lz=z.z;z.lt=0}
  // stuck somewhere: back to the street, where the wave moves it
  z.lt+=dt;if(Math.hypot(z.x-z.lx,z.z-z.lz)>1.2){z.lt=0;z.lx=z.x;z.lz=z.z}else if(z.lt>14&&Math.hypot(z.x-pl.x,z.z-pl.z)>3){z.lv=null;z.lost=9;z.lt=0;return null}
  const here=low&&near===S,[A,B0]=here?S.l(pl.x,pl.z):[0,-9],B=here?clamp(B0,S0+.6,ZP-.4):-9,dn=B>Z,gate=[-1.4,0,1.4].reduce((a,b)=>Math.abs(b-X)<Math.abs(a-X)?b:a);
  if(Z<S0-.1||Z<S1-.3&&Math.abs(X)>1.62){if(dn)return X*m>1.1||Math.abs(X)>1.62?go(m*.5,2.15):go(c1(X),S0+1.4);if(X*m>3.4){z.lv=null;return null}return Math.abs(Z-2.15)>.8&&X*m<2?go(m*.7,2.15):go(m*4.4,2.15)}
  if(Z<S1+.5)return dn?go(c1(X),Z+2):go(c1(X),Z-2);
  if(Z<20.5)return dn?go(gate,21):go(c1(X*.6),Z-1.6);
  if(Z<22.7)return dn?go(gate,23.4):go(gate,20);
  const t=clamp(A,-PX+.45,PX-.45),e=(A||X)<0?-1:1;if(here&&Math.abs(B-Z)<1.7&&B>22.7)return go(t,B);if(!dn&&Z<25.4)return go(gate,22.2);
  return X*e<1?go(e*1.6,Z+(dn?1:-1)):go(e*1.6,Z+(dn?2.5:-2.5))};
const roofOver=(x,z)=>{const w=MT.where(x,z);return!w||w.Z<S1&&Math.abs(w.X)>1.7||w.Z>ZE?-3.4:w.Z<S1?ceilY(w.Z):w.Z<ZG?Math.abs(w.X)<2.95?HC:-3.4:-1.75};

// ---- the rest of the game thinks the world is one flat sheet. These teach it that there is something below
MT.hook=()=>{const g0=ground;ground=function(x,z){return z>ZM?g0(x,z):MT.lv||MT.hole(x,z)?TB:0};
  const f0=floorAt;floorAt=function(x,z,feet,step,r=.2){if(z>ZM||feet>-.9&&!MT.hole(x,z))return f0(x,z,feet,step,r);let g=TB;for(const b of nearBoxes(x,z)){if(b.off||b.y1<=g||b.y1>feet+step)continue;const[lx,lz]=local(b,x,z);if(Math.abs(lx)<b.hx+r&&Math.abs(lz)<b.hz+r)g=b.y1}return MT.lv&&MT.ride&&g<PF&&feet>PF-.4?PF:g};
  // nobody sees through the road
  const c0=clearLine;clearLine=function(ax,ay,az,bx,by,bz){if((ay<0)!==(by<0)&&az<ZM&&bz<ZM){const t=ay/(ay-by);if(!MT.hole(ax+(bx-ax)*t,az+(bz-az)*t))return false}return c0(ax,ay,az,bx,by,bz)};
  const cs=view.canSee;view.canSee=(a,ha,b,hb)=>{const s=view.me&&view.me.pos,y=p=>(p.y||0)<-.9?p.y:Math.max(p.y||0,ground(p.x,p.z));if(!((a.y||0)<-.9||(b.y||0)<-.9))return cs(a,ha,b,hb);return clearLine(a.x,(a===s?a.y:y(a))+ha,a.z,b.x,y(b)+hb,b.z)};
  const ln=view.lootNear;view.lootNear=(p,r)=>ln(p,r).filter(l=>l.pos.y>-1);
  const dr=drop;drop=function(k,x,z,y){if(!(y<-2))return dr(k,x,z,y);const c=W.crates.find(c=>c.hide&&c.kind===k);if(!c)return;c.hide=false;c.x=x;c.z=z;c.y=floorAt(x,z,y+.4,.4);c.c=[x,c.y+.2,z];c.M=M4.tr(x,c.y+.08,z);c.born=E.time};
  const ct=crowdTick;crowdTick=function(dt){if(MT.see===2)return;ct(dt)};
  const kl=kashiLights;kashiLights=function(L,C){if(!(MT.see>0&&camF&&camF.pos[1]<-.4))return kl(L,C);MT.lights(L,C)};
  // Waves: the infected come down the stairs after you, and up again when you leave
  const fl=flow;flow=function(x,z,lim){if(lim===undefined&&x===pl.x&&z===pl.z&&pl.y<-.9&&!BR()){const S=MT.close(pl.x,pl.z);[x,z]=S.w(S.m*3.9,2.15)}return fl(x,z,lim)};
  const zd=zDir;zDir=function(z,T,d,dt){if(BR()||!z.lv&&pl.y>-.9)return zd(z,T,d,dt);return MT.stairs(z,dt)||zd(z,T,d,dt)};
  const zf=zFloor;zFloor=function(z,x,k,here){const S=z.lv;if(!S)return zf(z,x,k,here);const[X,Z]=S.l(x,k);if(Z>ZG-.4&&Math.abs(X)>PX-.3)return here?PF:1e3;return floorAt(x,k,z.y,.6,.25)};
  const pw=player;player=function(dt){MT.move();MT.lv=pl.y<-.6;pw(dt);MT.after(dt);MT.lv=false};
  const rf=renderFrame;renderFrame=function(f){const p=f.cam.pos;MT.see=MT.eye(p);E.below=MT.see===2;if(!MT.see||p[1]>-.02)return rf(f);const s=E.sunC,n=E.night,q=E.q.grass,sd=E.shadowDirty,C=E.shC,k=Math.min(1,Math.max(0,1+p[1]/1.4)),v=E.vis;
    E.sunC=s.map(x=>x*k);E.night=n*k;if(MT.see===2){E.q.grass=0;E.shadowDirty=false;E.shC=[p[0],-4,p[2]];MT.away=true;E.vis=E.inst.filter(i=>i.dyn&&!i.hide&&i.y<-2);f.banks=null;f.zombies=f.zombies.filter(z=>z.y<-1.5)}
    rf(f);E.sunC=s;E.night=n;E.q.grass=q;E.shC=C;E.vis=v;if(MT.see===2)E.shadowDirty=sd};
  const np=netPose;netPose=function(b,dt){if(b.rx!==undefined){b.x=b.rx;b.z=b.rz}np(b,dt);b.rx=undefined;if(b.y<PF-.6||b.y>PF+1.2||!b.net)return;MT.carry(b)}};
// what can the eye at p see: 0 only the city, 1 both, 2 only the metro
MT.eye=p=>{if(!MT.on||p[2]>ZM)return 0; /* the steps to the river go down as deep as a station: that is still the city */if(p[1]<-3.2)return 2;if(p[1]<-.02)return 1;for(const S of MT.st){const a=p[0]-S.x,b=p[2]-S.z;if(a*a+b*b<900&&p[1]<14)return 1}return 0};

// ---- bullets: boxes as before, the road only stops them where there is a road, plus the floor, the roof and the train down there
{const rw=rayWorld;rayWorld=function(o,d,max){if(!MT.on||o[2]>ZM)return rw(o,d,max);let h;if(o[1]>=0){h=rw(o,d,max);if(d[1]>=0||!h&&max<2)return h;const t=-o[1]/d[1];if(t>max||h&&h.t<t-.01||!MT.hole(o[0]+d[0]*t,o[2]+d[2]*t))return h}
  h=MT.boxRay(o,d,max);let t=h?h.t:max;const flat=(y,n)=>{const q=(y-o[1])/d[1];if(q>.02&&q<t){t=q;h={t:q,n:[0,n,0],mat:'stone',b:null}}};if(d[1]<-1e-6)flat(TB,1);else if(d[1]>1e-6&&o[1]<0)for(const y of[-3.4,HC,-1.75]){const q=(y-o[1])/d[1];if(q>.02&&q<t&&Math.abs(roofOver(o[0]+d[0]*q,o[2]+d[2]*q)-y)<.02){flat(y,-1);break}}
  const c=MT.trainRay(o,d,t);return c||h}}
MT.boxRay=(o,d,max)=>{let t=max,h=null;const st=++stampN;walkCells(o,d,max,(l,e)=>{for(const b of l){if(b.st===st||b.off)continue;b.st=st;const q=hitBox(b,o,d,t);if(!q)continue;t=q;const ax=hitBox.ax,s=hitBox.sg,w=ax===1?null:ax===0?worldv(b,s,0):worldv(b,0,s);h={t:q,n:w?[w[0],0,w[1]]:[0,s,0],mat:b.mat,b}}return t<=e});return h};
// the solid parts of a car in its own frame: [x0,x1,y0,y1,z0,z1]. Windows and open doors let everything through
const CARB=(()=>{const o=[[-1.4,1.4,-.7,0,-CARL,CARL],[-1.4,1.4,2.22,2.6,-CARL,CARL]];for(const s of[1,-1]){const x=s>0?[1.28,1.42]:[-1.42,-1.28];for(const[a,b]of[[-CARL,-3.64],[-2.36,-.64],[.64,2.36],[3.64,CARL]])o.push([...x,0,.9,a,b],[...x,1.88,2.24,a,b]);for(const z of DOORS)o.push([...x,2.02,2.24,z-.64,z+.64])}return o})(),CARD=DOORS.flatMap(z=>[1,-1].map(s=>[s>0?1.28:-1.42,s>0?1.42:-1.28,0,.92,z-.62,z+.62,s])),CARC=[[-1.4,1.4,0,2.2,CARL-.9,CARL-.8],[-1.2,1.2,-.6,2.3,CARL+.3,CARL+.75]];
MT.trainRay=(o,d,max)=>{if(o[1]>2||!MT.cars)return null;let best=null,t=max;for(const c of MT.cars){const a=o[0]-c.x,b=o[2]-c.z,P=[a*c.c-b*c.s,o[1]-PF,a*c.s+b*c.c],D=[d[0]*c.c-d[2]*c.s,d[1],d[0]*c.s+d[2]*c.c],q=-(P[0]*D[0]+P[2]*D[2]);if(P[0]*P[0]+P[2]*P[2]-q*q>60||q<-7)continue;
    const T=B=>{let u=-1e9,v=1e9,ax=0,sg=1;for(let i=0;i<3;i++){const l=B[i*2],r=B[i*2+1];if(Math.abs(D[i])<1e-8){if(P[i]<l||P[i]>r)return;continue}let e=(l-P[i])/D[i],g=(r-P[i])/D[i],s=-1;if(e>g){const w=e;e=g;g=w;s=1}if(e>u){u=e;ax=i;sg=s}if(g<v)v=g}if(u>v||u<.02||u>=t)return;t=u;const n=[0,0,0];n[ax]=sg;best={t:u,n:[n[0]*c.c+n[2]*c.s,n[1],-n[0]*c.s+n[2]*c.c],mat:'metal',b:null}};
    for(const B of CARB)T(B);for(const B of CARD)if((B[6]>0?c.ol:c.or)<.5)T(B);if(c.cab)for(const B of CARC)T(B)}return best};

// ---- every frame: put the trains where the clock says
MT.move=()=>{const t=MT.now();if(MT.mt===t&&MT.cars)return;MT.mt=t;MT.cars=[];MT.tr=[];MT.T.forEach((q,k)=>{const T=MT.train(k,t);MT.tr.push(T);const e=envAt(T.u);for(const j of[-1,0,1]){const c=MT.car(T,j),i=q.c[j+1];c.T=T;c.k=k; /* the platform is between the tracks: on the way out that is the car's right side, and turned cars swap sides */const right=(T.d>0)!==(j<0);c.ol=right?0:T.o;c.or=right?T.o:0;i.x=c.x;i.y=PF;i.z=c.z;i.yaw=c.y;i.ph=c.ol;i.am=c.or;i.a=[envAt(T.u+j*10),0,0];MT.cars.push(c);if(q.g&&j){const g=q.g[j<0?0:1];g.x=c.x;g.y=PF;g.z=c.z;g.yaw=c.y}}})};
const toL=(c,x,z)=>{const a=x-c.x,b=z-c.z;return[a*c.c-b*c.s,a*c.s+b*c.c]},toW=(c,x,z)=>[c.x+x*c.c+z*c.s,c.z-x*c.s+z*c.c];
const SEATS=(()=>{const o=[];for(const[a,b]of[[-CARL,-3.64],[-2.36,-.64],[.64,2.36],[3.64,CARL]])for(const s of[1,-1])o.push([s*1.08,(a+b)/2,.23,(b-a)/2-.13]);return o})();
const pushL=(p,B,r)=>{for(const[x,z,hx,hz]of B){const lx=p[0]-x,lz=p[1]-z,px=hx+r-Math.abs(lx),pz=hz+r-Math.abs(lz);if(px<=0||pz<=0)continue;if(px<pz)p[0]+=px*(Math.sign(lx)||1);else p[1]+=pz*(Math.sign(lz)||1)}};
const GANG=[[1,0,.4,.12],[-1,0,.4,.12]];
// the player and the train: step in, stand in it while it moves, step out, or get hit by it
MT.after=dt=>{const now=MT.now();let R=MT.ride;
  if(R){const c0=R.c;let k=R.k,j=R.j,[x,z]=toL(c0,pl.x,pl.z);if(pl.y>PF+3||pl.y<PF-1.5||Math.abs(x)>2.6||Math.abs(z)>8||G.state==='menu'){MT.ride=R=null}else{const T=MT.tr[k],op=x>0?c0.ol:c0.or,q=[x,z];let out=false;
      const dz=DOORS.reduce((b,d)=>Math.abs(z-d)<Math.abs(z-b)?d:b,9);if(op>.55&&Math.abs(z-dz)<.62){if(Math.abs(x)>1.34)out=true;else if(Math.abs(x)>.95)q[1]=Math.min(dz+.36,Math.max(dz-.36,z))}else q[0]=Math.min(.98,Math.max(-.98,x));
      if(!out){pushL(q,SEATS,.27);const end=c0.cab?CARL-1.2:99;q[1]=Math.min(end,q[1]);for(const s of[1,-1])if(!(s>0&&c0.cab))pushL(q,GANG.map(g=>[g[0],s*CARL,g[2],g[3]]),.27);
        // through the gangway into the next car
        let c=c0;const far=c0.cab?-5:q[1]>0?5:-5;if(Math.abs(q[1])>5&&Math.sign(q[1])===Math.sign(far)){const nj=c0.cab?0:q[1]>0?1:-1,w=toW(c0,q[0],q[1]),n=MT.carOld(k,nj);if(n){j=nj;c=n;const l=toL(n,w[0],w[1]);q[0]=l[0];q[1]=l[1]}}
        const cn=MT.cars.find(e=>e.k===k&&e.j===j),w=toW(cn,q[0],q[1]);pl.x=w[0];pl.z=w[1];let dy=cn.y-c.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));pl.yaw+=dy;if(pl.y>PF+.3){pl.y=PF+.3;pl.vy=Math.min(pl.vy,0)}if(pl.y<PF){pl.y=PF;pl.vy=0;pl.ground=true}R.j=j;R.c=cn;if(cn.T.v)pl.shake=Math.max(pl.shake,.055*Math.min(1,Math.abs(cn.T.v)/9))}
      else{const w=toW(c0,x,z);pl.x=w[0];pl.z=w[1];MT.ride=R=null}}}
  if(!R&&pl.y<PF+1.6&&pl.y>TB-.5&&pl.y<-3)for(const c of MT.cars){let[x,z]=toL(c,pl.x,pl.z);const L=CARL+(c.cab&&z>0?.8:.1);if(Math.abs(x)>1.4+.32||Math.abs(z)>L+.3)continue;const v=Math.abs(c.T.v),op=x>0?c.ol:c.or,up=pl.y>PF-.35;
      if(op>.6&&up&&DOORS.some(d=>Math.abs(z-d)<.6)){if(Math.abs(x)<1.34){MT.ride={k:c.k,j:c.j,c};MT.board(c)}break}
      if(v>1.5&&!up){if(G.state==='play'&&!gone()&&!(MT.hitT>E.time)){MT.hitT=E.time+1;pl.shake=1;hurtP(999,c.x,c.z,'the metro')}const s=Math.sign(c.T.v)*(c.j<0?-1:1);pl.vx+=c.s*s*6;pl.vz+=c.c*s*6;x=Math.sign(x||1)*1.75}
      else if(Math.abs(z)>L-.1&&!up)z=Math.sign(z)*(L+.32);else x=Math.sign(x||1)*1.73;const w=toW(c,x,z);pl.x=w[0];pl.z=w[1];break}
  MT.old=MT.cars;
  // the moving stair
  if(pl.y<-.02&&pl.y>PF-.02&&pl.ground&&!gone()){const w=MT.where(pl.x,pl.z);if(w&&w.X>.6&&w.X<1.56&&w.Z>S0+.1&&w.Z<S1+.3){const g=.62*dt;pl.x-=w.S.s*g;pl.z-=w.S.c*g}}
  MT.talk(dt)};
MT.carOld=(k,j)=>(MT.old||MT.cars).find(c=>c.k===k&&c.j===j)||MT.cars.find(c=>c.k===k&&c.j===j);
// a friend on the train arrives here a moment late: move them on with the car they stand in, so they never trail behind it
MT.carry=b=>{const p=b.net,lag=((p.dl||0)+(p.ping||0)*.5)/1000,t=MT.now();if(!MT.cars)MT.move();for(let k=0;k<MN;k++){const T=MT.train(k,t-lag);for(const j of[-1,0,1]){const c=MT.car(T,j);if(Math.abs(c.x-b.x)+Math.abs(c.z-b.z)>9)continue;const[x,z]=toL(c,b.x,b.z);if(Math.abs(x)<1.3&&Math.abs(z)<5.2){const n=MT.cars.find(e=>e.k===k&&e.j===j);if(!n)return;b.rx=b.x;b.rz=b.z;const w=toW(n,x,z);b.x=w[0];b.z=w[1];b.yaw+=n.y-c.y;poseH(b);return}}}};

// ---- what you hear and read
const SHORT=['Bada Chauraha','Nayaganj','Kanpur Central'];
MT.next=T=>{const L=MT.legs;for(let i=1;i<=L.length;i++){const l=L[(T.i+i)%L.length];if(l.S)return{S:l.S}}};
MT.board=c=>{const n=MT.next(c.T);RM.note(n.S===c.T.S?'Last stop. The train turns back from here':'Next stop: '+n.S.n);MT.said=null};
MT.eta=(S)=>{let b=1e9;for(let k=0;k<MN;k++){const T=MT.train(k,MT.mt);if(T.S===S)return 0;let w=0;const L=MT.legs;for(let i=0;i<=L.length;i++){const l=L[(T.i+i)%L.length];if(i&&l.S){if(l.S===S)b=Math.min(b,w);break}w+=i?l.T:l.T-T.e;}}return b};
MT.talk=dt=>{const under=pl.y<-3&&pl.z<ZM,w=under?MT.where(pl.x,pl.z):null,R=MT.ride;
  if(R){const T=MT.tr[R.k];if(T.S&&T.e>.3&&MT.said!==T.i){MT.said=T.i;if(T.S!==MT.from){say(T.S.n,'Doors open',1.7);MT.from=T.S}}if(!T.S)MT.said=null}
  else{MT.from=w?w.S:null;if(w&&w.Z>S1+1&&MT.hall!==w.S.i&&G.state==='play'){MT.hall=w.S.i;RM.note('Step in when the doors open. Every train stops at Kanpur Central, Nayaganj and Bada Chauraha.',5)}if(!under)MT.hall=-1;
    if(w&&w.Z>ZG&&G.state==='play'){const e=MT.eta(w.S);if(e>4&&MT.toldE!==w.S.i){MT.toldE=w.S.i;RM.note('Next train in '+Math.ceil(e)+' s')}}else if(!w||w.Z<S1)MT.toldE=-1}
  MT.noise(dt,under)};
MT.noise=(dt,under)=>{if(!A.c||!A.noise)return;const c=A.c;let N=MT.nd;if(!N){N=MT.nd={};const s=c.createBufferSource();s.buffer=A.noise;s.loop=true;s.playbackRate.value=.5;const f=N.f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=160;N.g=c.createGain();N.g.gain.value=0;s.connect(f);f.connect(N.g);N.g.connect(A.m);s.start();const h=c.createBiquadFilter();h.type='bandpass';h.frequency.value=1500;h.Q.value=.6;N.h=c.createGain();N.h.gain.value=0;s.connect(h);h.connect(N.h);N.h.connect(A.m);const o=N.o=c.createOscillator();o.type='triangle';N.w=c.createGain();N.w.gain.value=0;o.connect(N.w);N.w.connect(A.m);o.start()}
  let v=0,g=0;if(under){for(const T of MT.tr){const p=MT.pos(T.u,T.d),d=Math.max(0,Math.hypot(p[0]-pl.x,p[1]-pl.z)-14),k=MT.ride&&MT.tr[MT.ride.k]===T?.55:1/(1+d*d*.004);const s=Math.abs(T.v);if(k*s>g*Math.max(v,.01)){g=k;v=s}}}const n=v/VM,t=c.currentTime;N.g.gain.setTargetAtTime(under?.05+g*n*.95:0,t,.12);N.f.frequency.setTargetAtTime(130+n*330,t,.12);N.h.gain.setTargetAtTime(g*n*n*.10,t,.12);N.w.gain.setTargetAtTime(g*Math.min(1,n*6)*.016,t,.08);N.o.frequency.setTargetAtTime(95+v*46,t,.05);
  if(!under)return;for(let k=0;k<MN;k++){const T=MT.tr[k],p=MT.pos(T.u,T.d),d=Math.hypot(p[0]-pl.x,p[1]-pl.z),q=MT.T[k];if(T.S&&d<34){const[pn]=pan(p[0],p[1]),a=.5/(1+Math.max(0,d-12)*.12);if(T.e>.35&&q.ch!==T.i){q.ch=T.i;tone({f0:784,d:.55,g:.16*a,pan:pn,rev:1});tone({f0:523,d:.9,g:.16*a,at:.32,pan:pn,rev:1});nz({type:'bandpass',f0:2600,f1:900,d:.55,g:.12*a,a:.08,pan:pn})}if(T.e>MD-2.1&&q.cl!==T.i){q.cl=T.i;for(let i=0;i<4;i++)tone({type:'square',f0:1180,d:.09,g:.035*a,at:i*.17,pan:pn});nz({type:'bandpass',f0:900,f1:2400,d:.5,g:.12*a,a:.1,at:.55,pan:pn})}}else if(!T.S){q.ch=q.cl=-1}}
  if(MT.ride&&n>.25){MT.jt=(MT.jt||0)-dt*v;if(MT.jt<0){MT.jt=13;nz({type:'bandpass',f0:1700,q:2,d:.045,g:.07});nz({type:'bandpass',f0:1300,q:2,d:.045,g:.06,at:.1})}}};
MT.quiet=()=>{const N=MT.nd;if(N&&A.c)for(const k of['g','h','w'])N[k].gain.setTargetAtTime(0,A.c.currentTime,.05)};
// strip lights for people and for the rifle: the nearest ones of the hall, the lamp in the car, or the lamps that go by in the tunnel
MT.lights=(L,C)=>{const p=camF.pos,n=E.lite?2:5,o=[];if(MT.ride){const c=MT.ride.c;for(const z of[-3,0,3]){const w=toW(c,0,z);o.push([w[0],PF+2.1,w[1],5,1.7,1.65,1.55])}}
  const w=MT.where(p[0],p[2]);if(w&&w.Z>-1){const S=w.S;for(let k=-1;k<=1;k++){const z=Math.max(1,w.Z+k*3.2),y=z<S0?4.2:z<S1?stairY(z)+3:z<ZG?HC-.1:-2.1;for(const x of[-1.5,1.5]){const q=S.w(x,z);o.push([q[0],y,q[1],11,6.2,6.1,5.8])}}}
  else if(!MT.ride)for(const l of SPOT.mtube.list){const d=Math.abs(l.x-p[0])+Math.abs(l.z-p[2]);if(d<16&&Math.abs(((l.ph%9)+9)%9-4.5)<1.6)o.push([l.x-Math.cos(l.yaw)*1.8,PF+1.9,l.z+Math.sin(l.yaw)*1.8,9,5,4,2.8])}
  for(const c of o)c.d=Math.hypot(c[0]-p[0],c[1]-p[1],c[2]-p[2]);o.sort((a,b)=>a.d-b.d);for(let i=0;i<n&&i<o.length;i++){const c=o[i];L.set([c[0],c[1],c[2],c[3]],8+i*4);C.set([c[4],c[5],c[6]],6+i*3)}};
// ---- draw: called from E.xw
MT.draw=(fr,c)=>{const p=c.pos,u=use('kq');MT.move();lightUniforms(u);if(u.uNt)gl.uniform1f(u.uNt,MT.nt=(MT.see===2?0:E.night));bindTex(14,gl.TEXTURE_2D,K.mt);gl.disable(gl.CULL_FACE);let h=[0,-50,0,0],bd=95;for(const e of MT.cars)if(e.cab&&Math.abs(e.T.v)>.5){const w=toW(e,0,CARL+1.1),d=Math.hypot(w[0]-p[0],w[1]-p[2]);if(d<bd&&Math.sign(e.T.v)===(e.j<0?-1:1)){bd=d;h=[w[0],PF+.6,w[1],1]}}if(u.uHL)gl.uniform4fv(u.uHL,h);
  const near=MT.see===2?100:26,R={mtube:75,mwide:90,mport:100,mcar:95,mcab:95,mgar:40,mend:140};meshesOf(u,(i,t)=>Math.hypot(i.x-p[0],i.z-p[2])<(R[t.name]?MT.see===2?R[t.name]:0:near+30)&&inFrustum(fr,[i.x,(R[t.name]?PF:-3)+1,i.z],t.r*1.02),2);bindTex(14,gl.TEXTURE_2D,K.gt)};
// the painted wall and the boards
MT.paint=()=>{const z=E.lite?.5:1,c=document.createElement('canvas');c.width=c.height=1024*z;const x=c.getContext('2d'),R=rng(31),N='Khand,Mukta,"Noto Sans Devanagari","Kohinoor Devanagari","Nirmala UI",sans-serif';x.setTransform(z,0,0,z,0,0);
  // evening on the Ganga: sun, temples, boats, kites, and a shelf of painted pots under a block-print border
  const g=x.createLinearGradient(0,0,0,230);g.addColorStop(0,'#23205a');g.addColorStop(.45,'#c8416a');g.addColorStop(.8,'#ff9a3c');g.addColorStop(1,'#ffd777');x.fillStyle=g;x.fillRect(0,0,1024,352);x.fillStyle='#fff0b8';x.beginPath();x.arc(512,196,62,0,7);x.fill();
  for(let i=0;i<9;i++){const a=30+i*118+R()*30,h=52+R()*58,w=34+R()*22;x.fillStyle=['#5a1d4a','#7a2348','#481a52'][i%3];x.beginPath();x.moveTo(a-w,214);x.lineTo(a-w,214-h*.45);x.quadraticCurveTo(a-w*.2,214-h*.7,a,214-h*1.35);x.quadraticCurveTo(a+w*.2,214-h*.7,a+w,214-h*.45);x.lineTo(a+w,214);x.fill();x.fillStyle='#ffd777';x.fillRect(a-1.5,214-h*1.35-16,3,16);x.beginPath();x.moveTo(a+1,214-h*1.35-16);x.lineTo(a+18,214-h*1.35-11);x.lineTo(a+1,214-h*1.35-6);x.fill();for(let k=-1;k<2;k++)x.fillRect(a+k*w*.5-3,196,6,12)}
  const w=x.createLinearGradient(0,212,0,262);w.addColorStop(0,'#ffb45c');w.addColorStop(1,'#1d6f86');x.fillStyle=w;x.fillRect(0,212,1024,60);x.strokeStyle='#ffe3a1';x.lineWidth=2;for(let i=0;i<40;i++){const a=R()*1024,b=220+R()*44;x.beginPath();x.moveTo(a,b);x.lineTo(a+16+R()*30,b);x.stroke()}
  for(let i=0;i<5;i++){const a=90+i*205+R()*40,b=240+R()*14;x.fillStyle='#3a1430';x.beginPath();x.moveTo(a-46,b);x.quadraticCurveTo(a,b+26,a+46,b);x.lineTo(a+58,b-10);x.quadraticCurveTo(a,b+12,a-58,b-10);x.fill();x.fillStyle=['#f2efe2','#ffcf3f','#ef5a3c'][i%3];x.beginPath();x.moveTo(a-4,b-4);x.lineTo(a-4,b-62);x.lineTo(a+36,b-8);x.fill()}
  for(let i=0;i<11;i++){const a=40+R()*950,b=22+R()*86,s=11+R()*9,q=R()*1-.5;x.save();x.translate(a,b);x.rotate(q);x.fillStyle=['#ffe14d','#36c7b4','#ff5e8a','#ffffff','#6fd34c'][i%5];x.beginPath();x.moveTo(0,-s*1.2);x.lineTo(s,0);x.lineTo(0,s*1.2);x.lineTo(-s,0);x.fill();x.strokeStyle='#fff8';x.lineWidth=1;x.beginPath();x.moveTo(0,s*1.2);x.quadraticCurveTo(10,s*3,-6,s*5);x.stroke();x.restore()}
  x.fillStyle='#e9dcc0';x.fillRect(0,266,1024,86);const PC=['#d8402f','#1f7fb5','#f0a91c','#2f9a58','#b1377f','#e8702a','#304a9e'];for(let i=0;i<15;i++){const a=36+i*68,h=46+R()*20,q=19+R()*8,b=330;x.fillStyle=PC[i%7];x.beginPath();x.ellipse(a,b-h*.42,q,h*.42,0,0,7);x.fill();x.fillRect(a-q*.42,b-h*1.02,q*.84,h*.3);x.beginPath();x.ellipse(a,b-h*1.02,q*.62,4.5,0,0,7);x.fill();x.strokeStyle=PC[(i+3)%7];x.lineWidth=3.4;x.beginPath();for(let k=0;k<=8;k++){const u=a-q*.92+q*1.84*k/8,v=b-h*.42+(k%2?6:-6);k?x.lineTo(u,v):x.moveTo(u,v)}x.stroke();x.fillStyle='#fff6d8';for(let k=0;k<5;k++){x.beginPath();x.arc(a-q*.62+q*1.24*k/4,b-h*.64,2.4,0,7);x.arc(a-q*.62+q*1.24*k/4,b-h*.2,2.4,0,7);x.fill()}}
  for(const y of[258,334]){x.fillStyle='#8c1f1f';x.fillRect(0,y,1024,18);for(let i=0;i<64;i++){x.fillStyle=i%2?'#ffd15c':'#2fa7a0';x.beginPath();x.moveTo(i*16+8,y+2);x.lineTo(i*16+15,y+9);x.lineTo(i*16+8,y+16);x.lineTo(i*16+1,y+9);x.fill()}}
  const B=[['','THE SQUARE','#101114','#ffffff'],['','FASHION','#1c2440','#ffffff'],['','CINEMA','#14120c','#ffc83a'],['','FOOD COURT','#7b1722','#ffffff'],['','FUN ZONE','#173d52','#9df0e2'],['बड़ा चौराहा मेट्रो स्टेशन','BADA CHAURAHA METRO STATION','#9da0a3','#a30d1c'],['नयागंज मेट्रो स्टेशन','NAYAGANJ METRO STATION','#9da0a3','#a30d1c'],['कानपुर सेंट्रल मेट्रो स्टेशन','KANPUR CENTRAL METRO STATION','#9da0a3','#a30d1c'],['प्रवेश द्वार','Entry Gates','#111214','#ffffff'],['निकास','Exit','#0d5a34','#ffffff'],['बड़ा चौराहा','BADA CHAURAHA','#141416','#ffffff'],['नयागंज','NAYAGANJ','#141416','#ffffff'],['कानपुर सेंट्रल','KANPUR CENTRAL','#141416','#ffffff'],['','BOOKS & TOYS','#d9a21b','#2a1405']];
  x.textAlign='center';x.textBaseline='alphabetic';B.forEach(([h,e,bg,fg],i)=>{const X=i%2*512,Y=352+(i>>1)*96,fit=(t,s,w,q)=>{x.font=`${w} ${s}px ${q}`;while(x.measureText(t).width>474&&s>12)x.font=`${w} ${--s}px ${q}`};x.fillStyle=bg;x.fillRect(X,Y,512,96);x.fillStyle=fg;if(h){fit(h,54,700,N);x.fillText(h,X+256,Y+50);fit(e,33,700,'Mukta,"Noto Sans",system-ui,sans-serif');x.fillText(e,X+256,Y+84)}else{fit(e,66,700,'Teko,Khand,Mukta,sans-serif');x.fillText(e,X+256,Y+69)}});
  const t=K.tex(c);if(K.mt)gl.deleteTexture(K.mt);K.mt=t};
// on the map: a ring with an M at every station; the line and the trains once you are below
MT.map=(x,X,Z,w,h,big)=>{if(!MT.on)return;const un=pl.y<-3&&pl.z<ZM;if(big||un){x.save();x.lineWidth=big?3:4;x.strokeStyle=un?'#ff7a2a':'#ff7a2a99';x.setLineDash(un?[]:[6,5]);x.beginPath();for(let u=MT.st[0].mid;u<=MT.st[2].mid;u+=4){const a=MT.at(u);u===MT.st[0].mid?x.moveTo(X(a.x),Z(a.z)):x.lineTo(X(a.x),Z(a.z))}x.stroke();x.restore();if(un&&MT.tr)for(const T of MT.tr){const a=MT.at(T.u);x.fillStyle='#fff';x.strokeStyle='#c2410c';x.lineWidth=2;x.beginPath();x.arc(X(a.x),Z(a.z),big?5:6,0,7);x.fill();x.stroke()}}
  for(const S of MT.st){const[a,b]=S.w(S.m*2.8,2.1),px=X(a),pz=Z(b),r=big?9:8;if(!big&&(px<-r||pz<-r||px>w+r||pz>h+r))continue;x.fillStyle='#17181b';x.strokeStyle='#ff7a2a';x.lineWidth=3;x.beginPath();x.arc(px,pz,r,0,7);x.fill();x.stroke();x.fillStyle='#fff';x.font=`700 ${r*1.35}px Mukta,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText('M',px,pz+1);x.textBaseline='alphabetic';x.textAlign='start'}};
K.api={Mesh,kind,spot,hyp,meshesOf,SPOT};
return K})();
