// ---------------------------------------------------------------- engine: maths, shaders, textures, meshes, frame
'use strict';
const M4={
  mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
  persp(f,a,n,r){const t=1/Math.tan(f/2),o=new Float32Array(16);o[0]=t/a;o[5]=t;o[10]=(r+n)/(n-r);o[11]=-1;o[14]=2*r*n/(n-r);return o},
  ortho(w,h,n,f){const o=new Float32Array(16);o[0]=1/w;o[5]=1/h;o[10]=-2/(f-n);o[14]=-(f+n)/(f-n);o[15]=1;return o},
  id(){const o=new Float32Array(16);o[0]=o[5]=o[10]=o[15]=1;return o},
  tr(x,y,z){const o=M4.id();o[12]=x;o[13]=y;o[14]=z;return o},
  rx(a){const o=M4.id(),c=Math.cos(a),s=Math.sin(a);o[5]=c;o[6]=s;o[9]=-s;o[10]=c;return o},
  ry(a){const o=M4.id(),c=Math.cos(a),s=Math.sin(a);o[0]=c;o[2]=-s;o[8]=s;o[10]=c;return o},
  rz(a){const o=M4.id(),c=Math.cos(a),s=Math.sin(a);o[0]=c;o[1]=s;o[4]=-s;o[5]=c;return o},
  sc(x,y,z){const o=M4.id();o[0]=x;o[5]=y;o[10]=z;return o},
  chain(...m){return m.reduce(M4.mul)},
  pt(m,p){return[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]]},
  dir(m,p){return[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]]},
  rigidInv(m){const o=new Float32Array(16);for(let r=0;r<3;r++)for(let c=0;c<3;c++)o[c*4+r]=m[r*4+c];for(let r=0;r<3;r++)o[12+r]=-(o[r]*m[12]+o[4+r]*m[13]+o[8+r]*m[14]);o[15]=1;return o},
  inv(a){const o=new Float32Array(16),b=[];const[A,B,C,D,E,F,G,H,I,J,K,L,M,N,O,P]=a;
    b[0]=A*F-B*E;b[1]=A*G-C*E;b[2]=A*H-D*E;b[3]=B*G-C*F;b[4]=B*H-D*F;b[5]=C*H-D*G;b[6]=I*N-J*M;b[7]=I*O-K*M;b[8]=I*P-L*M;b[9]=J*O-K*N;b[10]=J*P-L*N;b[11]=K*P-L*O;
    const d=1/(b[0]*b[11]-b[1]*b[10]+b[2]*b[9]+b[3]*b[8]-b[4]*b[7]+b[5]*b[6]);
    o[0]=(F*b[11]-G*b[10]+H*b[9])*d;o[1]=(C*b[10]-B*b[11]-D*b[9])*d;o[2]=(N*b[5]-O*b[4]+P*b[3])*d;o[3]=(K*b[4]-J*b[5]-L*b[3])*d;
    o[4]=(G*b[8]-E*b[11]-H*b[7])*d;o[5]=(A*b[11]-C*b[8]+D*b[7])*d;o[6]=(O*b[2]-M*b[5]-P*b[1])*d;o[7]=(I*b[5]-K*b[2]+L*b[1])*d;
    o[8]=(E*b[10]-F*b[8]+H*b[6])*d;o[9]=(B*b[8]-A*b[10]-D*b[6])*d;o[10]=(M*b[4]-N*b[2]+P*b[0])*d;o[11]=(J*b[2]-I*b[4]-L*b[0])*d;
    o[12]=(F*b[7]-E*b[9]-G*b[6])*d;o[13]=(A*b[9]-B*b[7]+C*b[6])*d;o[14]=(N*b[1]-M*b[3]-O*b[0])*d;o[15]=(I*b[3]-J*b[1]+K*b[0])*d;return o}
};
const clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const norm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
const damp=(a,b,k,dt)=>b+(a-b)*Math.exp(-k*dt);

const canvas=document.getElementById('c');
const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!window.KEEP});
const E={}; // engine state
const NORIM=new Float32Array(4);

// ---- GLSL ------------------------------------------------------------------
// Lite: iPhones and small phones get simpler shaders, smaller textures and a gentler start (chosen once, at boot)
// Real: strong devices get the Realistic shaders (real.js). It is a second set of programs, so the two can be swapped in the settings
E.lite=false;E.real=false;E.nl=8;
const HEAD0='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DArray;precision highp sampler2DShadow;\n';
const HEAD=()=>HEAD0+(E.lite?'#define LITE\n':'')+(E.real?'#define REAL\n':'')+`#define NL ${E.nl}\n`;
const SKY=`
uniform vec3 uSun;uniform vec3 uSunC;uniform vec3 uCam;uniform float uT;uniform float uNt;
vec3 skyCol(vec3 d){float h=max(d.y,0.),s=max(dot(d,uSun),0.);
 vec3 c=mix(vec3(.95,.66,.42),vec3(.60,.60,.58),smoothstep(0.,.22,h));c=mix(c,vec3(.20,.33,.52),smoothstep(.1,.75,h));
 c*=.72;c+=vec3(1.,.55,.22)*(pow(s,6.)*.38+pow(s,40.)*.7);if(d.y<0.)c=mix(c,vec3(.20,.15,.10),smoothstep(0.,-.25,d.y));
 if(uNt>0.){vec3 n=mix(vec3(.050,.046,.058),vec3(.008,.013,.034),smoothstep(0.,.4,h))+vec3(.24,.11,.04)*exp(-h*16.)*.6+vec3(.55,.65,.85)*(pow(s,40.)*.06+pow(s,4.)*.012);if(d.y<0.)n=mix(n,vec3(.010,.010,.014),smoothstep(0.,-.25,d.y));c=mix(c,n,uNt);}return c;}
vec3 fogIt(vec3 c,vec3 P){vec3 v=P-uCam;float d=length(v);v/=d;float f=1.-exp(-d*.0019-max(d-120.,0.)*.0006);
 return mix(c,skyCol(normalize(vec3(v.x,.03+max(v.y,0.)*.6,v.z))),clamp(f,0.,.97));}
`;
const LIT=SKY+`
uniform sampler2DShadow uShS,uShD;uniform mat4 uMS,uMD;uniform vec4 uLP[NL];uniform vec3 uLC[NL];uniform float uHi;
#ifdef REAL
`+RLIB+`
#else
float mask(vec3 c,vec3 e){return 1.;}
float shadow(vec3 P,vec3 N){vec3 q=P+N*.05;vec4 a=uMS*vec4(q,1.);a.xyz=a.xyz*.5+.5;float s=0.;
#ifdef LITE
 if(all(greaterThan(a.xyz,vec3(0.)))&&all(lessThan(a.xyz,vec3(1.)))){s=texture(uShS,vec3(a.xy,a.z-.0012));vec2 ef=abs(a.xy-.5)*2.;s=mix(s,1.,smoothstep(.88,1.,max(ef.x,ef.y)));}else s=1.;
 vec4 b=uMD*vec4(q,1.);b.xyz=b.xyz*.5+.5;if(all(greaterThan(b.xyz,vec3(0.)))&&all(lessThan(b.xyz,vec3(1.))))s*=texture(uShD,vec3(b.xy,b.z-.002));
#else
 vec2 t=1.1/vec2(textureSize(uShS,0));
 if(all(greaterThan(a.xyz,vec3(0.)))&&all(lessThan(a.xyz,vec3(1.)))){a.z-=.0006;
  if(uHi>.5){for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(uShS,vec3(a.xy+vec2(i,j)*t,a.z));s/=9.;}
  else s=.25*(texture(uShS,vec3(a.xy+t*vec2(.5,.8),a.z))+texture(uShS,vec3(a.xy+t*vec2(-.8,.5),a.z))+texture(uShS,vec3(a.xy+t*vec2(.8,-.5),a.z))+texture(uShS,vec3(a.xy+t*vec2(-.5,-.8),a.z)));
 vec2 ef=abs(a.xy-.5)*2.;s=mix(s,1.,smoothstep(.88,1.,max(ef.x,ef.y)));}else s=1.;
 vec4 b=uMD*vec4(q,1.);b.xyz=b.xyz*.5+.5;if(all(greaterThan(b.xyz,vec3(0.)))&&all(lessThan(b.xyz,vec3(1.)))){vec2 u=.9/vec2(textureSize(uShD,0));b.z-=.0015;
  s*=.25*(texture(uShD,vec3(b.xy+u,b.z))+texture(uShD,vec3(b.xy-u,b.z))+texture(uShD,vec3(b.xy+vec2(u.x,-u.y),b.z))+texture(uShD,vec3(b.xy+vec2(-u.x,u.y),b.z)));}
#endif
 return s;}
vec3 shade(vec3 al,float ro,float me,vec3 N,vec3 P,float ao,float wrap){vec3 V=normalize(uCam-P),H=normalize(V+uSun);float nl=dot(N,uSun),nv=max(dot(N,V),.03);
 float sh=nl>-wrap?shadow(P,N):0.;vec3 F0=mix(vec3(.04),al,me),df=al*(1.-me);
 float d=clamp((nl+wrap)/(1.+wrap),0.,1.),a=ro*ro,nh=max(dot(N,H),0.),vh=max(dot(V,H),0.);
 float D=a*a/(3.1416*pow(nh*nh*(a*a-1.)+1.,2.)),k=(ro+1.);k=k*k/8.;float nll=max(nl,0.),G=.25/((nll*(1.-k)+k)*(nv*(1.-k)+k));
 vec3 F=F0+(1.-F0)*pow(max(1.-vh,0.),5.);vec3 c=uSunC*sh*(df*d/3.1416*2.6+F*min(D*G*nll,14.));
 vec3 am=mix(vec3(.30,.21,.14),vec3(.42,.46,.54),N.y*.5+.5);am+=vec3(.34,.20,.09)*max(dot(N,normalize(vec3(uSun.x,.1,uSun.z))),0.)*.8;
 c+=df*am*ao*.92*mix(vec3(1.),vec3(.16,.19,.27),uNt);

#ifdef LITE
 c+=df*ao*vec3(.05,.06,.09)*uNt+(me>.3?al*skyCol(normalize(reflect(-V,N)))*ao*.7:vec3(0.));
#else
 vec3 R=reflect(-V,N);vec3 fr=F0+(max(vec3(1.-ro),F0)-F0)*pow(max(1.-nv,0.),5.);c+=skyCol(normalize(mix(R,N,a*.8)))*fr*ao*(1.-ro*.55)*smoothstep(-.35,.25,R.y+.1);
#endif
 for(int i=0;i<NL;i++){if(uLC[i].r+uLC[i].g<=0.)continue;vec3 L=uLP[i].xyz-P;float r=length(L);L/=r;float at=pow(clamp(1.-pow(r/uLP[i].w,4.),0.,1.),2.)/(r*r+.35);
  c+=uLC[i]*at*(df*max(dot(N,L),0.)*.8+F0*pow(max(dot(N,normalize(L+V)),0.),mix(80.,6.,ro))*.8);}
 return c;}
#endif
vec3 bump(vec3 N,vec3 P,vec2 uv,vec2 n){vec3 dx=dFdx(P),dy=dFdy(P);vec2 ux=dFdx(uv),uy=dFdy(uv);vec3 a=cross(dy,N),b=cross(N,dx);vec3 T=a*ux.x+b*uy.x,B=a*ux.y+b*uy.y;
 float m=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));return normalize(T*m*n.x+B*m*n.y+N);}
`;
const S={};
S.world=[`layout(location=0)in vec3 aP;layout(location=1)in float aM;layout(location=2)in vec3 aN;layout(location=3)in vec2 aU;
uniform mat4 uVP,uM;uniform highp sampler2D uMat;uniform float uSign;out vec3 vP,vN;out vec2 vU;flat out vec4 vA;flat out vec4 vB;
void main(){vec4 p=uM*vec4(aP/600.,1.);vP=p.xyz;vN=mat3(uM)*aN;int m=int(aM+.5);vA=texelFetch(uMat,ivec2(m,0),0);vB=texelFetch(uMat,ivec2(m,1),0);vU=aU/1200.;
if(vA.w>19.)vU=vec2(vU.x,(uSign+1.-clamp(vU.y,0.,1.))/16.);gl_Position=uVP*p;}`,
LIT+`in vec3 vP,vN;in vec2 vU;flat in vec4 vA;flat in vec4 vB;uniform sampler2DArray uTA,uTB;uniform sampler2D uSg;uniform vec3 uVar;out vec4 o;
void main(){vec3 N=normalize(vN);if(!gl_FrontFacing&&vB.w>=0.)N=-N;vec3 al;float ro=vB.x,me=max(vB.y,0.),ao=1.;
if(vA.w>19.){al=texture(uSg,vU).rgb;al*=al;ro=.55;al*=.55+.6*texture(uTB,vec3(vP.xy*.35+vP.z*.35,13.)).b;}
else{vec4 a=texture(uTA,vec3(vU*vB.z,vA.w)),b=texture(uTB,vec3(vU*vB.z,vA.w));vec3 mc=texture(uTB,vec3(vP.xz*.045+vP.y*.031,13.)).rgb;a.rgb*=a.rgb;
 al=mix(a.rgb,vA.rgb*uVar*(a.r*.5+a.g*.35+a.b*.15)*4.,a.a);al*=.68+.62*mc.r;ro=clamp(ro*(.55+.9*b.b),.08,1.);ao=b.a;
 float gr=N.y;if(vB.w>0.){ // ground: damp patches near the river, dust elsewhere
  float w=smoothstep(.50,.62,mc.g+(vP.y<-9.5?.5:0.))*vB.w;al*=1.-.5*w;ro=mix(ro,.16,w*step(.3,gr));b.xy=mix(b.xy,vec2(.5),w*.75);
 }else{al*=mix(.62,1.,smoothstep(-.05,.9,vP.y+mc.b*.5))*(gr<.4?1.:.92);}
 vec2 n=(b.xy*2.-1.)*1.25;
#ifdef REAL
 vec3 g=vB.w<0.?vec3(0.):grain(vU*2.,11.)*uFx[0];al*=1.+g.z*.55;ro=mix(clamp(vB.x,.08,1.),clamp(ro+g.z*.25,.06,1.),uFx[2]);n=(n-g.xy*.55)*uFx[1];
 float wl=vP.y+12.05;if(wl<1.4){ // the river keeps the lowest steps wet, with a green line where the water stands
  float k=smoothstep(.75+mc.r*.9,.10,wl);al=mix(al,vec3(.045,.060,.022),smoothstep(.30,.02,abs(wl))*smoothstep(.35,.7,mc.g+g.z*.4)*.75);al*=1.-.52*k;ro=mix(ro,.13,k*.9);n*=1.-.45*k;}
 if(vB.w<0.){gTr=vec3(1.05,1.12,.34);gTh=1.05;}else if(vB.y<0.)gTh=.55;
#endif
 if(vB.w>=0.){
#ifndef LITE
 N=bump(N,vP,vU,n);
#endif
 }else al*=.55+.75*fract(sin(dot(floor(vU*3.),vec2(12.9,78.2)))*437.5);}
vec3 c=shade(al,ro,me,N,vP,ao,vB.w<0.?.45:0.);
#ifdef REAL
 {float h=vP.y+12.05;if(h>-.05&&h<3.4&&vP.z>-15.&&uFx[7]>.5&&uRq.y<.5){vec3 k=caustic(vP.xz*.85+vP.y*vec2(.55,.95),.85,uT);c+=al*uSunC*k*(.12+max(dot(N,vec3(uSun.x,-uSun.y,uSun.z)),0.))*.30*exp(-h*.95)*smoothstep(-15.,-9.,vP.z);}} /* sunlight thrown up from the waves */
#endif
 o=vec4(fogIt(c,vP),mask(c,vec3(0.)));}`];
S.depth=[`layout(location=0)in vec3 aP;uniform mat4 uVP,uM;void main(){gl_Position=uVP*uM*vec4(aP/600.,1.);}`,`void main(){}`];
const SKIN=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aB;layout(location=3)in vec4 aW;layout(location=4)in vec4 aC;layout(location=5)in vec2 aE;
uniform vec4 uB[51];uniform mat4 uVP;mat4x3 bm(int i){return transpose(mat3x4(uB[i*3],uB[i*3+1],uB[i*3+2]));}
mat4x3 sk(){ivec4 b=ivec4(aB+.5);vec4 w=aW/dot(aW,vec4(1.));return bm(b.x)*w.x+bm(b.y)*w.y+bm(b.z)*w.z+bm(b.w)*w.w;}\n`;
S.skin=[SKIN+`out vec3 vP,vN,vL,vLN;out vec4 vC;out vec2 vE;void main(){mat4x3 m=sk();vP=m*vec4(aP,1.);vN=mat3(m)*aN;vL=aP;vLN=aN;vC=aC;vE=aE;gl_Position=uVP*vec4(vP,1.);}`,
LIT+`in vec3 vP,vN,vL,vLN;in vec4 vC;in vec2 vE;uniform sampler2DArray uTA,uTB;uniform vec3 uPal[4];uniform vec4 uSeed;uniform vec4 uCut;uniform vec4 uRim;uniform float uLScale;out vec4 o;
void main(){if(uCut.z>0.&&length((gl_FragCoord.xy-uCut.xy)/uCut.w)<uCut.z)discard;vec3 N=normalize(vN),w=abs(normalize(vLN));w=pow(w,vec3(4.));w/=w.x+w.y+w.z;vec3 q=vL*uLScale;
 float m=max(max(vC.x,vC.y),max(vC.z,vC.w));int id=vC.x>=m?0:vC.y>=m?1:vC.z>=m?2:3;float ly=id==0?12.:9.;float s=id==0?1.6:1.1;

#ifdef LITE
 vec4 a=texture(uTA,vec3((w.x>w.z?q.zy:q.xy)*s,ly)),b=vec4(.5);vec3 n1=texture(uTB,vec3(q.xy*.42+uSeed.xy,13.)).rgb,n2=n1.gbr;
#else
 vec4 a=texture(uTA,vec3(q.zy*s,ly))*w.x+texture(uTA,vec3(q.xz*s,ly))*w.y+texture(uTA,vec3(q.xy*s,ly))*w.z;
 vec4 b=texture(uTB,vec3(q.zy*s,ly))*w.x+texture(uTB,vec3(q.xz*s,ly))*w.y+texture(uTB,vec3(q.xy*s,ly))*w.z;
 vec3 n1=texture(uTB,vec3(q.xy*.42+uSeed.xy,13.)).rgb,n2=texture(uTB,vec3(q.zy*1.7+q.x*.6+uSeed.yx,13.)).rgb;
#endif
 vec3 al=uPal[id]*(a.g*a.g*4.);float ro=id==0?.52:.85;
#ifdef REAL
 vec3 gr=grain((w.x>w.z?q.zy:q.xy)*(id==0?1.:1.),id==0?46.:30.)*uFx[0];al*=1.+gr.z*(id==0?.30:.42);ro=clamp(ro+(gr.z*.30-(id==0?.06:0.)+(b.b-.5)*.35)*uFx[2],.28,1.);
 gTr=id==0?vec3(1.,.27,.13):vec3(1.,.86,.72);gTh=id==0?.42:id==3?.10:.07;gRm=id==0?.62:id==3?1.:.80;
#endif
 if(id==0){al*=mix(vec3(1.),vec3(.62,.72,.62),smoothstep(.45,.7,n1.r)*min(1.,uSeed.w*3.));al=mix(al,vec3(.17,.05,.045),smoothstep(.66,.76,n2.g)*.6*uSeed.w);}
 float dirt=smoothstep(.42,.66,n1.g);al=mix(al,vec3(.10,.075,.05),dirt*.55*uSeed.w);
 float bl=smoothstep(.62,.72,n2.r+(id==1?.03:id==0?-.03:-.05))*uSeed.w;al=mix(al,vec3(.05,.010,.007),bl*.8);ro=mix(ro,.32,bl*.7);
 if(uSeed.w<.001)al=mix(al,vec3(.62,.60,.56),vE.y); /* healthy eyes are lit like the rest, only the infected glow */
 vec2 g=(b.xy*2.-1.)*(id==0?.5:.9);
#ifdef REAL
 g=(g*1.35-gr.xy*(id==0?.35:.55))*uFx[1];
#endif
 vec3 T=normalize(cross(N,vec3(.13,1.,.21))),B=cross(N,T);N=normalize(N+T*g.x+B*g.y);
 vec3 c=shade(al,ro,0.,N,vP,vE.x,id==0?.25:.08);if(id==0)c+=uSunC*al*vec3(1.,.25,.12)*.12*pow(max(dot(normalize(vP-uCam),uSun),0.),3.);
 if(uSeed.w>.001)c=mix(c,vec3(.62,.56,.40)*uSeed.z,vE.y*.9);if(uRim.a>0.){vec3 V=uCam-vP;float D=length(V);V/=D;float f=smoothstep(6.,38.,D),r=pow(1.-max(dot(N,V),0.),2.2);c=c*(1.+.35*f*min(uRim.a,1.))+uRim.rgb*uRim.a*(r*mix(.30,.85,f)+.10*f);c=mix(fogIt(c,vP),c,clamp(uRim.a*.65,0.,.85));o=vec4(c,1.);return;}o=vec4(fogIt(c,vP),mask(c,vec3(0.)));}`];
S.skinD=[SKIN+`void main(){gl_Position=uVP*vec4(sk()*vec4(aP,1.),1.);}`,`void main(){}`];
S.gun=[`layout(location=0)in vec3 aP;layout(location=2)in vec3 aN;layout(location=3)in vec2 aU;uniform mat4 uVP,uM;out vec3 vP,vN;out vec2 vU;
void main(){vec4 p=uM*vec4(aP/800.,1.);vP=p.xyz;vN=mat3(uM)*aN;vU=vec2(aU.x,1.-aU.y);gl_Position=uVP*p;}`,
LIT+`in vec3 vP,vN;in vec2 vU;uniform sampler2D uTex;uniform sampler2DArray uTB;uniform vec4 uCut;uniform vec3 uTint;out vec4 o;
void main(){if(uCut.z>0.&&length((gl_FragCoord.xy-uCut.xy)/uCut.w)<uCut.z)discard;
 vec3 t=texture(uTex,vU).rgb;float l=dot(t,vec3(.33));float dl=l*2.2;vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;
 vec3 dx=dFdx(vP),dy=dFdy(vP),r1=cross(dy,N),r2=cross(N,dx);float dt=dot(dx,r1);vec3 g=sign(dt)*(dFdx(dl)*r1+dFdy(dl)*r2)*.00045;N=normalize(abs(dt)*N-g);
 float sat=max(t.r,max(t.g,t.b))-min(t.r,min(t.g,t.b));vec3 al=t*t*1.35;float me=mix(.75,.05,smoothstep(.10,.2,sat));
 float sm=texture(uTB,vec3(vU*7.,13.)).g;float ro=clamp(mix(.66,.42,smoothstep(.2,.8,l))+(sm-.5)*.35,.34,.9);al=mix(al,al*1.7+.012,me)*uTint;

#ifdef REAL
 vec3 gq=grain(vU*.9,70.)*uFx[0];ro=clamp(ro+(gq.z*.35-.05)*uFx[2],.22,.95);gRm=.75;
#endif
 o=vec4(shade(al,ro,me,N,vP,.8,0.),1.);}`];
const QUAD=`void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;`;
S.sky=[`uniform mat4 uIVP;out vec3 vD;`+QUAD+`vec4 a=uIVP*vec4(p,1.,1.),b=uIVP*vec4(p,-1.,1.);vD=a.xyz/a.w-b.xyz/b.w;gl_Position=vec4(p,.99999,1.);}`,
SKY+`in vec3 vD;uniform sampler2DArray uTB;out vec4 o;void main(){vec3 d=normalize(vD),c=skyCol(d);if(d.y>.005){vec2 u=d.xz/(d.y+.12)*.09+uT*.0006;float n=texture(uTB,vec3(u,13.)).r*.62+texture(uTB,vec3(u*2.7+.3,13.)).g*.38;
 float k=smoothstep(.50,.72,n)*smoothstep(.01,.2,d.y);float s=pow(max(dot(d,uSun),0.),4.);c=mix(c,mix(vec3(.78,.56,.42),vec3(1.5,.95,.55),s)*.9*mix(1.,.05,uNt),k*.62*(1.-uNt*.4));}
 float s=dot(d,uSun);c+=mix(vec3(9.,6.2,3.4),vec3(1.5,1.6,1.8),uNt)*smoothstep(mix(.99965,.99955,uNt),mix(.9998,.99975,uNt),s);if(uNt>0.&&d.y>0.){uvec3 k=uvec3(ivec3(floor(d*460.))+1024);uint hh=(k.x*1664525u+k.y*1013904223u)^(k.z*2654435761u);hh^=hh>>16;hh*=2246822519u;hh^=hh>>13;hh*=3266489917u;hh^=hh>>16;float hs=float(hh&65535u)/65535.;c+=vec3(.85,.9,1.)*step(.9982,hs)*uNt*smoothstep(.03,.3,d.y)*(.6+.4*sin(uT*3.+hs*90.));}o=vec4(c,1.);}`];
S.water=[`uniform mat4 uVP;uniform vec3 uCam;out vec3 vP;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1);vP=vec3(p.x*1200.-600.,-12.05,-9.+p.y*900.);gl_Position=uVP*vec4(vP,1.);}`,
SKY+`#ifdef REAL
`+RN+realWater+`
#else
in vec3 vP;uniform sampler2DArray uTB;out vec4 o;vec2 w(vec2 p,float l){return texture(uTB,vec3(p,l)).rg-.5;}
void main(){vec3 v=vP-uCam;float d=length(v);v/=d;vec2 p=vP.xz;float f=1./(1.+d*.012);
 vec2 n=(texture(uTB,vec3(p*.05+uT*vec2(.006,.011),14.)).rg-.5)*1.5+(texture(uTB,vec3(p.yx*.13+uT*vec2(-.017,.012),14.)).rg-.5)+(texture(uTB,vec3(p*.37+uT*vec2(.03,-.02),14.)).rg-.5)*.6*f;
 vec3 N=normalize(vec3(n.x*.34,1.,n.y*.34));vec3 R=reflect(v,N);R.y=abs(R.y);float fr=.03+.97*pow(1.-max(dot(-v,N),0.),5.);
 vec3 c=mix(vec3(.075,.085,.055)*mix(1.,.15,uNt),skyCol(R)*.95,clamp(fr*1.25+.05,0.,1.));float s=max(dot(R,uSun),0.);c+=vec3(1.,.66,.34)*(pow(s,500.)*22.+pow(s,60.)*.8);
 float e=smoothstep(-3.5,-6.6,p.y+n.x*1.5);c=mix(c,vec3(.34,.30,.22),e*.5);o=vec4(fogIt(c,vP),1.);}
#endif`];
S.grass=[`layout(location=0)in vec4 aP;layout(location=1)in vec4 aC;layout(location=2)in vec4 aD;uniform mat4 uVP;uniform float uT;uniform vec3 uCam;out vec3 vP;out vec3 vC;out float vH;
void main(){int k=gl_VertexID/6,c=gl_VertexID%6;vec2 q=c==0?vec2(-1,0):c==1||c==3?vec2(1,0):c==2||c==5?vec2(-.55,.6):vec2(.55,.6);if(c==4)q=vec2(0.,1.);float a=aP.w+float(k)*1.9;vec2 d=vec2(cos(a),sin(a)),s=vec2(-d.y,d.x);
 float h=q.y*aC.w*(.7+.3*fract(float(k)*.37+aP.w)),b=h*h*(.35+.12*float(k));float w=sin(uT*1.7+aP.x*.35+aP.z*.22)*.10+sin(uT*3.1+aP.x*1.3)*.035;vec3 p=aP.xyz+vec3(d.x*(float(k)*.055+b)+s.x*q.x*.028+w*h,h,d.y*(float(k)*.055+b)+s.y*q.x*.028+w*h*.6);
 vP=p;vH=q.y;vC=aC.rgb;gl_Position=uVP*vec4(p,1.);}`,
LIT+`in vec3 vP;in vec3 vC;in float vH;out vec4 o;void main(){vec3 N=normalize(vec3(uSun.x*.35,1.,uSun.z*.35));vec3 v=normalize(vP-uCam);vec3 al=vC*mix(.35,1.15,vH);
#ifdef REAL
 vec4 sa=uMS*vec4(vP,1.),sb=uMD*vec4(vP,1.);sa.xyz=sa.xyz*.5+.5;sb.xyz=sb.xyz*.5+.5;float s=all(greaterThan(sa.xyz,vec3(0.)))&&all(lessThan(sa.xyz,vec3(1.)))?textureLod(uShS,vec3(sa.xy,sa.z-.0006),0.):1.;if(all(greaterThan(sb.xyz,vec3(0.)))&&all(lessThan(sb.xyz,vec3(1.))))s*=textureLod(uShD,vec3(sb.xy,sb.z-.0015),0.);
 float th=pow(max(dot(v,uSun),0.),3.)*uFx[5]*vH;al*=mix(vec3(1.),vec3(1.15,1.25,.55),th*.8);
#else
 float s=shadow(vP,vec3(0.,1.,0.)),th=0.;
#endif
 vec3 c=al*(uSunC*s*(.62+.9*pow(max(dot(v,uSun),0.),4.)+1.5*th)+vec3(.40,.40,.42)*mix(.35,1.,vH)*mix(1.,.18,uNt));for(int i=0;i<NL;i++){vec3 L=uLP[i].xyz-vP;float r=length(L);c+=uLC[i]*al*.6*pow(clamp(1.-r/max(uLP[i].w,.01),0.,1.),2.)/(r*r+.5);}o=vec4(fogIt(c,vP),1.);
#ifdef REAL
 o.a=.35+.5*s;
#endif
}`];
S.zone=[`uniform mat4 uVP;uniform vec4 uZ;out vec3 vP;out vec2 vU;void main(){int i=gl_VertexID/2,j=gl_VertexID%2;float a=float(i)/96.*6.28318;vP=vec3(uZ.x+cos(a)*uZ.z,uZ.w>.5?uZ.w-10.+float(j)*(uZ.z<.8?26.:13.):float(j)*75.-15.,uZ.y+sin(a)*uZ.z);vU=vec2(a*uZ.z,vP.y);gl_Position=uVP*vec4(vP,1.);}`,
`uniform vec3 uCam;uniform float uT,uNt;uniform vec4 uZ;uniform sampler2DArray uTB;in vec3 vP;in vec2 vU;out vec4 o;void main(){if(uZ.w>.5){float h=(vP.y-(uZ.w-10.))/(uZ.z<.8?26.:13.);float g=pow(max(0.,1.-h),1.8)*(uZ.z<.8?.5:.16)*smoothstep(1.5,5.,length(vP-uCam))*(.8+.2*sin(uT*3.+vP.y*2.));o=vec4(vec3(2.4,1.45,.35)*g,g*.25);return;}float n=texture(uTB,vec3(vU*.045+vec2(uT*.012,-uT*.03),13.)).r,m=texture(uTB,vec3(vU*.13+vec2(-uT*.02,-uT*.05),13.)).g;float d=length(vP-uCam);
 float a=smoothstep(.42,.75,n*.6+m*.4)*.55+.13;if(uZ.w<-.5)a*=smoothstep(7.,1.,vP.y)*smoothstep(26.,9.,d);a*=smoothstep(60.,5.,vP.y)*smoothstep(.5,7.,d)*mix(1.,.3,smoothstep(25.,120.,d));a*=mix(1.,.07+.93*smoothstep(55.,10.,d),uNt);vec3 c=mix(vec3(.75,.05,.12),vec3(1.7,.32,.16),smoothstep(.5,.8,m));o=vec4(c*a,a*.72);}`];
S.part=[`layout(location=0)in vec4 aP;layout(location=1)in vec4 aC;layout(location=2)in vec4 aD;uniform mat4 uVP;uniform vec3 uR,uU,uCam;out vec2 vQ;out vec4 vC;flat out vec2 vK;out vec3 vW;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vQ=q;vC=aC;vK=vec2(floor(aD.w),fract(aD.w)*6.2832);vec3 p=aP.xyz;float L=length(aD.xyz);
 if(L>.001){vec3 d=aD.xyz/L,s=normalize(cross(d,uCam-p));p+=d*q.y*L+s*q.x*aP.w;}
 else{float c=cos(vK.y),s=sin(vK.y);vec2 r=vec2(q.x*c-q.y*s,q.x*s+q.y*c)*aP.w;p+=uR*r.x+uU*r.y;}vW=p;gl_Position=uVP*vec4(p,1.);}`,
SKY+`in vec2 vQ;in vec4 vC;flat in vec2 vK;in vec3 vW;uniform sampler2DArray uTB;out vec4 o;void main(){float r=length(vQ);
 if(vK.x<.5){float n=texture(uTB,vec3(vQ*.13+vK.y,13.)).r;float a=smoothstep(1.,.15,r+(n-.5)*1.1)*vC.a;o=vec4(fogIt(vC.rgb*mix(1.,.32,uNt),vW)*a,a);}
 else if(vK.x>3.5){float a=exp(-r*r*5.)*smoothstep(1.,.55,r)*.55+exp(-r*r*70.)*1.6;o=vec4(vC.rgb*a*vC.a,0.);}
 else if(vK.x<1.5){float a=exp(-4.*vQ.x*vQ.x)*(1.-vQ.y*vQ.y);o=vec4(vC.rgb*a*vC.a,0.);}
 else if(vK.x<2.5){float an=atan(vQ.y,vQ.x),n=texture(uTB,vec3(vQ*.2+vK.y,13.)).g;float st=.45+.55*pow(abs(cos(an*2.5+vK.y)),3.);float a=pow(max(0.,1.-r/st),1.6)*(.5+n)+exp(-r*r*14.);a*=smoothstep(1.,.8,r);o=vec4(vC.rgb*a*vC.a,0.);}
 else{float n=texture(uTB,vec3(vQ*.35+vK.y,13.)).r;float a=smoothstep(.55,.4,r+(n-.5)*1.6)*vC.a*smoothstep(1.,.8,r);o=vec4(fogIt(vC.rgb*mix(1.,.32,uNt),vW)*a,a);}}`];
S.decal=[`layout(location=0)in vec4 aP;layout(location=1)in vec4 aC;layout(location=2)in vec4 aD;uniform mat4 uVP;out vec2 vQ;out vec4 vC;flat out vec2 vK;out vec3 vW;flat out vec3 vN;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vQ=q;vC=aC;vK=vec2(floor(aD.w),fract(aD.w)*6.2832);if(vK.x>1.5)q.x*=aC.r;vec3 n=normalize(aD.xyz),t=normalize(abs(n.y)<.9?cross(n,vec3(0,1,0)):cross(n,vec3(1,0,0))),b=cross(n,t);vN=n;
 float c=cos(vK.y),s=sin(vK.y);vW=aP.xyz+n*.012+(t*(q.x*c-q.y*s)+b*(q.x*s+q.y*c))*aP.w;gl_Position=uVP*vec4(vW,1.);}`,
LIT+`in vec2 vQ;in vec4 vC;flat in vec2 vK;in vec3 vW;flat in vec3 vN;uniform sampler2DArray uTB;out vec4 o;void main(){float r=length(vQ),n=texture(uTB,vec3(vQ*.22+vK.y,13.)).r,a;vec3 al;float ro=.9;
 if(vK.x>1.5){o=vec4(0.,0.,0.,smoothstep(1.,.35,abs(vQ.x))*smoothstep(1.,.25,abs(vQ.y))*vC.a);return;} /* a soft shadow under something that moves */
 if(vK.x<.5){float h=smoothstep(.26,.18,r+(n-.5)*.2);a=max(h,smoothstep(.95,.25,r+(n-.5)*1.3)*.62);al=mix(vC.rgb*1.15,vec3(.012),h);}
 else{a=smoothstep(.62,.5,r+(n-.5)*1.9)*smoothstep(1.,.85,r)*.93;al=vec3(.085,.006,.005);ro=.22;}
 a*=vC.a;o=vec4(fogIt(shade(al,ro,0.,vN,vW,1.,0.),vW)*a,a);}`];
S.atmos=[QUAD+`gl_Position=vec4(p,0.,1.);}`,`uniform sampler2D uD;uniform sampler2DShadow uShS;uniform mat4 uIVP,uMS;uniform vec3 uCam,uSun,uSunC;uniform vec2 uRes;out vec4 o;
vec3 wp(vec2 u){float z=textureLod(uD,u,0.).r;vec4 p=uIVP*vec4(u*2.-1.,z*2.-1.,1.);return p.xyz/p.w;}
void main(){vec2 u=gl_FragCoord.xy/uRes;float z=textureLod(uD,u,0.).r;float dn=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))));
 float gun=step(z,.03);vec3 P=wp(u);if(gun>.5)P=uCam;vec3 v=P-uCam;float L=min(length(v),70.);v=normalize(v+1e-5);float s=0.;
 for(int i=0;i<14;i++){float t=(float(i)+dn)/14.;t=t*t*L;vec4 q=uMS*vec4(uCam+v*t,1.);q.xyz=q.xyz*.5+.5;float l=all(greaterThan(q.xyz,vec3(0.)))&&all(lessThan(q.xyz,vec3(1.)))?texture(uShS,vec3(q.xy,q.z-.001)):1.;s+=l*((float(i)+1.)*2.-1.);}
 s/=196.;float g=.72,m=dot(v,uSun),ph=(1.-g*g)/pow(1.+g*g-2.*g*m,1.5)*.08;float sk=clamp(dot(uSunC,vec3(.333))/1.9,0.,1.);float sc=s*(1.-exp(-L*.022))*(ph+.02)*sk*sk*sk;
 float ao=1.;if(z<.99995&&gun<.5){float d=length(P-uCam);vec2 e=1./uRes;vec3 a=wp(u+vec2(e.x,0.))-P,b=wp(u-vec2(e.x,0.))-P,c=wp(u+vec2(0.,e.y))-P,f=wp(u-vec2(0.,e.y))-P;
  vec3 N=normalize(cross(dot(a,a)<dot(b,b)?a:-b,dot(c,c)<dot(f,f)?c:-f));float R=.7,k=0.;float pr=clamp(R/d*uRes.y*.75,3.,uRes.y*.18);
  for(int i=0;i<9;i++){float an=float(i)*2.399+dn*6.283,r=sqrt((float(i)+.5)/9.);vec3 q=wp(u+vec2(cos(an),sin(an))*r*pr*e)-P;float l=length(q);k+=max(dot(N,q)/(l+.001)-.12,0.)*smoothstep(R*1.6,R*.3,l);}
  ao=clamp(1.-k/9.*2.1,0.,1.);ao=mix(ao,1.,smoothstep(35.,70.,d));}
 o=vec4(clamp(sc*2.5,0.,1.),ao,0.,1.);}`];
S.down=[QUAD+`gl_Position=vec4(p,0.,1.);}`,`uniform sampler2D uS;uniform vec2 uRes;uniform float uK;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/uRes,e=.5/uRes;vec3 c=(texture(uS,u+e*vec2(1,1)).rgb+texture(uS,u+e*vec2(-1,1)).rgb+texture(uS,u+e*vec2(1,-1)).rgb+texture(uS,u-e).rgb)*.25;c=min(c,vec3(24.));
 if(uK>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.85,2.2,l);}o=vec4(c,1.);}`];
S.up=[QUAD+`gl_Position=vec4(p,0.,1.);}`,`uniform sampler2D uS;uniform vec2 uRes;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/uRes,e=1./uRes;vec3 c=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)c+=texture(uS,u+vec2(i,j)*e).rgb*float((2-abs(i))*(2-abs(j)));o=vec4(c/16.,1.);}`];
S.post=[QUAD+`gl_Position=vec4(p,0.,1.);}`,`uniform sampler2D uC,uBl,uA,uSoft;uniform vec2 uRes;uniform float uAt,uT,uHurt,uLow,uGam;uniform vec4 uLens;out vec4 o;
vec3 aces(vec3 x){x*=.78;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 u=gl_FragCoord.xy/uRes,c0=u-.5;float asp=uRes.x/uRes.y;vec2 q=vec2(c0.x*asp,c0.y);vec3 c;float lr=length(q)/max(uLens.x,.0001);vec2 s=u;
 if(uLens.x>0.&&lr<1.){s=.5+c0*(1.-.10*lr*lr*lr*lr);vec2 k=c0*.004*lr*lr;c=vec3(texture(uC,s+k).r,texture(uC,s).g,texture(uC,s-k).b);}
 else{vec2 k=c0*dot(c0,c0)*.0015;c=vec3(texture(uC,u+k).r,texture(uC,u).g,texture(uC,u-k).b);if(uLens.x>0.)c=mix(c,texture(uSoft,u).rgb*.55+texture(uC,u).rgb*.08,smoothstep(.3,1.,uLens.y)*smoothstep(1.,1.25,lr));}
 if(uAt>.5){vec2 e=1.4/vec2(textureSize(uA,0));vec2 a=(texture(uA,s+e*vec2(.5,1)).rg+texture(uA,s+e*vec2(-1,.5)).rg+texture(uA,s+e*vec2(1,-.5)).rg+texture(uA,s+e*vec2(-.5,-1)).rg)*.25;c*=mix(1.,a.y,.85);c+=vec3(1.,.66,.36)*a.x*.42;}
 c+=texture(uBl,s).rgb*.17;
 if(uLens.x>0.&&lr<1.){c*=smoothstep(1.,.80,lr)*.97+.0;vec2 a=abs(q);float px=1.15/uRes.y;float g=.012;float l=(1.-smoothstep(px*.6,px*1.4,min(a.x,a.y)))*step(g,max(a.x,a.y));float th=(1.-smoothstep(.0032,.0042,min(a.x,a.y)))*step(uLens.x*.42,max(a.x,a.y));
  float tk=0.;for(int i=1;i<=4;i++){float y=float(i)*.045;tk=max(tk,(1.-smoothstep(px*.5,px*1.4,abs(-q.y-y)))*step(a.x,.014-float(i)*.002));}
  c=mix(c,vec3(.01),max(max(l,th),tk)*uLens.y*.92);c=mix(c,vec3(2.6,.12,.06),(1.-smoothstep(.0022,.0036,length(q)))*uLens.y);}
 float vg=1.-dot(c0,c0)*.6;c*=vg;c=aces(c);c=mix(c,c*c*(3.-2.*c),.28);float lu=dot(c,vec3(.3,.6,.1));c=mix(vec3(lu),c,mix(.94,.25,uLow));c=mix(c,c*vec3(1.03,1.,.95),.8);
 float ed=smoothstep(.18,.75,length(c0)*1.25);c=mix(c,vec3(.32,.01,.005),ed*uHurt);c=pow(c,vec3(1./(2.2*uGam)));
 c+=(fract(sin(dot(gl_FragCoord.xy+fract(uT)*91.,vec2(12.98,78.23)))*43758.5)-.5)*.009;o=vec4(c,dot(c,vec3(.299,.587,.114)));}`];
S.fxaa=[QUAD+`gl_Position=vec4(p,0.,1.);}`,`uniform sampler2D uS;uniform vec2 uRes;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/uRes,e=1./vec2(textureSize(uS,0));vec4 M=texture(uS,u);float a=texture(uS,u+vec2(-e.x,-e.y)).a,b=texture(uS,u+vec2(e.x,-e.y)).a,c=texture(uS,u+vec2(-e.x,e.y)).a,d=texture(uS,u+e).a;
 float lo=min(M.a,min(min(a,b),min(c,d))),hi=max(M.a,max(max(a,b),max(c,d)));vec2 D=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float r=max((a+b+c+d)*.03,.0078),m=1./(min(abs(D.x),abs(D.y))+r);D=clamp(D*m,-8.,8.)*e;
 vec3 A=.5*(texture(uS,u+D*(1./3.-.5)).rgb+texture(uS,u+D*(2./3.-.5)).rgb),B=A*.5+.25*(texture(uS,u-D*.5).rgb+texture(uS,u+D*.5).rgb);float l=dot(B,vec3(.299,.587,.114));vec3 k=(l<lo||l>hi)?A:B;
 vec3 n=(texture(uS,u+vec2(e.x,0.)).rgb+texture(uS,u-vec2(e.x,0.)).rgb+texture(uS,u+vec2(0.,e.y)).rgb+texture(uS,u-vec2(0.,e.y)).rgb)*.25;o=vec4(clamp(k+(M.rgb-n)*.5,0.,1.),1.);}`];
// procedural surface textures: A = colour + paint mask, B = normal, roughness, cavity. This shader is far too heavy to run while a phone
// loads, so its output ships as images in www/tex (see tools/textures/bake.py). It only runs live for High and Ultra, or if the images are missing
S.tex=[QUAD+`gl_Position=vec4(p,0.,1.);}`,`uniform float uL;uniform float uO;uniform vec2 uRes;out vec4 o;
float H(ivec2 p,int s){uvec2 q=uvec2(p)*uvec2(1597334677u,3812015801u);uint n=(q.x^q.y^uint(s)*2798796415u)*1597334677u;n^=n>>15;n*=2246822519u;n^=n>>13;return float(n&0xffffffu)/16777215.;}
float N(vec2 u,int P,int s){vec2 p=u*float(P);ivec2 i=ivec2(floor(p));vec2 f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 #define h(a,b) H(ivec2((i.x+a)%P,(i.y+b)%P),s)
 return mix(mix(h(0,0),h(1,0),f.x),mix(h(0,1),h(1,1),f.x),f.y);}
float F(vec2 u,int P,int s){float a=.5,r=0.;for(int i=0;i<5;i++){r+=a*N(u,P,s+i);P*=2;a*=.5;}return r/.97;}
vec3 Vo(vec2 u,int P,int s){vec2 p=u*float(P);ivec2 i=ivec2(floor(p));vec2 f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 c=ivec2((i.x+x+P)%P,(i.y+y+P)%P);vec2 q=vec2(x,y)+vec2(H(c,s),H(c,s+7))*.85+.07-f;float d=dot(q,q);if(d<a){b=a;a=d;id=H(c,s+3);}else if(d<b)b=d;}return vec3(sqrt(a),sqrt(b),id);}
// x height, y rough, z paint mask, w id
vec4 hh;vec3 col;
float S(vec2 u){u=fract(u);int L=int(uL+.5);float f1=F(u,4,1),f2=F(u,16,9),f3=N(u,256,5),h=0.;col=vec3(.5);hh=vec4(0.,.6,1.,0.);
 if(L==0){float r=floor(u.y*5.);float of=H(ivec2(int(r),3),2);vec2 b=vec2(u.x*2.+of,u.y*5.);float n2=(F(u,8,3)-.5)*.05;vec2 g=abs(fract(b+n2)-.5);float jx=smoothstep(.5,.485,g.x),jy=smoothstep(.5,.455,g.y);float j=jx*jy;float id=H(ivec2(int(floor(b.x))%2,int(r)),4);
  float pit=smoothstep(.60,.80,F(u+(f2-.5)*.03,38,11)*.75+f1*.25);h=j*.55+f2*.22+f1*.12+f3*.04-pit*.10+id*.06;col=vec3(.44+.13*id+.2*(f2-.5)+.12*(f1-.5)+(f3-.5)*.07)*mix(.42,1.,j)*(1.-pit*.22);hh.y=.75-.1*j;}
 else if(L==1){float p=smoothstep(.635,.665,f1*.6+f2*.4+(N(u,3,40)-.5)*.35);float cr=smoothstep(.012,.0,abs(F(u,6,21)-.5))*step(.5,N(u,3,8));h=.6-p*.28+f2*.08+f3*.03-cr*.15;float st=F(vec2(u.x,u.y*.12),24,31);
  col=vec3(.52+.16*(f2-.5)-.22*smoothstep(.5,.75,st)+(f3-.5)*.05)*(1.-cr*.4);vec3 br=mix(vec3(.62,.50,.40),vec3(.60,.36,.27),smoothstep(.45,.55,N(u,8,51)))*(.75+.5*f2);col=mix(col,br,p);hh.z=1.-p;hh.y=.7+.15*p;}
 else if(L==2){float r=floor(u.y*24.);vec2 b=vec2(u.x*9.+mod(r,2.)*.5,u.y*24.);vec2 g=abs(fract(b)-.5);float w=(f2-.5)*.08;float j=smoothstep(.5+w,.46+w,g.x)*smoothstep(.5+w,.40+w,g.y);float id=H(ivec2(int(floor(b.x))%9,int(r)),4);h=j*.6+f2*.2+id*.08;col=mix(vec3(.60,.56,.50)*(.8+.4*f2),vec3(.62+.2*(id-.5),.36+.1*(id-.5),.27)*(.7+.6*f2),j);hh.z=.35;hh.y=.8;}
 else if(L==3){vec3 v=Vo(u+(f2-.5)*.02,9,3);float cr=smoothstep(.0,.05,v.y-v.x);vec3 p=Vo(u,40,12);float pb=smoothstep(.32,.1,p.x)*step(.72,p.z);float t=smoothstep(.45,.65,f1);cr=mix(cr,1.,t);h=cr*.16+f1*.3+f2*.16+pb*.35+f3*.05;col=vec3(.47+.2*(f1-.5)+.24*(f2-.5)+(f3-.5)*.12)*mix(.62,1.,cr);col=mix(col,vec3(.55,.5,.46)*(.6+.7*p.z),pb*.7);hh.y=.85;}
 else if(L==4){vec3 v=Vo(u,22,3);float s=smoothstep(.62,.05,v.x);vec3 w=Vo(u,48,5);h=s*.75+smoothstep(.6,.1,w.x)*.2+f3*.05;col=vec3(.28+.34*v.z+.1*(f2-.5))*mix(.35,1.1,s);hh.y=.75;}
 else if(L==5||L==6){float x=L==5?u.x:u.y;float n=L==5?26.:24.;float s=.5+.5*cos(x*n*6.2832);if(L==6)s=pow(s,.45);float ru=smoothstep(.52,.68,f1*.65+f2*.35);h=s*.62+f2*.06-ru*.03;col=vec3(.52+.1*(f2-.5)+(f3-.5)*.05)*(.62+.42*s);vec3 r=mix(vec3(.50,.29,.17),vec3(.30,.17,.12),f2)*(.6+.5*s);float k=ru*.85;col=mix(col,r,k);hh.z=1.-k;hh.y=mix(.42,.9,ru);}
 else if(L==7){float ru=smoothstep(.55,.7,f1*.6+f2*.4);float sc=smoothstep(.985,1.,N(vec2(u.x,u.y*.06),256,3));h=.5+f2*.06+ru*.05-sc*.05;col=vec3(.5+.12*(f1-.5)+.1*(f2-.5)+sc*.14);col=mix(col,vec3(.44,.26,.16)*(.6+.8*f2),ru*.7);hh.z=1.-ru*.7;hh.y=mix(.38,.9,ru);}
 else if(L==8){float n=9.,i=floor(u.x*n);float g=smoothstep(.5,.46,abs(fract(u.x*n)-.5));float gr=F(vec2(u.x*4.+H(ivec2(int(i),1),2),u.y*.4),16,int(i)*5+3);h=g*.5+gr*.25;col=vec3(.46+.2*(H(ivec2(int(i),2),4)-.5)+.45*(gr-.5))*mix(.3,1.,g);hh.y=.75;}
 else if(L==9){float w=.5+.25*(sin(u.x*180.*6.2832)*sin(u.y*180.*6.2832));float fo=F(u+vec2(0.,f1*.1),5,17);h=fo*1.9+w*.05+f2*.3;col=vec3(.5+.24*(fo-.5)+.12*(f2-.5))*(.9+.2*w);hh.y=.9;}
 else if(L==10){float cr=smoothstep(.01,0.,abs(F(u,5,21)-.5));float pit=smoothstep(.7,.8,N(u,96,2));h=.5+f2*.14+f3*.05-cr*.2-pit*.12;col=vec3(.5+.24*(f1-.5)+.18*(f2-.5)+(f3-.5)*.08)*(1.-cr*.4)*(1.-pit*.2);hh.y=.78;}
 else if(L==11){float gr=F(vec2(u.x*6.,u.y*.5),32,3);h=gr*1.4+f2*.2;col=vec3(.25+.62*gr);hh.y=.95;}
 else if(L==12){vec3 v=Vo(u,30,5);h=f2*.32+smoothstep(0.,.3,v.y-v.x)*.1+f1*.3;col=vec3(.5+.26*(f1-.5)+.24*(f2-.5));hh.y=.55;}
 else if(L==15){float n=14.,y=u.y*n,f=fract(y),i=floor(y);float g=smoothstep(0.,.09,f);float gr=F(vec2(u.x*.5,u.y*6.),24,int(i)*3+5);h=f*.5*g+gr*.12;float ch=smoothstep(.66,.74,f1*.5+f2*.5)*.8;col=vec3(.5+.14*(H(ivec2(int(i),2),4)-.5)+.22*(gr-.5))*mix(.45,1.,g)*(1.-.18*smoothstep(.5,.7,f1));col=mix(col,vec3(.42,.35,.28)*(.6+.8*gr),ch);hh.z=1.-ch;hh.y=.8;}
 else if(L==14){h=F(u,6,3)*1.6+F(u.yx,14,8)*.7;}
 return h;}
void main(){vec2 u=gl_FragCoord.xy/uRes;if(uL>12.5&&uL<13.5){o=vec4(F(u,4,1)*1.25-.12,F(u,6,60)*1.25-.12,F(u,9,90),F(u,16,33));return;}
 float h=S(u);vec3 c=col;vec4 k=hh;if(uO<.5){o=vec4(clamp(c,0.,1.),k.z);return;}
 float e=1./uRes.x;float x=S(u+vec2(e,0.)),y=S(u+vec2(0.,e)),x2=S(u-vec2(e,0.)),y2=S(u-vec2(0.,e));float s=uRes.x*.012;vec3 n=normalize(vec3((x2-x)*s,(y2-y)*s,1.));
 float d=4.*e;float cv=h-(S(u+vec2(d,0.))+S(u-vec2(d,0.))+S(u+vec2(0.,d))+S(u-vec2(0.,d)))*.25;o=vec4(n.xy*.5+.5,k.y,clamp(.88+cv*2.2,.25,1.));}`];
S.bake=[QUAD+`gl_Position=vec4(p,0.,1.);}`,`uniform sampler2D uS,uSoft;uniform float uL;out vec4 o;void main(){int l=int(uL+.5);ivec2 q=ivec2(gl_FragCoord.xy)+ivec2(l%4,l/4)*(textureSize(uS,0).x/4);o=vec4(texelFetch(uS,q,0).rgb,texelFetch(uSoft,q,0).r);}`];
S.blit=[QUAD+`gl_Position=vec4(p,0.,1.);}`,`uniform sampler2D uS;uniform vec2 uRes;out vec4 o;void main(){o=texture(uS,gl_FragCoord.xy/uRes);}`];

// ---- programs --------------------------------------------------------------
// two sets of programs: the usual ones, and the Realistic ones once somebody uses them
const PN={},PR={};let P=PN;
const SR=realPasses(QUAD),srcOf=k=>E.real&&SR[k]||S[k],allKeys=()=>E.real?[...Object.keys(S).filter(k=>!/^(tex|atmos|post)$/.test(k)),...Object.keys(SR)]:Object.keys(S).filter(k=>k!=='tex');
const compileOne=k=>compileAll([k]);
function compileAll(keys=allKeys()){const tmp=[];for(const k of keys){const p=gl.createProgram();srcOf(k).forEach((s,i)=>{const h=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(h,HEAD()+s);gl.compileShader(h);gl.attachShader(p,h);p['s'+i]=h});gl.linkProgram(p);tmp.push([k,p])}
  for(const[k,p]of tmp){if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(k+': '+(gl.getShaderInfoLog(p.s0)||'')+(gl.getShaderInfoLog(p.s1)||'')+gl.getProgramInfoLog(p));
    const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i),nm=a.name.replace('[0]','');u[nm]=gl.getUniformLocation(p,a.name)}P[k]={p,u}}}
const UNIT={uShS:0,uShD:1,uTA:2,uTB:3,uMat:4,uSg:5,uTex:6,uC:7,uBl:8,uA:9,uD:10,uS:11,uSoft:12,uShR:16,uShE:17,uRf:18,uSc:19,uSd:20,uFg:21};
let cur=null;
function use(k){cur=P[k];gl.useProgram(cur.p);if(!cur.init){for(const n in UNIT)if(cur.u[n])gl.uniform1i(cur.u[n],UNIT[n]);cur.init=1}return cur.u}
function bindTex(unit,target,t){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(target,t)}
function lightUniforms(u){const c=E.cam;if(u.uSun)gl.uniform3fv(u.uSun,E.sun);if(u.uSunC)gl.uniform3fv(u.uSunC,E.sunC);if(u.uCam)gl.uniform3fv(u.uCam,c.pos);if(u.uT)gl.uniform1f(u.uT,E.time);if(u.uNt)gl.uniform1f(u.uNt,E.night||0);if(u.uVP)gl.uniformMatrix4fv(u.uVP,false,c.vp);if(u.uIVP)gl.uniformMatrix4fv(u.uIVP,false,c.ivp);
  if(u.uMS)gl.uniformMatrix4fv(u.uMS,false,E.shS.m);if(u.uMD)gl.uniformMatrix4fv(u.uMD,false,E.shD.m);if(u.uHi)gl.uniform1f(u.uHi,E.q.pcf);
  if(u.uLP){gl.uniform4fv(u.uLP,E.lp);gl.uniform3fv(u.uLC,E.lc)}if(E.real)realUniforms(u,c)}

// ---- textures --------------------------------------------------------------
// the ready-made textures; without them (a very old cache) the heavy shader fills in
async function loadBaked(){const one=n=>new Promise((r,j)=>{const im=new Image();im.onload=()=>im.naturalWidth===(E.lite?1024:2048)?r(im):j(Error('size'));im.onerror=()=>j(Error(n));im.src='tex/'+(E.lite?'lite-':'')+n+'.jpg'});try{if(E.lite){E.baked=[];for(const n of['a','ax','b','bx'])E.baked.push(await one(n));return}E.baked=await Promise.all(['a','ax','b','bx'].map(one))}catch(e){console.warn('textures',e);E.baked=null}}
function bakedTextures(sz){const N=16,ex=gl.getExtension('EXT_texture_filter_anisotropic'),fb=gl.createFramebuffer();if(E.ta){gl.deleteTexture(E.ta);gl.deleteTexture(E.tb)}
  const up=(im,unit)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.BROWSER_DEFAULT_WEBGL);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);return t};
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);const u=use('bake');gl.bindVertexArray(E.nov);
  [E.ta,E.tb]=[0,1].map(o=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,Math.log2(sz)+1,gl.RGBA8,sz,sz,N);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    const c=up(E.baked[o*2],UNIT.uS),x=up(E.baked[o*2+1],UNIT.uSoft);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,sz,sz);
    for(let l=0;l<N;l++){gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,t,0,l);gl.uniform1f(u.uL,l);gl.drawArrays(gl.TRIANGLES,0,3)}
    gl.deleteTexture(c);gl.deleteTexture(x);gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);if(ex)gl.texParameterf(gl.TEXTURE_2D_ARRAY,ex.TEXTURE_MAX_ANISOTROPY_EXT,E.lite?2:4);return t});gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(fb);if(E.lite){for(const i of E.baked)i.src='';E.baked=null}}
// wait until the graphics chip has really finished what it was given (at most 15 s), so the loading screen tells the truth
async function gpuDone(){if(!gl||gl.isContextLost())return;const s=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);if(!s)return;gl.flush();const t=performance.now();while(performance.now()-t<15000){const r=gl.clientWaitSync(s,0,0);if(r===gl.ALREADY_SIGNALED||r===gl.CONDITION_SATISFIED||r===gl.WAIT_FAILED)break;await new Promise(r=>setTimeout(r,8))}gl.deleteSync(s)}
function makeTextures(sz){if(sz<=512&&E.baked)return bakedTextures(sz);if(!P.tex)compileOne('tex');const N=16;const mk=()=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,Math.log2(sz)+1,gl.RGBA8,sz,sz,N);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return t};
  if(E.ta){gl.deleteTexture(E.ta);gl.deleteTexture(E.tb)}
  E.ta=mk();E.tb=mk();const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,sz,sz);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
  const u=use('tex');gl.uniform2f(u.uRes,sz,sz);const ex=gl.getExtension('EXT_texture_filter_anisotropic');gl.bindVertexArray(E.nov);
  [E.ta,E.tb].forEach((t,o)=>{gl.uniform1f(u.uO,o);for(let l=0;l<N;l++){gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,t,0,l);gl.uniform1f(u.uL,l);gl.drawArrays(gl.TRIANGLES,0,3)}
    gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);if(ex)gl.texParameterf(gl.TEXTURE_2D_ARRAY,ex.TEXTURE_MAX_ANISOTROPY_EXT,sz>512?8:4)});
  gl.deleteFramebuffer(fb)}
function signTexture(){const c=document.createElement('canvas');const z=E.lite?.5:1;c.width=1024*z;c.height=2048*z;const x=c.getContext('2d');x.scale(z,z);
  const T=[['#9c1f1a','#ffe9a8','बनारसी साड़ी','BANARASI SAREE CENTRE'],['#0f4f8a','#ffffff','गंगा मेडिकल','GANGA MEDICAL STORE'],['#e0a514','#5a120c','चाय • समोसा','GARAM CHAI & SNACKS'],['#14603a','#fff3c4','किराना भंडार','KIRANA BHANDAR'],['#f1ead8','#a3180f','मोबाइल रिपेयर','MOBILE REPAIR · RECHARGE'],['#5b1d5e','#ffd76a','पान महल','PAAN MAHAL'],['#c24a12','#fff','कचौड़ी जलेबी','KACHORI · JALEBI'],['#1a2c4a','#9fe0ff','घाट होटल','GHAT HOTEL & LODGE'],['#e9dcc0','#8c1d12','DINER','OPEN ALL NIGHT'],['#7a1f16','#f6e3b0','SALOON','COLD DRINKS · ROOMS'],['#21485c','#ffe9b0','MOTEL','VACANCY'],['#d9481f','#fff','GAS & GO','FUEL · TYRES · ICE'],['#2f4a2c','#f3e5b8','GENERAL STORE','FEED · TOOLS · DRY GOODS'],['#efe6d2','#1f3c66','BARBER','SHAVE & HAIRCUT'],['#3a2a1e','#e7b552','PAWN SHOP','WE BUY GOLD'],['#101010','#ff5a4a','CINEMA','TONIGHT: LAST MAN STANDING']];
  T.forEach((t,i)=>{const y=i*128;x.fillStyle=t[0];x.fillRect(0,y,1024,128);x.strokeStyle=t[1];x.lineWidth=5;x.strokeRect(9,y+9,1006,110);x.fillStyle=t[1];x.textAlign='center';x.textBaseline='middle';x.font='700 62px "Noto Sans Devanagari","Kohinoor Devanagari","Nirmala UI",sans-serif';x.fillText(t[2],512,y+50,960);x.font='700 27px "Barlow Condensed","Arial Narrow",sans-serif';x.fillText(t[3],512,y+100,940);
    for(let k=0;k<900;k++){x.fillStyle=`rgba(${k%3?'30,20,12':'210,190,160'},${Math.random()*.13})`;const r=Math.random()*9;x.fillRect(Math.random()*1024,y+Math.random()*128,r*2,r)}});
  E.sign=imgTex(c,5);c.width=c.height=1}
function imgTex(src,unit){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const ex=gl.getExtension('EXT_texture_filter_anisotropic');if(ex)gl.texParameterf(gl.TEXTURE_2D,ex.TEXTURE_MAX_ANISOTROPY_EXT,4);return t}

// ---- meshes ----------------------------------------------------------------
function kitVAO(vb,ib,off){const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,false,16,off);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,1,gl.UNSIGNED_BYTE,false,16,off+6);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,3,gl.BYTE,true,16,off+8);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,gl.SHORT,false,16,off+12);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bindVertexArray(null);return a}
const b64=s=>{const b=atob(s),o=new Uint8Array(b.length);for(let i=0;i<b.length;i++)o[i]=b.charCodeAt(i);return o};
const buf=(t,d)=>{const b=gl.createBuffer();gl.bindVertexArray(null);gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b};
// material table: name -> texture layer, roughness, metal, uv scale, ground wetness
function matInfo(n){const g=(l,r=.8,m=0,s=1,w=0)=>[l,r,m,s,w];
  if(n.startsWith('W_')&&!/Brick|Trim|Inner|Line|Roof/.test(n)){if(/Siding/.test(n))return g(15,.8,0,.8);if(/Leaf|Grass|Hay/.test(n))return g(11,.95,0,1,/Leaf/.test(n)?-1:0);if(/Asph/.test(n))return g(10,.85,0,1.4,.8);if(/Cont/.test(n))return g(5,.6,.2);if(/Bark|Floor/.test(n))return g(8,.85);if(/Rock/.test(n))return g(10,.9,0,.6);if(/Truck|Armor/.test(n))return g(7,.5,.1);if(/Chute/.test(n))return g(9,.9)}
  if(/SandstoneSteps/.test(n))return g(0,.8,0,1,1);if(/Pavement/.test(n))return g(0,.85,0,1.5,1);if(/Sandstone/.test(n))return g(0);if(/Plaster|Whitewash|Clay/.test(n)&&!/Brick/.test(n))return g(1);if(/Brick/.test(n))return g(2);
  if(/Dirt|Ground|Trail|Mud/.test(n))return g(3,.9,0,.7,.9);if(/Ballast/.test(n))return g(4,.85,0,1.2);if(/Corrug|TinBlue/.test(n))return g(5,.7,.35);if(/M_Shutter/.test(n))return g(6,.65,.4);
  if(/Glass/.test(n))return g(7,.12,.0);if(/Window/.test(n))return g(10,.26,0);if(/Steel|Gold|Brass|Metal/.test(n))return g(7,.6,.8);if(/Train|LPG|Plastic|A_|Lamp/.test(n)&&!/Seat|Tyre/.test(n))return g(7,.6,.05);
  if(/Wood/.test(n))return g(8,.8);if(/Cloth|Sack|Laundry|Tarp|Saffron|Seat/.test(n))return g(9,.9,0,1.3);if(/Thatch/.test(n))return g(11,.95);if(/Signboard|Poster/.test(n))return g(20);if(/Siding/.test(n))return g(6,.75,0,.32);if(/W_Leaf|W_Grass|W_Hay/.test(n))return g(11,.95,0,1,/Leaf/.test(n)?-1:0);if(/W_Asph/.test(n))return g(10,.85,0,1.4,.8);if(/W_Cont/.test(n))return g(5,.6,.2);if(/W_Bark|W_Floor/.test(n))return g(8,.85);if(/W_Rock/.test(n))return g(10,.9,0,.6);if(/W_Truck|W_Armor/.test(n))return g(7,.5,.1);if(/W_Chute/.test(n))return g(9,.9);return g(10,.8)}
const EXTRA={M_TrainPurple:[.13,.035,.15],M_TrainWhite:[.52,.49,.42],M_TrainRoof:[.2,.18,.16],M_SackWhite:[.6,.55,.45],M_SackBlue:[.12,.25,.42],M_SackBeige:[.45,.34,.2],M_SackGreen:[.12,.24,.1],M_Rubber:[.02,.02,.02],M_PlasticRed:[.5,.03,.025],M_PlasticBlue:[.02,.1,.38],M_LPGRed:[.5,.035,.02],M_Brass:[.75,.5,.18],M_VegRed:[.5,.04,.02],M_Onion:[.42,.12,.16],M_VegGreen:[.09,.28,.04],M_VegBrown:[.3,.19,.08],M_TeaSteel:[.45,.43,.4],M_TinBlue:[.05,.2,.35],M_Glass:[.05,.06,.06],M_PlasticYellow:[.65,.4,.04],M_TarpBlue:[.03,.13,.4],M_SnackFoil:[.5,.5,.5],M_LaundryWhite:[.62,.6,.55],M_LaundryOrange:[.6,.2,.03],M_LaundryPurple:[.2,.05,.25],M_LaundryRed:[.45,.03,.05],M_CorrugatedPainted:[.06,.22,.24],M_CorrugatedGalv:[.35,.36,.36],M_BrickExposed:[.4,.17,.1],M_Terracotta:[.42,.16,.07],M_ClayGreen:[.1,.2,.1],M_AsbestosRoof:[.32,.31,.29],M_PlasterTeal:[.08,.30,.29],M_LaundryPink:[.55,.12,.22],M_PlasterCream:[.60,.50,.32],M_ConcreteDirty:[.27,.25,.22],M_LaundryGreen:[.06,.28,.12],M_LaundryYellow:[.65,.42,.05],M_LaundryBlueL:[.12,.28,.5],M_PlasterBlueVivid:[.04,.17,.50],M_PlasterTurquoise:[.10,.38,.38],M_Snack_01:[.5,.1,.05],M_Snack_02:[.05,.2,.5],M_Snack_03:[.1,.4,.1],M_Snack_04:[.6,.5,.05]};
// a small gzip reader for phones without DecompressionStream
function gunzip(s){let p=10;const fl=s[3];if(fl&4)p+=2+s[p]+s[p+1]*256;if(fl&8)while(s[p++]);if(fl&16)while(s[p++]);if(fl&2)p+=2;const N=s.length,out=new Uint8Array(s[N-4]|s[N-3]<<8|s[N-2]<<16|s[N-1]<<24);let o=0,hold=0,nb=0;
  const bits=n=>{while(nb<n){hold|=s[p++]<<nb;nb+=8}const v=hold&((1<<n)-1);hold>>>=n;nb-=n;return v};
  const tree=(L)=>{const c=new Uint16Array(16),of=new Uint16Array(16),y=new Uint16Array(L.length);for(const l of L)c[l]++;c[0]=0;for(let i=1;i<16;i++)of[i]=of[i-1]+c[i-1];L.forEach((l,i)=>{if(l)y[of[l]++]=i});return{c,y}};
  const sym=t=>{let code=0,first=0,i=0;for(let l=1;l<16;l++){if(!nb){hold=s[p++];nb=8}code|=hold&1;hold>>>=1;nb--;const k=t.c[l];if(code-k<first)return t.y[i+code-first];i+=k;first=first+k<<1;code<<=1}throw Error('zip')};
  const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LX=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],OR=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
  const fx=[tree(Array.from({length:288},(_,i)=>i<144?8:i<256?9:i<280?7:8)),tree(Array(30).fill(5))];
  for(let last=0;!last;){last=bits(1);const ty=bits(2);if(!ty){hold=nb=0;const n=s[p]|s[p+1]<<8;p+=4;out.set(s.subarray(p,p+n),o);p+=n;o+=n;continue}
    let lt,dt;if(ty===1)[lt,dt]=fx;else{const nl=bits(5)+257,nd=bits(5)+1,nc=bits(4)+4,cl=Array(19).fill(0);for(let i=0;i<nc;i++)cl[OR[i]]=bits(3);const ct=tree(cl),L=[];while(L.length<nl+nd){const v=sym(ct);if(v<16)L.push(v);else{const q=v===16?L[L.length-1]:0;for(let r=v===16?3+bits(2):v===17?3+bits(3):11+bits(7);r--;)L.push(q)}}lt=tree(L.slice(0,nl));dt=tree(L.slice(nl))}
    for(;;){const v=sym(lt);if(v<256)out[o++]=v;else if(v===256)break;else{let n=LB[v-257]+bits(LX[v-257]);const d=sym(dt),q=DB[d]+bits(d<4?0:(d>>1)-1);for(;n--;o++)out[o]=out[o-q]}}}
  return out}
const unzip=async z=>window.DecompressionStream?new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():gunzip(z).buffer; // iOS before 16.4 has no DecompressionStream
// character bodies and gloves, sculpted once by tools/bodies/bake.py; without the file the phone sculpts them itself
async function loadBodies(){try{const r=await fetch('bodies.bin');if(!r.ok)throw Error(r.status);const b=await unzip(new Uint8Array(await r.arrayBuffer())),h=new Uint32Array(b,0,37);if(h[0]!==0x31425a47)throw Error('format');let o=148;const B={};['man1','man2','brute1','brute2','h_kurta1','h_kurta2','h_vest1','h_vest2','h_coat1','h_coat2','handr','handl'].forEach((k,i)=>{const[v,c,n]=h.subarray(1+i*3,4+i*3);B[k]={v:new Uint8Array(b,o,v),c:new Uint8Array(b,o+v,c),i:new Uint32Array(b,o+v+c,n)};o+=v+c+n*4});E.bod=B}catch(e){console.warn('bodies',e);E.bod=null}}
// the people of the city: made by tools/folk/bake.js. Without the file the old bodies are used
async function loadFolk(){const o={};try{const r=await fetch('folk.bin');if(!r.ok)throw Error(r.status);const b=await unzip(new Uint8Array(await r.arrayBuffer())),h=new Uint32Array(b.slice(0,8));if(h[0]!==0x4b4c4f46)throw Error('format');const H=new Uint32Array(b.slice(8,8+h[1]*8));let p=8+h[1]*8;const s16=n=>{const a=new Int16Array(b.slice(p,p+n*2));p+=n*2;return a},u8=n=>{const a=new Uint8Array(b,p,n);p+=n;return a};
  ['f_man','f_kurta','f_saree','f_suit','f_cop','f_me'].forEach((k,q)=>{for(const L of[0,1]){const n=H[(q*2+L)*2],m=H[(q*2+L)*2+1],V=new Uint8Array(n*28),C=new Uint8Array(n*8),D=new DataView(V.buffer),I=new Uint32Array(m);for(let a=0;a<3;a++){const P=s16(n);let x=0;for(let i=0;i<n;i++){x+=P[i];D.setFloat32(i*28+a*4,x*1e-4,true)}}for(let a=12;a<15;a++){const P=u8(n);let x=0;for(let i=0;i<n;i++){x=x+P[i]&255;V[i*28+a]=x}}for(let a=16;a<24;a++){const P=u8(n);for(let i=0;i<n;i++)V[i*28+a]=P[i]}for(let a=0;a<6;a++){const P=u8(n);for(let i=0;i<n;i++)C[i*8+a]=P[i]}
    const J=s16(m);let x=0;for(let i=0;i<m;i++){x+=J[i];I[i]=x}const v=skinVAO({v:V,c:C,i:I});if(L)o[k].lo=v;else o[k]=v}})}catch(e){console.warn('folk',e);return null}return o}
async function loadKit(onp){const z=b64(KIT.gz);KIT.gz='';let raw;
  raw=await unzip(z);onp&&onp();
  const vb=buf(gl.ARRAY_BUFFER,new Uint8Array(raw,0,KIT.vbytes)),ib=buf(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(raw,KIT.vbytes));
  E.mesh={};for(const k in KIT.meshes){const m=KIT.meshes[k];E.mesh[k]={vao:kitVAO(vb,ib,m.v*16),off:m.i*2,n:m.n,lo:m.lo,min:m.min,max:m.max}}
  const n=KIT.mats.length+1,t=new Float32Array(n*8);KIT.mats.concat([['M_Brass',[.8,.52,.2]]]).forEach(([k,c],i)=>{const q=matInfo(k);c=EXTRA[k]||c;const f=/PlasterYellow|A_Yellow/.test(k)?.74:/Plaster(O|B|P|R)|Red$/.test(k)?1.04:1;if(/PlasterYellow/.test(k))c=[c[0],c[1]*.95,c[2]*1.9];t.set([c[0]*f,c[1]*f,c[2]*f,q[0]],i*4);t.set([q[1],q[2],q[3],q[4]],(n+i)*4)});
  const tx=gl.createTexture();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,n,2,0,gl.RGBA,gl.FLOAT,t);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);E.matTex=tx;
  // brass casing
  const V=[],I=[],pr=[[0,.0],[.0052,.0],[.0052,.03],[.0035,.034],[.0035,.041],[0,.041]],sg=8;for(let i=0;i<pr.length-1;i++)for(let k=0;k<sg;k++){const b=V.length/16;const a0=k/sg*6.2832,a1=(k+1)/sg*6.2832,dr=pr[i+1][0]-pr[i][0],dy=pr[i+1][1]-pr[i][1],l=Math.hypot(dr,dy);
    for(const[a,q]of[[a0,pr[i]],[a1,pr[i]],[a1,pr[i+1]],[a0,pr[i+1]]]){const d=new DataView(new ArrayBuffer(16));[Math.cos(a)*q[0]*.8,(q[1]-.02)*.8,Math.sin(a)*q[0]*.8].forEach((v,j)=>d.setInt16(j*2,Math.round(v*6000),true));d.setUint8(6,n-1);[Math.cos(a)*dy/l,-dr/l,Math.sin(a)*dy/l].forEach((v,j)=>d.setInt8(8+j,v*127));V.push(...new Uint8Array(d.buffer))}I.push(b,b+2,b+1,b,b+3,b+2)}
  E.mesh.Casing={vao:kitVAO(buf(gl.ARRAY_BUFFER,new Uint8Array(V)),buf(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I)),0),off:0,n:I.length,lo:I.length,min:[-.1,-.1,-.1],max:[.1,.1,.1]}}
function loadGun(){const g=GUN,mk=(v,i)=>{const V=b64(v),I=b64(i),s=new DataView(V.buffer),n=V.length/14,o=new DataView(new ArrayBuffer(n*16));
    for(let k=0;k<n;k++){for(let j=0;j<3;j++){o.setInt16(k*16+j*2,s.getInt16(k*14+j*2,true),true);o.setInt8(k*16+8+j,s.getInt8(k*14+6+j))}o.setUint16(k*16+12,s.getUint16(k*14+10,true),true);o.setUint16(k*16+14,s.getUint16(k*14+12,true),true)}
    const ix=new Uint16Array(I.buffer),T=[];for(let k=0;k<ix.length;k+=3){const p=j=>[0,2,4].map(b=>o.getInt16(ix[k+j]*16+b,true)),a=p(0),b=p(1),c=p(2),u=b.map((v,j)=>v-a[j]),w=c.map((v,j)=>v-a[j]);T.push([Math.hypot(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]),ix[k],ix[k+1],ix[k+2]])}T.sort((a,b)=>b[0]-a[0]);T.forEach((t,k)=>{ix[k*3]=t[1];ix[k*3+1]=t[2];ix[k*3+2]=t[3]});
    const a=gl.createVertexArray(),vb=buf(gl.ARRAY_BUFFER,o.buffer),ib=buf(gl.ELEMENT_ARRAY_BUFFER,ix);gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,false,16,0);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,3,gl.BYTE,true,16,8);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,gl.UNSIGNED_SHORT,true,16,12);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bindVertexArray(null);return{vao:a,n:ix.length,lo:Math.floor(T.length*.3)*3}};
  E.gun=mk(g.body,g.bodyIx);E.mag=mk(g.mag,g.magIx);
  return new Promise((r,j)=>{const im=new Image();im.onload=()=>{E.gunTex=imgTex(im,6);g.tex='';r()};im.onerror=j;im.src=g.tex})}

// ---- signed-distance bodies -> skinned meshes (surface nets) -----------------
function sdPrim(p,x,y,z){let d;
  if(p.t==='c'){const a=p.a,b=p.b,bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],l=bx*bx+by*by+bz*bz||1,px=x-a[0],py=y-a[1],pz=z-a[2],h=clamp((px*bx+py*by+pz*bz)/l,0,1);d=Math.hypot(px-bx*h,py-by*h,pz-bz*h)-mix(p.r,p.r2??p.r,h)}
  else{const c=p.a,r=p.b,X=(x-c[0])/r[0],Y=(y-c[1])/r[1],Z=(z-c[2])/r[2],k0=Math.hypot(X,Y,Z),k1=Math.hypot(X/r[0],Y/r[1],Z/r[2]);d=k0<1e-4?-Math.min(...r):k0*(k0-1)/k1}
  return d}
function sdf(ps,x,y,z){let d=9;for(const p of ps){const e=sdPrim(p,x,y,z);if(p.sub){const k=p.k||.01,h=clamp(.5-.5*(d+e)/k,0,1);d=mix(d,-e,h)+k*h*(1-h)}else{const k=p.k||.02,h=clamp(.5+.5*(d-e)/k,0,1);d=mix(d,e,h)-k*h*(1-h)}}return d}
function netMesh(ps,lo,hi,s,sink,disp){const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/s)+1),[a,b,c]=n,F=new Float32Array(a*b*c),f=(x,y,z)=>sdf(ps,x,y,z)+(disp?disp(x,y,z):0);
  for(let k=0,q=0;k<c;k++)for(let j=0;j<b;j++)for(let i=0;i<a;i++)F[q++]=f(lo[0]+i*s,lo[1]+j*s,lo[2]+k*s);
  const id=new Int32Array(a*b*c).fill(-1),base=sink.v.length/28;let cnt=0;const E8=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],bl=s*.9;
  for(let k=0;k<c-1;k++)for(let j=0;j<b-1;j++)for(let i=0;i<a-1;i++){const q=i+a*(j+b*k),g=[];let m=0;for(let o=0;o<8;o++){const v=F[q+(o&1)+(o>>1&1)*a+(o>>2)*a*b];g.push(v);if(v<0)m|=1<<o}if(m===0||m===255)continue;
    let x=0,y=0,z=0,t=0;for(const[u,w]of E8){if((g[u]<0)===(g[w]<0))continue;const r=g[u]/(g[u]-g[w]);x+=mix(u&1,w&1,r);y+=mix(u>>1&1,w>>1&1,r);z+=mix(u>>2,w>>2,r);t++}
    x=lo[0]+(i+x/t)*s;y=lo[1]+(j+y/t)*s;z=lo[2]+(k+z/t)*s;const e=s*.6,N=norm([f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)]);
    // bone + material weights from the closest shapes
    const W={},C=[0,0,0,0];let dm=9,eye=0;const ds=ps.map(p=>p.sub?9:sdPrim(p,x,y,z));for(const d of ds)dm=Math.min(dm,d);
    ps.forEach((p,i)=>{if(p.sub)return;const w=Math.exp(-(ds[i]-dm)/bl);W[p.n]=(W[p.n]||0)+w;const w2=Math.exp(-(ds[i]-dm)/(s*.35));if(p.m===4)eye+=w2;else C[p.mf?p.mf(x,y,z):p.m]+=w2});
    const B=Object.entries(W).sort((p,q)=>q[1]-p[1]).slice(0,4);while(B.length<4)B.push([0,0]);const ws=B.reduce((p,q)=>p+q[1],0),cs=Math.max(C[0]+C[1]+C[2]+C[3]+eye,1e-6);
    // cheap occlusion: sample outward
    const ao=clamp(.35+.65*(f(x+N[0]*s*4,y+N[1]*s*4,z+N[2]*s*4)/(s*4)),.25,1);
    const dv=new DataView(new ArrayBuffer(28));dv.setFloat32(0,x,true);dv.setFloat32(4,y,true);dv.setFloat32(8,z,true);N.forEach((v,i)=>dv.setInt8(12+i,Math.round(v*127)));let left=255;B.forEach((p,i)=>{dv.setUint8(16+i,+p[0]);const w=i<3?Math.round(p[1]/ws*255):left;dv.setUint8(20+i,Math.max(0,i<3?w:left));left-=w});
    const o=new Uint8Array(dv.buffer);sink.v.push(...o);sink.c.push(...C.map(v=>Math.round(v/cs*255)),Math.round(ao*255),Math.round(clamp(eye/cs,0,1)*255),0,0);id[q]=base+cnt++}
  const ax=[1,a,a*b];for(let k=1;k<c-1;k++)for(let j=1;j<b-1;j++)for(let i=1;i<a-1;i++){const q=i+a*(j+b*k);for(let d=0;d<3;d++){const s0=F[q]<0,s1=F[q+ax[d]]<0;if(s0===s1)continue;const u=ax[(d+1)%3],v=ax[(d+2)%3],A=id[q-u-v],B=id[q-v],C2=id[q],D=id[q-u];if(A<0||B<0||C2<0||D<0)continue;if(s0)sink.i.push(A,B,C2,A,C2,D);else sink.i.push(A,C2,B,A,D,C2)}}}
function skinVAO(sk){const a=gl.createVertexArray(),v=buf(gl.ARRAY_BUFFER,new Uint8Array(sk.v)),c=buf(gl.ARRAY_BUFFER,new Uint8Array(sk.c)),ib=buf(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(sk.i));gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,v);
  for(const[l,n,t,nm,o]of[[0,3,gl.FLOAT,false,0],[1,3,gl.BYTE,true,12],[2,4,gl.UNSIGNED_BYTE,false,16],[3,4,gl.UNSIGNED_BYTE,true,20]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,t,nm,28,o)}
  gl.bindBuffer(gl.ARRAY_BUFFER,c);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,true,8,0);gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,2,gl.UNSIGNED_BYTE,true,8,4);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bindVertexArray(null);return{vao:a,n:sk.i.length}}

function grassPatch(x,z,r,v,ok){const n=Math.floor(3.1416*r*r*1.9*v),d=new Float32Array(n*12);let k=0;for(let i=0;i<n;i++){const a=Math.random()*6.283,q=Math.sqrt(Math.random())*r,px=x+Math.cos(a)*q,pz=z+Math.sin(a)*q;if(!ok(px,pz))continue;const t=Math.random();d.set([px,ground(px,pz)-.03,pz,Math.random()*6.283,mix(.34,.20,t),mix(.31,.23,t),mix(.12,.07,t),mix(.75,1.25,Math.random())*(1-.35*Math.pow(q/r,4)),0,0,0,0],k++*12)}
  const vao=gl.createVertexArray(),b=buf(gl.ARRAY_BUFFER,d.subarray(0,k*12));gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(i,1)}gl.bindVertexArray(null);(E.grass||=[]).push({x,z,r,v,n:k,vao})}
// ---- render targets ---------------------------------------------------------
function tex2(w,h,fmt,f,t,lin){const x=gl.createTexture();gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,fmt,w,h,0,f,t,null);const l=lin?gl.LINEAR:gl.NEAREST;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,l);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,l);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return x}
function fbo(c,d){const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);if(c)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,c,0);else{gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)}if(d)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,d,0);return f}
function shadowMap(n){const t=tex2(n,n,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,true);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);return{t,n,f:fbo(null,t),m:M4.id()}}
const HF=()=>E.lite&&E.r11?[gl.R11F_G11F_B10F,gl.RGB,gl.UNSIGNED_INT_10F_11F_11F_REV]:E.hdr?[gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT]:[gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE];
function targets(w,h){if(E.rt){const r=E.rt;realFree(r);[r.col,r.dep,r.at,r.ldr,...r.bl.map(b=>b.t)].forEach(t=>t&&gl.deleteTexture(t));[r.f,r.fa,r.fl,r.ms,...r.bl.map(b=>b.f)].forEach(f=>f&&gl.deleteFramebuffer(f));if(r.rc){gl.deleteRenderbuffer(r.rc);gl.deleteRenderbuffer(r.rd)}}
  const r=E.rt={w,h,bl:[]};const[a,b,c]=HF();r.col=tex2(w,h,a,b,c,true);r.dep=tex2(w,h,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,false);r.f=fbo(r.col,r.dep);
  if(E.q.msaa){r.rc=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r.rc);const s=Math.min(E.q.msaa,gl.getInternalformatParameter(gl.RENDERBUFFER,a,gl.SAMPLES)[0]||0);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,a,w,h);r.rd=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r.rd);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,gl.DEPTH_COMPONENT24,w,h);
    r.ms=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,r.ms);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,r.rc);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r.rd);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){gl.deleteFramebuffer(r.ms);r.ms=null}}
  r.aw=w>>1;r.ah=h>>1;if(E.q.atmos&&!E.real){r.at=tex2(r.aw,r.ah,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,true);r.fa=fbo(r.at)}
  if(!r.ms&&!E.lite){r.ldr=tex2(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,true);r.fl=fbo(r.ldr)}
  if(E.real)realTargets(r,w,h);let x=w>>1,y=h>>1;for(let i=0;i<(E.lite?3:E.real?6:5)&&x>4&&y>4;i++){const t=tex2(x,y,a,b,c,true);r.bl.push({t,f:fbo(t),w:x,h:y});x>>=1;y>>=1}}
function full(f,w,h){gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,w,h);gl.drawArrays(gl.TRIANGLES,0,3)}

// ---- static world -----------------------------------------------------------
E.inst=[];
function place(name,x,y,z,yaw=0,o={}){const m=E.mesh[name];if(!m)throw Error('mesh '+name);const s=o.s||1,M=M4.mul(M4.tr(x,y,z),M4.ry(yaw));if(s!==1)for(let i=0;i<12;i++)M[i]*=s;const c=m.min.map((v,i)=>(v+m.max[i])/2),r=Math.hypot(...m.min.map((v,i)=>m.max[i]-v))/2*s;
  const it={m,name,M,c:M4.pt(M,c),r,sign:o.sign??Math.floor(rnd(8)),far:o.far||null,v:o.v||[1,1,1],lod:o.lod||55,cast:o.cast!==false,hide:false,dyn:!!o.dyn,x,y,z,yaw};E.inst.push(it);return it}
function inFrustum(p,c,r){for(let i=0;i<5;i++){const q=p[i];if(q[0]*c[0]+q[1]*c[1]+q[2]*c[2]+q[3]<-r)return false}return true}
function frustum(m){const r=i=>[m[i],m[4+i],m[8+i],m[12+i]],w=r(3);return[[0,1],[0,-1],[1,1],[1,-1],[2,1]].map(([i,s])=>{const a=r(i),p=w.map((v,k)=>v+s*a[k]),l=Math.hypot(p[0],p[1],p[2]);return p.map(v=>v/l)})}
function drawInst(u,it,lo){gl.uniformMatrix4fv(u.uM,false,it.M);if(u.uSign)gl.uniform1f(u.uSign,it.sign);if(u.uVar)gl.uniform3fv(u.uVar,it.v);gl.bindVertexArray(it.m.vao);const n=lo&&it.m.lo?it.m.lo:it.m.n;gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,it.m.off);E.tris+=n/3}
function lightMatrix(c,w,h,n,f){const s=E.sun,z=s,x=norm([z[2],0,-z[0]]),y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];const d=v=>v[0]*c[0]+v[1]*c[1]+v[2]*c[2];const V=new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-d(x),-d(y),-d(z),1]);return M4.mul(M4.ortho(w,h,n,f),V)}
E.shC=[0,-4,-46];
function renderStaticShadow(){const m=E.shS,C=E.shC;m.m=lightMatrix(C,58,46,-150,150);gl.bindFramebuffer(gl.FRAMEBUFFER,m.f);gl.viewport(0,0,m.n,m.n);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.CULL_FACE);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);const u=use('depth');gl.uniformMatrix4fv(u.uVP,false,m.m);for(const i of E.inst)if(i.cast&&!i.dyn&&!i.hide&&Math.hypot(i.c[0]-C[0],i.c[2]-C[2])-i.r<78)drawInst(u,i,i.r<30||E.qk==='low');if(E.xs)E.xs(m.m,C);gl.disable(gl.POLYGON_OFFSET_FILL)}

// While you run, the next shadow map is drawn into a spare one, a few buildings a frame, and swapped in when it is whole: no hitch
let shJob=null;
function shadowAhead(){const J=shJob;if(!J)return;let m=E.shB;if(!m||m.n!==E.shS.n){if(m){gl.deleteTexture(m.t);gl.deleteFramebuffer(m.f)}m=E.shB=shadowMap(E.shS.n)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,m.f);gl.viewport(0,0,m.n,m.n);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
  if(!J.L){m.m=lightMatrix(J.C,58,46,-150,150);gl.clear(gl.DEPTH_BUFFER_BIT);J.L=E.inst.filter(i=>i.cast&&!i.dyn&&!i.hide&&Math.hypot(i.c[0]-J.C[0],i.c[2]-J.C[2])-i.r<78);J.i=0}
  gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);const u=use('depth');gl.uniformMatrix4fv(u.uVP,false,m.m);let t=0;while(J.i<J.L.length&&t<16000){const i=J.L[J.i++],lo=i.r<30||E.qk==='low';drawInst(u,i,lo);t+=(lo&&i.m.lo?i.m.lo:i.m.n)/3}if(E.xs&&J.i>=J.L.length)E.xs(m.m,J.C);gl.disable(gl.POLYGON_OFFSET_FILL);
  if(J.i>=J.L.length){E.shB=E.shS;E.shS=m;shJob=null}}

// ---- dynamic instanced quads (particles, decals) -----------------------------
function quadBuf(max){const a=gl.createVertexArray(),b=gl.createBuffer(),d=new Float32Array(max*12);gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(i,1)}gl.bindVertexArray(null);return{a,b,d,max,n:0}}
function drawQuads(q){if(!q.n)return;gl.bindVertexArray(q.a);gl.bindBuffer(gl.ARRAY_BUFFER,q.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,q.d.subarray(0,q.n*12));gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,q.n)}

const PRESET={lite:{name:'Lite (iPhone, small phones)',scale:.9,msaa:0,atmos:false,tex:256,ss:1024,sd:512,pcf:0,lodk:.32,dpr:1.25,max:8,cull:.034,grass:.15,gd:24},low:{name:'Low',scale:.62,msaa:0,atmos:false,tex:512,ss:2048,sd:512,pcf:0,lodk:.5,dpr:1.5,max:9,cull:.026,grass:.3,gd:34},medium:{name:'Medium',scale:.85,msaa:0,atmos:true,tex:512,ss:2048,sd:1024,pcf:0,lodk:.62,dpr:1.75,max:12,cull:.021,grass:.6,gd:46},high:{name:'High',scale:1,msaa:4,atmos:true,tex:1024,ss:4096,sd:1024,pcf:1,dpr:1.5,max:16,cull:.009,grass:1,gd:70},real:{name:'Realistic',scale:1,msaa:4,atmos:true,tex:1024,ss:4096,sd:2048,pcf:1,dpr:1.5,max:16,cull:.009,grass:1,gd:80,mir:.5,sh:2,fog:22},ultra:{name:'Ultra',scale:1,msaa:4,atmos:true,tex:1024,ss:4096,sd:2048,pcf:1,dpr:2.5,max:18,cull:.007,grass:1,gd:85}};
function setQuality(k){E.qk=k;const n=E.lite?'lite':k==='auto'?autoLook():k,q=E.q=preset(n);if(!E.lite){E.real=n==='real';P=E.real?PR:PN;if(!P.world)compileAll()}if(k==='auto'&&!E.lite&&store.get('slook')!==n){store.set('slook',n);store.set('step',0)} /* speed cuts learned on one look do not carry over to another */q.ss=Math.min(q.ss,gl.getParameter(gl.MAX_TEXTURE_SIZE));E.dyn=1;if(E.texSize!==q.tex){makeTextures(q.tex);E.texSize=q.tex}for(const s of[E.shS,E.shD])if(s){gl.deleteTexture(s.t);gl.deleteFramebuffer(s.f)}if(E.shB){gl.deleteTexture(E.shB.t);gl.deleteFramebuffer(E.shB.f);E.shB=null}shJob=null;E.shS=shadowMap(q.ss);E.shD=shadowMap(q.sd);E.shadowDirty=true;applySteps(k==='auto'?store.get(E.lite?'lstep':'step',0):0)}
function resize(force){const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,E.q.dpr);const cw=Math.max(2,Math.round(w*d)),ch=Math.max(2,Math.round(h*d));if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;force=true}
  const s=E.q.scale*E.dyn,rw=Math.max(64,Math.round(cw*s/2)*2),rh=Math.max(64,Math.round(ch*s/2)*2);if(force||!E.rt||E.rt.w!==rw||E.rt.h!==rh)targets(rw,rh)}
function initEngine(){if(!gl)throw Error('This browser has no WebGL2, which the game needs.');E.hdr=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));gl.getExtension('OES_texture_float_linear');E.nov=gl.createVertexArray();if(E.hdr&&gl.getExtension('EXT_color_buffer_float')){const t=tex2(4,4,gl.R11F_G11F_B10F,gl.RGB,gl.UNSIGNED_INT_10F_11F_11F_REV,true),f=fbo(t);E.r11=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);gl.deleteTexture(t)}if(!E.lite)compileAll();E.sun=norm([-.52,.33,.79]);E.sunC=[2.75,1.86,1.10];E.time=0;E.lp=new Float32Array(32);E.lc=new Float32Array(24);E.night=0;E.parts=quadBuf(1000);E.flash=quadBuf(24);E.dec=quadBuf(160)}

// ---- frame -------------------------------------------------------------------
// f: {cam, zombies:[{bones,pal,seed,mesh}], gun:{vp,body,mag,hands:[[mesh,m]],cut}, casings, post}
// everything solid, seen by camera c. j: 1 for the picture itself, less for the coarser one in a mirror
function drawSolid(f,c,fr,j){const q=E.q;
  let u=use('world');lightUniforms(u);const L=[],k=(c.zoom||1)*j;for(const i of E.vis||E.inst){if(i.hide||!inFrustum(fr,i.c,i.r))continue;i.d=Math.hypot(i.c[0]-c.pos[0],i.c[1]-c.pos[1],i.c[2]-c.pos[2])-i.r;if(i.r/(Math.max(i.d,0)+1)*k<q.cull)continue;L.push(i)}L.sort((a,b)=>a.d-b.d);const ls=k*(q.lodk||1.5);E.draws=L.length;for(const i of L){if(i.far&&i.d>i.lod*ls){gl.uniformMatrix4fv(u.uM,false,i.far.M);gl.uniform3fv(u.uVar,i.v);gl.bindVertexArray(i.far.m.vao);gl.drawElements(gl.TRIANGLES,i.far.m.n,gl.UNSIGNED_SHORT,i.far.m.off);E.tris+=i.far.m.n/3}else drawInst(u,i,i.d>i.lod*ls)}
  if(j===1)for(const s of f.casings){gl.uniformMatrix4fv(u.uM,false,s.M);gl.uniform3f(u.uVar,1,1,1);const m=E.mesh.Casing;gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0)}
  if(E.xw)E.xw(fr,c,k); /* a map may draw its own things here (kanpur.js); xs and xd are the same for the two shadow passes */
  u=use('skin');lightUniforms(u);gl.uniform1f(u.uLScale,1);gl.uniform4f(u.uCut,0,0,0,1);for(const z of f.zombies){if(!inFrustum(fr,[z.x,z.y+.9,z.z],1.4)||j<1&&Math.hypot(z.x-c.pos[0],z.z-c.pos[2])>32)continue;gl.uniform4fv(u.uB,z.bones);gl.uniform3fv(u.uPal,z.pal);gl.uniform4fv(u.uSeed,z.seed);gl.uniform4fv(u.uRim,z.rim||NORIM);const D=Math.hypot(z.x-c.pos[0],z.z-c.pos[2])/k,h=D>(z.civ?E.lite?4.5:q.lodk?9:16:E.lite?8:q.lodk?15:26)&&z.mesh.lo||z.mesh;gl.bindVertexArray(h.vao);gl.drawElements(gl.TRIANGLES,h.n,gl.UNSIGNED_INT,0);E.tris+=h.n/3}
  {let on=false;for(const z of f.zombies){if(!z.gunM||!inFrustum(fr,[z.x,z.y+.9,z.z],1.6))continue;const D=Math.hypot(z.x-c.pos[0],z.z-c.pos[2])/k;if(D>(j<1?70:150))continue;if(!on){u=use('gun');lightUniforms(u);gl.uniform4f(u.uCut,0,0,0,1);gl.uniform3f(u.uTint,1,1,1);on=true}gl.uniformMatrix4fv(u.uM,false,z.gunM);const n=D>22?E.gun.lo:E.gun.n;gl.bindVertexArray(E.gun.vao);gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,0);gl.bindVertexArray(E.mag.vao);gl.drawElements(gl.TRIANGLES,E.mag.n,gl.UNSIGNED_SHORT,0);E.tris+=n/3}}
  if(E.grass&&q.grass){u=use('grass');lightUniforms(u);for(const g of E.grass){const d=Math.hypot(g.x-c.pos[0],g.z-c.pos[2])-g.r;if(d>q.gd*(j<1?.4:1)*Math.sqrt(k)||!inFrustum(fr,[g.x,.5,g.z],g.r+1))continue;const n=Math.floor(g.n*q.grass*(d<14?1:d<30?.6:.35));gl.bindVertexArray(g.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,d<22?24:12,n);E.tris+=n*4}}}
function drawSky(){if(E.below)return;gl.bindVertexArray(E.nov);gl.depthFunc(gl.LEQUAL);const u=use('sky');lightUniforms(u);gl.drawArrays(gl.TRIANGLES,0,3)}
function drawBanks(f){if(f.banks&&f.banks.length){gl.bindVertexArray(E.nov);const u=use('zone');lightUniforms(u);for(const b of f.banks){gl.uniform4f(u.uZ,b.x,b.z,b.crown?.42:1.25,b.y+10);gl.drawArrays(gl.TRIANGLE_STRIP,0,194)}}}
function renderFrame(f){const q=E.q,r=E.rt,c=E.cam=f.cam;E.tris=0;
  {const fw=[-c.R[2][0],-c.R[2][2]],l=Math.hypot(...fw)||1,X=c.pos[0]+fw[0]/l*22,Z=c.pos[2]+fw[1]/l*22;const far=Math.hypot(X-E.shC[0],Z-E.shC[2]);if(far>17&&(!shJob||far>45)){E.shC=[Math.round(X),-4,Math.round(Z)];if(far>45)E.shadowDirty=true;else shJob={C:E.shC}}}
  if(E.shadowDirty){E.shadowDirty=false;shJob=null;renderStaticShadow()}
  bindTex(0,gl.TEXTURE_2D,null);bindTex(1,gl.TEXTURE_2D,null);shadowAhead();
  // moving casters
  {const s=E.shD,fw=[-c.R[2][0],0,-c.R[2][2]];s.m=lightMatrix([c.pos[0]+fw[0]*11,c.pos[1]-1,c.pos[2]+fw[2]*11],19,15,-60,60);gl.bindFramebuffer(gl.FRAMEBUFFER,s.f);gl.viewport(0,0,s.n,s.n);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);
    let u=use('skinD');gl.uniformMatrix4fv(u.uVP,false,s.m);for(const z of f.zombies){if(Math.hypot(z.x-c.pos[0],z.z-c.pos[2])>32)continue;gl.uniform4fv(u.uB,z.bones);gl.bindVertexArray(z.mesh.vao);const h=z.mesh.lo||z.mesh;gl.bindVertexArray(h.vao);gl.drawElements(gl.TRIANGLES,h.n,gl.UNSIGNED_INT,0)}
    u=use('depth');gl.uniformMatrix4fv(u.uVP,false,s.m);for(const i of E.inst)if(i.dyn&&!i.hide&&Math.abs(i.x-c.pos[0])+Math.abs(i.z-c.pos[2])<30)drawInst(u,i);if(E.xd)E.xd(s.m,c.pos);gl.disable(gl.POLYGON_OFFSET_FILL)}
  bindTex(0,gl.TEXTURE_2D,E.shS.t);bindTex(1,gl.TEXTURE_2D,E.shD.t);bindTex(2,gl.TEXTURE_2D_ARRAY,E.ta);bindTex(3,gl.TEXTURE_2D_ARRAY,E.tb);bindTex(4,gl.TEXTURE_2D,E.matTex);bindTex(5,gl.TEXTURE_2D,E.sign);bindTex(6,gl.TEXTURE_2D,E.gunTex);
  const fr=frustum(c.vp),riv=E.real&&seesRiver(c,fr);if(E.real){bindTex(16,gl.TEXTURE_2D,E.shS.t);bindTex(17,gl.TEXTURE_2D,E.shD.t);RQ[0]=q.sh;realMirror(f,c,riv)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,r.ms||r.f);gl.viewport(0,0,r.w,r.h);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);gl.depthRange(.05,1);
  let u;
  // gun first: fills depth, saves overdraw
  if(f.gun&&!f.gun.hide){const g=f.gun;gl.depthRange(0,.02);u=use('gun');lightUniforms(u);gl.uniformMatrix4fv(u.uVP,false,g.vp);gl.uniform4fv(u.uCut,g.cut);gl.uniform3fv(u.uTint,E.tint||[1,1,1]);gl.uniformMatrix4fv(u.uM,false,g.body);gl.bindVertexArray(E.gun.vao);gl.drawElements(gl.TRIANGLES,E.gun.n,gl.UNSIGNED_SHORT,0);if(g.mag){gl.uniformMatrix4fv(u.uM,false,g.mag);gl.bindVertexArray(E.mag.vao);gl.drawElements(gl.TRIANGLES,E.mag.n,gl.UNSIGNED_SHORT,0)}
    u=use('skin');lightUniforms(u);gl.uniformMatrix4fv(u.uVP,false,g.vp);gl.uniform1f(u.uLScale,.028);gl.uniform4f(u.uRim,0,0,0,0);gl.uniform4fv(u.uCut,g.cut);gl.uniform3fv(u.uPal,[.13,.115,.075,.075,.07,.05,.035,.034,.030,.02,.02,.02]);gl.uniform4f(u.uSeed,.2,.7,0,.12);const B=new Float32Array(204);for(const[m,M]of g.hands){for(let i=0;i<3;i++)for(let k=0;k<4;k++)B[i*4+k]=M[k*4+i];gl.uniform4fv(u.uB,B);gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)}
    gl.depthRange(.05,1)}
  drawSolid(f,c,fr,1);
  if(!E.below){if(E.real&&riv)realCopy(r);gl.bindVertexArray(E.nov);u=use('water');lightUniforms(u);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  drawSky();
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-4);u=use('decal');lightUniforms(u);drawQuads(E.dec);gl.disable(gl.POLYGON_OFFSET_FILL);
  if(f.zone){gl.bindVertexArray(E.nov);u=use('zone');lightUniforms(u);gl.uniform4f(u.uZ,f.zone.x,f.zone.z,Math.max(f.zone.radius,.1),f.zone.low?-1:0);gl.drawArrays(gl.TRIANGLE_STRIP,0,194)}
  drawBanks(f);
  u=use('part');lightUniforms(u);gl.uniform3fv(u.uR,c.R[0]);gl.uniform3fv(u.uU,c.R[1]);drawQuads(E.parts);
  if(E.flash.n&&f.gun){gl.depthRange(0,.02);gl.uniformMatrix4fv(u.uVP,false,f.gun.vp);gl.disable(gl.DEPTH_TEST);drawQuads(E.flash);gl.enable(gl.DEPTH_TEST);gl.depthRange(.05,1)}
  gl.depthMask(true);gl.disable(gl.BLEND);gl.depthRange(0,1);
  if(r.ms){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,r.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,r.f);gl.blitFramebuffer(0,0,r.w,r.h,0,0,r.w,r.h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST)}
  gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(E.nov);
  if(E.real)realAir(r,c);else if(q.atmos){u=use('atmos');lightUniforms(u);gl.uniformMatrix4fv(u.uIVP,false,c.ivpD);gl.uniform2f(u.uRes,r.aw,r.ah);bindTex(10,gl.TEXTURE_2D,r.dep);full(r.fa,r.aw,r.ah);bindTex(9,gl.TEXTURE_2D,r.at)}
  u=use('down');let src=r.col;r.bl.forEach((b,i)=>{bindTex(11,gl.TEXTURE_2D,src);gl.uniform2f(u.uRes,b.w,b.h);gl.uniform1f(u.uK,(i===0&&!(f.post.lens[0]>0))?1:i===1&&f.post.lens[0]>0?0:0);full(b.f,b.w,b.h);src=b.t});
  u=use('up');gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=r.bl.length-1;i>0;i--){if(f.post.lens[0]>0)gl.blendFunc(gl.CONSTANT_ALPHA,gl.CONSTANT_ALPHA),gl.blendColor(0,0,0,.5);bindTex(11,gl.TEXTURE_2D,r.bl[i].t);gl.uniform2f(u.uRes,r.bl[i-1].w,r.bl[i-1].h);full(r.bl[i-1].f,r.bl[i-1].w,r.bl[i-1].h)}gl.disable(gl.BLEND);
  u=use(E.real?'rpost':'post');if(E.real)lightUniforms(u);bindTex(7,gl.TEXTURE_2D,r.col);bindTex(8,gl.TEXTURE_2D,r.bl[0].t);bindTex(12,gl.TEXTURE_2D,r.bl[2]?r.bl[2].t:r.bl[0].t);const o=f.post;gl.uniform1f(u.uAt,q.atmos?1:0);gl.uniform1f(u.uT,E.time);gl.uniform1f(u.uHurt,o.hurt);gl.uniform1f(u.uLow,o.low);gl.uniform1f(u.uGam,o.gamma);gl.uniform4f(u.uLens,o.lens[0],o.lens[1],0,0);
  if(r.fl){gl.uniform2f(u.uRes,r.w,r.h);full(r.fl,r.w,r.h);u=use('fxaa');bindTex(11,gl.TEXTURE_2D,r.ldr);gl.uniform2f(u.uRes,canvas.width,canvas.height);full(null,canvas.width,canvas.height)}
  else{gl.uniform2f(u.uRes,canvas.width,canvas.height);full(null,canvas.width,canvas.height)}}
