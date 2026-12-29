import numpy as np
from bake import *
from scipy.interpolate import RegularGridInterpolator as RGI, PchipInterpolator as PC, CubicSpline as CS
hy=lambda *a:np.array(a,float)
# ---------- surface du corps deroulee : S(x,s), s = distance depuis la colonne
OPS2=OPS[:horse.EAR0]+OPS[horse.EAR1:]; B2=lambda P:ev_pts(P,OPS2)   # sans les oreilles
def march(C,D,off,rmax=.6,rmin=.0,B=B):
    """rayons C + r D : r tel que B = off (dernier passage, de l'interieur vers l'exterieur)"""
    n=len(C); K=60; rs=np.linspace(rmin,rmax,K); hi=np.full(n,rmax); lo=np.full(n,rmin); off=np.broadcast_to(off,(n,))
    V=np.stack([B(C+D*r)-off for r in rs]); ins=V<0
    k=np.where(ins.any(0),np.argmax(~ins & (np.cumsum(ins,0)>0),0),1); k=np.clip(k,1,K-1); lo=rs[k-1]; hi=rs[k]
    for _ in range(14):
        m=(lo+hi)/2; b=B(C+D*m[:,None])-off<0; lo=np.where(b,m,lo); hi=np.where(b,hi,m)
    return (lo+hi)/2
XG=np.linspace(-.36,.56,93); TH=np.linspace(0,np.pi,121)
def unroll():
    X,T=np.meshgrid(XG,TH,indexing='ij'); yc=np.interp(X,[-.36,0,.3,.56],[1.27,1.18,1.16,1.18]); C=np.stack([X,yc,0*X],-1).reshape(-1,3); D=np.stack([0*X,np.cos(T),np.sin(T)],-1).reshape(-1,3)
    r=march(C,D,0,.55); P=(C+D*r[:,None]).reshape(*X.shape,3); s=np.zeros(X.shape); s[:,1:]=np.cumsum(np.linalg.norm(np.diff(P,axis=1),axis=2),1)
    SG=np.linspace(0,1.0,201); Y=np.stack([np.interp(SG,s[i],P[i,:,1]) for i in range(len(XG))]); Z=np.stack([np.interp(SG,s[i],P[i,:,2]) for i in range(len(XG))])
    return RGI((XG,SG),np.stack([Y,Z],-1),bounds_error=False,fill_value=None), s[:,-1]
SU,SEND=unroll()
def Sf(x,s,off=0.):
    x,s=np.broadcast_arrays(np.asarray(x,float),np.asarray(s,float)); sh=x.shape; yz=SU(np.c_[x.ravel(),s.ravel()]); P=np.c_[x.ravel(),yz]; N=grad(B,P,.004)
    P=P+N*np.broadcast_to(off,sh).reshape(-1,1); return P.reshape(*sh,3),N.reshape(*sh,3)
# ---------- maillages
def vnorm(v,f):
    n=np.zeros_like(v); a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]]; fn=np.cross(b-a,c-a)
    for k in range(3): np.add.at(n,f[:,k],fn)
    return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
def merge(*ms):
    V=[];F=[];o=0
    for v,f in ms: V.append(v);F.append(f+o);o+=len(v)
    return np.concatenate(V),np.concatenate(F)
def slab(P,N,th,prof):
    """nappe epaisse : P (a,b,3) surface moyenne, N normales, epaisseur th*prof ; bords soudes"""
    a,b=P.shape[:2]; T=P+N*(th*prof/2)[...,None]; U=P-N*(th*prof/2)[...,None]; idt=np.arange(a*b).reshape(a,b); idu=idt+a*b
    e=np.zeros((a,b),bool); e[0]=e[-1]=True; e[:,0]=e[:,-1]=True; idu=np.where(e,idt,idu); q=lambda I:np.concatenate([np.stack([I[:-1,:-1],I[1:,:-1],I[:-1,1:]],-1).reshape(-1,3),np.stack([I[1:,:-1],I[1:,1:],I[:-1,1:]],-1).reshape(-1,3)])
    f=np.concatenate([q(idt),q(idu)[:,::-1]]); v=np.concatenate([T.reshape(-1,3),U.reshape(-1,3)]); v[idt[e]]=P[e]; 
    # orientation vers l'exterieur
    fn=np.cross(v[f[0,1]]-v[f[0,0]],v[f[0,2]]-v[f[0,0]]); i=len(q(idt))//2; g=f[i]; fn=np.cross(v[g[1]]-v[g[0]],v[g[2]]-v[g[0]])
    if fn@N.reshape(-1,3)[g[0]]<0: f=f[:,::-1]
    return clean(v,f)
def edge(n,r):  # profil arrondi au bord
    u=np.linspace(0,1,n); d=np.minimum(u,1-u); t=np.clip(d/r,0,1); return np.sqrt(np.clip(1-(1-t)**2,0,1))
def spread(n,g=.06):  # noeuds resserres pres des bords
    u=np.linspace(0,1,n-2); return np.r_[0,g*.35 if n>8 else .02,(g+(1-2*g)*u)[1:-1] if 0 else np.linspace(g,1-g,n-4),1-(g*.35 if n>8 else .02),1]
def flap(s0,s1,xF,xR,off,th,ns=26,nx=22,rs=.05,rx=.05):
    v=spread(ns); u=spread(nx); s=s0+(s1-s0)*v; xf=PC(*np.array(xF).T)(s) ; xr=PC(*np.array(xR).T)(s); X=xf[:,None]*(1-u)+xr[:,None]*u; S=np.broadcast_to(s[:,None],X.shape)
    o=off(X,S) if callable(off) else off; P,N=Sf(X,S,o); pr=lambda q,r:np.sqrt(np.clip(1-(1-np.clip(np.minimum(q,1-q)/r,0,1))**2,0,1)); prof=pr(v,rs)[:,None]*pr(u,rx)[None]
    return slab(P,N,th,prof)
def ribbon(P,N,w,t,closed=False,taper=None):
    P=np.asarray(P,float); n=len(P); T=np.gradient(P,axis=0) if not closed else np.roll(P,-1,0)-np.roll(P,1,0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9; N=N-(N*T).sum(1,keepdims=True)*T; N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9; S=np.cross(T,N)
    W=np.broadcast_to(np.asarray(w,float),(n,))[:,None]/2; H=t/2; e=np.minimum(W*.3,.0016)
    ring=[S*W, S*(W-e)+N*H, -S*(W-e)+N*H, -S*W, -S*(W-e)-N*H, S*(W-e)-N*H]; m=6; v=np.stack([P+r for r in ring],1).reshape(-1,3); F=[]
    for i in range(n if closed else n-1):
        j=(i+1)%n
        for k in range(m): a,b=i*m+k,i*m+(k+1)%m; c,d=j*m+k,j*m+(k+1)%m; F+=[[a,b,c],[b,d,c]]
    if not closed:
        for k in range(1,m-1): F+=[[0,k+1,k],[(n-1)*m,(n-1)*m+k,(n-1)*m+k+1]]
    f=np.array(F); a,b,c=v[f[2,0]],v[f[2,1]],v[f[2,2]]; 
    vol=(np.cross(v[f[:,0]],v[f[:,1]])*v[f[:,2]]).sum(); f=f if vol>0 else f[:,::-1]; return v,f
def tube(P,r,m=10,closed=False):
    P=np.asarray(P,float); n=len(P); T=(np.roll(P,-1,0)-np.roll(P,1,0)) if closed else np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9; r=np.broadcast_to(np.asarray(r,float),(n,))
    u=np.cross(T[0],[0,0,1.]); u=u if np.linalg.norm(u)>.1 else np.cross(T[0],[0,1.,0]); U=[]
    for i in range(n): u=u-(u@T[i])*T[i]; u/=np.linalg.norm(u); U.append(u)
    U=np.array(U); V=np.cross(T,U); a=np.arange(m)/m*2*np.pi; v=(P[:,None]+r[:,None,None]*(np.cos(a)[None,:,None]*U[:,None]+np.sin(a)[None,:,None]*V[:,None])).reshape(-1,3); F=[]
    for i in range(n if closed else n-1):
        j=(i+1)%n
        for k in range(m): p,q=i*m+k,i*m+(k+1)%m; c,d=j*m+k,j*m+(k+1)%m; F+=[[p,q,c],[q,d,c]]
    if not closed:
        o=len(v); v=np.r_[v,P[:1],P[-1:]]
        for k in range(m): F+=[[o,(k+1)%m,k],[o+1,(n-1)*m+k,(n-1)*m+(k+1)%m]]
    f=np.array(F); vol=(np.cross(v[f[:,0]],v[f[:,1]])*v[f[:,2]]).sum(); return v,(f if vol>0 else f[:,::-1])
def spl(P,n): P=np.asarray(P,float); t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; return CS(t/t[-1],P)(np.linspace(0,1,n))
def rec(nom,m,mir=1,aof=B,**k):
    v,f=m; 
    if mir==1: z=np.abs(v[:,2])<4e-4; v=v.copy(); v[z,2]=0
    N=vnorm(v,f)
    if mir==1: N[z,2]=0; N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    A=ao(aof,v,N,(.01,.03,.06),(.3,.3,.3)) if aof is not None else np.ones(len(v)); r=pack(nom,v,f,N,np.clip(A,.25,1),**k)
    if mir: r['mir']=1
    return r
# ---------- selle montee sur le cheval (moitie z>0, symetrisee)
backY=lambda x:SU(np.c_[np.atleast_1d(x),np.zeros(np.size(x))])[:,0]
def seat():
    K=np.array([  # x, hauteur au-dessus du dos, demi-largeur, retombee, puissance
     [-.140,.030,.120,.012,2.4],[-.160,.045,.138,.026,2.5],[-.176,.066,.152,.044,2.7],[-.186,.092,.162,.064,2.9],[-.184,.114,.167,.078,3.0],[-.170,.126,.170,.086,3.1],[-.150,.125,.172,.084,3.2],[-.115,.110,.173,.070,3.1],[-.06,.088,.169,.055,3.0],[.00,.071,.153,.046,2.6],[.08,.060,.122,.044,2.2],[.17,.064,.094,.052,2.0],[.23,.077,.076,.066,1.9],[.275,.092,.066,.082,1.9],[.305,.098,.062,.088,1.9],[.324,.092,.059,.086,1.9],[.335,.076,.057,.074,1.9],[.334,.056,.054,.058,1.9],[.322,.040,.050,.044,1.9]])
    L=np.r_[0,np.cumsum(np.hypot(np.diff(K[:,0]),np.diff(K[:,1])))]; u=np.linspace(0,L[-1],46); xs,H_,W,D,pw=[PC(L,K[:,i])(u) for i in range(5)]; t=np.linspace(0,1,17)
    by=np.minimum(np.interp(xs,XG,backY(XG)),1.575); Y=(by+H_)[:,None]-D[:,None]*t[None]**pw[:,None]; Z=W[:,None]*t[None]; P=np.stack([np.broadcast_to(xs[:,None],Y.shape),Y,Z],-1)
    a,b=P.shape[:2]; N=np.cross(np.gradient(P,axis=1),np.gradient(P,axis=0)); N/=np.linalg.norm(N,axis=2,keepdims=True)+1e-9
    if N[a//2,b//2,1]<0: N=-N
    U=P-N*.006; U[:,0,2]=0; idt=np.arange(a*b).reshape(a,b); idu=idt+a*b; q=lambda I:np.concatenate([np.stack([I[:-1,:-1],I[1:,:-1],I[:-1,1:]],-1).reshape(-1,3),np.stack([I[1:,:-1],I[1:,1:],I[:-1,1:]],-1).reshape(-1,3)])
    def rim(i,j): return np.concatenate([np.stack([i[:-1],i[1:],j[:-1]],-1),np.stack([i[1:],j[1:],j[:-1]],-1)])
    ft=q(idt); v=np.concatenate([P.reshape(-1,3),U.reshape(-1,3)]); k=ft[len(ft)//4]; s=np.cross(v[k[1]]-v[k[0]],v[k[2]]-v[k[0]])@N.reshape(-1,3)[k[0]]>0
    r=rim(idt[:,-1],idu[:,-1]); k=r[len(r)//4]; s2=np.cross(v[k[1]]-v[k[0]],v[k[2]]-v[k[0]])[2]>0
    return v,np.concatenate([ft if s else ft[:,::-1],q(idu)[:,::-1] if s else q(idu),r if s2 else r[:,::-1]])
QF=[[.09,.300],[.20,.345],[.30,.385],[.40,.408],[.50,.392],[.57,.345],[.605,.290]]; QR=[[.09,-.02],[.20,.005],[.32,.035],[.45,.068],[.53,.095],[.58,.140],[.605,.205]]
def saddle():
    o=[]
    tF=[[0,.435],[.25,.452],[.46,.440],[.53,.425],[.565,.375]]; tR=[[0,-.215],[.25,-.262],[.46,-.268],[.53,-.250],[.565,-.195]]
    o.append(rec('tapis',flap(0,.565,tF,tR,.0085,.009,34,30,.02,.02)))
    pF=[[.030,.330],[.10,.335],[.17,.325],[.215,.280]]; pR=[[.030,-.150],[.10,-.172],[.17,-.150],[.215,-.080]]
    o.append(rec('panneau',flap(.030,.215,pF,pR,lambda x,s:.030+.012*np.clip((-x)/.17,0,1),.040,18,30,.32,.10)))
    fF=[[a,b-.022] for a,b in QF];fR=[[a,b+.020] for a,b in QR]; fF[-1][0]=fR[-1][0]=.590
    o.append(rec('faux-quartier',flap(.10,.590,fF,fR,.0215,.006,28,20,.04,.05)))
    tF2=[[.285,.352],[.36,.378],[.44,.378],[.505,.345]]; tR2=[[.285,.300],[.36,.322],[.44,.326],[.505,.312]]
    o.append(rec('taquet',flap(.285,.505,tF2,tR2,.0305,.024,16,12,.25,.45)))
    ms=[]
    for x0 in (.215,.250,.285):
        s=np.linspace(.16,.60,22); P,N=Sf(np.full(22,x0)+.02*(s-.16),s,.0272); ms.append(ribbon(P,N,.021,.0032))
    o.append(rec('sanglons',merge(*ms)))
    o.append(rec('quartier',flap(.090,.605,QF,QR,lambda x,s:.0385+.012*np.clip((x-.27)/.12,0,1)*np.clip((s-.25)/.08,0,1)*np.clip((.56-s)/.08,0,1),.0055,34,24,.04,.05)))
    P,N=Sf(np.linspace(.262,.198,8),np.full(8,.118),.0455); b=tube(np.r_[P[:1]-N[:1]*.012,P,P[-1:]-N[-1:]*.012],.0045); o.append(rec('couteau',b,aof=None))
    PF=[[.070,.300],[.13,.298],[.20,.290],[.255,.262],[.290,.205]]; PR=[[.070,.030],[.13,.040],[.20,.068],[.255,.108],[.290,.160]]
    o.append(rec('petit-quartier',flap(.070,.290,PF,PR,.0515,.0055,20,18,.06,.06)))
    o.append(rec('siege',seat()))
    # etriviere : suit le quartier puis pend a la verticale
    s=np.linspace(.118,.60,60); P,N=Sf(.230-.010*(s-.118)/.4,s,.0475); k=int(np.argmax(P[:,2])); zt=P[k,2]; top=P[:k+1]; nt=N[:k+1]; ys=np.linspace(P[k,1],.905,12)[1:]
    Pd=np.stack([np.full(11,P[k,0]),ys,np.full(11,zt)],-1); PP=np.r_[top,Pd]; NN=np.r_[nt,np.tile([0,0,1.],(11,1))]; PP=spl(PP,46); NN=np.stack([np.interp(np.linspace(0,1,46),np.linspace(0,1,len(NN)),NN[:,i]) for i in range(3)],-1)
    b1=ribbon(PP,NN,.026,.0030); PP2=PP+NN/np.linalg.norm(NN,axis=1,keepdims=True)*.0042; b2=ribbon(PP2,NN,.026,.0030); o.append(rec('etriviere',merge(b1,b2)))
    # etrier : oeil, branches, plancher (plan x-y, face au cheval)
    xc=PP[-1,0]; zc=zt+.002; y0=.905; e=tube([[xc+.019*np.cos(a),y0-.010+.008*np.sin(a),zc] for a in np.linspace(0,2*np.pi,20,endpoint=False)],.0035,8,True)
    br=[[xc+sx*q[0],y0-q[1],zc] for sx in (1,) for q in ()]; arc=np.array([[-.054,-.142],[-.062,-.105],[-.054,-.062],[-.030,-.030],[0,-.019],[.030,-.030],[.054,-.062],[.062,-.105],[.054,-.142]])
    A=spl(np.c_[xc+arc[:,0],y0+arc[:,1],np.full(9,zc)],34); bt=tube(A,.0052,10)
    pl=box([xc,y0-.144,zc],[.058,.0055,.022],.004); o.append(rec('etrier',merge(e,bt),aof=None)); o.append(rec('plancher',pl,aof=None))
    # sangle + boucles
    xsg=lambda s:.262+.075*np.clip((s-.50)/.35,0,1); send=float(np.interp(.335,XG,SEND)); s=np.linspace(.545,send,40); P,N=Sf(xsg(s),s,.0145); P[-1,2]=0; N[-1]=[0,-1,0]; w=np.interp(s,[.545,.60,send],[.062,.075,.105]); o.append(rec('sangle',ribbon(P,N,w,.011)))
    bs=[]
    for x0 in (.223,.292):
        P,N=Sf(np.array([x0]),np.array([.553]),.0335); n=N[0]; c=P[0]; t=np.array([0,-1,0])-n*(np.array([0,-1,0])@n); t/=np.linalg.norm(t); q=np.cross(t,n); L=[c+q*a*.015+t*b_*.013 for a,b_ in [(-1,-1),(0,-1.05),(1,-1),(1.05,0),(1,1),(0,1.05),(-1,1),(-1.05,0)]]; bs.append(tube(spl(np.array(L+L[:1]),25)[:-1],.0024,8,True)); bs.append(tube([c-t*.013,c+t*.012],.0018,6))
    o.append(rec('boucles',merge(*bs),aof=None)); return o
def box(c,r,b,ang=0):
    from skimage.measure import marching_cubes
    h=min(r)*.35; g=[np.arange(-q-3*h,q+3*h,max(h,q/14)) for q in r]; X,Y,Z=np.meshgrid(*g,indexing='ij'); q=[np.abs(a)-(rr-b) for a,rr in zip((X,Y,Z),r)]; F=np.sqrt(sum(np.maximum(a,0)**2 for a in q))+np.minimum(np.maximum(np.maximum(q[0],q[1]),q[2]),0)-b
    v,f,_,_=marching_cubes(F,0,spacing=[a[1]-a[0] for a in g]); v=v+np.array([a[0] for a in g]); f=f[:,::-1]; vol=(np.cross(v[f[:,0]],v[f[:,1]])*v[f[:,2]]).sum(); f=f if vol>0 else f[:,::-1]; v,f=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_count=600,agg=2); return v.astype(float)+np.array(c),f
# ---------- tete : filet et licol (moitie z>0, symetrisee), repere (u,v,w)
def loopP(c,d,off,th0,th1,n=40,rm=.32):
    """boucle dans le plan (d, lateral) : theta=0 vers d (dessus), pi = dessous"""
    c=np.array([*H(*c)]); D=HU*d[0]+HV*d[1]; D/=np.hypot(*D); th=np.linspace(th0,th1,n); R=np.c_[np.cos(th)[:,None]*D[None],np.sin(th)]; o=np.array([off(t) if callable(off) else off for t in th]); r=march(np.tile(c,(n,1)),R,o,rm,0.,B2); P=c+R*r[:,None]; N=grad(B2,P,.004); 
    if th0==0: P[0,2]=0;N[0,2]=0
    if abs(th1-np.pi)<1e-6: P[-1,2]=0;N[-1,2]=0
    return P,N
def sideP(uv,off,n=40,smooth=True):
    """ligne sur le cote de la tete, donnee en (u,v), projetee lateralement"""
    q=spl(np.array(uv,float),n); C=np.array([H(a,b,0) for a,b in q]); r=march(C,np.tile([0,0,1.],(n,1)),off,.2); P=C+np.c_[0*r,0*r,r]; N=grad(B,P,.004); return P,N
def buckle(P,N,i,w=.013,h=.012,lift=.004,r=.0016):
    c=P[i]+N[i]*lift; t=P[min(i+1,len(P)-1)]-P[max(i-1,0)]; t/=np.linalg.norm(t); n=N[i]-(N[i]@t)*t; n/=np.linalg.norm(n); q=np.cross(t,n); L=[c+q*a*w/1.0*.5*1.25+t*b*h*.5 for a,b in [(-1,-1),(0,-1.04),(1,-1),(1.04,0),(1,1),(0,1.04),(-1,1),(-1.04,0)]]; return merge(tube(spl(np.array(L+L[:1]),21)[:-1],r,7,True),tube([c-t*h*.5,c+t*h*.5],r*.8,6))
def filet():
    o=[]; O=.0042; wS=.0145; T=.0034; bk=[]
    # tetiere : passe derriere les oreilles jusqu'a la hauteur du frontal
    P,N=loopP((.030,-.055),(-.50,.87),O,0,1.36,34); o.append(rec('tetiere',ribbon(P,N,.024,.0040))); end=P[-1]
    e=end[:2]-POLL; eu,ev=(e@HU)/HS,(e@HV)/HS
    # frontal : sous les oreilles, d'une joue a l'autre
    P,N=loopP((.075,-.030),(.16,1.),O+.0012,0,1.50,36); o.append(rec('frontal',ribbon(P,N,.020,.0046)))
    # montants : du frontal a l'anneau du mors
    uvM=[(eu,ev),(.085,-.030),(.18,-.0455),(.30,-.056),(.42,-.066),(.492,-.074)]; P,N=sideP(uvM,O,46); o.append(rec('montant',ribbon(P,N,wS,T))); bk.append(buckle(P,N,12,.0145)); 
    # sous-gorge : part du haut du montant, passe derriere la ganache, lache
    P,N=loopP((.086,-.110),(-.30,1.),lambda t:.005+.020*np.clip((t-1.5)/1.2,0,1),.80,np.pi,44); o.append(rec('sous-gorge',ribbon(P,N,.0115,T))); bk.append(buckle(P,N,5,.0115))
    # muserolle + son montant
    P,N=loopP((.352,-.055),(.10,1.),O,0,np.pi,60); o.append(rec('muserolle',ribbon(P,N,np.interp(np.linspace(0,1,60),[0,.35,.6,1],[.025,.021,.0145,.0145]),.0042)))
    P2,N2=sideP([(eu-.004,ev-.012),(.075,-.058),(.17,-.075),(.27,-.075),(.352,-.066)],O-.0010,38); o.append(rec('montant-muserolle',ribbon(P2,N2,.0095,.0026)))
    # mors : canon + anneaux a olives
    c=H(.512,-.0745,0); wz=.066; rg=[]; R=.0345; 
    rg.append(tube([[c[0]+R*np.cos(a)*.98-HU[0]*0,c[1]+R*np.sin(a)-.012,wz+.0045*np.sin(a*1)] for a in np.linspace(0,2*np.pi,40,endpoint=False)],.0036,9,True)); 
    rg.append(tube(spl([[c[0],c[1],0],[c[0],c[1]+.0,.03],[c[0],c[1],.055],[c[0],c[1],wz+.004]],12),np.interp(np.linspace(0,1,12),[0,.1,.5,.85,1],[.0055,.0062,.0068,.0085,.0065]),10)); o.append(rec('mors',merge(*rg),aof=None))
    # renes : de l'anneau a l'encolure
    ring=np.array([c[0]-.024,c[1]-.032,wz+.002]); Q=[ring,[1.27,1.60,.105],[1.10,1.575,.125],[.94,1.60,.150],[.80,1.66,.150],[.69,1.715,.115],[.63,1.755,.045],[.612,1.772,0]]; P=spl(Q,64); 
    for _ in range(8): 
        d=B(P);g=grad(B,P,.004);m=(d<.007)&(np.arange(64)>10); P[m]+=g[m]*(.007-d[m])[:,None]
    P=spl(P[::3],64); P[-1,2]=0; N=grad(B,P,.004); k=np.clip(np.arange(64)/22,0,1)[:,None]; N=N*k+np.array([0,.25,.97])*(1-k); N[-1,2]=0; o.append(rec('renes',ribbon(P,N,.0165,.0032)))
    o.append(rec('boucles-filet',merge(*bk),aof=None)); return o
def licol():
    o=[]; O=.0055; w=.0235; T=.0042
    P,N=loopP((.030,-.055),(-.50,.87),O,0,1.42,34); o.append(rec('l-tetiere',ribbon(P,N,w,T))); e=P[-1][:2]-POLL; eu,ev=(e@HU)/HS,(e@HV)/HS
    P,N=sideP([(eu+.002,ev),(.13,-.062),(.22,-.072),(.305,-.080)],O,30); o.append(rec('l-montant',ribbon(P,N,w,T))); lo=P[-1]; hi=P[0]
    P,N=loopP((.318,-.060),(.13,1.),O+.0006,0,np.pi,56); o.append(rec('l-muserolle',ribbon(P,N,w,T))); bot=P[-1]
    P,N=loopP((.086,-.115),(-.26,1.),lambda t:.007+.018*np.clip((t-1.5)/1.2,0,1),.95,np.pi,40); o.append(rec('l-sous-gorge',ribbon(P,N,w*.92,T))); th=P[-1]
    a=np.linspace(0,1,14)[:,None]; L=bot*(1-a)+th*a; L[:,2]=0; L[:,1]-=.016*np.sin(np.pi*a[:,0]); o.append(rec('l-alliance',ribbon(L,np.tile([-HV[0],-HV[1],0],(14,1)),w,T),mir=0))
    def ringm(c,n,R=.016,r=.0026): 
        n=n/np.linalg.norm(n); u=np.cross(n,[0,1,0.]); u/=np.linalg.norm(u); q=np.cross(n,u); return tube([c+n*.004+u*R*np.cos(t)+q*R*np.sin(t) for t in np.linspace(0,2*np.pi,24,endpoint=False)],r,8,True)
    o.append(rec('l-anneaux',merge(ringm(lo,np.array([0,.0,1.])),ringm(hi,np.array([.0,.1,1.]))),aof=None))
    b=bot-np.array([HV[0],HV[1],0])*.018; o.append(rec('l-anneau-longe',tube([b+np.array([HU[0],HU[1],0])*.016*np.cos(t)+np.array([0,0,1.])*0*np.sin(t)-np.array([HV[0],HV[1],0])*.016*np.sin(t) for t in np.linspace(0,2*np.pi,24,endpoint=False)],.0028,8,True),mir=0,aof=None))
    m=b-np.array([HV[0],HV[1],0])*.020; q=np.array([-.02,-1,0]); mq=[tube(spl([m+[0,.008,0],m+[.010,-.004,0],m+[.010,-.030,0],m+[0,-.042,0],m+[-.010,-.030,0],m+[-.010,-.004,0],m+[0,.008,0]],26)[:-1],.0030,8,True),tube([m+[0,-.040,0],m+[0,-.066,0]],[.0055,.0060],10)]; o.append(rec('l-mousqueton',merge(*mq),mir=0,aof=None))
    e=m+[0,-.066,0]; o.append(rec('l-longe',tube(spl([e,e+[-.005,-.06,0],e+[-.02,-.18,.004],e+[-.06,-.33,.01],e+[-.13,-.48,.015]],40),.0085,10),mir=0,aof=None)); return o
def bust():
    lo,hi=[.70,1.40,0],[1.56,2.36,.20]; g=Grid(lo,hi,.003); build(g,OPS); X=g.ax[0][:,None,None];Y=g.ax[1][None,:,None]; n=np.array([.62,.785]); n/=np.hypot(*n); d=-((X-.80)*n[0]+(Y-1.66)*n[1]); g.F[:]=smax(g.F,np.broadcast_to(d,g.F.shape).astype(F32),.02)
    v,f=mc(g); v,f=simp(v,f,20000); v,f=clean(v,f); v[np.abs(v[:,2])<.0018,2]=0; I=RGI(g.ax,g.F,bounds_error=False,fill_value=.5); F=lambda P:I(np.c_[P[:,:2],np.abs(P[:,2])]); N=grad(F,v,.0024); s=v[:,2]==0; N[s,2]=0; N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9; f=orient(v,f,N); return pack('buste',v,f,N,ao(F,v,N),mir=1)
# ---------- protections (membres, z>0, symetrisees)
def sleeve(ax,ys,off,th,nt=36):
    ys=np.array(ys,float); n=len(ys); ax=np.array(ax,float); cx=np.interp(ys,ax[:,1],ax[:,0]); cz=np.interp(ys,ax[:,1],ax[:,2]); T=np.arange(nt)/nt*2*np.pi; C=np.stack([np.repeat(cx,nt),np.repeat(ys,nt),np.repeat(cz,nt)],-1); D=np.stack([np.tile(np.cos(T),n),np.zeros(n*nt),np.tile(np.sin(T),n)],-1)
    o=np.repeat(np.broadcast_to(off,(n,)),nt); r=march(C,D,o,.14); return C.reshape(n,nt,3),D.reshape(n,nt,3),r.reshape(n,nt)
def sleeveM(ax,ys,off,th,nt=36):
    C,D,r=sleeve(ax,ys,off,th,nt); n=len(ys); e=np.linspace(0,1,n); pf=np.sqrt(np.clip(1-(1-np.clip(np.minimum(e,1-e)/.10,0,1))**2,0,1))[:,None]*th/2; O=C+D*(r+pf)[...,None]; I=C+D*(r-pf)[...,None]; v=np.concatenate([O.reshape(-1,3),I.reshape(-1,3)]); F=[]
    for i in range(n-1):
        for k in range(nt): a,b,c,d=i*nt+k,i*nt+(k+1)%nt,(i+1)*nt+k,(i+1)*nt+(k+1)%nt; F+=[[a,c,b],[b,c,d]]; m=n*nt; F+=[[a+m,b+m,c+m],[b+m,d+m,c+m]]
    f=np.array(F); N=vnorm(v,f); f=f if (N[:n*nt]*D.reshape(-1,3)).sum()>0 else f[:,::-1]; return v,f
def protections():
    AF=[[.560,.10,.133],[.515,.20,.133],[.492,.27,.133],[.495,.50,.136]]; AH=[[-.668,.10,.138],[-.715,.20,.138],[-.738,.27,.138],[-.752,.55,.144]]; o=[]
    o.append(rec('guetre',sleeveM(AF,np.linspace(.232,.462,20),.0075,.010),aof=None)); o.append(rec('guetre-sangles',merge(*[sleeveM(AF,np.linspace(y-.011,y+.011,6),.0135,.004) for y in (.30,.365,.43)]),aof=None))
    o.append(rec('protege-boulet',sleeveM(AH,np.linspace(.208,.318,14),.0075,.011),aof=None)); o.append(rec('protege-boulet-sangle',sleeveM(AH,np.linspace(.277,.299,6),.0140,.004),aof=None))
    t=np.linspace(0,1,14); T=np.arange(40)/40*2*np.pi; y=.168-.140*t; cx=.532+.062*t**.9; rx=.047+.044*t**1.2; rz=.045+.034*t**1.2; P=np.stack([cx[:,None]+rx[:,None]*np.cos(T),np.repeat(y[:,None],40,1),.133+rz[:,None]*np.sin(T)],-1); P=np.concatenate([P,P[:,:1]],1); N=np.cross(np.gradient(P,axis=0),np.gradient(P,axis=1)); N/=np.linalg.norm(N,axis=2,keepdims=True)+1e-9
    if N[5,0,0]<0: N=-N
    o.append(rec('cloche',merge(slab(P,N,.005,np.minimum(edge(14,.06)[:,None],1)*np.ones((1,41)))),aof=None)); return o
# ---------- pied detaille : x vers la pince, y vers le haut, vue de dessous possible
def fmesh(F,lo,hi,h,n,name,cut=None,**k):
    ax=[np.arange(lo[i],hi[i]+h/2,h) for i in range(3)]; X,Y,Z=ax[0][:,None,None],ax[1][None,:,None],ax[2][None,None,:]; V=np.broadcast_to(F(X,Y,Z),[len(a) for a in ax]).astype(F32).copy()
    for i in range(3): s=[slice(None)]*3; s[i]=0; V[tuple(s)]=np.maximum(V[tuple(s)],h*.5); s[i]=-1; V[tuple(s)]=np.maximum(V[tuple(s)],h*.5)
    v,f,_,_=marching_cubes(V,0,spacing=(h,)*3); v=v+np.array([a[0] for a in ax]); f=f[:,::-1]; v,f=simp(v.astype(np.float32),f.astype(np.int32),n); v,f=clean(v,f); I=RGI(ax,V,bounds_error=False,fill_value=.05); N=grad(I,v,h*1.3); f=orient(v,f,N); A=ao(I,v,N,(.003,.008,.016),(.35,.35,.3)); return pack(name,v,f,N,np.clip(A,.3,1),**k)
def pied():
    def do(x,y,z):
        yy=np.clip(y,0,.12); xt=.074-.72*yy; xh=-.060-.42*yy; c=.004-.55*yy; w=.0655-.13*yy; dx=x-c; nx=np.where(dx>0,dx/(xt-c),-dx/(c-xh)); n=np.where(dx>0,2.05,2.5); r=(np.abs(nx)**n+np.abs(z/w)**n)**(1/n)+1e-6; rho=np.sqrt(dx*dx+z*z); return rho*(1-1/r)
    ycor=lambda x:.082+.16*(x+.02)                                  # plan de la couronne
    def tri(x,z,m=0):  # fourchette vue de dessous
        ax,bx,hw=.030,-.066,.0285; s=np.hypot(hw,ax-bx); d1=((np.abs(z))*(ax-bx)-(ax-x)*hw)/s; return np.maximum(np.maximum(d1,bx-x),x-ax)+m
    arr=lambda x,z:np.maximum(-.044-x,0)  # ouverture en talon
    heel=lambda x,z:smax(-(x+.046),-(np.abs(z)-.031),.004)         # >0 hors zone ouverte
    gap=lambda x,z:np.minimum(-(x+.046),-(np.abs(z)-.031))         # >0 a l'interieur de l'echancrure
    paroi=lambda x,y,z:smax(smax(np.maximum(do(x,y,z),-(do(x,y,z)+np.interp(x,[-.06,.06],[.0068,.0100]))),np.maximum(-y,y-ycor(x)),.0015),gap(x,z),.004)
    lb=lambda x,y,z:np.maximum(np.maximum(np.maximum(do(x,y,z)+.0098-(.06-x)*.0,-(do(x,y,z)+.0135)),np.maximum(.0018-y,y-.03)),gap(x,z))
    ys=lambda x,z:.0045+.0095*np.clip(1-((x-.005)/.058)**2-(z/.050)**2,0,1)
    gro=lambda x,y,z:np.minimum.reduce([np.asarray(Cone([.030,.009,s*.0045],[-.060,.004,s*.0335],.0040,.0068).d(x,y,z)) for s in (-1,1)])
    sole=lambda x,y,z:smax(smax(np.maximum(do(x,y,z)+.0132,np.maximum(ys(x,z)-y,y-.034)),-gro(x,y,z),.003),np.minimum(-(tri(x,z)-.001),.0185-y),.002)
    four=lambda x,y,z:smax(smax(smax(tri(x,z)+.0035,(.0045+.0035*np.clip((x+.06)/.09,0,1))-y,.006),y-.036,.004),-np.asarray(Cone([-.010,.0045,0],[-.080,.002,0],.0042,.0105).d(x,y,z)),.003)
    barr=lambda x,y,z:np.minimum.reduce([np.maximum(np.asarray(Cone([-.050,.0062,s*.0405],[-.006,.0095,s*.0205],.0058,.0030).d(x,y,z)),do(x,y,z)+.004) for s in (-1,1)])
    glo=lambda x,y,z:smin(smin(np.asarray(Cone([-.060,.028,.0225],[-.078,.060,.0200],.0165,.0175).d(x,y,z)),np.asarray(Cone([-.060,.028,-.0225],[-.078,.060,-.0200],.0165,.0175).d(x,y,z)),.004),np.asarray(Ell([-.078,.062,0],[.020,.022,.034]).d(x,y,z)),.018)
    cou=lambda x,y,z:np.sqrt(np.maximum(np.abs(do(x,y,z)+.0035)-.0015,0)**2+np.maximum(np.abs(y-ycor(x)-.004)-.0035,0)**2)-.0042
    patu=lambda x,y,z:smax(smin(np.asarray(Cone([-.050,.088,0],[-.118,.190,0],.0425,.0350,.98).d(x,y,z)),np.asarray(Ell([-.043,.086,0],[.0500,.024,.0480],-9).d(x,y,z)),.02),y-.205,.006)
    L=[-.125,-.004,-.075];M=[.085,.115,.075]; o=[]
    o.append(fmesh(paroi,[-.115,-.004,-.072],[.082,.110,.072],.0013,9000,'paroi')); o.append(fmesh(lb,[-.08,-.002,-.07],[.08,.034,.07],.0010,2600,'ligne-blanche')); o.append(fmesh(sole,[-.08,-.002,-.07],[.08,.036,.07],.0013,5200,'sole'))
    o.append(fmesh(four,[-.082,-.004,-.04],[.04,.040,.04],.0012,4200,'fourchette')); o.append(fmesh(barr,[-.07,-.004,-.055],[.01,.02,.055],.0010,1800,'barres')); o.append(fmesh(glo,[-.10,-.002,-.055],[-.03,.075,.055],.0014,2600,'glomes')); o.append(fmesh(cou,[-.115,.05,-.07],[.05,.110,.07],.0013,3400,'couronne')); o.append(fmesh(patu,[-.165,.05,-.07],[.03,.212,.07],.0022,3600,'paturon'))
    # fer : branches, pincon, etampures, clous
    ho=[(a,s) for s in (-1,1) for a in (26,46,68,90)]; pts=[]
    for a,s in ho:
        th=np.radians(a); lo_,hi_=0,.09
        for _ in range(30):
            m=(lo_+hi_)/2; lo_,hi_=(m,hi_) if do(np.array(.004+m*np.cos(th)),np.array(0.),np.array(s*m*np.sin(th)))<-.0095 else (lo_,m)
        pts.append((.004+lo_*np.cos(th),s*lo_*np.sin(th)))
    fer=lambda x,y,z:smax(smax(smax(smax(np.maximum(do(x,0*y,z)-.0015,-(do(x,0*y,z)+np.interp(x,[-.06,.075],[.0185,.0235]))),np.abs(y+.0055)-.0052,.002),-(x+.058),.003),np.minimum(-(x+.022),.031+.10*(x+.058)-np.abs(z)),.003),-np.minimum.reduce([np.maximum(np.maximum(np.abs(x-a)-.0021,np.abs(z-b)-.0021),0*y-1) for a,b in pts]),.0004)
    ferp=lambda x,y,z:smin(fer(x,y,z),np.maximum(np.maximum(np.abs(do(x,y,z)-.0012)-.0014,np.abs(z)-(.012-.55*np.clip(y,0,1))),np.maximum(-.010-y,-(x-.02))),.002)
    o.append(fmesh(ferp,[-.07,-.014,-.072],[.082,.024,.072],.0009,9000,'fer')); cl=[tube([[a,-.0112,b],[a,-.004,b]],[.0030,.0018],6) for a,b in pts]; o.append(rec('clous',merge(*cl),mir=0,aof=None)); return o
# ---------- materiel de pansage (repere propre a chaque outil, pose a plat, y vers le haut)
def outils():
    o=[]; RB=lambda x,y,z,c,r,b:(lambda q:np.sqrt(np.maximum(q[0],0)**2+np.maximum(q[1],0)**2+np.maximum(q[2],0)**2)+np.minimum(np.maximum(np.maximum(q[0],q[1]),q[2]),0)-b)([np.abs(x-c[0])-(r[0]-b),np.abs(y-c[1])-(r[1]-b),np.abs(z-c[2])-(r[2]-b)]); C=lambda a,b,r1,r2,x,y,z:np.asarray(Cone(a,b,r1,r2).d(x,y,z))
    OV=lambda x,z,a,b:(lambda r,rho:rho*(1-1/r))(np.sqrt((x/a)**2+(z/b)**2)+1e-6,np.sqrt(x*x+z*z)); S=lambda F,b,h,n,nm,**k:o.append(fmesh(F,b[0],b[1],h,n,nm,**k))
    S(lambda x,y,z:smin(C([-.07,.012,0],[.02,.012,0],.0115,.0095,x,y,z),np.asarray(Ell([-.045,.012,0],[.035,.012,.0125]).d(x,y,z)),.01),([-.09,-.004,-.02],[.04,.03,.02]),.0015,1800,'cure-pied/manche',col='#c8442f')
    o.append(rec('cure-pied/crochet',merge(tube(spl([[.018,.012,0],[.050,.012,0],[.074,.016,0],[.084,.030,0],[.083,.046,0]],24),np.interp(np.linspace(0,1,24),[0,.7,1],[.0042,.0040,.0022]),9)),mir=0,aof=None,mat='metal'))
    S(lambda x,y,z:smax(smax(OV(x,z,.074,.047),np.abs(y-.020)-.0055,.003),-np.maximum(OV(x,z,.052,.027),.018-y),.002),([-.08,.008,-.055],[.08,.032,.055]),.0014,2600,'etrille/corps',col='#2f6fb0')
    ang=lambda x,z,a,b:np.arctan2(z/b,x/a)
    S(lambda x,y,z:np.minimum.reduce([smax(np.maximum(np.abs(OV(x,z,a,b))-.0022,np.maximum(y-.018,.002+.0045*(np.cos(ang(x,z,a,b)*k)>0)-y)),np.abs(OV(x,z,a,b))-.0022,.001) for a,b,k in ((.070,.043,44),(.052,.028,32),(.034,.014,20))]),([-.08,-.001,-.052],[.08,.022,.052]),.0011,6500,'etrille/dents',col='#2a639e')
    o.append(rec('etrille/sangle',ribbon(spl([[0,.018,-.048],[0,.036,-.034],[0,.046,0],[0,.036,.034],[0,.018,.048]],26),np.gradient(spl([[0,.018,-.048],[0,.036,-.034],[0,.046,0],[0,.036,.034],[0,.018,.048]],26),axis=0)[:,[0,2,1]]*np.array([0,1,-1.]),.030,.003),mir=0,aof=None,col='#20242c'))
    def brush(nm,a,b,hb,hp,colb,colp,nx,nz,strap,r=.0036,box_=False):
        base=(lambda x,y,z:RB(x,y,z,[0,hp+hb/2,0],[a,hb/2,b],.006)) if box_ else (lambda x,y,z:smax(OV(x,z,a,b),np.abs(y-hp-hb/2)-hb/2,.006)); S(base,([-a-.006,hp-.004,-b-.006],[a+.006,hp+hb+.006,b+.006]),.0018,1600,nm+'/bois',col=colb)
        G=[]; rng=np.random.default_rng(3)
        for i in range(nx):
            for j in range(nz):
                x=(i+.5)/nx*2-1; z=(j+.5)/nz*2-1
                if (not box_) and x*x+z*z>.94: continue
                x*=a*.90; z*=b*.86; G.append(tube([[x,hp+.001,z],[x*1.03+rng.uniform(-.001,.001),hp*.45,z*1.04],[x*1.07+rng.uniform(-.002,.002),.0005+rng.uniform(0,.0015),z*1.10]],[r*.72,r*1.02,r*1.12],6))
        o.append(rec(nm+'/poils',merge(*G),mir=0,aof=None,col=colp))
        if strap: P=spl([[0,hp+hb*.4,-b-.002],[0,hp+hb+.016,-b*.72],[0,hp+hb+.026,0],[0,hp+hb+.016,b*.72],[0,hp+hb*.4,b+.002]],26); T=np.gradient(P,axis=0); o.append(rec(nm+'/sangle',ribbon(P,np.c_[0*T[:,0],T[:,2],-T[:,1]],.032,.003),mir=0,aof=None,col='#5a3a22'))
    brush('bouchon',.095,.030,.020,.050,'#b9783f','#d9b56a',15,5,False,.0050,True); brush('brosse-douce',.088,.044,.016,.022,'#8a4b28','#2e2622',17,9,True,.0050)
    S(lambda x,y,z:RB(x,y,z,[0,.024,0],[.058,.023,.038],.013)+.0016*np.sin(x*420)*np.sin(z*390+1)*np.sin(y*400),([-.066,-.004,-.046],[.066,.052,.046]),.0018,3800,'eponge/corps',col='#e9b93d')
    te=[C([x,.006,-.018],[x,.005,.022],.0020,.0011,0,0,0) for x in ()]
    S(lambda x,y,z:np.minimum(RB(x,y,z,[0,.006,-.026],[.062,.0055,.011],.004),np.maximum(np.maximum(np.abs(((x+.0725)%.0085)-.00425)-.0017+.0005*np.clip(z/.03,0,1),np.abs(y-.006)-.0026),np.maximum(np.abs(x)-.058,np.maximum(-.022-z,z-.026)))),([-.07,-.002,-.042],[.07,.016,.032]),.0011,6000,'peigne/corps',col='#3f8f6b')
    # couteau de chaleur : lame courbe + manche
    a=np.linspace(-1.25,1.25,40); P=np.c_[.034+.062*np.sin(a)*0+.055*(1-np.cos(a)),np.full(40,.013),.062*np.sin(a)]; P[:,0]=.105-P[:,0]; N=np.gradient(P,axis=0)[:,[2,1,0]]*np.array([1,0,-1.]); o.append(rec('couteau-chaleur/lame',ribbon(P,N,.026,.0030),mir=0,aof=None,mat='metal')); S(lambda x,y,z:smin(C([-.085,.013,0],[.050,.013,0],.0105,.0085,x,y,z),np.asarray(Ell([-.05,.013,0],[.045,.013,.014]).d(x,y,z)),.01),([-.11,-.004,-.02],[.08,.03,.02]),.0017,1500,'couteau-chaleur/manche',col='#22303f')
    # epoussette : linge plie
    S(lambda x,y,z:RB(x,y-.004*np.sin(x*38+z*22)-.002*np.sin(z*70),z,[0,.011+.0*x,0],[.072,.0095,.055],.007),([-.085,-.006,-.068],[.085,.034,.068]),.0022,2600,'epoussette/tissu',col='#d6d2c4'); S(lambda x,y,z:RB(x,y-.004*np.sin(x*38+z*22)-.002*np.sin(z*70),z,[.010,.028,.006],[.058,.0085,.044],.007),([-.075,.010,-.055],[.09,.050,.068]),.0022,2200,'epoussette/tissu',col='#d6d2c4')
    # pinceau et pot de graisse
    S(lambda x,y,z:np.maximum(np.maximum(np.sqrt(x*x+z*z)-.036,np.abs(y-.030)-.030),-np.maximum(np.sqrt(x*x+z*z)-.033,.052-y)),([-.042,-.002,-.042],[.042,.064,.042]),.0017,2400,'graisse/pot',col='#3a4a3c'); S(lambda x,y,z:np.maximum(np.sqrt(x*x+z*z)-.0345,np.abs(y-.049)-.0045),([-.038,.04,-.038],[.038,.056,.038]),.0017,800,'graisse/contenu',col='#1d1a16')
    o.append(rec('graisse/manche',tube([[.075,.010,.045],[.030,.050,.012]],[.0058,.0050],9),mir=0,aof=None,col='#b9783f')); o.append(rec('graisse/poils',tube([[.030,.050,.012],[.016,.062,.002]],[.009,.0065],10),mir=0,aof=None,col='#2b2420')); return o
if __name__=='__main__':
    import sys
    t=time.time(); w=sys.argv[1:] or ['selle','filet','protections','pied','outils']; D=''
    if 'selle' in w: write(D+'selle.json',saddle())
    if 'filet' in w: write(D+'filet.json',filet()); write(D+'licol.json',licol())
    if 'buste' in w: write(D+'buste.json',[bust()])
    if 'protections' in w: write(D+'protections.json',protections())
    if 'pied' in w: write(D+'pied.json',pied())
    if 'outils' in w: write(D+'outils.json',outils())
    print(time.time()-t)
