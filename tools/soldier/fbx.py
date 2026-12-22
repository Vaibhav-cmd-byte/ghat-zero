import struct,zlib,numpy as np
def parse(fn):
  d=open(fn,'rb').read();v=struct.unpack_from('<I',d,23)[0];assert v<7500
  def prop(p):
    t=chr(d[p]);p+=1
    if t in'YCIFDL':
      f={'Y':'h','C':'?','I':'i','F':'f','D':'d','L':'q'}[t];s=struct.calcsize(f);return struct.unpack_from('<'+f,d,p)[0],p+s
    if t in'SR':
      n=struct.unpack_from('<I',d,p)[0];b=d[p+4:p+4+n];return (b.decode('utf8','replace') if t=='S' else b),p+4+n
    n,e,c=struct.unpack_from('<III',d,p);b=d[p+12:p+12+c]
    if e:b=zlib.decompress(b)
    return np.frombuffer(b,{'f':'<f4','d':'<f8','l':'<i8','i':'<i4','b':'i1'}[t]),p+12+c
  def node(p):
    end,n,l=struct.unpack_from('<III',d,p);nl=d[p+12]
    if end==0:return None,p+13
    name=d[p+13:p+13+nl].decode();q=p+13+nl;ps=[]
    for _ in range(n):
      x,q=prop(q);ps.append(x)
    ch=[]
    while q<end:
      c,q=node(q)
      if c is None:break
      ch.append(c)
    return (name,ps,ch),end
  p=27;R=[]
  while True:
    n,p=node(p)
    if n is None:break
    R.append(n)
  return R
def get(n,k):
  return [c for c in n[2] if c[0]==k]
