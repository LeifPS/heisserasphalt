"""Kleines Tonstudio: SF2-Aufnahmen, Saitenmodell (Karplus-Strong), Verstärker, Raum, Mischpult."""
import struct,numpy as np
from scipy.signal import lfilter,butter,sosfilt,fftconvolve,resample_poly
SR=44100;SF='/usr/share/sounds/sf2/TimGM6mb.sf2'
NN={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def midi(s):
    k=NN[s[0]];i=1
    while s[i] in '#b':k+=1 if s[i]=='#' else -1;i+=1
    return k+12*(int(s[i:])+1)
hz=lambda m:440*2**((m-69)/12)
class Sf2:
    def __init__(s):
        d=open(SF,'rb').read();C={}
        def lauf(a,b):
            while a<b:
                i,n=d[a:a+4],struct.unpack('<I',d[a+4:a+8])[0]
                if i in(b'LIST',b'RIFF'):lauf(a+12,a+8+n)
                else:C[i]=(a+8,n)
                a+=8+n+(n&1)
        lauf(0,len(d));T=lambda k,f:list(struct.iter_unpack(f,d[C[k][0]:C[k][0]+C[k][1]]))
        s.x=np.frombuffer(d,np.int16,C[b'smpl'][1]//2,C[b'smpl'][0]).astype(np.float32)/32768
        s.sh=T(b'shdr','<20sIIIIIBbHH');pb,pg,ib,ig,ins=T(b'pbag','<HH'),T(b'pgen','<HH'),T(b'ibag','<HH'),T(b'igen','<HH'),T(b'inst','<20sH');ph=T(b'phdr','<20sHHHIII')
        def zonen(B,Gn,a,b,ziel):
            g0={};Z=[]
            for i in range(a,b):
                g={o:v for o,v in Gn[B[i][0]:B[i+1][0]]}
                if ziel in g:Z.append({**g0,**g})
                elif i==a:g0=g
            return Z
        s.P={}
        for i in range(len(ph)-1):
            n,pr,bk,b0=ph[i][:4];L=[]
            for z in zonen(pb,pg,b0,ph[i+1][3],41):
                j=z[41]
                for q in zonen(ib,ig,ins[j][1],ins[j+1][1],53):L.append((z,q))
            s.P[bk,pr]=(n.split(b'\0')[0].decode('latin1'),L)
        s.cache={}
    def note(s,bk,pr,m,vel,dur,bend=None,vib=0,hell=1.,rel=None):
        """Eine Note als Stereo-Feld. bend: Halbtonkurve [(t,ht)...], vel 0..1"""
        v7=int(np.clip(vel*127,1,127));aus=None;sg=lambda x:x-65536 if x>32767 else x
        for z,q in s.P[bk,pr][1]:
            ok=True
            for g in(z,q):
                for o,w in((43,m),(44,v7)):
                    if o in g and not(g[o]&255)<=w<=(g[o]>>8):ok=False
            if not ok:continue
            G=lambda o,d=0:sg(q.get(o,d&65535))+(sg(z[o]) if o in z else 0)
            sh=s.sh[q[53]];a=sh[1]+G(0)+32768*G(4);e=sh[2]+G(1)+32768*G(12);l0=sh[3]+G(2)+32768*G(45);l1=sh[4]+G(3)+32768*G(50);root=q.get(58,sh[6]);root=sh[6] if root>127 else root
            ct=(m-root)*G(56,100)+sh[7]+G(51)*100+G(52);loop=q.get(54,0)&1 and l1-l0>8
            r=rel if rel else min(2.5,2**(G(38,-12000)/1200));n=int((dur+r)*SR)+64
            if not loop:n=min(n,int((e-a)/(sh[5]/SR*2**(ct/1200)))-2)
            if n<8:continue
            t=np.arange(n)/SR;c=np.full(n,ct/100.)
            if bend:c+=np.interp(t,[b[0] for b in bend],[b[1] for b in bend])
            if vib:c+=vib*np.clip((t-.18)/.3,0,1)*np.sin(2*np.pi*(5.3+.2*np.sin(t))*t)
            p=np.cumsum(sh[5]/SR*2**(c/12));p-=p[0];p+=a
            if loop:p=np.where(p>=l1,l0+(p-l0)%(l1-l0),p)
            i=p.astype(np.int64);f=(p-i).astype(np.float32);X=s.x;N=len(X)-3;i=np.clip(i,1,N)
            if loop:
                i1=np.where(i+1>=l1,i+1-(l1-l0),i+1)
            else:i1=i+1
            y0,y1,ym,y2=X[i],X[i1],X[i-1],X[np.clip(i1+1,0,N+2)]
            y=y0+.5*f*(y1-ym+f*(2*ym-5*y0+4*y1-y2+f*(3*(y0-y1)+y2-ym)))
            tc=lambda o:2**(max(-12000,G(o,-12000))/1200);A,H,D=tc(34),tc(35),tc(36);S=np.clip(G(37),0,1000)/10
            db=-np.clip((t-A-H)/max(D,.001),0,1)*S*1.0 if S<96 else -np.clip((t-A-H)/max(D,.001),0,1)*96
            env=np.minimum(1,t/max(A,.0015))*10**(db/20);env*=np.where(t>dur,np.exp(-(t-dur)/max(r*.22,.004)),1);env[-32:]*=np.linspace(1,0,32)
            y=y*env*10**(-G(48)/200*.4)*vel**1.5
            fc=8.176*2**(G(8,13500)/1200);fc=min(fc,18000)*hell*(.45+.55*vel)
            if fc<15000:y=sosfilt(butter(2,min(.95,fc/(SR/2)),output='sos'),y)
            pan=np.clip(.5+G(17)/1000,0,1);w=np.stack([y*np.cos(pan*np.pi/2),y*np.sin(pan*np.pi/2)])*1.414
            if aus is None:aus=w
            else:
                if w.shape[1]>aus.shape[1]:aus,w=w,aus
                aus[:,:w.shape[1]]+=w
        return aus if aus is not None else np.zeros((2,8))
# ---------- Saite ----------
R=np.random.default_rng(7)
def saite(m,vel,dur,ab=.13,hell=.5,halt=1.,daempf=0,bend=None,vib=0,hart=1.):
    """Gezupfte Saite. ab: Anschlagstelle, halt: Ausklang, daempf: Handballen 0..1"""
    f=hz(m);o=2;N=max(8,int(round(SR*o/f-hell)));fe=SR*o/(N+hell);n=int((dur+.12)*SR*o*1.25*2**(max([0]+[b[1] for b in bend or[]])/12))+N*3
    e=np.zeros(n);k=R.uniform(-1,1,N);k=lfilter([1-.0],[1,-(.72-.5*vel*hart)],k);k-=k.mean();k/=np.abs(k).max();tri=np.interp(np.arange(N)/N,[0,ab,1],[0,1,0]);tri-=tri.mean()
    b=max(1,int(N*ab));kk=k-np.roll(k,b);e[:N]=.5*kk+1.1*np.diff(tri,append=tri[0])*N*.12
    t60=(4.2*halt)*(110/f)**.45*(1-daempf)+daempf*(.16+.08*(82/f));g=10**(-3/(fe*t60));a=np.zeros(N+2);a[0]=1;a[N]=-g*(1-hell*(1+daempf*.25 if hell<.7 else 1));a[N+1]=-g+(-a[N]);a[N+1]=-(g+a[N]) if False else -(g*hell*(1+daempf*.25 if hell<.7 else 1))
    y=lfilter([1],a,e);n2=int((dur+.1)*SR);t=np.arange(n2)/SR;c=np.zeros(n2)
    if bend:c+=np.interp(t,[b[0] for b in bend],[b[1] for b in bend])
    if vib:c+=vib*np.clip((t-.16)/.25,0,1)*(np.sin(2*np.pi*5.6*t)*.5+.5)
    c+=.10*vel*np.exp(-t/.03);p=np.cumsum(o*(f/fe)*2**(c/12));y=np.interp(p,np.arange(len(y)),y)
    y*=np.where(t>dur,np.exp(-(t-dur)/.014),1)*np.minimum(1,t/.0006);return y*vel/max(.2,np.abs(y[:SR//8]).max())
# ---------- Effekte (Spuren 2 x n) ----------
def eq(x,*B):
    for art,f,g,q in B:
        if art in('hp','lp'):x=sosfilt(butter(int(g),f/(SR/2),'highpass' if art=='hp' else 'lowpass',output='sos'),x);continue
        A=10**(g/40);w=2*np.pi*f/SR;al=np.sin(w)/2/q;c=np.cos(w)
        if art=='gl':b=[1+al*A,-2*c,1-al*A];a=[1+al/A,-2*c,1-al/A]
        else:
            s=2*np.sqrt(A)*al;h=1 if art=='hi' else -1;b=[A*((A+1)+h*(A-1)*c+s),-2*h*A*((A-1)+h*(A+1)*c),A*((A+1)+h*(A-1)*c-s)];a=[(A+1)-h*(A-1)*c+s,2*h*((A-1)-h*(A+1)*c),(A+1)-h*(A-1)*c-s]
        x=lfilter(np.array(b)/a[0],np.array(a)/a[0],x)
    return x
def amp(x,gain,bass=0,mitte=2,hoehe=0):
    """Röhrenvorstufe, Endstufe, 4x12-Box; vierfach überabgetastet gegen Zirpen"""
    x=eq(x,('hp',95,1,0),('gl',750,4,.7));x=resample_poly(x,4,1,axis=-1);y=np.tanh(x*gain+.18)-np.tanh(.18);y=lfilter(*butter(1,5200/(SR*2)),y);y=np.tanh(y*(1+gain*.12));y=resample_poly(y,1,4,axis=-1)
    return eq(y,('hp',85,2,0),('gl',120,2.5+bass,.9),('gl',420,-3.5,.8),('gl',2600,4+mitte,.8),('hi',5000,-4+hoehe,.7),('lp',5200,4,0))
def komp(x,schwelle=-18,verh=3,an=.006,ab=.12,auf=0):
    e=np.max(np.abs(x),0);h=32;n=len(e)//h+1;p=np.pad(e,(0,n*h-len(e))).reshape(n,h).max(1);o=np.zeros(n);v=0;ka,kr=np.exp(-h/SR/an),np.exp(-h/SR/ab)
    for i,q in enumerate(p):
        k=ka if q>v else kr;v=k*v+(1-k)*q;o[i]=v
    d=20*np.log10(o+1e-6)-schwelle;g=-np.maximum(0,d)*(1-1/verh);return x*10**((np.interp(np.arange(len(e)),np.arange(n)*h,g)+auf)/20)
def raum(s=1.4,hoch=5200,vor=.018,saat=1):
    r=np.random.default_rng(saat);n=int(s*SR);t=np.arange(n)/SR;x=r.standard_normal((2,n));a=eq(x,('lp',1100,1,0))*np.exp(-t*6.9/s);b=eq(x,('hp',1100,1,0),('lp',hoch,1,0))*np.exp(-t*6.9/(s*.6));y=(a*1.3+b)*np.minimum(1,t/.006)
    for k in range(11):i=int((.004+r.random()*.05)*SR);y[k&1,i]+=(3 if k<5 else 1.6)*(-1)**k
    y=np.pad(y,((0,0),(int(vor*SR),0)));return y/np.sqrt((y**2).sum()/2)
def echo(x,t,rueck=.35,n=5,hoch=2600):
    y=np.zeros_like(x);d=int(t*SR);q=x
    for i in range(1,n+1):
        q=eq(q[::-1],('lp',hoch,1,0),('hp',220,1,0));k=d*i
        if k<x.shape[1]:y[:,k:]+=q[:,:-k]*rueck**(i-1)
    return y
def orgelkabinett(x,schnell):
    """Leslie: Dreh-Lautsprecher mit Doppler und Lautstärkeschwankung"""
    n=x.shape[1];t=np.arange(n)/SR;f=np.interp(t,[a for a,_ in schnell],[b for _,b in schnell]);ph=2*np.pi*np.cumsum(f)/SR;m=np.tanh(x.mean(0)*1.8)/1.4;o=[]
    for w in(0,np.pi*.6):o.append(np.interp(np.arange(n)-(1+np.sin(ph+w))*.00022*SR,np.arange(n),m)*(1+.28*np.cos(ph+w)))
    return np.stack(o)
class Lied:
    def __init__(s,bpm,takte,swing=.5,stufe=2,schlag=4,saat=3):
        s.b=60/bpm;s.sw=swing;s.st=stufe;s.takt=schlag;s.n=int((takte*schlag*s.b+3.2)*SR);s.S={};s.r=np.random.default_rng(saat);s.dauer=takte*schlag*s.b
    def t(s,takt,q):
        """q in Sechzehnteln; swing auf Achtel (stufe 2) oder Sechzehntel (stufe 4)"""
        b=q/4;k=s.st;g=np.floor(b*k/2);f=b*k/2-g;w=s.sw;f=f*2*w if f<.5 else w+(f-.5)*2*(1-w);return(takt*s.takt+(g+f)*2/k)*s.b
    def leg(s,spur,t,y,pan=0,v=1,los=.005):
        if spur not in s.S:s.S[spur]=np.zeros((2,s.n))
        if y.ndim==1:a=(pan+1)*np.pi/4;y=np.stack([y*np.cos(a),y*np.sin(a)])*1.2
        elif pan:y=y*np.array([[min(1,1-pan)],[min(1,1+pan)]])
        i=max(0,int((t+s.r.normal(0,los))*SR));e=min(s.n,i+y.shape[1])
        if e>i:s.S[spur][:,i:e]+=y[:,:e-i]*v
def meister(x,ziel=-14.5):
    x=eq(x,('hp',32,2,0),('hi',9000,1.5,.7));x=komp(x,-16,1.8,.02,.2);
    def lufs(x):
        k=eq(x,('hi',1500,4,.7),('hp',38,2,0));p=(k**2).sum(0);n=int(.4*SR);q=p[:len(p)//n*n].reshape(-1,n).mean(1);q=q[q>1e-7];q=q[q>q.mean()*.1];return -.69+10*np.log10(q.mean())
    x*=10**((ziel-lufs(x))/20);p=np.max(np.abs(x),0);from_=int(.004*SR);from scipy.ndimage import maximum_filter1d,uniform_filter1d
    g=np.minimum(1,.89/np.maximum(maximum_filter1d(p,from_*2+1),1e-6));x=x*uniform_filter1d(g,from_);return np.clip(x,-.95,.95),lufs(x)
