// Mehr zu tun in Fernwest, Südland und Nordland: Scheunenfunde, Driftzonen, Tempofallen, Aussichtspunkte
// Alle Plätze werden beim Laden aus dem Straßennetz gesucht (Zielpunkt -> nächste passende freie Stelle), nichts liegt fest auf Meter
import {MB,M4,MAT as M} from './engine.js';
import {decal,SCHILDER,CARS} from './models.js';
import {W,kolS,nah} from './world.js';
import {KA,vorort,aufStrasse,gleisD,kueste,seeTiefe,SEEN,bergH,strasse,ortBei} from './land.js';
import {SCHRITTE,hofNah} from './neuland.js';
import {RAND,sperr} from './neuboden.js';
import {inNeu} from './neugeo.js';
import {LEBEN,ANGEBOTE,IMMER} from './neuleben.js';
import {G,cl,hyp} from './state.js';
import {drawCar} from './draw.js';
import {bringe} from './tuning.js';
const H=.15,sag=(a,b,s=4)=>G.hud?.meldung(a,b,s),eur=n=>n.toLocaleString('de-DE')+' $',zu=o=>hyp(o.x-G.me.x,o.z-G.me.z),st=()=>G.me.stat.erlebnis||(G.me.stat.erlebnis={}),liste=k=>st()[k]||(st()[k]=[]),funde=()=>G.me.stat.scheunen||(G.me.stat.scheunen=[]);
SCHILDER.push(['erDrift','DRIFTZONE','#5a2a8a','#ffe27a',300,60],['erTempo','TEMPOFALLE','#1f4a8a','#ffffff',320,60],['erBlick','AUSSICHTSPUNKT','#2f5a3a','#fff1d6',400,60]);
// ---------- Plätze suchen ----------
const LAND=KA.filter(k=>k.typ=='land'&&!k.bruecke&&!k.see&&!k.privat&&k.p.length>8);
const nass=(x,z)=>SEEN.some(s=>hyp(x-s.x,z-s.z)<s.r*1.3+8)&&seeTiefe(x,z)>-1;
// Straßenpunkte rund um ein Ziel, die nächsten zuerst
const punkte=(X,Z,r,je)=>{const L=[];for(const k of LAND)for(let i=4;i<k.p.length-4;i+=je){const p=k.p[i],d=hyp(p[0]-X,p[1]-Z);if(d<r&&inNeu(p[0],p[1]))L.push([d,k,i])}return L.sort((a,b)=>a[0]-b[0])};
const welt=(o,a,b)=>[o.x+a*Math.cos(o.w)+b*Math.sin(o.w),o.z-a*Math.sin(o.w)+b*Math.cos(o.w)];
// Ist das Rechteck (vorn +Z, Mitte o) frei und eben?
function frei(o,b,t,ab,orte=16,eben=.3){let lo=1e9,hi=-1e9;for(let u=-b/2;u<=b/2+.1;u+=b/4)for(let v=-t/2;v<=t/2+.1;v+=t/4){const[x,z]=welt(o,u,v);if(!inNeu(x,z)||aufStrasse(x,z,ab)||kueste(x,z)>-22||vorort(x,z,orte)||gleisD(x,z)<12||nass(x,z)||sperr(x,z,5)||hofNah(x,z,32))return false;const h=bergH(x,z);lo=Math.min(lo,h);hi=Math.max(hi,h);if(hi-lo>eben)return false}
  if(SCHRITTE.some(s=>!s.rand&&hyp(s.x-o.x,s.z-o.z)<45))return false;o.y=lo;return true}
const reserviere=(o,b,t)=>{const[x,z]=welt(o,0,t/2);RAND.push({x,z,w:o.w,b,t,cx:o.x,cz:o.z,R:hyp(b,t)/2,y:0,typ:'erlebnis'})};
const quer=(k,i)=>{const a=k.p[i-2],b=k.p[i+2],l=hyp(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]};
const bei=o=>ortBei(o.x,o.z).v.n;
// ---------- Scheunen ----------
// [x, z, Auto, Farbe, besonderer Name]
const ZIEL_S=[[-7200,-1900,'muscle','#b0452e'],[-8800,1000,'cabrio','#2f8f8a','Riviera „Strandperle“'],[-10300,-900,'buggy','#e8a83a'],[-11200,700,'gelaende','#5a7a4a'],[-1900,3500,'oldtimer','#d8b04a','Käthe „Goldstück“'],[-4000,4700,'quad','#c8503a'],[-1900,5800,'sport','#3a5a8a'],[-1500,-4900,'pickup','#7a2f2a','Ochse „Oma Erna“'],[-5000,-4400,'motorrad','#2a2d35'],[-2400,-6700,'gelaende','#c8d0d4']];
export const SCHEUNEN=[];
ZIEL_S.forEach(([X,Z,auto,farbe,name],id)=>{if(!CARS[auto])auto='kleinwagen';
  for(const[,k,i]of punkte(X,Z,1900,6)){const[nx,nz]=quer(k,i),p=k.p[i];if((k.h?.[i]??.2)>1.2)continue;for(const d of[56,70,44])for(const s of[1,-1]){const o={x:p[0]+nx*s*d,z:p[1]+nz*s*d,w:Math.atan2(-nx*s,-nz*s)};if(!frei(o,15,22,8,30))continue;
    // Zufahrt: eben genug, trocken, nichts im Weg
    let ok=true,h=o.y;for(let e=8;ok&&e<d-5;e+=3){const[x,z]=welt(o,0,e),g=bergH(x,z);if(Math.abs(g-h)>.9||nass(x,z)||gleisD(x,z)<6||sperr(x,z,1)||e<d-9&&aufStrasse(x,z,0))ok=false;h=g}
    if(!ok)continue;Object.assign(o,{id,auto,farbe,besonders:name,n:name||CARS[auto].n,d,auf:0});reserviere(o,15,22);const[wx,wz]=welt(o,0,d/2+4);RAND.push({x:p[0]-nx*0,z:p[1],w:o.w,b:5,t:d-8,cx:wx,cz:wz,R:d/2,y:0,typ:'erlebnis'});SCHEUNEN.push(o);return}}});
const offen=o=>funde().includes(o.id);
for(const o of SCHEUNEN)SCHRITTE.push({x:o.x,z:o.z,erl:1,f(E){const b=new MB(),y=o.y+H,holz=['#8a5a3a','#7a4a34','#94694a','#6f5a48'][o.id&3],dach=o.z<-3400?'#dfe6ea':'#6a4438';
  b.at(o.x,y,o.z,o.w,()=>{b.box(0,.01,0,8.6,.1,9.6,'#8a8070');
    for(const s of[1,-1]){b.box(s*4.2,1.8,0,.2,3.6,9.2,holz,0,{ch:.02});for(let i=-4;i<=4;i++)b.box(s*4.32,1.8,i*1.1,.06,3.5,.1,'#4a3426');b.box(s*3.45,1.8,4.55,1.7,3.6,.2,holz);
      b.poly(s>0?[[4.9,3.4,5.1],[4.9,3.4,-5.1],[0,5.7,-5.1],[0,5.7,5.1]]:[[-4.9,3.4,-5.1],[-4.9,3.4,5.1],[0,5.7,5.1],[0,5.7,-5.1]],dach);b.poly(s>0?[[0,5.6,5.1],[0,5.6,-5.1],[4.9,3.3,-5.1],[4.9,3.3,5.1]]:[[0,5.6,-5.1],[0,5.6,5.1],[-4.9,3.3,5.1],[-4.9,3.3,-5.1]],'#5a4434')}
    b.box(0,1.8,-4.55,8.4,3.6,.2,holz).box(0,3.3,4.55,5.4,.6,.2,holz);
    for(const z of[4.6,-4.6]){const v=[[-4.3,3.6,z],[4.3,3.6,z],[0,5.55,z]];b.poly(v,holz).poly([...v].reverse(),holz)}b.box(0,4.4,4.66,1.1,.9,.08,'#2a2019').box(0,4.4,4.7,1.3,.1,.1,'#e8dcc0');
    // Kram: Heuballen, Fässer, Reifen
    b.box(-3.2,.5,-3.6,1.5,.9,.9,'#d9bd62').box(-3.2,1.35,-3.7,1.2,.8,.8,'#cfae50').cyl(3.3,.5,-3.7,.36,.36,.95,'#3a5a6a',M.METALL,10).cyl(5.4,.36,2,.4,.4,.7,'#6a4a30',0,10);for(let i=0;i<3;i++)b.cyl(-5.3,.2+i*.24,2.6,.42,.42,.22,'#22242a',0,12)});
  // Feldweg zur Straße
  for(let e=6;e<o.d-5;e+=4){const Q=[[-1.7,e],[1.7,e],[1.7,Math.min(e+4,o.d-5)],[-1.7,Math.min(e+4,o.d-5)]].map(([a,c])=>{const[x,z]=welt(o,a,c);return[x,bergH(x,z)+H+.05,z]}).reverse();b.poly(Q,o.z<-3400?'#a89a88':'#a08560',M.GRAS)}
  E.mesh(b,{stat:1});
  const wand=(a,c,hx,hz,hh=3.6)=>{const[x,z]=welt(o,a,c);return kolS(x,z,hx,hz,o.w,o.y-.5,y+hh)};wand(4.2,0,.15,4.7);wand(-4.2,0,.15,4.7);wand(0,-4.55,4.3,.15);wand(3.45,4.55,.9,.15);wand(-3.45,4.55,.9,.15);wand(5.4,2,.4,.4,.7);wand(-5.3,2.6,.4,.4,.7);
  o.tor=offen(o)?null:wand(0,4.55,2.6,.15)}});
const N={},netz=(E,n,f)=>{if(!N[n]){const b=new MB();f(b);N[n]=E.mesh(b)}return N[n]},X=M4.id();
for(const o of SCHEUNEN)LEBEN.push({x:o.x,z:o.z,r:210,schritt(dt){const z=offen(o)||o.geht;o.auf=o.neu?1:cl(o.auf+(z?dt/1.4:-dt),0,1);
    if(o.geht&&o.auf>=1){o.geht=0;hole(o,1)}},
  zeichne(E){const a=(1-(1-o.auf)**2)*1.9,y=o.y+H,c=['#8a5a3a','#7a4a34','#94694a','#6f5a48'][o.id&3];for(const s of[1,-1]){const m=netz(E,'tor'+s+(o.id&3),b=>{b.box(-s*1.3,1.5,0,2.56,2.95,.12,c);for(const h of[.35,2.65])b.box(-s*1.3,h,.09,2.5,.18,.08,'#e8dcc0');b.box(-s*1.3,1.5,.09,.18,3.1,.08,'#e8dcc0',0,{rz:s*.8})}),[x,z]=welt(o,s*2.6,4.62);M4.trs(X,x,y+.04,z,o.w+s*a);E.add(m,X)}
    if(!offen(o)){const d=hyp(o.x-G.cam.x,o.z-G.cam.z);if(d<70)drawCar({kind:o.auto,x:o.x,y:y+.02,z:o.z,h:o.w,color:'#9a8f7c'},d)}
    if(o.auf>.02&&o.auf<1){for(let i=0;i<5;i++){const[x,z]=welt(o,Math.sin(i*2.1+G.t)*2.4,3.5+i*.5+o.auf*2);E.part(x,y+.5+i*.3,z,1.2+o.auf*1.6,.75,.66,.5,.22*(1-o.auf),0)}E.light(o.x,y+2.6,o.z,12,1.8*o.auf,1.4*o.auf,.8*o.auf)}}});
function hole(o,neu){const F=funde();if(neu&&!F.includes(o.id)){F.push(o.id);const A=G.me.stat.autos||(G.me.stat.autos=[]);if(!A.includes(o.auto))A.push(o.auto);G.ton?.jubel();
    if(F.length>=SCHEUNEN.length){G.geld(10000);sag('Alle Scheunen gefunden!',`${o.n} gehört dir. Dazu 10.000 $ Bonus.`,6)}else sag(o.n+' gehört dir!',o.besonders?'Ein Einzelstück, das es nirgends zu kaufen gibt.':`Scheunenfund ${F.length} von ${SCHEUNEN.length}. Du kannst ihn hier immer wieder abholen.`,5.5)}
  else sag(o.n,'steht für dich bereit.',2.5);
  const t=(G.me.stat.tuning??={})[o.auto]??={};t.co??=o.farbe;return bringe(o.auto,o.x,o.z,o.w)}
// ---------- Zonen auf der Straße ----------
const belegt=[];
function zone(X,Z,lang,wert){let b=null,bw=-1e9;for(const k of LAND){if(k.l<lang+120)continue;const n=k.p.length,je=k.l/(n-1),w=Math.round(lang/je);for(let i=6;i+w<n-6;i+=Math.max(1,Math.round(24/je))){const p=k.p[i+(w>>1)],d=hyp(p[0]-X,p[1]-Z);if(d>1700||!inNeu(p[0],p[1])||belegt.some(q=>hyp(q[0]-p[0],q[1]-p[1])<500))continue;
      let kr=0,ok=true,a0=null;const q=Math.max(1,Math.round(12/je));for(let j=i;ok&&j+q<=i+w;j+=q){const a=k.p[j],c=k.p[j+q],h=Math.atan2(c[0]-a[0],c[1]-a[1]);if(a0!=null)kr+=Math.abs(Math.atan2(Math.sin(h-a0),Math.cos(h-a0)));a0=h;if(vorort(a[0],a[1],20))ok=false}
      if(!ok)continue;const v=wert*kr-d/900;if(v>bw){bw=v;b={k,i0:i,i1:i+w,x:p[0],z:p[1],kr}}}}
  if(b)belegt.push([b.x,b.z]);return b}
export const DRIFT=[],TEMPO=[];const LOHN=[300,700,1500],STUFE_D=[120,300,600],STUFE_T=[80,115,150],STERNE=['Noch kein Stern','1 Stern','2 Sterne','3 Sterne'];
[[-7600,-600],[-10200,1500],[-11200,-1300],[-3600,3100],[-1800,5000],[-4900,5000],[-4500,-4900],[-1600,-6000],[-3500,-6600]].forEach(([x,z],id)=>{const q=zone(x,z,320,2.2);if(q)DRIFT.push(Object.assign(q,{id,n:'Driftzone '+bei(q),drift:1,S:STUFE_D}))});
[[-8700,300],[-10300,300],[-9000,1900],[-1800,4000],[-3300,5600],[-4500,3000],[-3200,-4600],[-1300,-4400],[-4600,-6500]].forEach(([x,z],id)=>{const q=zone(x,z,240,-4);if(q)TEMPO.push(Object.assign(q,{id,n:'Tempofalle '+bei(q),S:STUFE_T}))});
const best=z=>(st()[z.drift?'drift':'tempo']||{})[z.id]||0,stufe=(z,w)=>z.S.filter(s=>w>=s).length,wert=(z,w)=>z.drift?`${Math.round(w)} Punkte`:`${Math.round(w)} km/h`;
for(const z of[...DRIFT,...TEMPO])for(const i of[z.i0,z.i1]){const p=z.k.p[i],[nx,nz]=quer(z.k,i),w=Math.atan2(nz,-nx),hh=z.k.h?.[i]??.2;let T=null;for(const d of[7.6,9])for(const s of[1,-1]){const x=p[0]+nx*s*d,y=p[1]+nz*s*d;if(!T&&!aufStrasse(x,y,.6)&&!sperr(x,y,0)&&gleisD(x,y)>5)T=[x,y]}
  SCHRITTE.push({x:p[0],z:p[1],erl:1,f(E){const b=new MB(),c=z.drift?'#b07aff':'#5aa8ff';b.at(p[0],hh+.04,p[1],w,()=>{for(let a=-4;a<4;a++)b.poly([[a,0,a&1?-1:0],[a,0,a&1?0:1],[a+1,0,a&1?0:1],[a+1,0,a&1?-1:0]],a&1?c:'#f4f0e4',M.ASPHALT)});
    if(T){const g=bergH(T[0],T[1])+H;b.at(T[0],g,T[1],w,()=>{for(const s of[1,-1])b.cyl(s*1.1,1.4,0,.05,.05,2.8,'#8d9398',M.METALL,8);b.box(0,2.5,0,2.9,.7,.06,z.drift?'#5a2a8a':'#1f4a8a');decal(b,z.drift?'erDrift':'erTempo',0,2.5,.09,2.7,{licht:1});decal(b,z.drift?'erDrift':'erTempo',0,2.5,-.09,2.7,{ry:Math.PI,licht:1})});kolS(T[0],T[1],1.2,.1,w,g-.4,g+2.8)}
    E.mesh(b,{stat:1})}})}
// Anzeige während der Fahrt
let el=null;const zeige=(a,b)=>{if(!el){el=document.createElement('div');el.style.cssText='position:absolute;left:50%;top:84px;transform:translate(-50%,-14px);opacity:0;transition:opacity .25s,transform .25s;background:#0b2a30d9;border-radius:12px;padding:8px 18px;text-align:center;pointer-events:none;color:#fff1d6;z-index:4';el.innerHTML='<b style="display:block;font:400 22px/1.2 Bungee,Impact,sans-serif;color:#ffc847"></b><small></small>';(document.getElementById('job')?.parentNode||document.body).append(el)}
  if(a!=null){el.firstChild.textContent=a;el.lastChild.textContent=b}el.style.opacity=a==null?0:1;el.style.transform=`translate(-50%,${a==null?-14:0}px)`};
const L={z:null,p:0,t:0,s:0,i:0};export const lauf=L;
function ende(z,w){const o=st()[z.drift?'drift':'tempo']||(st()[z.drift?'drift':'tempo']={}),a=o[z.id]||0,s0=stufe(z,a),s1=stufe(z,w);if(w>a)o[z.id]=Math.round(w);let g=0;for(let i=s0;i<s1;i++)g+=LOHN[i];
  if(g){G.geld(g);G.ton?.jubel();sag(`${STERNE[s1]}: ${wert(z,w)}`,`${z.n}  +${eur(g)}`,4)}else if(w>=(z.drift?30:30))sag(wert(z,w),w>a?'Neuer Bestwert!':s1>2?'Wieder drei Sterne!':`Nächster Stern ab ${wert(z,z.S[Math.min(2,s1)])}`,3)}
const imZone=(z,x,y)=>{const s=strasse(x,y);return s&&s.d<10&&s.k==z.k.id&&s.i>=z.i0&&s.i<=z.i1?s:null};
function zonen(dt){const c=G.me.car;if(L.z){const z=L.z,s=c&&!G.me.tot&&imZone(z,c.x,c.z);if(s){L.t+=dt;L.i=s.i;const v=hyp(c.vx,c.vz);
      if(z.drift){const f=c.vx*Math.sin(c.h)+c.vz*Math.cos(c.h),q=Math.abs(c.vx*Math.cos(c.h)-c.vz*Math.sin(c.h)),w=Math.atan2(q,Math.abs(f));if(v>6&&w>.12)L.p+=Math.min(w,1.2)*57.3/10*v*dt;zeige(`${Math.round(L.p)} Punkte`,`Rutschen bringt Punkte. ${STERNE[stufe(z,L.p)]}`)}
      else{L.weg=Math.abs(z.k.S[s.i]-z.k.S[L.s]);zeige(`${Math.round(L.weg/Math.max(.2,L.t)*3.6)} km/h`,'Durchschnitt bis zum zweiten Schild')}return}
    zeige(null);L.z=null;if(c&&!G.me.tot){if(z.drift)ende(z,L.p);else if(Math.abs(L.i-L.s)>(z.i1-z.i0)*.85)ende(z,L.weg/L.t*3.6)}return}
  if(!c||CARS[c.kind]?.flug||CARS[c.kind]?.boot)return;for(const z of[...DRIFT,...TEMPO])if(hyp(z.x-c.x,z.z-c.z)<230){const s=imZone(z,c.x,c.z);if(s){Object.assign(L,{z,p:0,t:0,s:s.i,i:s.i,weg:0});G.ton?.start?.();return}}}
// ---------- Aussichtspunkte ----------
export const BLICKE=[];const NAMEN=[['Meerblick','Brandungsblick','Möwenblick'],['Adlerblick','Wolkenblick','Panoramablick'],['Weitblick','Himmelsblick','Sonnenblick']];
[[-7000,900],[-11700,400],[-9300,2300],[-1000,4300],[-5600,4400],[-2900,6000],[-1200,-3900],[-5700,-5600],[-2900,-7300]].forEach(([X,Z],id)=>{let b=null,bw=-1e9;for(const[d,k,i]of punkte(X,Z,1500,10)){const[nx,nz]=quer(k,i),p=k.p[i];if((k.h?.[i]??.2)>bergH(p[0],p[1])+1.5)continue;for(const s of[1,-1]){const o={x:p[0]+nx*s*15,z:p[1]+nz*s*15,w:Math.atan2(-nx*s,-nz*s)},c=-kueste(o.x,o.z),h=bergH(o.x,o.z),v=(c<160?3+(160-c)/40:0)+Math.min(4,h*.12)-d/500;if(v<=bw||BLICKE.some(q=>hyp(q.x-o.x,q.z-o.z)<600)||!frei(o,9,9,1.5,14,.14))continue;bw=v;b=Object.assign(o,{c,h})}}
  if(!b)return;const{x,z}=b;let a=b.w+Math.PI,tief=1e9;for(let i=0;i<16;i++){const w=i*Math.PI/8,q=[30,70,130,200].reduce((n,d)=>n+bergH(x+Math.sin(w)*d,z+Math.cos(w)*d),0);if(q<tief-.5){tief=q;a=w}}if(b.c<160)a=Math.atan2(kueste(x+20,z)-kueste(x-20,z),kueste(x,z+20)-kueste(x,z-20));const art=b.c<160?0:b.h>6?1:2;BLICKE.push(Object.assign(b,{id,a,n:`${NAMEN[art][id%3]} bei ${bei(b)}`}));reserviere(b,10,10)});
for(const o of BLICKE)SCHRITTE.push({x:o.x,z:o.z,erl:1,f(E){const b=new MB(),y=o.y+H;b.at(o.x,y,o.z,o.a,()=>{b.cyl(0,.06,0,4,4.2,.16,'#b9a888',0,28).cyl(0,.15,0,3.6,3.6,.02,'#cdbd9c',0,28);
    for(let i=-3;i<=3;i++){const a=i*.36;b.box(Math.sin(a)*3.7,.65,Math.cos(a)*3.7,.12,1.1,.12,'#6a4a30');if(i<3){const c=a+.18;b.box(Math.sin(c)*3.66,1.1,Math.cos(c)*3.66,1.36,.1,.1,'#8a6440',0,{ry:c})}}
    b.cyl(0,.7,2.4,.07,.12,1.2,'#5a646a',M.METALL,10).box(0,1.45,2.4,.3,.28,.7,'#2f6a8a',M.METALL).cyl(0,1.47,2.85,.13,.16,.3,'#23282c',M.METALL,12,'z').cyl(0,1.47,2,.07,.07,.2,'#23282c',M.METALL,10,'z');
    b.box(-2.3,.55,-.6,.5,.1,1.9,'#8a6440').box(-2.3,.3,-1.3,.4,.5,.1,'#5a646a').box(-2.3,.3,.1,.4,.5,.1,'#5a646a');
    for(const s of[1,-1])b.cyl(2.6+s*.95,1.1,-2.2,.05,.05,2.2,'#6a4a30',0,8);b.box(2.6,1.95,-2.2,2.4,.5,.07,'#2f5a3a');decal(b,'erBlick',2.6,1.95,-2.1,2.3,{licht:1});decal(b,'erBlick',2.6,1.95,-2.3,2.3,{ry:Math.PI,licht:1})});E.mesh(b,{stat:1});
  const q={...o,w:o.a},[x,z]=welt(q,0,2.4);kolS(x,z,.2,.3,o.a,y-.3,y+1.6);const[u,v]=welt(q,0,3.7);kolS(u,v,1.8,.1,o.a,y-.3,y+1.2)}});
const LOHN_B=300;function schaue(o){const s=liste('blick');Object.assign(G.cam,{yaw:o.a,pitch:-.02});G.me.h=o.a;if(s.includes(o.id)){sag(o.n,'Immer wieder schön hier.',3);return}s.push(o.id);G.ton?.jubel();G.geld(LOHN_B);if(s.length>=BLICKE.length){G.geld(3000);sag(o.n,'Alle Aussichtspunkte besucht! 3.000 $ Bonus.',5)}else sag(o.n,`+${LOHN_B} $. Aussichtspunkt ${s.length} von ${BLICKE.length}`,4)}
// ---------- Angebote, Karte, Schritt ----------
export function erlebnisAngebot(){const m=G.me;if(m.car||m.tot||m.fahrt)return null;for(const o of SCHEUNEN){const d=zu(o);if(d>9)continue;const[x,z]=welt(o,0,5.6);if(!offen(o)){if(!o.geht&&hyp(m.x-x,m.z-z)<3)return{t:'Scheune öffnen',kinder:true,f(){o.geht=1;if(o.tor){o.tor.y1=o.tor.y0=-99}G.ton?.tor?.()}}}
      else if(!o.geht&&hyp(m.x-x,m.z-z)<2.6){let da=0;for(const c of G.cars.values())if(hyp(c.x-o.x,c.z-o.z)<5.5)da=1;if(!da)return{t:o.n+' abholen',kinder:true,f:()=>hole(o)}}}
  for(const o of BLICKE)if(zu(o)<3.6)return{t:'Aussicht genießen',kinder:true,f:()=>schaue(o)};return null}
ANGEBOTE.push(erlebnisAngebot);
const K=G.kartenOrte??(G.kartenOrte=[]);
for(const z of[...DRIFT,...TEMPO])K.push({x:z.x,z:z.z,n:z.n,art:z.drift?'drift':'tempofalle',get d(){const b=best(z),s=stufe(z,b);return b?`${STERNE[s]}, Bestwert ${wert(z,b)}`:`Erster Stern ab ${wert(z,z.S[0])}`}});
for(const o of BLICKE)K.push({x:o.x,z:o.z,n:o.n,art:'aussicht',get d(){return liste('blick').includes(o.id)?'Schon besucht':'Fernrohr mit schöner Aussicht'}});
// Scheunen kommen erst auf die Karte, wenn man in der Nähe war
const KS=SCHEUNEN.map(o=>({x:o.x,z:o.z,n:'Alte Scheune',art:'scheune',get d(){return offen(o)?`Hier steht dein Fund: ${o.n}`:'Was wohl darin steht?'}}));
let tT=0;IMMER.push(dt=>{zonen(dt);tT-=dt;if(tT>0)return;tT=.5;const s=liste('gesehen');SCHEUNEN.forEach((o,i)=>{if(!s.includes(o.id)&&zu(o)<400){s.push(o.id);sag('Alte Scheune entdeckt','Sie ist jetzt auf der Karte eingetragen.',3.5)}const q=G.kartenOrte.indexOf(KS[i]),da=s.includes(o.id);if(da&&q<0)G.kartenOrte.push(KS[i]);else if(!da&&q>=0)G.kartenOrte.splice(q,1)})});
