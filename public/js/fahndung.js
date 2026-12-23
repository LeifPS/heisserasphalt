// Fahndung nach Beschreibung: Steckbrief (Kleidung, Auto, Waffe), Kennzeichen und Streifen, die Halter abfragen
import {G,cl,rnd,hyp,dist} from './state.js';
import {CARS,WAFFEN,KZL} from './models.js';
import {frei} from './world.js';
import {funk} from './taktik.js';
import {vF} from './physik.js';
G.steck={};let T0=0,scT=0;
// ---------- Kennzeichen ----------
const ZEI=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h};
export function kennzeichen(c){if(c.kz)return c.kz;if(CARS[c.kind].flug||c.kind=='panzer')return c.kz='ohne';c.kzI=ZEI(c.id)%KZL.length;return c.kz=KZL[c.kzI]}
// Wagen wurde gestohlen: Er bleibt es für immer. Wann es auffällt, hängt vom Besitzer ab
export function gestohlen(c,art){if(c.geklaut||G.kind)return;c.geklaut=G.t;c.meldT=G.t+(art=='raub'?rnd(16,26):art=='alarm'?rnd(12,20):art=='polizei'?4:rnd(70,170));kennzeichen(c)}
// Falsche Schilder: Die Anzeige läuft ins Leere, bei einer gründlichen Kontrolle fliegt es trotzdem auf
export function neueSchilder(c){const alt=c.kzI;do c.kzI=Math.random()*KZL.length|0;while(c.kzI==alt);c.kz=KZL[c.kzI];if(c.geklaut){c.gemeldet=0;c.falsch=1;c.meldT=1e9}}
// ---------- Steckbrief ----------
const klei=()=>{const l=G.meinLook();return{oben:l.oben,rumpf:l.rumpf,kopf:l.kopf}};
export const passt={kleid:()=>{const s=G.steck.kleid,l=G.meinLook();return!!s&&s.oben==l.oben&&s.rumpf==l.rumpf},auto:()=>{const s=G.steck.auto,c=G.me.car;return!!s&&!!c&&s.id==c.id&&s.color==c.color&&s.kz==kennzeichen(c)},waffe:()=>{const s=G.steck.waffe,w=G.me.waffe;return!!s&&s==w&&!G.me.car}};
export const bekannt=()=>{const S=G.steck;return!!(S.kleid||S.auto||S.waffe)};
// 0 = niemand erkennt dich, 1 = alles passt
export function erkennbar(){const S=G.steck,c=G.me.car;if(!bekannt())return .5;return cl(c?(passt.auto()?.75:0)+(passt.kleid()?.25:0):(passt.kleid()?.75:0)+(passt.waffe()?.35:0),0,1)}
// Jemand sieht dich genau: Merkmale aufnehmen
export function gesichtet(){const m=G.me,S=G.steck,c=m.car;S.kleid=klei();if(c)S.auto={id:c.id,kind:c.kind,color:c.color,kz:kennzeichen(c)};if(!c&&m.waffe!='faust')S.waffe=m.waffe}
export const steckWeg=()=>{G.steck={}};
// ---------- Streifen und Halterabfrage ----------
export function fahndungSchritt(dt){const m=G.me,c=m.car;
  for(const k of G.cars.values())if(k.own&&k.geklaut&&!k.gemeldet&&G.t>k.meldT){k.gemeldet=1;if(k==c)funk(`Gestohlen gemeldet: ${CARS[k.kind].n}, Kennzeichen ${kennzeichen(k)}.`,1)}
  if(!c||m.tot||G.sterne||c.y>3){scT=Math.max(0,scT-dt);G.scan=0;return}
  const zu=c.gemeldet||c.falsch;let wagen=null;if(zu||c.geklaut)for(const k of G.cars.values()){if(!k.ai?.streife||!k.drv||k.hp<=0)continue;const d=dist(k,m);if(d>30)continue;const S=Math.sin(k.h),K=Math.cos(k.h),q=((m.x-k.x)*S+(m.z-k.z)*K)/(d||1);if(q<-.35||!frei(k.x,k.y+1.3,k.z,m.x,m.y+1.2,m.z))continue;wagen=k;break}
  if(!wagen||wagen.ai.fertig==c.id){scT=Math.max(0,scT-dt*.7);G.scan=scT/2.6;return}
  if(scT==0)funk('Streife fragt dein Kennzeichen ab. Verschwinde aus ihrem Blick!',1);scT+=dt;G.scan=cl(scT/2.6,0,1);if(scT<2.6)return;scT=0;G.scan=0;wagen.ai.fertig=c.id;
  if(c.gemeldet||c.falsch&&Math.random()<.3){c.gemeldet=1;gesichtet();funk(`Treffer! ${CARS[c.kind].n}, ${c.kz}, gestohlen. Wir halten ihn an.`,1);G.verbrechen(25,c.falsch?'Falsches Kennzeichen erkannt':'Gestohlenes Auto erkannt',2,{laut:1})}else funk(c.falsch?'Kennzeichen unauffällig. Weiterfahren.':'Kennzeichen sauber, noch keine Anzeige.',1)}
// Blitzer lesen das Kennzeichen mit
export function blitzTreffer(c){if(c.gemeldet)G.verbrechen(20,'Blitzer erkennt gestohlenes Auto',1,{laut:1})}
// Neue Farbe und Schilder in der Lackiererei
export function umlackiert(c){neueSchilder(c)}
