// Kindermodus: EIN Schalter (G.kind) über dem normalen Spiel. Es gibt keine zweite Fassung.
// Drei Ebenen, damit neue Inhalte ohne Zutun richtig sind:
// Regeln (Leif, 23.12.): Klauen und Polizei ja, Gewalt und Waffen nein. Höchstens 3 Sterne, die Polizei verfolgt und verhaftet nur (Gefängnis bleibt).
// 1. Grundregeln: keine Waffen, niemand wird verletzt, kein Auto explodiert, keine Bande (aktiviere() ersetzt die zentralen Funktionen in G)
// 2. Angebote (Taste E), Menüs und Kartenpunkte laufen durch passt(): Wortfilter plus Prüfung der Auftragsschritte
// 3. Ausnahmen von Hand: am Auftrag oder Angebot kinder:true (immer zeigen) oder kinder:false (nie zeigen)
import {G,hyp,rnd} from './state.js';
import {W} from './world.js';
import {heil} from './schaeden.js';
import {GRUPPEN} from './symbole.js';
const BOESE=/ausraub|\brauben|\braub|überf(all|äll)|waffe|schieß|schuss\b|munition|kopfgeld|kampfauftrag|\bbanden?\b|bandit|gangster|wilderer|leibw|spreng|\bcoup|casino|roulette|spielautomat|spielhalle|walzen|kapern|rauswerfen|polizist|panzer\b|sperrgebiet|\bwein|brauerei|nachtclub|club nebel|saloon|cantina|boxring|boxkampf|hier wird geschossen|schieber|tresor|ausschalten|töten|getötet|leiche/i;
const ARTEN_WEG=new Set(['waffen','plan','bank','kasse','fort','gang','bande','boxen','wein','schuss','j_kopf']);
const SCHRITTE=new Set(['kampf','stop','halt']);
const merk=new WeakMap();
// Auftrag aus einer Liste {n,b,art,coup,S()}: passt er? Schaut auch in seine Schritte
function auftragOk(o){if(o.kinder!=null)return o.kinder;if(merk.has(o))return merk.get(o);let ok=!o.coup&&!ARTEN_WEG.has(o.art)&&!BOESE.test(`${o.n||''} ${o.b||''} ${o.ende||''}`);if(ok&&typeof o.S=='function')try{ok=o.S().every(s=>!SCHRITTE.has(s.a)&&!BOESE.test(`${s.t||''} ${typeof s.e=='string'?s.e:''}`))}catch{}merk.set(o,ok);return ok}
// Alles mit Text: Angebot {t}, Menüeintrag {n,i}, Kartenpunkt {n,d,art,q}
export function passt(x){if(!G.kind||!x)return true;if(x.kinder!=null)return x.kinder;if(x.q&&!auftragOk(x.q))return false;if(x.art&&ARTEN_WEG.has(x.art))return false;return !BOESE.test([x.t,x.n,typeof x.i=='string'?x.i:'',x.d].filter(Boolean).join(' '))}
// Erstes passendes Angebot aus mehreren Quellen
export function erstes(...F){for(const f of F){const a=f();if(a&&passt(a))return a}return null}
export const erzwungen=()=>/[?&]kinder\b/.test(location.search);
const TIPPS=[['Autos schnappen','Geh zu einem geparkten Auto und drück E. Sieht dich jemand, kommt die Polizei.'],['Abhängen','Fahr aus dem Suchkreis und versteck dich, bis die Sterne weg sind. Umlackieren hilft.'],['Erwischt?','Bei einer Festnahme geht es ins Gefängnis. Sitz die Zeit ab oder finde einen Weg hinaus.'],['Neue Autos','Im Autohaus kannst du mit deinem Geld eigene Autos kaufen.'],['Ausflüge','Freizeitpark, Safari, Skigebiet und Ballonfahrt: alles auf der Karte (M).']];
let an=false,tipp=0,tippT=40,rep=0;
export function aktiviere(){if(an)return;an=true;G.kind=true;document.body.classList.add('kinder');const nix=()=>{};
  for(const n of['autoZerstoert','gibWaffe','gangWut','boom','schlafe','lahm','mord','wurfNetz','wurfBoom'])G[n]=nix;
  G.ichSchaden=nix;const ce=G.coupEv;G.coupEv=e=>{if(e.a=='villator')ce?.(e)};   // Überfälle zu mehreren aus, das Garagentor der Villen bleibt für alle gleich
  for(const k in GRUPPEN)if(GRUPPEN[k].n)GRUPPEN[k].n=GRUPPEN[k].n.replace(' und Überfälle','');
  // Fußgänger springen zur Seite, statt umgefahren zu werden
  G.pedSchaden=(p,d,von,kx=0,kz=0)=>{if(p.tot||p.liegt>G.t)return;const l=hyp(kx,kz)||1,s=(p.seed|0)&1?1:-1;p.x+=-kz/l*s*.9;p.z+=kx/l*s*.9;p.kvx=p.kvz=0;p.st='flucht';p.vor={x:p.x-kx,z:p.z-kz};p.bis=G.t+2.5};
  const h=G.hud,m0=h.meldung.bind(h),me0=h.menue.bind(h);h.meldung=(a,b,s)=>{if(!BOESE.test(a||''))m0(a,(b||'').split(/(?<=[.!?])\s+/).filter(t=>!BOESE.test(t)).join(' '),s)};
  h.menue=(t,u,l)=>me0(t,u,typeof l=='function'?()=>l().filter(passt):Array.isArray(l)?l.filter(passt):l);h.laden=nix;
  const m=G.me;m.waffen={faust:{mag:1,res:0}};m.waffe='faust';W.vitrinen.length=0;h.waffe?.()}
export function kinderSchritt(dt){if(!G.kind)return;const m=G.me,c=m.car;if(G.sterne>3)G.sterne=3;m.waffe='faust';m.hp=100;
  for(const p of G.peds.values())if(p.own){if(p.waffe)p.waffe=null;p.boese=0;if(p.st=='kampf'){p.st='geh';p.zx=null}}
  // Ein kaputtes Auto repariert sich nach ein paar Sekunden von selbst, aber nicht während einer Verfolgung
  if(c&&c.own&&!G.sterne&&c.hp<c.max*.1){if(!rep){rep=5;G.hud.meldung('Der Pannendienst kommt','Dein Auto ist gleich wieder wie neu.',3.5)}rep-=dt;if(rep<=0){rep=0;c.hp=c.max;c.boomT=0;c.minT=null;c.blink=0;c.platt=0;heil(c);G.ton?.jubel?.();G.hud.meldung('Repariert!','Weiter geht die Fahrt.',2.5)}}else rep=0;
  if((tippT-=dt)<0&&tipp<TIPPS.length&&!G.job&&!G.menu&&!G.sterne&&!G.haft){tippT=100;G.hud.meldung(...TIPPS[tipp++],6)}}
