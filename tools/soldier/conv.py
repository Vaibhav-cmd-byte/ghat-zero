from load import *
import struct,base64,re
OUR=np.array([[0,.95,0],[0,1.07,0],[0,1.24,-.01],[0,1.47,-.015],[0,1.555,0],[.185,1.42,-.01],[.235,1.145,-.02],[.262,.90,.015],[-.185,1.42,-.01],[-.235,1.145,-.02],[-.262,.90,.015],[.095,.93,0],[.108,.50,.012],[.115,.085,-.02],[-.095,.93,0],[-.108,.50,.012],[-.115,.085,-.02]])
def ours(n):
  for p,i in [('pelvis',0),('spine_01',1),('spine_02',1),('spine_03',2),('spine_04',2),('spine_05',2),('clavicle',2),('neck',3),('head',4)]:
    if n.startswith(p):return i
  for p,k in [('upperarm',0),('lowerarm',1),('hand',2),('thigh',0),('calf',1),('foot',2),('ball',2)]:
    if n.startswith(p):
      side=n.endswith('_l') or '_l_' in n or n.endswith('_l\x00')
      base=(5 if side else 8) if k<3 and p in('upperarm','lowerarm','hand') else (11 if side else 14)
      return base+k
  return None
# mesh class: 0 gear 1 jacket 2 trousers 3 boots/gloves/helmet
def cls(mat):
  m=re.sub(r'\.\d+$','',mat)
  return {'Texture_set_1':3,'Texture_set_2':2,'Texture_set_3':1,'Texture_set_4':1,'Texture_set_5':0,'Texture_set_6':0,'Texture_set_7':0,'Textureset_1':3}.get(m,0)
P=[];N=[];Wt=[];C=[];I=[];base=0
MH=None
for fn in ['4d077caf-Soldier_Outfit_v1.fbx','425f9b1f-Soldier_Helmet_Outfit_v1.fbx']:
  D=load('/mnt/user-data/uploads/'+fn);names=D['bones'];bp={v:k for k,v in names.items()}
  def mapb(b):
    while b is not None:
      o=ours(names[b])
      if o is not None:return o
      b=D['bpar'].get(b)
    return 0
  if MH is None:
    g=lambda n:D['bind'][bp[n]][:3,3]
    MH={0:g('pelvis'),1:g('spine_02'),2:g('spine_04'),3:g('neck_01'),4:g('head'),5:g('upperarm_l'),6:g('lowerarm_l'),7:g('hand_l'),8:g('upperarm_r'),9:g('lowerarm_r'),10:g('hand_r'),11:g('thigh_l'),12:g('calf_l'),13:g('foot_l'),14:g('thigh_r'),15:g('calf_r'),16:g('foot_r'),'ball_l':g('ball_l'),'ball_r':g('ball_r')}
  for m in D['meshes']:
    if m['name']=='Sniper' or m['bindM'] is None:continue
    X=m['bindM'];V=(np.c_[m['V'],np.ones(len(m['V']))]@X.T)[:,:3]
    w=np.zeros((len(V),17))
    if m['cl']:
      for b,ix,ww,TL in m['cl']:np.add.at(w[:,mapb(b)],ix,ww)
    else:
      # rigid piece: nearest of our joints
      c=V.mean(0);w[:,int(np.argmin([np.linalg.norm(c-MH[k]) for k in range(17)]))]=1
    w[w.sum(1)==0,0]=1
    Pi=m['P'];ends=np.where(Pi<0)[0];st=np.r_[0,ends[:-1]+1];idx=np.where(Pi<0,~Pi,Pi)
    pm=m['pm'];mats=m['mats']
    nr=m['N'];Rm=X[:3,:3];nr=nr@Rm.T if m['nmap']=='ByPolygonVertex' else nr[idx]@Rm.T
    nr/=np.linalg.norm(nr,axis=1,keepdims=True)+1e-9
    # corners
    cp=idx;cn=nr;pid=np.repeat(np.arange(len(st)),ends-st+1)
    mc=np.array([cls(mats[(pm[p] if pm is not None and len(pm)>1 else 0)] if mats else 'x') for p in range(len(st))])
    tri=[]
    for s,e in zip(st,ends):
      for k in range(s+1,e):tri.append((s,k,k+1))
    tri=np.array(tri)
    P.append(V[cp]);N.append(cn);Wt.append(w[cp]);C.append(mc[pid]);I.append(tri+base);base+=len(cp)
P=np.vstack(P);N=np.vstack(N);Wt=np.vstack(Wt);C=np.concatenate(C);I=np.vstack(I)
print('corners',len(P),'tris',len(I))
# ---- retarget each of our bones: rigid rotation + stretch along the bone
s0=(OUR[4,1]-OUR[0,1])/(MH[4][1]-MH[0][1])*.5+(OUR[11,1]-OUR[13,1])/(MH[11][1]-MH[13][1])*.5
CH={0:1,1:2,2:3,3:4,5:6,6:7,8:9,9:10,11:12,12:13,14:15,15:16}
def arc(a,b):
  a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b
  if np.linalg.norm(v)<1e-8:return np.eye(3)
  K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
TR={}
for k in range(17):
  if k in CH:
    d=MH[CH[k]]-MH[k];D_=OUR[CH[k]]-OUR[k];R=arc(d,D_);u=d/np.linalg.norm(d);r=np.linalg.norm(D_)/np.linalg.norm(d)
    S=s0*(np.eye(3)+(r/s0-1)*np.outer(u,u))
  elif k in(13,16):
    b=MH['ball_l' if k==13 else 'ball_r'];d=b-MH[k];D_=np.array([0,-.045,.13]);R=arc(d,D_);S=s0*np.eye(3)
  else:
    R=TR[{4:3,7:6,10:9}[k]][0];S=s0*np.eye(3)
  TR[k]=(R,S)
out=np.zeros_like(P);on=np.zeros_like(N)
for k in range(17):
  R,S=TR[k];A=R@S;q=(P-MH[k])@A.T+OUR[k];out+=Wt[:,k:k+1]*q;on+=Wt[:,k:k+1]*(N@np.linalg.inv(A))
on/=np.linalg.norm(on,axis=1,keepdims=True)+1e-9
print('height',out[:,1].min().round(3),out[:,1].max().round(3),'width',out[:,0].min().round(2),out[:,0].max().round(2))
# ---- simplify: weld corners on a grid per class, keep the mesh light for phones
G=float(__import__('sys').argv[1]) if len(__import__('sys').argv)>1 else .011
key=np.c_[np.floor(out/G).astype(np.int64),C]
_,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.ravel();n=inv.max()+1
cnt=np.bincount(inv,minlength=n)[:,None]
VP=np.zeros((n,3));np.add.at(VP,inv,out);VP/=cnt
VN=np.zeros((n,3));np.add.at(VN,inv,on);VN/=np.linalg.norm(VN,axis=1,keepdims=True)+1e-9
VW=np.zeros((n,17));np.add.at(VW,inv,Wt);VW/=VW.sum(1,keepdims=True)
VC=np.zeros(n,int);VC[inv]=C
T=inv[I];T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])];T=np.unique(np.sort(T,1),axis=0,return_index=True)[1];T=inv[I][(lambda m:m)( (inv[I][:,0]!=inv[I][:,1])&(inv[I][:,1]!=inv[I][:,2])&(inv[I][:,0]!=inv[I][:,2]))]
srt=np.sort(T,1);_,ui=np.unique(srt,axis=0,return_index=True);T=T[np.sort(ui)]
print('verts',n,'tris',len(T))
# ---- pack in the engine's 28+8 byte format
vb=bytearray();cb=bytearray()
top=np.argsort(-VW,1)[:,:4]
for i in range(n):
  b=top[i];w=VW[i,b];w=w/w.sum();q=[int(round(x*255)) for x in w[:3]];q.append(max(0,255-sum(q)))
  vb+=struct.pack('<3f',*VP[i])+bytes(np.clip(np.round(VN[i]*127),-127,127).astype(np.int8).tobytes())+b'\0'+bytes(b.astype(np.uint8))+bytes(q)+b'\0\0\0\0'
  c=[0,0,0,0];c[VC[i]]=255
  ao=int(np.clip(140+VP[i,1]*60,140,255))
  cb+=bytes(c+[ao,0,0,0])
ib=T.astype('<u4').tobytes()
js='window.SOLDIER={n:%d,v:"%s",c:"%s",i:"%s"};\n'%(len(T)*3,base64.b64encode(vb).decode(),base64.b64encode(cb).decode(),base64.b64encode(ib).decode())
open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'../../www/assets/models/soldier.js'),'w').write('// soldier outfit + helmet (user-supplied FBX), bound to the 17-bone rig\n'+js)
print('js MB',round(len(js)/1e6,2))
