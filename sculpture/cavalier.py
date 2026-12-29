# Le cavalier, en équilibre au-dessus de la selle, étriers chaussés à l'obstacle
import numpy as np, time, sys
from gear import *
from sdf import *
from bake import write
def U(parts,k):
    def F(x,y,z):
        d=None
        for p in parts:
            q=p.d(x,y,z); d=q if d is None else smin(d,q,k)
        return d
    return F
class Sym:
    def __init__(s,p): s.p=p
    def d(s,x,y,z): return s.p.d(x,y,np.abs(z))
# points clés, dans le repère du cheval : x vers l'avant, y vers le haut
HAN=(-.030,1.745,.095); GEN=(.285,1.375,.352); CHE=(.085,1.000,.378); POI=(.270,.985,.392)
EPA=(.235,2.130,.158); COU=(.300,1.890,.232); MAI=(.560,1.795,.092)
def veste():
    t=[Ell((.000,1.815,0),(.118,.120,.142),-28),Ell((.085,1.945,0),(.112,.150,.148),-32),Ell((.180,2.080,0),(.108,.120,.168),-38),Cone((.225,2.130,0),(.262,2.200,0),.070,.054)]
    b=[Sym(Cone(EPA,COU,.056,.050)),Sym(Cone(COU,(.505,1.822,.112),.052,.036)),Sym(Ell((.215,2.118,.150),(.070,.058,.058)))]
    return U(t+b,.055)
def culotte(): return U([Ell((-.045,1.755,0),(.128,.112,.150),-20),Sym(Cone(HAN,GEN,.108,.068)),Sym(Ell((-.075,1.745,.075),(.100,.092,.085),-15)),Sym(Cone(GEN,(.235,1.270,.362),.066,.060))],.05)
def bottes():
    p=[Sym(Cone((.262,1.325,.360),(.170,1.165,.376),.069,.063)),Sym(Cone((.170,1.165,.376),CHE,.063,.043)),Sym(Cone(CHE,(.060,.950,.376),.044,.034)),Sym(Cone((.095,.965,.379),POI,.036,.032)),Sym(Ell((.255,.972,.391),(.062,.026,.038),4))]; F=U(p,.03)
    return lambda x,y,z: np.maximum(F(x,y,z),np.minimum((y-1.338)+(x-.262)*.42,.2))
def tete(): return U([Cone((.262,2.195,0),(.315,2.285,0),.050,.050),Ell((.372,2.372,0),(.085,.108,.075),-10),Ell((.415,2.325,0),(.045,.042,.044)),Ell((.458,2.368,0),(.016,.018,.012))],.03)
def bombe():
    c=Ell((.352,2.432,0),(.142,.112,.112),-8); v=Ell((.470,2.408,0),(.082,.013,.088),-14); n=Ell((.262,2.372,0),(.052,.062,.082),0)
    F=U([c,n],.03)
    def G(x,y,z):
        d=F(x,y,z); d=np.maximum(d,-(y-2.372-(x-.352)*.16-np.where(x<.31,(x-.31)*.9,0))); return smin(d,v.d(x,y,z),.018)
    return G
def cheveux(): return U([Ell((.300,2.350,0),(.078,.075,.078),-10),Ell((.238,2.300,0),(.036,.048,.044),-20)],.03)
def gants(): return U([Sym(Ell(MAI,(.050,.040,.030),-20)),Sym(Cone((.500,1.824,.114),(.530,1.808,.103),.040,.037))],.02)
def etriers():
    o=[]; m=[]
    for s in (1,-1):
        a=np.linspace(0,1,24); P=np.stack([.236+0*a,.952+.118*np.sin(np.pi*a)**.62+.0,s*(.391+.064*np.cos(np.pi*a))],-1); m.append(tube(P,np.full(24,.0052),8)); Q=np.array([[.236,.950,s*.327],[.236,.948,s*.391],[.236,.950,s*.455]]); m.append(tube(spl(Q,14),np.full(14,.0125),8))
        L=np.array([[.236,1.066,s*.391],[.262,1.20,s*.352],[.262,1.38,s*.318],[.236,1.53,s*.170]]); o.append(tube(spl(L,20),np.full(20,.0085),7))
    return merge(*m),merge(*o)
if __name__=='__main__':
    t=time.time(); h=.0065; o=[]
    for nom,F,lo,hi,n in (('c-veste',veste(),(-.16,1.68,-.32),(.60,2.28,.32),4200),('c-culotte',culotte(),(-.22,1.18,-.46),(.39,1.90,.46),3600),('c-bottes',bottes(),(-.02,.90,-.47),(.37,1.40,.47),3200),('c-peau',tete(),(.18,2.12,-.12),(.52,2.52,.12),1800),('c-cheveux',cheveux(),(.18,2.22,-.12),(.42,2.46,.12),700),('c-bombe',bombe(),(.18,2.28,-.14),(.60,2.58,.14),2600),('c-yeux',U([Sym(Ell((.4485,2.386,.0315),(.0065,.0105,.0080)))],.002),(.42,2.36,-.06),(.47,2.41,.06),500),('c-gants',gants(),(.44,1.73,-.16),(.64,1.87,.16),1000)):
        o.append(fmesh(F,lo,hi,h if nom not in('c-peau','c-bombe','c-gants','c-cheveux','c-yeux') else .0016 if nom=='c-yeux' else .0045,n,nom)); print(nom,round(time.time()-t,1),'s',o[-1]['nv'],o[-1]['nf'])
    m,l=etriers(); o.append(rec('c-etrier',m,mir=0,aof=None,mat='metal')); o.append(rec('c-etriviere',l,mir=0,aof=None))
    write('cavalier.json',o)
