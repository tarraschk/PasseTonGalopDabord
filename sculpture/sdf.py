# Petit moteur de sculpture par champs de distance (numpy)
import numpy as np
from scipy.interpolate import PchipInterpolator as P1
F32=np.float32
def smin(a,b,k):
    if k<=0: return np.minimum(a,b)
    h=np.maximum(k-np.abs(a-b),0)/k
    return np.minimum(a,b)-h*h*k*.25
def smax(a,b,k): return -smin(-a,-b,k)
class Ell:
    """ellipsoide; ang = rotation dans le plan xy (deg), R = matrice optionnelle"""
    def __init__(s,c,r,ang=0,R=None):
        s.c=np.array(c,float); s.r=np.array(r,float)
        a=np.radians(ang); s.R=np.array([[np.cos(a),np.sin(a),0],[-np.sin(a),np.cos(a),0],[0,0,1]]) if R is None else np.array(R,float)
        e=np.sqrt(((s.R.T*s.r)**2).sum(1)); s.lo=s.c-e; s.hi=s.c+e
    def d(s,x,y,z):
        x=x-s.c[0];y=y-s.c[1];z=z-s.c[2];R=s.R;r=s.r
        if abs(R[0,2])+abs(R[1,2])+abs(R[2,0])+abs(R[2,1])<1e-9:
            u=R[0,0]*x+R[0,1]*y; v=R[1,0]*x+R[1,1]*y; w=z
        else:
            u=R[0,0]*x+R[0,1]*y+R[0,2]*z; v=R[1,0]*x+R[1,1]*y+R[1,2]*z; w=R[2,0]*x+R[2,1]*y+R[2,2]*z
        k0=np.sqrt((u/r[0])**2+(v/r[1])**2+(w/r[2])**2); k1=np.sqrt((u/r[0]**2)**2+(v/r[1]**2)**2+(w/r[2]**2)**2)+1e-9
        return k0*(k0-1)/k1
class Cone:
    """capsule conique a->b, rayons r1->r2, aplatie en z par zs (>1 = plus mince)"""
    def __init__(s,a,b,r1,r2,zs=1.):
        s.a=np.array(a,float);s.b=np.array(b,float);s.r1=r1;s.r2=r2;s.zs=zs
        m=max(r1,r2); s.lo=np.minimum(s.a,s.b)-m; s.hi=np.maximum(s.a,s.b)+m
    def d(s,x,y,z):
        a=s.a;ab=s.b-s.a;q=s.zs
        x=x-a[0];y=y-a[1];z=(z-a[2])
        L=(ab**2).sum()
        t=np.clip((x*ab[0]+y*ab[1]+z*ab[2])/L,0,1)
        dx=x-t*ab[0];dy=y-t*ab[1];dz=(z-t*ab[2])*q
        return (np.sqrt(dx*dx+dy*dy+dz*dz)-(s.r1+t*(s.r2-s.r1)))/(1 if q<=1 else 1+(q-1)*.35)
def chain(pts,rs,zs=1.):
    return [Cone(pts[i],pts[i+1],rs[i],rs[i+1],zs) for i in range(len(pts)-1)]
class Loft:
    """tronc : sections super-elliptiques le long de x"""
    def __init__(s,x,top,bot,w,yc,nt,nb):
        s.x=np.array(x,float); s.f=[P1(s.x,np.array(v,float)) for v in (top,bot,w,yc,nt,nb)]
        s.lo=np.array([x[0]-.02,min(bot)-.01,-max(w)]); s.hi=np.array([x[-1]+.02,max(top)+.01,max(w)])
    def d(s,x,y,z):
        xc=np.clip(x,s.x[0],s.x[-1]); T,B,W,C,nt,nb=[f(xc) for f in s.f]
        dy=y-C; h=np.where(dy>0,T-C,C-B); n=np.where(dy>0,nt,nb)
        ny=np.abs(dy)/h; nz=np.abs(z)/W
        r=(ny**n+nz**n)**(1/n)+1e-6; rho=np.sqrt(dy*dy+z*z)
        dd=rho*(1-1/r); dd=np.where(r<.05,-np.minimum(h,W),dd)
        ex=np.abs(x-xc); return np.where(ex>0,np.sqrt(np.maximum(dd,0)**2+ex**2),dd)
class Tube:
    """encolure : tube elliptique le long d'une courbe du plan xy ; crete plus fine"""
    def __init__(s,pts,a,b,crest,n=80):
        pts=np.array(pts,float); L=np.r_[0,np.cumsum(np.hypot(*np.diff(pts,axis=0).T))]; L/=L[-1]
        from scipy.interpolate import CubicSpline
        t=np.linspace(0,1,n); s.p=CubicSpline(L,pts)(t); s.t=t; tl=np.linspace(0,1,len(a))
        s.a=P1(tl,a)(t); s.b=P1(tl,b)(t); s.c=P1(tl,crest)(t)
        g=np.gradient(s.p,axis=0); s.n=np.c_[-g[:,1],g[:,0]]/np.hypot(g[:,0],g[:,1])[:,None]
        m=max(a); s.lo=np.r_[s.p.min(0)-m,-max(b)]; s.hi=np.r_[s.p.max(0)+m,max(b)]
    def proj(s,x,y):
        sh=np.broadcast(x,y).shape; X=np.broadcast_to(x,sh).ravel(); Y=np.broadcast_to(y,sh).ravel()
        from scipy.spatial import cKDTree
        _,i=cKDTree(s.p).query(np.c_[X,Y]); 
        j=np.clip(i,1,len(s.t)-2); best=None
        for k in (j-1,j):
            A=s.p[k];AB=s.p[k+1]-A; t=np.clip(((X-A[:,0])*AB[:,0]+(Y-A[:,1])*AB[:,1])/(AB**2).sum(1),0,1)
            Qx=A[:,0]+t*AB[:,0];Qy=A[:,1]+t*AB[:,1]; D=np.hypot(X-Qx,Y-Qy); T=(k+t)
            if best is None: best=[D,T,Qx,Qy]
            else:
                m=D<best[0]
                for q,v in zip(range(4),(D,T,Qx,Qy)): best[q]=np.where(m,v,best[q])
        D,T,Qx,Qy=best; idx=np.arange(len(s.t))
        nx=np.interp(T,idx,s.n[:,0]);ny=np.interp(T,idx,s.n[:,1]); off=(X-Qx)*nx+(Y-Qy)*ny
        end=(T<=1e-6)|(T>=len(s.t)-1-1e-6); e=np.where(end,np.sqrt(np.maximum(D*D-off*off,0)),0); off=np.where(end,off,np.sign(off)*D)
        return [v.reshape(sh) for v in (off,e,np.interp(T,idx,s.a),np.interp(T,idx,s.b),np.interp(T,idx,s.c))]
    def d(s,x,y,z):
        if np.ndim(z)==3 or (np.ndim(x)==3): 
            o,e,a,b,c=s.proj(x[...,:1],y[...,:1])
        else: o,e,a,b,c=s.proj(x,y)
        u=np.clip(o/a,-1.2,1.2); w=b*(1-c*np.clip(u,0,1.2)**1.5)
        r=np.sqrt((o/a)**2+(z/w)**2)+1e-6; rho=np.sqrt(o*o+z*z)
        dd=rho*(1-1/r); dd=np.where(r<.05,-np.minimum(a,w),dd)
        return np.where(e>1e-6,np.sqrt(np.maximum(dd,0)**2+e**2)+np.minimum(dd,0)*np.exp(-e/.02),dd)
class Grid:
    def __init__(s,lo,hi,h):
        s.h=h; s.lo=np.array(lo,float)
        s.ax=[np.arange(lo[i],hi[i]+h/2,h) for i in range(3)]
        s.F=np.full([len(a) for a in s.ax],.5,F32)
    def sl(s,lo,hi,m):
        r=[]
        for i in range(3):
            a=int(np.floor((lo[i]-m-s.ax[i][0])/s.h)); b=int(np.ceil((hi[i]+m-s.ax[i][0])/s.h))+1
            a=max(a,0);b=min(b,len(s.ax[i]))
            if b<=a: return None
            r.append(slice(a,b))
        return tuple(r)
    def ev(s,p,sl):
        X=s.ax[0][sl[0]][:,None,None];Y=s.ax[1][sl[1]][None,:,None];Z=s.ax[2][sl[2]][None,None,:]
        return p.d(X,Y,Z).astype(F32)
    def add(s,p,k=.03,m=.06):
        sl=s.sl(p.lo,p.hi,k+m)
        if sl: s.F[sl]=smin(s.F[sl],s.ev(p,sl),k)
        return s
    def sub(s,p,k=.01):
        sl=s.sl(p.lo,p.hi,k+.02)
        if sl: s.F[sl]=smax(s.F[sl],-s.ev(p,sl),k)
        return s
