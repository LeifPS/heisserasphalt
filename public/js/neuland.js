// Nordland und Südland entstehen erst, wenn man in die Nähe kommt, und verschwinden hinter einem wieder.
// Eine Kachel (240 m) wird in kleinen Schritten gebaut; bis dahin und in der Ferne steht eine grobe Fassung
import {MB,MAT as M} from './engine.js';
import {G} from './state.js';
import {W,rng,kol,nah,aussen,EXTRA,SPAET,boden} from './world.js';
import {P,HB,VORORTE,KN,KA,K_ALT,zelle,vmx,vmz,vkx,vkz,vorort,kueste,SEEN,seeRand,seeTiefe,bergH,inBerg,aufStrasse,gleisD,BREIT} from './land.js';
import {ORTE_NEU,ORTE_SEHEN,VULKAN,inNeu} from './neugeo.js';
import {baeumeTeil,baeumeWeg} from './natur.js';
import {baueStrasse} from './umland.js';
import {T,H,X0,Z0,NX,NZ,LADE,WEG,mix,gl,rausch,welle,bodenNeu,felderIn,feldBei,sperr,SCHNEE,FELS,SAND} from './neuboden.js';
const hoch=(x,z)=>{const o=aussen(x,z);return o<42?H+bergH(x,z):Math.max(-1.7,H-(o-42)*.05)};
function farbe(x,z,h,st){let c=bodenNeu(x,z);const k=aussen(x,z);if(h>1.5){const w=rausch(x*1.6,z*1.6)*18;c=mix(c,FELS,gl(.46,.8,st));if(z<0)c=mix(c,SCHNEE,gl(78,120,h+w)*(1-gl(.8,1.3,st)*.75));else c=mix(c,[96,60,48],gl(120,160,h)*.5)}if(k>30)c=mix(c,z<-6700?[214,220,224]:SAND,gl(30,45,k));return c}
// ---------- Kacheln ----------
export const KACHEL=[],SCHRITTE=[];                                   // SCHRITTE: weitere Bauer {x,z,f(E,k)}, z. B. Sehenswürdigkeiten
const bekannt=new Map();
const hatLand=(x0,z0)=>{for(let a=0;a<=4;a++)for(let b=0;b<=4;b++){const x=x0+a*T/4,z=z0+b*T/4;if(kueste(x,z)<80)return true}return false};
for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=X0+i*T,z=Z0+j*T;if(!inNeu(x+T/2,z+T/2)&&!inNeu(x+1,z+1)&&!inNeu(x+T-1,z+T-1)&&!inNeu(x+1,z+T-1)||!hatLand(x,z))continue;const k={i,j,x,z,cx:x+T/2,cz:z+T/2,nr:j*NX+i,an:0,block:[],teil:null,grob:null};KACHEL.push(k);bekannt.set(i+','+j,k)}
export const kachelBei=(x,z)=>bekannt.get(Math.floor((x-X0)/T)+','+Math.floor((z-Z0)/T));
for(const v of VORORTE)if(v.neu)for(let j=0;j<v.nj;j++)for(let i=0;i<v.ni;i++)if(zelle(v,i,j))kachelBei(vmx(v,i),vmz(v,j))?.block.push([v,i,j]);
// Straßen gehören zu keiner Kachel, sondern haben eine eigene Umgebung
const STR=[];for(let i=K_ALT;i<KA.length;i++){const k=KA[i];if(k.typ=='ort')continue;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of k.p){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}STR.push({k,x0,x1,z0,z1,an:0,teil:null})}
const abst=(s,x,z)=>{const dx=Math.max(s.x0-x,0,x-s.x1),dz=Math.max(s.z0-z,0,z-s.z1);if(dx*dx+dz*dz>WEG*WEG)return 1e9;let d=1e9;const p=s.k.p;for(let i=0;i<p.length;i+=4)d=Math.min(d,(p[i][0]-x)**2+(p[i][1]-z)**2);return Math.sqrt(d)};
// Alles, was ein Bauschritt in E.stat und die Listen von W schreibt, wird gemerkt und später wieder entfernt
const LISTEN=()=>Object.keys(W).filter(n=>Array.isArray(W[n]));let lfd=1e5;
function merken(E,teil,f){const n0=E.stat.length,L=LISTEN(),l0=L.map(n=>W[n].length),nb={};for(const n in W.neben)nb[n]=W.neben[n].length;f();
  for(let i=n0;i<E.stat.length;i++)teil.m.push(E.stat[i]);L.forEach((n,q)=>{const A=W[n];for(let i=l0[q];i<A.length;i++){const e=A[i];teil.l.push([n,e]);if((n=='park'||n=='props'||n=='leute')&&e.id==null)e.id=e.nr=++lfd;if(n=='baum')teil.b.push(e)}});
  for(const n in W.neben){const A=W.neben[n],a=nb[n]||0;for(const o of A.splice(a)){if(W.alle[n]){W.alle[n].push(o);teil.a.push([n,o])}else if(n=='kasse'){const q={...o,t:-1e9};W.kassen.push(q);teil.l.push(['kassen',q])}}if(!A.length)delete W.neben[n]}}
function loesche(E,teil){for(const m of teil.m)E.weg(m);if(teil.f)for(const f of teil.f)baeumeWeg(E,f);const S=new Map();for(const[n,e]of teil.l){(S.get(n)||S.set(n,new Set()).get(n)).add(e)}for(const[n,s]of S){if(n=='col')for(const c of s)W.kolWeg(c);const A=W[n];let q=0;for(let i=0;i<A.length;i++)if(!s.has(A[i]))A[q++]=A[i];A.length=q}for(const[n,o]of teil.a){const A=W.alle[n],i=A.indexOf(o);if(i>=0)A.splice(i,1);if(W.orte[n]==o)W.orte[n]=A[0]}}
const neuTeil=()=>({m:[],l:[],b:[],a:[],f:[]});
// ----- Schritte einer Kachel -----
function schrittBoden(E,k){const g=new MB(),wa=new MB(),berg=inBerg(k.cx,k.cz)||inBerg(k.x+4,k.z+4)||inBerg(k.x+T-4,k.z+4)||inBerg(k.x+4,k.z+T-4)||inBerg(k.x+T-4,k.z+T-4),m=berg?10:20,xs=new Set(),zs=new Set(),x1=k.x+T,z1=k.z+T;for(let q=0;q<=T;q+=m){xs.add(k.x+q);zs.add(k.z+q)}
  const loch=[];for(const v of VORORTE){if(!v.neu||v.x-v.ni*36-9>x1||v.x+v.ni*36+9<k.x||v.z-v.nj*36-9>z1||v.z+v.nj*36+9<k.z)continue;for(let j=0;j<v.nj;j++)for(let i=0;i<v.ni;i++)if(zelle(v,i,j))loch.push([vkx(v,i)-7,vkz(v,j)-7,vkx(v,i+1)+7,vkz(v,j+1)+7])}
  const F=felderIn(k.i,k.j);for(const q of[...loch,...F]){for(const x of[q[0],q[2]])if(x>k.x&&x<x1)xs.add(x);for(const z of[q[1],q[3]])if(z>k.z&&z<z1)zs.add(z)}
  const X=[...xs].sort((a,b)=>a-b),Z=[...zs].sort((a,b)=>a-b),nx=X.length,id=new Map(),ecke=(i,j)=>{const q=j*nx+i;let v=id.get(q);if(v==null){const x=X[i],z=Z[j],y=hoch(x,z);let n=[0,20,0],st=0;if(berg){n=[hoch(x-10,z)-hoch(x+10,z),20,hoch(x,z-10)-hoch(x,z+10)];st=Math.hypot(n[0],n[2])/20}v=g.v([x,y,z],n,farbe(x,z,y-H,st),M.GRAS);id.set(q,v)}return v};
  for(let j=0;j<Z.length-1;j++)for(let i=0;i<nx-1;i++){const mx=(X[i]+X[i+1])/2,mz=(Z[j]+Z[j+1])/2;if(aussen(mx,mz)>86||loch.some(q=>mx>q[0]&&mx<q[2]&&mz>q[1]&&mz<q[3]))continue;const f=F.find(q=>mx>q[0]&&mx<q[2]&&mz>q[1]&&mz<q[3]);if(f){g.poly([[X[i],H,Z[j]],[X[i],H,Z[j+1]],[X[i+1],H,Z[j+1]],[X[i+1],H,Z[j]]],f[4],M.GRAS);continue}const a=ecke(i,j),b=ecke(i+1,j),c=ecke(i+1,j+1),d=ecke(i,j+1);g.i.push(a,c,b,a,d,c)}
  for(const s of SEEN)if(s.neu&&kachelBei(s.x,s.z)==k){const R=(e,yy,c,mt,o)=>{const L=[];for(let i=0;i<48;i++){const w=i/48*6.2832,r=seeRand(s,w)+e;L.push([s.x+Math.sin(w)*r,yy,s.z+Math.cos(w)*r])}for(let i=0;i<48;i++)o.poly([[s.x,yy,s.z],L[i],L[(i+1)%48]],c,mt)};R(6,H+.02,s.z<-6500?'#dfe6ea':'#cdb987',M.GRAS,g);if(s.n=='Eissee')R(0,H+.07,'#c4e2ee',M.METALL,g);else R(0,H+.06,'#2a7f9a',M.WASSER,wa)}
  if(g.i.length)E.mesh(g,{stat:1,noShadow:1});if(wa.i.length)E.mesh(wa,{stat:1,noShadow:1,wasser:1})
  // Reben
  const r=new MB();for(const f of F)if(f[5])for(let x=f[0]+3;x<f[2]-2;x+=3.4){for(let z=f[1]+3;z<f[3]-3;z+=9)r.box(x,H+.62,z+4,.5,.8,8.2,'#5f8a3a',M.LAUB,{ch:.12}).box(x,H+.55,z,.08,1.1,.08,'#7a5a3c')}if(r.i.length)E.mesh(r,{stat:1})}
function schrittBlock(E,k,[v,i,j]){const b=new MB(),AS=M.ASPHALT,x0=vkx(v,i)-(zelle(v,i-1,j)?-7:7),x1=vkx(v,i+1)+7,z0=vkz(v,j)-(zelle(v,i,j-1)?-7:7),z1=vkz(v,j+1)+7,li=(x,z,w,d)=>b.poly([[x-w/2,.03,z-d/2],[x+w/2,.03,z-d/2],[x+w/2,.03,z+d/2],[x-w/2,.03,z+d/2]],'#e6e3d6'),wand=(a,c,d,e)=>b.poly([[a,0,c],[d,0,e],[d,H,e],[a,H,c]],'#bdbab1');b.poly([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],'#4a4b4f',AS);
  // fehlende Ecke, wenn nur ein Nachbar über Eck anschließt
  for(let q=-5;q<=5;q++){if(!zelle(v,i-1,j)||1)li(vkx(v,i),vmz(v,j)+q*4.4,.14,2.2);if(!zelle(v,i+1,j))li(vkx(v,i+1),vmz(v,j)+q*4.4,.14,2.2);li(vmx(v,i)+q*4.4,vkz(v,j),2.2,.14);if(!zelle(v,i,j+1))li(vmx(v,i)+q*4.4,vkz(v,j+1),2.2,.14)}
  const a0=vkx(v,i)-7,c0=vkz(v,j)-7;if(!zelle(v,i,j-1))wand(a0,c0,x1,c0);if(!zelle(v,i,j+1))wand(a0,z1,x1,z1);if(!zelle(v,i-1,j))wand(a0,c0,a0,z1);if(!zelle(v,i+1,j))wand(x1,c0,x1,z1);E.mesh(b,{stat:1,noShadow:1});W.block(v.plan[j][i],vmx(v,i),vmz(v,j),500+v.id*150+i*13+j)}
function schrittBaum(E,k,teil){const r=rng(k.nr*17+3),F=felderIn(k.i,k.j),frei=(x,z)=>{if(!inNeu(x,z)||kueste(x,z)>16||vorort(x,z,9)||aufStrasse(x,z,5)||gleisD(x,z)<8||seeTiefe(x,z)>-1&&SEEN.some(s=>s.neu&&Math.hypot(x-s.x,z-s.z)<seeRand(s,Math.atan2(x-s.x,z-s.z))+7)||sperr(x,z))return false;for(const f of F)if(x>f[0]-2&&x<f[2]+2&&z>f[1]-2&&z<f[3]+2)return false;const h=bergH(x,z);if(h>1&&(h>(z<0?150:120)||Math.abs(bergH(x+4,z)-h)+Math.abs(bergH(x,z+4)-h)>4))return false;for(const c of nah(x,z))if(x>c.x0-1.5&&x<c.x1+1.5&&z>c.z0-1.5&&z<c.z1+1.5)return false;return true};
  const nord=k.cz<0,sav=Math.hypot(k.cx+4700,k.cz-3900)<1100,palm=!nord&&(k.cx>-1700||Math.hypot(k.cx+5500,k.cz-3150)<600);const w0=welle(k.cx,k.cz),wald=nord?gl(.42,.62,w0):gl(.55,.75,w0)*(sav?.1:.8),n=(nord?14+wald*96:sav?16:14+wald*70)|0;
  for(let i=0;i<n;i++){const x=k.x+r()*T,z=k.z+r()*T,q=r(),g=.8+r()*.85,d=r()*6;if(!frei(x,z))continue;const kalt=nord&&(z<-5000||bergH(x,z)>20||wald>.6),a=nord?(kalt?(q<.9?1:2):q<.35?1:q<.75?0:2):sav?(q<.6?0:4):palm&&q<.55?3:kueste(x,z)>-90&&q<.6?3:q<.55?0:q<.8?2:7;W.baum.push([x,z,a,g,d]);if(a!=4){const y=bergH(x,z);kol(x-.22,z-.22,x+.22,z+.22,y,y+4)}}}
// ----- Grobe Fassung für die Ferne -----
const HOCHH={D:46,z:80,y:24,H:22,C:15,S:15,a:13,k:14,o:26,E:20,N:14,W:12,K:8,M:12,t:9,h:8,R:6,V:6,i:6,l:5,I:9,G:8,O:18,A:7,e:7,X:20,U:16,q:8,u:7,f:6,m:7},FERN={D:'#8d9aa8',z:'#7f93a4',I:'#8c9298',R:'#c9a58a',h:'#c9a58a',t:'#d8c8b0',S:'#c0a890',l:'#d0b088'};
function grob(E,k){const g=new MB(),n=4,m=T/n,id=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=k.x+i*m,z=k.z+j*m,y=hoch(x,z),nn=[hoch(x-30,z)-hoch(x+30,z),60,hoch(x,z-30)-hoch(x,z+30)];id.push(g.v([x,y-(y>4?2:.5),z],nn,farbe(x,z,y-H,Math.hypot(nn[0],nn[2])/60),M.GRAS))}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){if(aussen(k.x+(i+.5)*m,k.z+(j+.5)*m)>95)continue;const a=j*(n+1)+i;g.i.push(id[a],id[a+n+2],id[a+1],id[a],id[a+n+1],id[a+n+2])}
  for(const[v,i,j]of k.block){const t=v.plan[j][i],x=vmx(v,i),z=vmz(v,j),h=HOCHH[t]||0,r=rng(v.id*150+i*13+j);g.poly([[x-43,-.2,z-43],[x+43,-.2,z-43],[x+43,-.2,z+43],[x-43,-.2,z+43]],'#5a5b5e',M.ASPHALT);g.poly([[x-29,0,z-29],[x+29,0,z-29],[x+29,0,z+29],[x-29,0,z+29]],h?'#8f8c85':'#6f9f4c');if(h)for(const[a,b]of h>30?[[-13,-13],[13,-13],[-13,13],[13,13]]:[[-14,-15],[8,-15],[-8,15],[15,15]]){const q=h*(.65+r()*.6);g.box(x+a,q/2,z+b,h>30?21:16,q,h>30?21:12,FERN[t]||'#bcb0a0',h>12?M.FASSADE*0:0)}}
  for(const s of SEEN)if(s.neu&&kachelBei(s.x,s.z)==k){const L=[];for(let i=0;i<20;i++){const w=i/20*6.2832,r=seeRand(s,w);L.push([s.x+Math.sin(w)*r,.0,s.z+Math.cos(w)*r])}for(let i=0;i<20;i++)g.poly([[s.x,.0,s.z],L[i],L[(i+1)%20]],s.n=='Eissee'?'#c4e2ee':'#2a7f9a')}
  if(!g.i.length)return;k.grob=E.mesh(g,{stat:1,noShadow:1})}
function grobStrassen(E){let g=new MB();for(const{k}of STR){if(k.typ=='rampe')continue;const w=k.typ=='bahn'?12:5,p=k.p;for(let i=0;i<p.length-1;i+=8){const a=p[i],b=p[Math.min(p.length-1,i+8)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*w,nz=(b[0]-a[0])/l*w,y=q=>(k.h?k.h[q]:.2)-.42;g.poly([[a[0]-nx,y(i),a[1]-nz],[b[0]-nx,y(Math.min(p.length-1,i+8)),b[1]-nz],[b[0]+nx,y(Math.min(p.length-1,i+8)),b[1]+nz],[a[0]+nx,y(i),a[1]+nz]],k.typ=='bahn'?'#55575c':'#606268')}if(g.i.length>9000){E.mesh(g,{stat:1,noShadow:1});g=new MB()}}if(g.i.length)E.mesh(g,{stat:1,noShadow:1})}
let EE=null;EXTRA.push(E=>{EE=E;W.bodenNeu=bodenNeu;for(const k of KACHEL)grob(E,k);grobStrassen(E);for(const v of VORORTE)if(v.neu)W.orte['ort'+v.id]={x:v.x,z:v.z}});
// ----- Laufender Betrieb -----
const auftrag=k=>{const teil=k.teil=neuTeil(),S=[()=>schrittBoden(EE,k)];for(const b of k.block)S.push(()=>schrittBlock(EE,k,b));for(const s of SCHRITTE)if(kachelBei(s.x,s.z)==k)S.push(()=>s.f(EE,k));S.push(()=>schrittBaum(EE,k,teil));S.push(()=>{teil.f=baeumeTeil(EE,teil.b)});return S};
export const stand={gebaut:0,ms:0,max:0,offen:0};
export function neuSchritt(x,z,frist=5){if(!EE||z>-2300&&z<900)return raeume(x,z);const t0=performance.now();let gebaut=0;raeume(x,z);
  while(1){let b=null,bd=1e9;for(const k of KACHEL){if(k.an==2)continue;const d=Math.hypot(k.cx-x,k.cz-z);if(d<LADE&&d-(k.an?60:0)<bd){bd=d-(k.an?60:0);b=k}}for(const s of STR){if(s.an)continue;const d=s.d??1e9;if(d<LADE+60&&d-40<bd){bd=d-40;b=s}}
    if(!b){stand.offen=0;break}stand.offen=1;if(b.k){b.an=1;b.teil=neuTeil();merken(EE,b.teil,()=>baueStrasse(b.k))}else{if(!b.an){b.an=1;b.S=auftrag(b)}const f=b.S.shift();merken(EE,b.teil,f);if(!b.S.length){b.an=2;b.S=null;if(b.grob)b.grob.aus=true}}gebaut++;stand.gebaut++;const t=performance.now()-t0;stand.ms+=t;stand.max=Math.max(stand.max,t);if(t>(bd<230?frist*3:frist))break}return gebaut}
let rT=0;function raeume(x,z,alle){const t=performance.now();if(!alle&&t-rT<350)return 0;rT=t;for(const s of STR){s.d=abst(s,x,z);if(s.an&&s.d>WEG){loesche(EE,s.teil);s.an=0;s.teil=null}}let n=0;for(const k of KACHEL)if(k.an&&Math.hypot(k.cx-x,k.cz-z)>WEG){if(n++>1&&!alle)break;loesche(EE,k.teil);k.an=0;k.S=null;k.teil=null;if(k.grob)k.grob.aus=false}return 0}
// Beim Start oder nach einem weiten Sprung: alles Nahe sofort
export function neuSofort(x,z){if(!EE)return;raeume(x,z,1);for(let i=0;i<400&&stand.offen!==-1;i++){if(!neuSchritt(x,z,60))break}}
