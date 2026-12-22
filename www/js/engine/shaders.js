// All GLSL source, kept in S.
'use strict';

const HEAD =
  '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DArray;precision highp sampler2DShadow;\n';
const SKY = `
uniform vec3 uSun;uniform vec3 uSunC;uniform vec3 uCam;uniform float uT;
vec3 skyCol(vec3 d){float h=max(d.y,0.),s=max(dot(d,uSun),0.);
 vec3 c=mix(vec3(.95,.66,.42),vec3(.60,.60,.58),smoothstep(0.,.22,h));c=mix(c,vec3(.20,.33,.52),smoothstep(.1,.75,h));
 c*=.72;c+=vec3(1.,.55,.22)*(pow(s,6.)*.38+pow(s,40.)*.7);if(d.y<0.)c=mix(c,vec3(.20,.15,.10),smoothstep(0.,-.25,d.y));return c;}
vec3 fogIt(vec3 c,vec3 P){vec3 v=P-uCam;float d=length(v);v/=d;float f=1.-exp(-d*.0019-max(d-120.,0.)*.0006);
 return mix(c,skyCol(normalize(vec3(v.x,.03+max(v.y,0.)*.6,v.z))),clamp(f,0.,.97));}
`;
const LIT =
  SKY +
  `
uniform sampler2DShadow uShS,uShD;uniform mat4 uMS,uMD;uniform vec4 uLP[4];uniform vec3 uLC[4];uniform float uHi;
float shadow(vec3 P,vec3 N){vec3 q=P+N*.05;vec4 a=uMS*vec4(q,1.);a.xyz=a.xyz*.5+.5;float s=0.;vec2 t=1.1/vec2(textureSize(uShS,0));
 if(all(greaterThan(a.xyz,vec3(0.)))&&all(lessThan(a.xyz,vec3(1.)))){a.z-=.0006;
  if(uHi>.5){for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(uShS,vec3(a.xy+vec2(i,j)*t,a.z));s/=9.;}
  else s=.25*(texture(uShS,vec3(a.xy+t*vec2(.5,.8),a.z))+texture(uShS,vec3(a.xy+t*vec2(-.8,.5),a.z))+texture(uShS,vec3(a.xy+t*vec2(.8,-.5),a.z))+texture(uShS,vec3(a.xy+t*vec2(-.5,-.8),a.z)));
 vec2 ef=abs(a.xy-.5)*2.;s=mix(s,1.,smoothstep(.88,1.,max(ef.x,ef.y)));}else s=1.;
 vec4 b=uMD*vec4(q,1.);b.xyz=b.xyz*.5+.5;if(all(greaterThan(b.xyz,vec3(0.)))&&all(lessThan(b.xyz,vec3(1.)))){vec2 u=.9/vec2(textureSize(uShD,0));b.z-=.0015;
  s*=.25*(texture(uShD,vec3(b.xy+u,b.z))+texture(uShD,vec3(b.xy-u,b.z))+texture(uShD,vec3(b.xy+vec2(u.x,-u.y),b.z))+texture(uShD,vec3(b.xy+vec2(-u.x,u.y),b.z)));}
 return s;}
vec3 shade(vec3 al,float ro,float me,vec3 N,vec3 P,float ao,float wrap){vec3 V=normalize(uCam-P),H=normalize(V+uSun);float nl=dot(N,uSun),nv=max(dot(N,V),.03);
 float sh=nl>-wrap?shadow(P,N):0.;vec3 F0=mix(vec3(.04),al,me),df=al*(1.-me);
 float d=clamp((nl+wrap)/(1.+wrap),0.,1.),a=ro*ro,nh=max(dot(N,H),0.),vh=max(dot(V,H),0.);
 float D=a*a/(3.1416*pow(nh*nh*(a*a-1.)+1.,2.)),k=(ro+1.);k=k*k/8.;float nll=max(nl,0.),G=.25/((nll*(1.-k)+k)*(nv*(1.-k)+k));
 vec3 F=F0+(1.-F0)*pow(1.-vh,5.);vec3 c=uSunC*sh*(df*d/3.1416*2.6+F*min(D*G*nll,14.));
 vec3 am=mix(vec3(.30,.21,.14),vec3(.42,.46,.54),N.y*.5+.5);am+=vec3(.34,.20,.09)*max(dot(N,normalize(vec3(uSun.x,.1,uSun.z))),0.)*.8;
 c+=df*am*ao*.92;
 vec3 R=reflect(-V,N);vec3 fr=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.);c+=skyCol(normalize(mix(R,N,a*.8)))*fr*ao*(1.-ro*.55)*smoothstep(-.35,.25,R.y+.1);
 for(int i=0;i<4;i++){if(uLC[i].r+uLC[i].g<=0.)continue;vec3 L=uLP[i].xyz-P;float r=length(L);L/=r;float at=pow(clamp(1.-pow(r/uLP[i].w,4.),0.,1.),2.)/(r*r+.35);
  c+=uLC[i]*at*(df*max(dot(N,L),0.)*.8+F0*pow(max(dot(N,normalize(L+V)),0.),mix(80.,6.,ro))*.8);}
 return c;}
vec3 bump(vec3 N,vec3 P,vec2 uv,vec2 n){vec3 dx=dFdx(P),dy=dFdy(P);vec2 ux=dFdx(uv),uy=dFdy(uv);vec3 a=cross(dy,N),b=cross(N,dx);vec3 T=a*ux.x+b*uy.x,B=a*ux.y+b*uy.y;
 float m=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));return normalize(T*m*n.x+B*m*n.y+N);}
`;
const S = {};
S.world = [
  `layout(location=0)in vec3 aP;layout(location=1)in float aM;layout(location=2)in vec3 aN;layout(location=3)in vec2 aU;
uniform mat4 uVP,uM;uniform highp sampler2D uMat;uniform float uSign;out vec3 vP,vN;out vec2 vU;flat out vec4 vA;flat out vec4 vB;
void main(){vec4 p=uM*vec4(aP/600.,1.);vP=p.xyz;vN=mat3(uM)*aN;int m=int(aM+.5);vA=texelFetch(uMat,ivec2(m,0),0);vB=texelFetch(uMat,ivec2(m,1),0);vU=aU/1200.;
if(vA.w>19.)vU=vec2(vU.x,(uSign+1.-clamp(vU.y,0.,1.))/16.);gl_Position=uVP*p;}`,
  LIT +
    `in vec3 vP,vN;in vec2 vU;flat in vec4 vA;flat in vec4 vB;uniform sampler2DArray uTA,uTB;uniform sampler2D uSg;uniform vec3 uVar;out vec4 o;
void main(){vec3 N=normalize(vN);if(!gl_FrontFacing&&vB.w>=0.)N=-N;vec3 al;float ro=vB.x,me=vB.y,ao=1.;
if(vA.w>19.){al=texture(uSg,vU).rgb;al*=al;ro=.55;al*=.55+.6*texture(uTB,vec3(vP.xy*.35+vP.z*.35,13.)).b;}
else{vec4 a=texture(uTA,vec3(vU*vB.z,vA.w)),b=texture(uTB,vec3(vU*vB.z,vA.w));vec3 mc=texture(uTB,vec3(vP.xz*.045+vP.y*.031,13.)).rgb;a.rgb*=a.rgb;
 al=mix(a.rgb,vA.rgb*uVar*(a.r*.5+a.g*.35+a.b*.15)*4.,a.a);al*=.68+.62*mc.r;ro=clamp(ro*(.55+.9*b.b),.08,1.);ao=b.a;
 float gr=N.y;if(vB.w>0.){ // ground: damp patches near the river, dust elsewhere
  float w=smoothstep(.50,.62,mc.g+(vP.y<-9.5?.5:0.))*vB.w;al*=1.-.5*w;ro=mix(ro,.16,w*step(.3,gr));b.xy=mix(b.xy,vec2(.5),w*.75);
 }else{al*=mix(.62,1.,smoothstep(-.05,.9,vP.y+mc.b*.5))*(gr<.4?1.:.92);}
 if(vB.w>=0.)N=bump(N,vP,vU,(b.xy*2.-1.)*1.25);else al*=.55+.75*fract(sin(dot(floor(vU*3.),vec2(12.9,78.2)))*437.5);}
vec3 c=shade(al,ro,me,N,vP,ao,vB.w<0.?.45:0.);o=vec4(fogIt(c,vP),1.);}`,
];
S.depth = [
  `layout(location=0)in vec3 aP;uniform mat4 uVP,uM;void main(){gl_Position=uVP*uM*vec4(aP/600.,1.);}`,
  `void main(){}`,
];
const SKIN = `layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aB;layout(location=3)in vec4 aW;layout(location=4)in vec4 aC;layout(location=5)in vec2 aE;
uniform vec4 uB[51];uniform mat4 uVP;mat4x3 bm(int i){return transpose(mat3x4(uB[i*3],uB[i*3+1],uB[i*3+2]));}
mat4x3 sk(){ivec4 b=ivec4(aB+.5);vec4 w=aW/dot(aW,vec4(1.));return bm(b.x)*w.x+bm(b.y)*w.y+bm(b.z)*w.z+bm(b.w)*w.w;}\n`;
S.skin = [
  SKIN +
    `out vec3 vP,vN,vL,vLN;out vec4 vC;out vec2 vE;void main(){mat4x3 m=sk();vP=m*vec4(aP,1.);vN=mat3(m)*aN;vL=aP;vLN=aN;vC=aC;vE=aE;gl_Position=uVP*vec4(vP,1.);}`,
  LIT +
    `in vec3 vP,vN,vL,vLN;in vec4 vC;in vec2 vE;uniform sampler2DArray uTA,uTB;uniform vec3 uPal[4];uniform vec4 uSeed;uniform vec4 uCut;uniform vec4 uRim;uniform float uLScale;out vec4 o;
void main(){if(uCut.z>0.&&length((gl_FragCoord.xy-uCut.xy)/uCut.w)<uCut.z)discard;vec3 N=normalize(vN),w=abs(normalize(vLN));w=pow(w,vec3(4.));w/=w.x+w.y+w.z;vec3 q=vL*uLScale;
 float m=max(max(vC.x,vC.y),max(vC.z,vC.w));int id=vC.x>=m?0:vC.y>=m?1:vC.z>=m?2:3;float ly=id==0?12.:9.;float s=id==0?1.6:1.1;
 vec4 a=texture(uTA,vec3(q.zy*s,ly))*w.x+texture(uTA,vec3(q.xz*s,ly))*w.y+texture(uTA,vec3(q.xy*s,ly))*w.z;
 vec4 b=texture(uTB,vec3(q.zy*s,ly))*w.x+texture(uTB,vec3(q.xz*s,ly))*w.y+texture(uTB,vec3(q.xy*s,ly))*w.z;
 vec3 n1=texture(uTB,vec3(q.xy*.42+uSeed.xy,13.)).rgb,n2=texture(uTB,vec3(q.zy*1.7+q.x*.6+uSeed.yx,13.)).rgb;
 vec3 al=uPal[id]*(a.g*a.g*4.);float ro=id==0?.52:.85;if(id==0){al*=mix(vec3(1.),vec3(.62,.72,.62),smoothstep(.45,.7,n1.r));al=mix(al,vec3(.17,.05,.045),smoothstep(.66,.76,n2.g)*.6*uSeed.w);}
 float dirt=smoothstep(.42,.66,n1.g);al=mix(al,vec3(.10,.075,.05),dirt*.55*uSeed.w);
 float bl=smoothstep(.62,.72,n2.r+(id==1?.03:id==0?-.03:-.05))*uSeed.w;al=mix(al,vec3(.05,.010,.007),bl*.8);ro=mix(ro,.32,bl*.7);
 vec2 g=(b.xy*2.-1.)*(id==0?.5:.9);vec3 T=normalize(cross(N,vec3(.13,1.,.21))),B=cross(N,T);N=normalize(N+T*g.x+B*g.y);
 vec3 c=shade(al,ro,0.,N,vP,vE.x,id==0?.25:.08);if(id==0)c+=uSunC*al*vec3(1.,.25,.12)*.12*pow(max(dot(normalize(vP-uCam),uSun),0.),3.);
 c=mix(c,vec3(.62,.56,.40)*uSeed.z,vE.y*.9);if(uRim.a>0.){vec3 V=uCam-vP;float D=length(V);V/=D;float f=smoothstep(6.,38.,D),r=pow(1.-max(dot(N,V),0.),2.2);c=c*(1.+.35*f*min(uRim.a,1.))+uRim.rgb*uRim.a*(r*mix(.30,.85,f)+.10*f);c=mix(fogIt(c,vP),c,clamp(uRim.a*.65,0.,.85));o=vec4(c,1.);return;}o=vec4(fogIt(c,vP),1.);}`,
];
S.skinD = [SKIN + `void main(){gl_Position=uVP*vec4(sk()*vec4(aP,1.),1.);}`, `void main(){}`];
S.gun = [
  `layout(location=0)in vec3 aP;layout(location=2)in vec3 aN;layout(location=3)in vec2 aU;uniform mat4 uVP,uM;out vec3 vP,vN;out vec2 vU;
void main(){vec4 p=uM*vec4(aP/800.,1.);vP=p.xyz;vN=mat3(uM)*aN;vU=vec2(aU.x,1.-aU.y);gl_Position=uVP*p;}`,
  LIT +
    `in vec3 vP,vN;in vec2 vU;uniform sampler2D uTex;uniform sampler2DArray uTB;uniform vec4 uCut;uniform vec3 uTint;out vec4 o;
void main(){if(uCut.z>0.&&length((gl_FragCoord.xy-uCut.xy)/uCut.w)<uCut.z)discard;
 vec3 t=texture(uTex,vU).rgb;float l=dot(t,vec3(.33));float dl=l*2.2;vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;
 vec3 dx=dFdx(vP),dy=dFdy(vP),r1=cross(dy,N),r2=cross(N,dx);float dt=dot(dx,r1);vec3 g=sign(dt)*(dFdx(dl)*r1+dFdy(dl)*r2)*.00045;N=normalize(abs(dt)*N-g);
 float sat=max(t.r,max(t.g,t.b))-min(t.r,min(t.g,t.b));vec3 al=t*t*1.35;float me=mix(.75,.05,smoothstep(.10,.2,sat));
 float sm=texture(uTB,vec3(vU*7.,13.)).g;float ro=clamp(mix(.66,.42,smoothstep(.2,.8,l))+(sm-.5)*.35,.34,.9);al=mix(al,al*1.7+.012,me)*uTint;
 o=vec4(shade(al,ro,me,N,vP,.8,0.),1.);}`,
];
const QUAD = `void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;`;
S.sky = [
  `uniform mat4 uIVP;out vec3 vD;` +
    QUAD +
    `vec4 a=uIVP*vec4(p,1.,1.),b=uIVP*vec4(p,-1.,1.);vD=a.xyz/a.w-b.xyz/b.w;gl_Position=vec4(p,.99999,1.);}`,
  SKY +
    `in vec3 vD;uniform sampler2DArray uTB;out vec4 o;void main(){vec3 d=normalize(vD),c=skyCol(d);if(d.y>.005){vec2 u=d.xz/(d.y+.12)*.09+uT*.0006;float n=texture(uTB,vec3(u,13.)).r*.62+texture(uTB,vec3(u*2.7+.3,13.)).g*.38;
 float k=smoothstep(.50,.72,n)*smoothstep(.01,.2,d.y);float s=pow(max(dot(d,uSun),0.),4.);c=mix(c,mix(vec3(.78,.56,.42),vec3(1.5,.95,.55),s)*.9,k*.62);}
 float s=dot(d,uSun);c+=vec3(9.,6.2,3.4)*smoothstep(.99965,.9998,s);o=vec4(c,1.);}`,
];
S.water = [
  `uniform mat4 uVP;uniform vec3 uCam;out vec3 vP;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1);vP=vec3(p.x*1200.-600.,-12.05,-9.+p.y*900.);gl_Position=uVP*vec4(vP,1.);}`,
  SKY +
    `in vec3 vP;uniform sampler2DArray uTB;out vec4 o;vec2 w(vec2 p,float l){return texture(uTB,vec3(p,l)).rg-.5;}
void main(){vec3 v=vP-uCam;float d=length(v);v/=d;vec2 p=vP.xz;float f=1./(1.+d*.012);
 vec2 n=(texture(uTB,vec3(p*.05+uT*vec2(.006,.011),14.)).rg-.5)*1.5+(texture(uTB,vec3(p.yx*.13+uT*vec2(-.017,.012),14.)).rg-.5)+(texture(uTB,vec3(p*.37+uT*vec2(.03,-.02),14.)).rg-.5)*.6*f;
 vec3 N=normalize(vec3(n.x*.34,1.,n.y*.34));vec3 R=reflect(v,N);R.y=abs(R.y);float fr=.03+.97*pow(1.-max(dot(-v,N),0.),5.);
 vec3 c=mix(vec3(.075,.085,.055),skyCol(R)*.95,clamp(fr*1.25+.05,0.,1.));float s=max(dot(R,uSun),0.);c+=vec3(1.,.66,.34)*(pow(s,500.)*22.+pow(s,60.)*.8);
 float e=smoothstep(-3.5,-6.6,p.y+n.x*1.5);c=mix(c,vec3(.34,.30,.22),e*.5);o=vec4(fogIt(c,vP),1.);}`,
];
S.grass = [
  `layout(location=0)in vec4 aP;layout(location=1)in vec4 aC;layout(location=2)in vec4 aD;uniform mat4 uVP;uniform float uT;uniform vec3 uCam;out vec3 vP;out vec3 vC;out float vH;
void main(){int k=gl_VertexID/6,c=gl_VertexID%6;vec2 q=c==0?vec2(-1,0):c==1||c==3?vec2(1,0):c==2||c==5?vec2(-.55,.6):vec2(.55,.6);if(c==4)q=vec2(0.,1.);float a=aP.w+float(k)*1.9;vec2 d=vec2(cos(a),sin(a)),s=vec2(-d.y,d.x);
 float h=q.y*aC.w*(.7+.3*fract(float(k)*.37+aP.w)),b=h*h*(.35+.12*float(k));float w=sin(uT*1.7+aP.x*.35+aP.z*.22)*.10+sin(uT*3.1+aP.x*1.3)*.035;vec3 p=aP.xyz+vec3(d.x*(float(k)*.055+b)+s.x*q.x*.028+w*h,h,d.y*(float(k)*.055+b)+s.y*q.x*.028+w*h*.6);
 vP=p;vH=q.y;vC=aC.rgb;gl_Position=uVP*vec4(p,1.);}`,
  LIT +
    `in vec3 vP;in vec3 vC;in float vH;out vec4 o;void main(){vec3 N=normalize(vec3(uSun.x*.35,1.,uSun.z*.35));float s=shadow(vP,vec3(0.,1.,0.));vec3 v=normalize(vP-uCam);vec3 al=vC*mix(.35,1.15,vH);
 vec3 c=al*(uSunC*s*(.62+.9*pow(max(dot(v,uSun),0.),4.))+vec3(.40,.40,.42)*mix(.35,1.,vH));for(int i=0;i<4;i++){vec3 L=uLP[i].xyz-vP;float r=length(L);c+=uLC[i]*al*.6*pow(clamp(1.-r/max(uLP[i].w,.01),0.,1.),2.)/(r*r+.5);}o=vec4(fogIt(c,vP),1.);}`,
];
S.zone = [
  `uniform mat4 uVP;uniform vec4 uZ;out vec3 vP;out vec2 vU;void main(){int i=gl_VertexID/2,j=gl_VertexID%2;float a=float(i)/96.*6.28318;vP=vec3(uZ.x+cos(a)*uZ.z,uZ.w>.5?uZ.w-10.+float(j)*(uZ.z<.8?26.:13.):float(j)*75.-15.,uZ.y+sin(a)*uZ.z);vU=vec2(a*uZ.z,vP.y);gl_Position=uVP*vec4(vP,1.);}`,
  `uniform vec3 uCam;uniform float uT;uniform vec4 uZ;uniform sampler2DArray uTB;in vec3 vP;in vec2 vU;out vec4 o;void main(){if(uZ.w>.5){float h=(vP.y-(uZ.w-10.))/(uZ.z<.8?26.:13.);float g=pow(1.-h,1.8)*(uZ.z<.8?.5:.16)*smoothstep(1.5,5.,length(vP-uCam))*(.8+.2*sin(uT*3.+vP.y*2.));o=vec4(vec3(2.4,1.45,.35)*g,g*.25);return;}float n=texture(uTB,vec3(vU*.045+vec2(uT*.012,-uT*.03),13.)).r,m=texture(uTB,vec3(vU*.13+vec2(-uT*.02,-uT*.05),13.)).g;float d=length(vP-uCam);
 float a=smoothstep(.42,.75,n*.6+m*.4)*.55+.13;if(uZ.w<-.5)a*=smoothstep(7.,1.,vP.y)*smoothstep(26.,9.,d);a*=smoothstep(60.,5.,vP.y)*smoothstep(.5,7.,d)*mix(1.,.3,smoothstep(25.,120.,d));vec3 c=mix(vec3(.75,.05,.12),vec3(1.7,.32,.16),smoothstep(.5,.8,m));o=vec4(c*a,a*.72);}`,
];
S.part = [
  `layout(location=0)in vec4 aP;layout(location=1)in vec4 aC;layout(location=2)in vec4 aD;uniform mat4 uVP;uniform vec3 uR,uU,uCam;out vec2 vQ;out vec4 vC;flat out vec2 vK;out vec3 vW;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vQ=q;vC=aC;vK=vec2(floor(aD.w),fract(aD.w)*6.2832);vec3 p=aP.xyz;float L=length(aD.xyz);
 if(L>.001){vec3 d=aD.xyz/L,s=normalize(cross(d,uCam-p));p+=d*q.y*L+s*q.x*aP.w;}
 else{float c=cos(vK.y),s=sin(vK.y);vec2 r=vec2(q.x*c-q.y*s,q.x*s+q.y*c)*aP.w;p+=uR*r.x+uU*r.y;}vW=p;gl_Position=uVP*vec4(p,1.);}`,
  SKY +
    `in vec2 vQ;in vec4 vC;flat in vec2 vK;in vec3 vW;uniform sampler2DArray uTB;out vec4 o;void main(){float r=length(vQ);
 if(vK.x<.5){float n=texture(uTB,vec3(vQ*.13+vK.y,13.)).r;float a=smoothstep(1.,.15,r+(n-.5)*1.1)*vC.a;o=vec4(fogIt(vC.rgb,vW)*a,a);}
 else if(vK.x<1.5){float a=exp(-4.*vQ.x*vQ.x)*(1.-vQ.y*vQ.y);o=vec4(vC.rgb*a*vC.a,0.);}
 else if(vK.x<2.5){float an=atan(vQ.y,vQ.x),n=texture(uTB,vec3(vQ*.2+vK.y,13.)).g;float st=.45+.55*pow(abs(cos(an*2.5+vK.y)),3.);float a=pow(max(0.,1.-r/st),1.6)*(.5+n)+exp(-r*r*14.);a*=smoothstep(1.,.8,r);o=vec4(vC.rgb*a*vC.a,0.);}
 else{float n=texture(uTB,vec3(vQ*.35+vK.y,13.)).r;float a=smoothstep(.55,.4,r+(n-.5)*1.6)*vC.a*smoothstep(1.,.8,r);o=vec4(fogIt(vC.rgb,vW)*a,a);}}`,
];
S.decal = [
  `layout(location=0)in vec4 aP;layout(location=1)in vec4 aC;layout(location=2)in vec4 aD;uniform mat4 uVP;out vec2 vQ;out vec4 vC;flat out vec2 vK;out vec3 vW;flat out vec3 vN;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vQ=q;vC=aC;vK=vec2(floor(aD.w),fract(aD.w)*6.2832);vec3 n=normalize(aD.xyz),t=normalize(abs(n.y)<.9?cross(n,vec3(0,1,0)):cross(n,vec3(1,0,0))),b=cross(n,t);vN=n;
 float c=cos(vK.y),s=sin(vK.y);vW=aP.xyz+n*.012+(t*(q.x*c-q.y*s)+b*(q.x*s+q.y*c))*aP.w;gl_Position=uVP*vec4(vW,1.);}`,
  LIT +
    `in vec2 vQ;in vec4 vC;flat in vec2 vK;in vec3 vW;flat in vec3 vN;uniform sampler2DArray uTB;out vec4 o;void main(){float r=length(vQ),n=texture(uTB,vec3(vQ*.22+vK.y,13.)).r,a;vec3 al;float ro=.9;
 if(vK.x<.5){float h=smoothstep(.26,.18,r+(n-.5)*.2);a=max(h,smoothstep(.95,.25,r+(n-.5)*1.3)*.62);al=mix(vC.rgb*1.15,vec3(.012),h);}
 else{a=smoothstep(.62,.5,r+(n-.5)*1.9)*smoothstep(1.,.85,r)*.93;al=vec3(.085,.006,.005);ro=.22;}
 a*=vC.a;o=vec4(fogIt(shade(al,ro,0.,vN,vW,1.,0.),vW)*a,a);}`,
];
S.atmos = [
  QUAD + `gl_Position=vec4(p,0.,1.);}`,
  `uniform sampler2D uD;uniform sampler2DShadow uShS;uniform mat4 uIVP,uMS;uniform vec3 uCam,uSun;uniform vec2 uRes;out vec4 o;
vec3 wp(vec2 u){float z=textureLod(uD,u,0.).r;vec4 p=uIVP*vec4(u*2.-1.,z*2.-1.,1.);return p.xyz/p.w;}
void main(){vec2 u=gl_FragCoord.xy/uRes;float z=textureLod(uD,u,0.).r;float dn=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))));
 float gun=step(z,.03);vec3 P=wp(u);if(gun>.5)P=uCam;vec3 v=P-uCam;float L=min(length(v),70.);v=normalize(v+1e-5);float s=0.;
 for(int i=0;i<14;i++){float t=(float(i)+dn)/14.;t=t*t*L;vec4 q=uMS*vec4(uCam+v*t,1.);q.xyz=q.xyz*.5+.5;float l=all(greaterThan(q.xyz,vec3(0.)))&&all(lessThan(q.xyz,vec3(1.)))?texture(uShS,vec3(q.xy,q.z-.001)):1.;s+=l*((float(i)+1.)*2.-1.);}
 s/=196.;float g=.72,m=dot(v,uSun),ph=(1.-g*g)/pow(1.+g*g-2.*g*m,1.5)*.08;float sc=s*(1.-exp(-L*.022))*(ph+.02);
 float ao=1.;if(z<.99995&&gun<.5){float d=length(P-uCam);vec2 e=1./uRes;vec3 a=wp(u+vec2(e.x,0.))-P,b=wp(u-vec2(e.x,0.))-P,c=wp(u+vec2(0.,e.y))-P,f=wp(u-vec2(0.,e.y))-P;
  vec3 N=normalize(cross(dot(a,a)<dot(b,b)?a:-b,dot(c,c)<dot(f,f)?c:-f));float R=.7,k=0.;float pr=clamp(R/d*uRes.y*.75,3.,uRes.y*.18);
  for(int i=0;i<9;i++){float an=float(i)*2.399+dn*6.283,r=sqrt((float(i)+.5)/9.);vec3 q=wp(u+vec2(cos(an),sin(an))*r*pr*e)-P;float l=length(q);k+=max(dot(N,q)/(l+.001)-.12,0.)*smoothstep(R*1.6,R*.3,l);}
  ao=clamp(1.-k/9.*2.1,0.,1.);ao=mix(ao,1.,smoothstep(35.,70.,d));}
 o=vec4(clamp(sc*2.5,0.,1.),ao,0.,1.);}`,
];
S.down = [
  QUAD + `gl_Position=vec4(p,0.,1.);}`,
  `uniform sampler2D uS;uniform vec2 uRes;uniform float uK;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/uRes,e=.5/uRes;vec3 c=(texture(uS,u+e*vec2(1,1)).rgb+texture(uS,u+e*vec2(-1,1)).rgb+texture(uS,u+e*vec2(1,-1)).rgb+texture(uS,u-e).rgb)*.25;c=min(c,vec3(24.));
 if(uK>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.85,2.2,l);}o=vec4(c,1.);}`,
];
S.up = [
  QUAD + `gl_Position=vec4(p,0.,1.);}`,
  `uniform sampler2D uS;uniform vec2 uRes;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/uRes,e=1./uRes;vec3 c=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)c+=texture(uS,u+vec2(i,j)*e).rgb*float((2-abs(i))*(2-abs(j)));o=vec4(c/16.,1.);}`,
];
S.post = [
  QUAD + `gl_Position=vec4(p,0.,1.);}`,
  `uniform sampler2D uC,uBl,uA,uSoft;uniform vec2 uRes;uniform float uAt,uT,uHurt,uLow,uGam;uniform vec4 uLens;out vec4 o;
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
 c+=(fract(sin(dot(gl_FragCoord.xy+fract(uT)*91.,vec2(12.98,78.23)))*43758.5)-.5)*.009;o=vec4(c,dot(c,vec3(.299,.587,.114)));}`,
];
S.fxaa = [
  QUAD + `gl_Position=vec4(p,0.,1.);}`,
  `uniform sampler2D uS;uniform vec2 uRes;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/uRes,e=1./vec2(textureSize(uS,0));vec4 M=texture(uS,u);float a=texture(uS,u+vec2(-e.x,-e.y)).a,b=texture(uS,u+vec2(e.x,-e.y)).a,c=texture(uS,u+vec2(-e.x,e.y)).a,d=texture(uS,u+e).a;
 float lo=min(M.a,min(min(a,b),min(c,d))),hi=max(M.a,max(max(a,b),max(c,d)));vec2 D=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float r=max((a+b+c+d)*.03,.0078),m=1./(min(abs(D.x),abs(D.y))+r);D=clamp(D*m,-8.,8.)*e;
 vec3 A=.5*(texture(uS,u+D*(1./3.-.5)).rgb+texture(uS,u+D*(2./3.-.5)).rgb),B=A*.5+.25*(texture(uS,u-D*.5).rgb+texture(uS,u+D*.5).rgb);float l=dot(B,vec3(.299,.587,.114));vec3 k=(l<lo||l>hi)?A:B;
 vec3 n=(texture(uS,u+vec2(e.x,0.)).rgb+texture(uS,u-vec2(e.x,0.)).rgb+texture(uS,u+vec2(0.,e.y)).rgb+texture(uS,u-vec2(0.,e.y)).rgb)*.25;o=vec4(clamp(k+(M.rgb-n)*.5,0.,1.),1.);}`,
];
// procedural surface textures, drawn once on the GPU: A = colour + paint mask, B = normal, roughness, cavity
S.tex = [
  QUAD + `gl_Position=vec4(p,0.,1.);}`,
  `uniform float uL;uniform float uO;uniform vec2 uRes;out vec4 o;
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
 float d=4.*e;float cv=h-(S(u+vec2(d,0.))+S(u-vec2(d,0.))+S(u+vec2(0.,d))+S(u-vec2(0.,d)))*.25;o=vec4(n.xy*.5+.5,k.y,clamp(.88+cv*2.2,.25,1.));}`,
];
S.blit = [
  QUAD + `gl_Position=vec4(p,0.,1.);}`,
  `uniform sampler2D uS;uniform vec2 uRes;out vec4 o;void main(){o=texture(uS,gl_FragCoord.xy/uRes);}`,
];
