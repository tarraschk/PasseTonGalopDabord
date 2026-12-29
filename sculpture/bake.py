import numpy as np, json, base64, time, sys
from skimage.measure import marching_cubes
import fast_simplification as fs
import horse
from horse import *
from sdf import *
OPS=body_ops(); B=lambda P: ev_pts(P,OPS)
def grad(f,P,e=.0015):
    g=np.stack([f(P+np.eye(3)[i]*e)-f(P-np.eye(3)[i]*e) for i in range(3)],-1); return g/(np.linalg.norm(g,axis=1,keepdims=True)+1e-9)
def ao(f,P,N,ds=(.012,.03,.07,.14),w=(.30,.30,.25,.25)):
    o=np.zeros(len(P))
    for d,q in zip(ds,w): o+=q*np.clip((d-f(P+N*d))/d,0,1)
    return np.clip(1-o,0,1)
def mc(g):
    v,f,_,_=marching_cubes(g.F,0.0,spacing=(g.h,)*3); v=v+np.array([a[0] for a in g.ax]); return v.astype(np.float32),f[:,::-1].astype(np.int32)
def simp(v,f,n,agg=3):
    if len(f)<=n: return v,f
    v2,f2=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_count=int(n),agg=agg); return v2,f2
def clean(v,f):
    u=np.unique(f); m=-np.ones(len(v),int); m[u]=np.arange(len(u)); return v[u],m[f]
def orient(v,f,N):
    a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]]; fn=np.cross(b-a,c-a); s=(fn*N[f].mean(1)).sum(1); 
    return f if (s>0).mean()>.5 else f[:,::-1]
def b64(a): return base64.b64encode(a.tobytes()).decode()
def pack(name,v,f,N,A,**kw):
    v,f2=v,f; lo=v.min(0);hi=v.max(0); q=np.round((v-lo)/(hi-lo+1e-9)*65535).astype('<u2'); n=np.round(np.clip(N,-1,1)*127).astype('i1'); a=np.round(np.clip(A,0,1)*255).astype('u1')
    ix=f.astype('<u2') if len(v)<65536 else f.astype('<u4')
    r=dict(nom=name,nv=len(v),nf=len(f),lo=[round(float(x),5) for x in lo],hi=[round(float(x),5) for x in hi],p=b64(q),n=b64(n),a=b64(a),i=b64(ix)); r.update(kw); return r
def write(nom,recs):
    import os; path=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','modeles',nom)
    with open(path,'w') as o: o.write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in recs)+'\n]\n')
    import os; print(path,os.path.getsize(path)//1024,'Ko',[(r['nom'],r['nv'],r['nf']) for r in recs])
def body_mesh(lo,hi,h,n):
    g=Grid(lo,hi,h); build(g,OPS); v,f=mc(g); v,f=simp(v,f,n); v,f=clean(v,f); 
    if lo[2]==0: v[np.abs(v[:,2])<h*.6,2]=0
    N=grad(B,v); 
    if lo[2]==0: s=v[:,2]==0; N[s,2]=0; N/=np.linalg.norm(N,axis=1,keepdims=True)
    f=orient(v,f,N)
    # lissage leger des normales hors tete
    import scipy.sparse as sp
    e=np.r_[f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]; M=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(len(v),)*2).tocsr(); M.data[:]=1; k=((v[:,0]<.98)&(v[:,1]>.8))[:,None]*1.
    for _ in range(4): S=M@N+N*2; S/=np.linalg.norm(S,axis=1,keepdims=True); N=N*(1-k)+S*k
    if lo[2]==0: N[s,2]=0; N/=np.linalg.norm(N,axis=1,keepdims=True)
    return v,f,N,ao(B,v,N)
# ---- crins : meches = chaines de capsules
def push(P,delta):
    """sort le point de la surface du corps (distance >= delta)"""
    P=P.copy()
    for _ in range(6):
        d=B(P); g=grad(B,P); m=d<delta; P[m]+=g[m]*(delta-d[m])[:,None]
    return P
def locks_mesh(L,h,n,k=.005,pad=.03):
    al=np.concatenate([p for p,_ in L]); lo=al.min(0)-pad; hi=al.max(0)+pad; g=Grid(lo,hi,h); prim=[]
    for p,r in L:
        for c in chain(p,r): g.add(c,k,.02); prim.append(('+',c,k))
    v,f=mc(g); v,f=simp(v,f,n); v,f=clean(v,f)
    from scipy.interpolate import RegularGridInterpolator as RGI
    I=RGI(g.ax,g.F,bounds_error=False,fill_value=.5); F=lambda P:I(P); N=grad(F,v,.003); f=orient(v,f,N)
    A=ao(F,v,N,(.006,.014,.03),(.45,.35,.2)); return v,f,N,A
def mane():
    rng=np.random.default_rng(4); T=horse.NECK; cr=T.p+T.n*T.a[:,None]; s=np.r_[0,np.cumsum(np.hypot(*np.diff(cr,axis=0).T))]; s/=s[-1]; L=[]
    for i,q in enumerate(np.linspace(.20,.985,44)):
        q+=rng.uniform(-.006,.006); c=np.array([np.interp(q,s,cr[:,0]),np.interp(q,s,cr[:,1])]); ln=.205*(.50+.50*np.sin(np.pi*np.clip((q-.12)/.95,0,1)))*rng.uniform(.80,1.12); m=8; P=[]
        dx=rng.uniform(-.012,.012)-.02
        for j in range(m):
            u=j/(m-1); P.append([c[0]+dx*u+.006*np.sin(u*6+i*1.7), c[1]+.004-ln*u**1.15, -.004-.05*min(u*3,1)])
        P=np.array(P); P[1:]=push(P[1:],.0105); P[0,2]=0; P[0,1]-=.004
        r=np.interp(np.linspace(0,1,m),[0,.25,.7,1],[.012,.0155,.0120,.0025]); L.append((P,r))
    return L
def forelock():
    rng=np.random.default_rng(12); L=[]
    for i,w in enumerate(np.linspace(-.026,.026,11)):
        m=8; P=[]; ln=rng.uniform(.13,.215)*(1-6*abs(w)*.8); sp=rng.uniform(.6,1.5)
        for j in range(m): u=j/(m-1); P.append(H(.006+ln*u,.075-.02*u,w*(1+sp*u)-.010*u+.005*np.sin(u*6+i*2)))
        P=push(np.array(P),.007+.004*(i%3)/2); r=np.interp(np.linspace(0,1,m),[0,.3,.7,1],[.008,.0095,.0075,.002]); L.append((P,r))
    return L
def tail():
    rng=np.random.default_rng(7); L=[]; C=np.array([[-.735,1.425],[-.815,1.412],[-.880,1.325],[-.912,1.15],[-.915,.95],[-.895,.75],[-.870,.560]])
    from scipy.interpolate import CubicSpline
    t=np.linspace(0,1,len(C)); cs=CubicSpline(t,C)
    for i in range(44):
        a=rng.uniform(0,2*np.pi); R=np.sqrt(rng.uniform(.05,1)); m=11; u=np.linspace(0,1,m); e=rng.uniform(.86,1.03); p=cs(np.clip(u*e,0,1.02)); w=np.interp(u,[0,.12,.45,.8,1],[.012,.024,.062,.074,.036])
        x=p[:,0]+w*R*np.cos(a)*.95+.006*np.sin(u*9+i); z=w*R*np.sin(a)*1.0+.006*np.sin(u*7+i*2.1); y=p[:,1]+(.018*np.sin(a*3) if 0 else 0)
        P=np.c_[x,y,z]; r=np.interp(u,[0,.15,.6,.9,1],[.010,.0135,.0145,.009,.0025]); L.append((P,r))
    return L
if __name__=='__main__':
    t=time.time(); out=[]
    v,f,N,A=body_mesh([-.95,.075,0],[1.56,2.36,.36],.0045,26000); print('corps',len(v),len(f),time.time()-t); out.append(pack('corps',v,f,N,A,mir=1))
    out.append(pack('criniere',*locks_mesh(mane(),.0035,9000))); print('crin',time.time()-t)
    out.append(pack('toupet',*locks_mesh(forelock(),.0025,2600)))
    out.append(pack('queue',*locks_mesh(tail(),.0045,8000))); print('queue',time.time()-t)
    write('cheval.json',out)
