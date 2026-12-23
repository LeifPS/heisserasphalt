// Wahrzeichen: Jeder Ort hat sein eigenes, riesiges Wahrzeichen an der Straße. Ansehen (E) füllt ein Album, bei 10, 25, 50 und allen gibt es Extras.
// Plätze: neues Land gleich beim Laden (Kacheln brauchen sie vorher), altes Land und Stadt am Ende des Aufbaus, wenn alle Kästen stehen. Immer gleich.
import {MB,M4,MAT as M} from './engine.js';
import {worte,CARS} from './models.js';
import {W,SPAET,kolS,nah,boden,aussen} from './world.js';
import {KA,VORORTE,P,vorort,aufStrasse,gleisD,kueste,seeTiefe,SEEN,bergH,inBerg,aufPlatz} from './land.js';
import {SCHRITTE,hofNah} from './neuland.js';
import {RAND,sperr} from './neuboden.js';
import {inNeu} from './neugeo.js';
import {LEBEN,ANGEBOTE} from './neuleben.js';
import {G,hyp} from './state.js';
import {MODELLE,werk} from './wahrzeichen2.js';
const R=6.6,SO=.6;                                                // Halbmesser des freien Platzes, Höhe des Sockels
export const WAHR=[];const liste=()=>G.me.stat.wahr||(G.me.stat.wahr=[]);
const STRASSE=KA.filter(k=>(k.typ=='land'||k.typ=='ort')&&!k.bruecke&&!k.see&&!k.privat&&k.p.length>4);
const nass=(x,z)=>SEEN.some(s=>hyp(x-s.x,z-s.z)<s.r*1.3+8)&&seeTiefe(x,z)>-1;
const rund=(x,z,r,f)=>{if(!f(x,z))return false;for(const q of[r*.55,r])for(let i=0;i<12;i++)if(!f(x+Math.sin(i*Math.PI/6)*q,z+Math.cos(i*Math.PI/6)*q))return false;return true};
const leer=(x,z,m)=>{for(const[a,b]of[[0,0],[m,0],[-m,0],[0,m],[0,-m],[m*.7,m*.7],[-m*.7,m*.7],[m*.7,-m*.7],[-m*.7,-m*.7]])for(const c of nah(x+a,z+b))if(x>c.x0-m&&x<c.x1+m&&z>c.z0-m&&z<c.z1+m)return false;return true};
// Freier Platz? streng: 0 = sehr eben, 1 = leicht schräg, 2 = zur Not hügelig
function frei(o,neu,streng){const{x,z}=o;if(WAHR.some(q=>hyp(q.x-x,q.z-z)<60))return false;let lo=1e9,hi=-1e9;
  if(!rund(x,z,R,(a,b)=>{if(inNeu(a,b)!=neu||aufStrasse(a,b,1.5)||kueste(a,b)>-9||vorort(a,b,8.5)||gleisD(a,b)<13||nass(a,b)||aufPlatz(a,b,3))return false;if(neu?sperr(a,b,2)||hofNah(a,b,26):inBerg(a,b))return false;const h=bergH(a,b);lo=Math.min(lo,h);hi=Math.max(hi,h);return hi-lo<[.35,1,2.2][streng]}))return false;
  if(neu&&SCHRITTE.some(s=>!s.rand&&hyp(s.x-x,s.z-z)<26))return false;if(!neu&&!leer(x,z,R))return false;o.y=lo;o.tief=hi-lo;return true}
function suche(v,neu){const L=[];for(const k of STRASSE)for(let i=1;i<k.p.length-1;i+=2){const p=k.p[i],d=Math.max(Math.abs(p[0]-v.x)-v.ni*P/2,Math.abs(p[1]-v.z)-v.nj*P/2);if(d<420&&(k.h?.[i]??.2)<1.2)L.push([Math.abs(d-25),k,i])}L.sort((a,b)=>a[0]-b[0]);
  for(const s of[0,1,2])for(const[,k,i]of L){const a=k.p[i-1],b=k.p[i+1],p=k.p[i],l=hyp(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;for(const d of[17,21,26,33])for(const q of[1,-1]){const o={x:p[0]+nx*q*d,z:p[1]+nz*q*d,d,w:Math.atan2(-nx*q,-nz*q)};if(frei(o,neu,s))return o}}return null}
const trag=(n,ort,o)=>{const m=MODELLE[n];Object.assign(o,{n,ort,titel:m[0],satz:m[1],id:WAHR.length});WAHR.push(o);
  (G.kartenOrte??=[]).push({x:o.x,z:o.z,n:o.titel,art:'wahrzeichen',get d(){return liste().includes(n)?`${ort}, schon im Album`:`Wahrzeichen von ${ort}, noch nicht besucht`}});
  LEBEN.push({x:o.x,z:o.z,r:320,zeichne(E){const t=m[3];if(!t)return;if(!N[n]){const b=new MB();t.f(werk(b));N[n]=E.mesh(b)}const[a,rx,rz,h=0]=t.a(G.t),[x,y,z]=t.p,s=Math.sin(o.w),c=Math.cos(o.w);M4.trs(X1,o.x+x*c+z*s,o.y+.15+SO+y+h,o.z-x*s+z*c,o.w);M4.trs(X2,0,0,0,a,rx,rz);M4.mul(X1,X1,X2);E.add(N[n],X1)}});return o};
const N={},X1=M4.id(),X2=M4.id();
export function modellBauen(b,n){const m=MODELLE[n],k=werk(b);b.at(0,SO,0,0,()=>m[2](k))}
function baue(E,o){const b=new MB(),y=o.y+.15;b.at(o.x,y,o.z,o.w,()=>{
    b.cyl(0,SO/2-.6-o.tief/2,0,5.2,5,SO+1.2+o.tief,'#b9b2a4',0,32).cyl(0,SO-.06,0,5.15,5.15,.14,'#8d877c',0,32);modellBauen(b,o.n);
    // Tafel vor dem Sockel, zur Straße gedreht
    for(const s of[1,-1])b.box(s*2.7,.6,5.9,.18,2.4,.18,'#5a4230');b.box(0,1.35,5.9,6,1.5,.16,'#23433f',0,{ch:.05}).box(0,2.14,5.9,6.2,.12,.26,'#e8b430');worte(b,o.titel,0,1.62,6,.55,'#ffe9b0',{licht:1,max:5.6});worte(b,o.ort,0,.96,6,.42,'#ffffff',{licht:1,max:5.4})});E.mesh(b,{stat:1});
  kolS(o.x,o.z,3.7,3.7,o.w,y-1,y+9);kolS(o.x+Math.sin(o.w)*5.9,o.z+Math.cos(o.w)*5.9,3,.15,o.w,y-1,y+2.2)}
// Neues Land: Platz jetzt suchen, bauen mit der Kachel
for(const v of VORORTE)if(v.neu){const o=suche(v,true);if(!o){console.warn('Wahrzeichen: kein Platz in',v.n);continue}trag(v.n,v.n,o);const c=Math.cos(o.w),s=Math.sin(o.w);RAND.push({x:o.x+s*8,z:o.z+c*8,w:o.w,b:15,t:15,cx:o.x,cz:o.z,R:11,y:0,typ:'wahr'});SCHRITTE.push({x:o.x,z:o.z,erl:1,f:E=>baue(E,o)})}
// Altes Land und Asterburg
const STADT=[['Asterburg',0,0],['Asterburg Nord',120,-190],['Asterburg Süd',-120,190]];
SPAET.push(E=>{for(const v of VORORTE)if(!v.neu){const o=suche(v,false);if(!o){console.warn('Wahrzeichen: kein Platz in',v.n);continue}trag(v.n,v.n,o);baue(E,o)}
  const orte=[...Object.values(W.orte),...Object.values(W.neben).flat(),...W.park,...W.props].filter(q=>q&&q.x!=null);
  for(const[n,X,Z]of STADT){let b=null,bd=1e9;for(let x=-284;x<=284;x+=2)for(let z=-284;z<=284;z+=2){const d=hyp(x-X,z-Z);if(d>=bd||WAHR.some(q=>hyp(q.x-x,q.z-z)<130))continue;
      if(!rund(x,z,R,(a,c)=>{const h=boden(a,c);return h>.1&&h<.3&&gleisD(a,c)>8&&aussen(a,c)<-6})||!leer(x,z,R-.4)||orte.some(q=>hyp(q.x-x,q.z-z)<R+1.6))continue;b={x,z,y:0,tief:0};bd=d}
    if(!b){console.warn('Wahrzeichen: kein Platz in',n);continue}
    // Tafel zur nächsten Straße
    let w=0,wd=99;for(let i=0;i<4;i++)for(let e=7;e<wd;e++)if(boden(b.x+Math.sin(i*Math.PI/2)*e,b.z+Math.cos(i*Math.PI/2)*e)<.1){wd=e;w=i*Math.PI/2;break}b.w=w;b.d=wd;trag(n,'Asterburg',b);baue(E,b)}
  W.baum=W.baum.filter(t=>!WAHR.some(o=>hyp(t[0]-o.x,t[1]-o.z)<R+1))});
// ---------- Sammeln ----------
const LOHN=250,STUFEN=[[10,2000,'buggy'],[25,5000,'cabrio'],[50,12000,'oldtimer'],[0,30000,'sport']],eur=n=>n.toLocaleString('de-DE')+' $';
export function besuche(o){const s=liste();if(s.includes(o.n)){G.hud.meldung(o.titel,o.satz,5);return}
  s.push(o.n);G.ton?.jubel();G.geld(LOHN);for(let i=0;i<26;i++){const a=i*2.4;G.fx.push({x:o.x+Math.sin(a)*5,y:o.y+2+i%5,z:o.z+Math.cos(a)*5,vx:Math.sin(a)*2,vy:4+i%3,vz:Math.cos(a)*2,g:5,l:1.8,s:.16,gr:0,c:[[2,.5,.4],[.4,1.6,.6],[.5,.8,2.2],[2,1.6,.4]][i%4],a:.9,k:0,r:i})}
  const st=STUFEN.find(([n])=>s.length==(n||WAHR.length));if(!st){G.hud.meldung(o.titel,`${o.satz} +${LOHN} $, Album: ${s.length} von ${WAHR.length}`,6.5);return}
  // Stufe geschafft: Geld und ein Auto; hat man es schon, gibt es mehr Geld
  const[,geld,auto]=st,A=G.me.stat.autos||(G.me.stat.autos=[]),neu=CARS[auto]&&!A.includes(auto);if(neu)A.push(auto);const g=geld+(neu?0:geld/2);G.geld(g);
  G.hud.meldung(s.length==WAHR.length?'Alle Wahrzeichen gefunden!':`${s.length} Wahrzeichen im Album!`,`${o.satz} Belohnung: ${eur(g)}${neu?` und ein Auto (${CARS[auto].n}), abholbar in der Garage`:''}.`,8)}
ANGEBOTE.push(()=>{const m=G.me;if(m.car||m.tot||m.fahrt)return null;for(const o of WAHR)if(hyp(o.x-m.x,o.z-m.z)<10)return{t:liste().includes(o.n)?'Wahrzeichen noch einmal ansehen':'Wahrzeichen ansehen',kinder:true,f:()=>besuche(o)};return null});
