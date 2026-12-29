// Zu Fuß: Deckung (G), Blocken und Kombos, lautlos ausschalten, umziehen auf der Flucht, Zielhilfe für Finger. Fahrgefühl je Wagen (gefuehl)
import {G,cl,wd,rnd,hyp,dist,pick} from './state.js';
import {CARS,WAFFEN} from './models.js';
import {stoss,strahl,frei} from './world.js';
import {ANGEBOTE,IMMER} from './neuleben.js';
import {autoNah,welt} from './spieler.js';
const sag=(a,b,s=2.4)=>G.hud.meldung(a,b,s);
// ---------- Deckung ----------
function wand(r){const m=G.me;let b=null,bt=0;stoss(m.x,m.z,r,m.y,(nx,nz,t)=>{if(t>bt){bt=t;b={nx,nz,tief:r-t}}});const c=autoNah(r-.25);
  if(!b&&c&&!CARS[c.kind].flug&&hyp(c.vx,c.vz)<1){const S=Math.sin(c.h),K=Math.cos(c.h),dx=m.x-c.x,dz=m.z-c.z,l=dx*K-dz*S,f=dx*S+dz*K;b=Math.abs(l)-c.W/2>Math.abs(f)-c.L/2?{nx:K*Math.sign(l),nz:-S*Math.sign(l),c}:{nx:S*Math.sign(f),nz:K*Math.sign(f),c}}
  if(b)b.hoch=!b.c&&strahl(m.x,m.y+1.45,m.z,-b.nx,0,-b.nz,r+.6)<r+.5;return b}
let nahT=0,nahB=null;export const deckDa=()=>{if(G.kind||!G.me||G.me.car)return false;if(G.t>nahT){nahT=G.t+.3;nahB=wand(1.25)}return!!(G.me.deck||nahB)};
export function deckung(){const m=G.me;if(G.kind||m.car||m.tot||m.liegt>G.t||m.schw||m.steigt)return;if(m.deck){m.deck=null;return}const b=wand(1.35);if(!b){sag('Keine Deckung','Stell dich an eine Wand oder ein parkendes Auto.',1.6);return}m.deck=b;m.deckT=G.t;m.h=Math.atan2(b.nx,b.nz);G.ton?.schwing()}
// Bewegung in Deckung: nur an der Wand entlang; wer sich wegdrückt oder rennt, steht auf
G.deckGeh=(x,z,v,lauf)=>{const m=G.me,d=m.deck,w=x*d.nx+z*d.nz;if(v&&(lauf||w>.75)&&G.t-m.deckT>.35){m.deck=null;return[x,z,v]}const tx=x-w*d.nx,tz=z-w*d.nz,l=hyp(tx,tz);if(G.zielt||l<.3)return[x,z,G.zielt?v*.5:0];const X=m.x+tx/l*.45,Z=m.z+tz/l*.45;let da=!!d.c;if(!da)stoss(X,Z,.95,m.y,()=>da=1);else{const c=d.c,e=hyp(X-c.x,Z-c.z);da=e<c.L*.62}return da?[tx/l,tz/l,1.9]:[x,z,0]};
IMMER.push(dt=>{const m=G.me;if(!m)return;if(m.deck&&(m.car||m.tot||m.schw||m.steigt||m.fahrt||m.luft||m.liegt>G.t||m.deck.c&&hyp(m.deck.c.vx,m.deck.c.vz)>2||!wand(1.5)))m.deck=null;m.block=!G.kind&&!m.car&&!G.pause&&!G.menu&&G.M.r&&WAFFEN[m.waffe]?.nah;
  if(tarn){if(G.sterne)tarn=G.t+25;else if(G.t>tarn&&!m.car){tarn=0;G.maske=null;G.zeigLook?.()}}
  if(G.touch&&G.zielt&&!m.tot){const c=G.cam;let b=null,bd=.12;for(const p of G.peds.values()){if(p.tot||p.liegt>G.t||!(p.boese>G.t||p.typ=='cop'&&G.sterne||p.typ=='swat'))continue;const d=dist(p,m);if(d>45)continue;const a=Math.abs(wd(c.yaw,Math.atan2(p.x-c.x,p.z-c.z)));if(a<bd&&frei(m.x,m.y+1.5,m.z,p.x,p.y+1.2,p.z)){bd=a;b=p}}if(b){const d=hyp(b.x-c.x,b.z-c.z);c.yaw+=wd(c.yaw,Math.atan2(b.x-c.x,b.z-c.z))*Math.min(1,dt*5);c.pitch+=(Math.atan2(b.y+1.15-c.y,d)-c.pitch)*Math.min(1,dt*4)}}});
// Treffer in Deckung und beim Blocken
{const alt=G.ichSchaden;G.ichSchaden=(d,von,pid)=>{const m=G.me;if(m.deck&&!G.zielt&&G.t-(m.schussT||-9)>.5&&!/Explosion|Sturz|Verkehr|Unfall|Prügelei/.test(von||'')){d*=.12;if(G.t>(m.deckS||0)){m.deckS=G.t+.2;G.ton?.kling?.(m.x,m.z)}}if(m.block&&von=='Prügelei'){d*=.15;G.ton?.schlag(m.x,m.z)}return alt(d,von,pid)}}
// Kombo: der dritte schnelle Schlag trifft hart. Liefert [Schaden, Wucht]
export const kombo=(d,k)=>{const m=G.me;m.kombo=G.t-(m.komboT||-9)<.95?(m.kombo||0)%3+1:1;m.komboT=G.t;return m.kombo==3?[d*2.1,Math.max(k,5.4)]:[d,k]};
// Reifen treffen: Wagen wird langsam und schwer lenkbar
export const reifen=(a,y)=>{if(a.own&&!a.platt&&!CARS[a.kind].flug&&!CARS[a.kind].boot&&a.kind!='panzer'&&y-a.y<.62&&Math.random()<.55){a.platt=1;a.w+=rnd(-.8,.8);G.ton?.krach(a.x,a.z,.4)}};
// ---------- Angebote ----------
let tarn=0;const FARB=['#3a4650','#7a3a2a','#2f5a3a','#d8d2c0','#4a3a6a','#c88a2a','#1f2a44'];
ANGEBOTE.push(()=>{const m=G.me;if(G.kind||m.car||m.tot)return null;
  for(const p of G.peds.values()){if(p.tot||p.liegt>G.t||p.boese>G.t||!(p.typ=='gang'||p.typ=='cop'&&!G.sterne)||!p.own||hyp(p.x-m.x,p.z-m.z)>1.55||Math.abs(p.y-m.y)>1)continue;if(Math.abs(wd(p.h,Math.atan2(m.x-p.x,m.z-p.z)))<1.75)continue;return{t:'Lautlos ausschalten',rot:1,halt:.7,kinder:false,f(){if(p.tot||p.boese>G.t)return;p.liegt=G.t+(p.typ=='cop'?40:150);p.fall=.35;p.pose=0;p.kvx=p.kvz=0;p.st=='wache'&&(p.k=p.k);G.ton?.uff(p.x,p.z);
      for(const q of G.peds.values())if(q!=p&&!q.tot&&!(q.liegt>G.t)&&(q.typ=='gang'||q.typ=='cop')&&dist(q,p)<16&&Math.abs(wd(q.h,Math.atan2(p.x-q.x,p.z-q.z)))<.9&&frei(q.x,q.y+1.6,q.z,p.x,p.y+1,p.z)){if(q.typ=='gang')q.boese=G.t+30;else G.verbrechen(20,'Angriff',2);return}sag('Ausgeschaltet','Niemand hat etwas gehört.',1.6)}}}
  if(G.sterne&&!G.gesehen&&!G.maske)for(const c of G.cars.values())if(c.eigen&&!c.drv&&c.hp>0){const[x,z]=welt(c,0,-c.L/2-.6);if(hyp(x-m.x,z-m.z)<1.5)return{t:'Im Kofferraum umziehen',halt:1.8,kinder:true,f(){const l=G.meinLook();G.maske={oben:pick(FARB.filter(f=>f!=l.oben)),unten:pick(['#22242a','#5a4a38','#8a8f94']),rumpf:l.rumpf==3?1:3};tarn=G.t+25;G.zeigLook?.();sag('Umgezogen','Die Beschreibung passt nicht mehr. Bleib außer Sicht.',3)}}}return null});
// ---------- Fahrgefühl ----------
// traeg: wie zäh der Wagen einlenkt · weich: Federung · heck: wie leicht das Heck unter Gas kommt
export const gefuehl=d=>d._g??=(()=>{const m=d.m||1.3,zw=d.zwei?1:0;return{traeg:zw?8.5:cl(10-2.1*m,3.4,8.2),lenk:zw?1.1:cl(1.24-.17*m,.62,1.08),weich:zw?0:d.feder??cl((m-.5)*1.05*(1.5-(d.g||1)*.45),.4,1.7),heck:zw||(d.gel?1:0)?0:cl(cl(((d.a||8)-10)/11,0,1)*.42*(1.3/(d.g||1)),0,.6)}})();
