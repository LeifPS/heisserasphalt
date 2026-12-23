// Bäume mit Nah- und Fernmodell, Gras und Getreide rund um die Kamera, ferne Berge, Uferkarte
import {randNah} from './neuboden.js';
import {MB,M4,MAT,rgb} from './engine.js';
import {BAEUME} from './models.js';
import {W,boden,aussen,rng,RA} from './world.js';
import {seeTiefe,kueste,vorort,aufStrasse,aufPlatz,gleisD,bergH,inBerg,KAI,WPLATZ} from './land.js';
const WEG=[...KAI,...WPLATZ];
import {G} from './state.js';
import {inNeu} from './neugeo.js';
import {feldBei,bodenNeu} from './neuboden.js';
const m1=M4.id(),z2=(i,j)=>{const x=Math.sin(i*127.1+j*311.7)*43758.5453;return x-Math.floor(x)};
// ---------- Bäume ----------
export const ARTEN=3;const abart=t=>Math.min(ARTEN-1,((t[4]%6+6)%6)/6*ARTEN|0);
// leichte Farbunterschiede je Baum, ab und zu ein herbstlicher
const ton=t=>{const a=z2(t[0]*.37,t[1]*.71),b=z2(t[1]*.53,t[0]*.29),h=t[2]!=1&&t[2]!=3&&b>.93;return h?[1.75,.92+a*.2,.6]:[.80+a*.42,.84+b*.30,.74+a*.36]};
const FELD=[];let nahM;
export function baeume(E){
  const bau=(a,v,fein)=>{const b=new MB();BAEUME[a](b,rng(a*7+v*3+1),v,fein);return b};
  nahM=BAEUME.map((_,a)=>Array.from({length:ARTEN},(_,v)=>E.mesh(bau(a,v,true))));
  src=BAEUME.map((_,a)=>Array.from({length:ARTEN},(_,v)=>bau(a,v,false).data()));baeumeTeil(E,W.baum)}
let src;
// Bäume einer Liste zu Feldern zusammenfassen; die Kacheln des neuen Landes tun das einzeln und nehmen sie wieder weg
export const baeumeWeg=(E,f)=>{E.weg(f.m);const i=FELD.indexOf(f);if(i>=0)FELD.splice(i,1)};
export function baeumeTeil(E,liste){const T=new Map(),neu=[];
  for(const t of liste){const k=Math.floor(t[0]/90)+','+Math.floor(t[1]/90);(T.get(k)||T.set(k,[]).get(k)).push(t)}
  for(const L of T.values()){let nv=0,ni=0,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;const D=L.map(t=>src[t[2]][abart(t)]);D.forEach(d=>{nv+=d.vb.byteLength;ni+=d.ib.length});const vb=new ArrayBuffer(nv),f=new Float32Array(vb),by=new Uint8Array(vb),sb=new Int8Array(vb),ib=new Uint32Array(ni),liste=[];let o=0,p=0;
    L.forEach((t,n)=>{const d=D[n],s=new Float32Array(d.vb),q=t[3],c=Math.cos(t[4])*q,e=Math.sin(t[4])*q,F=ton(t),y=boden(t[0],t[1]);by.set(new Uint8Array(d.vb),o);x0=Math.min(x0,t[0]);x1=Math.max(x1,t[0]);z0=Math.min(z0,t[1]);z1=Math.max(z1,t[1]);liste.push([t,y,F]);
      for(let i=0;i<s.length;i+=7){const k=o/4+i,X=s[i],Z=s[i+2];f[k]=X*c+Z*e+t[0];f[k+1]=s[i+1]*q+y;f[k+2]=-X*e+Z*c+t[1];const b=o+i*4+12,nx=sb[b],nz=sb[b+2];sb[b]=(nx*c+nz*e)/q;sb[b+2]=(-nx*e+nz*c)/q;if(by[b+7]==MAT.LAUB)for(let g=0;g<3;g++)by[b+4+g]=Math.min(255,by[b+4+g]*Math.pow(F[g],.4545))}
      const base=o/28;for(let i=0;i<d.ib.length;i++)ib[p++]=d.ib[i]+base;o+=d.vb.byteLength});
    const m=E.mesh({vb,ib},{stat:1});m.aus=false;m.weit=1700;const fe={m,liste,x0,x1,z0,z1};FELD.push(fe);neu.push(fe)}return neu}
function baeumeZeichne(E,c){const R=E.eff.fein?50:0;for(const f of FELD){const dx=Math.max(f.x0-c.x,0,c.x-f.x1),dz=Math.max(f.z0-c.z,0,c.z-f.z1),n=dx*dx+dz*dz<R*R;f.m.aus=n;if(n)for(const[t,y,F]of f.liste){M4.trs(m1,t[0],y,t[1],t[4],0,0,t[3]);E.add(nahM[t[2]][abart(t)],m1,...F)}}}
// ---------- Gras und Getreide ----------
let gr=null,FELDER=[];export const felder=f=>{FELDER=f};
const halme=(n,h,r,w,farbe,mat,rispe)=>{const b=new MB(),q=rng(n*31+7);for(let i=0;i<n;i++){const a=i*2.4+q(),d=r*Math.sqrt((i+.5)/n),x=Math.cos(a)*d,z=Math.sin(a)*d,H=h*(.65+.5*q()),k=.12+.3*q(),X=x+Math.cos(a)*k*H,Z=z+Math.sin(a)*k*H,c=Math.cos(a+1.57)*w,s=Math.sin(a+1.57)*w,U=[0,1,0],C=rgb(farbe).map(v=>v*255),u=C.map(v=>v*.55),o=C.map(v=>Math.min(255,v*1.12));
    const v0=b.v([x-c,-.03,z-s],U,u,mat),v1=b.v([x+c,-.03,z+s],U,u,mat),v2=b.v([(x+X)/2+c*.8,H*.62,(z+Z)/2+s*.8],U,C,mat),v3=b.v([(x+X)/2-c*.8,H*.62,(z+Z)/2-s*.8],U,C,mat),v4=b.v([X,H,Z],U,o,mat);b.i.push(v0,v1,v2,v0,v2,v3,v3,v2,v4);if(rispe)b.box(X,H,Z,.035,.16,.035,rispe,mat,{rz:.3})}return b};
const GR=44,GS=1.15;
function grasBau(E){const o={noShadow:1,halt:1};gr={art:[E.mesh(halme(9,.30,.42,.034,'#6f9a4a',MAT.GRAS),o),E.mesh(halme(9,.55,.40,.030,'#7a9a4a',MAT.GRAS),o),E.mesh(halme(8,.95,.34,.030,'#cdb25c',MAT.LAUB,'#dcc070'),o),E.mesh(halme(9,.5,.34,.06,'#6f9440',MAT.LAUB),o)],x:1e9,z:1e9,zelle:new Map()};
  const b=new MB();for(let i=0;i<5;i++){const a=i*1.3,x=Math.cos(a)*.3*(i%2+.4),z=Math.sin(a)*.3*(i%2+.4),y=.24+(i%3)*.06;b.cyl(x,y/2,z,.012,.01,y,'#4f7a38',0,3,'y',0).cyl(x,y,z,.012,.055,.035,'#ffffff',MAT.STOFF,6).cyl(x,y+.02,z,.02,.02,.02,'#e8b820',0,5)}gr.art.push(E.mesh(b,o))}
// Was wächst hier? 0 nichts, 1 Wiese, 2 Getreide, 3 Rüben
function wuchs(x,z){if(aussen(x,z)>41)return 0;if(x>-RA)return G.istGras?.(x,z)?1:0;for(const f of FELDER)if(x>f[0]&&x<f[2]&&z>f[1]&&z<f[3]){if(x<f[0]+.8||x>f[2]-.8||z<f[1]+.8||z>f[3]-.8)return 0;const c=f[4];return c=='#a38a5c'||c=='#94703f'?0:c=='#8fa94a'||c=='#7f9f44'?3:2}
  if(inNeu(x,z)){const f=feldBei(x,z);if(f){if(f[5]||x<f[0]+.8||x>f[2]-.8||z<f[1]+.8||z>f[3]-.8)return 0;const c=f[4];return c=='#a38a5c'?0:c=='#8fa94a'||c=='#7f9f44'?3:2}const c=bodenNeu(x,z);if(c[2]>c[1]*.93)return 0;if(c[1]<c[0]*1.02){if(!(z>0&&c[0]>150&&bergH(x,z)<30&&Math.sin(x*.19+z*.07)+Math.sin(z*.23-x*.11)>.15)||kueste(x,z)>10||randNah(x,z,1)||vorort(x,z,9)||aufStrasse(x,z,1)||seeTiefe(x,z)>0)return 0;return 2}}
  // Westland: nur wo der Boden grün ist, nicht in Wüste, Salzsee und Hafen
  if(x<-3690&&!inNeu(x,z)){for(const q of WEG)if(x>q[0]-1&&x<q[2]+1&&z>q[1]-1&&z<q[3]+1)return 0;if(W.bodenWest){const c=W.bodenWest(x,z);if(c[1]<c[0]*.965)return 0}}
  if(randNah(x,z,0)||kueste(x,z)>38||vorort(x,z,9)||aufPlatz(x,z,1)||seeTiefe(x,z)>0||gleisD(x,z)<4||aufStrasse(x,z,.4))return G.istGras?.(x,z)&&vorort(x,z)?1:0;
  if(inBerg(x,z)){const h=bergH(x,z);if(h>100||Math.abs(bergH(x+3,z)-h)+Math.abs(bergH(x,z+3)-h)>2.6)return 0}return 1}
function grasZeichne(E,c){if(!gr)grasBau(E);const an=E.eff.gras&&c.y<30+boden(c.x,c.z);if(!an){for(const m of gr.art)m.c=0;gr.x=1e9;return}
  if(Math.hypot(c.x-gr.x,c.z-gr.z)<2.5&&!gr.offen)return;gr.x=c.x;gr.z=c.z;gr.offen=false;for(const m of gr.art){m.c=0;m.neu=1}
  const n=Math.ceil(GR/GS),ci=Math.round(c.x/GS),cj=Math.round(c.z/GS),Z=gr.zelle;if(Z.size>40000)Z.clear();let frist=1400;
  for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const e=Math.hypot(i,j)*GS;if(e>GR)continue;const I=ci+i,J=cj+j,k=(I+8192)*16384+J+8192;let w=Z.get(k);if(w===undefined){if(frist--<0){gr.offen=true;continue}const a=z2(I,J),b=z2(J+7,I),x=(I+a*.9)*GS,z=(J+b*.9)*GS,t=wuchs(x,z);w=t?[x,boden(x,z),z,t,a,b]:0;Z.set(k,w)}
    if(!w)continue;const a=w[4],b=w[5],s=(.75+a*.6)*Math.min(1,(GR-e)/12);let m;if(w[3]==1){const p=z2(Math.floor(w[0]/9),Math.floor(w[2]/9));m=b>.965?4:p>.62&&b>.35?1:0}else m=w[3];const v=m==4?[[1,1,1],[1,.80,.18],[.72,.42,.85],[.9,.25,.2]][a*4|0]:[.85+b*.3,.88+a*.24,.85+b*.2];M4.trs(m1,w[0],w[1],w[2],a*6.28,0,0,s);E.add(gr.art[m],m1,m==4?v[0]:v[0],v[1],v[2],16)}}
export function naturZeichne(E){const c=G.cam;baeumeZeichne(E,c);grasZeichne(E,c)}
// ---------- Ferne Berge: zwei gezackte Ketten rund um das Umland ----------
export function ferneBerge(E){const b=new MB(),r=(a,s)=>{let v=0,g=1;for(let o=0;o<5;o++){const f=[7,17,37,79,151][o],t=a/6.2832*f,i=Math.floor(t),q=t-i,k=q*q*(3-2*q),x=z2(i%f,s+o),y=z2((i+1)%f,s+o);v+=(1-Math.abs((x+(y-x)*k)*2-1))*g;g*=.5}return v/1.94};
  for(const[K,mul,hoe,tief]of[[1,1,330,430],[2,1.13,560,620]]){const n=300,R=[],PR=[[-1,0],[-.55,.38],[-.22,.76],[0,1],[.4,.5],[1,0]];
    for(let i=0;i<=n;i++){const a=i/n*6.2832,s=Math.sin(a),k=Math.cos(a),sued=k<0?0:1,luecke=Math.min(1,Math.max(0,(Math.abs(s)-.26)*5)),h=(sued?.25+.75*luecke:1)*hoe*(.25+.95*r(a,K*9)**1.5)*(sued&&Math.abs(s)<.26?.0:1);
      R.push(PR.map(([d,y],l)=>{const w=l&&l<5?(z2(i,l+K*7)-.5)*.35:0,q=mul+(d+w)*tief/3200;return[-6000+s*q*8200,Math.max(-8,h*(y+(l==3?0:w*.35))-6),-480-(-k)*q*9900]}))}
    const N=R.map(()=>PR.map(()=>[0,0,0]));for(let i=0;i<n;i++)for(let l=0;l<5;l++){const p=R[i][l],q=R[i+1][l],t=R[i][l+1],u=[0,1,2].map(e=>q[e]-p[e]),v=[0,1,2].map(e=>t[e]-p[e]);let m=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(m[1]<0)m=m.map(x=>-x);for(const[a,c]of[[i,l],[i+1,l],[i,l+1],[i+1,l+1]])for(let e=0;e<3;e++)N[a][c][e]+=m[e]}
    const id=R.map((L,i)=>L.map((p,l)=>{const h=p[1],w=Math.min(1,Math.max(0,(h-hoe*.62)/60)),c=[[74,98,70],[104,112,106],[236,240,244]],t=Math.min(1,Math.max(0,h/(hoe*.5)));return b.v(p,N[i][l],c[0].map((v,e)=>(v+(c[1][e]-v)*t)*(1-w)+c[2][e]*w),0)}));
    for(let i=0;i<n;i++)for(let l=0;l<5;l++){if(Math.max(R[i][l][1],R[i+1][l][1],R[i][l+1][1],R[i+1][l+1][1])<=-5)continue;b.i.push(id[i][l],id[i+1][l],id[i+1][l+1],id[i][l],id[i+1][l+1],id[i][l+1])}}
  E.mesh(b,{stat:1,noShadow:1})}
// ---------- Uferkarte für den Wasser-Effekt ----------
export function uferkarte(E){const n=1536,r=[-13100,-8400,14300,15800],d=new Uint8Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=r[0]+(i+.5)/n*r[2],z=r[1]+(j+.5)/n*r[3],a=aussen(x,z)-60;let t=a;if(a<-20){const s=seeTiefe(x,z);if(s>0)t=s}d[j*n+i]=Math.max(0,Math.min(255,(t+10)/90*255))}E.eff.uferkarte(d,n,r)}
