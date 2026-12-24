// Leben in den Städten: Leute gehen einkaufen, sitzen im Café, bummeln über den Markt, hören Straßenmusik, spannen Schirme auf, reden und staunen. Jeden Abend feiern drei Orte ein Stadtfest.
// Figuren hier sind lokal (jeder Spieler sieht seine eigenen), Orte, Musik und Feste sind für alle gleich.
import {MB,M4,MAT as M} from './engine.js';
import {CARS,worte} from './models.js';
import {G,cl,lerp,wd,hyp,rnd,pick} from './state.js';
import {W,PLAN,mitte,nah,boden} from './world.js';
import {VORORTE,vmx,vmz,vorort,ortBei,draussen} from './land.js';
import {neuerPed,geheZu} from './ki.js';
import {LADENORTE,TYP} from './laeden.js';
import {STADT,stil} from './staedte.js';
import {LEBEN,ANGEBOTE,IMMER} from './neuleben.js';
import {WAHR} from './wahrzeichen.js';
import {vF} from './physik.js';
import {takt} from './takt.js';
const zu=o=>hyp(o.x-G.me.x,o.z-G.me.z),TAG=1500;
export const stunde=()=>((G.uhr/TAG*24)+15.5)%24,tagNr=()=>Math.floor(G.uhr/TAG+15.5/24);
// ---------- Sprechblasen ----------
G.blasen=[];export function sagt(p,t,s=3.2){if(!p)return;G.blasen=G.blasen.filter(b=>b.p!=p);if(G.blasen.length<7)G.blasen.push({p,t,bis:G.t+s})}
// ---------- Bewegen in Etappen ----------
// p.weg = [{x,z,t:Wartezeit,h:Blickrichtung,f:Funktion}], danach p.fertig(p)
G.leben=(p,dt)=>{const w=p.weg?.[0];if(!w){p.v=lerp(p.v,0,dt*6);if(p.blick!=null)p.h+=wd(p.h,p.blick)*Math.min(1,dt*4);if(p.fertig&&!p.sitzt){const f=p.fertig;p.fertig=null;f(p)}return}
  if(w.da){p.v=lerp(p.v,0,dt*7);if(w.h!=null)p.h+=wd(p.h,w.h)*Math.min(1,dt*5);if(G.t>w.da)p.weg.shift();return}
  const d=hyp(w.x-p.x,w.z-p.z);p.st0=(p.st0||0)+dt;if(d<.55||p.st0>w.lim){p.st0=0;w.da=G.t+(w.t||0);w.f?.(p);return}w.lim??=d/1.1+4;geheZu(p,w.x,w.z,p.sp||1.5,dt)};
const wie=(x,z,h,a,b)=>({x:x+Math.cos(h)*a+Math.sin(h)*b,z:z-Math.sin(h)*a+Math.cos(h)*b});           // a seitlich, b nach vorn
// ---------- Einkaufen ----------
let eT=2;const drin=()=>{let n=0;for(const p of G.peds.values())if(p.kunde)n++;return n};
const KAUF=['Endlich neue Sachen!','Das war günstig.','Hier gehe ich öfter hin.','Genau das habe ich gesucht.','Mein Geldbeutel weint.','Die sind so nett da drin.'];
export function kunde(q,p,o={}){const l=q.l,h=l.h,v=wie(l.x,l.z,h,(Math.random()-.5)*1.2,2.6),i=wie(l.x,l.z,h,(Math.random()-.5)*1.2,-2.4),t=wie(q.x,q.z,h,o.a??(Math.random()-.5)*2.2,.35);p.st='leben';p.kunde=1;p.zx=null;
  p.weg=[{...v},{...i,t:rnd(.4,2.5),h:h+rnd(-1.2,1.2)},{...t,t:o.warte??rnd(3,8),h:h+Math.PI,f:o.f}];if(!o.bleib)p.weg.push({...i},{...v,f:p=>{p.tasche=pick(['#e8b03a','#d8483a','#3f8ac0','#f0ece0','#5aa05a']);if(Math.random()<.25)sagt(p,pick(KAUF))}});p.fertig=p=>{p.kunde=0;if(!p.fest){p.st='geh';p.zx=null}};return p}
function einkaufen(dt){if((eT-=dt)>0)return;eT=1.6;const s=stunde();if(s<7.5||s>21||drin()>6)return;const L=W.laeden.filter(q=>{const d=zu(q.l);return d>5&&d<62&&!(G.t<q.l.t+300&&!G.kind)});if(!L.length)return;const q=pick(L),l=q.l;let b=null,bd=24;
  for(const p of G.peds.values()){if(!p.own||p.typ!='zivil'||p.st!='geh'||p.fest||p.tot)continue;const dx=p.x-l.x,dz=p.z-l.z,vorn=dx*Math.sin(l.h)+dz*Math.cos(l.h),d=hyp(dx,dz);if(vorn>.4&&vorn<6.5&&d<bd){bd=d;b=p}}if(b)kunde(q,b)}
// ---------- Szenen: Gruppen, die nur in der Nähe stehen ----------
const SZENEN=[];const szene=(x,z,f,o={})=>{const s={x,z,f,r:72,P:null,...o};SZENEN.push(s);return s};
const figur=(s,x,z,h,o={})=>{const p=neuerPed({x,z,h,seed:o.seed??Math.random()*9999|0,extra:{fest:1,lokal:1,st:'leben',blick:h,szene:s,...o}});if(o.k)p.k={...p.k,...o.k};s.P.push(p);return p};
const weg=s=>{for(const p of s.P||[])G.peds.delete(p.id);s.P=null};
let sT=0;function szenen(dt){if((sT-=dt)>0)return;sT=.5;for(const s of SZENEN){const d=zu(s),an=!s.wann||s.wann();if(!s.P){if(d<s.r&&an&&(d>16||!s.war)&&G.t>(s.zu||0)){s.P=[];s.war=1;s.f(s)}}else if(d>s.r+22||!an&&(d>30||s.sofort)){weg(s)}else for(const p of s.P)if(p.st=='geh'&&!p.tot){if(p.sitzt){p.weg=[{x:p.hx,z:p.hz,f:p=>{p.pose='sitz';p.y=p.hy;p.h=p.blick}}];p.pose=0}p.st='leben'}else if(p.sitzt&&p.st=='flucht')p.pose=0}}
// Cafégäste an den Tischen vor der Tür
const MIT=new Set(['cafe','eis','konditor','baecker','imbiss','pizza','tee']),PLAUSCH=['Mmh, lecker!','Noch einen Kakao, bitte.','Schönes Wetter heute.','Hast du das Rennen gesehen?','Die Spezialität hier ist super.','Ich könnte den ganzen Tag hier sitzen.','Psst, das ist geheim.','Und dann war das Auto weg!'];
LADENORTE.forEach((l,n)=>{if(!MIT.has(l.typ))return;szene(l.x,l.z,s=>{for(const e of l.typ=='cafe'||l.typ=='eis'?[1,-1]:[1])for(const q of[1,-1]){if((n*7+e*3+q+tagNr())%4==0)continue;const a=e*4.6+q*.72,w=wie(l.x,l.z,l.h,a,.9),h=l.h-q*Math.PI/2;figur(s,w.x,w.z,h,{sitzt:1,pose:'sitz',y:.44,hx:w.x,hz:w.z,hy:.44}).y=.44}},{wann:()=>{const t=stunde();return t>7&&t<21.5&&(G.regen||0)<.4},r:58})});
// ---------- Straßenmusik ----------
const LIED=[[0,2,4,7,4,2,0,-3],[0,4,7,9,7,4,2,4],[0,0,4,4,7,7,4,-1],[7,4,2,0,2,4,2,0],[0,3,5,7,5,3,0,-2],[0,7,5,7,3,5,2,0]],BASS=[0,0,5,5,-3,-3,-5,-5];
export const MUSIK=[];const musiker=(x,z,h,n,o={})=>{const m={x,z,h,n,...o};MUSIK.push(m);const TAGS=['Zugabe!','Tolles Lied!','Das kenne ich!','Wow, richtig gut.','La la la …'];
  if(!o.fest)m.s=szene(x,z,s=>{m.p=figur(s,x,z,h,{seed:(Math.abs(x*31+z*17)|0)%9999,spielt:n%3});for(let i=0;i<4;i++){const a=h+(i-1.5)*.55,q={x:x+Math.sin(a)*(3+i%2*.8),z:z+Math.cos(a)*(3+i%2*.8)};if(!frei(q))continue;const p=figur(s,q.x,q.z,a+Math.PI,{});p.hoert=1;if(i==1)sagt(p,TAGS[(n+tagNr())%5],5)}},{wann:()=>{const t=stunde();return t>9&&t<21&&(G.regen||0)<.35}});return m};
const frei=(q,r=.45)=>!nah(q.x,q.z).some(c=>q.x>c.x0-r&&q.x<c.x1+r&&q.z>c.z0-r&&q.z<c.z1+r&&c.y1>.4&&c.y0<2);
// ---------- Plätze ----------
const BL=(b,B=[])=>{for(const v of VORORTE)v.plan.forEach((z,j)=>[...z].forEach((t,i)=>t==b&&B.push({x:vmx(v,i),z:vmz(v,j),ort:v.n,v})));PLAN.forEach((z,j)=>[...z].forEach((t,i)=>t==b&&B.push({x:mitte(i),z:mitte(j),ort:'Asterburg'})));return B};
const MARKT=BL('M'),PARK=BL('P');
PARK.forEach((o,n)=>musiker(o.x-8.6,o.z+9.6,Math.PI*.75,n));LADENORTE.filter(l=>l.typ=='musik').forEach((l,n)=>{const w=wie(l.x,l.z,l.h,-3,1.3);musiker(w.x,w.z,l.h,n+2)});
// Spaziergänger im Park: Bänke rund um den Brunnen
PARK.forEach((o,n)=>szene(o.x,o.z,s=>{for(let i=0;i<8;i++){if((i*5+n+tagNr())%3==0)continue;const a=i*Math.PI/4+.39,x=o.x+Math.sin(a)*7.25,z=o.z+Math.cos(a)*7.25;figur(s,x,z,a+Math.PI,{sitzt:1,pose:'sitz',hx:x,hz:z,hy:.47}).y=.47}},{wann:()=>{const t=stunde();return t>7&&t<22&&(G.regen||0)<.35}}));
// Marktbesucher schlendern von Bude zu Bude
const BUDE=[[-8,16,0],[0,19,0],[8,16,0],[-10,3,-1.57],[10,3,1.57]],RUF=['Frische Waffeln!','Gebrannte Mandeln!','Zwei zum Preis von einem!','Heiße Schokolade!','Kommen Sie näher!','Handgemacht, alles handgemacht!'],BUMMEL=['Riecht das gut!','Nur gucken, nicht kaufen.','Schau mal, wie schön!','Haben Sie das auch in Blau?','Mama, ich will das!','Einen Moment noch …'];
const bummle=(p,o)=>{const[a,c]=pick(BUDE),dx=a==-10?1.9:a==10?-1.9:rnd(-1.2,1.2),dz=Math.abs(a)==10?rnd(-1.2,1.2):-2.2;p.weg=[{x:o.x+rnd(-5,5),z:o.z+rnd(9,12.5)},{x:o.x+a+dx,z:o.z+c+dz,t:rnd(3,8),h:Math.abs(a)==10?Math.sign(a)*1.57:0,f:p=>{if(Math.random()<.22)sagt(p,pick(BUMMEL));if(Math.random()<.4)p.tasche=pick(['#e8b03a','#d8483a','#5aa05a'])}}];p.fertig=p=>bummle(p,o)};
MARKT.forEach((o,n)=>{szene(o.x,o.z,s=>{for(let i=0;i<9;i++){const x=o.x+rnd(-6,6),z=o.z+rnd(9,13);bummle(figur(s,x,z,rnd(6),{sp:rnd(1,1.5)}),o)}},{wann:()=>{const t=stunde();return t>8&&t<23}});if(n%2==0)musiker(o.x-6.5,o.z+8,Math.PI*.6,n)});
// ---------- Stadtfest ----------
const GEG=[MARKT.filter(o=>o.x>-6700&&Math.abs(o.z)<2700),MARKT.filter(o=>o.z<-3300&&o.x>-6700),MARKT.filter(o=>o.z>2400||o.x<-6700)];
export const FESTE=[0,1,2].map(i=>({i,get o(){const L=GEG[i],d=tagNr();return L[(d*7+i*3)%L.length]},get x(){return this.o.x},get z(){return this.o.z},get n(){return'Stadtfest '+this.o.ort},get d(){return festAn()?'Läuft jetzt: Musik, Tanz und Feuerwerk':'Heute Abend von 17 bis 24 Uhr'},art:'fest',kinder:true}));
export const festAn=()=>{const t=stunde();return t>=17};const NAMEN=['Lichterfest','Tanznacht','Straßenfest','Sommernacht','Laternenfest','Musikfest'];
for(const f of FESTE){(G.kartenOrte??=[]).push(f);const m={get x(){return f.x},get z(){return f.z-5.2},h:0,n:f.i+1,fest:1,wann:festAn};MUSIK.push(m);
  const s=szene(0,0,s=>{const o=f.o;[-2.2,0,2.2].forEach((a,i)=>{const p=figur(s,o.x+a,o.z-5.4,0,{spielt:i,k:{oben:['#e0409a','#f0c030','#3fb0e0'][i],unten:'#1a1a26'}});p.y=1.05;p.buehne=1.05;if(!i)m.p=p});for(let i=0;i<14;i++){const a=(i%7-3)*2.1+rnd(-.5,.5),b=(i/7|0)*1.8-2.2+rnd(-.3,.3);if(Math.abs(a)<2.2&&b>-.2)continue;const p=figur(s,o.x+a*1.25,o.z+b+(Math.abs(a)<3.4?-.2:1.4),Math.PI);p.st='tanz'}},{wann:festAn,r:95,sofort:1});
  Object.defineProperties(s,{x:{get:()=>f.x},z:{get:()=>f.z}})}
let fm=null,ansage=-1;const m1=M4.id();
const festNetz=E=>fm??=(()=>{const b=new MB();b.box(0,.5,-5.6,9,.9,3.6,'#5a3a26').box(0,.97,-5.6,9.1,.06,3.7,'#8a6440').box(0,2.9,-7.3,9,3.8,.12,'#2a1a4a');for(const s of[1,-1])b.box(s*4.4,2.9,-5.6,.16,4.8,.16,'#c8ccd0',M.METALL).box(s*3.7,1.8,-4.3,.9,1.7,.8,'#15171b',0,{ch:.04}).cyl(s*3.7,2.1,-3.88,.3,.3,.04,'#3a3f46',0,14,'z').cyl(s*3.7,1.45,-3.88,.3,.3,.04,'#3a3f46',0,14,'z');b.box(0,5.2,-5.6,9,.16,.16,'#c8ccd0',M.METALL);for(let i=0;i<9;i++)b.ball(-4+i,5,-5.5,.16,.16,.16,['#ff4a7a','#ffd84a','#4ad0ff','#7ae05a'][i%4],M.LEUCHT,8);worte(b,'STADTFEST',0,3.7,-7.2,1,'#ffd84a',{licht:1,max:7.6});
  // Wimpel und Lichterketten vom Baum zu den Häusern
  for(let r=0;r<8;r++){const a=r*Math.PI/4+.39,X=Math.sin(a)*14,Z=4+Math.cos(a)*(Math.cos(a)<0?9:17);for(let i=1;i<14;i++){const t=i/14,x=X*t,z=4+(Z-4)*t,y=9.5*(1-t)+5.2*t-Math.sin(t*Math.PI)*1.6,c=['#e8303a','#ffd02a','#2f8ae0','#3aa85a','#f0f0ea','#e060a8'][(i+r)%6];if(i&1)b.poly([[x-.22,y,z],[x+.22,y,z],[x,y-.55,z]],c).poly([[x+.22,y,z],[x-.22,y,z],[x,y-.55,z]],c);else b.ball(x,y-.05,z,.1,.1,.1,'#ffe0a0',M.LEUCHT,5)}}return E.mesh(b)})();
// Feuerwerk: Raketen aus der Uhr berechnet, damit alle dasselbe sehen
const zuf=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
function feuerwerk(E,o){const t=G.uhr/1.25,k=Math.floor(t);for(let j=0;j<3;j++){const n=k-j,a=t-n,q=zuf(n+o.x),x=o.x+(zuf(n*3+1)-.5)*40,z=o.z-22+(zuf(n*5+2)-.5)*20,h=30+q*16;if(a<.8){const y=h*(1-(1-a/.8)**2);for(let i=0;i<4;i++)E.part(x,y-i*.7,z,.35,1,.8,.4,.8-i*.18,1);continue}const b=a-.8,r=12*(1-Math.exp(-b*2.4))*(.7+q*.5),al=cl(1.25-b*.62,0,1),C=[[1,.12,.2],[1,.62,.08],[.12,.45,1],[.2,1,.25],[1,.2,.8]][q*5|0],v=n%3;
    for(let i=0;i<54;i++){const w=i*2.39996,y=1-2*(i+.5)/54,s=Math.sqrt(1-y*y)*(v==1&&i%5?.55:1);E.part(x+Math.cos(w)*s*r,h+y*r-b*b*1.7,z+Math.sin(w)*s*r,.95*al+.2,C[0],C[1],C[2],al,v==2&&i&1?2:1)}if(b<.35)E.light(x,h*.6,z,90,C[0]*5*(1-b/.35),C[1]*5*(1-b/.35),C[2]*5*(1-b/.35));if(j==1&&knall!=n){knall=n;G.ton?.zupf?.(x,z,70,.5,.5,'triangle')}}}let knall=0;
// ---------- Schirme, Einkaufstaschen, Instrumente ----------
const N={},netz=(E,n,f)=>N[n]??=(()=>{const b=new MB();f(b);return E.mesh(b)})(),farb=c=>[1,3,5].map(i=>(parseInt(c.slice(i,i+2),16)/255)**2.2),SF=['#d8303a','#2f6fd0','#f0c030','#2a2c34','#3a9a6a','#e080b0'].map(farb);
LEBEN.push({x:0,z:0,r:1e9,zeichne(E){const c=G.cam,rg=G.regen||0;for(const p of G.peds.values()){if(p.tot||p.liegt>G.t)continue;const d=hyp(p.x-c.x,p.z-c.z);if(d>60)continue;const S=Math.sin(p.h),K=Math.cos(p.h);
    if(rg>.3&&p.typ=='zivil'&&(p.seed|0)%5<3&&!p.sitzt&&!p.pose&&p.st!='flucht'&&!drinnen(p)){M4.trs(m1,p.x-K*.24+S*.1,p.y+1.35,p.z+S*.24+K*.1,p.h,.06);E.add(netz(E,'schirm',b=>{b.cyl(0,.35,0,.012,.012,.95,'#d8d8d8',M.METALL,5).cyl(0,.82,0,.62,.05,.26,'#ffffff',M.STOFF,8)}),m1,...SF[(p.seed|0)%6])}
    if(p.tasche&&d<40){M4.trs(m1,p.x+K*.33,p.y+.42,p.z-S*.33,p.h,Math.sin(p.gang||0)*.2);E.add(netz(E,'tasche',b=>b.box(0,.12,0,.12,.34,.28,'#ffffff',M.STOFF).box(0,.36,0,.02,.16,.14,'#ffffff',M.STOFF)),m1,...farb(p.tasche))}
    if(p.spielt!=null&&d<55){M4.trs(m1,p.x+S*.2,p.y+(p.spielt==1?0:.98),p.z+K*.2,p.h,0,p.spielt==1?0:.5);E.add(netz(E,'inst'+p.spielt,[b=>b.ball(-.12,0,.04,.2,.17,.06,'#c8743a',M.LACK,10).ball(.08,0,.04,.15,.13,.06,'#c8743a',M.LACK,10).cyl(-.1,0,.1,.05,.05,.01,'#1a1412',0,8,'z').box(.42,0,.05,.55,.05,.03,'#3a2418').box(.72,0,.05,.12,.09,.03,'#22140c'),b=>{for(const s of[1,-1])b.cyl(s*.3,.55,.35,.2,.2,.3,'#c8242c',M.LACK,12).cyl(s*.3,.71,.35,.2,.2,.02,'#f4f0e4',0,12).cyl(s*.55,.98,.3,.24,.24,.015,'#e0b848',M.METALL,12).cyl(s*.55,.5,.3,.012,.012,.95,'#aaa',M.METALL,5);b.cyl(0,.35,.45,.32,.32,.4,'#c8242c',M.LACK,14,'z')},b=>b.box(0,0,.1,.5,.26,.18,'#a82a3a',M.LACK,{ch:.03}).box(.3,0,.1,.12,.24,.17,'#1a1a1e').box(-.3,0,.1,.12,.24,.17,'#f0ece0')][p.spielt]),m1);
      if(Math.random()<.04)E.part(p.x+rnd(-.4,.4),p.y+1.9+Math.random()*.6,p.z,.16,...pick([[1,.8,.3],[.5,.9,1],[1,.5,.8]]),.9,2)}}
  for(const m of MUSIK)if(!m.fest&&m.s?.P&&hyp(m.x-c.x,m.z-c.z)<45){M4.trs(m1,m.x+Math.sin(m.h)*1.1,.2,m.z+Math.cos(m.h)*1.1,m.h);E.add(netz(E,'koffer',b=>b.box(0,.04,0,.9,.08,.4,'#4a2a1c').box(0,.09,0,.82,.02,.33,'#a83040').cyl(.2,.12,.03,.05,.05,.02,'#e8c050',M.METALL,7).cyl(-.1,.12,-.05,.05,.05,.02,'#e8c050',M.METALL,7).cyl(.02,.12,.08,.05,.05,.02,'#c8c8c8',M.METALL,7)),m1)}
  if(festAn())for(const f of FESTE){const o=f.o,d=hyp(o.x-c.x,o.z-c.z);if(d<330){M4.trs(m1,o.x,.15,o.z,0);E.add(festNetz(E),m1);if(d<70){const q=G.t*2;E.light(o.x+Math.sin(q)*4,5,o.z-3,16,2.4+Math.sin(q*1.7),1.2+Math.sin(q*2.3),2.2+Math.cos(q*1.3))}}if(stunde()>19.5&&d<900)feuerwerk(E,o)}}});
const drinnen=p=>W.laeden.some(q=>Math.abs(q.l.x-p.x)<14&&Math.abs(q.l.z-p.z)<14&&(()=>{const dx=p.x-q.l.x,dz=p.z-q.l.z,v=dx*Math.sin(q.l.h)+dz*Math.cos(q.l.h),s=Math.abs(dx*Math.cos(q.l.h)-dz*Math.sin(q.l.h));return v<.2&&v>-14&&s<8.4})());
// ---------- Musik spielen, reden, staunen ----------
let note=-1,rT=4,ruf=6;IMMER.push(dt=>{if(!G.me)return;einkaufen(dt);szenen(dt);for(let i=G.blasen.length;i-->0;){const b=G.blasen[i];if(G.t>b.bis||b.p.tot||b.p.id&&!G.peds.has(b.p.id))G.blasen.splice(i,1)}for(const p of G.peds.values())if(p.buehne)p.y=p.buehne;
  const k=Math.floor(G.uhr/.235);if(k!=note){note=k;let b=null,bd=48;for(const m of MUSIK){const d=hyp(m.x-G.cam.x,m.z-G.cam.z);if(d<bd&&(m.fest?festAn():m.s.P)&&!m.still){bd=d;b=m}}if(b&&!G.menu){const L=LIED[(b.n+Math.floor(k/64))%LIED.length],s=k%8,t=Math.floor(k/8)%8,g=b.fest?1.6:1;if((k*7+b.n)%11>1)G.ton?.zupf?.(b.x,b.z,262*2**((L[s]+[0,0,5,5,-3,-3,-5,0][t])/12),.1*g,.5,'triangle');if(s%4==0)G.ton?.zupf?.(b.x,b.z,131*2**(BASS[t]/12),.12*g,.6,'sine');if(b.fest){if(s%4==0)G.ton?.zupf?.(b.x,b.z,62,.34,.18,'sine');if(s%4==2)G.ton?.zupf?.(b.x,b.z,1900,.03,.05,'square')}
      for(const p of b.s?.P||[])if(p.hoert)p.pose=s%4<2&&(p.seed+t)%3==0?'hand':0}}
  if((ruf-=dt)<0){ruf=rnd(5,10);let b=null;for(const o of MARKT)if(zu(o)<34)b=o;if(b&&stunde()>8){const[a,c]=pick(BUDE),L=[...G.peds.values()].find(p=>hyp(p.x-b.x-a,p.z-b.z-c)<1.6&&p.li!=null);if(L)sagt(L,pick(RUF),3)}else{const S=[...G.peds.values()].filter(p=>p.sitzt&&hyp(p.x-G.me.x,p.z-G.me.z)<20);if(S.length)sagt(pick(S),pick(PLAUSCH))}}
  if((rT-=dt)<0){rT=.9;staunen()}
  if(festAn()){if(ansage!=tagNr()){ansage=tagNr();let b=null;for(const f of FESTE)if(!b||zu(f)<zu(b))b=f;G.hud.meldung(NAMEN[tagNr()%6]+' in '+b.o.ort,'Musik, Tanz und ab halb acht Feuerwerk. Du findest es auf der Karte.',5)}}});
// Passanten reagieren auf Autos, Tiere, Polizei und den Spieler
const TEUER=new Set(['sport','keil','regent','falke','hyper','obsidian']);let letzt=0;
function staunen(){const m=G.me;if(m.fahrt||m.tot||G.t<letzt)return;const c=m.car,v=c?Math.abs(vF(c)):m.v||0,L=[...G.peds.values()].filter(p=>p.own&&p.typ=='zivil'&&!p.tot&&!p.kunde&&(p.st=='geh'||p.st=='leben')&&!p.sitzt&&!p.spielt&&hyp(p.x-m.x,p.z-m.z)<(c?13:6));if(!L.length)return;const p=pick(L),d=CARS[c?.kind];let t=null;
  if(c&&v<4&&(TEUER.has(c.kind)||d.w>=6000||d.p>=60000))t=pick(['Wow, ein '+d.n+'!','Darf ich ein Foto machen?','So einen will ich auch!','Was für ein Schlitten!']);else if(c?.kind=='eiswagen'&&v<4)t='Eis! Eis! Eis!';else if(c&&c.hp<c.max*.35&&v<8)t=pick(['Das klingt aber nicht gesund.','Fährt der noch?','Da fehlt was …']);else if(!c&&m.stat.tiere?.an)t=pick(['Oh, wie süß!','Darf ich den mal streicheln?','Wie heißt der Kleine?']);else if(!c&&G.sterne)t=pick(['Suchen die dich?','Ich habe nichts gesehen!','Hey, dich kenne ich aus den Nachrichten!']);else if(!c&&v>5.5)t=pick(['Langsam!','Wo brennt es denn?','Na, der hat es eilig.']);else if(!c&&G.regen>.5)t=pick(['So ein Mistwetter!','Du wirst ja ganz nass.']);
  if(!t||Math.random()<.45)return;letzt=G.t+7;sagt(p,t);if(p.st=='geh'){p.st='leben';p.weg=[{x:p.x,z:p.z,t:2.6,h:Math.atan2(m.x-p.x,m.z-p.z)}];p.pose=c?'hand':0;p.fertig=p=>{p.pose=0;if(!p.fest){p.st='geh';p.zx=null}}}}
// ---------- Ansprechen ----------
function tipp(p){const v=draussen(p.x,p.z)?vorort(p.x,p.z)||ortBei(p.x,p.z).v:null,ort=v?.n||'Asterburg',s=STADT.get(ort),L=LADENORTE.filter(l=>l.ort==ort),w=WAHR.find(w=>w.ort==ort),f=FESTE[(p.seed|0)%3],t=stunde(),A=[t<10?'Guten Morgen!':t<18?'Schönen Tag noch!':'Guten Abend!'];
  if(s){A.push(`Probier unbedingt: ${s.spez}.`,`Als Andenken nehmen alle „${s.andenken}“ mit.`);if(L.length)A.push(`Kennst du schon ${pick(L).n}? Der beste Laden in ${ort}.`)}if(w)A.push(`Unser Stolz: ${w.titel}!`,w.satz);A.push(festAn()?`In ${f.o.ort} ist gerade Stadtfest!`:`Heute Abend ist Stadtfest in ${f.o.ort}.`,'In Buchläden gibt es manchmal Schatzkarten.','Die Stellenbörse sucht gerade Leute.','Mein Hund hat gestern 40 Dollar ausgegraben.');return pick(A)}
G.ansprech=()=>{const m=G.me;if(m.car||m.tot||G.sterne>1)return null;for(const p of G.peds.values()){if(!p.own||p.typ!='zivil'||p.tot||p.liegt>G.t||p.st!='geh'&&p.st!='leben'||p.gast||(p.redT||0)>G.t||hyp(p.x-m.x,p.z-m.z)>1.7)continue;return{t:'Ansprechen',kinder:true,f(){p.redT=G.t+5;sagt(p,tipp(p),5);if(p.st=='geh'){p.st='leben';p.weg=[{x:p.x,z:p.z,t:4,h:Math.atan2(m.x-p.x,m.z-p.z)}];p.fertig=p=>{p.st='geh';p.zx=null}}}}}return null};
ANGEBOTE.push(()=>{const m=G.me;if(m.car||m.tot||m.fahrt||G.job)return null;for(const q of MUSIK){const fest=q.fest&&festAn();if(!fest&&!q.s?.P)continue;const d=hyp(q.x-m.x,q.z-m.z);if(d>(fest?5:2.6))continue;
    if(!fest&&!(q.gab>G.t))return{t:'5 $ in den Koffer werfen',kinder:true,f(){if(m.geld<5)return;G.geld(-5);q.gab=G.t+40;sagt(q.p,pick(['Danke schön!','Dieses Lied ist für dich!','Du hast Geschmack!']),3);for(let i=0;i<8;i++)G.E?.part?.(q.x+rnd(-.5,.5),1.4+Math.random(),q.z+rnd(-.5,.5),.15,1,.4,.6,.9,2)}};
    if(!(q.mit>G.t))return{t:fest?'Auf der Bühne mitspielen':'Mitspielen',kinder:true,f(){q.mit=G.t+60;q.still=1;takt(q.n,(g,p)=>{q.still=0;const l=Math.round(g*(fest?220:90)/10)*10;if(l)G.geld(l);G.hud.meldung(p>.85?'Riesenapplaus!':p>.5?'Schön gespielt':'Na ja, Übung hilft',`${Math.round(p*100)} % getroffen, ${l} $ im Koffer.`,4)})}}}return null});
export {SZENEN,MARKT,PARK};
