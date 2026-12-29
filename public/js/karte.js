// Minikarte und große Karte: Orte sammeln, Untergrund zeichnen, Route, Legende, Hinweise an den Läden
import {passt} from './kinder.js';
import {SUCHKREIS} from './polizei.js';
import {SPERREN} from './taktik.js';
import {G,hyp,cl} from './state.js';
import {W,N,P,RA,knoten,boden,aussen,GEF} from './world.js';
import {kacheln,rechne,formen,stufe} from './gelaende.js';
import {karteGross} from './umland.js';
import {KN,KA,LINIEN_B,TORE,BREIT,zst,zEnde,kosten,naechster,naechsteKante,draussen,vorort,strasse,ortBei,kueste} from './land.js';
import {JOBS} from './jobs.js';
import {GESCH} from './inhalt.js';
import {LINIEN} from './bus.js';
import {vF} from './physik.js';
import {naviWeg,naviRest,naviArt} from './navi.js';import {plan,linie,richtung,farbe,halte} from './oepnv.js';
import {strassenName,STRASSEN} from './strassen.js';
import {CARS} from './models.js';
import {GRUPPEN,symbol,symbolBild,nadel} from './symbole.js';
const $=i=>document.getElementById(i),MEER='#235d73',ruhig=matchMedia('(prefers-reduced-motion:reduce)');
export const weite=d=>d<995?`${Math.max(10,Math.round(d/10)*10)} m`:`${(d/1000).toFixed(1).replace('.',',')} km`;
// ---------- Arten von Orten: n = Name in der Legende, g = Gruppe, p = Vorrang (klein = wichtig), ab = erst ab diesem Maßstab (Bildpunkte je Meter) ----------
export const ARTEN={
  waffen:{n:'Waffenladen',d:'Waffen, Munition und Schutzwesten',g:'laden',p:1},
  kleid:{n:'Kleidung',d:'Neues Outfit, damit dich niemand wiedererkennt',g:'laden',p:3},
  lack:{n:'Tuning-Werkstatt',d:'Eigene Autos umbauen und abholen, andere umlackieren',g:'laden',p:2},
  garage:{n:'Autoankauf',d:'Hier verkaufst du Autos',g:'laden',p:3},
  autohaus:{n:'Autohaus',d:'Autos kaufen und kostenlos wieder abholen',g:'laden',p:3},
  klinik:{n:'Klinik',d:'Hier kommst du nach einem K.o. wieder zu dir',g:'laden',p:2},
  story:{n:'Geschichte',d:'Hier geht es mit der Geschichte weiter',g:'auftrag',p:0},
  tauch:{n:'Tauchplatz',d:'',g:'frei',p:4},
  gebiet:{n:'Gebiet',d:'',g:'auftrag',p:2},
  plan:{n:'Planungstisch',d:'Große Überfälle vorbereiten und starten',g:'auftrag',p:1},
  bank:{n:'Stadtbank',d:'Der große Tresor. Vorbereitung am Planungstisch',g:'auftrag',p:2},
  kasse:{n:'Kasse',d:'Lässt sich ausrauben. Der Alarm läuft sofort',g:'auftrag',p:8,ab:.4},
  haus:{n:'Geschäft',d:'',g:'haus',p:6,ab:.25},
  zuhause:{n:'Wohnhaus',d:'',g:'haus',p:3},
  bhf:{n:'Bahnhof',d:'Hier halten die Züge',g:'verkehr',p:2},
  halt:{n:'Bushaltestelle',d:'',g:'verkehr',p:7,ab:.4},
  flughafen:{n:'Flughafen',d:'Hubschrauber und Rollfeld',g:'verkehr',p:3},
  fort:{n:'Sperrgebiet',d:'Militärgelände, streng bewacht',g:'gefahr',p:3},
  tanke:{n:'Tankstelle',d:'Tanken und Kanister kaufen',g:'laden',p:4},
  stelle:{n:'Stellenbörse',d:'Zwölf feste Jobs, von Taxi bis Zugbegleiter',g:'auftrag',p:1},
  revier:{n:'Polizeiwache',d:'Hier wimmelt es von Streifen',g:'gefahr',p:5,ab:.2},
  gang:{n:'Revier der KS 99',d:'Bewaffnete Bande, hält zusammen',g:'gefahr',p:5,ab:.3},
  blitzer:{n:'Blitzer',d:'Fester Blitzer an der Straße',g:'gefahr',p:9,ab:.3},
  gipfel:{n:'Sternwarte',d:'Höchster Punkt der Karte',g:'frei',p:4},
  burg:{n:'Burg',d:'Ruine mit Aussicht',g:'frei',p:4},
  angel:{n:'Angeln',g:'frei',p:5},berg:{n:'Bergrennen',g:'frei',p:4},schirm:{n:'Fallschirm',g:'frei',p:5},schuss:{n:'Schießstand',g:'frei',p:5},schlepp:{n:'Abschleppdienst',g:'frei',p:5},sprung:{n:'Sprungschanze',g:'frei',p:6},boot:{n:'Boote',g:'frei',p:4},
  boxen:{n:'Boxring',g:'frei',p:4},laster:{n:'Fracht und Lieferung',g:'auftrag',p:3},wein:{n:'Weinlieferung',g:'auftrag',p:3},rallye:{n:'Rallye',g:'auftrag',p:3},regatta:{n:'Bootsrennen',g:'auftrag',p:3},gold:{n:'Goldsuche',g:'frei',p:4},bande:{n:'Kampfauftrag',g:'auftrag',p:3},tacho:{n:'Rekordfahrt',g:'frei',p:4},luft:{n:'Luftrennen',g:'auftrag',p:3},post:{n:'Eilpost',g:'auftrag',p:3},tour:{n:'Stadtführung',g:'auftrag',p:3},panne:{n:'Pannenhilfe',g:'auftrag',p:3},foto:{n:'Fotomotiv',d:'Mach ein Foto für den Reiseführer',g:'frei',p:7,ab:.12},
  knast:{n:'Gefängnis',d:'JVA Felsgrund, Haftzeit oder Ausbruch',g:'gefahr',p:3},
  scheune:{n:'Scheunenfund',g:'frei',p:4},drift:{n:'Driftzone',g:'frei',p:5},tempofalle:{n:'Tempofalle',g:'frei',p:5},aussicht:{n:'Aussichtspunkt',g:'frei',p:5},wahrzeichen:{n:'Wahrzeichen',g:'frei',p:5},l_essen:{n:'Essen und Trinken',g:'laden',p:8,ab:.35},l_shop:{n:'Laden',g:'laden',p:8,ab:.35},l_mode:{n:'Mode und Friseur',g:'laden',p:8,ab:.35},l_zoo:{n:'Zoohandlung',g:'laden',p:6,ab:.12},l_spiel:{n:'Spiel und Spaß',g:'laden',p:7,ab:.3},feuerwehr:{n:'Feuerwehreinsatz',g:'auftrag',p:4},eisw:{n:'Eiswagen',g:'auftrag',p:4},tierr:{n:'Tierrettung',g:'auftrag',p:4},sternj:{n:'Sternenjagd',g:'frei',p:4},fest:{n:'Stadtfest',g:'frei',p:1},
  ort:{n:'Sehenswertes',g:'frei',p:7,ab:.1}};
for(const k in JOBS)ARTEN['j_'+k]={n:JOBS[k].n,d:JOBS[k].b||'Eine Buslinie nach Fahrplan fahren',g:'auftrag',p:2,job:1};
export const artBild=(a,eigen)=>{const q=GRUPPEN[ARTEN[a]?.g]||GRUPPEN.frei;return symbol(a,q.f,q.s,eigen)};
const artUrl=a=>{const q=GRUPPEN[ARTEN[a]?.g]||GRUPPEN.frei;return symbolBild(a,q.f,q.s)};
// Alle Orte der Karte. Neue Einträge in W.alle, JOBS, GESCH, G.freizeit [{o,n,art,d}] und G.kartenOrte [{x,z,n,d,art}] tauchen von selbst auf
let liste=[],listeT=-9;
export function orte(neu){if(!neu&&G.t-listeT<1&&G.t>=listeT)return liste;listeT=G.t;const O=W.orte,L=[],da=(art,o,n,d,x)=>{if(o&&Number.isFinite(o.x)&&Number.isFinite(o.z)){const A=ARTEN[art]||(ARTEN[art]={n:n||'Ort',g:'frei',p:6});if(!passt({art,n:n||A.n,d:d||A.d,q:x?.q,kinder:x?.kinder}))return;L.push({art,o,x:o.x,z:o.z,y:o.y,n:n||A.n,d:d||A.d||A.n,g:A.g,p:A.p,ab:A.ab||0,...x})}};
  for(const[k,a,n]of[['laden','waffen','Waffen Krause'],['kleidung','kleid','Modehaus'],['lack','lack'],['garage','garage'],['klinik','klinik'],['revier','revier']])for(const o of W.alle[k]||[])da(a,o,n);
  da('autohaus',O.autohaus);da('plan',O.plan);da('bank',O.tresor);da('flughafen',O.flughafen);da('fort',O.fort,'Fort Kessel');da('gipfel',O.gipfel,'Sternwarte Hochkopf');da('burg',O.burg,'Burg Altenstein');for(const k of['gang1','gang2','gang3'])da('gang',O[k]);da('knast',O.gefaengnis,'JVA Felsgrund');for(const t of W.tanken)da('tanke',t,'Tankstelle');for(const p of W.stellen||[])da('stelle',p,p.n);for(const l of W.liegen)da('boot',{x:l.x,z:l.z},'Anleger '+l.n,'Hier liegen Boote',{p:6,ab:.12});
  for(const k in JOBS){if(!ARTEN['j_'+k])ARTEN['j_'+k]={n:JOBS[k].n,d:JOBS[k].b,g:'auftrag',p:2,job:1};da('j_'+k,O[JOBS[k].o],0,0,{job:1})}
  const b=G.me?.stat.besitz||[];for(const k in GESCH){const q=GESCH[k],hat=b.includes(k);da('haus',O[k],q.n,hat?q.e?`Gehört dir, ${q.e} $ pro Minute`:'Gehört dir':`${q.p.toLocaleString('de-DE')} $${q.e?`, bringt ${q.e} $ pro Minute`:', eigenes Zuhause'}`,{eigen:hat,preis:hat?'':`${q.p.toLocaleString('de-DE')} $`})}
  for(const q of G.haeuser?.()||[])da('zuhause',q,q.n,q.d,{eigen:q.eigen,preis:q.preis,p:q.eigen?1:3});
  for(const o of W.kassen)da('kasse',o);for(const s of W.bhf||[])da('bhf',s,s.t==s.n?'Bahnhof '+s.n:s.t,(s.L||[]).map(l=>l.n).join(', '));for(const h of W.halte||[])da('halt',{x:h.sx,z:h.sz},'Haltestelle '+h.n,h.L.map(i=>`Linie ${LINIEN[i].nr}`).join(', '));for(const q of W.blitzer||[])da('blitzer',{x:q.px??q.x,z:q.pz??q.z},0,q.max?`Erlaubt sind ${q.max} km/h`:0);
  for(const f of[...(Array.isArray(G.freizeit)?G.freizeit:[]),...(Array.isArray(G.kartenOrte)?G.kartenOrte:[])])da(f.art||'ort',typeof f.o=='string'?O[f.o]:f.o||f,f.n,f.d,(f.q||f.kinder!=null)&&{q:f.q,kinder:f.kinder});for(const q of W.orteWest||[])da('ort',q,q.n);
  return liste=L}
// Kurzer Name der Gegend: Ort, Straße oder Stadtteil
export function ortName(x,z){const n=strassenName(x,z);if(n){const v=draussen(x,z)&&vorort(x,z,20);return v?n+', '+v.n:n}if(draussen(x,z)){const v=vorort(x,z,20);if(v)return v.n;if(kueste(x,z)>45){const s=strasse(x,z);return s&&s.d<BREIT[KA[s.k].typ]+2&&KA[s.k].name||'Auf See'}for(const[k,r,n]of[['fort',110,'Fort Kessel'],['gipfel',90,'Hochkopf'],['burg',70,'Burg Altenstein'],['heide',130,'Flugplatz Heide']]){const o=W.orte[k];if(o&&hyp(o.x-x,o.z-z)<r)return n}for(const q of W.orteWest||[])if(hyp(q.x-x,q.z-z)<(q.r||50))return q.n;
    const s=strasse(x,z),k=s&&s.d<BREIT[KA[s.k].typ]+4?KA[s.k]:null,o=ortBei(x,z),bei=o.v&&o.d<700?' bei '+o.v.n:'';if(k?.name)return k.name;if(k?.nr)return k.nr;if(k?.typ=='renn')return'Nordheide-Ring';if(k?.typ=='rampe')return'Auffahrt'+bei;return(k?'Landstraße':'Umland')+bei}
  if(hyp(x-GEF.x,z-GEF.z)<150)return'Felsgrund';if(aussen(x,z)>58)return'Auf See';if(x>RA+75||z>RA+45)return'Küstenwiese';if(z<-RA)return'Flughafen';return x>235?'Strandviertel':z>195?'Hafenviertel':z<-150?'Nordstadt':x<-150?'Weststadt':'Innenstadt'}
// ---------- Route ----------
let routeL=0;const routeJetzt=()=>{routeL=naviRest();return naviWeg()};
// ---------- Untergrund ----------
let GK;const NAMEN=[],KB=[];
// Gelände einmal malen lassen. Die Ortsnamen darin werden abgefangen und später scharf und ohne Überlappung gesetzt
function bereite(){const q=CanvasRenderingContext2D.prototype,f=q.fillText,s=q.strokeText,T=[];try{q.strokeText=()=>{};q.fillText=function(t,x,z){if(t)T.push([t,x,z,parseFloat(/([\d.]+)px/.exec(this.font)?.[1])||20])};GK=karteGross()}finally{q.fillText=f;q.strokeText=s}
  for(const[t,x,z,h]of T){const g=h/GK.f/1.35;NAMEN.push({t,x:x/GK.f+GK.ox-GK.S,z:z/GK.f+GK.oz-GK.S,a:/^[AB] \d+$/.test(t)?3:g>40?0:g>31?1:2})}NAMEN.sort((a,b)=>a.a-b.a);
  // Farben beruhigen, damit Straßen und Symbole hervortreten
  for(const c of[GK.cv]){const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.fillStyle='rgba(14,40,46,.25)';g.fillRect(0,0,c.width,c.height)}
  for(const k of KA){const p=new Path2D();let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;k.p.forEach(q=>{p.lineTo(q[0],q[1]);x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])});KB.push({p,t:k.typ,x0:x0-20,x1:x1+20,z0:z0-20,z1:z1+20})}
  const p=new Path2D(),a=knoten(0),b=knoten(N);for(let i=0;i<=N;i++){const v=knoten(i);p.moveTo(a,v);p.lineTo(b,v);p.moveTo(v,a);p.lineTo(v,b)}KB.push({p,t:'ort',x0:a-9,x1:b+9,z0:a-9,z1:b+9})}
/* alle Strecken in einem Pfad, gemeinsame Stücke nur einmal */const gleis=()=>{const p=new Path2D();for(const l of LINIEN_B){let an=0;for(let j=1;j<l.p.length;j++){if(l.f[j-1]==1){an=0;continue}if(!an)p.moveTo(...l.p[j-1]);an=1;p.lineTo(...l.p[j])}}return p};let GP=null,BP=null;
// Ausschnitt in Weltkoordinaten (g ist schon so eingestellt); f = Bildpunkte je Meter wie auf dem Bildschirm
function grund(g,x0,z0,x1,z1,f,o){g.drawImage(GK.cv,GK.ox-GK.S,GK.oz-GK.S,2*GK.S,2*GK.S);let fehlt=0;
  if(f*(o.dp||1)>.42){fehlt=kacheln(g,x0,z0,x1,z1,stufe(f*(o.dp||1)));formen(g,x0,z0,x1,z1,f);g.fillStyle='rgba(14,40,46,.25)';g.fillRect(x0,z0,x1-x0,z1-z0)}
  g.lineJoin=g.lineCap='round';const L=KB.filter(k=>k.x1>x0&&k.x0<x1&&k.z1>z0&&k.z0<z1),zug=(t,w,px,c)=>{g.strokeStyle=c;g.lineWidth=Math.max(w,px/f);for(const k of L)if(k.t==t)g.stroke(k.p)};
  const D='#22303a',klein=f>.17;if(klein)zug('ort',13,2.6,D);zug('land',13,3.4,D);if(klein)zug('rampe',11,2.6,D);zug('renn',17,3.4,D);zug('bahn',28,5.6,D);if(klein)zug('ort',8.5,1.5,'#dfe5e6');zug('land',8.5,1.9,'#ffe08a');if(klein)zug('rampe',7,1.5,'#ffb765');zug('renn',12,2,'#e2675c');zug('bahn',23,3.8,'#ff9d3c');if(f>.3)zug('bahn',2.6,1,'#8a4a12');if(f>1.3){g.lineCap='butt';g.setLineDash([3.2,4.2]);zug('ort',.35,.8,'#8d9298');zug('land',.35,.8,'#a8863a');g.setLineDash([]);g.lineCap='round'}
  if(o.bahn){GP??=gleis();g.lineCap='butt';const s=Math.max(13,7/f);for(const[c,w,px,da]of[['#15181c',8,5,[]],['#15181c',5.8,3.6,[]],['#ffffff',3.4,2,[s,s]]]){g.strokeStyle=c;g.lineWidth=Math.max(w,px/f);g.setLineDash(da);g.stroke(GP)}g.setLineDash([])}
  if(o.bus){BP??=LINIEN.map(l=>{const p=new Path2D();l.p.forEach(q=>p.lineTo(q.x,q.z));p.closePath();return p});g.lineCap='round';BP.forEach((p,i)=>{const v=(i-(BP.length-1)/2)*2.2/f;g.save();g.translate(v,v);g.strokeStyle='#0b2329';g.lineWidth=4.6/f;g.stroke(p);g.strokeStyle=LINIEN[i].f;g.lineWidth=2.8/f;g.stroke(p);g.restore()})}return fehlt}
// ---------- Bewegliches: Route, Polizei ----------
const pfeil=(g,x,y,w,s)=>{g.save();g.translate(x,y);g.rotate(w);g.scale(s,s);g.fillStyle='#fff';g.strokeStyle='#08191e';g.lineWidth=3;g.lineJoin='round';g.beginPath();g.moveTo(0,-12);g.lineTo(8.5,9);g.lineTo(0,4.5);g.lineTo(-8.5,9);g.closePath();g.stroke();g.fill();g.restore()};
const winkel=h=>Math.atan2(Math.sin(h),-Math.cos(h));
function unten(g,X,u,f){const L=routeJetzt();if(G.sterne&&!G.gesehen&&G.unge>1.2&&G.letzte){const[x,y]=X(G.letzte.x,G.letzte.z);g.fillStyle='rgba(255,81,54,.1)';g.strokeStyle='#ff6a50';g.lineWidth=1.8*u;g.setLineDash([6*u,4*u]);g.beginPath();g.arc(x,y,SUCHKREIS[G.sterne]*f,0,7);g.fill();g.stroke();g.setLineDash([])}
  if(L){g.lineJoin=g.lineCap='round';g.beginPath();L.forEach((p,i)=>{const q=i?p:[G.me.x,G.me.z];g.lineTo(...X(q[0],q[1]))});g.strokeStyle='#4a0f3a';g.lineWidth=6*u;g.stroke();g.strokeStyle='#ff62cb';g.lineWidth=3.6*u;g.stroke()}}
function lebend(g,X,rot,u,R,c){const m=G.me,an=(G.t*3|0)&1,fern=[];
  for(const q of SPERREN)if(!q.weg){const[x,y]=X(q.x,q.z);if(!R||hyp(x-c,y-c)<R)g.drawImage(symbol('sperre',GRUPPEN.gefahr.f,'r'),x-9*u,y-9*u,18*u,18*u)}
  for(const p of G.peds.values())if((p.typ=='cop'||p.typ=='swat')&&!p.tot){const[x,y]=X(p.x,p.z);if(R&&hyp(x-c,y-c)>R)continue;g.fillStyle='#08191e';g.beginPath();g.arc(x,y,3.6*u,0,7);g.fill();g.fillStyle='#6db1ff';g.beginPath();g.arc(x,y,2.5*u,0,7);g.fill()}
  for(const p of G.cars.values()){if(!(p.ai?.pol==1&&!p.wreck||!p.own&&p.siren))continue;const[x,y]=X(p.x,p.z),d=hyp(x-c,y-c);if(R&&d>R){fern.push([d,Math.atan2(y-c,x-c),p]);continue}if(CARS[p.kind].flug){g.drawImage(symbol('j_flug',an?'#6db1ff':'#ff6a6a','o'),x-10*u,y-10*u,20*u,20*u);continue}
    g.save();g.translate(x,y);g.rotate(winkel(p.h)+rot);const s=p.kind=='panzer'?1.35:1;g.scale(u*s,u*s);g.fillStyle='#08191e';g.beginPath();g.roundRect(-5.4,-8.4,10.8,16.8,3.4);g.fill();g.fillStyle='#f4f8ff';g.beginPath();g.roundRect(-3.9,-6.9,7.8,13.8,2.2);g.fill();g.fillStyle=an?'#2f7bff':'#ff3030';g.fillRect(-3.9,-2,3.9,4.2);g.fillStyle=an?'#ff3030':'#2f7bff';g.fillRect(0,-2,3.9,4.2);g.restore()}
  // Polizei außerhalb der Minikarte: höchstens vier Pfeile am Rand
  if(R&&G.sterne){fern.sort((a,b)=>a[0]-b[0]);const W=[];for(const[,w]of fern){if(W.length>3)break;if(W.some(v=>Math.abs(Math.atan2(Math.sin(v-w),Math.cos(v-w)))<.3))continue;W.push(w);g.save();g.translate(c+Math.cos(w)*(R-4*u),c+Math.sin(w)*(R-4*u));g.rotate(w);g.fillStyle=an?'#4a8cff':'#ff4a4a';g.strokeStyle='#fff';g.lineWidth=1.6*u;g.lineJoin='round';g.beginPath();g.moveTo(6*u,0);g.lineTo(-4*u,6*u);g.lineTo(-4*u,-6*u);g.closePath();g.stroke();g.fill();g.restore()}}
  // Mitspieler stehen nur mit Peilsender auf der Karte (peilsender.js). Minikarte: Pfeil am Rand, große Karte: Name
  for(const s of G.peil?.()||[]){let[x,y]=X(s.x,s.z);const d=hyp(x-c,y-c),weg=R&&d>R-8*u,w=Math.atan2(y-c,x-c),q=ruhig.matches?.5:(G.t*.8+s.id*.3)%1;if(weg){x=c+Math.cos(w)*(R-9*u);y=c+Math.sin(w)*(R-9*u)}
    g.save();g.globalAlpha=(1-q)*.8;g.strokeStyle=s.farbe;g.lineWidth=2*u;g.beginPath();g.arc(x,y,(6+q*9)*u,0,7);g.stroke();g.globalAlpha=1;g.translate(x,y);g.rotate(weg?w+Math.PI/2:winkel(s.h||0)+rot);g.scale(u*.72,u*.72);g.fillStyle=s.farbe;g.strokeStyle='#08191e';g.lineWidth=3;g.lineJoin='round';g.beginPath();if(weg){g.moveTo(0,-11);g.lineTo(9,7);g.lineTo(-9,7)}else{g.moveTo(0,-12);g.lineTo(8.5,9);g.lineTo(0,4.5);g.lineTo(-8.5,9)}g.closePath();g.stroke();g.fill();g.restore();
    if(!R){g.font='700 14px "Barlow Semi Condensed",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=4;g.strokeStyle='#08191eee';g.strokeText(s.name,x,y+20);g.fillStyle=s.farbe;g.fillText(s.name,x,y+20)}}
}
// ---------- Eigenes Auto: merken, wo es steht. Entfernte Autos räumt das Spiel weg, beim Zurückkommen steht deins wieder da ----------
let mein=null;
function meinAuto(){const m=G.me,c=m.car;if(c){if(!CARS[c.kind].pol)mein={c,x:c.x,z:c.z};return null}if(!mein)for(const q of G.cars.values())if(q.meins&&q.own&&!q.drv){mein={c:q,x:q.x,z:q.z};break}if(!mein)return null;const q=mein.c,d=hyp(mein.x-m.x,mein.z-m.z);
  if(G.cars.has(q.id)){if(q.wreck||q.hp<=0||q.drv||!q.own){mein=null;return null}mein.x=q.x;mein.z=q.z;mein.weg=0}else if(mein.weg||d>140){mein.weg=1;if(d<135){let frei=true;for(const o of G.cars.values())if(hyp(o.x-mein.x,o.z-mein.z)<4.5)frei=false;if(!frei){mein=null;return null}q.vx=q.vz=0;G.cars.set(q.id,q);mein.weg=0}}else mein=null;return mein}
// ---------- Karte ----------
export function macheKarte(hud){bereite();const mini=$('mini'),mg=mini.getContext('2d'),gk=$('gk'),gg=gk.getContext('2d'),hk=document.createElement('canvas');hk.width=hk.height=1980;
  const HK=330,HS=3;let tx=1e9,tz=0,hf=0,hT=0,vor=0,mf=2,mu=2,mT=0,oT=0;const lies=()=>{try{return JSON.parse(localStorage.getItem('ha-karte'))||{}}catch{return{}}},O={aus:[],bus:false,bahn:true,...lies()},merke=()=>{try{localStorage.setItem('ha-karte',JSON.stringify(O))}catch{}};
  const mass=()=>{const b=Math.round(222*cl(devicePixelRatio||1,2,3));if(mini.width!=b)mini.width=mini.height=b;mu=cl(mini.width/(mini.clientWidth||222),2,3)};addEventListener('resize',()=>{mass();groesse()});
  // ----- Minikarte -----
  function pufferMal(){const g=hk.getContext('2d');g.setTransform(1,0,0,1,0,0);g.fillStyle=MEER;g.fillRect(0,0,hk.width,hk.width);g.setTransform(HS,0,0,HS,(HK-tx)*HS,(HK-tz)*HS);hf=grund(g,tx-HK,tz-HK,tx+HK,tz+HK,HS,{bahn:1})}
  function miniMal(dt){const m=G.me,w=mini.width,c=w/2,R=c-20,v=m.car?Math.abs(vF(m.car)):m.fahrt?22:0,hoch=m.car&&CARS[m.car.kind].flug&&m.car.y>12,z=hoch?.85:cl(2.7-v*.05,1,2.7);mf+=(z-mf)*(ruhig.matches?1:1-Math.exp(-dt*1.6));const f=mf*mu/2,y=G.cam.yaw,rot=-Math.atan2(Math.sin(y),-Math.cos(y)),S=Math.sin(rot),C=Math.cos(rot),X=(x,z)=>{const a=x-m.x,b=z-m.z;return[c+(a*C-b*S)*f,c+(a*S+b*C)*f]};
    // Puffer neu malen, wenn der Rand naht; fehlende Kacheln vorher und nachher häppchenweise rechnen
    {const e=Math.max(Math.abs(m.x-tx),Math.abs(m.z-tz)),gr=HK-R/f-6,neu=e>gr;if(!neu&&e>gr*.45&&!hf){if(!vor||rechne(5))vor=1+kacheln(null,m.x-HK,m.z-HK,m.x+HK,m.z+HK,2)}else if(hf&&!neu){rechne(6);if(!kacheln(null,tx-HK,tz-HK,tx+HK,tz+HK,2))pufferMal()}if(neu){tx=m.x;tz=m.z;vor=0;hT=5;pufferMal()}}
    mg.clearRect(0,0,w,w);mg.save();mg.beginPath();mg.arc(c,c,R,0,7);mg.clip();mg.fillStyle=MEER;mg.fillRect(0,0,w,w);mg.save();mg.translate(c,c);mg.rotate(rot);mg.scale(f,f);mg.drawImage(hk,tx-HK-m.x,tz-HK-m.z,2*HK,2*HK);mg.restore();
    unten(mg,X,mu,f);
    // Orte in Reichweite, wichtige zuerst; was sich überlappt, bleibt weg
    const L=orte(),r=R/f,jagd=G.sterne>0,amRand=(x,z)=>{const[a,b]=X(x,z),d=hyp(a-c,b-c)||1,l=R-6*mu;return d<l?[a,b,0]:[c+(a-c)/d*l,c+(b-c)/d*l,1]},auto=meinAuto(),zi=G.ziel||G.marke,zp=zi&&amRand(zi.x,zi.z),ap=auto&&hyp(auto.x-m.x,auto.z-m.z)>5&&amRand(auto.x,auto.z),B=[];if(zp?.[2])B.push(zp);if(ap)B.push(ap);const A=[],gr=21*mu,passt=(x,y,q)=>B.every(b=>hyp(b[0]-x,b[1]-y)>q);for(const o of L){if(G.job&&(o.job||o.art=='plan'))continue;if(jagd&&!(o.g=='laden'||o.g=='gefahr'))continue;const d=hyp(o.x-m.x,o.z-m.z);if(d>r+8/f||o.ab&&d>Math.min(r,o.p>6?85:120))continue;if(o.art=='ort')continue;A.push(o)}
    A.sort((a,b)=>a.p-b.p);for(const o of A){const[x,y]=X(o.x,o.z),k=o.p>6?.82:1;if(!passt(x,y,gr*.92))continue;B.push([x,y]);const d=hyp(x-c,y-c);mg.globalAlpha=d>R-8*mu?.55:1;mg.drawImage(artBild(o.art,o.eigen),x-gr*k/2,y-gr*k/2,gr*k,gr*k)}mg.globalAlpha=1;lebend(mg,X,rot,mu,R,c);mg.restore();
    // Rahmen und Norden
    mg.lineWidth=11;mg.strokeStyle='#0b2a30';mg.beginPath();mg.arc(c,c,R+5,0,7);mg.stroke();mg.lineWidth=2.5;mg.strokeStyle='#fff1d666';mg.beginPath();mg.arc(c,c,R+11,0,7);mg.stroke();
    const nx=c+S*(R+4),ny=c-C*(R+4);mg.fillStyle='#fff1d6';mg.strokeStyle='#0b2a30';mg.lineWidth=2*mu;mg.beginPath();mg.arc(nx,ny,7.4*mu,0,7);mg.stroke();mg.fill();mg.fillStyle='#b3261a';mg.font=`800 ${10.5*mu}px "Barlow Semi Condensed",Arial,sans-serif`;mg.textAlign='center';mg.textBaseline='middle';mg.fillText('N',nx,ny+.6*mu);
    // Rand: Ziel, eigenes Auto und die nächsten wichtigen Läden
    const E=[[nx,ny],...B.filter(b=>hyp(b[0]-c,b[1]-c)>R-26*mu&&b!=ap&&b!=zp)];if(zp?.[2])E.push(zp);if(ap&&(!zp||hyp(zp[0]-ap[0],zp[1]-ap[1])>15*mu)){E.push(ap);const s=(ap[2]?18:20)*mu;mg.drawImage(symbol('auto','#fff1d6','o'),ap[0]-s/2,ap[1]-s/2,s,s)}
    if(!hoch){const wunsch=jagd?m.car?['lack','kleid']:['kleid','lack','waffen']:m.hp<45?['klinik','waffen','lack']:m.car&&m.car.hp<m.car.max*.6?['lack','waffen','garage']:['waffen','lack','kleid','klinik','autohaus'];let n=0;for(const a of wunsch){if(n>=3)break;let b=null,bd=950;for(const o of L)if(o.art==a){const d=hyp(o.x-m.x,o.z-m.z);if(d<bd){bd=d;b=o}}if(!b||bd<r)continue;const q=amRand(b.x,b.z);if(E.some(e=>hyp(e[0]-q[0],e[1]-q[1])<20*mu))continue;E.push(q);n++;const s=17*mu;mg.drawImage(artBild(a),q[0]-s/2,q[1]-s/2,s,s)}}
    if(zp){if(zp[2]){const w=Math.atan2(zp[1]-c,zp[0]-c);mg.save();mg.translate(zp[0],zp[1]);mg.rotate(w);mg.fillStyle='#ff4fc3';mg.strokeStyle='#fff';mg.lineWidth=1.8*mu;mg.lineJoin='round';mg.beginPath();mg.moveTo(9*mu,0);mg.lineTo(-5*mu,7.5*mu);mg.lineTo(-2*mu,0);mg.lineTo(-5*mu,-7.5*mu);mg.closePath();mg.stroke();mg.fill();mg.restore()}else nadel(mg,zp[0],zp[1],24*mu)}
    const mh=m.car?m.car.h:m.h;pfeil(mg,c,c,winkel(mh)+rot,mu*.95)}
  // Schriftzug darunter
  const mo=$('mort'),ml=$('mlad'),setz=(e,t)=>{if(e.textContent!=t)e.textContent=t};
  function schrift(){const m=G.me,z=G.ziel||G.marke;setz(mo.firstElementChild,ortName(m.x,m.z));routeJetzt();setz(mo.lastElementChild,z?'Ziel '+weite(routeL||hyp(z.x-m.x,z.z-m.z)):'');
    let b=null,bd=m.car?210:130;for(const o of orte()){if(G.job&&(o.job||o.art=='plan')||o.art=='ort'||o.art=='blitzer')continue;const d=hyp(o.x-m.x,o.z-m.z),q=d*(o.p>5?1.7:1);if(q<bd){bd=q;b=o;b.e=d}}ml.classList.toggle('an',!!b);if(b){const u=artUrl(b.art);if(ml.firstElementChild.getAttribute('src')!=u)ml.firstElementChild.src=u;setz(ml.children[1],b.n);setz(ml.children[2],b.e<12?'hier':weite(b.e))}}
  // ----- Schilder in der Welt -----
  const nb=$('namen'),el=[];
  function schilder(){let n=0;const m=G.me,c=G.cam;if(!G.menu&&!m.tot&&!G.zielt){const w=m.car?75:48,L=[];for(const o of orte()){if(o.p>7||o.art=='gang'||o.art=='ort'||G.job&&(o.job||o.art=='plan')||o.art=='halt'&&m.car)continue;const d=hyp(o.x-m.x,o.z-m.z);if(d<(o.art=='halt'?22:w)&&d>1.2)L.push([d,o])}L.sort((a,b)=>a[0]-b[0]);const da=[];
      for(const[d,o]of L){if(n>3)break;const y=(o.y??boden(o.x,o.z))+(o.art=='halt'?4.1:o.g=='laden'?5.3:3.7),p=G.E.project(o.x,y,o.z);if(!p||p[0]<.02||p[0]>.98||p[1]<.04||p[1]>.9)continue;if(da.some(q=>Math.abs(q[0]-p[0])<.13&&Math.abs(q[1]-p[1])<.075))continue;da.push(p);let e=el[n];if(!e){e=el[n]=document.createElement('div');e.className='os';e.innerHTML='<img alt=""><span><b></b><small></small></span>';nb.append(e)}n++;e.hidden=false;e.style.left=p[0]*100+'%';e.style.top=p[1]*100+'%';e.style.opacity=cl((w-d)/14,.15,1).toFixed(2);const u=artUrl(o.art);if(e.firstChild.getAttribute('src')!=u)e.firstChild.src=u;const a=ARTEN[o.art].n,t=o.art=='haus'?o.eigen?'gehört dir':o.preis:o.art=='halt'?o.d:a!=o.n&&!o.n.includes(a)?a:'';setz(e.lastChild.firstChild,o.n.replace('Haltestelle ',''));setz(e.lastChild.lastChild,t)}}
    for(let i=n;i<el.length;i++)el[i].hidden=true}
  // ----- Große Karte -----
  const A={x:0,z:0,h:500},Z={x:0,z:0,h:500};// Fertiges Bild (hv = sein Ausschnitt) und das nächste, das im Hintergrund entsteht. Gezeigt wird nur, was vollständig ist
  let hv=null,altB=null,altV=null,blend=1,ruhT=0,letzt='';const RD=.16,ausschnitt=()=>{const f=f0(Z),w=bw/f,h=bh/f;return{x0:Z.x-w*(.5+RD),z0:Z.z-h*(.5+RD),x1:Z.x+w*(.5+RD),z1:Z.z+h*(.5+RD),f,k:O.bus+'|'+O.bahn+'|'+bw+'|'+bh}};
  const passtNoch=(v,t)=>v&&v.k==t.k&&Math.abs(v.f/t.f-1)<.02&&v.x0<=Z.x-bw/2/t.f+1&&v.x1>=Z.x+bw/2/t.f-1&&v.z0<=Z.z-bh/2/t.f+1&&v.z1>=Z.z+bh/2/t.f-1;
  function hintergrund(dt){const t=ausschnitt(),key=[t.f.toFixed(4),t.x0|0,t.z0|0,t.k].join();ruhT=key==letzt?ruhT+dt:0;letzt=key;if(passtNoch(hv,t))return;if(hv&&ruhT<.05&&Math.abs(hv.f/t.f-1)<.02&&zieh)return;
    if(t.f*dp>.42&&kacheln(null,t.x0,t.z0,t.x1,t.z1,stufe(t.f*dp))){rechne(9);if(kacheln(null,t.x0,t.z0,t.x1,t.z1,stufe(t.f*dp)))return}
    const n=altB||document.createElement('canvas'),w=Math.round((t.x1-t.x0)*t.f*dp),h=Math.round((t.z1-t.z0)*t.f*dp);if(n.width!=w||n.height!=h){n.width=w;n.height=h}const g=n.getContext('2d');g.setTransform(1,0,0,1,0,0);g.fillStyle=MEER;g.fillRect(0,0,w,h);const q=t.f*dp;g.setTransform(q,0,0,q,-t.x0*q,-t.z0*q);grund(g,t.x0,t.z0,t.x1,t.z1,t.f,{...O,dp});altB=hb;altV=hv;hb=n;hv=t;blend=altV?0:1;lT=0}
  const legBild=(g,c,v,X,f)=>{const[x,y]=X(v.x0,v.z0);g.drawImage(c,x,y,(v.x1-v.x0)*f,(v.z1-v.z0)*f)};let hb=null,bw=1,bh=1,dp=1,lT=0,punkte=[],hell=null,maus=null,schwebt=null,zieh=null;
  const f0=(q=A)=>Math.min(bw,bh)/(2*q.h),halt=q=>{q.h=cl(q.h,70,GK.S);const f=f0(q),a=bw/2/f,b=bh/2/f,k=(v,o,h)=>h<GK.S?cl(v,o-GK.S+h,o+GK.S-h):o;q.x=k(q.x,GK.ox,a);q.z=k(q.z,GK.oz,b)};
  function groesse(){if(G.menu!='karte')return;const r=gk.parentElement.getBoundingClientRect();bw=Math.max(200,Math.round(r.width));bh=Math.max(160,Math.round(r.height));dp=Math.min(2,devicePixelRatio||1);gk.width=bw*dp;gk.height=bh*dp;halt(Z);halt(A)}
  const zeigAuf=(x,z,h)=>{Z.x=x;Z.z=z;if(h)Z.h=h;halt(Z)};
  function mal(dt=.05){const g=gg,m=G.me,k=ruhig.matches?1:1-Math.exp(-dt*13),alt=A.x+A.z+A.h;for(const q of['x','z','h']){A[q]+=(Z[q]-A[q])*k;if(Math.abs(Z[q]-A[q])<A.h*.0008)A[q]=Z[q]}hintergrund(dt);lT-=dt;if(alt==A.x+A.z+A.h&&lT>0&&blend>=1)return;lT=.05;
    const f=f0(),x0=A.x-bw/2/f,z0=A.z-bh/2/f,X=(x,z)=>[(x-x0)*f,(z-z0)*f],fz=f0(Z),zx=Z.x-bw/2/fz,zz=Z.z-bh/2/fz,XZ=(x,z)=>[(x-zx)*fz,(z-zz)*fz];
    g.setTransform(dp,0,0,dp,0,0);g.globalAlpha=1;g.fillStyle=MEER;g.fillRect(0,0,bw,bh);g.imageSmoothingQuality='high';legBild(g,GK.cv,{x0:GK.ox-GK.S,z0:GK.oz-GK.S,x1:GK.ox+GK.S,z1:GK.oz+GK.S},X,f);
    if(blend<1&&altB&&altV)legBild(g,altB,altV,X,f);if(hv){blend=Math.min(1,blend+dt*7);g.globalAlpha=blend;legBild(g,hb,hv,X,f);g.globalAlpha=1}unten(g,X,1,f);
    const F=[],frei=(x,y,w,h)=>F.every(q=>x+w/2<q[0]||x-w/2>q[2]||y+h/2<q[1]||y-h/2>q[3]),nimm=(x,y,w,h)=>F.push([x-w/2,y-h/2,x+w/2,y+h/2]),drin=(x,y,r=0)=>x>-r&&y>-r&&x<bw+r&&y<bh+r;
    const L=orte().filter(o=>!O.aus.includes(o.g)&&(o.art==hell||fz>=o.ab)).sort((a,b)=>(b.art==hell)-(a.art==hell)||a.p-b.p),s0=fz<.2?21:fz<.6?25:28;punkte=[];
    for(const o of L){const[x,y]=XZ(o.x,o.z);if(!drin(x,y,bw*.2))continue;const s=o.p>6?s0*.8:s0;let v=null;for(const q of punkte)if(hyp(q.x-x,q.y-y)<(q.s+s)*.4){v=q;break}if(v){v.mehr.push(o);continue}punkte.push({o,x,y,s,mehr:[]})}
    // Ortsnamen weichen Symbolen nach oben oder unten aus; Symbolnamen kommen danach
    const T=[];g.textAlign='center';g.textBaseline='middle';for(const q of NAMEN){if(q.a==1&&fz<.09||q.a==2&&fz<.22||q.a==3&&fz<.1)continue;const wz=q.t=='Asterburg'&&fz<.4?-560:q.z;let[x,y]=XZ(q.x,wz);const s=q.a==0?17:q.a==1?14.5:q.a==3?11.5:13;g.font=`700 ${s}px "Barlow Semi Condensed",Arial,sans-serif`;const w=g.measureText(q.t).width+(q.a==3?9:4),h=s+(q.a==3?5:3);if(!drin(x,y,bw*.15))continue;
      const zu=v=>punkte.reduce((n,p)=>n+(Math.abs(p.x-x)<w/2+p.s/2&&Math.abs(p.y-y-v)<h/2+p.s/2-2?1:0),0);let b=null,bn=99;for(const v of q.a==3?[0]:[0,-11,-20,11,-30,24,36]){if(!frei(x,y+v,w,h))continue;const n=zu(v);if(n<bn){bn=n;b=v}if(!n)break}if(b==null||q.a==2&&bn)continue;y+=b;nimm(x,y,w,h);T.push([q,q.x,wz,s,w,h,b])}
    // Beschriftung der Symbole ebenfalls am Ziel auswählen, dann alles an die augenblickliche Stelle setzen
    const SN=[];if(fz>.62){for(const q of punkte)nimm(q.x,q.y,q.s,q.s);g.font='600 13px "Barlow Semi Condensed",Arial,sans-serif';for(const q of punkte){if(q.o.p>6&&fz<1.1||T.some(t=>t[0].t==q.o.n))continue;const t=q.o.n.replace('Haltestelle ',''),w=g.measureText(t).width+4;let y=q.s/2+9;if(!frei(q.x,q.y+y,w,14)){y=-y;if(!frei(q.x,q.y+y,w,14))continue}nimm(q.x,q.y+y,w,14);SN.push([q,t,y])}}
    for(const q of punkte){const[x,y]=X(q.o.x,q.o.z);q.x=x;q.y=y}
    // Straßennamen entlang der Straße, erst wenn man nah genug dran ist
    if(fz>.85){g.font='600 12.5px "Barlow Semi Condensed",Arial,sans-serif';g.lineJoin='round';for(const t of STRASSEN){const[x0,y0]=XZ(t.x,t.z);if(!drin(x0,y0,0))continue;const w=g.measureText(t.n).width+8,q=Math.abs(Math.sin(t.w)),c=Math.abs(Math.cos(t.w)),bw_=w*c+14*q,bh_=w*q+14*c;if(!frei(x0,y0,bw_,bh_))continue;nimm(x0,y0,bw_,bh_);const[x,y]=X(t.x,t.z);g.save();g.translate(x,y);g.rotate(t.w>1.5?-Math.PI/2:t.w);g.strokeStyle='#1b2a33';g.lineWidth=3.5;g.strokeText(t.n,0,0);g.fillStyle='#fff';g.fillText(t.n,0,0);g.restore()}}
    const zi=G.ziel,ma=G.marke;for(const q of[...punkte].reverse()){const s=q.s*(q.o==schwebt?.o?1.2:1);if(q.o.art==hell||q.o==schwebt?.o){g.fillStyle='#ffffff55';g.beginPath();g.arc(q.x,q.y,s*.5+5,0,7);g.fill()}g.globalAlpha=hell&&q.o.art!=hell?.35:1;g.drawImage(artBild(q.o.art,q.o.eigen),q.x-s/2,q.y-s/2,s,s);if(q.mehr.length&&q.mehr.some(o=>o.p<7)){const n=q.mehr.filter(o=>o.p<7).length;g.fillStyle='#08191e';g.beginPath();g.arc(q.x+s*.42,q.y-s*.42,7.5,0,7);g.fill();g.fillStyle='#fff1d6';g.font='700 10.5px "Barlow Semi Condensed",Arial,sans-serif';g.fillText('+'+n,q.x+s*.42,q.y-s*.42+.5)}g.globalAlpha=1}
    for(const[q,wx,wz,s,w,h,vb]of T){let[x,y]=X(wx,wz);y+=vb;g.font=`700 ${s}px "Barlow Semi Condensed",Arial,sans-serif`;if(q.a==3){g.fillStyle='#fff';g.beginPath();g.roundRect(x-w/2-1.2,y-h/2-1.2,w+2.4,h+2.4,4.4);g.fill();g.fillStyle='#1557b0';g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,3.4);g.fill();g.fillStyle='#fff'}else{g.lineJoin='round';g.lineWidth=4;g.strokeStyle='#08191ee6';g.strokeText(q.t,x,y);g.fillStyle=q.a==2?'#d5e6e4':'#fff1d6'}g.fillText(q.t,x,y+(q.a==3?.5:0))}
    if(SN.length){g.font='600 13px "Barlow Semi Condensed",Arial,sans-serif';g.lineWidth=3.6;for(const[q,t,y]of SN){g.strokeStyle='#08191eee';g.strokeText(t,q.x,q.y+y);g.fillStyle='#fff';g.fillText(t,q.x,q.y+y)}}
    if(O.bus)LINIEN.forEach((l,i)=>{let n=0;for(const j of l.halt){const p=l.p[j];if(p.bus==null||(n++)%3!=(i%3))continue;const[x,y]=X((p.x+l.p[(j+12)%l.p.length].x)/2,(p.z+l.p[(j+12)%l.p.length].z)/2);if(!drin(x,y)||!frei(x,y,17,17))continue;nimm(x,y,17,17);g.fillStyle='#fff';g.beginPath();g.arc(x,y,8.6,0,7);g.fill();g.fillStyle=l.f;g.beginPath();g.arc(x,y,7.2,0,7);g.fill();g.fillStyle='#fff';g.font='700 11px "Barlow Semi Condensed",Arial,sans-serif';g.fillText(l.nr,x,y+.5)}});
    lebend(g,X,0,1,0,0);const au=meinAuto();if(au){const[x,y]=X(au.x,au.z);g.drawImage(symbol('auto','#fff1d6','o'),x-12,y-12,24,24)}for(const z of[ma,zi])if(z)nadel(g,...X(z.x,z.z),34);
    {const[x,y]=X(m.x,m.z);if(!ruhig.matches){const q=G.t*.7%1;g.strokeStyle=`rgba(255,255,255,${(1-q)*.8})`;g.lineWidth=2;g.beginPath();g.arc(x,y,12+q*16,0,7);g.stroke()}pfeil(g,x,y,winkel(m.car?m.car.h:m.h),1.15)}
    // Maßstab
    {let b=2000;for(const q of[1000,500,200,100,50])if(b*f>bw*.22)b=q;g.fillStyle='#08191ecc';g.beginPath();g.roundRect(10,bh-32,b*f+20,24,6);g.fill();g.strokeStyle='#fff1d6';g.lineWidth=2;g.beginPath();g.moveTo(20,bh-17);g.lineTo(20,bh-13);g.lineTo(20+b*f,bh-13);g.lineTo(20+b*f,bh-17);g.stroke();g.fillStyle='#fff1d6';g.font='600 11px "Barlow Semi Condensed",Arial,sans-serif';g.fillText(b<1000?b+' m':b/1000+' km',20+b*f/2,bh-22)}
    tipp()}
  // Tooltip am Symbol unter der Maus
  const tp=$('ktip');
  function tipp(){const q=maus&&!zieh?.bewegt?punkte.filter(q=>hyp(q.x-maus[0],q.y-maus[1])<q.s*.62).sort((a,b)=>hyp(a.x-maus[0],a.y-maus[1])-hyp(b.x-maus[0],b.y-maus[1]))[0]:null;if(q?.o!=schwebt?.o)lT=0;schwebt=q||null;gk.style.cursor=zieh?.bewegt?'grabbing':q?'pointer':'grab';tp.classList.toggle('an',!!q);if(!q)return;const o=q.o,a=ARTEN[o.art];setz(tp.children[0],o.n);setz(tp.children[1],a.n!=o.n&&!o.n.includes(a.n)?`${a.n}. ${o.d}`:o.d);setz(tp.children[2],`${weite(hyp(o.x-G.me.x,o.z-G.me.z))} entfernt, ${ortName(o.x,o.z)}`);setz(tp.children[3],q.mehr.length?`Daneben: ${[...new Set(q.mehr.map(o=>o.n))].slice(0,4).join(', ')}`:'');const w=tp.offsetWidth,h=tp.offsetHeight;tp.style.left=cl(q.x-w/2,6,Math.max(6,bw-w-6))+'px';tp.style.top=(q.y-q.s/2-h-8<4?q.y+q.s/2+10:q.y-q.s/2-h-8)+'px'}
  const marke=(o,n)=>{G.marke=o&&{x:o.x,z:o.z,r:5,n:n||''};lT=0;zielText();legendeText()};
  function zielText(){const e=$('kziel'),z=G.marke;e.hidden=!z;if(z)setz(e.firstElementChild,`Ziel: ${z.n||ortName(z.x,z.z)}`)}
  // Umschalter Auto / Bus und Bahn, dazu der Reiseplan als Liste
  const kp=$('kplan');let kpK='';const artZeig=()=>{for(const b of $('kart').children)b.setAttribute('aria-pressed',b.dataset.a==naviArt())};for(const b of $('kart').children)b.onclick=()=>{naviArt(b.dataset.a);artZeig();lT=0};artZeig();
  function reiseplan(){const z=G.ziel||G.marke,o=naviArt()=='oeffi',P=o&&!G.me.car?plan():null,mn=s=>Math.max(1,Math.round(s/60))+' Min.';let Z=[];if(o&&!z)Z=[['kopf','Klick auf die Karte und such dir ein Ziel aus.']];else if(o&&G.me.car)Z=[['kopf','Steig aus, dann zeige ich dir Bus und Bahn.']];else if(P){Z=[['kopf',`Ankunft in ${mn(P.an-G.uhr)}${P.preis?`, Fahrkarten ${P.preis} $`:''}`]];P.L.forEach((l,i)=>{const f=i<P.i?' fertig':'';Z.push(l.art=='geh'?['geh'+f,'Zu Fuß',l.ende?'zum Ziel':'bis '+l.nach.n,weite(l.d),'']:['fahrt'+f,linie(l),l.nach.n,`ab ${l.von.n} Richtung ${richtung(l)}, ${halte(l.n)}`,farbe(l)])})}
    const k=JSON.stringify(Z);if(k==kpK)return;kpK=k;kp.classList.toggle('an',!!Z.length);if(!Z.length)return;kp.textContent='';for(const[c,a,b,d,f]of Z){const e=document.createElement('li');e.className=c;if(c=='kopf')e.textContent=a;else{const q=['b','span','small'].map(t=>document.createElement(t));q[0].textContent=a;q[1].textContent=b;q[2].textContent=d;if(f)q[0].style.setProperty('--f',f);e.append(...q)}kp.append(e)}}
  setInterval(()=>{if(!$('karte').hidden){artZeig();reiseplan()}},300);
  const stelle=e=>{const b=gk.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]},welt=([a,b],q=A)=>{const f=f0(q);return{x:q.x+(a-bw/2)/f,z:q.z+(b-bh/2)/f}},zoom=(k,p=[bw/2,bh/2])=>{const w=welt(p,Z);Z.h=cl(Z.h*k,70,GK.S);const f=f0(Z);Z.x=w.x-(p[0]-bw/2)/f;Z.z=w.z-(p[1]-bh/2)/f;halt(Z)};
  gk.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.25:.8,stelle(e))},{passive:false});
  gk.addEventListener('pointerdown',e=>{if(e.button)return;const p=stelle(e);maus=p;zieh={p,x:Z.x,z:Z.z,bewegt:0};try{gk.setPointerCapture(e.pointerId)}catch{}});
  gk.addEventListener('pointermove',e=>{maus=stelle(e);if(zieh){const a=maus[0]-zieh.p[0],b=maus[1]-zieh.p[1];if(hyp(a,b)>5)zieh.bewegt=1;if(zieh.bewegt){const f=f0(Z);Z.x=zieh.x-a/f;Z.z=zieh.z-b/f;halt(Z);A.x=Z.x;A.z=Z.z;lT=0}}tipp()});
  gk.addEventListener('pointerup',e=>{const q=zieh;zieh=null;if(!q||q.bewegt){tipp();return}maus=stelle(e);tipp();const z=G.marke;if(schwebt){const o=schwebt.o;marke(z&&hyp(z.x-o.x,z.z-o.z)<1?null:o,o.n)}else{const w=welt(maus);marke(z&&hyp(z.x-w.x,z.z-w.z)*f0()<14?null:w)}});
  gk.addEventListener('pointercancel',()=>{zieh=null});gk.addEventListener('pointerleave',()=>{if(!zieh){maus=null;tipp()}});
  $('kplus').onclick=()=>zoom(.7);$('kminus').onclick=()=>zoom(1.42);$('kich').onclick=()=>zeigAuf(G.me.x,G.me.z,Math.min(Z.h,480));$('kalles').onclick=()=>zeigAuf(GK.ox,GK.oz,GK.S);$('kweg').onclick=()=>marke(null);
  // ----- Legende -----
  const kl=$('kleg');let zeilen=[],lk='';const naechstes=a=>{let b=null,d=1e9;for(const o of orte())if(o.art==a){const e=hyp(o.x-G.me.x,o.z-G.me.z);if(e<d&&e>6){d=e;b=o}}return b&&{o:b,d}};
  function legende(){const arten=new Map();for(const o of orte(1)){const a=arten.get(o.g)||arten.set(o.g,[]).get(o.g);if(!a.includes(o.art))a.push(o.art)}const key=JSON.stringify([...arten])+O.aus;if(key!=lk){lk=key;kl.textContent='';zeilen=[];
      const knopf=(k,h,f)=>{const b=document.createElement('button');b.type='button';b.className=k;b.innerHTML=h;b.onclick=f;return b},schalter=(n,k)=>{const b=knopf('ks','<i></i><span></span>',()=>{O[k]=!O[k];b.setAttribute('aria-pressed',O[k]);merke();lT=0});b.children[1].textContent=n;b.setAttribute('aria-pressed',!!O[k]);return b};
      for(const g in GRUPPEN){const L=arten.get(g);if(!L)continue;const s=document.createElement('section'),an=!O.aus.includes(g),h=knopf('kg','<i></i><span></span><small></small>',()=>{O.aus=O.aus.includes(g)?O.aus.filter(q=>q!=g):[...O.aus,g];merke();legende();lT=0;[...kl.querySelectorAll('.kg')].find(b=>b.dataset.g==g)?.focus()});h.dataset.g=g;h.style.setProperty('--f',GRUPPEN[g].f);h.setAttribute('aria-pressed',an);h.title=an?'Gruppe ausblenden':'Gruppe einblenden';h.children[1].textContent=GRUPPEN[g].n;h.children[2].textContent=an?'an':'aus';s.append(h);if(!an){s.className='aus';kl.append(s);continue}
        for(const a of L){const b=knopf('ke','<img alt=""><span></span><small></small>',()=>{const q=naechstes(a);if(!q)return;marke(q.o,q.o.n);zeigAuf((q.o.x+G.me.x)/2,(q.o.z+G.me.z)/2,Math.max(170,Math.max(Math.abs(q.o.x-G.me.x)*bh/Math.max(bw,bh),Math.abs(q.o.z-G.me.z))*.72))});b.firstChild.src=artUrl(a);b.children[1].textContent=ARTEN[a].n;b.title=`Ziel auf den nächsten Ort setzen: ${ARTEN[a].n}`;b.onmouseenter=b.onfocus=()=>{hell=a;lT=0};b.onmouseleave=b.onblur=()=>{hell=null;lT=0};s.append(b);zeilen.push([a,b.children[2],b])}
        if(g=='verkehr')s.append(schalter('Bahnstrecke','bahn'),schalter('Buslinien','bus'));kl.append(s)}
      const s=document.createElement('section');s.className='fest';s.innerHTML='<div></div>'.repeat(4+LINIEN_B.length);[[symbolBild('auto','#fff1d6','o'),'Dein Auto'],[null,'Autobahn','#ff9d3c'],[null,'Landstraße','#ffe08a'],[null,'Bahnstrecke','repeating-linear-gradient(90deg,#15181c 0 5px,#fff 5px 10px)'],...LINIEN_B.map(l=>[null,`${l.n} ${l.weg}`])].forEach(([u,t,f],i)=>{const e=document.createElement(u?'img':'i');u?(e.src=u,e.alt=''):f?e.style.background=f:e.style.visibility='hidden';s.children[i].append(e,t)});kl.append(s)}legendeText()}
  function legendeText(){for(const[a,e,b]of zeilen){const q=naechstes(a);setz(e,q?weite(q.d):'hier');b.classList.toggle('z',!!(G.marke&&q&&hyp(G.marke.x-q.o.x,G.marke.z-q.o.z)<1))}}
  mass();
  return{
    auf(){G.menu='karte';const d=draussen(G.me.x,G.me.z);document.exitPointerLock?.();$('karte').hidden=false;maus=schwebt=hell=zieh=null;legende();zielText();groesse();zeigAuf(d?G.me.x:-150,d?G.me.z:-100,d?800:480);Object.assign(A,Z);A.h=ruhig.matches?Z.h:Z.h*1.18;halt(A);lT=0;mal(.001)},
    mal(){lT=0;mal(.001)},
    schritt(dt){const z=G.marke;if(z&&hyp(z.x-G.me.x,z.z-G.me.z)<9&&G.menu!='karte')G.marke=null;if(G.menu=='karte'){mal(dt);oT-=dt;if(oT<0){oT=1;legendeText()}}else{mT-=dt;if(mT<0){miniMal(.045-mT);mT=.045}oT-=dt;if(oT<0){oT=.3;schrift()}}schilder()},
    A,Z,O,zoom,zeigAuf,halt:()=>halt(Z),marke,legende,orte,punkte:()=>punkte,neu(){tx=1e9}}}
