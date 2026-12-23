import json,numpy as np,cv2
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter as gf,label
import base64,sys
K=json.load(open('/tmp/k.json'));P=np.array(K['P']);S=np.array(K['S'])
M=20
def noise(X,Z,wl,seed):
    r=np.random.default_rng(seed);h=Z.shape;n=(int(h[0]*M/wl)+5,int(h[1]*M/wl)+5)
    return cv2.resize(r.normal(size=n).astype(np.float32),None,fx=wl/M,fy=wl/M,interpolation=cv2.INTER_CUBIC)[:h[0],:h[1]]
out={};vis={}
for key,name,sd,box in(('N','FN',5,(-6470,-8060,-345,-2430)),('S_','FS',23,(-6470,1010,-345,7060)),('W','FW',41,(-12640,-3240,-7060,3140))):
    q=K[key];c=np.array(q['A'],np.float32).reshape(q['nz'],q['nx']);x=q['x0']+np.arange(q['nx'])*M;z=q['z0']+np.arange(q['nz'])*M;X,Z=np.meshgrid(x,z)
    nn=lambda w,s:noise(X,Z,w,s)
    # große Formen, mittlere Buchten, kleine Krümel; tief im Land ohne Wirkung
    f=nn(1700,sd)*430+nn(760,sd+1)*330+nn(310,sd+2)*120+nn(130,sd+3)*34
    f=c*.8+f+230
    # Fjorde und Flussmündungen: Nulllinien eines Rauschens, zum Land hin schmaler
    rid=np.abs(nn(1100,sd+7)+.45*nn(420,sd+8));wd=np.clip((c+1500)/1500,0,1)**1.3*(.34 if key=='N' else .2)
    f=np.maximum(f,(wd-rid)*900)
    # Inseln vor der Küste
    isl=(nn(430,sd+11)+.35*nn(170,sd+12)-1.0)*260;fern=np.clip((c-110)/120,0,1)*np.clip((760-c)/250,0,1)
    f=np.minimum(f,-isl*fern+(1-fern)*999);bx=np.minimum(np.minimum(X-box[0],box[2]-X),np.minimum(Z-box[1],box[3]-Z));f=f+np.clip(1-bx/420,0,1.5)**1.5*700*(np.ones_like(X) if key=='W' else np.where(Z>-3300,0,1) if key=='N' else np.where((Z<2500)&(X<-2050),0,1))
    # Schutz: Straßen, Orte, Bahn, Seen, Sehenswürdigkeiten bleiben an Land, mit weichem, unregelmäßigem Rand
    D=np.full(c.shape,1e9,np.float32);p=P[(np.hypot(P[:,0]+2230,P[:,1]-1860)>420)&((key!='S_')|(P[:,0]>-3700)|(P[:,1]>2200))&(P[:,0]>x[0]-300)&(P[:,0]<x[-1]+300)&(P[:,1]>z[0]-300)&(P[:,1]<z[-1]+300)]
    for m in np.unique(p[:,2]):
        o=np.ones(c.shape,np.uint8);s=p[p[:,2]==m];i=np.rint((s[:,0]-x[0])/M).astype(int);j=np.rint((s[:,1]-z[0])/M).astype(int);k=(i>=0)&(j>=0)&(i<c.shape[1])&(j<c.shape[0]);o[j[k],i[k]]=0;D=np.minimum(D,edt(o)*M-m)
    f=np.minimum(f,D-30-np.clip(nn(420,sd+15)+.3,-.6,2.5)*150)
    for a,b,e,g in K['hohes']:
        d=np.maximum(np.maximum(a-X,X-e),np.maximum(b-Z,Z-g));d=np.hypot(X-(a+e)/2,(Z-(b+g)/2)*(e-a)/(g-b))-(e-a)*.47;f=np.minimum(f,np.maximum(d-nn(380,sd+31)*90-nn(150,sd+32)*25,c)) # Berge dürfen nicht angeschnitten werden
    # altes Land unverändert weiterführen
    alt=np.clip((Z+3350)/250,0,1) if key=='N' else np.clip((2500-Z)/250,0,1) if key=='S_' else 0
    if key!='W':
        am=alt*(np.clip((X+4600)/600,0,1) if key=='N' else np.clip((-2050-X)/250,0,1)*np.clip((X+3950)/300,0,1));f=f*(1-am)+c*am
    x0,z0,x1,z1=box;f=np.maximum(f,np.maximum(np.maximum(x0-X,X-x1),np.maximum(z0-Z,Z-z1)))
    if key=='S_':f=np.maximum(f,np.where(X>-2150,2560+nn(420,77)*170-Z+np.clip((X+1950)*2,-9e3,0),-1e9))
    if key=='S_':f=np.maximum(f,440-np.hypot(X+2230,Z-1860)) # Möwenholm bleibt Insel
    if key=='S_':f=np.maximum(f,np.where(X<-3420,1760-Z,-1e9))
    else:f=np.maximum(f,np.where((key=='N')&(X<-3700),Z+2680,-1e9))
    # Brücken über freiem Wasser
    s=S[(S[:,0]>x[0])&(S[:,0]<x[-1])&(S[:,1]>z[0])&(S[:,1]<z[-1])]
    if len(s):
        o=np.ones(c.shape,np.uint8);o[np.rint((s[:,1]-z[0])/M).astype(int),np.rint((s[:,0]-x[0])/M).astype(int)]=0;f=np.maximum(f,110-edt(o)*M)
    f=np.minimum(f,np.where((key=='S_')&(np.hypot(X+2230,Z-1860)<520),1e9,D-20))
    land=f<0
    L,n=label(~land);sz=np.bincount(L.ravel());rand=np.unique(np.r_[L[0],L[-1],L[:,0],L[:,-1]]);sz[rand]=10**9
    # abgeschlossene Wasserflächen füllen, Krümelinseln weg
    land|=(L>0)&(sz[L]<10**8);L,n=label(land);sz=np.bincount(L.ravel());land&=sz[L]>14
    big=np.sort(sz[1:])[::-1]
    sd_=np.where(land,-(edt(land)*M-M/2),edt(~land)*M-M/2);sd_=gf(sd_,.9)
    G=sd_[::2,::2];print(name,'Landteile',int((sz[1:]>14).sum()),'Fläche km²',round(land.sum()*M*M/1e6,1),'vorher',round((c<0).sum()*M*M/1e6,1),G.shape)
    v=np.clip(np.rint(G/4),-127,127).astype(np.int8);out[name]=[int(x[0]),int(z[0]),G.shape[1],G.shape[0],v];vis[name]=sd_;np.save('/tmp/'+name,sd_)
json.dump({k:[*v[:4],base64.b64encode(rl:=v[4].tobytes()).decode()] for k,v in out.items()},open('/tmp/kf.json','w'))
W=np.full((780,660,3),(140,110,42),np.uint8)
for k,s in vis.items():
    x0,z0=out[k][0],out[k][1];a=np.where(s[...,None]<0,(80,150,90),(140,110,42)).astype(np.uint8);h,w=s.shape;i=(x0+13000)//M;j=(z0+8260)//M;t=W[j:j+h,i:i+w];t[s[:t.shape[0],:t.shape[1]]<0]=(80,150,90)
for q in P[::3]:cv2.circle(W,(int((q[0]+13000)/M),int((q[1]+8260)/M)),0,(60,200,255),-1)
cv2.imwrite('/tmp/kf.png',cv2.resize(W,None,fx=1.6,fy=1.6,interpolation=cv2.INTER_NEAREST))
