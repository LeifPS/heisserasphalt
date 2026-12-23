// Navi für Bus, Bahn und zu Fuß: früheste Ankunft nach dem echten Fahrplan, danach Schritt für Schritt begleiten.
// Haltestellen sind Knoten; Fahrten und Fußwege bis 900 m sind Kanten. Kosten = Zeit plus kleiner Aufschlag je Einstieg.
import {G,cl,hyp,lerp} from './state.js';
import {W,aussen,hoehe} from './world.js';
import {LINIEN_B,gleisP} from './land.js';
import {spur,uhr} from './fahrplan.js';
import {LINIEN,linieVon} from './bus.js';
import {plane,sage} from './navi.js';
import {HALTE} from './bahn.js';
const GEH=4.6,UM=1.25,FERN=900,EIN=35,LAST=1.7; // Tempo m/s, Umwegfaktor, längster Fußweg zwischen Halten, Aufschlag je Einstieg in s, Laufen zählt so viel mehr als Fahren
let KN=null;const mod=(a,b)=>((a%b)+b)%b;
// ---------- Netz ----------
const ziel=(l,k)=>{if(l.ring)return'Ringlinie';const n=l.H.length-1;for(let j=1;j<=l.p.length;j++){const b=l.p[(k+j)%l.p.length].bus;if(b===0||b===n)return l.S[b].n}return''};
function netz(){if(KN)return KN;KN=[];const S=new Map();
  for(const l of LINIEN_B)l.st.forEach((s,i)=>{const p=gleisP(l,s.s);let k=S.get(s.t);if(!k){k={id:KN.length,x:p.x,z:p.z,n:s.t,bahn:1,F:[]};S.set(s.t,k);KN.push(k)}for(const d of[1,-1])if(d>0?i<l.st.length-1:i>0){const o=spur(l,s.s,d)>0?1:-1;k.F.push({art:'bahn',l,i,d,x:p.x-p.dz*o*6.4,z:p.z+p.dx*o*6.4})}});
  for(const h of W.halte){const k={id:KN.length,x:h.sx,z:h.sz,n:h.n,F:[]};h.kn=k;KN.push(k)}
  for(const l of LINIEN)for(const k of l.halt)l.p[k].hs.kn.F.push({art:'bus',l,k,x:l.p[k].hs.sx,z:l.p[k].hs.sz});
  for(const a of KN){a.W=[];for(const b of KN){const d=hyp(a.x-b.x,a.z-b.z);if(a!=b&&d<FERN&&trocken(a,b))a.W.push([b,d*UM])}}return KN}
// Kein Fußweg quer übers Meer
function trocken(a,b){const d=hyp(a.x-b.x,a.z-b.z),n=Math.ceil(d/30);let w=0;for(let i=1;i<n;i++)if(aussen(lerp(a.x,b.x,i/n),lerp(a.z,b.z,i/n))>46&&++w>1)return false;return true}
// Alle Ziele einer Fahrt ab Zeit t: [Knoten, Abfahrt, Ankunft, Halt, Zahl der Halte]
function fahrten(f,t){const R=[];
  if(f.art=='bahn'){const{l,i,d}=f,E=l.EV,a=E.findIndex(e=>e.i===i&&e.dir==d);let ab=1e9;for(let n=0;n<l.nz;n++){const w=mod(E[a].t1-uhr(l,n,t),l.T);if(w>4)ab=Math.min(ab,w);else ab=Math.min(ab,w+l.T)}
    for(let j=a+1,n=0;j<E.length;j++){const e=E[j];if(e.i==null)continue;R.push([KN.find(k=>k.bahn&&k.n==l.st[e.i].t),t+ab,t+ab+e.t0-E[a].t1,e.i,++n]);if(e.i==0||e.i==l.st.length-1)break}
    if(d<0&&!R.some(r=>r[3]==0)){const v=l.st[0],e=E[E.length-1];R.push([KN.find(k=>k.bahn&&k.n==v.t),t+ab,t+ab+e.t1-E[a].t1,0,R.length+1])}}
  else{const{l,k}=f,H=l.halt,a=H.indexOf(k),los=l.t[k]+13;let ab=1e9;for(let n=0;n<l.n;n++){const w=mod(los-(t+n*l.T/l.n),l.T);ab=Math.min(ab,w>3?w:w+l.T)}
    for(let j=1;j<H.length;j++){const m=H[(a+j)%H.length];R.push([l.p[m].hs.kn,t+ab,t+ab+mod(l.t[m]-los,l.T),m,j])}}
  return R}
export function suche(von,z,t0,ab){netz();const D=new Map(),fest=new Set(),setz=(k,c,t,v,leg)=>{const o=D.get(k);if(!o||c<o.c)D.set(k,{c,t,v,leg})},dir=hyp(von.x-z.x,von.z-z.z);
  // Start: zu Fuß zu den nächsten Halten, oder an dem Halt, an dem man gleich aussteigen kann
  if(ab)setz(ab,0,t0,null,null);else{const N=KN.map(k=>[hyp(k.x-von.x,k.z-von.z),k]).sort((a,b)=>a[0]-b[0]);let n=0;for(const[d,k]of N){if(n>=14||d>4000&&n)break;if(!trocken(von,k)&&n)continue;setz(k,d*UM/GEH*LAST,t0+d*UM/GEH,null,{art:'geh',nach:k,d:d*UM});n++}}
  let best=trocken(von,z)?dir*UM/GEH*LAST:1e9,Z=null;if(ab)best=1e9;
  for(;;){let k=null,o=null;for(const[a,b]of D)if(!fest.has(a)&&(!o||b.c<o.c)){k=a;o=b}if(!k||o.c>=best)break;fest.add(k);
    const d=hyp(k.x-z.x,k.z-z.z)*UM;const w=d/GEH*LAST;if(o.c+w<best&&trocken(k,z)){best=o.c+w;Z={k,d}}
    if(o.leg?.art!='geh')for(const[b,w]of k.W)if(!fest.has(b))setz(b,o.c+w/GEH*LAST+6,o.t+w/GEH+6,k,{art:'geh',nach:b,d:w});
    for(const f of k.F)for(const[b,ab,an,bis,n]of fahrten(f,o.t+(o.leg&&o.leg.art!='geh'?k.n=='Marienthal Hbf'?35:12:2)))if(b&&!fest.has(b))setz(b,o.c+an-o.t+EIN,an,k,{art:f.art,l:f.l,f,von:k,nach:b,ab,an,bis,n})}
  const L=[];if(Z){for(let k=Z.k;k;){const o=D.get(k);if(o.leg)L.unshift(o.leg);k=o.v}}
  if(!Z||Z.d>4)L.push({art:'geh',nach:z,d:Z?Z.d:dir*UM,ende:1});if(!Z&&best>1e8)return null;
  const an=Z?D.get(Z.k).t+Z.d/GEH:t0+dir*UM/GEH;return{L,an,kosten:best,z:{x:z.x,z:z.z},i:0,preis:L.reduce((s,l)=>s+(l.art=='bahn'?3:l.art=='bus'?2:0),0)}}
// ---------- Wege an Bahnhöfen: nur über Bahnsteigenden, Bohlenübergang oder die Brücke am Hauptbahnhof ----------
let BH=null;function bahnhoefe(){if(BH)return BH;BH=new Map();for(const{l,st}of HALTE){if(st.teil||BH.has(st.t))continue;BH.set(st.t,{l,s:st.s,hbf:st.hbf,n:st.t,bohle:W.bhf.find(o=>o.t==st.t)?.bohle??45.3,p:gleisP(l,st.s)})}return BH}
const pos=(b,o,q)=>{const g=gleisP(b.l,b.s+q);return[g.x-g.dz*o,g.z+g.dx*o]},lokal=(b,x,z)=>{const p=b.p,a=x-p.x,c=z-p.z;return[c*p.dx-a*p.dz,a*p.dx+c*p.dz]};
// Weg von außen auf den Bahnsteig, auf dem Punkt t liegt (rückwärts gelesen: hinaus)
function zugang(b,t,x,z){const[lt]=lokal(b,t.x,t.z),[lv,qv]=lokal(b,x,z);
  if(b.hbf){const S=W.steg,k=steig(t),fuss=S.Z1+14;return[S.ort(37,fuss+2),S.ort(37,fuss-1.5),S.ort(37,S.Z1-1.5),S.ort(k,S.Z1-1.5),S.ort(k,fuss-1),S.ort(k,fuss+9)]}
  const e=Math.sign(lt)||1,treppe=(e,q)=>{const[a,c]=pos(b,e*6.2,q*42.9),h=hoehe(a,c,1.2);return h>.3&&h<.9},halt=q=>{for(const v of[24,16,8,0]){const[a,c]=pos(b,e*6.2,q*v);if(hoehe(a,c,1.2)>.8)return q*v}return 0};/* an kreuzenden Straßen ist der Bahnsteig kürzer und hat dort keine Stufen */
  let q0=Math.sign(qv)||1;if(!treppe(e,q0)&&treppe(e,-q0))q0=-q0;if(Math.sign(lv)==e||Math.abs(lv)<4||!treppe(e,Math.sign(b.bohle))){const q=q0;return[pos(b,e*8.5,q*50),pos(b,e*6.2,q*46),pos(b,e*6.2,halt(q))]}
  const q=Math.sign(b.bohle);return[pos(b,-e*9.5,b.bohle),pos(b,e*6.6,b.bohle),pos(b,e*6.2,q*40),pos(b,e*6.2,halt(q))]}
// Bahnsteig am Hauptbahnhof: nächste Treppe quer zu den Gleisen
function steig(t){const S=W.steg,o=S.ort(0,0),a=S.ort(1,0),l=(t.x-o[0])*(a[0]-o[0])+(t.z-o[1])*(a[1]-o[1]);let b=0,d=1e9;for(const q of S.TR.slice(0,5)){const e=Math.abs(q[0]-l);if(e<d){d=e;b=q[0]}}return b}
const aufSteig=m=>{if(!(m.y>.7))return null;for(const b of bahnhoefe().values())if(hyp(m.x-b.p.x,m.z-b.p.z)<(b.hbf?95:60)){const[l,q]=lokal(b,m.x,m.z);if(b.hbf?1:Math.abs(l)<9&&Math.abs(q)<46)return b}return null};
// ---------- Texte ----------
const min=s=>s<45?'gleich':`in ${Math.max(1,Math.round(s/60))} Min.`,weit=d=>d>975?(d/1000).toFixed(1).replace('.',',')+' km':Math.max(10,Math.round(d/10)*10)+' m';
export const linie=l=>l.art=='bahn'?l.l.n:'Bus '+l.l.nr,richtung=l=>l.art=='bahn'?l.l.st[l.f.d>0?l.l.st.length-1:0].t:ziel(l.l,l.f.k),farbe=l=>l.art=='bahn'?l.l.farbe:l.l.f;
export const halte=n=>n==1?'1 Halt':n+' Halte';
// ---------- Begleiten ----------
let ZP={},P=null,pT=-99,wegK='',weg=null,sagK='';
const planNeu=(m,z,ab,t)=>{P=suche(m,z,t??G.uhr,ab);pT=G.t;wegK='';if(P)P.ab0=G.t;return P};
export const plan=()=>P,planWeg=()=>P=null;
// Was die laufende Route von hier aus noch kostet (mit den nächsten wirklichen Abfahrten): [Kosten, Ankunft]
function stand(d){let t=G.uhr,c=0;for(let i=P.i;i<P.L.length;i++){const l=P.L[i];if(l.art=='geh'){const w=(i==P.i?d:l.d)/GEH;t+=w;c+=w*LAST}else{const r=fahrten(l.f,t+(i>P.i?8:0)).find(r=>r[3]==l.bis);if(!r)return[1e9,t];c+=r[2]-t+EIN;t=r[2]}}return[c,t]}
// Neue Route nur, wenn sie deutlich besser ist, sonst springt die Anzeige hin und her
function pruefe(m,z,d){pT=G.t;const[c,an]=stand(d),Q=suche(m,z,G.uhr);if(Q&&Q.kosten+75<c){P=Q;P.ab0=G.t;wegK=''}else P.an=an}
// Punkt, zu dem man auf dem aktuellen Fußweg läuft: der richtige Bahnsteig der nächsten Fahrt oder das Ziel
const punkt=i=>{const l=P.L[i],n=P.L[i+1];const f=l.art=='geh'?n?.f:l.f;if(!f)return l.nach;if(f.art!='bahn')return{x:f.x,z:f.z};const b=bahnhoefe().get(f.l.st[f.i].t),m=G.me,k=(b.n+f.l.n+f.d);if(ZP.k!=k||G.t-ZP.t>40){const w=zugang(b,f,m.x,m.z),q=w[w.length-1];ZP={k,t:G.t,x:q[0],z:q[1],f,b}}ZP.t=G.t;return ZP};
// Fußweg über Straßen und Wege; ist er unsinnig lang, dann geradeaus
function fussweg(m,p){const k=(p.x|0)+','+(p.z|0);let d=1e9;if(wegK==k&&weg){let bi=1;for(let i=Math.max(1,weg.i-3);i<weg.P.length;i++){const a=weg.P[i-1],b=weg.P[i],X=b[0]-a[0],Z=b[1]-a[1],t=cl(((m.x-a[0])*X+(m.z-a[1])*Z)/(X*X+Z*Z||1),0,1),e=hyp(a[0]+X*t-m.x,a[1]+Z*t-m.z);if(e<d-.05){d=e;bi=t>.98?i:i-1}}weg.d=d;weg.i=Math.min(bi,weg.P.length-2);if(d<40){weg.t=G.t;return weg}}
  wegK=k;const von=aufSteig(m),R=[[m.x,m.z]];let x=m.x,z=m.z,Z=[[p.x,p.z]];
  if(von&&von==p.b&&!von.hbf){const[a]=lokal(von,m.x,m.z),[b]=lokal(von,p.x,p.z);if(Math.sign(a)==Math.sign(b))return weg={P:[...R,...Z],i:0,d:0,t:G.t};const e=Math.sign(a),q=von.bohle;R.push(pos(von,e*6.2,Math.sign(q)*40),pos(von,e*6.6,q),pos(von,-e*6.6,q),pos(von,-e*6.2,Math.sign(q)*40));return weg={P:[...R,...Z],i:0,d:0,t:G.t}}
  if(von?.hbf&&m.y>.7){const w=zugang(von,m,m.x,m.z).reverse().slice(m.y>4?2:0);if(p.b==von){const w2=zugang(von,p,0,0);if(steig(m)==steig(p)&&m.y<2)return weg={P:[...R,...Z],i:0,d:0,t:G.t};return weg={P:[...R,...w.slice(0,m.y>4?1:3).filter((_,i)=>m.y<4||i>0),...w2.slice(3),...Z],i:0,d:0,t:G.t}}R.push(...w)}
  else if(von)R.push(...zugang(von,m,p.x,p.z).reverse().slice(1));
  [x,z]=R[R.length-1];if(p.b)Z=[...zugang(p.b,p.f,x,z)];const zx=Z[0][0],zz=Z[0][1],g=hyp(zx-x,zz-z);
  if(g>45){const r=plane({x,z,car:null},{x:zx,z:zz},1);if(r&&r.l+r.d0<g*2.6+80&&r.L.length>1)R.push(...r.L.map(q=>[q.x,q.z]))}return weg={P:[...R,...Z],i:0,d:0,t:G.t}}
const rest=w=>{let s=0;for(let i=Math.max(1,w.i+1);i<w.P.length;i++)s+=hyp(w.P[i][0]-w.P[i-1][0],w.P[i][1]-w.P[i-1][1]);return s};
// Fährt man gerade die passende Linie? Liefert die Zahl der Halte bis zum Ausstieg
function anBord(l){const F=G.me.fahrt;if(!F)return null;if(F.zug){const z=F.zug;if(l?.art!='bahn'||z.l!=l.l)return{falsch:1};const a=z.halt>=0?z.halt:z.next,d=z.halt>=0?z.next-z.halt:z.dir;if(Math.sign(d)!=l.f.d&&z.halt!=l.bis&&a!=l.bis)return{falsch:1};const n=(l.bis-a)*l.f.d;return n<0?{falsch:1}:{n:n+(z.halt>=0?0:1),da:z.halt==l.bis}}
  if(F.bus){const c=F.bus,q=linieVon(c);if(l?.art!='bus'||q!=l.l)return{falsch:1};const N=q.p.length;let b=c.ai?.idx!=null?mod(c.ai.idx-(c.ai.pfad?.length||0),N):0;let n=0;for(let i=0;i<N;i++){const p=q.p[(b+i)%N];if(p.bus==null)continue;n++;if((b+i)%N==l.bis)break}const p=q.p[l.bis];return{n,da:hyp(p.x-c.x,p.z-c.z)<9&&hyp(c.vx,c.vz)<1.2}}return null}
// Halt, an dem ein laufendes Fahrzeug als Nächstes hält
function naechsterKnoten(){const F=G.me.fahrt;if(F?.zug){const z=F.zug,i=z.halt>=0?z.halt:z.next;return[netz().find(k=>k.bahn&&k.n==z.l.st[i].t),z.halt>=0?0:hyp(z.l.st[i].s-z.s,0)/25]}if(F?.bus){const q=linieVon(F.bus);if(!q)return null;let b=null,d=1e9;for(const k of q.halt){const e=hyp(q.p[k].x-F.bus.x,q.p[k].z-F.bus.z);if(e<d){d=e;b=k}}return b==null?null:[(netz(),q.p[b].hs.kn),d/8]}return null}
const abfahrt=l=>{const r=fahrten(l.f,G.uhr).find(r=>r[3]==l.bis);return r?r[1]-G.uhr:0};
const sagEinmal=(k,t)=>{if(sagK!=k){sagK=k;sage(t)}};
// Liefert den Stand für die Anzeige oder null
export function begleite(z){const m=G.me;if(!z||m.tot)return P=null;
  const neu=!P||hyp(z.x-P.z.x,z.z-P.z.z)>25&&G.t-pT>1.5;
  if(neu&&(!P||G.t-pT>1.5)){const F=m.fahrt&&naechsterKnoten();planNeu(m,z,F?.[0],F?G.uhr+F[1]:null)}if(!P)return null;
  let l=P.L[P.i],n=P.L[P.i+1];const F=m.fahrt&&(m.fahrt.zug||m.fahrt.bus);
  if(F){const f=l.art=='geh'?n:l,b=anBord(f);if(b&&!b.falsch){if(l.art=='geh'){P.i++;l=f;n=P.L[P.i+1]}P.fuhr=1;const k=l.nach.n;if(b.da){sagEinmal('aus'+P.i+P.ab0,`Hier aussteigen: ${k}.`);return st('aus',b.da?'Jetzt':'','Hier aussteigen',k,'#1d4f8c')}
      if(b.n<=1)sagEinmal('bald'+P.i+P.ab0,`Am nächsten Halt aussteigen: ${k}.`);return st(l.art,b.n<=1?'Nächster Halt':halte(b.n),b.n<=1?'aussteigen':'bis zum Ausstieg',k,b.n<=1?'#b3361f':'#1d4f8c')}
    // Falsch eingestiegen: ab dem nächsten Halt neu rechnen
    if(G.t-pT>4){const q=naechsterKnoten();if(q)planNeu(m,z,q[0],G.uhr+q[1]);l=P?.L[0];if(l&&l.art!='geh'){const c=anBord(l);if(c&&!c.falsch)return begleite(z)}}const q=naechsterKnoten();return st('aus','Umsteigen','Nächster Halt:',q?.[0]?.n||'','#b3361f')}
  if(P.fuhr){pT=G.t;// gerade ausgestiegen
    P.fuhr=0;const h=l.nach;if(l.art!='geh'&&h&&hyp(h.x-m.x,h.z-m.z)<90){P.i++;if(!P.L[P.i]){P=null;return null}}else planNeu(m,z);if(!P)return null;l=P.L[P.i];n=P.L[P.i+1]}
  const fahrt=l.art=='geh'?n:l,p=punkt(P.i),w=fussweg(m,p),d=rest(w),nah=hyp(p.x-m.x,p.z-m.z);
  // unterwegs ab und zu prüfen, ob es inzwischen besser geht
  if(G.t-pT>12)pruefe(m,z,d);if(P.L[P.i]!=l)return begleite(z);
  if(!fahrt?.f)return st('geh',weit(d),'Zu Fuß','zum Ziel','#1d4f8c',w,p);
  const s=abfahrt(fahrt),hbf=fahrt.von.n=='Marienthal Hbf';
  if(p.b?aufSteig(m)==p.b&&nah<11:nah<14){sagEinmal('warte'+P.i+P.ab0,`Warte hier auf ${linie(fahrt).replace('Bus','die Buslinie')} Richtung ${richtung(fahrt)}.`);return st(fahrt.art,min(s),'Hier warten',`${linie(fahrt)} Richtung ${richtung(fahrt)}`,farbe(fahrt),null,p)}
  sagEinmal('geh'+P.i+P.ab0,`Geh ${fahrt.art=='bahn'?'zum Bahnhof':'zur Haltestelle'} ${fahrt.von.n}.`);
  return st('geh',weit(d),fahrt.art=='bahn'?'zum Bahnhof':'zur Haltestelle',fahrt.von.n,'#1d4f8c',w,p,`${linie(fahrt)} ${min(s)}${hbf&&nah<90?', über die Brücke':''}`)}
const st=(art,nd,nt,nn,f,w,p,nx)=>({art,nd,nt,nn,f,w,p,nx:nx??danach(),an:Math.max(0,P.an-G.uhr)});
const danach=()=>{const l=P.L[P.i],n=P.L[P.i+1];if(!n)return'';if(l.art!='geh'&&n.f)return`Danach ${linie(n)}`;if(l.art!='geh'&&n.ende)return`Danach ${weit(n.d)} zu Fuß`;const q=P.L[P.i+2];return l.art=='geh'&&n.f?`${halte(n.n)} bis ${n.nach.n}`:q?.f?`Danach ${linie(q)}`:''};
// ---------- Für die Karte: Punkte der restlichen Strecke ----------
export function strecke(){if(!P)return null;const m=G.me,R=[[m.x,m.z]];P.L.forEach((l,i)=>{if(i<P.i)return;if(i==P.i&&weg&&!m.fahrt)R.push(...weg.P.slice(weg.i+1));if(l.art=='geh'){if(i!=P.i||m.fahrt)R.push([l.nach.x,l.nach.z])}
    else if(l.art=='bahn'){const a=l.l.st[l.f.i].s,b=l.l.st[l.bis].s;let s=i==P.i&&m.fahrt?.zug?m.fahrt.zug.s:a;for(;(b-s)*l.f.d>20;s+=l.f.d*40){const q=gleisP(l.l,s);R.push([q.x,q.z])}R.push([l.nach.x,l.nach.z])}
    else{const N=l.l.p.length;let k=l.f.k;if(i==P.i&&m.fahrt?.bus?.ai?.idx!=null)k=m.fahrt.bus.ai.idx%N;for(let j=0;j<N&&k!=l.bis;j++,k=(k+1)%N)R.push([l.l.p[k].x,l.l.p[k].z]);R.push([l.l.p[l.bis].x,l.l.p[l.bis].z])}});return R}
