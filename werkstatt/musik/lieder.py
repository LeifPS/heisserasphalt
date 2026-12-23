"""Fünf Lieder für die Radiosender. Aufruf: python3 lieder.py [1..5]"""
import sys,os,subprocess,wave
from functools import lru_cache
from band import *
SFZ=Sf2();rnd=np.random.default_rng(11)
@lru_cache(600)
def _n(bk,pr,m,v,d,hell,vib,rel):return SFZ.note(bk,pr,m,v,d,vib=vib,hell=hell,rel=rel)
def inst(L,spur,t,pr,m,v,d,pan=0,hell=1.,vib=0,rel=None,bk=0,bend=None,g=1,los=.006):
    v=float(np.clip(v+rnd.normal(0,.03),.05,1));y=SFZ.note(bk,pr,m,v,d,bend,vib,hell,rel) if bend else _n(bk,pr,m,round(v*16)/16,round(d,2),hell,vib,rel);L.leg(spur,t,y,pan,g,los)
KIT={'k':36,'s':38,'x':37,'h':42,'o':46,'p':44,'r':51,'g':53,'c':49,'C':57,'t':50,'m':47,'f':43,'F':41,'b':56,'T':54}
def trommel(L,takt,muster,kit=0,g=1):
    """muster: {'k':'x...x...'} Zeichen: x laut, o mittel, . leise Pause=-"""
    for n,z in muster.items():
        for i,c in enumerate(z.replace(' ','')):
            if c=='-':continue
            v={'X':1,'x':.86,'o':.6,'.':.3}[c];sp='becken' if n in'hoprgcCT' else 'kick' if n=='k' else 'snare' if n in'sx' else 'toms'
            q=16*i/len(z.replace(' ',''));inst(L,sp,L.t(takt,q)+(.004 if n=='s' else 0),kit,KIT[n],v,.5,bk=128,g=g,los=.004,pan={'h':.25,'o':.25,'r':-.35,'g':-.35,'c':-.4,'C':.45,'t':.3,'f':-.3,'F':-.45}.get(n,0))
def melo(L,takt,txt,fn):
    """'E5:4 G5:2 -:2' Sechzehntel, Zusätze: ~ Vibrato, ^ von unten gezogen, ! betont, _ kurz"""
    q=0
    for w in txt.split():
        a,d=w.split(':');z=''.join(c for c in d if c in'~^!_');d=float(''.join(c for c in d if c not in'~^!_'))
        if a!='-':
            t0,t1=L.t(takt,q),L.t(takt,q+d);fn(t0,midi(a),(t1-t0)*(.5 if'_'in z else .96),z)
        q+=d
    assert abs(q%16)<1e-6,(q,txt)
def egit(L,spur,t,noten,v,d,daempf=0,pan=0,hoch=0,los=.007,**k):
    for i,m in enumerate(sorted(noten,reverse=bool(hoch))):L.leg(spur,t+i*.007*rnd.uniform(.7,1.3),saite(m,float(np.clip(v+rnd.normal(0,.04),.1,1)),d,daempf=daempf,ab=.12+rnd.uniform(-.02,.02),**k),pan,1,los)
def mix(L,plan,hall,ziel=-14.5,ende=None):
    """plan: Spur -> (Pegel dB rms, Hallanteil, Funktion)"""
    aus=np.zeros((2,L.n));hs=np.zeros((2,L.n))
    for k,x in L.S.items():
        db,h,fn=plan[k];x=fn(x) if fn else x;p=(x**2).mean(0);a=p>p.max()*1e-4;r=np.sqrt(p[a].mean()) if a.any() else 1;x=x*(10**(db/20)/r);aus+=x;hs+=x*h
    w=fftconvolve(hs,hall,axes=1)[:,:L.n];aus+=eq(w,('hp',180,2,0));x,l=meister(aus,ziel);e=int(L.dauer*SR)+int((ende or 2.6)*SR);x=x[:,:e];f=int(1.2*SR);x[:,-f:]*=np.linspace(1,0,f)**2;return x,l
def gchord(g,art):return [g+12+i for i in art]
# ------------------------------------------------------------------ 1 Rock
def asphalt():
    L=Lied(126,68);A={'E':40,'G':43,'A':45,'B':47,'C':48,'D':50}
    F=dict(kv={'k':'x-----x-x-------','s':'----X-------X---','h':'x-o-x-o-x-o-x-o-'},kc={'k':'x---- -x-x-x-----','s':'----X-------X--.','o':'x---x---x---x---'})
    def power(sp,b,q,d,r,v=.85,mu=0,pan=0):
        t=L.t(b,q);egit(L,sp,t,[r,r+7,r+12] if not mu else [r,r+7],v,(L.t(b,q+d)-t)*(.92 if not mu else .7),daempf=mu,hell=.42)
    riff=[(0,2,'E',0),(2,1,'E',.8),(3,1,'E',.8),(4,2,'G',0),(6,1,'E',.8),(7,1,'E',.8),(8,3,'A',0),(11,1,'E',.8),(12,2,'G',0),(14,2,'E',0)];riff2=riff[:6]+[(8,2,'A',0),(10,2,'B',0),(12,2,'D',0),(14,2,'B',0)]
    def bass(b,L_):
        for q,d,r,v in L_:
            m=A[r];m=m-12 if m>43 else m;t=L.t(b,q);L.leg('bass',t,saite(m-12+(12 if m-12<28 else 0) if False else (m-12 if m-12>=28 else m),v,(L.t(b,q+d)-t)*.93,ab=.18,hell=.5,hart=.8),0,1,.004)
    def riffe(b,n,gits=('gl','gr')):
        for i in range(n):
            for q,d,r,mu in(riff2 if i%4==3 else riff):
                for s in gits:power(s,b+i,q,d,A[r],.9 if not mu else .65,mu)
    def riffbass(b,n):
        for i in range(n):bass(b+i,[(q,d,r,.9 if not mu else .7) for q,d,r,mu in(riff2 if i%4==3 else riff)])
    def dr(b,n,m,fill=1,crash=1):
        for i in range(n):
            q=dict(m)
            if i==0 and crash:q['c']='X---------------'
            if fill and i==n-1:q['s']='----X---o-oxXxxX';q['t']='--------x-------';q['f']='----------x-----';q['k']='x-----x-x---x---'
            trommel(L,b+i,q,16)
    def arp(b,folge):
        V={'E':[52,59,64,67,71],'C':[48,55,64,67,72],'G':[55,59,62,67,71],'D':[50,57,62,66,74],'A':[45,57,60,64,69],'B':[47,54,59,63,66]}
        for i,r in enumerate(folge):
            for k,j in enumerate([0,2,3,4,2,3,1,4]):t=L.t(b+i,k*2);L.leg('clean',t,saite(V[r][j],.55+.15*(k%4==0),L.b*1.6,ab=.2,hell=.35),.35 if i&1 else .25,1)
    def chor(b,mel=1,gg=1):
        for i,r in enumerate(['C','G','D','E','C','G','D','B']):
            for q,d,v,mu in((0,3,.95,0),(3,3,.85,0),(6,2,.85,0),(8,3,.9,0),(11,1,.6,.7),(12,2,.85,0),(14,2,.85,0)):
                for s in('gl','gr'):power(s,b+i,q,d,A[r],v,mu)
            bass(b+i,[(q,2,r,.9) for q in range(0,16,2)]);inst(L,'orgel',L.t(b+i,0),18,A[r]+12,.6,L.b*3.9);[inst(L,'orgel',L.t(b+i,0),18,A[r]+12+z,.6,L.b*3.9) for z in((4 if r in'CGDB' else 3),7,12)]
        if mel:
            for i,z in enumerate(["E5:6^ D5:2 B4:4 G4:4","B4:6~ A4:2 G4:4 B4:4","A4:4 B4:4 D5:6~ E5:2","E5:10~ -:2 B4:2 D5:2","E5:6^ G5:2 F#5:4 E5:4","D5:6~ B4:2 A4:4 G4:4","F#5:4^ E5:4 D5:4 A4:4","B4:12~ -:4"]):melo(L,b+i,z,lead)
    def lead(t,m,d,z):
        be=[(0,-2),(.03,-2),(.17,0)] if'^'in z else None;L.leg('lead',t,saite(m,.95 if'!'in z else .82,d+.05,ab=.1,hell=.4,halt=2.6,bend=be,vib=.45 if d>.35 or'~'in z else 0),0,1)
    b=0;riffe(0,4,('gl',));[trommel(L,i,{'p':'x---x---x---x---'},16) for i in(2,)];trommel(L,3,{'s':'--------oooxxxXX','k':'--------x---x---'},16);b=4
    riffe(4,4);riffbass(4,4);dr(4,4,F['kv']);b=8
    def vers(b,voll):
        fo=['E','E','C','D','E','E','A','B'];arp(b,fo)
        for i,r in enumerate(fo):
            bass(b+i,[(q,2,r,.8 if q%4==0 else .62) for q in range(0,16,2)])
            if voll:
                for q in range(0,16,2):power('gl' if voll<2 else 'gr',b+i,q,2,A[r],.6 if q%8 else .75,.85)
        dr(b,8,{**F['kv'],'x':'-'*16})
        for i,z in enumerate(["-:4 B4:2 B4:2 D5:2 B4:2 A4:2 G4:2","B4:8~ -:8","-:4 C5:2 C5:2 E5:4 D5:4","D5:3 B4:3 A4:6~ -:4","-:4 B4:2 B4:2 D5:2 E5:2 D5:2 B4:2","G4:6 A4:2 B4:6~ -:2","C5:4 B4:4 A4:4 E4:4","F#4:4 A4:4 B4:8~"]):melo(L,b+i,z,lambda t,m,d,z:inst(L,'sax',t,66,m-12 if m>71 else m-12+0,.72,d,vib=.18 if d>.4 else 0,los=.01))
    vers(8,1);chor(16);riffe(24,4);riffbass(24,4);dr(24,4,F['kv']);dr(16,8,F['kc']);vers(28,2);chor(36);dr(36,8,F['kc'])
    # Solo
    for i,r in enumerate(['E','E','G','A','E','E','C','D']):
        for q,d,mu in((0,2,0),(2,1,.8),(3,1,.8),(4,2,.8),(6,2,0),(8,2,.8),(10,2,.8),(12,2,0),(14,2,.8)):
            for s in('gl','gr'):power(s,44+i,q,d,A[r],.8 if not mu else .62,mu)
        bass(44+i,[(q,2,r,.88) for q in range(0,16,2)])
    dr(44,8,{'k':'x--x--x-x--x----','s':'----X-------X--.','r':'x-x-x-x-x-x-x-x-'})
    for i,z in enumerate(["-:2 B4:2 D5:2 E5:6^~ G5:2 E5:2","D5:1 E5:1 D5:1 B4:1 A4:2 B4:2 G4:2 A4:2 E4:4~","G4:1 A4:1 B4:1 D5:1 E5:2 G5:2 A5:8^~","A5:2 G5:2 E5:2 D5:2 E5:1 D5:1 B4:1 A4:1 B4:4~","E5:1 G5:1 E5:1 B4:1 E5:1 G5:1 E5:1 B4:1 G5:1 A5:1 G5:1 E5:1 G5:1 A5:1 B5:1 A5:1","B5:8^~ A5:2 G5:2 E5:2 G5:2","E5:2 G5:2 C6:6^~ B5:2 G5:2 E5:2","F#5:2 A5:2 D6:8^~ -:4"]):melo(L,44+i,z,lead)
    arp(52,['C','G','D','E']);[inst(L,'streich',L.t(52+i,0),48,m,.6,L.b*4.1) for i,c in enumerate([(48,55,64,72),(43,55,62,71),(50,57,66,74),(52,59,67,76)]) for m in c]
    [bass(52+i,[(0,14,r,.7)]) for i,r in enumerate('CGDE')];[trommel(L,52+i,{'k':'x-------x-------','p':'----x-------x---'},16) for i in range(3)];trommel(L,55,{'s':'....ooooxxxxXXXX','k':'x---x---x---x---'},16)
    chor(56);dr(56,8,F['kc']);riffe(64,3);riffbass(64,3);dr(64,3,F['kv'],0)
    for s in('gl','gr'):power(s,67,0,14,40,1)
    bass(67,[(0,14,'E',1)]);trommel(L,67,{'k':'X','c':'X','C':'X'},16)
    G=lambda p,n:(lambda x:np.roll(amp(x,n,mitte=1),0)*np.array([[1-max(0,p)],[1+min(0,p)]]))
    return mix(L,dict(gl=(-19,.1,lambda x:amp(x*np.array([[1.],[1.]]),5.5)*np.array([[1.],[.12]])),gr=(-19,.1,lambda x:eq(amp(x,6.5,mitte=-1),('gl',1500,2,.8))*np.array([[.12],[1.]])),bass=(-17,.0,lambda x:komp(eq(np.tanh(x*2.2),('lp',3200,2,0),('gl',90,3,.8),('gl',800,3,.9)),-20,4)),
      kick=(-15.5,.04,lambda x:komp(eq(x,('gl',62,5,1),('gl',350,-6,.8),('gl',3600,6,.9)),-14,4)),snare=(-19.5,.28,lambda x:komp(eq(x,('gl',200,3,.9),('gl',4500,4,.7)),-16,4,.004)),becken=(-27,.1,lambda x:eq(x,('hp',350,2,0))),toms=(-21,.25,lambda x:eq(x,('gl',110,4,.8))),clean=(-25,.35,lambda x:(lambda y:y+echo(y,L.b*.75,.3))(amp(x,.6,hoehe=5))),lead=(-17.5,.3,lambda x:(lambda y:y+echo(y,L.b*.75,.28)*.5)(amp(x,9,mitte=1.5))),sax=(-19,.3,lambda x:komp(eq(x,('hp',160,2,0),('gl',1800,3,.8)),-18,3)),orgel=(-26,.2,lambda x:orgelkabinett(x,[(0,6)])),streich=(-22,.4,None)),raum(1.3),-13.5)
# ------------------------------------------------------------------ 2 Hafenlicht (Jazz, ruhig)
def hafen():
    L=Lied(80,44,.61,2,saat=5);V={'Gm9':(43,[58,62,65,69]),'C13':(36,[58,62,64,69]),'Fj9':(41,[57,60,64,67]),'Dm9':(38,[53,60,64,69]),'Bj9':(46,[57,62,65,72]),'Am7':(45,[55,60,64,67]),'A7':(45,[55,61,65,70]),'C7+':(36,[58,61,64,68]),'D7+':(38,[54,60,63,70]),'Ebj':(39,[55,58,62,65])}
    TA=['Gm9','C13','Fj9','Dm9','Gm9','C13','Fj9','D7+'];TB=['Bj9','Am7','Gm9','Fj9','Ebj','Dm9','Gm9','C7+']
    def takte(b,fo,voll=2):
        for i,c in enumerate(fo):
            g,v=V[c];n=V[fo[(i+1)%len(fo)]][0];T=L.b
            for q,d,s in(((0,5,.62),(6,6,.45),(14,2,.36)) if i%2 else ((0,9,.6),(10,5,.42))):
                for k,m in enumerate(v):inst(L,'rhodes',L.t(b+i,q)+k*.009,4,m,s+.05*(k==3),d/4*T*1.05,hell=.8,pan=(k-1.5)*.12)
            if voll>0:
                t5=g+7 if g<43 else g-5;an=n+1 if n<g else n-1
                W=[(0,4,g),(4,4,g+(3 if 'm' in c else 4)),(8,4,t5),(12,4,an)] if voll>1 else [(0,7,g),(8,6,t5),(14,2,an)]
                for q,d,m in W:inst(L,'bass',L.t(b+i,q),32,m if m>=33 else m+12,.72,d/4*T*.95,hell=.9)
            if voll>1:trommel(L,b+i,{'k':'o-------.-------' if i%2 else 'o---------.-----','p':'----o-------o---','r':'x---x-o-x---x-o-','s':'--.---.o--.---.-' if i%4!=3 else '--.---.o--o.ooo-'},40)
            elif voll==1:trommel(L,b+i,{'r':'o---o-.-o---o-.-','p':'----.-------.---'},40)
    def flg(t,m,d,z):inst(L,'tromp',t,59,m,.7 if d>.3 else .6,d,vib=.22 if d>.7 else 0,bend=[(0,-.6),(.07,0)] if d>.4 and '^'in z else None,los=.016)
    def git(t,m,d,z):L.leg('git',t,saite(m,.62,d+.25,ab=.3,hell=.62,halt=.8,vib=.12 if d>.6 else 0),-.25,1,.012)
    def vib(t,m,d,z):inst(L,'vibra',t,11,m,.6,d+.5,los=.012)
    MA=["-:4 D5:3 F5:1 A5:6~ G5:2","E5:6 D5:2 A4:8~","-:2 C5:2 E5:2 G5:2 E5:4^ C5:4","D5:3 C5:1 A4:4 F4:8~","-:4 D5:3 F5:1 A5:4 C6:4^","B5:4 A5:4 E5:8~","G5:3 E5:1 C5:4 A4:4 G4:4","F#4:4 A4:4 C5:4 Eb5:4"]
    MB=["D5:10~ C5:2 D5:4","C5:6 G4:10~","-:4 Bb4:2 D5:2 F5:4 A5:4","G5:6^ E5:2 C5:8~","-:4 Bb4:4 D5:4 F5:4","E5:3 F5:1 E5:2 D5:2 A4:8~","Bb4:4 D5:4 F5:4 A5:4","G#5:6 E5:2 C#5:8~"]
    def gm(b,M,f):[melo(L,b+i,z,f) for i,z in enumerate(M)]
    takte(0,TA[:4],0);gm(0,["-:8 D5:2 F5:2 A5:4","E5:16~","-:8 C5:2 E5:2 G5:4","F5:16~"],vib)
    takte(4,TA);gm(4,MA,flg);takte(12,TB);gm(12,MB,git)
    takte(20,TA);gm(20,["A4:2 D5:2 F5:2 A5:2 G5:2 F5:2 D5:4","E5:2 D5:2 Bb4:2 A4:2 G4:2 A4:2 Bb4:2 D5:2","C5:4 E5:2 G5:2 B5:4 A5:4","F5:2 E5:2 D5:2 C5:2 A4:8~","-:2 Bb4:2 D5:2 F5:2 A5:2 F5:2 D5:2 Bb4:2","A4:2 Bb4:2 D5:2 E5:2 A5:8~","G5:2 A5:2 G5:2 E5:2 C5:2 D5:2 E5:2 C5:2","Eb5:2 C5:2 A4:2 F#4:2 G4:2 A4:2 Bb4:2 C5:2"],git)
    takte(28,TB);gm(28,MB,flg);takte(36,TA[:6]+['Fj9','Fj9'],2);gm(36,MA[:6],flg);gm(42,["G5:4 E5:4 C5:4 A4:4","G4:16~"],flg);gm(36,["D4:16","C4:16","E4:16","F4:16","D4:16","Bb3:16","A3:16","C4:16"],lambda t,m,d,z:[inst(L,'streich',t,48,m+k,.4,d) for k in(0,7,12)])
    return mix(L,dict(rhodes=(-19,.22,lambda x:eq(np.tanh(x*2.2)/2.2,('hp',120,1,0),('lp',5200,1,0))*(1+.16*np.sin(2*np.pi*4.1*np.arange(x.shape[1])/SR)*np.array([[1],[-1]]))),bass=(-16.5,.06,lambda x:komp(eq(x,('gl',100,2,.8),('lp',4200,1,0)),-20,3)),kick=(-23,.1,lambda x:eq(x,('lp',3000,1,0),('gl',70,3,.9))),snare=(-27,.25,lambda x:eq(x,('hp',160,1,0))),becken=(-27,.18,lambda x:eq(x,('hp',400,1,0),('lp',11000,1,0))),tromp=(-19,.42,lambda x:eq(x,('hp',250,1,0),('gl',2800,-3,.7),('lp',6500,1,0))),git=(-19,.3,lambda x:eq(np.tanh(eq(x,('lp',2600,2,0),('gl',240,3,.8))*1.4),('hp',110,1,0),('lp',4200,2,0))),vibra=(-22,.45,None),streich=(-27,.5,lambda x:eq(x,('lp',4200,1,0)))),raum(1.9,4200,.026),-16)
# ------------------------------------------------------------------ 3 Funk
def funk():
    L=Lied(108,60,.55,4,saat=8);D1={'k':'x--o---x--x--o--','s':'----X--.-.--X--.','h':'x.o.x.o.x.o.x.--','o':'--------------x-'};D2={'k':'x--x--x---x--o--','s':'----X--.-.-.X-.-','r':'x-o-x-o-x-o-x-o-'}
    BE=[(0,2,28,1),(3,1,40,.6),(5,1,38,.7),(6,2,40,.9),(9,1,28,.6),(10,2,31,.85),(12,1,33,.8),(13,1,34,.6),(14,2,35,.85)];BE2=BE[:5]+[(10,2,43,.9),(12,1,40,.7),(13,1,38,.7),(14,1,35,.8),(15,1,31,.7)]
    tr=lambda M,k:[(q,d,m+k,v) for q,d,m,v in M]
    def bs(b,M):
        for q,d,m,v in M:
            t=L.t(b,q);w=(L.t(b,q+d)-t)*.8;L.leg('bass',t,saite(m,v,w,ab=.07 if v>.8 else .16,hell=.3 if v>.8 else .48,hart=1.3),0,1,.003);inst(L,'bass2',t,37 if m>=38 else 36,m,v*.8,w)
    def wah(b,ch,M='x-ox-.x.-xo.x-x.'):
        for q,c in enumerate(M):
            if c!='-':t=L.t(b,q);egit(L,'git',t,ch,{'x':.85,'o':.6,'.':.35}[c],.075 if c!='x' else .13,daempf=.55 if c=='.' else .0,hoch=q&1,hell=.3)
    def bl(t,m,d,z,v=.85):
        for pr,o,p in((56,0,-.35),(65,-5 if 0 else 0,.15),(66,-12,.35),(57,-12,-.1)):inst(L,'blech',t,pr,m+o,v,d,pan=p,bend=[(0,-1.2),(.06,0)] if'^'in z else None,vib=.12 if d>.5 else 0,los=.009)
    def stoss_(b,q,d,N,v=.9):
        for i,m in enumerate(N):inst(L,'blech',L.t(b,q),(66,57,65,56)[i%4],m,v,(L.t(b,q+d)-L.t(b,q))*.85,pan=(.35,-.1,.15,-.35)[i%4],bend=[(0,-1),(.05,0)],los=.008)
    def clav(b,N,M):
        for q,c in enumerate(M):
            if c!='-':[inst(L,'clav',L.t(b,q),7,m,.8 if c=='x' else .5,.11) for m in N]
    E9=[62,68,74,78] if 0 else [62,66,68,71];A13=[61,67,66+0,71];ch={'E':([62,68,71,78-12],BE,BE2),'A':([61,67,71,64],tr(BE,5),tr(BE2,5))}
    def groove(b,fo,d=D1,g=1,c=1):
        for i,r in enumerate(fo):
            bs(b+i,ch[r][1+(i&1)]);
            if g:wah(b+i,ch[r][0])
            if c:clav(b+i,[52,59] if r=='E' else [57,64],'x--x-o--x-ox--o-' if i%2 else '--x--o-x--x--ox-')
            m=dict(d)
            if i==0:m['c']='X---------------'
            if i==len(fo)-1:m['s']='----X--o-ox-XoxX';m['t']='--------x-------';m['f']='-----------x----'
            trommel(L,b+i,m,8)
    def orgel(b,N,n=1):[inst(L,'orgel',L.t(b,0),17,m,.6,L.b*4*n*.98) for m in N]
    for i in range(4):trommel(L,i,D1 if i<3 else {**D1,'s':'----X--.-oxoXxxX'},8)
    for i in(2,3):bs(i,ch['E'][1+(i&1)])
    groove(4,'EEEE');TH=["E5:2 -:1 G5:1 -:2 E5:2 D5:1 E5:3 B4:2 D5:2","E5:4^ -:4 G5:1 A5:1 Bb5:1 A5:1 G5:2 E5:2","E5:2 -:1 G5:1 -:2 E5:2 D5:1 E5:3 G5:2 A5:2","B5:6^~ -:2 A5:2 G5:2 E5:4"];TA=["A5:2 -:1 C6:1 -:2 A5:2 G5:1 A5:3 E5:2 G5:2","A5:4^ -:4 G5:2 E5:2 D5:2 C#5:2"]
    def thema(b):[melo(L,b+i,z,bl) for i,z in enumerate(TH+TA+TH[2:])]
    groove(8,'EEEEAAEE');thema(8)
    groove(16,'EEEEAAEE');[(stoss_(16+i,6,1,[62,66,68,74]),stoss_(16+i,14,2,[62,68,71,76])) for i in(1,3,7)];[melo(L,16+i,z,lambda t,m,d,z:L.leg('solo',t,saite(m,.85,d+.06,ab=.1,hell=.42,halt=1.6,vib=.4 if d>.3 else 0,bend=[(0,-2),(.03,-2),(.13,0)] if'^'in z else None),-.1)) for i,z in enumerate(["-:4 E5:2 G5:2 A5:1 Bb5:1 A5:2 G5:2 E5:2","G5:3^ E5:1 D5:2 B4:2 -:8","-:2 B4:1 D5:1 E5:2 G5:4^~ E5:2 D5:2 E5:2","-:16","A5:2^ G5:2 E5:1 G5:1 A5:2 C6:4^~ A5:2 G5:2","E5:2 C#5:2 A4:4~ -:8","B5:3^ A5:1 G5:2 E5:2 G5:1 E5:1 D5:1 B4:1 D5:2 E5:2","E5:8~ -:8"])]
    # Zwischenteil
    ZW=[(48,[55,59,62,67]),(50,[57,60,66,69]),(52,[55,59,62,66]),(52,[55,59,62,66]),(48,[55,59,62,67]),(50,[57,60,66,69]),(47,[57,61,63,68] if 0 else [57,60,63,66]),(47,[57,60,63,66])]
    def zw(b):
        for i,(g,N) in enumerate(ZW):
            orgel(b+i,N);g-=12;g=g if g>=28 else g+12;bs(b+i,[(0,3,g,.95),(3,1,g+12,.6),(6,2,g+7 if g<38 else g-5,.8),(8,2,g,.85),(11,1,g+12,.6),(12,2,g+10 if g<36 else g-2,.8),(14,2,g+12,.8)]);wah(b+i,N,'--x---x---x-.-x-');trommel(L,b+i,{**D2,**({'c':'X---------------'} if i==0 else {}),**({'s':'----X-ooxxooXXXX'} if i==7 else {})},8);stoss_(b+i,0,3,[m+(12 if m<62 else 0) for m in N],.8);stoss_(b+i,11,1,[m+(12 if m<62 else 0) for m in N],.7)
    zw(24);groove(32,'EEEEAAEE');thema(32)
    # Pause: nur Schlagzeug, Congas, Bass
    for i in range(8):
        trommel(L,40+i,{'k':'x--o---x--x--o--','s':'----X--.-.--X--.','h':'x.o.x.o.x.o.x.x.','b':'x---x---x---x---' if i>3 else '-'*16},8)
        for q,c in enumerate('x-.oo-x-.-x-oo.-'):
            if c!='-':inst(L,'conga',L.t(40+i,q),0,{'x':63,'o':64,'.':62}[c],{'x':.85,'o':.75,'.':.45}[c],.4,bk=128,pan=.35)
        if i>1:bs(40+i,ch['E'][1+(i&1)])
        if i>3:wah(40+i,ch['E'][0])
        if i>5:clav(40+i,[52,59],'x--x-o--x-ox--o-')
    zw(48);groove(56,'EEE');[melo(L,56+i,z,bl) for i,z in enumerate(TH[:3])];stoss_(59,0,3,[62,66,68,71,76,80],1);bs(59,[(0,4,28,1)]);trommel(L,59,{'k':'X','c':'X','s':'X'},8)
    def wahf(x):
        t=np.arange(x.shape[1])/SR;y=amp(x,1.1,hoehe=6);a=eq(y,('gl',900,9,1.6));b=eq(y,('gl',2100,9,1.6));w=.5+.5*np.sin(2*np.pi*t/(L.b*2));return (a*(1-w)+b*w)*np.array([[1.15],[.55]])
    return mix(L,dict(bass=(-17,0,lambda x:komp(eq(x,('gl',80,4,.8),('gl',700,-3,.8),('hi',2500,5,.7),('lp',7000,1,0)),-20,5)),bass2=(-20,0,lambda x:komp(eq(x,('gl',90,3,.8)),-20,4)),kick=(-16.5,.03,lambda x:komp(eq(x,('gl',68,4,1),('gl',380,-5,.8),('gl',3500,5,.9)),-14,4)),snare=(-19.5,.18,lambda x:komp(eq(x,('gl',220,2,.9),('gl',5000,5,.7)),-16,4,.004)),becken=(-26,.08,lambda x:eq(x,('hp',400,2,0))),toms=(-22,.2,None),git=(-23,.1,wahf),clav=(-24.5,.08,lambda x:amp(x,1.4,hoehe=5)*np.array([[.6],[1.15]])),blech=(-17.5,.24,lambda x:komp(eq(x,('hp',170,2,0),('gl',3000,3,.7)),-17,3)),solo=(-19,.25,lambda x:amp(x,4.5,hoehe=2)),orgel=(-25,.2,lambda x:orgelkabinett(x,[(0,6.2)])),conga=(-21,.16,None)),raum(1.0,6500,.012),-13.5)
# ------------------------------------------------------------------ 4 Blues-Shuffle
def blues():
    L=Lied(122,62,.665,2,saat=9);FO=['A','D','A','A','D','D','A','A','E','D','A','E'];W={'A':33,'D':38,'E':40};b0=2
    def takt(b,r,j,kl=1,git=1,org=1,dr=1,turn=0):
        g=W[r];walk=[(0,g),(4,g+4),(8,g+7),(12,g+9)] if j%2==0 else [(0,g+12 if g<36 else g),(4,g+10 if g<36 else g+7),(8,g+7 if g<36 else g+4),(12,g+4 if g<36 else g+2)]
        if turn:walk=[(0,33),(4,37),(8,38),(12,40)]
        for q,m in walk:inst(L,'bass',L.t(b,q),32,m,.82,L.b*.92);L.leg('bass',L.t(b,q),saite(m,.5,L.b*.85,ab=.25,hell=.5)*.35)
        if git:
            G=g+12 if g<36 else g;
            for q in range(0,16,2):
                z=9 if (q//4)%2 else 7;t=L.t(b,q);egit(L,'git',t,[G,G+z],.78 if q%4==0 else .55,(L.t(b,q+2)-t)*.72,daempf=.25,hell=.42)
        if kl:
            N={'A':[55,61,64,69],'D':[54,60,64,69],'E':[56,62,66,71]}[r]
            for q,d,v in(((2,2,.6),(10,3,.7)) if j%2 else ((6,2,.6),(14,2,.65),(0,2,.5))):
                for m in N:inst(L,'klav',L.t(b,q),0,m+(12 if m<58 else 0),v,d/4*L.b)
        if org:[inst(L,'orgel',L.t(b,0),16,m,.55,L.b*3.95) for m in {'A':[57,61,67],'D':[57,60,66],'E':[56,62,68]}[r]]
        if dr:trommel(L,b,{'k':'x---o---x---o---','s':'----X--.----X-.-' if j%12!=11 else '----X-o-X-o-XoXx','r':'x---x-o-x---x-o-','p':'----o-------o---',**({'c':'X---------------'} if j==0 else {})},0)
    def lead(t,m,d,z):
        be=[(0,-2),(.05,-2),(.22,0)] if'^'in z else [(0,-1),(.05,0)] if'!'in z else None;L.leg('lead',t,saite(m,.88,d+.06,ab=.11,hell=.42,halt=2.2,bend=be,vib=.55 if d>.42 else 0),-.05,1,.012)
    def harp(t,m,d,z):inst(L,'harp',t,22,m,.8,d,vib=.3 if d>.4 else 0,bend=[(0,-1.3),(.12,0)] if'^'in z else None,los=.013)
    def klav(t,m,d,z):inst(L,'klavs',t,0,m,.8,d);(d>.25 and'!'in z) and inst(L,'klavs',t,0,m+3,.7,d)
    def chorus(c,M,f,**k):
        b=b0+c*12
        for j,r in enumerate(FO):takt(b+j,r,j,turn=j==11 and 0,**k)
        for j,z in enumerate(M):melo(L,b+j,z,f)
    trommel(L,0,{'x':'x---x---x---x---'},0);trommel(L,1,{'x':'x---x---','s':'--------x-o-XxXX','k':'--------x---x---'},0);melo(L,1,"-:4 E4:2 G4:2 A4:2 C5:2 D5:2 Eb5:2",lead)
    T1=["E5:6^ C5:2 A4:4 G4:2 A4:2","-:8 C5:2 D5:2 Eb5:2 D5:2","E5:6^ C5:2 A4:8~","-:16","E5:6^ C5:2 A4:4 G4:2 A4:2","-:8 C5:2 D5:2 F#5:4","E5:4^ D5:2 C5:2 A4:8~","-:16","G5:6^~ E5:2 D5:2 B4:2 G4:4","F#5:6^~ D5:2 C5:2 A4:2 F4:4","E5:2 C5:2 A4:2 G4:2 A4:8~","-:4 E4:2 G4:2 G#4:2 A4:2 B4:4"]
    T2=["-:4 A5:8^~ G5:2 E5:2","A5:2 G5:2 E5:2 C5:2 D5:2 C5:2 A4:4","C5:2 C#5:2 E5:2 G5:2 A5:8^~","-:4 E5:2 G5:2 A5:2 C6:2 A5:4","C6:8^~ A5:2 G5:2 E5:2 D5:2","F5:2 D5:2 C5:2 A4:2 C5:4! D5:4","E5:4^ E5:4^ E5:4^ C5:2 A4:2","G4:2 A4:2 C5:2 A4:2 E4:8~","B5:8^~ G#5:2 E5:2 D5:2 B4:2","A5:8^~ F#5:2 D5:2 C5:2 A4:2","C5:2 D5:2 Eb5:2 E5:2 G5:2 E5:2 C5:2 A4:2","A4:8~ -:8"]
    T3=["A4:2! C#5:2 E5:2 F#5:2 G5:2! F#5:2 E5:2 C#5:2","A5:4! G5:4! E5:4 C5:2 C#5:2","E5:2! E5:2! E5:2! E5:2! G5:2 E5:2 C5:2 A4:2","A4:8 -:4 E5:2 G5:2","F#5:2! F#5:2! F#5:2! D5:2 C5:2 A4:2 F#4:4","A4:2 C5:2 D5:2 F5:2 F#5:2 A5:2 C6:4!","A5:4! E5:4 C5:2 C#5:2 E5:4","-:8 A4:2 B4:2 C5:2 C#5:2","G#5:4! E5:4 D5:4 B4:4","F#5:4! D5:4 C5:4 A4:4","A4:2 C#5:2 E5:2 G5:2 A5:4! G5:2 E5:2","A4:4 -:4 E5:4 E5:4"]
    chorus(0,T1,lead,org=0);chorus(1,["A4:4^ C5:2 A4:2 G4:2 E4:2 G4:4","A4:10~ -:6","-:4 C5:4^ A4:2 G4:2 E4:4","A4:12~ -:4","D5:6^ C5:2 A4:2 C5:2 A4:4","F4:4 A4:4 C5:8~","E5:6^~ D5:2 C5:2 A4:2 G4:4","A4:12~ -:4","B4:4 D5:4 E5:8~","D5:4 C5:4 A4:8~","C5:4^ A4:2 G4:2 E4:2 G4:2 A4:4","-:16"],harp,git=1);chorus(2,T2,lead);chorus(3,T3,klav,kl=0);chorus(4,T1[:10]+["E5:2 C5:2 A4:2 G4:2 A4:4 C5:2 C#5:2","A4:4 -:12"],lead)
    for m in(33,45,52,57,61,67,73):L.leg('git',L.t(61,14),saite(m,.8,2.2,hell=.42))
    trommel(L,61,{'c':'--------------X-','k':'--------------X-'},0)
    return mix(L,dict(bass=(-16.5,.05,lambda x:komp(eq(x,('gl',95,3,.8)),-20,3)),git=(-22,.16,lambda x:amp(x,2.2)*np.array([[.5],[1.15]])),lead=(-17.5,.24,lambda x:(lambda y:y+echo(y,.13,.4,2)*.5)(amp(x,5.5,hoehe=2))),harp=(-18,.25,lambda x:amp(x,1.8,hoehe=2)),klav=(-24,.2,lambda x:x*np.array([[1.2],[.7]])),klavs=(-18,.2,lambda x:eq(x,('hi',3000,3,.7))),orgel=(-25.5,.2,lambda x:orgelkabinett(x,[(0,.9),(50,.9),(53,6.4),(76,6.4),(79,1)])),kick=(-19,.08,lambda x:eq(x,('gl',70,3,.9))),snare=(-20.5,.24,lambda x:komp(x,-16,3)),becken=(-25,.14,lambda x:eq(x,('hp',380,1,0))),toms=(-24,.2,None)),raum(1.25,5600,.014),-14.5)
# ------------------------------------------------------------------ 5 Salsa
def costa():
    L=Lied(100,54,.5,saat=12);C={'Am':(45,[57,60,64]),'Dm':(38,[57,62,65]),'E7':(40,[56,59,62,64]),'G7':(43,[55,59,62,65]),'C':(36,[55,60,64]),'F':(41,[57,60,65])}
    # ein Takt = 4/4 bei 100, also Clave über einen Takt in Sechzehnteln
    def perk(b,i,glocke=0,voll=1):
        for q,c in enumerate('x--x--x---x-x---'):c=='x' and inst(L,'clave',L.t(b,q),0,75,.8,.2,bk=128,pan=-.4)
        if voll:
            for q,c in enumerate('.-x.o-oo.-x.o-oo'):c!='-' and inst(L,'conga',L.t(b,q),0,{'x':62,'o':64,'.':63}[c],{'x':.85,'o':.8,'.':.38}[c],.4,bk=128,pan=.35)
            for q,c in enumerate('x.x.x.xox.x.x.xo'):inst(L,'bongo',L.t(b,q),0,60 if c!='o' else 61,{'x':.6,'.':.3,'o':.7}[c],.2,bk=128,pan=-.25)
            for q in range(16):inst(L,'maracas',L.t(b,q),0,70,.75 if q%4==0 else .42,.1,bk=128,pan=.5)
            trommel(L,b,{'k':'---o------o-----'},0)
        if glocke:
            for q,c in enumerate('x---x-x-x---x-x-'):c=='x' and inst(L,'glocke',L.t(b,q),0,56,.8 if q%8==0 else .55,.2,bk=128,pan=.15)
        else:
            for q,c in enumerate('x-xx-xx-x-xx-xx-'):voll and c=='x' and inst(L,'timb',L.t(b,q),0,37,.45,.1,bk=128,pan=.2)
    def fill(b):
        for q,m,v in((8,65,.8),(9,65,.6),(10,65,.9),(11,66,.7),(12,65,1),(13,66,.8),(14,66,1),(15,66,.9)):inst(L,'timb',L.t(b,q),0,m,v,.4,bk=128,pan=.2)
    def bas(b,c,n):
        g=C[c][0];g=g if g<44 else g-12;h=C[n][0];h=h if h<44 else h-12
        for q,d,m,v in((3,3,g+7 if g<37 else g-5,.8),(6,6,g+12 if g<34 else g,.9),(12,4,h,.85)) if b else ((0,3,g,.9),):
            inst(L,'bass',L.t(b,q),32,m if m>=28 else m+12,v,d/4*L.b*.95);L.leg('bass',L.t(b,q),saite(m if m>=28 else m+12,.5,d/4*L.b*.9,ab=.22,hell=.52)*.3)
    def mont(b,c):
        N=C[c][1];a,m,o=N[0],N[1],N[2]
        for q,n,v in((0,[a+12,a+24],.8),(2,[m+12,o+12],.65),(3,[a+12,a+24],.75),(5,[m+12,o+12],.65),(7,[a+12,a+24],.8),(9,[m+12,o+12],.7),(11,[a+12,a+24],.75),(13,[m+12,o+12],.65),(14,[o+12,o+24],.75)):
            for k in n:inst(L,'klav',L.t(b,q),0,k,v,.19,hell=1.3,pan=(k-72)*.012)
    def tr(t,m,d,z,v=.85):
        for pr,o,p in((56,0,-.25),(56,-3 if (m%12) in(0,5,7,2) else -4,.2)):inst(L,'tromp',t,pr,m+o,v,d,pan=p,vib=.2 if d>.45 else 0,bend=[(0,-1),(.07,0)] if'^'in z else None,los=.01)
    def stoss_(b,q,d,c,v=.85):
        N=C[c][1]
        for i,m in enumerate(N[:3]):inst(L,'posaune',L.t(b,q),57,m,v,(L.t(b,q+d)-L.t(b,q))*.85,pan=(-.3,0,.3)[i],los=.009)
    def ny(t,m,d,z):L.leg('git',t,saite(m,.8,d+.2,ab=.24,hell=.5,halt=.9,vib=.15 if d>.5 else 0),.1,1,.01);d>.8 and inst(L,'git',t,24,m,.5,d)
    def teil(b,fo,glocke=0,kl=1,posa=0,crash=1):
        for i,c in enumerate(fo):
            perk(b+i,i,glocke);bas(b+i,c,fo[(i+1)%len(fo)]);kl and mont(b+i,c)
            if posa:stoss_(b+i,3,2,c);stoss_(b+i,6,1,c);i%2 and stoss_(b+i,12,3,c)
        crash and trommel(L,b,{'c':'x---------------'},0,.8);fill(b+len(fo)-1)
    VE=['Am','Am','Dm','Dm','E7','E7','Am','Am'];CH=['Am','G7','F','E7','Am','G7','F','E7'];MO=['Am','Dm','E7','Am']
    for i in range(2):perk(i,i,voll=i)
    for i in range(2,6):perk(i,i);mont(i,MO[i-2]);bas(i,MO[i-2],MO[(i-1)%4])
    fill(5);R1=["-:2 E5:2 A5:3 G5:3 F5:2 E5:4","-:2 F5:2 A5:3 C6:3^ A5:2 F5:4","-:2 E5:2 G#5:3 B5:3 D6:2 C6:2 B5:2","A5:6^~ -:10"]
    [melo(L,2+i,z,tr) for i,z in enumerate(R1)]
    V1=["-:4 A4:2 C5:2 E5:4 D5:2 C5:2","B4:2 C5:4 A4:10~","-:4 D5:2 F5:2 A5:4 G5:2 F5:2","E5:2 F5:4 D5:10~","-:4 B4:2 D5:2 G#5:4 F5:2 E5:2","D5:2 E5:4 B4:10~","-:4 C5:2 B4:2 A4:2 B4:2 C5:2 D5:2","E5:4 C5:4 A4:8~"]
    CM=["E5:3 E5:3 E5:2 D5:2 E5:2 G5:4","D5:6^~ B4:2 G4:4 -:4","C5:3 C5:3 C5:2 A4:2 C5:2 F5:4","E5:6^~ D5:2 B4:4 -:4","A5:3 A5:3 A5:2 G5:2 A5:2 C6:4^","B5:6~ G5:2 D5:4 -:4","A5:3 G5:3 F5:2 E5:2 F5:2 A5:4","G#5:4 B5:4 E5:8~"]
    teil(6,VE);[melo(L,6+i,z,ny) for i,z in enumerate(V1)];teil(14,CH,1,1,1);[melo(L,14+i,z,tr) for i,z in enumerate(CM)]
    teil(22,VE);[melo(L,22+i,z,ny) for i,z in enumerate(["E5:2 D5:1 C5:1 A4:2 C5:2 E5:2 A5:4 G5:2","E5:2 C5:2 B4:2 C5:2 A4:8~","F5:2 E5:1 D5:1 A4:2 D5:2 F5:2 A5:4 C6:2","A5:2 F5:2 E5:2 F5:2 D5:8~","G#5:1 A5:1 G#5:2 F5:2 E5:2 D5:2 B4:2 G#4:4","B4:2 D5:2 E5:2 F5:2 G#5:8~","A5:2 E5:2 C5:2 E5:2 A5:2 E5:2 C5:2 A4:2","A4:8~ -:8"])]
    # Klavier-Solo und Percussion
    for i,c in enumerate(MO*2):perk(30+i,i,1);bas(30+i,c,(MO*2)[(i+1)%8]);(i>3) and (stoss_(30+i,3,2,c),stoss_(30+i,10,1,c))
    fill(33);fill(37)
    for i,z in enumerate(["A5:1 C6:1 E6:1 A6:1 G6:2 E6:2 C6:2 A5:2 E5:4","D6:3 D6:3 D6:2 C6:2 A5:2 F5:4","E5:1 G#5:1 B5:1 D6:1 E6:2 D6:2 B5:2 G#5:2 E5:4","A5:2 B5:2 C6:2 D6:2 E6:8","A6:3 G6:3 E6:2 A6:3 G6:3 E6:2","F6:1 E6:1 D6:1 C6:1 A5:1 F5:1 D5:2 F5:2 A5:2 D6:4","E6:2 F6:1 E6:1 D6:2 B5:2 G#5:2 B5:2 D6:2 E6:2","A6:4 E6:4 A5:8"]):melo(L,30+i,z,lambda t,m,d,z:[inst(L,'solo',t,0,m+k,.82,d,hell=1.3) for k in(0,-12)])
    teil(38,VE);[melo(L,38+i,z,ny) for i,z in enumerate(V1)];teil(46,CH[:7],1,1,1);[melo(L,46+i,z,tr) for i,z in enumerate(CM[:7])]
    for q,c in((0,'E7'),(3,'E7'),(6,'Am')):stoss_(53,q,2 if q<6 else 4,c,1);inst(L,'bass',L.t(53,q),32,28 if q<6 else 33,.95,L.b*(.4 if q<6 else 1.2));[inst(L,'klav',L.t(53,q),0,m+12,.9,.5) for m in C[c][1]]
    melo(L,53,"E5:3! G#5:3! A5:6^ -:4",tr);trommel(L,53,{'c':'------X---------','k':'x--x--X---------'},0)
    return mix(L,dict(clave=(-25,.2,None),conga=(-19.5,.15,lambda x:eq(x,('gl',200,3,.8))),bongo=(-25,.15,None),maracas=(-31,.08,lambda x:eq(x,('hp',2500,1,0))),glocke=(-26,.12,None),timb=(-24,.2,None),kick=(-23,.05,None),becken=(-29,.2,None),bass=(-16.5,.04,lambda x:komp(eq(x,('gl',85,3,.8)),-20,4)),klav=(-20.5,.16,lambda x:komp(eq(x,('hp',180,1,0),('hi',3500,3,.7)),-18,3)),solo=(-18.5,.2,lambda x:eq(x,('hi',3500,3,.7))),tromp=(-18.5,.28,lambda x:komp(eq(x,('hp',240,1,0)),-17,3)),posaune=(-22,.22,None),git=(-19,.24,lambda x:eq(x,('gl',110,3,.9),('gl',210,3,1),('gl',2800,2,.8),('lp',9000,1,0)))),raum(1.2,6000,.016),-14)
GLANZ={1:2,2:3,3:1,4:3.5,5:4.5}  # Höhen in dB beim Umwandeln
ALLE={1:('heisser-asphalt',asphalt),2:('hafenlicht',hafen),3:('funkhaus',funk),4:('bergwerk-blues',blues),5:('costa-caliente',costa)}
if __name__=='__main__':
    Z='/tmp/lieder';os.makedirs(Z,exist_ok=True)
    for i in map(int,sys.argv[1:] or ALLE):
        n,f=ALLE[i];x,l=f();w=wave.open(f'{Z}/{n}.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x.T*32767).astype('<i2').tobytes());w.close()
        ziel=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/musik');os.makedirs(ziel,exist_ok=True);subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'{Z}/{n}.wav','-af',f'treble=g={GLANZ[i]}:f=5200:t=s:w=.7,alimiter=limit=.9:level=0','-c:a','libmp3lame','-b:a','128k','-ar','44100',f'{ziel}/{n}.mp3'],check=True);print(n,round(x.shape[1]/SR,1),'s',round(l,1),'LUFS',os.path.getsize(f'{ziel}/{n}.mp3')//1024,'KB',flush=True)
