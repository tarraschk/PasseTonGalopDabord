# Mors, bride, enrênements, protections : modèles des Galops 4 à 7
import numpy as np, time, sys
from gear import *
Y0=.012
def ringXZ(cx,cz,R,r,ex=1.,ez=1.,a0=0.,a1=2*np.pi,n=44,m=9,y=Y0):
    full=abs(a1-a0-2*np.pi)<1e-6; a=np.linspace(a0,a1,n,endpoint=not full); return tube(np.stack([cx+R*ex*np.cos(a),0*a+y,cz+R*ez*np.sin(a)],-1),r,m,full)
def line(pts,rs,n=24,m=10,y=Y0):
    p=np.array([[a,y if len(q)<1 else y+q[0],b] for a,b,*q in pts],float); p=spl(p,n) if len(p)>2 else np.linspace(p[0],p[1],n); return tube(p,np.interp(np.linspace(0,1,n),np.linspace(0,1,len(rs)),rs),m)
def ball(x,z,r,y=Y0,ex=1.,ez=1.):
    t=np.linspace(0,np.pi,9); return tube(np.stack([x+0*t,0*t+y,z-r*ez*np.cos(t)],-1)+0,np.maximum(r*np.sin(t),r*.12),10)
def link(c,t,n,R=.0050,r=.0015):
    q=np.cross(t,n); q/=np.linalg.norm(q); a=np.linspace(0,2*np.pi,11,endpoint=False); return tube(np.array([c+t*R*1.25*np.cos(u)+q*R*.80*np.sin(u) for u in a]),r,5,True)
def chaine(P,pas=.0078,R=.0050,r=.0015,up=np.array([0,1.,0])):
    P=np.asarray(P,float); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; n=max(3,int(L[-1]/pas)); Q=np.stack([np.interp(np.linspace(0,L[-1],n),L,P[:,i]) for i in range(3)],-1); T=np.gradient(Q,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); o=[]
    for i in range(n):
        u=up if np.ndim(up)==1 else up[min(int(i/n*len(up)),len(up)-1)]; a=np.cross(T[i],u); a/=np.linalg.norm(a)+1e-9; b=np.cross(a,T[i]); o.append(link(Q[i],T[i],(b+a) if i%2 else (b-a),R,r))
    return merge(*o)
def demi(s,x1=.0615,droop=-.011,rj=.0060,re=.0092,x0=.0065):
    return line([(s*x0,droop),(s*x1*.45,droop*.62),(s*x1*.8,droop*.18),(s*x1,0)],[rj,.0072,.0084,re],22,12)
def joint(z=-.011,x=0.):
    a=np.linspace(0,2*np.pi,18,endpoint=False); A=np.stack([x-.0035+.0060*np.cos(a),0*a+Y0,z+.0052*np.sin(a)],-1); B_=np.stack([x+.0035+.0060*np.cos(a),Y0+.0052*np.sin(a),0*a+z],-1); return merge(tube(A,.0024,7,True),tube(B_,.0024,7,True))
def mors():
    o=[]; S2=(-1,1); add=lambda nom,ms,**k:o.append(rec(nom,merge(*ms),mir=0,aof=None,mat='metal',**k))
    bouche=lambda:[demi(-1),demi(1),joint()]
    add('mo-anneaux',bouche()+[ball(s*.0625,0,.0100) for s in S2]+[ringXZ(s*.0965,0,.0345,.0036) for s in S2])
    add('mo-olives',bouche()+[line([(s*.0665,-.0185),(s*.0650,0),(s*.0665,.0185)],[.0044,.0092,.0044],18,12) for s in S2]+[ringXZ(s*.0965,0,.0325,.0038,.96,1.06) for s in S2])
    add('mo-aiguilles',bouche()+[line([(s*.0665,-.022),(s*.0655,0),(s*.0665,.022)],[.0050,.0085,.0050],16,12) for s in S2]+[line([(s*.0665,-.082),(s*.0670,0),(s*.0665,.082)],[.0024,.0042,.0024],22,9) for s in S2]+[ball(s*.0665,t*.084,.0046) for s in S2 for t in S2]+[ringXZ(s*.0680,0,.0300,.0036,1.15,1.,-np.pi/2 if s>0 else np.pi/2,np.pi/2 if s>0 else 1.5*np.pi,28) for s in S2])
    lk=[line([(s*.0165,-.012),(s*.034,-.0075),(s*.050,-.0025),(s*.0615,0)],[.0060,.0072,.0084,.0092],20,12) for s in S2]
    add('mo-double',lk+[line([(-.0085,-.0125),(0,-.0125),(.0085,-.0125)],[.0034,.0070,.0034],12,12)]+[ringXZ(s*.0125,-.0122,.0046,.0019,n=16,m=6) for s in S2]+[ball(s*.0625,0,.0100) for s in S2]+[ringXZ(s*.0965,0,.0345,.0036) for s in S2])
    def dee(s): 
        a=np.linspace(-np.pi/2,np.pi/2,30); c,q=np.cos(a),np.sin(a); x=.0675+.047*np.sign(c)*np.abs(c)**.72; z=.0335*np.sign(q)*np.abs(q)**.86; P=np.stack([s*x,0*x+Y0,z],-1); return tube(np.r_[P,P[:1]],.0038,9)
    add('mo-verdun',bouche()+[line([(s*.0665,-.0315),(s*.0660,0),(s*.0665,.0315)],[.0048,.0078,.0048],18,12) for s in S2]+[dee(s) for s in S2])
    add('mo-baucher',bouche()+[ball(s*.0630,0,.0092) for s in S2]+[ringXZ(s*.0915,-.006,.0265,.0037) for s in S2]+[line([(s*.0760,.0150),(s*.0735,.030),(s*.0735,.050)],[.0046,.0040,.0036],14,10) for s in S2]+[ringXZ(s*.0735,.0625,.0125,.0034,n=26) for s in S2])
    def branches(x,h,b,rh=.0105,rb=.0125): return [line([(s*x,h),(s*(x+.001),0),(s*x,-b)],[.0040,.0058,.0040],22,10) for s in S2]+[ringXZ(s*x,h+rh,rh,.0030,n=24) for s in S2]+[ringXZ(s*x,-b-rb,rb,.0030,n=26) for s in S2]
    ch=lambda x,z,c:chaine(np.stack([np.linspace(-x,x,60),Y0+.016-.004*np.abs(np.linspace(-1,1,60)),c+(z-c)*np.abs(np.linspace(-1,1,60))**2.2],-1))
    add('mo-pelham',[line([(-.066,0),(-.03,.0075),(0,.010),(.03,.0075),(.066,0)],[.0090,.0078,.0074,.0078,.0090],34,12)]+branches(.0690,.034,.078)+[ringXZ(s*.0890,0,.0215,.0034,n=34) for s in S2]+[ch(.069,.044,-.028)])
    g=[ringXZ(s*.0965,0,.0345,.0040) for s in S2]+[ball(s*.0625,0,.0100) for s in S2]+[ringXZ(s*.0965,-.1135,.0130,.0032,n=26) for s in S2]+[ringXZ(s*.0965,.1035,.0100,.0028,n=22) for s in S2]+[ball(s*.0965,t*.0345,.0062) for s in S2 for t in S2]
    add('mo-releveur',bouche()+g); o.append(rec('mo-releveur',merge(*[line([(s*.0965,-.101),(s*.0965,.094)],[.0040,.0040],20,9) for s in S2]),mir=0,aof=None,col='#7a4526'))
    port=[(-.066,0),(-.046,0),(-.024,.001),(-.0165,.012),(-.009,.0245),(0,.0275),(.009,.0245),(.0165,.012),(.024,.001),(.046,0),(.066,0)]
    add('mo-bride',[line(port,[.0088,.0080,.0072,.0066,.0066,.0066,.0066,.0066,.0072,.0080,.0088],60,12)]+branches(.0690,.044,.080,.0110,.0120)+[ch(.069,.050,-.032)])
    return o
# ---------- bride montee sur la tete (moitie z>0, symetrisee)
def bride():
    o=[]; O=.0042; T=.0032; bk=[]
    P,N=loopP((.030,-.055),(-.50,.87),O,0,1.36,34); o.append(rec('b-tetiere',ribbon(P,N,.026,.0042))); e=P[-1][:2]-POLL; eu,ev=(e@HU)/HS,(e@HV)/HS
    P,N=loopP((.075,-.030),(.16,1.),O+.0014,0,1.50,36); o.append(rec('b-frontal',ribbon(P,N,.021,.0046)))
    P,N=loopP((.086,-.110),(-.30,1.),lambda t:.005+.020*np.clip((t-1.5)/1.2,0,1),.80,np.pi,44); o.append(rec('b-sous-gorge',ribbon(P,N,.0115,T)))
    P,N=loopP((.330,-.055),(.10,1.),O,0,np.pi,60); o.append(rec('b-muserolle',ribbon(P,N,np.interp(np.linspace(0,1,60),[0,.35,.6,1],[.030,.025,.0150,.0150]),.0046)))
    # mors de bride : oeil, branche superieure, canon, branche inferieure, anneau
    zb=.0735; c=H(.523,-.0790,0); a=np.radians(30); d=HU*np.cos(a)-HV*np.sin(a); d=np.array([d[0],d[1],0])/np.hypot(*d); hv=np.array([HV[0],HV[1],0]); n=np.array([0,0,1.])
    up=c-d*.044+n*zb; lo=c+d*.080+n*(zb+.004); mid=c+n*(zb+.001)
    bar=lambda p,q,r0,r1:tube(np.linspace(p,q,12),np.linspace(r0,r1,12),9)
    def rg(cc,R,r,u=None,v=None): 
        u=d if u is None else u; v=np.cross(n,d) if v is None else v; return tube([cc+u*R*np.cos(t)+v*R*np.sin(t) for t in np.linspace(0,2*np.pi,26,endpoint=False)],r,8,True)
    o.append(rec('b-branche-sup',merge(bar(up+d*.010,mid,.0040,.0056),rg(up,.0105,.0030)),aof=None,mat='metal')); o.append(rec('b-branche-inf',bar(mid,lo-d*.012,.0056,.0038),aof=None,mat='metal')); o.append(rec('b-anneau',rg(lo,.0125,.0030),aof=None,mat='metal'))
    pz=np.array([0,.009,.0165,.024,.046,.0735]); ph=np.array([.0275,.0245,.012,.001,0,0]); q=np.stack([c-d*h_+n*z_ for z_,h_ in zip(pz,ph)]); q=spl(q,30); q[0,2]=0; o.append(rec('b-canon',tube(q,np.interp(np.linspace(0,1,30),[0,.4,1],[.0062,.0068,.0085]),11),aof=None,mat='metal'))
    # crochet et gourmette, sous la barbe
    cr=[up+n*.004,up+n*.007+d*.010,up+n*.003+d*.020-hv*.004]; o.append(rec('b-crochet',tube(spl(cr,12),.0022,7),aof=None,mat='metal'))
    P,N=loopP((.492,-.082),(0.,1.),.0055,1.75,np.pi,40); P=np.r_[[cr[-1]],P]; N=np.r_[N[:1],N]; P=spl(P,60); N=np.stack([np.interp(np.linspace(0,1,60),np.linspace(0,1,len(N)),N[:,i]) for i in range(3)],-1); o.append(rec('b-gourmette',chaine(P,.0076,.0052,.0017,N),aof=None,mat='metal'))
    # filet de bride : petits anneaux, un peu plus haut dans la bouche
    f=H(.497,-.0700,0); zf=.0670; R=.0235; ax=[np.array([HU[0],HU[1],0]),hv]; fr=f+n*zf; o.append(rec('b-filet',merge(tube([fr+ax[0]*R*np.cos(t)+ax[1]*R*np.sin(t)-hv*.006 for t in np.linspace(0,2*np.pi,34,endpoint=False)],.0029,8,True),tube(spl([f*[1,1,0],f+n*.03,f+n*.055,f+n*(zf+.003)],12),np.interp(np.linspace(0,1,12),[0,.1,.5,.85,1],[.0045,.0052,.0060,.0072,.0055]),10)),aof=None,mat='metal'))
    # montants
    uu=(up[:2]-POLL); uu=((uu@HU)/HS,(uu@HV)/HS); P,N=sideP([(eu,ev),(.085,-.030),(.18,-.0440),(.30,-.054),(.41,-.061),(uu[0]-.012,uu[1])],O,46); P[-6:]=P[-6:]+(up-d*.012-P[-1])*np.linspace(0,1,6)[:,None]; o.append(rec('b-montant-bride',ribbon(P,N,.0165,.0040))); bk.append(buckle(P,N,12,.0165))
    P,N=sideP([(eu-.012,ev-.018),(.080,-.054),(.17,-.0660),(.29,-.0730),(.40,-.0760),(.468,-.0740)],O-.0008,44); P[-6:]=P[-6:]+(fr-ax[0]*(R)-hv*.006-P[-1])*np.linspace(0,1,6)[:,None]; o.append(rec('b-montant-filet',ribbon(P,N,.0100,.0030))); bk.append(buckle(P,N,13,.0105))
    def rene(p0,Q,w,k0=24,off=.007):
        P=spl(np.r_[[p0],Q],64)
        for _ in range(8): dd=B(P);g=grad(B,P,.004);m=(dd<off)&(np.arange(64)>10); P[m]+=g[m]*(off-dd[m])[:,None]
        P=spl(P[::3],64); P[-1,2]=0; N=grad(B,P,.004); k=np.clip(np.arange(64)/k0,0,1)[:,None]; N=N*k+np.array([0,.25,.97])*(1-k); N[-1,2]=0; return ribbon(P,N,w,.0030)
    o.append(rec('b-renes-filet',rene(fr-ax[0]*0-hv*(R+.006),[[1.27,1.625,.108],[1.10,1.615,.128],[.94,1.645,.150],[.80,1.695,.146],[.69,1.735,.105],[.63,1.768,.040],[.612,1.780,0]],.0165)))
    o.append(rec('b-renes-bride',rene(lo+d*.012,[[1.27,1.515,.112],[1.10,1.505,.132],[.94,1.545,.158],[.80,1.620,.160],[.69,1.685,.122],[.63,1.735,.048],[.612,1.752,0]],.0105)))
    o.append(rec('b-boucles',merge(*bk),aof=None,mat='metal')); return o
# ---------- enrenements
def cord(P,r=.0042,n=60,delta=.010,lock=()):
    P=spl(P,n) if len(P)>2 else np.linspace(P[0],P[1],n)
    for _ in range(4): 
        d=B(P); g=grad(B,P,.004); m=(d<delta); m[0]=m[-1]=False; P[m]+=g[m]*(delta-d[m])[:,None]
        P[1:-1]=P[1:-1]*.6+(P[:-2]+P[2:])*.2
    return P
def strap(P,w=.020,t=.0034,side=None):
    N=grad(B,P,.006); N=(N+np.roll(N,1,0)+np.roll(N,-1,0)); N/=np.linalg.norm(N,axis=1,keepdims=True); return ribbon(P,N,w,t)
def enren():
    o=[]; bas=float(np.interp(.335,XG,backY(XG))) if 0 else None
    xs=[.335,.40,.47,.545,.62,.69,.75,.800,.838]; ys=[]
    for x in xs:  # dessous du corps, dans l'axe
        lo_,hi_=.70,1.30
        for _ in range(24):
            m=(lo_+hi_)/2; ins=B(np.array([[x,m,0.]]))[0]<0; lo_,hi_=(lo_,m) if ins else (m,hi_)
        ys.append(hi_)
    M_=np.array([[x,y-.012,0] for x,y in zip(xs,ys)]); F=np.array([.880,1.215,0]); mil=np.r_[M_,[[.872,1.150,0]],[F]]
    bit=np.array([1.3703-.004,1.636-.016,.070]); nq=H(.040,-.050,0); nq[2]=float(march(np.array([[nq[0],nq[1],0]]),np.array([[0,0,1.]]),.012,.2,0.,B2)[0]); hands=np.array([.625,1.765,.045])
    def milieu(w=.024): 
        P=spl(mil,60); P[:,2]=0; T_=np.gradient(P,axis=0); N=np.stack([T_[:,1],-T_[:,0],0*T_[:,0]],-1); N*=np.sign(N[:,1:2]*-1+1e-9); return ribbon(P,N,w,.0040)
    def anneau(c,R=.015,r=.0028,u=(1,0,0),v=(0,1,0)): u=np.array(u,float); v=np.array(v,float); return tube([c+u*R*np.cos(t)+v*R*np.sin(t) for t in np.linspace(0,2*np.pi,24,endpoint=False)],r,8,True)
    def collier():
        top=np.array([.505,1.665,0]); D=top-F; L=np.hypot(D[0],D[1]); D/=L; C0=(top+F)/2; th=np.linspace(0,np.pi,60); R=np.cos(th)[:,None]*D+np.sin(th)[:,None]*np.array([0,0,1.]); r=march(np.tile(C0,(60,1)),R,.0075,.62); P=C0+R*r[:,None]; P[-1]=np.where([1,1,1],P[-1],0); P[0,2]=P[-1,2]=0; N=grad(B,P,.006); N[0,2]=N[-1,2]=0; return ribbon(P,N,.020,.0036)
    # martingale a anneaux
    ra=np.array([1.055,1.560,.131]); a=cord([F,F+[.045,.090,.045],ra-[.0,.022,0]],delta=.012); o.append(rec('e-martingale-anneaux',milieu(),mir=0)); o.append(rec('e-martingale-anneaux',merge(collier(),strap(a,.017)),aof=None)); o.append(rec('e-martingale-anneaux',anneau(ra,.0165,.0030,(0,1,0),(.25,0,.97)),aof=None,mat='metal'))
    # martingale fixe
    nb=loopP((.352,-.055),(.10,1.),.0042,0,np.pi,60)[0][-1]; P=np.linspace(F,nb,40); P[:,2]=0; P[:,1]-=.018*np.sin(np.linspace(0,np.pi,40)); T_=np.gradient(P,axis=0); o.append(rec('e-martingale-fixe',merge(milieu(),ribbon(P,np.stack([T_[:,1],-T_[:,0],0*T_[:,0]],-1),.020,.0036)),mir=0,aof=None)); o.append(rec('e-martingale-fixe',collier(),aof=None))
    # renes allemandes : sangle, poitrail, anneaux du mors, mains
    a=cord([F,F+[.10,.09,.035],bit+[-.012,-.006,-.004]],delta=.012); b=cord([bit+[-.006,-.010,.008],[1.27,1.560,.112],[1.10,1.545,.136],[.94,1.585,.160],[.80,1.650,.156],[.69,1.705,.118],hands],delta=.009); o.append(rec('e-renes-allemandes',milieu(.022),mir=0)); o.append(rec('e-renes-allemandes',merge(strap(a,.017),strap(b,.017)),aof=None))
    # collier de chasse : du poitrail aux anneaux de la selle
    a=cord([F-[.018,.010,-.0],[.835,1.265,.075],[.735,1.385,.150],[.600,1.500,.160],[.460,1.560,.115],[.345,1.585,.085]],delta=.010); o.append(rec('e-collier-chasse',milieu(.026),mir=0)); o.append(rec('e-collier-chasse',strap(a,.024),aof=None)); o.append(rec('e-collier-chasse',anneau(F-[.012,.010,0],.021,.0034,(0,0,1),(.35,.94,0)),mir=0,aof=None,mat='metal'))
    # chambon et gogue : cordelettes par la nuque
    a=cord([F,F+[.055,.20,.060],[1.000,1.700,.095],nq+[.004,-.030,0]],delta=.013); b=np.array(sideP([(.052,-.052),(.16,-.082),(.30,-.090),(.42,-.090),(.500,-.088)],.013,40)[0]); b=np.r_[[nq],b[2:-2],[bit+[-.006,.004,.004]]]
    for nm in ('e-chambon','e-gogue'):
        o.append(rec(nm,milieu(.024),mir=0)); ms=[tube(a,.0046,8),tube(spl(b[::3],50),.0046,8)]
        if nm=='e-gogue': c=cord([bit+[-.008,-.012,-.002],F+[.22,.15,.040],F+[.006,.004,.004]],delta=.012); ms.append(tube(c,.0046,8))
        o.append(rec(nm,merge(*ms),aof=None,col='#d8342c')); o.append(rec(nm,anneau(nq,.0125,.0026,(HU[0],HU[1],0),(HV[0],HV[1],0)),aof=None,mat='metal'))
        P,N=loopP((.022,-.055),(-.50,.87),.0095,0,1.22,30); o.append(rec(nm,ribbon(P,N,.024,.0060),col='#2a1a10'))
    # surfaix
    s=np.linspace(0,float(np.interp(.300,XG,SEND)),70); P,N=Sf(np.full(70,.300),s,.010); P[0,2]=P[-1,2]=0; N[0]=[0,1,0]; N[-1]=[0,-1,0]; sx=ribbon(P,N,np.interp(s,[0,.16,.30,.95],[.115,.110,.085,.085]),.0085); Pp,Np=Sf(np.full(18,.300),np.linspace(.035,.20,18),.021); pad=ribbon(Pp,Np,.130,.020); o.append(rec('e-surfaix',merge(sx,pad)))
    an=[]
    for q in (.10,.24,.36,.48): Q,Nq=Sf(np.array([.318]),np.array([q]),.022); n=Nq[0]; u=np.array([1.,0,0]); v=np.cross(n,u); v/=np.linalg.norm(v); an.append(anneau(Q[0]+u*.012,.0155,.0028,u,v)); 
    o.append(rec('e-surfaix',merge(*an),aof=None,mat='metal')); at=Sf(np.array([.340]),np.array([.36]),.022)[0][0]
    # renes fixes
    a=cord([bit+[-.010,-.004,.004],[1.10,1.505,.150],[.80,1.420,.235],[.55,1.345,.285],at],delta=.012); o.append(rec('e-renes-fixes',strap(a,.019),aof=None))
    # cavecon
    P,N=loopP((.330,-.055),(.10,1.),.0080,0,np.pi,60); cv=ribbon(P,N,np.interp(np.linspace(0,1,60),[0,.30,.5,1],[.040,.036,.020,.018]),.0110); P1_,N1=loopP((.030,-.055),(-.50,.87),.0045,0,1.42,34); e=P1_[-1][:2]-POLL; eu,ev=(e@HU)/HS,(e@HV)/HS; P2,N2=sideP([(eu,ev),(.13,-.052),(.23,-.062),(.325,-.066)],.0050,34); P3,N3=loopP((.120,-.110),(-.20,1.),lambda t:.006+.010*np.clip((t-1.5)/1.2,0,1),.95,np.pi,40); o.append(rec('e-cavecon',merge(cv,ribbon(P1_,N1,.022,.0040),ribbon(P2,N2,.018,.0036),ribbon(P3,N3,.016,.0034))))
    f=P[0]+N[0]*.010; hv=np.array([HV[0],HV[1],0]); hu=np.array([HU[0],HU[1],0]); k=int(60*.24); o.append(rec('e-cavecon',merge(anneau(f+hv*.010,.0135,.0030,hv,(0,0,1))),mir=0,aof=None,mat='metal')); o.append(rec('e-cavecon',anneau(P[k]+N[k]*.016,.0120,.0028,N[k],hu),aof=None,mat='metal'))
    return o
# ---------- protections de transport et bandes
def spire(ax,y0,y1,off,h,n=70,nt=40,amp=.0032,th=.0045):
    ys=np.linspace(y0,y1,n); C,D,r=sleeve(ax,ys,off,th,nt); a=np.arange(nt)/nt; saw=((ys[:,None]-y0)/h+a[None])%1.; r=r+amp*(1-saw)*(.35+.65*np.clip(np.minimum(np.linspace(0,1,n),1-np.linspace(0,1,n))/.06,0,1))[:,None]
    pf=np.sqrt(np.clip(1-(1-np.clip(np.minimum(np.linspace(0,1,n),1-np.linspace(0,1,n))/.03,0,1))**2,0,1))[:,None]*th/2; O=C+D*(r+pf)[...,None]; I=C+D*(r-pf)[...,None]; v=np.concatenate([O.reshape(-1,3),I.reshape(-1,3)]); F=[]; m=n*nt
    for i in range(n-1):
        for k in range(nt): a_,b_,c_,d_=i*nt+k,i*nt+(k+1)%nt,(i+1)*nt+k,(i+1)*nt+(k+1)%nt; F+=[[a_,c_,b_],[b_,c_,d_]]
    for i,rv in ((0,1),(n-1,0)):
        for k in range(nt): a_,b_=i*nt+k,i*nt+(k+1)%nt; q=[[a_,b_,a_+m],[b_,b_+m,a_+m]]; F+=q if rv else [x[::-1] for x in q]
    f=np.array(F); N=vnorm(v,f); f=f if (N[:m]*D.reshape(-1,3)).sum()>0 else f[:,::-1]; return v,f
def bandes():
    AF=[[.560,.10,.133],[.515,.20,.133],[.492,.27,.133],[.495,.50,.136],[.500,.64,.142]]; AH=[[-.668,.10,.138],[-.715,.20,.138],[-.738,.27,.138],[-.752,.55,.144],[-.735,.66,.146],[-.700,.76,.150]]; o=[]
    for ax,a,b in ((AF,.250,.462),(AH,.250,.515)):
        o.append(rec('bande-repos',spire(ax,a+.012,b-.012,.0135,.046),aof=None)); o.append(rec('bande-coton',sleeveM(ax,np.linspace(a-.012,b+.012,16),.0085,.010),aof=None,col='#f3f1ea'))
        o.append(rec('bande-travail',spire(ax,.205,b-.004,.0075,.060,amp=.0024),aof=None))
    o.append(rec('transport',sleeveM(AF,np.linspace(.098,.585,34),np.interp(np.linspace(0,1,34),[0,.12,.3,1],[.020,.017,.015,.017]),.020),aof=None)); o.append(rec('transport',sleeveM(AH,np.linspace(.098,.735,40),np.interp(np.linspace(0,1,40),[0,.12,.3,1],[.020,.017,.015,.018]),.020),aof=None))
    o.append(rec('transport-sangles',merge(*[sleeveM(AF,np.linspace(y-.013,y+.013,6),.0290,.0045) for y in (.215,.330,.445,.545)],*[sleeveM(AH,np.linspace(y-.013,y+.013,6),.0290,.0045) for y in (.215,.330,.445,.690)]),aof=None)); return o
if __name__=='__main__':
    t=time.time(); D=''; w=sys.argv[1:] or ['mors','bride','enren','bandes']
    for k in w: write(D+k+'.json',globals()[k]()); print(k,round(time.time()-t,1),'s')
