// Ampelköpfe mit Pfeilen und Blinker
import {MB,M4,MAT as M} from './engine.js';
import {G,cl,hyp,wd} from './state.js';
import {knoten} from './world.js';
import {ampel,drin} from './ki.js';
import {modell} from './draw.js';
import {KN,TORE} from './land.js';
let me=null;const X=new Float32Array(16),Y=new Float32Array(16),Z=new Float32Array(16),F=[[1,.07,.04],[1,.58,.06],[.08,1,.38]];
// Pfeil als Fläche nach +Z: Schaft und Spitze, w = Drehung in der Ebene
let PF='#ffffff',PM=M.LEUCHT;const pfeil=(b,w,x=0,y=0,s=1)=>{const C=Math.cos(w)*s,S=Math.sin(w)*s,q=(a,c)=>[x+a*C-c*S,y+a*S+c*C,0];for(const P of[[[-.026,-.09],[.026,-.09],[.026,.03],[-.026,.03]],[[-.075,.025],[.075,.025],[0,.105]]])b.poly(P.map(p=>q(...p)),PF,PM)};
function bau(E){const mk=f=>{const b=new MB();f(b);return E.mesh(b,{noShadow:1})};me={
  kopf:(()=>{const b=new MB();b.box(0,0,0,.36,1.02,.24,'#15181b',0,{ch:.05}).box(0,0,-.13,.62,1.28,.03,'#101214',0,{ch:.02}).box(0,0,-.128,.58,1.24,.032,'#e9e6de').box(0,0,-.12,.54,1.2,.034,'#101214');for(let i=-1;i<=1;i++)b.box(0,i*.31+.148,.2,.27,.022,.17,'#0c0e10').box(.137,i*.31+.085,.18,.02,.13,.13,'#0c0e10').box(-.137,i*.31+.085,.18,.02,.13,.13,'#0c0e10');return E.mesh(b)})(),
  scheibe:mk(b=>b.cyl(0,0,0,.125,.125,.012,'#0e1114',M.MATT,18,'z')),arm:(()=>{const b=new MB();b.box(-2.05,4.95,0,4.1,.09,.09,'#3a3f45').box(-.5,4.7,0,1.1,.06,.06,'#3a3f45',0,{rz:-.45});return E.mesh(b)})(),
  wuerfel:mk(b=>b.box(0,0,0,1,1,1,'#ff9a1a',M.LEUCHT))};
  const FO={l:b=>pfeil(b,Math.PI/2),g:b=>pfeil(b,0),r:b=>pfeil(b,-Math.PI/2),gr:b=>{pfeil(b,0,-.028,.005,.92);pfeil(b,-Math.PI/2,.032,-.045,.72)}};['#ff2a1c','#ffb21e','#2bff7c','#23272b'].forEach((f,i)=>{PF=f;PM=i<3?M.LEUCHT:M.MATT;for(const k in FO)me[k+i]=mk(FO[k])})}
// Welche Richtungen gibt es aus dieser Zufahrt?
function art(p){const dx=-Math.round(Math.sin(p.ry)),dz=-Math.round(Math.cos(p.ry)),ok=(a,b)=>drin(p.i+a,p.j+b)||a==-1&&!b&&p.i==0&&TORE[p.j]!=null;const g=ok(dx,dz),r=ok(-dz,dx),l=ok(dz,-dx);return p.am={h:g||r?g&&r?'gr':g?'g':'r':'l',l:l&&(g||r)?1:0,nurL:!(g||r)}}
export function ampelZeichne(E,p,d,n){if(!me)bau(E);const a=p.am||art(p),S=Math.sin(p.ry),K=Math.cos(p.ry),kopf=(x,y,k,z,s=1)=>{M4.trs(X,p.x+x*K,p.y+y,p.z-x*S,p.ry,0,0,s);E.add(me.kopf,X);for(let i=0;i<3;i++){const an=z==i,f=F[i],o=(i-1)*-.31;M4.trs(Y,0,-(o*-1),.125);M4.mul(Z,X,Y);E.add(me.scheibe,Z,an?f[0]*.10+.015:.02,an?f[1]*.10+.015:.022,an?f[2]*.10+.015:.024);if(an||d<34){M4.trs(Y,0,o,.135,0,0,0,1.05);M4.mul(Z,X,Y);E.add(me[k+(an?i:3)],Z)}if(an&&d<110)E.part(p.x+x*K+.16*S,p.y+y+o*s,p.z-x*S+.16*K,.5,f[0]*.5,f[1]*.5,f[2]*.5,.3+n*.35,1)}};
  M4.trs(X,p.x,p.y,p.z,p.ry);E.add(me.arm,X);const ha=ampel(p.i,p.j,p.ns,a.nurL?1:0);
  if(a.l)kopf(-3.75,4.35,'l',ampel(p.i,p.j,p.ns,1));kopf(-2.7,4.35,a.h,ha);kopf(0,2.75,a.h,ha,.72)}
// ---------- Blinker: 1 links, -1 rechts, 2 Warnblinker ----------
export const blinkAn=()=>G.t*1.45%1<.52;
export function blinkZeichne(E,c,Xm,d){if(!me)bau(E);if(!blinkAn()||c.wreck||d>150)return;const m=modell(c.kind),H=m.zwei||m.W<1?.62:Math.min(.78,m.H*.45),s=m.W<1?.1:.17;for(const q of[1,-1]){if(c.blink!=2&&c.blink!=q)continue;for(const z of[1,-1]){const x=q*(m.W/2-(m.W<1?-.02:.13)),l=z*(m.L/2-(z>0?.16:.05));M4.trs(Y,x,H,l,0,0,0,s,.09,.14);M4.mul(Z,Xm,Y);E.add(me.wuerfel,Z,1.5,.62,.05);if(d<90)E.part(Z[12],Z[13],Z[14],.5,1,.5,.08,.5,1)}}}
// Tasten des Spielers; nach dem Abbiegen geht der Blinker von selbst aus
export function blinkTaste(k){const c=G.me.car;if(!c)return false;const w={KeyZ:1,KeyX:-1,KeyV:2,Comma:1,Period:-1}[k];if(!w)return false;c.blink=c.blink==w?0:w;c.blH=c.h;c.blW=0;G.ton?.klick();return true}
let tick=0;export function blinkSchritt(dt){const c=G.me?.car;if(!c||!c.blink){tick=0;return}const an=blinkAn()?1:0;if(an!=tick){tick=an;G.ton?.relais?.(an)}if(c.blink==2)return;const d=wd(c.blH??c.h,c.h);if(Math.abs(d)>.7)c.blW=1;if(c.blW&&Math.abs(c.steer)<.06&&Math.abs(c.w)<.12)c.blink=0}
