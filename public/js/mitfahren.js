// Bei Mitspielern einsteigen, wenn sie es erlauben. Ereignis k:'mit': frag (an den Fahrer), ja/nein (an den Fragenden),
// sitz/raus (an alle, damit jeder sieht, wer wo sitzt), weg (Fahrer setzt Mitfahrer ab).
import {G,hyp} from './state.js';
import {CARS} from './models.js';
import {hoehe,stoss} from './world.js';
import {IMMER} from './neuleben.js';
import {APPS} from './handy.js';
import './online.js';
const sag=(a,b='',s=3)=>G.hud.meldung(a,b,s),ev=(a,x)=>G.netz?.ev({k:'mit',a,...x}),name=id=>G.spieler.get(id)?.name||'Jemand';
export const plaetze=c=>{const d=CARS[c.kind];return c.kind=='panzer'||d.boot?0:d.zwei||d.flug||c.L<4.6?1:3};
// Sitz p (1 = Beifahrer, 2 und 3 = hinten) in Wagen-Koordinaten; s = Fahrersitz des Modells
export const sitzPlatz=(c,s,p)=>CARS[c.kind].zwei?[0,s[1]+.05,s[2]-.5]:p==1?[-s[0],s[1],s[2]]:[p==2?s[0]:-s[0],s[1],s[2]-.95];
const drin=id=>[...G.spieler.values()].filter(s=>s.mit?.f==id);
const freierSitz=(c,id)=>{for(let p=1;p<=plaetze(c);p++)if(!drin(id).some(s=>s.mit.p==p))return p;return 0};
// ---------- Fragen (Mitfahrer) ----------
let offen=null;
export function frage(c){const wer=c.owner;if(!G.spieler.has(wer))return;if(offen&&G.t<offen.bis)return sag('Schon gefragt',`Warte auf ${name(offen.an)}.`,2);offen={an:wer,c:c.id,bis:G.t+13};ev('frag',{to:wer,c:c.id});sag('Anfrage gesendet',`${name(wer)} muss dich erst reinlassen.`,3)}
// Angebot am fremden Auto, in dem jemand sitzt
export function mitAngebot(c){const s=G.spieler.get(c.owner);if(!s||c.drv?.t!='rp'||!plaetze(c))return null;const a={t:`Bei ${s.name} mitfahren`,kinder:true,f:()=>frage(c)};
  if(!G.kind&&!G.famMit?.(c.owner)){a.f2=()=>G.einsteigen(c);a.t2='F: rauswerfen';a.mitF=1}return a}
function steigEin(c,fahrer,p){const m=G.me;const raus=()=>{if(m.fahrt!=F)return;m.fahrt=null;const S=Math.sin(c.h),K=Math.cos(c.h),q=c.W/2+.7;let x=c.x,z=c.z,h=0;
    for(const l of p==2?[q,-q]:[-q,q]){const X=c.x+K*l,Z=c.z-S*l;let frei=true;stoss(X,Z,.34,c.y||0,()=>frei=false);if(frei){x=X;z=Z;break}}
    h=hoehe(x,z,(c.y||0)+.5);m.x=x;m.z=z;m.y=Math.max(h,CARS[c.kind].flug?c.y||0:h);m.vy=0;m.mx=m.mz=0;m.h=c.h;ev('raus',{});G.ton?.tuer(x,z)};
  const F={mit:fahrer,p,k:c,fehlt:0,
    schritt(){const s=G.spieler.get(fahrer),k=G.cars.get(c.id);F.fehlt=s&&s.car==c.id?0:F.fehlt||G.t;
      if(!s||k!=c||c.wreck||c.hp<=0||c.owner!=fahrer||F.fehlt&&G.t-F.fehlt>.8){raus();sag('Fahrt vorbei','Du bist ausgestiegen.',2);return}
      m.x=c.x;m.z=c.z;m.y=c.y||0;m.h=c.h;m.v=0;m.vy=0;if((F.sT??0)<G.t){F.sT=G.t+1.5;ev('sitz',{f:fahrer,p})}},
    raus(){return{t:'Aussteigen',kinder:true,f:raus}},ende:raus};
  m.fahrt=F;m.schirm=0;ev('sitz',{f:fahrer,p});G.ton?.tuer(c.x,c.z);sag(`Du fährst bei ${name(fahrer)} mit`,G.touch?'Zum Aussteigen tippen.':'Aussteigen mit F.',3)}
// ---------- Antworten (Fahrer) ----------
let bitte=null;
function antworte(ja){const b=bitte;bitte=null;if(!b||!G.spieler.has(b.von))return;const c=G.me.car,s=G.spieler.get(b.von),p=ja&&c&&c.id==b.c?freierSitz(c,G.pid):0;
  if(!p)return ev('nein',{to:b.von,voll:ja?1:0});s.mit={f:G.pid,p,t:G.t};ev('ja',{to:b.von,c:c.id,p});sag(`${s.name} fährt mit`,'',2)}
{const alt=G.mpAng;G.mpAng=()=>{if(bitte){if(G.t>bitte.bis||!G.me.car||!G.spieler.has(bitte.von))antworte(false);else return{t:`${name(bitte.von)} mitfahren lassen`,kinder:true,j:1,f:()=>antworte(true)}}return alt?.()||null}}
G.mitEv=(m,s)=>{if(!s)return;
  if(m.a=='frag'){const c=G.me.car;if(!c||c.id!==m.c||!freierSitz(c,G.pid))return ev('nein',{to:m.von,voll:1});if(bitte&&bitte.von!=m.von)return ev('nein',{to:m.von});
    bitte={von:m.von,c:m.c,bis:G.t+12};G.ton?.tor?.();sag(`${s.name} möchte mitfahren`,G.touch?'Tippe unten, um ihn reinzulassen.':'E drücken, um ihn reinzulassen. Sonst passiert nichts.',5)}
  else if(m.a=='ja'||m.a=='nein'){if(!offen||offen.an!==m.von)return;const o=offen;offen=null;if(m.a=='nein')return sag(m.voll?'Kein Platz':'Nicht erlaubt',m.voll?'Der Wagen ist voll oder steht leer.':`${s.name} lässt dich gerade nicht mitfahren.`,3);
    const c=G.cars.get(o.c),me=G.me;if(!c||m.c!==o.c||me.car||me.tot||me.fahrt||me.steigt||G.haft||hyp(c.x-me.x,c.z-me.z)>30||!(m.p>=1&&m.p<=3))return sag('Zu spät','Das Auto ist schon weg.',2.5);steigEin(c,m.von,m.p|0)}
  else if(m.a=='sitz'){if(Number.isInteger(m.f)&&m.p>=1&&m.p<=3)s.mit={f:m.f,p:m.p|0,t:G.t}}
  else if(m.a=='raus')s.mit=null;
  else if(m.a=='weg'){const F=G.me.fahrt;if(F?.mit===m.von){F.ende();sag('Abgesetzt',`${s.name} hat dich aussteigen lassen.`,3)}}};
IMMER.push(()=>{if(offen&&G.t>offen.bis){sag('Keine Antwort',`${name(offen.an)} hat nicht reagiert.`,2.5);offen=null}
  if(bitte&&G.t>bitte.bis)antworte(false);for(const s of G.spieler.values())if(s.mit&&G.t-s.mit.t>5)s.mit=null});
G.mitAngebot=mitAngebot;
// Fahrer: Mitfahrer wieder absetzen (Handy, App „Freunde“)
{const a=APPS.find(a=>a.id=='online');if(a){const alt=a.seite;a.seite=x=>{const L=alt(x);return x==null?[...drin(G.pid).map(s=>({id:'mw-'+s.id,t:`${s.name} fährt mit`,s:'Antippen, um ihn aussteigen zu lassen.',k:'Absetzen',kinder:true,f(){ev('weg',{to:s.id});s.mit=null}})),...L]:L}}}
