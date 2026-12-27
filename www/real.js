// ---------------------------------------------------------------- real.js: the Realistic look, its extra passes, and the check that says which looks this device can take
'use strict';
// The twelve effects, in the order the shaders know them (uFx[0] to uFx[11]). All are on in Realistic (FXV)
const FXL=[['noise','Procedural noise'],['normal','Normal mapping'],['rough','Roughness maps'],['ao','Ambient occlusion'],['soft','Soft sun shadows'],['sss','Subsurface scattering'],['mirror','Planar reflections'],['caus','Water caustics'],['rim','Fresnel rim light'],['fog','Volumetric fog'],['bloom','Emissive bloom'],['aces','ACES filmic colour']];
const FXI=Object.fromEntries(FXL.map((f,i)=>[f[0],i]));
// n points spread evenly over a disc
const discGL=n=>`vec2[${n}](${Array.from({length:n},(_,i)=>{const r=Math.sqrt((i+.5)/n),a=i*2.399963;return`vec2(${(Math.cos(a)*r).toFixed(4)},${(Math.sin(a)*r).toFixed(4)})`}).join()})`;

// ---- shared by every pass
const RN=`
uniform float uFx[12]; /* the effects, 0 or 1 each, in the order of FXL */
const vec3 LW=vec3(.2126,.7152,.0722);
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float rh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
// noise with its slope: x value, yz slope
vec3 nz(vec2 p){vec2 i=floor(p),f=p-i,u=f*f*(3.-2.*f),d=6.*f*(1.-f);float a=rh(i),b=rh(i+vec2(1.,0.)),c=rh(i+vec2(0.,1.)),e=rh(i+1.),k=a-b-c+e;return vec3(a+(b-a)*u.x+(c-a)*u.y+k*u.x*u.y,d*(vec2(b-a,c-a)+k*u.yx));}
// light that the waves gather: the surface is a sum of waves, and where it bends light together (its curvature) the ground gets bright
vec3 caustic(vec2 p,float dep,float t){p+=.22*vec2(sin(p.y*1.1+t*.6),sin(p.x*1.3-t*.5));float xx=0.,zz=0.,xz=0.;
 for(int i=0;i<7;i++){float f=float(i),a=f*2.399+.4,k=2.3+f*1.25;vec2 d=vec2(cos(a),sin(a));float h=sin(dot(d,p)*k+t*(1.1+.33*f)+f*1.7+1.5*sin(dot(vec2(-d.y,d.x),p)*k*.41-t*.45+f))*(1.-.07*f);xx+=h*d.x*d.x;zz+=h*d.y*d.y;xz+=h*d.x*d.y;}
 vec3 s=clamp(dep,.15,1.6)*.62*vec3(.94,1.,1.07),J=1.+s*(xx+zz)+s*s*(xx*zz-xz*xz);return min(.34/(abs(J)+.10),vec3(3.2));}
`;
// ---- lighting for everything solid. Takes the place of shadow() and shade() in engine.js
const RLIB=RN+`
uniform highp sampler2D uShR,uShE; /* the two shadow maps again, as plain depth */
uniform sampler2D uRf;uniform vec4 uRp; /* the mirror picture; its height, how much of it there is, one over the screen size */
uniform vec4 uRq; /* x how fine the shadows are, 0 to 2. y 1 while the mirror picture itself is drawn. zw the camera's right on the ground */
float gD=0.,gTh=0.,gRm=0.,gWt=0.;vec3 gTr=vec3(1.),gG=vec3(0.,1.,0.); /* share of direct light; how much shines through; rim; standing water; colour of what shines through; the true face */
const vec2 D8[8]=${discGL(8)};
const vec2 D16[16]=${discGL(16)};
// Sun through, with edges that get softer the farther away the thing is that throws the shadow. o: metres, sl: how deep the lit face runs per metre
float soft(sampler2DShadow m,highp sampler2D r,vec3 a,vec2 sl,vec2 um,float rs,float r0,float dz,mat2 q){float z=0.,k=0.;
 for(int i=0;i<8;i++){vec2 o=q*D8[i]*rs;float e=a.z+dot(sl,o)-textureLod(r,a.xy+o*um,0.).r;if(e>0.){z+=e;k+=1.;}}
 if(k<.5)return 1.;float w=clamp(z/k*dz*.021,r0,rs),s=0.;if(k>7.5&&w>=rs*.98)return 0.;
 if(uRq.x>1.5){for(int i=0;i<16;i++){vec2 o=q*D16[i]*w;s+=textureLod(m,vec3(a.xy+o*um,a.z+dot(sl,o)),0.);}return s/16.;}
 for(int i=0;i<8;i++){vec2 o=q*D8[i]*w;s+=textureLod(m,vec3(a.xy+o*um,a.z+dot(sl,o)),0.);}return s/8.;}
float shadow(vec3 P,vec3 N){vec3 q=P+N*.03;vec4 a=uMS*vec4(q,1.);a.xyz=a.xyz*.5+.5;vec4 b=uMD*vec4(q,1.);b.xyz=b.xyz*.5+.5;float s=1.;
 bool ia=all(greaterThan(a.xyz,vec3(0.)))&&all(lessThan(a.xyz,vec3(1.))),ib=all(greaterThan(b.xyz,vec3(0.)))&&all(lessThan(b.xyz,vec3(1.)));
 vec2 ef=abs(a.xy-.5)*2.;float ed=smoothstep(.88,1.,max(ef.x,ef.y));
 if(uRq.x<.5||uFx[4]<.5){vec2 t=1.1/vec2(textureSize(uShS,0)),u=.9/vec2(textureSize(uShD,0));a.z-=.0006;b.z-=.0015;
  if(ia){s=uRq.y>.5?textureLod(uShS,a.xyz,0.):.25*(textureLod(uShS,vec3(a.xy+t*vec2(.5,.8),a.z),0.)+textureLod(uShS,vec3(a.xy+t*vec2(-.8,.5),a.z),0.)+textureLod(uShS,vec3(a.xy+t*vec2(.8,-.5),a.z),0.)+textureLod(uShS,vec3(a.xy+t*vec2(-.5,-.8),a.z),0.));s=mix(s,1.,ed);}
  if(ib&&s>0.&&uRq.y<.5)s*=.25*(textureLod(uShD,vec3(b.xy+u,b.z),0.)+textureLod(uShD,vec3(b.xy-u,b.z),0.)+textureLod(uShD,vec3(b.xy+vec2(u.x,-u.y),b.z),0.)+textureLod(uShD,vec3(b.xy+vec2(-u.x,u.y),b.z),0.));return s;}
 float an=ign(gl_FragCoord.xy)*6.2832,c=cos(an),d=sin(an);mat2 ro=mat2(c,d,-d,c);float iz=1./max(dot(gG,uSun),.14);
 vec2 sl=clamp(vec2(dot(gG,vec3(uMS[0][0],uMS[1][0],uMS[2][0]))*58.,dot(gG,vec3(uMS[0][1],uMS[1][1],uMS[2][1]))*46.)*iz,-3.5,3.5);
 float px=116./float(textureSize(uShS,0).x),py=38./float(textureSize(uShD,0).x);
 if(ia){a.z-=(.05+px*.9)/300.;s=mix(soft(uShS,uShR,a.xyz,sl/300.,1./vec2(116.,92.),.52,px*1.15,300.,ro),1.,ed);}
 if(ib&&s>0.){b.z-=(.035+py*.8)/120.;s*=soft(uShD,uShE,b.xyz,sl/120.,1./vec2(38.,30.),.26,py*1.15,120.,ro);}
 return s;}
// the mirror picture under a flat, level spot. Rough spots see it blurred
vec4 mirr(vec3 P,vec3 N,float ro){float k=uRp.y*uFx[6]*smoothstep(.34,.02,abs(P.y-uRp.x))*smoothstep(.93,.99,gG.y);if(k<=0.)return vec4(0.);
 vec2 n=vec2(dot(N.xz,uRq.zw),dot(N.xz,vec2(-uRq.w,uRq.z)));float d=length(uCam-P);
 return vec4(textureLod(uRf,gl_FragCoord.xy*uRp.zw+n*vec2(.10,.16)/(1.+d*.05),clamp(ro*7.-.35,0.,6.)).rgb,k);}
vec3 shade(vec3 al,float ro,float me,vec3 N,vec3 P,float ao,float wrap){
 vec3 V=normalize(uCam-P),H=normalize(V+uSun),px=dFdx(P),py=dFdy(P),g=cross(px,py);float gl=dot(g,g);gG=gl>1e-30?g*inversesqrt(gl):N;if(dot(gG,N)<0.)gG=-gG;
 float nl=dot(N,uSun),nv=max(dot(N,V),.03);
 // a face that bends inside one pixel gets a wider highlight, or it would sparkle
 vec3 bx=dFdx(N),by=dFdy(N);float r2=ro*ro;r2=mix(r2,sqrt(min(r2*r2+min(.30*(dot(bx,bx)+dot(by,by)),.16),1.)),uFx[2]);ro=sqrt(r2);
 float tk=gTh*uFx[5],sh=nl>-wrap||tk>0.?shadow(P,N):0.;vec3 F0=mix(vec3(.04),al,me),df=al*(1.-me),w3=wrap*mix(vec3(1.),gTr,uFx[5]*step(.001,gTh)); /* red goes deeper into skin than blue */
 vec3 d3=clamp((nl+w3)/(1.+w3),0.,1.);float a=r2,nh=max(dot(N,H),0.),vh=max(dot(V,H),0.),D=a*a/(3.1416*pow(nh*nh*(a*a-1.)+1.,2.)),k=(ro+1.);k=k*k/8.;float nll=max(nl,0.),G=.25/((nll*(1.-k)+k)*(nv*(1.-k)+k));
 vec3 F=F0+(1.-F0)*pow(max(1.-vh,0.),5.),dir=uSunC*sh*(df*d3/3.1416*2.6+F*min(D*G*nll,14.));
 // light that comes through from behind: leaves, cloth, ears and fingers
 if(tk>0.)dir+=uSunC*sh*df*gTr*tk*(1.9*pow(clamp(dot(V,-normalize(uSun+N*.35)),0.,1.),3.)+.5*clamp(.25-nl,0.,1.));
 vec3 am=mix(vec3(.30,.21,.14),vec3(.42,.46,.54),N.y*.5+.5);am+=vec3(.34,.20,.09)*max(dot(N,normalize(vec3(uSun.x,.1,uSun.z))),0.)*.8;
 vec3 c=dir+df*am*ao*.92*mix(vec3(1.),vec3(.16,.19,.27),uNt);
 vec3 R=reflect(-V,N),fr=F0+(max(vec3(1.-ro),F0)-F0)*pow(max(1.-nv,0.),5.),ev=skyCol(normalize(mix(R,N,a*.8)))*smoothstep(-.35,.25,R.y+.1);
 vec4 mr=mirr(P,N,ro);ev=mix(ev,mr.rgb,mr.a);c+=ev*fr*ao*mix(1.-ro*.55,1.,gWt);
 float rm=gRm*uFx[8]*pow(1.-nv,3.4);
 if(rm>0.)c+=rm*mix(vec3(1.),al*2.2,.45)*(skyCol(normalize(vec3(R.x,abs(R.y)+.3,R.z)))*.62*ao+uSunC*max(sh,.12)*.55*pow(clamp(dot(-V,uSun)*.5+.5,0.,1.),4.));
 vec3 lo=vec3(0.);for(int i=0;i<NL;i++){if(uLC[i].r+uLC[i].g<=0.)continue;vec3 L=uLP[i].xyz-P;float r=length(L);L/=r;float at=pow(clamp(1.-pow(r/uLP[i].w,4.),0.,1.),2.)/(r*r+.35),ln=dot(N,L);
  lo+=uLC[i]*at*(df*mix(vec3(max(ln,0.)),clamp((ln+w3)/(1.+w3),0.,1.),step(.001,wrap))*.8+(F0+rm*.5*max(dot(-V,L),0.))*pow(max(dot(N,normalize(L+V)),0.),mix(110.,6.,ro))*mix(1.6,.8,ro));}
 c+=lo;gD=clamp(dot(dir+lo,LW)/max(dot(c,LW),1e-4),0.,1.);return c;}
// what goes into the picture's fourth channel: how much of this light must not be darkened by ambient occlusion
float mask(vec3 c,vec3 e){float l=dot(c,LW);return 1.-(1.-gD)*l/(l+dot(e,LW)+1e-4);}
// fine grain the pictures do not have: three sizes of noise, each gone before it gets smaller than a pixel. q in metres; xy slope, z around 0
vec3 grain(vec2 q,float f){vec2 w=fwidth(q);float px=max(w.x,w.y);vec3 s=vec3(0.);if(uRq.y>.5)return s;for(int i=0;i<3;i++){float k=smoothstep(.55,.16,px*f);if(k<=0.)break;vec3 n=nz(q*f+float(i)*19.7);s+=k*vec3(n.yz*.30,(n.x-.5)*.62);f*=2.63;}return s;}
vec2 flatUV(vec3 p,vec3 n){vec3 a=abs(n);return a.y>.6?p.xz:a.x>a.z?p.zy:p.xy;}
`;
// ---- the passes only Realistic has. QUAD is the engine's full-screen triangle
const WP=`uniform highp sampler2D uD;uniform mat4 uIVP;uniform vec3 uCam;uniform vec2 uRes;
vec3 wp(vec2 u,float z){vec4 p=uIVP*vec4(u*2.-1.,z*2.-1.,1.);return p.xyz/p.w;}
float ld(float z){return 108./(900.06-((z-.05)/.95*2.-1.)*899.94);} /* depth picture -> metres, for makeCam's near .06 and far 900 */
`;
const realPasses=QUAD=>{const V=QUAD+`gl_Position=vec4(p,0.,1.);}`;return{
// ground-truth style ambient occlusion: how far the horizon rises around every spot, in two directions, with room for big and small corners
rao:[V,RN+WP+`uniform vec3 uR,uU;uniform vec4 uAq;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy/uRes;float z=textureLod(uD,u,0.).r;if(z<=.03||z>.99995){o=vec4(1.);return;}vec3 P=wp(u,z),V=uCam-P;float D=length(V);V/=D;vec2 e=1./uRes;
 vec3 a=wp(u+vec2(e.x,0.),textureLod(uD,u+vec2(e.x,0.),0.).r)-P,b=wp(u-vec2(e.x,0.),textureLod(uD,u-vec2(e.x,0.),0.).r)-P,c=wp(u+vec2(0.,e.y),textureLod(uD,u+vec2(0.,e.y),0.).r)-P,f=wp(u-vec2(0.,e.y),textureLod(uD,u-vec2(0.,e.y),0.).r)-P;
 vec3 N=normalize(cross(dot(a,a)<dot(b,b)?a:-b,dot(c,c)<dot(f,f)?c:-f));if(dot(N,V)<0.)N=-N;P+=N*D*.0012;
 float R=1.25,n1=ign(gl_FragCoord.xy),n2=fract(n1*7.13+.37),pr=clamp(R/D*uRes.y*uAq.x,4.,uRes.y*.22),vis=0.;
 for(int s=0;s<2;s++){float ph=(float(s)+n1)*1.5708;vec2 w=vec2(cos(ph),sin(ph));vec3 dr=uR*w.x+uU*w.y,od=dr-dot(dr,V)*V,ax=normalize(cross(od,V)),pn=N-ax*dot(N,ax);float pl=length(pn)+1e-5,cn=clamp(dot(pn,V)/pl,-1.,1.),n=sign(dot(od,pn))*acos(cn);vec2 h=vec2(-1.);
  for(int i=0;i<4;i++){float r=(float(i)+n2)*.25;r=r*r*pr+1.3;vec2 t=w*r*e;
   vec3 q=wp(u+t,textureLod(uD,u+t,0.).r)-P;float l=length(q);h.y=max(h.y,mix(-1.,dot(q,V)/l,smoothstep(R*2.2,R*.5,l)));q=wp(u-t,textureLod(uD,u-t,0.).r)-P;l=length(q);h.x=max(h.x,mix(-1.,dot(q,V)/l,smoothstep(R*2.2,R*.5,l)));}
  float h1=n+max(-acos(clamp(h.x,-1.,1.))-n,-1.5708),h2=n+min(acos(clamp(h.y,-1.,1.))-n,1.5708),sn=sin(n);vis+=pl*.25*((-cos(2.*h1-n)+cn+2.*h1*sn)+(-cos(2.*h2-n)+cn+2.*h2*sn));}
 float ao=clamp(vis*.5,0.,1.);ao=mix(pow(ao,1.25),1.,smoothstep(45.,90.,D));o=vec4(ao);}`],
// light in the air: march towards the pixel, ask the sun's shadow map at every step, thicker low down and in drifting patches
rfog:[V,RN+WP+`uniform sampler2DShadow uShS;uniform highp sampler2DArray uTB;uniform mat4 uMS;uniform vec3 uSun,uSunC;uniform float uT,uNt;uniform vec4 uLP[NL];uniform vec3 uLC[NL];uniform vec4 uAq;out vec4 o;
float hg(float m,float g){return .0796*(1.-g*g)/pow(1.+g*g-2.*g*m,1.5);}
void main(){vec2 u=gl_FragCoord.xy/uRes;float z=textureLod(uD,u,0.).r;if(z<=.03){o=vec4(0.,0.,0.,1.);return;}vec3 v=wp(u,z)-uCam;float L=length(v),dn=ign(gl_FragCoord.xy),m,T=1.,t0=0.;v/=L;L=min(L,uAq.w);m=dot(v,uSun);
 float ph=mix(hg(m,.80),hg(m,-.15),.45);vec3 S=vec3(0.),am=mix(vec3(.36,.33,.31),vec3(.018,.021,.034),uNt)*.62+vec3(.20,.11,.05)*max(m,0.)*(1.-uNt);am*=uAq.x;int n=int(uAq.y);
 for(int i=0;i<n;i++){float q=(float(i)+1.)/float(n),t1=q*sqrt(q)*L,dt=t1-t0;vec3 p=uCam+v*(t0+dt*dn);t0=t1;float h=max(p.y-(p.z>-41.?12.*clamp(-p.z/40.,0.,1.)-12.:0.),0.);
  float nx=textureLod(uTB,vec3(p.xz*.017+uT*vec2(.0035,.0021)+p.y*.013,13.),1.).r*.62+textureLod(uTB,vec3(p.xy*.041+p.z*.023-uT*vec2(.004,.0016),13.),1.).g*.38;
  float de=uAq.z*(exp(-h*.16)*.85+.15)*mix(1.,smoothstep(.22,.80,nx)*2.1,uFx[0]);vec4 a=uMS*vec4(p,1.);a.xyz=a.xyz*.5+.5;float l=all(greaterThan(a.xyz,vec3(0.)))&&all(lessThan(a.xyz,vec3(1.)))?textureLod(uShS,vec3(a.xy,a.z-.0008),0.):1.;
  float e=exp(-de*dt);S+=T*(1.-e)*(uSunC*l*ph*3.1+am);T*=e;}
 // lamps glow in the haze: worked out in one go, without steps
 for(int i=0;i<NL;i++){if(uLC[i].r+uLC[i].g<=0.)continue;vec3 c=uLP[i].xyz-uCam;float b=dot(c,v),d=sqrt(max(dot(c,c)-b*b,.01)),w=max(1.-d*d/(uLP[i].w*uLP[i].w),0.);S+=uLC[i]*w*w*(atan((L-b)/d)+atan(b/d))/d*uAq.z*.20;}
 o=vec4(min(S,vec3(30.)),T);}`],
// takes the grain out of the two half-size pictures without smearing over edges
rblur:[V,WP+`uniform sampler2D uS;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/uRes,e=1./uRes;float z=ld(textureLod(uD,u,0.).r);vec4 s=vec4(0.);float k=0.;for(int i=-1;i<=2;i++)for(int j=-1;j<=2;j++){vec2 q=u+vec2(i,j)*e;float w=1./(.03+abs(ld(textureLod(uD,q,0.).r)-z)/(z*.05+.05));s+=textureLod(uS,q,0.)*w;k+=w;}o=s/k;}`],
// the last step: occlusion, air, bloom, then the film curve
rpost:[V,RN+WP+`uniform sampler2D uC,uBl,uA,uFg,uSoft;uniform float uT,uHurt,uLow,uGam,uNt;uniform vec4 uLens;out vec4 o;
vec3 aces0(vec3 x){x*=.78;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
// the film curve of the Academy (ACES: RRT and sRGB output fitted together), colours go to white the way film does
vec3 aces(vec3 c){c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c;vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.4329510)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
void main(){vec2 u=gl_FragCoord.xy/uRes,c0=u-.5;float asp=uRes.x/uRes.y;vec2 q=vec2(c0.x*asp,c0.y);vec3 c;float am=1.,lr=length(q)/max(uLens.x,.0001);vec2 s=u;bool in_=uLens.x>0.&&lr<1.;
 if(in_){s=.5+c0*(1.-.10*lr*lr*lr*lr);vec2 k=c0*.004*lr*lr;vec4 g=texture(uC,s);am=g.a;c=vec3(texture(uC,s+k).r,g.g,texture(uC,s-k).b);}
 else{vec2 k=c0*dot(c0,c0)*.0015;vec4 g=texture(uC,u);am=g.a;c=vec3(texture(uC,u+k).r,g.g,texture(uC,u-k).b);if(uLens.x>0.)c=mix(c,texture(uSoft,u).rgb*.55+texture(uC,u).rgb*.08,smoothstep(.3,1.,uLens.y)*smoothstep(1.,1.25,lr));}
 // the half-size pictures: of the four texels around, trust those at the same depth
 vec2 hs=vec2(textureSize(uA,0)),b=s*hs-.5,f=fract(b);b=(floor(b)+.5)/hs;float z=ld(textureLod(uD,s,0.).r),k=0.;vec4 fg=vec4(0.);float ao=0.;
 for(int i=0;i<4;i++){vec2 d=vec2(i&1,i>>1),t=b+d/hs;float w=mix(1.-f.x,f.x,d.x)*mix(1.-f.y,f.y,d.y)/(.02+abs(ld(textureLod(uD,t,0.).r)-z)/(z*.06+.05))+1e-5;fg+=textureLod(uFg,t,0.)*w;ao+=textureLod(uA,t,0.).r*w;k+=w;}fg/=k;ao/=k;
 vec3 al=clamp(c*.55,vec3(.02),vec3(.8)),ma=max(vec3(ao),((ao*(2.0404*al-.3324)-(4.7951*al-.6417))*ao+(2.7552*al+.6903))*ao); /* light bounces about in a corner of a bright wall */
 c*=mix(vec3(1.),mix(ma,vec3(1.),clamp(am,0.,1.)*.86),uFx[3]);c=c*fg.a+fg.rgb;
 c+=texture(uBl,s).rgb*uFx[10]*mix(.15,.24,uNt);
 if(in_){c*=smoothstep(1.,.80,lr)*.97;vec2 a=abs(q);float px=1.15/uRes.y;float g=.012;float l=(1.-smoothstep(px*.6,px*1.4,min(a.x,a.y)))*step(g,max(a.x,a.y));float th=(1.-smoothstep(.0032,.0042,min(a.x,a.y)))*step(uLens.x*.42,max(a.x,a.y));
  float tk=0.;for(int i=1;i<=4;i++){float y=float(i)*.045;tk=max(tk,(1.-smoothstep(px*.5,px*1.4,abs(-q.y-y)))*step(a.x,.014-float(i)*.002));}
  c=mix(c,vec3(.01),max(max(l,th),tk)*uLens.y*.92);c=mix(c,vec3(2.6,.12,.06),(1.-smoothstep(.0022,.0036,length(q)))*uLens.y);}
 c*=1.-dot(c0,c0)*.55;
 if(uFx[11]>.5){c=aces(c*1.32);c=mix(c,c*c*(3.-2.*c),.10);}else{c=aces0(c);c=mix(c,c*c*(3.-2.*c),.28);}
 float lu=dot(c,vec3(.3,.6,.1));c=mix(vec3(lu),c,mix(.97,.25,uLow));
 float ed=smoothstep(.18,.75,length(c0)*1.25);c=mix(c,vec3(.32,.01,.005),ed*uHurt);c=pow(c,vec3(1./(2.2*uGam)));
 c+=(fract(sin(dot(gl_FragCoord.xy+fract(uT)*91.,vec2(12.98,78.23)))*43758.5)-.5)*.008;o=vec4(c,dot(c,vec3(.299,.587,.114)));}`]}};
// ---- the river: what lies below seen through moving water, the bank and the boats mirrored on it, light gathered on the steps
const realWater=`in vec3 vP;uniform highp sampler2DArray uTB;uniform sampler2D uRf,uSc;uniform highp sampler2D uSd;uniform vec4 uRp,uRq;uniform mat4 uIVD,uMS;uniform sampler2DShadow uShS;uniform vec4 uLP[NL];uniform vec3 uLC[NL];out vec4 o;
vec2 w(vec2 p){return texture(uTB,vec3(p,14.)).rg-.5;}
vec3 wp(vec2 u,float z){vec4 p=uIVD*vec4(u*2.-1.,z*2.-1.,1.);return p.xyz/p.w;}
void main(){vec3 v=vP-uCam;float d=length(v);v/=d;vec2 p=vP.xz,s=gl_FragCoord.xy*uRp.zw,rt=uRq.zw,bk=vec2(-uRq.w,uRq.z);float f=1./(1.+d*.012),nr=smoothstep(30.,3.,d);
 vec2 n=w(p*.05+uT*vec2(.006,.011))*1.3+w(p.yx*.13+uT*vec2(-.017,.012))+w(p*.37+uT*vec2(.03,-.02))*.8*f+w(p.yx*1.05+uT*vec2(-.06,.045))*.55*nr;vec3 N=normalize(vec3(n.x*.30,1.,n.y*.30));
 vec4 a=uMS*vec4(vP,1.);a.xyz=a.xyz*.5+.5;float sh=all(greaterThan(a.xyz,vec3(0.)))&&all(lessThan(a.xyz,vec3(1.)))?texture(uShS,vec3(a.xy,a.z-.0006)):1.;
 // below the surface: bend the view, but never pick something that stands out of the water
 float z=textureLod(uSd,s,0.).r;vec3 B=wp(s,z);float dp=z>.9999?30.:vP.y-B.y;vec2 q=s,r=s+vec2(dot(N.xz,rt),dot(N.xz,bk))*.085*clamp(dp*1.5,0.,1.)/(1.+d*.08);float z2=textureLod(uSd,r,0.).r;vec3 B2=wp(r,z2);if(z2>.9999||B2.y<vP.y-.03&&distance(B2,uCam)>d){q=r;z=z2;B=B2;dp=z>.9999?30.:vP.y-B.y;}
 vec3 bo=textureLod(uSc,q,0.).rgb;float ln=z>.9999?40.:distance(B,vP);dp=max(dp,0.);
 vec3 rs=normalize(vec3(uSun.x*.75,sqrt(1.-.5625*dot(uSun.xz,uSun.xz)),uSun.z*.75));
 if(dp<4.&&uFx[7]>.5){vec3 k=caustic(B.xz+rs.xz/rs.y*dp,dp,uT);bo*=mix(vec3(1.),.30+k*1.35,sh*exp(-dp*.42)*smoothstep(.0,.12,dp)*mix(1.,.45,uNt)*smoothstep(60.,20.,d));}
 vec3 lt=(uSunC*.36*(.45+.55*sh)+mix(vec3(.30,.32,.34),vec3(.030,.034,.05),uNt)),bd=vec3(.105,.150,.105)*lt;for(int i=0;i<NL;i++){vec3 L=uLP[i].xyz-vP;float l=dot(L,L);bd+=uLC[i]*vec3(.05,.07,.05)*pow(clamp(1.-sqrt(l)/max(uLP[i].w,.01),0.,1.),2.)/(l+.6);}
 vec3 T=exp(-vec3(1.10,.66,.86)*(ln*.75+dp*.45)),c=bo*T+bd*(1.-T);
 // sun shining through the crests
 c+=vec3(.10,.26,.15)*uSunC*sh*uFx[5]*.42*pow(max(dot(v,normalize(vec3(uSun.x,.04,uSun.z))),0.),5.)*smoothstep(.02,.34,dot(n,-normalize(uSun.xz))+.12);
 vec3 R=reflect(v,N);R.y=abs(R.y);float F=.02+.98*pow(1.-max(dot(-v,N),0.),5.);vec3 rf=skyCol(R)*.95;float mk=uRp.y*uFx[6]*step(abs(uRp.x-vP.y),.1);
 if(mk>0.){vec2 m=s+vec2(dot(N.xz,rt)*(.03+.42*abs(v.y)),dot(N.xz,bk)*(.10+.16*abs(v.y)))*f;rf=mix(rf,textureLod(uRf,clamp(m,.002,.998),min(.6+d*.035,3.2)).rgb,mk);}
 float ed=smoothstep(.0,.05,dp);c=mix(c,rf,clamp(F*1.2+.03,0.,1.)*mix(.25,1.,ed));
 float g=max(dot(R,uSun),0.);c+=vec3(1.,.66,.34)*(pow(g,520.)*24.+pow(g,70.)*.75)*mix(vec3(1.),vec3(.10,.12,.17),uNt)*sh;
 for(int i=0;i<NL;i++){if(uLC[i].r<=0.)continue;vec3 L=uLP[i].xyz-vP;float l=length(L);c+=uLC[i]*pow(max(dot(R,L/l),0.),180.)*.55*pow(clamp(1.-l/(uLP[i].w*3.),0.,1.),2.)/(l*.4+1.);}
 float fo=smoothstep(.13,.0,dp)*smoothstep(.42,.66,texture(uTB,vec3(p*.9+n*.35+uT*.01,13.)).r);c=mix(c,vec3(.62,.60,.54)*lt,fo*.55);
 o=vec4(fogIt(c,vP),1.);}`;

// ---- which look a device gets. Realistic is offered only where the device can run it. Every other device plays on Low,
// and Auto picks Realistic only on devices that pass. If Realistic turns out too slow in Auto, it is dropped for good (realFail)
let RDEV=null;
function realDevice(){if(RDEV!==null)return RDEV;
  if(!gl||!E.hdr)return false; // not started yet: ask again later, do not remember the answer
  if(E.lite||!gl.getExtension('EXT_color_buffer_float'))return RDEV=false; // the light passes need float colour targets
  const dbg=gl.getExtension('WEBGL_debug_renderer_info'),gpu=dbg?String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)):'';
  if(/swiftshader|llvmpipe|software|basic render/i.test(gpu))return RDEV=false; // a CPU drawing the pictures, not a device
  if(gl.getParameter(gl.MAX_TEXTURE_SIZE)<4096)return RDEV=false;
  const cores=navigator.hardwareConcurrency||4;
  if(TOUCH)return RDEV=!IOS&&MEM>=8&&cores>=8; // phones and tablets: iPhones never, Android only with 8 GB and 8 cores
  return RDEV=cores>=4&&(MEM===0||MEM>=4);}
const realFailed=()=>!!store.get('realFail',0);
// the settings of a look. Realistic on a device that cannot take it becomes Low
function preset(n){if(n==='real'&&!realDevice())n='low';return{...PRESET[n]}}
// what Auto plays: Realistic on the devices that pass and did not fail live, otherwise Low
function autoLook(){return realDevice()&&!realFailed()?'real':'low'}

// ---- the same, seen from the program
const FXV=new Float32Array(12).fill(1),RP=new Float32Array(4),RQ=new Float32Array([2,0,1,0]);
const fxOn=k=>FXV[FXI[k]]>.5;
function realUniforms(u,c){if(u.uFx)gl.uniform1fv(u.uFx,FXV);if(u.uRp)gl.uniform4fv(u.uRp,RP);if(u.uRq)gl.uniform4fv(u.uRq,RQ);if(u.uIVD)gl.uniformMatrix4fv(u.uIVD,false,c.ivpD)}
// the soft shadows need the bare depth of the two shadow maps: the same pictures again, read through a sampler that does not compare
function realSamplers(){if(E.smp)return;const s=E.smp=gl.createSampler();for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.NONE]])gl.samplerParameteri(s,k,v);gl.bindSampler(UNIT.uShR,s);gl.bindSampler(UNIT.uShE,s)}
function realFree(r){for(const k of['ao','ab','fg','fb','cp'])if(r[k]){gl.deleteTexture(r[k].t);if(r[k].d)gl.deleteTexture(r[k].d);gl.deleteFramebuffer(r[k].f)}if(r.mi){gl.deleteTexture(r.mi);gl.deleteFramebuffer(r.mf);gl.deleteRenderbuffer(r.md)}}
function realTargets(r,w,h){const q=E.q,mk=(a,b,c)=>{const t=tex2(r.aw,r.ah,a,b,c,true);return{t,f:fbo(t)}};realSamplers();
  r.ao=mk(gl.R8,gl.RED,gl.UNSIGNED_BYTE);r.ab=mk(gl.R8,gl.RED,gl.UNSIGNED_BYTE);r.fg=mk(gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT);r.fb=mk(gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT);
  if(!r.ms){const t=tex2(w,h,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,true),d=tex2(w,h,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,false);r.cp={t,d,f:fbo(t,d)}}
  if(q.mir){const F=E.r11?[gl.R11F_G11F_B10F,gl.RGB,gl.UNSIGNED_INT_10F_11F_11F_REV]:[gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT];r.mw=Math.max(64,Math.round(w*q.mir));r.mh=Math.max(64,Math.round(h*q.mir));r.mi=tex2(r.mw,r.mh,...F,true);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);r.mf=fbo(r.mi);r.md=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r.md);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,r.mw,r.mh);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r.md)}}
// is any of the river on the screen?
const RIVER=-12.05;
function seesRiver(c,fr){const p=c.pos;if(E.below||p[1]<RIVER)return false;for(const z of[-6,2,14,50,160,500])for(const x of[-260,-90,-32,-10,0,10,32,90,260])if(inFrustum(fr,[clamp(p[0]+x,-590,590),RIVER,Math.max(z,-9)],z>40?20:3))return true;return false}
// one level surface can be a mirror at a time: the river from the ghat, else the wet road, else the polished floor of the metro
function mirrorAt(c,riv){const p=c.pos;if(E.below)return p[1]>-6.5?-6.6:null;if(riv&&(p[2]>-76||p[1]>7))return RIVER;return p[1]>.05&&p[1]<14?0:null}
function realMirror(f,c,riv){const r=E.rt,h=r.mi&&fxOn('mirror')&&!(f.post.lens[0]>0)?mirrorAt(c,riv):null,dt=clamp(E.time-(E.mirT||0),0,.1);E.mirT=E.time;RP[2]=1/r.w;RP[3]=1/r.h;{const l=Math.hypot(c.R[0][0],c.R[0][2])||1;RQ[2]=c.R[0][0]/l;RQ[3]=c.R[0][2]/l}
  if(h===null){RP[1]=0;return}if(RP[0]!==h||!E.mirK){RP[0]=h;E.mirK=.001}E.mirK=window.HOLD?1:Math.min(1,E.mirK+dt*5);
  // the camera under the floor, and a view that starts exactly at the floor (Lengyel's slanted near plane)
  const m=M4.id();m[5]=-1;m[13]=2*h;const V=M4.mul(c.V,m),P=c.P.slice(),n=[V[4],V[5],V[6]],C=[...n,-(h-.03)-(n[0]*V[12]+n[1]*V[13]+n[2]*V[14])],g=[(Math.sign(C[0])+P[8])/P[0],(Math.sign(C[1])+P[9])/P[5],-1,(1+P[10])/P[14]],k=2/(C[0]*g[0]+C[1]*g[1]+C[2]*g[2]+C[3]*g[3]),up=v=>[v[0],-v[1],v[2]];
  const ivp=M4.inv(M4.mul(P,V));P[2]=C[0]*k;P[6]=C[1]*k;P[10]=C[2]*k+1;P[14]=C[3]*k;const mc={...c,pos:[c.pos[0],2*h-c.pos[1],c.pos[2]],vp:M4.mul(P,V),ivp,R:c.R.map(up),fwd:up(c.fwd)};
  bindTex(UNIT.uRf,gl.TEXTURE_2D,null); /* last frame's mirror picture must not stay bound while it is drawn into: WebGL drops every draw */
  const q0=RQ[0],tr=E.tris,dr=E.draws;E.cam=mc;E.mir=E.below?2:1;RP[1]=0;RQ[0]=0;RQ[1]=1;gl.bindFramebuffer(gl.FRAMEBUFFER,r.mf);gl.viewport(0,0,r.mw,r.mh);gl.frontFace(gl.CW);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.depthRange(0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const fr=frustum(mc.vp);drawSolid(f,mc,fr,.36);drawSky();
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);drawBanks(f);const u=use('part');lightUniforms(u);gl.uniform3fv(u.uR,mc.R[0]);gl.uniform3fv(u.uU,mc.R[1]);drawQuads(E.parts);gl.depthMask(true);gl.disable(gl.BLEND);
  gl.frontFace(gl.CCW);E.mir=0;E.cam=c;RQ[0]=q0;RQ[1]=0;RP[1]=E.mirK;E.trisM=E.tris-tr;E.tris=tr;E.draws=dr;bindTex(UNIT.uRf,gl.TEXTURE_2D,r.mi);gl.generateMipmap(gl.TEXTURE_2D)}
// a copy of what is drawn so far, for looking through the water
function realCopy(r){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,r.ms||r.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,r.ms?r.f:r.cp.f);gl.blitFramebuffer(0,0,r.w,r.h,0,0,r.w,r.h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,r.ms||r.f);bindTex(UNIT.uSc,gl.TEXTURE_2D,r.ms?r.col:r.cp.t);bindTex(UNIT.uSd,gl.TEXTURE_2D,r.ms?r.dep:r.cp.d)}
// occlusion and air, both at half size, then cleaned of grain
function realAir(r,c){const q=E.q,W=r.aw,H=r.ah,half=(k,to,from)=>{const u=use(k);lightUniforms(u);if(u.uIVP)gl.uniformMatrix4fv(u.uIVP,false,c.ivpD);gl.uniform2f(u.uRes,W,H);if(from)bindTex(UNIT.uS,gl.TEXTURE_2D,from.t);return u},wipe=(t,...v)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,t.f);gl.clearColor(...v);gl.clear(gl.COLOR_BUFFER_BIT);gl.clearColor(0,0,0,0)};
  bindTex(UNIT.uD,gl.TEXTURE_2D,r.dep);
  if(fxOn('ao')&&q.ao!==0){const u=half('rao');gl.uniform3fv(u.uR,c.R[0]);gl.uniform3fv(u.uU,c.R[1]);gl.uniform4f(u.uAq,.5/Math.tan(c.fov/2),0,0,0);full(r.ao.f,W,H);half('rblur',r.ab,r.ao);full(r.ab.f,W,H)}else wipe(r.ab,1,1,1,1);
  if(fxOn('fog')&&q.fog){const u=half('rfog');gl.uniform4f(u.uAq,E.below?.0:1,q.fog,E.below?.004:mix(.0052,.0078,E.night||0),92);full(r.fg.f,W,H);half('rblur',r.fb,r.fg);full(r.fb.f,W,H)}else wipe(r.fb,0,0,0,1);
  bindTex(UNIT.uA,gl.TEXTURE_2D,r.ab.t);bindTex(UNIT.uFg,gl.TEXTURE_2D,r.fb.t)}
