import sys;sys.path.insert(0,'/home/claude/work')
from fbx import parse,get
import numpy as np
def M(a):return np.array(a,dtype=float).reshape(4,4).T
def load(fn):
  R=parse(fn);O=[n for n in R if n[0]=='Objects'][0];C=[n for n in R if n[0]=='Connections'][0]
  obj={c[1][0]:c for c in O[2]};par={};kids={}
  for c in C[2]:
    a,b=c[1][1],c[1][2];kids.setdefault(b,[]).append(a);par.setdefault(a,[]).append(b)
  nm=lambda o:o[1][1].split('\x00')[0]
  # bind pose matrices
  bind={}
  for o in O[2]:
    if o[0]=='Pose':
      for pn in get(o,'PoseNode'):bind[get(pn,'Node')[0][1][0]]=M(get(pn,'Matrix')[0][1][0])
  bones={};bpar={}
  for i,o in obj.items():
    if o[0]=='Model' and o[1][2]=='LimbNode':
      bones[i]=nm(o);bpar[i]=next((p for p in par.get(i,[]) if p in obj and obj[p][0]=='Model' and obj[p][1][2]=='LimbNode'),None)
  meshes=[]
  for gi,g in obj.items():
    if g[0]!='Geometry':continue
    mi=next(p for p in par[gi] if obj.get(p,[''])[0]=='Model')
    mats=[nm(obj[k]) for k in kids.get(mi,[]) if obj.get(k,[''])[0]=='Material']
    skin=next((k for k in kids.get(gi,[]) if obj.get(k,[''])[0]=='Deformer'),None)
    V=get(g,'Vertices')[0][1][0].reshape(-1,3);P=get(g,'PolygonVertexIndex')[0][1][0]
    lm=get(g,'LayerElementMaterial');pm=None
    if lm:
      mm=get(lm[0],'Materials')[0][1][0];pm=mm
    ln=get(g,'LayerElementNormal')[0];Nn=get(ln,'Normals')[0][1][0].reshape(-1,3);mp=get(ln,'MappingInformationType')[0][1][0];rf=get(ln,'ReferenceInformationType')[0][1][0]
    if rf=='IndexToDirect':Nn=Nn[get(ln,'NormalsIndex')[0][1][0]]
    W=np.zeros((len(V),0));cl=[]
    T=None
    if skin:
      for k in kids.get(skin,[]):
        c=obj[k];ix=get(c,'Indexes');
        T=M(get(c,'Transform')[0][1][0])
        b=next(p for p in kids.get(k,[]) if p in bones)
        if ix:cl.append((b,ix[0][1][0],get(c,'Weights')[0][1][0],M(get(c,'TransformLink')[0][1][0])))
    meshes.append(dict(name=nm(obj[mi]),mats=mats,V=V,P=P,pm=pm,N=Nn,nmap=mp,cl=cl,T=T,mid=mi,bindM=bind.get(mi)))
  return dict(meshes=meshes,bones=bones,bpar=bpar,bind=bind)
