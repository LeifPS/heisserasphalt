// Weiterspielen: merkt sich je Modus (normal, Kindermodus), wo und wie man war, und stellt es beim nächsten Start wieder her.
// Ein Eintrag bleibt unter 4 KB (wandert mit dem Spielstand in den Hub). Alles Gelesene wird geprüft, Kaputtes fällt einfach weg.
// Haft (stat.haft) hat Vorrang. Nicht gemerkt: laufende Aufträge, Polizei, Verkehr, Einschusslöcher, Tempo.
import {G,hyp,cl} from './state.js';
import {CARS,WAFFEN,KZL} from './models.js';
import {modell} from './draw.js';
import {W,boden,hoehe,stoss,strahl,grenze,imNetz} from './world.js';
import {strasse,naechsteKante,BREIT,KA,draussen} from './land.js';
import {neuesAuto} from './physik.js';
import {alsEigen} from './tuning.js';
import {kennzeichen} from './fahndung.js';
import {tankStand} from './benzin.js';
import {tiefe} from './boote.js';
import {neuSofort} from './neuland.js';
import {ortName} from './karte.js';
const r2=v=>Math.round(v*100)/100,z=(v,a,b)=>typeof v=='number'&&v>=a&&v<=b,zu=(v,a,b,d)=>z(v,a,b)?v:d,welt=(x,y,q)=>z(x,-16000,4000)&&z(q,-11000,10000)&&z(y,-12,1500);
const txt=(s,n=40)=>typeof s=='string'?s.slice(0,n):undefined,obj=o=>o&&typeof o=='object'&&!Array.isArray(o)?o:null;
// ---------- Speichern ----------
function wagen(c){const d=c.dm,a={id:c.id,k:c.kind,p:[c.x,c.y||0,c.z,c.h].map(r2),co:c.color,kz:kennzeichen(c),hp:r2(c.hp/c.max),t:tankStand(c)};if(a.t!=null)a.t=r2(a.t);
  if(c.eigen)a.e=1;if(c.geklaut)a.g=c.falsch?3:c.gemeldet?2:1;if(a.g==1)a.gt=Math.round(cl(c.meldT-G.t,1,200));if(d)a.d={b:d.b.slice(0,18).map(b=>b.map(r2)),z:Object.values(d.zo).map(r2),s:Object.values(d.s),l:d.li};return a}
export function stand(){const m=G.me,c=m.car,s={v:1,p:[m.x,m.y,m.z,m.h].map(r2),c:[r2(G.cam.yaw%6.2832),r2(G.cam.pitch),G.cam.mode],hp:Math.round(m.hp),we:Math.round(m.weste||0),w:m.waffe,u:Math.round(G.uhr)};
  if(G.sender!=null)s.r=G.sender;if(G.marke)s.m=[r2(G.marke.x),r2(G.marke.z),txt(G.marke.n)||''];if(G.job||G.schicht)s.j=1;
  if(G.haft){s.haft=1;return s}if(G.sterne){s.s=[G.sterne,Math.round(G.hitze)];s.st=G.steck}
  if(m.tot){s.tot=m.art=='fest'?2:1;return s}
  if(m.fahrt||m.schw)s.f=1;                                               // Zug, Bus, Gondel, im Wasser: daneben an Land weitermachen
  if(c&&!c.wreck&&c.hp>0){s.i=1;s.a=wagen(c);if(CARS[c.kind].flug&&c.y>hoehe(c.x,c.z,c.y)+1.5)s.f=1}
  else if(c)s.f=1;
  else{let b=null,bd=200;for(const k of G.cars.values()){const e=hyp(k.x-m.x,k.z-m.z);if(k.own&&k.meins&&!k.drv&&!k.wreck&&k.hp>0&&!CARS[k.kind].flug&&!CARS[k.kind].boot&&e<bd){b=k;bd=e}}if(b)s.a=wagen(b)}
  return s}
// ---------- Ist die Stelle frei? ----------
const wand=(x,q,r,y)=>{let w=false;stoss(x,q,r,y,()=>w=true);return w};
const nass=(x,q,y)=>tiefe(x,q)>.6&&hoehe(x,q,y)<.1||!!grenze({x,z:q,y});
const andere=(x,q,r)=>{for(const s of G.spieler.values())if(s.da&&!s.tot&&hyp(s.x-x,s.z-q)<r+.6)return true;return false};
// Fremde Autos (nicht von diesem Gerät) blockieren, eigener Verkehr wird vorher weggeräumt
const autoDa=(x,q,r,ohne)=>{for(const c of G.cars.values())if(c!=ohne&&hyp(c.x-x,c.z-q)<r+c.L*.5)return true;return false};
const raeume=(x,q,r)=>{for(const c of[...G.cars.values()])if(c!=G.me.car&&!c.neu&&(c.own||c.frei)&&hyp(c.x-x,c.z-q)<r+c.L*.5){if(c.spot!=null)G.taken.set(c.spot,G.t);G.cars.delete(c.id)}};
function fussOk(x,y,q){const h=hoehe(x,q,y);return Math.abs(h-y)<1.2&&!wand(x,q,.22,h+.02)&&!nass(x,q,y)&&!andere(x,q,.5)}
function autoOk(k,x,y,q,h){const m=modell(k),r=Math.min(m.W*.45,1.1);if(CARS[k].boot){for(const o of[-.45,0,.45])if(tiefe(x+Math.sin(h)*m.L*o,q+Math.cos(h)*m.L*o)<.5||wand(x+Math.sin(h)*m.L*o,q+Math.cos(h)*m.L*o,r,y+.3))return false;return!andere(x,q,m.L*.5)&&!autoDa(x,q,m.L*.5)}
  for(const o of[-.4,-.2,0,.2,.4]){const X=x+Math.sin(h)*m.L*o,Q=q+Math.cos(h)*m.L*o;if(Math.abs(hoehe(X,Q,y+.3)-y)>1.3||wand(X,Q,r,y+.15)||nass(X,Q,y))return false}return!andere(x,q,m.L*.5)&&!autoDa(x,q,m.L*.5)}
// Nächster freier Platz unter freiem Himmel an einer Straße; k = Fahrzeugart oder null für zu Fuß
function platz(x,q,k){const L=[[x,q]],n=draussen(x,q)&&naechsteKante(x,q);if(n){const p=KA[n.k]?.p[n.i];if(p)L.push([p[0],p[1]])}
  for(const[ax,aq]of L){neuSofort(ax,aq);for(let i=0;i<420;i++){const a=i*2.4,d=1.2+i*.2,X=ax+Math.sin(a)*d,Q=aq+Math.cos(a)*d;if(draussen(X,Q)){const s=strasse(X,Q),b=s&&BREIT[KA[s.k].typ];if(!s||s.d>b+14||!k&&s.d<b+1)continue}else if(!imNetz(X,Q)||!k&&boden(X,Q)<.1)continue;
    const y0=boden(X,Q),y=boden(X,Q,y0+.5),h=(i%4)*Math.PI/2;if(!(k?autoOk(k,X,y,Q,h):fussOk(X,y,Q)&&!autoDa(X,Q,.4))||strahl(X,y+1.2,Q,0,1,0,40)<39)continue;return[X,y,Q,h]}}return null}
// ---------- Laden ----------
function stelle(a,p){const d=CARS[a.k],eig=!!a.e&&(G.me.stat.autos||['limousine']).includes(a.k),c=neuesAuto({kind:a.k,x:p[0],y:p[1],z:p[2],h:p[3],color:/^#[0-9a-f]{6}$/i.test(a.co)?a.co:undefined,extra:{meins:1,neu:1}});if(eig)alsEigen(c);
  c.hp=c.max*zu(a.hp,.07,1,1);if(z(a.t,0,1))c.tank=a.t;const i=KZL.indexOf(a.kz);if(i>=0){c.kz=a.kz;c.kzI=i}else kennzeichen(c);
  if(a.g){c.geklaut=G.t||.01;c.gemeldet=a.g==2?1:0;if(a.g==3)c.falsch=1;c.meldT=a.g==1?G.t+zu(a.gt,1,200,60):1e9}
  const q=obj(a.d);if(q&&!d.zwei&&!d.flug&&!d.boot&&c.hp<c.max){const b=(Array.isArray(q.b)?q.b:[]).filter(b=>Array.isArray(b)&&b.length==7&&b.every(v=>z(v,-9,9))).slice(0,18),f=(l,h)=>Object.fromEntries(['v','h','l','r'].map((n,i)=>[n,zu(l?.[i],0,h,0)]));c.dm={b,zo:f(q.z,1),s:f(q.s,2),li:zu(q.l,0,15,0)|0,loch:[],alt:1,ab:null}}
  return c}
// Liefert {n:Ort, i:im Auto, auto, job} oder null, dann startet man wie bisher am Startplatz
export function lade(s){s=obj(s);const m=G.me;if(!s||s.v!==1)return null;
  if(!G.netz&&z(s.u,0,1e9))G.uhrB=s.u-(G.uhrV||0);
  if(Array.isArray(s.m)&&welt(s.m[0],0,s.m[1]))G.marke={x:s.m[0],z:s.m[1],r:5,n:txt(s.m[2])||''};
  if(z(s.r,-1,30))G.sender=s.r|0;if(G.haft)return null;
  const ster=Array.isArray(s.s)&&z(s.s[0],1,5)?Math.min(G.kind?3:5,s.s[0]|0):0;
  // Festnahme oder Tod mitten im Neuladen: die Folgen bleiben
  if(s.tot==2){m.waffe='faust';for(const w in m.waffen)if(w!='faust'&&w!='schlaeger')delete m.waffen[w];G.haftStart(ster||1,{});return null}
  let P=Array.isArray(s.p)&&s.p.length==4&&welt(s.p[0],s.p[1],s.p[2])&&z(s.p[3],-1e4,1e4)?s.p:null,a=obj(s.a),frei=!s.f,o=null;
  if(s.tot==1||s.haft){const k=W.orte[s.haft?'revier':'klinik'];if(s.tot){m.geld-=Math.min(1000,Math.round(m.geld*.1));m.waffen={faust:{mag:1,res:0}};m.waffe='faust'}P=[k.x,.15,k.z,k.h||0];a=null}
  if(!P)return null;
  if(a&&!(typeof a.k=='string'&&Object.hasOwn(CARS,a.k)&&Array.isArray(a.p)&&welt(a.p[0],a.p[1],a.p[2])&&z(a.p[3],-1e4,1e4)))a=null;
  neuSofort(P[0],P[2]);let c=null,p=null;
  if(a&&s.i){const boot=CARS[a.k].boot;raeume(P[0],P[2],modell(a.k).L*.5+1);if(frei&&autoOk(a.k,...a.p))p=a.p;else if(!boot&&!(CARS[a.k].starr))p=platz(P[0],P[2],a.k);if(p){c=stelle(a,p);m.car=c;c.drv={t:'me'};c.lights=1;m.x=c.x;m.y=c.y;m.z=c.z;m.h=c.h}}
  if(!c){raeume(P[0],P[2],.8);p=frei&&!(a&&s.i)&&fussOk(P[0],P[1],P[2])?[P[0],hoehe(P[0],P[2],P[1]),P[2],P[3]]:platz(P[0],P[2],null);if(!p)return null;[m.x,m.y,m.z,m.h]=p;
    if(a&&!s.i){raeume(a.p[0],a.p[2],modell(a.k).L*.5);const q=autoOk(a.k,...a.p)&&hyp(a.p[0]-m.x,a.p[2]-m.z)<220?a.p:platz(m.x,m.z,a.k);if(q){c=stelle(a,q);c.hb=1}}}
  m.vy=m.v=0;m.schutz=G.t+3;
  if(!s.tot&&!s.haft){m.hp=zu(s.hp,1,100,100);m.weste=zu(s.we,0,100,0);if(!G.kind&&typeof s.w=='string'&&Object.hasOwn(m.waffen,s.w)&&WAFFEN[s.w])m.waffe=s.w;
    if(ster){const STUFE=[0,10,45,115,220,360],S=obj(s.st)||{};G.sterne=ster;G.hitze=zu(s.s[1],STUFE[ster],480,STUFE[ster]+1);G.unge=0;G.abT=0;G.letzte={x:m.x,z:m.z};G.steck={};if(obj(S.kleid))G.steck.kleid=S.kleid;if(obj(S.auto))G.steck.auto={...S.auto,id:c&&a&&S.auto.id===a.id?c.id:'weg'};if(typeof S.waffe=='string')G.steck.waffe=S.waffe;G.hud?.stern(ster,'Die Polizei sucht dich noch')}}
  const k=Array.isArray(s.c)?s.c:[];G.cam.yaw=zu(k[0],-7,7,m.h);G.cam.pitch=zu(k[1],-1.5,1.5,-.08);G.cam.mode=zu(k[2],0,2,0)|0;
  for(const q of G.cars.values())delete q.neu;
  // Mitspieler und ihre Autos kommen erst mit der ersten Nachricht: dann noch einmal nachsehen
  if(G.netz)setTimeout(()=>{if(m.tot||m.fahrt||m.steigt||G.haft)return;const k=m.car,r=k?k.L*.45:.3;let eng=andere(m.x,m.z,r);for(const c of G.cars.values())if(k&&c!=k&&!c.own&&hyp(c.x-k.x,c.z-k.z)<(c.L+k.L)*.3)eng=true;if(!eng||k&&CARS[k.kind].boot)return;const q=platz(m.x,m.z,k?.kind);if(q){const t=k||m;t.x=m.x=q[0];t.y=m.y=q[1];t.z=m.z=q[2];if(k)k.vx=k.vz=0}},1500);
  return{n:ortName(m.x,m.z)||'',i:!!m.car,auto:c,job:!!s.j,tot:s.tot==1}}
// ---------- Neu geladen? Dann ohne Startseite weiter ----------
const SK='ha-lauf';
export const laufMerken=o=>{try{o?sessionStorage.setItem(SK,JSON.stringify(o)):sessionStorage.removeItem(SK)}catch{}};
export function laufDa(){try{if(performance.getEntriesByType('navigation')[0]?.type!='reload')return null;const o=obj(JSON.parse(sessionStorage.getItem(SK)));if(!o)return null;const r=typeof o.r=='string'&&/^[a-z0-9-]{3,24}$/.test(o.r)?o.r:'';return o.o&&!r?null:{o:!!o.o,r,k:!!o.k}}catch{return null}}
