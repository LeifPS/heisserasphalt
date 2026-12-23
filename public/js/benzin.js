// Benzin: Verbrauch, Tankstellen, Kanister, Pannendienst. Ein voller Tank reicht gut 20 Minuten
import {G,cl,hyp,rnd} from './state.js';
import {CARS} from './models.js';
import {W} from './world.js';
import {vF} from './physik.js';
const VOLL=950,LITER=c=>CARS[c.kind].m>5?180:CARS[c.kind].zwei||CARS[c.kind].m<.6?16:Math.round(38+CARS[c.kind].m*12),PREIS=1.6,hat=c=>c&&!CARS[c.kind].flug&&!CARS[c.kind].boot&&c.kind!='panzer';
export const tankStand=c=>hat(c)?c.tank??(c.tank=c.auftrag?1:rnd(.45,1)):null;
let warn=0,ruf=0,an=null;
export function benzinSchritt(dt){const m=G.me,c=m?.car;if(ruf&&(!an||!G.cars.has(an.id)||an.wreck)){ruf=0;an=null}
  if(ruf&&(ruf-=dt)<=0){ruf=0;if(hyp(an.x-m.x,an.z-m.z)<40){an.tank=Math.max(an.tank,.35);G.ton?.kasse();G.hud.meldung('Pannendienst','Ein Drittel Tank ist drin. Gute Fahrt!',3)}else G.hud.meldung('Pannendienst','Niemand da, der Fahrer ist wieder weg.',3);an=null}
  if(!hat(c)){warn=0;return}const d=CARS[c.kind],t0=tankStand(c),v=Math.abs(vF(c)),last=c.th>0?.55+.75*Math.min(1,v/d.v):v>1?.45:.18;
  // Kräftige Motoren verbrauchen bis zu ein Drittel mehr
  c.tank=Math.max(0,t0-dt/VOLL*last*1.25*cl(.72+d.a/26,.85,1.34));
  if(c.tank<.15&&warn<1){warn=1;G.hud.meldung('Tank fast leer','Fahr zur nächsten Tankstelle, sie steht auf der Karte.',3.2)}if(c.tank>.2)warn=0;if(c.tank<=0){c.th=Math.min(0,c.th);if(warn<2){warn=2;c.lights=0;G.ton?.motorAus?.(c.x,c.z);G.hud.meldung('Tank leer','E: Pannendienst rufen, oder zu Fuß einen Kanister holen.',4)}}}
export const ohneSprit=c=>hat(c)&&c.tank<=0;
const naheTanke=(r=7)=>{const m=G.me;let b=null,d=r;for(const t of W.tanken||[]){const e=hyp(t.x-m.x,t.z-m.z);if(e<d){d=e;b=t}}return b};
const zahl=p=>{const m=G.me;if(m.geld<p){G.hud.meldung('Zu wenig Geld',`Das kostet ${p} $.`,2);return false}G.geld(-p);return true};
export function benzinAngebot(){const m=G.me,c=m.car;
  if(c){if(!hat(c))return null;const v=Math.abs(vF(c)),t=naheTanke(12);if(t&&v<1.2&&tankStand(c)<.97){const l=Math.ceil((1-c.tank)*LITER(c)),p=Math.ceil(l*PREIS);return{t:`Tanken: ${l} Liter für ${p} $`,j:1,halt:2.4,f:()=>{const q=Math.min(1,m.geld/p);if(q<.03){G.hud.meldung('Zu wenig Geld','',1.6);return}G.geld(-Math.ceil(p*q));c.tank+=(1-c.tank)*q;G.ton?.kasse();G.hud.meldung(q<1?'So viel, wie das Geld reicht':'Vollgetankt','',1.8)}}}
    if(c.tank<=0&&v<1.5)return ruf?{t:`Pannendienst kommt in ${Math.ceil(ruf)} s`,j:1,f:()=>{}}:{t:'Pannendienst rufen (90 $)',j:1,f:()=>{if(zahl(90)){ruf=14;an=c;G.hud.meldung('Pannendienst','Der Fahrer ist unterwegs. Bleib beim Auto.',3)}}};return null}
  const s=m.stat;if(naheTanke(9)&&!s.kanister)return{t:'Benzinkanister kaufen (25 $)',f:()=>{if(zahl(25)){s.kanister=1;G.ton?.kasse();G.hud.meldung('Kanister','Reicht für ein Viertel Tank. Stell dich damit an ein Auto.',3)}}};
  if(s.kanister)for(const k of G.cars.values()){if(!hat(k)||k.wreck||k.drv||!k.meins||tankStand(k)>.2||hyp(k.x-m.x,k.z-m.z)>k.L/2+1.6)continue;return{t:'Kanister einfüllen',halt:2,f:()=>{s.kanister=0;k.tank=Math.min(1,k.tank+.25);G.ton?.klick();G.hud.meldung('Eingefüllt','Ein Viertel Tank. Jetzt zur Tankstelle.',2.4)}}}
  return null}
