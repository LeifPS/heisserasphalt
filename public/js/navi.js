// Navi: plant eine Route und bleibt dabei. Neu gerechnet wird nur, wenn man sie wirklich verlässt oder das Ziel wechselt
import {MB,M4,MAT as M} from './engine.js';
import {G,cl,lerp,hyp} from './state.js';
import {CARS} from './models.js';
import {N,P,knoten,hoehe} from './world.js';
import {KN,KA,TORE,BREIT,ortBei,AUSF} from './land.js';
import {NAME,stadtName,aufDie} from './strassen.js';
import {begleite,strecke,plan,planWeg} from './oepnv.js';
// ---------- Netz: Umland und Stadtraster in einem ----------
const KANTE=[],AUS=new Map(),ORT=new Map(),punkt=n=>ORT.get(n),knr=(i,j)=>i==0&&TORE[j]!=null?TORE[j]:10000+i*100+j;
const dazu=(a,b,p,o)=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;const S=[0];p.forEach((q,i)=>{x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1]);if(i)S.push(S[i-1]+hyp(q[0]-p[i-1][0],q[1]-p[i-1][1]))});const id=KANTE.length;KANTE.push({id,a,b,p,S,l:S[S.length-1],x0,x1,z0,z1,...o});for(const n of[a,b])AUS.has(n)||AUS.set(n,[]);AUS.get(a).push(id*2);if(!o.ein)AUS.get(b).push(id*2+1)};
for(const n of KN)ORT.set(n.id,n);for(const k of KA)dazu(k.a,k.b,k.p,{typ:k.typ,v:{bahn:33,land:19,ort:11,renn:15,rampe:14}[k.typ],ein:k.ein,h:k.h,n:NAME[k.id],ka:k.id,privat:k.privat});
for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const a=knr(i,j);if(!ORT.has(a))ORT.set(a,{x:knoten(i),z:knoten(j)})}
for(let i=0;i<=N;i++)for(let j=0;j<=N;j++)for(const[u,v]of[[1,0],[0,1]]){if(i+u>N||j+v>N)continue;const x=knoten(i),z=knoten(j);dazu(knr(i,j),knr(i+u,j+v),Array.from({length:10},(_,q)=>[x+u*P*q/9,z+v*P*q/9]),{typ:'stadt',v:11,n:stadtName(u?j:i,u)})}
const ende=s=>s&1?KANTE[s>>1].a:KANTE[s>>1].b,anf=s=>s&1?KANTE[s>>1].b:KANTE[s>>1].a;
const ri=(s,vorn)=>{const k=KANTE[s>>1],p=k.p,n=p.length,r=s&1?-1:1,[i,j]=vorn==(r>0)?[0,Math.min(2,n-1)]:[Math.max(0,n-3),n-1],l=hyp(p[j][0]-p[i][0],p[j][1]-p[i][1])||1;return[(p[j][0]-p[i][0])/l*r,(p[j][1]-p[i][1])/l*r]},RV=[],RH=[];for(let s=0;s<KANTE.length*2;s++){RV.push(ri(s,true));RH.push(ri(s,false))}
// Nachbarn mit Abbiegekosten in Sekunden; auf Autobahn und Rampen geht es nur nach vorn
const NACH=[];for(let s=0;s<KANTE.length*2;s++){const e=ende(s),L=[],gl=punkt(e).glatt;for(const t of AUS.get(e)||[]){const a=RH[s],b=RV[t],d=a[0]*b[0]+a[1]*b[1],zur=t>>1==s>>1;if(gl?d<.2||zur:false)continue;if(zur){if(!KANTE[s>>1].ein)L.push([t,45]);continue}L.push([t,d<-.9?45:d<.75?(a[0]*b[1]-a[1]*b[0]<0?6:3.5):.6])}NACH.push(L)}
// Nächste Stelle auf jeder Straße in der Nähe
function stelle(k,x,z){let bd=1e9,bi=0,bt=0;const p=k.p;for(let i=1;i<p.length;i++){const ax=p[i-1][0],az=p[i-1][1],X=p[i][0]-ax,Z=p[i][1]-az,t=cl(((x-ax)*X+(z-az)*Z)/(X*X+Z*Z||1),0,1),d=hyp(ax+X*t-x,az+Z*t-z);if(d<bd){bd=d;bi=i;bt=t}}return{k,d:bd,s:k.S[bi-1]+(k.S[bi]-k.S[bi-1])*bt,i:bi,dx:(p[bi][0]-p[bi-1][0])/((k.S[bi]-k.S[bi-1])||1),dz:(p[bi][1]-p[bi-1][1])/((k.S[bi]-k.S[bi-1])||1)}}
function naechste(x,z,wert){let R=[];for(let r=40;r<3000&&!R.length;r*=2.4)for(const k of KANTE){if(x<k.x0-r||x>k.x1+r||z<k.z0-r||z>k.z1+r)continue;const q=stelle(k,x,z);if(q.d<r){q.w=q.d+wert(q);R.push(q)}}return R.sort((a,b)=>a.w-b.w)}
// ---------- Planen ----------
const spurW={bahn:8.6,land:2.5,ort:3.3,stadt:3.3,renn:3,rampe:0};
// fuss = zu Fuß: kürzester Weg ohne Autobahn
export function plane(m,z,fuss){const tempo=k=>fuss?k.typ=='bahn'||k.typ=='rampe'?.4:4.6:k.v;const c=m.car,sch=c?hyp(c.vx,c.vz):0,hx=c?Math.sin(c.h):0,hz=c?Math.cos(c.h):0;
  // Start: Straße, zu der Ort, Höhe und Fahrtrichtung passen. So springt nichts zwischen Rampe und Autobahn
  const A=naechste(m.x,m.z,q=>{const dot=q.dx*hx+q.dz*hz,k=q.k;let w=0;if(c){w+=(1-Math.abs(dot))*14;if(k.ein&&dot<0)w+=60;if(k.h){w+=Math.abs(k.h[Math.min(q.i,k.h.length-1)]-(c.y||0))*4}else if((c.y||0)>3)w+=20}else if(k.typ=='bahn'||k.typ=='rampe')w+=25;if(k.typ=='bahn')w-=Math.min(8,q.d);return w})[0];if(!A)return null;
  const B=naechste(z.x,z.z,q=>(q.k.typ=='bahn'?22:q.k.typ=='rampe'?16:0)).slice(0,1)[0];if(!B)return null;
  const D=new Map(),V=new Map(),H=[],rein=(w,s)=>{H.push([w,s]);let i=H.length-1;while(i){const p=i-1>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}},raus=()=>{const o=H[0],l=H.pop();if(H.length){H[0]=l;let i=0;for(;;){let q=i;for(const c of[2*i+1,2*i+2])if(c<H.length&&H[c][0]<H[q][0])q=c;if(q==i)break;[H[q],H[i]]=[H[i],H[q]];i=q}}return o};
  const k=A.k,vor=A.dx*hx+A.dz*hz;let best=1e9,Z=null;const zielC=(s,vonS)=>{const q=KANTE[s>>1];if(q!=B.k)return;const l=s&1?q.l-B.s:B.s;return l-vonS<-2?null:(l-vonS)/tempo(q)};
  for(const r of[0,1]){if(r&&k.ein)continue;const gegen=c&&(r?-vor:vor)<-.2;if(gegen&&(k.typ=='bahn'||k.typ=='rampe'))continue;const s=k.id*2+r,ab=r?k.l-A.s:A.s,st=gegen?18+sch:0,d=zielC(s,ab);if(d!=null&&d+st<best){best=d+st;Z=[s,1]}const w=st+(k.l-ab)/tempo(k);D.set(s,w);rein(w,s)}
  const fest=new Set();while(H.length){const[w,s]=raus();if(w>=best)break;if(fest.has(s))continue;fest.add(s);for(const[t,ko]of NACH[s]){const q=KANTE[t>>1],w1=w+ko,d=zielC(t,0);if(d!=null&&w1+d<best){best=w1+d;Z=[t,0,s]}const w2=w1+q.l/tempo(q)+(q.privat?20:0);if(w2<(D.get(t)??1e9)){D.set(t,w2);V.set(t,s);rein(w2,t)}}}
  if(!Z)return null;const F=[Z[0]];if(!Z[1]){let s=Z[2],n=0;while(s!=null&&n++<400){F.unshift(s);s=V.get(s)}}return linie(F,A,B,m,z,c,vor)}
// Fahrlinie auf der richtigen Spur, Ecken rund, dazu die Abbiegepunkte
function linie(F,A,B,m,z,c,vor){const L=[],MA=[],n=F.length;let l=0;const dazu=(x,zz,h,q)=>{const e=L[L.length-1];if(e){const d=hyp(x-e.x,zz-e.z);if(d<.6)return;l+=d}L.push({x,z:zz,h,s:l,f:q})};
  F.forEach((s,q)=>{const k=KANTE[s>>1],r=s&1?-1:1,t0=q?0:r>0?A.s:k.l-A.s,t1=q==n-1?(r>0?B.s:k.l-B.s):k.l,g0=q&&!punkt(anf(s)).glatt?Math.min(11,k.l*.35):0,g1=q<n-1&&!punkt(ende(s)).glatt?Math.min(11,k.l*.35):0,o=spurW[k.typ],von=t0+g0,bis=t1-g1,an=t=>{const S=r>0?t:k.l-t;let i=1;while(i<k.S.length-1&&k.S[i]<S)i++;const u=(S-k.S[i-1])/((k.S[i]-k.S[i-1])||1),a=k.p[i-1],b=k.p[i],w=hyp(b[0]-a[0],b[1]-a[1])||1,dx=(b[0]-a[0])/w*r,dz=(b[1]-a[1])/w*r;return{x:a[0]+(b[0]-a[0])*u-dz*o,z:a[1]+(b[1]-a[1])*u+dx*o,dx,dz,h:k.h?k.h[i-1]+(k.h[i]-k.h[i-1])*u:null}};
    const a=an(Math.min(von,bis));if(q&&L.length){const e=L[L.length-1],E=e.r;if(g0&&E){const dot=E[0]*a.dx+E[1]*a.dz,t=dot>.94?0:Math.max(0,(a.x-e.x)*E[0]+(a.z-e.z)*E[1]),C=t?[e.x+E[0]*t,e.z+E[1]*t]:null;MA.push({q,s:l+hyp(a.x-e.x,a.z-e.z)*.5});if(C)for(let i=1;i<6;i++){const u=i/6;dazu((1-u)**2*e.x+2*u*(1-u)*C[0]+u*u*a.x,(1-u)**2*e.z+2*u*(1-u)*C[1]+u*u*a.z,e.h??a.h,q)}}else MA.push({q,s:l})}
    const st=k.typ=='bahn'?12:6,w=Math.max(0,bis-von),nn=Math.max(1,Math.ceil(w/st));for(let i=0;i<=nn;i++){const p=an(von+w*i/nn);dazu(p.x,p.z,p.h,q);const e=L[L.length-1];e.r=[p.dx,p.dz]}});
  const R={L,l,M:[],F,i:0,s:0,z:{x:z.x,z:z.z},d0:A.d,wende:c&&(F[0]&1?-vor:vor)<-.3};
  for(const x of MA){const e=manoever(F,x.q);if(e)R.M.push({...e,s:x.s})}
  const e=L[L.length-1],p=L[Math.max(0,L.length-3)],qx=z.x-e.x,qz=z.z-e.z,kr=(e.x-p.x)*qz-(e.z-p.z)*qx;R.M.push({art:'ziel',w:0,s:l,t:'Ziel erreicht',n:hyp(qx,qz)>5?'liegt '+(kr<0?'links':'rechts'):'',sag:'hast du dein Ziel erreicht'+(hyp(qx,qz)>5?`. Es liegt ${kr<0?'links':'rechts'}`:'')});return R}
const ZN={Flug:'Flugplatz'},ort=(x,z)=>ortBei(x,z).v?.n||'Asterburg';
const richtung=(F,q)=>{for(let i=q;i<F.length;i++){const k=KANTE[F[i]>>1];if(k.typ!='bahn'&&k.typ!='rampe'||i==F.length-1){const p=punkt(ende(F[i]));return p.x>-420?'Asterburg':ort(p.x,p.z)}}return''};
function manoever(F,q){const a=F[q-1],b=F[q],A=KANTE[a>>1],B=KANTE[b>>1],e=punkt(ende(a)),u=RH[a],v=RV[b],dot=cl(u[0]*v[0]+u[1]*v[1],-1,1),w=Math.acos(dot)*(u[0]*v[1]-u[1]*v[0]<0?1:-1),g=Math.abs(w)*57.3,sei=w>0?'links':'rechts',folge=()=>{for(let i=q;i<F.length;i++){const k=KANTE[F[i]>>1];if(k.typ!='rampe')return[k,i]}return[null,0]};
  if(B.typ=='rampe'&&A.typ=='bahn'){const[k,i]=folge(),r=richtung(F,i||q);if(k?.typ=='bahn')return{art:'ab',w:-.6,t:'Wechseln auf',n:`${k.n} Richtung ${r}`,sag:`rechts halten und auf die ${k.n} wechseln, Richtung ${r}`};const o=ort(e.x,e.z);return{art:'ab',w:-.6,t:'Ausfahrt nehmen',n:o,sag:`die Ausfahrt ${o} nehmen`}}
  if(A.typ=='rampe'&&(B.typ=='bahn'||B.typ=='rampe')||B.typ=='bahn'&&A.typ=='bahn')return null;
  if(B.typ=='rampe'){const[k,i]=folge(),r=richtung(F,i||q),n=k?.typ=='bahn'?k.n:'Rampe',lr=g<28?'geradeaus':sei;return{art:'auf',w,t:g<28?'Geradeaus auf':`${lr=='links'?'Links':'Rechts'} abbiegen auf`,n:`${n} Richtung ${r}`,sag:`${lr}${g<28?'':' abbiegen'} auf die ${n}, Richtung ${r}`}}
  if(b==(a^1)||g>155)return{art:'wende',w:Math.PI,t:'Wenden',n:B.n,sag:'wenden'};
  const andere=(AUS.get(ende(a))||[]).filter(t=>t>>1!=a>>1&&t!=b);if(!andere.length&&A.typ!='rampe')return null;if(g<28){if(A.typ=='rampe'||B.n==A.n||!andere.some(t=>RV[t][0]*u[0]+RV[t][1]*u[1]>.9))return null;return{art:'gerade',w,t:'Geradeaus auf',n:B.n,sag:`geradeaus ${aufDie(B.n)}`}}
  const bleib=B.n==A.n,ha=g<55;return{art:'ab',w,t:`${ha?'Halb ':''}${ha?sei:sei=='links'?'Links':'Rechts'} abbiegen${bleib?'':' auf'}`,n:B.n,sag:`${ha?'halb ':''}${sei} abbiegen${bleib?', weiter '+aufDie(B.n):' '+aufDie(B.n)}`}}
// ---------- Begleiten ----------
let R=null,pT=-99,ab=0,fal=0,neuT=-99,plZ='';
const faehrt=()=>{const c=G.me?.car;return c&&!CARS[c.kind].flug&&!CARS[c.kind].boot};
function schritt(dt){const m=G.me,z=G.ziel||G.marke;if(!z||m.tot){R=null;return}const luft=m.car&&!faehrt()||hyp(z.x-m.x,z.z-m.z)<16;if(luft){R=null;return}
  const zw=R&&hyp(z.x-R.z.x,z.z-R.z.z),neuZ=!R||zw>1.5&&(zw>60||G.t-pT>2.5)||(R.auto!=!!m.car);let warum=neuZ?'ziel':'';
  if(R&&!warum){let bd=1e9,bi=R.i,bt=0;const L=R.L;for(let i=Math.max(1,R.i-6);i<L.length&&i<R.i+45;i++){const a=L[i-1],b=L[i],X=b.x-a.x,Z=b.z-a.z,t=cl(((m.x-a.x)*X+(m.z-a.z)*Z)/(X*X+Z*Z||1),0,1),d=hyp(a.x+X*t-m.x,a.z+Z*t-m.z)+Math.max(0,b.s-R.s-60)*.15;if(d<bd-.05){bd=d;bi=i;bt=t}}
    const a=L[bi-1]||L[0],b=L[bi],k=KANTE[R.F[b.f]>>1],weit=Math.max(k.typ=='bahn'?19:m.car?21:45,R.d0+22);R.d=bd;if(bd<weit){R.i=bi;R.s=lerp(a.s,b.s,bt);if(bd<12)R.d0=Math.min(R.d0,bd)}
    if(m.car){const v=vorwaerts(m.car),l=hyp(b.x-a.x,b.z-a.z)||1,dot=((b.x-a.x)*Math.sin(m.car.h)+(b.z-a.z)*Math.cos(m.car.h))/l;if(R.wende&&dot>.4)R.wende=false;fal=!R.wende&&dot<-.5&&v>5?fal+dt:0}else fal=0;ab=bd>weit?ab+dt:0;if((ab>.8||fal>2.2)&&G.t-pT>2)warum='ab'}
  if(warum){const weg=warum=='ab';pT=G.t;ab=fal=0;R=plane(m,z);if(R){R.auto=!!m.car;if(weg)neuT=G.t}}}
const vorwaerts=c=>c.vx*Math.sin(c.h)+c.vz*Math.cos(c.h);
// Für Karte und Minikarte: Rest der Route als Punkte, Länge in Metern
// Art der Route: 'auto' oder 'oeffi' (Bus, Bahn, zu Fuß). Im Auto gilt immer die Straßenroute
let art='auto',pkO=null,pkT=-1,OS=null;try{art=localStorage.getItem('ha-navi-art')||'auto'}catch{}
export const naviArt=v=>{if(v&&v!=art){art=v;planWeg();pkO=null;OS=null;try{localStorage.setItem('ha-navi-art',v)}catch{}}return art};
const oeffi=()=>art=='oeffi'&&!G.me.car&&!!plan();
let pk=null,pkI=-1,pkR=null;export function naviWeg(){const z=G.ziel||G.marke,m=G.me;if(!z)return null;if(oeffi()){if(pkT!=G.t>>1||!pkO){pkT=G.t>>1;pkO=strecke()}if(pkO)return pkO}if(!R)return[[m.x,m.z],[z.x,z.z]];if(pkR!=R||pkI!=R.i){pkR=R;pkI=R.i;pk=[[m.x,m.z],...R.L.slice(R.i).map(p=>[p.x,p.z]),[z.x,z.z]]}return pk}
export const naviRest=()=>{const z=G.ziel||G.marke,m=G.me;if(z&&oeffi()){const L=naviWeg();let s=0;for(let i=1;i<L.length;i++)s+=hyp(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);return s}return!z?0:R?Math.max(0,R.l-R.s)+hyp(z.x-R.L[R.L.length-1].x,z.z-R.L[R.L.length-1].z):hyp(z.x-m.x,z.z-m.z)};
export const naviStand=()=>R&&{F:R.F.length,M:R.M,s:R.s,l:R.l,i:R.i,d:R.d,wende:R.wende,plan:pT,L:R.L};
// ---------- Stimme ----------
let stimme=null;const an=()=>{try{return localStorage.getItem('ha-navi')!='0'}catch{return true}};let laut=an();
export const naviStimme=v=>{if(v!=null){laut=!!v;try{localStorage.setItem('ha-navi',v?'1':'0')}catch{}if(!v)globalThis.speechSynthesis?.cancel()}return laut};
export function sage(t){G.naviSagt=t;const S=globalThis.speechSynthesis;if(!laut||!S||G.pause)return;try{if(!stimme){const L=S.getVoices().filter(v=>/^de/i.test(v.lang));stimme=L.find(v=>/natural|neural|online/i.test(v.name))||L.find(v=>/google|katja|anna|petra/i.test(v.name))||L[0]||null}S.cancel();const u=new SpeechSynthesisUtterance(t.replace(/\bA (\d)/g,'A $1'));u.lang='de-DE';if(stimme)u.voice=stimme;u.rate=1.04;u.volume=cl(+(document.getElementById('lautst')?.value??.7)*1.25,0,1);u.onstart=()=>G.radio?.laut(.35);u.onend=u.onerror=()=>G.radio?.laut(1);S.speak(u)}catch{}}
const gross=s=>s[0].toUpperCase()+s.slice(1),rund=d=>d>950?`${(Math.round(d/100)/10).toString().replace('.',',')} Kilometern`:`${Math.round(d/(d>250?50:10))*(d>250?50:10)} Metern`,weit=d=>d>975?(d/1000).toFixed(1).replace('.',',')+' km':Math.max(10,Math.round(d/10)*10)+' m';
// ---------- Anzeige ----------
let el=null;const PF=(w,art)=>{if(art=='ziel')return'<path d="M32 6c-10 0-17 7-17 16.500 0 12 17 33 17 33s17-21 17-33C49 13 42 6 32 6z" fill="currentColor"/><circle cx="32" cy="23" r="6.500" fill="#0b2a30"/>';if(art=='wende')return'<path d="M42 56V26a11 11 0 0 0-22 0v14" fill="none" stroke="currentColor" stroke-width="8"/><path d="M8 36h24L20 52z" fill="currentColor"/>';const g=-w*57.3,x=32+Math.sin(-w)*15,y=30-Math.cos(w)*15;return`<path d="M32 58V32L${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="currentColor" stroke-width="8" stroke-linejoin="round"/><path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${g.toFixed(0)})" d="M-13 2L0-15 13 2z" fill="currentColor"/>`};
function zeige(){el=el||{w:document.getElementById('navi')};const w=el.w;if(!w)return;if(OS){zeigeO(w);return}w.querySelector('.nn').style.background='';const z=G.ziel||G.marke,a=!!(R&&faehrt()&&z&&!G.menu&&!G.me.tot);w.classList.toggle('an',a);if(!a)return;const M=R.M.filter(x=>x.s>R.s-3),x=R.wende?{art:'wende',w:Math.PI,t:'Bitte wenden',n:'',s:R.s}:M[0]||R.M[R.M.length-1],n=R.wende?null:M[1],d=Math.max(0,x.s-R.s),neu=G.t-neuT<2.5;
  const k=x.art+x.w.toFixed(1);if(el.k!=k){el.k=k;w.querySelector('svg').innerHTML=PF(x.w,x.art);w.classList.remove('neu');void w.offsetWidth;w.classList.add('neu')}const s=(q,t)=>{const e=w.querySelector(q);if(e.textContent!=t)e.textContent=t};s('.nd',R.wende?'':d<12?'Jetzt':weit(d));s('.nt',neu?'Neue Route':x.t);s('.nn',x.n);w.querySelector('.nn').hidden=!x.n;s('.nx',n&&n.s-x.s<260?'Danach '+(n.art=='ziel'?'am Ziel':n.t.replace(/ (auf|nehmen)$/,'').replace(/^[A-Z]/,c=>c.toLowerCase())):'');const r=naviRest(),v=Math.max(9,Math.min(24,r/60));s('.nr',`${weit(r)}  ·  ${Math.max(1,Math.round(r/v/60))} Min.`);w.style.setProperty('--f',cl(1-d/220,0,1).toFixed(3))}
// Anzeige für Bus, Bahn und Fußweg
const BILD={bahn:'<rect x="15" y="8" width="34" height="38" rx="8" fill="currentColor"/><rect x="20" y="15" width="24" height="13" rx="2" fill="#0b2a30"/><circle cx="24" cy="37" r="3" fill="#0b2a30"/><circle cx="40" cy="37" r="3" fill="#0b2a30"/><path d="M22 47l-7 10M42 47l7 10M18 53h28" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',bus:'<rect x="12" y="10" width="40" height="40" rx="7" fill="currentColor"/><rect x="17" y="17" width="30" height="16" rx="2" fill="#0b2a30"/><circle cx="21" cy="41" r="3" fill="#0b2a30"/><circle cx="43" cy="41" r="3" fill="#0b2a30"/><path d="M19 50v6M45 50v6" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>',aus:'<path d="M10 8h26v48H10z" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/><path d="M24 32h30M44 21l11 11-11 11" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'};
function zeigeO(w){const o=OS,m=G.me,a=!G.menu&&!m.tot;w.classList.toggle('an',a);if(!a)return;let k=o.art,b=BILD[k];if(k=='geh'){// Pfeil dorthin, wo es als Nächstes langgeht, vom Blick aus gesehen
    let q=o.w.P[Math.min(o.w.P.length-1,o.w.i+1)];for(let i=o.w.i+1;i<o.w.P.length;i++){q=o.w.P[i];if(hyp(q[0]-m.x,q[1]-m.z)>14)break}let r=Math.atan2(q[0]-m.x,q[1]-m.z)-G.cam.yaw;r=Math.round(Math.atan2(Math.sin(r),Math.cos(r))/.26)*.26;k='geh'+r.toFixed(2);b=`<g transform="rotate(${(-r*57.3).toFixed(0)} 32 32)"><path d="M32 6l19 44-19-10-19 10z" fill="currentColor"/></g>`}
  if(el.k!=k){const neu=!el.k?.startsWith('geh')||!k.startsWith('geh');el.k=k;w.querySelector('svg').innerHTML=b;if(neu){w.classList.remove('neu');void w.offsetWidth;w.classList.add('neu')}}
  const s=(q,t)=>{const e=w.querySelector(q);if(e.textContent!=t)e.textContent=t};s('.nd',o.nd);s('.nt',o.nt);s('.nn',o.nn);const n=w.querySelector('.nn');n.hidden=!o.nn;n.style.background=o.f;s('.nx',o.nx||'');s('.nr',`Ankunft in ${Math.max(1,Math.round(o.an/60))} Min.`);w.style.setProperty('--f',0)}
let aT=0;export function naviSchritt(dt){aT+=dt;if(aT<.09)return;const t=aT;aT=0;{const m=G.me,z=G.ziel||G.marke;OS=art=='oeffi'&&!m.car&&z&&!(hyp(z.x-m.x,z.z-m.z)<14&&!m.fahrt)?begleite(z):null;if(art=='oeffi'&&(!z||m.car))planWeg();if(OS){R=null;zeige();return}}schritt(t);zeige();if(!R||!faehrt())return;const v=Math.max(0,vorwaerts(G.me.car));if(R.wende){if(!R.wS){R.wS=1;sage('Bitte wenden.')}return}
  const i=R.M.findIndex(x=>x.s>R.s-2),x=R.M[i];if(!x)return;const d=x.s-R.s,jetzt=22+v*2.1,frueh=v>24?620:v>13?330:170,o=R.M[i-1],eng=o&&x.s-o.s<jetzt*1.6;
  if(!x.n2&&d<jetzt){x.n2=x.n1=1;const y=R.M[i+1];sage(x.art=='ziel'?`Gleich ${x.sag}.`:`Jetzt ${x.sag}.`+(y&&y.s-x.s<90&&y.art!='ziel'?` Danach ${y.sag}.`:''))}else if(!x.n1&&!eng&&d<frueh&&d>jetzt*1.5){x.n1=1;sage(x.art=='ziel'?`In ${rund(d)} ${x.sag}.`:`In ${rund(d)} ${x.sag}.`)}else if(!R.los&&d>=frueh){R.los=1;if(d>500&&x.art!='ziel')sage(`Der Straße ${rund(d).replace(/n$/,'')} folgen.`)}}
// ---------- Pfeile in der Welt ----------
let me=null;const X=new Float32Array(16),Y=new Float32Array(16),Z=new Float32Array(16);
function bau(E){const mk=f=>{const b=new MB();f(b);return E.mesh(b,{noShadow:1})},flach=(b,L,c,y)=>b.poly(L.map(p=>[p[0],y,p[1]]),c,M.LEUCHT);
  // Winkel auf der Fahrbahn, Spitze nach +Z
  const winkel=(b,s,c,y)=>{for(const q of[1,-1]){const P=[[0,.9*s],[q*1.0*s,-.25*s],[q*1.0*s,-.85*s],[0,.3*s]];flach(b,q>0?P:[...P].reverse(),c,y)}};
  const tafel=(b,w,f,dz,g)=>{const C=Math.cos(w),S=Math.sin(w),p=(x,y)=>[x*C-y*S,x*S+y*C,dz],q=.0+g;b.poly([p(-.17-q,-.8-q),p(.17+q,-.8-q),p(.17+q,.18),p(-.17-q,.18)],f,M.LEUCHT);b.poly([p(-.55-q*2,.1-q),p(.55+q*2,.1-q),p(0,.88+q*1.7)],f,M.LEUCHT)};
  me={w:mk(b=>{winkel(b,1.3,'#ffffff',0);winkel(b,1.12,'#ff2fae',.045)}),t:mk(b=>{tafel(b,0,'#ffffff',0,.07);tafel(b,0,'#ff3fb4',.02,0)}),k:mk(b=>{b.cyl(0,-.95,0,.2,.2,.02,'#ff3fb4',M.LEUCHT,20)})}}
const beiS=(L,s,i)=>{while(i<L.length-1&&L[i].s<s)i++;while(i>1&&L[i-1].s>s)i--;const a=L[i-1]||L[0],b=L[i],u=cl((s-a.s)/((b.s-a.s)||1),0,1),h=p=>p.y??(p.y=hoehe(p.x,p.z,(p.h??.2)+1));const l=hyp(b.x-a.x,b.z-a.z)||1;return{x:lerp(a.x,b.x,u),z:lerp(a.z,b.z,u),y:lerp(h(a),h(b),u),dx:(b.x-a.x)/l,dz:(b.z-a.z)/l,st:(h(b)-h(a))/l,i}};
// Zu Fuß: kleine Winkel auf dem Weg und ein Pfeil über dem Halt
function zeichneO(E){if(!me)bau(E);const o=OS,m=G.me;if(o.w){const L=o.w.P;let i=Math.max(1,o.w.i+1),x=m.x,z=m.z,s=0,n=0,nx=2.5;while(i<L.length&&n<16){const q=L[i],d=hyp(q[0]-x,q[1]-z);if(d<.01||s+d<nx){s+=d;x=q[0];z=q[1];i++;continue}const u=(nx-s)/d,X0=x+(q[0]-x)*u,Z0=z+(q[1]-z)*u;M4.trs(X,X0,hoehe(X0,Z0,m.y+1.2)+.06,Z0,Math.atan2(q[0]-x,q[1]-z),0,0,.42*(1+.13*Math.sin(G.t*6-n*.7)));E.add(me.w,X);nx+=3;n++}}
  if(o.p&&!m.fahrt&&hyp(o.p.x-m.x,o.p.z-m.z)<140){const y=hoehe(o.p.x,o.p.z,3);M4.trs(X,o.p.x,y+3.4+.2*Math.sin(G.t*3),o.p.z,G.t*1.5,0,Math.PI,1);E.add(me.t,X)}}
export function naviZeichne(E){if(OS&&!G.me.tot){zeichneO(E);return}if(!R||!faehrt()||G.me.tot)return;if(!me)bau(E);const L=R.L;if(L.length<2)return;const s0=R.s+7,s1=Math.min(R.l,R.s+165);
  // An der Ecke stehen die Winkel dichter und sind größer
  const x=R.wende?null:R.M.find(q=>q.s>R.s-4&&q.art!='ziel');let i=Math.max(1,R.i),s=Math.ceil(s0/4.5)*4.5,n=0;for(;s<s1;s+=4.5){const k=Math.round(s/4.5),ecke=x&&Math.abs(s-x.s)<24;if(!ecke&&k&1)continue;const p=beiS(L,s,i);i=p.i;const w=(ecke?1.15:.95)*(1+.13*Math.sin(G.t*6-k*.55))*cl((s1-s)/40,.25,1)*cl((s-R.s-3)/9,.2,1);M4.trs(X,p.x,p.y+.075,p.z,Math.atan2(p.dx,p.dz)+(R.wende?Math.PI:0),-Math.atan(p.st),0,w);E.add(me.w,X);if(++n>46)break}
  // Großer Pfeil über der Abbiegung
  if(x&&x.s-R.s<190&&x.s-R.s>5){const p=beiS(L,Math.max(0,x.s-9),i),d=x.s-R.s,gr=1.9*cl((190-d)/40,.05,1)*cl((d-5)/9,0,1)*(1+.05*Math.sin(G.t*4));M4.trs(X,p.x,p.y+6.3+.18*Math.sin(G.t*2.4),p.z,Math.atan2(-p.dx,-p.dz),0,x.w,gr);E.add(me.t,X)}
  const z=G.ziel||G.marke;if(z&&R.l-R.s<120){const y=hoehe(z.x,z.z,3);M4.trs(X,z.x,y+3.2+.25*Math.sin(G.t*3),z.z,G.t*1.5,0,Math.PI,1.3);E.add(me.t,X)}}
