// Verkehr, geparkte Autos und Passanten. Jeder Spieler simuliert die Figuren in seiner Nähe und teilt sie den anderen mit.
import {G,cl,lerp,wd,rnd,hyp,pick,neueId,dist,look} from './state.js';
import {CARS,ZIVIL,PARK} from './models.js';
import {W,N,P,HB,knoten,mitte,boden,hoehe,stoss,frei,RAND} from './world.js';
import {neuesAuto,vF,uebernimm,schaden,KIND} from './physik.js';
import {schranke} from './bahn.js';
import {temperament,ueberholen} from './draengler.js';
import {LINIEN} from './bus.js';
import {KN,KA,WEITER,zst,zEnde,kosten,vonKnoten,TORE,VORORTE,vorort,ortBei,zelle,vmx,vmz,andere,spurP,naechsteKante,knotenBei,draussen} from './land.js';
const R=[[0,1],[1,0],[0,-1],[-1,0]];
// ---------- Umland: Fahren auf dem freien Straßennetz ----------
// ai.g = {k: Kante, r: Richtung} heißt: das Auto ist draußen unterwegs, seine Punkte bis zum Ende dieser Kante stehen schon in ai.pfad
export const stadtWeg=(x,z,t)=>Math.abs(x-KN[TORE[t]].x)+Math.abs(z-KN[TORE[t]].z);
export function kante(ai,k,r,ab=0,bis=0){const n=k.p.length,m=k.l/(n-1),st=Math.max(1,Math.round((k.typ=='bahn'?22:11)/m)),a=Math.round(ab/m),b=n-1-Math.round(bis/m);ai.spur??=Math.random()<.35?1:0;for(let i=a;;i+=st){const e=Math.min(i,b),q=spurP(k,r>0?e:n-1-e,r,ai.spur);ai.pfad.push({x:q.x,z:q.z,v:k.v,weit:1,t:k.typ,dx:q.dx,dz:q.dz});if(e>=b)break}ai.g={k:k.id,r}}
// Kosten bis zum Ziel: f(Knoten) liefert die Wegkosten zu einem Knoten
export const zielK=(f,ziel)=>{if(draussen(ziel.x,ziel.z)){const s=ziel.kante??(ziel.kante=naechsteKante(ziel.x,ziel.z)),k=KA[s.k],q=s.i/(k.p.length-1),c=k.l/k.v*10;if(ziel.r)return ziel.r>0?f(k.a)+c*q:f(k.b)+c*(1-q);return Math.min(f(k.a)+c*q,k.ein?1e9:f(k.b)+c*(1-q))}let b=1e9;for(const t in TORE)b=Math.min(b,f(TORE[t])+stadtWeg(ziel.x,ziel.z,t)/12*10);return b};
export const zielKosten=(kn,ziel)=>zielK(n=>vonKnoten(kn,n),ziel);
function bogen(ai,A,B,v=7){const c=A.dx*B.dx+A.dz*B.dz;if(c>.94)return;const t=Math.max(2,(B.x-A.x)*A.dx+(B.z-A.z)*A.dz),C={x:A.x+A.dx*t,z:A.z+A.dz*t};for(const u of[.2,.4,.6,.8])ai.pfad.push({x:(1-u)*(1-u)*A.x+2*u*(1-u)*C.x+u*u*B.x,z:(1-u)*(1-u)*A.z+2*u*(1-u)*C.z+u*u*B.z,kurve:1,v})}
function routeDr(ai,ziel){const k=KA[ai.g.k],r=ai.g.r,e=r>0?k.b:k.a,K=KN[e];
  if(K.tor!=null){ai.g=null;ai.i=0;ai.j=K.tor;ai.d=[1,0];return}                         // zurück ins Stadtraster
  const s0=zst(k.id,r);let O=WEITER[s0].filter(q=>ziel||!KA[q>>1].privat);if(!O.length)O=WEITER[s0].length?WEITER[s0]:[s0^1];let n;
  if(ziel){const T=ziel.kante;ziel={x:ziel.x,z:ziel.z,r:ziel.r,kante:T};n=O.reduce((a,q)=>{const Q=KA[q>>1],vor=q&1?-1:1,c=T&&T.k==Q.id&&(!ziel.r||ziel.r==vor)?Q.l/Q.v*10*(vor>0?T.i/(Q.p.length-1):1-T.i/(Q.p.length-1)):Q.l/Q.v*10+zielK(z=>kosten(q,z),ziel);return c<a[0]?[c,q]:a},[1e9,O[0]])[1]}
  else{const g=O.filter(q=>KA[q>>1].typ==k.typ);n=pick(g.length&&Math.random()<(k.typ=='bahn'?.7:.6)?g:O)}
  const N=KA[n>>1],nr=n&1?-1:1,glatt=!!KN[e].glatt,A=ai.pfad[ai.pfad.length-1],Q=spurP(N,nr>0?0:N.p.length-1,nr),gerade=N.typ==k.typ&&k.typ=='bahn'&&!!A&&A.dx*Q.dx+A.dz*Q.dz>.93,ab=gerade?6:glatt?3:14;const i0=Math.round(ab/(N.l/(N.p.length-1)));if(!gerade&&!glatt&&A){const B=spurP(N,nr>0?i0:N.p.length-1-i0,nr,ai.spur);if(K.e.length>2&&!K.glatt)A.kr={id:'k'+e,x:K.x,z:K.z,v:[A.dx,A.dz],n:[B.dx,B.dz],d:dreh([A.dx,A.dz],[B.dx,B.dz]),ax:B.x,az:B.z};bogen(ai,A,B,k.typ=='bahn'||N.typ=='bahn'?9:6.5);if(A.kr)A.kr.w=linie([...ai.pfad.slice(ai.pfad.indexOf(A)),B])}
  kante(ai,N,nr,ab,KN[zEnde(n)].glatt?0:12)}
// Von irgendwo auf das Umland-Netz einsteigen
export function einfaedeln(c){const s=naechsteKante(c.x,c.z),k=KA[s.k],q=spurP(k,s.i,1),r=k.ein||Math.sin(c.h)*q.dx+Math.cos(c.h)*q.dz>=0?1:-1,n=k.p.length,m=k.l/(n-1),ai={pfad:[],g:null,spur:0};kante(ai,k,r,Math.min(k.l-1,(r>0?s.i:n-1-s.i)*m+8),12);return ai}
// Zufällige Stelle auf einer Straße im Ring r0..r1 um (x,z); ok(p) kann ablehnen
export function strassenStelle(x,z,r0,r1,ok,br){const L=[];for(const k of KA)if(!k.privat&&(!k.h||k.berg||br&&k.see)&&k.typ!='rampe'&&x>k.x0-r1&&x<k.x1+r1&&z>k.z0-r1&&z<k.z1+r1)for(let i=1;i<k.p.length-1;i++){const p=k.p[i],d=hyp(p[0]-x,p[1]-z);if(d>r0&&d<r1)L.push([k,i])}for(let v=0;v<14&&L.length;v++){const[k,i]=pick(L),r=Math.random()<.5?1:-1,q=spurP(k,i,r,0);if(ok&&!ok(q))continue;const m=k.l/(k.p.length-1),ai={pfad:[],g:null,v:rnd(9.5,13.5),blk:0};kante(ai,k,r,Math.min(k.l-1,(r>0?i:k.p.length-1-i)*m+8),12);const s=spurP(k,i,r,ai.spur);return{x:s.x,z:s.z,y:k.see?k.h[i]:undefined,h:Math.atan2(s.dx,s.dz),v:k.v,k,i,r,ai}}return null}
export const drin=(i,j)=>i>=0&&j>=0&&i<=N&&j<=N;
// Ampel: 0 rot, 1 gelb, 2 grün. ns = 1 für Verkehr entlang Z
// Je Richtung zuerst der Pfeil für Linksabbieger, dann geradeaus und rechts; dazwischen kurz alles rot. Quer ist in dieser Zeit immer rot
export const UMLAUF=26;
export function ampel(i,j,ns,links){const p=(((G.uhr+((i+j)&1)*13+(ns?0:13))%UMLAUF)+UMLAUF)%UMLAUF;return links?p<4?2:p<5?1:0:p<5.4?0:p<11.2?2:p<12.4?1:0}
// ---------- Vorfahrt an Kreuzungen ----------
// Wer einfahren will, meldet sich an. Erlaubt ist es nur, wenn kein Wagen mit kreuzendem Weg auf der Kreuzung ist oder früher da war.
export const KREUZ=new Map(),lang=c=>c.L>7;
const dreh=(a,b)=>{const k=a[0]*b[1]-a[1]*b[0],d=a[0]*b[0]+a[1]*b[1];return d>.72?0:k<0?1:-1}; // 1 links, -1 rechts, 0 gerade
// Zwei Wege stören sich, wenn sich ihre Fahrlinien über die Kreuzung zu nahe kommen (gleiche Zufahrt: hintereinander, kein Konflikt)
const linie=(P)=>{const L=[];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],n=Math.max(1,Math.ceil(hyp(b.x-a.x,b.z-a.z)/1.5));for(let k=0;k<n;k++)L.push([a.x+(b.x-a.x)*k/n,a.z+(b.z-a.z)*k/n])}const e=P[P.length-1];L.push([e.x,e.z]);return L};
function stoert(a,b){if(a.w[0]&&b.w[0]&&hyp(a.w[0][0]-b.w[0][0],a.w[0][1]-b.w[0][1])<2.4)return false;const m=(a.lang||b.lang?3.5:2.75)**2;for(const p of a.w)for(const q of b.w)if((p[0]-q[0])**2+(p[1]-q[1])**2<m)return true;return false}
function einfahrt(c,ai,kr,d){let K=KREUZ.get(kr.id);if(!K)KREUZ.set(kr.id,K=new Map());let e=K.get(c.id);if(!e||e.n!=kr.n){e={c,v:kr.v,n:kr.n,d:kr.d,w:kr.w,lang:lang(c),t:G.t,drin:0};K.set(c.id,e)}e.z=G.t;if(e.drin)return true;
  for(const[id,o]of K){if(o==e)continue;const w=o.c,r=hyp(w.x-kr.x,w.z-kr.z);if(!G.cars.has(id)||w.wreck||w.hp<=0||o.drin&&(r>17&&G.t-o.drin>1.2||G.t-o.drin>12)||!o.drin&&G.t-o.z>.6){K.delete(id);continue}if(!stoert(e,o))continue;if(o.drin)return false;if(!kr.amp&&o.t<e.t-.05&&G.t-e.t<14)return false}
  // Spieler und Mitspieler halten sich an nichts, also auf sie achten
  const acht=w=>{if(!w||w==c)return false;const x=w.x-kr.x,z=w.z-kr.z,r=hyp(x,z),v=hyp(w.vx,w.vz);if(r>30||r<.1)return false;const h=[Math.sin(w.h),Math.cos(w.h)];if(h[0]*kr.v[0]+h[1]*kr.v[1]>.72)return false;return r<9?v>.4||G.t-e.t<4:v>3&&-(w.vx*x+w.vz*z)/r>2.5&&r/v<3.2};
  if(acht(G.me.car))return false;for(const w of G.cars.values())if((!w.own&&w.drv||w.ai?.pol)&&acht(w))return false;
  // Ausfahrt frei? Sonst stünde man mitten auf der Kreuzung
  if(G.t-e.t<16)for(const w of G.cars.values()){if(w==c||Math.abs(w.x-kr.ax)>9||Math.abs(w.z-kr.az)>9)continue;if(Math.sin(w.h)*kr.n[0]+Math.cos(w.h)*kr.n[1]<.6)continue;if(hyp(w.x-kr.ax,w.z-kr.az)<w.L/2+3&&hyp(w.vx,w.vz)<1.2)return false}
  e.drin=G.t;return true}
export const spurPkt=(i,j,d,ab)=>({x:knoten(i)+d[0]*ab-d[1]*3.3,z:knoten(j)+d[1]*ab+d[0]*3.3});
export function route(ai,ziel){ // nächstes Straßenstück anhängen
  if(ai.linie!=null){const L=LINIEN[ai.linie].p;ai.pfad.push({...L[ai.idx]});ai.idx=(ai.idx+1)%L.length;return}if(ai.g)return routeDr(ai,ziel);
  const{i,j,d}=ai;
  // Stadttore im Westen: hinaus aufs Land
  let hin=ziel;if(ziel&&draussen(ziel.x,ziel.z)){let b=1e9;for(const t in TORE){const c=Math.abs(knoten(i)-KN[TORE[t]].x)+Math.abs(knoten(j)-KN[TORE[t]].z)+zielKosten(TORE[t],ziel)*1.2;if(c<b){b=c;hin={x:KN[TORE[t]].x,z:KN[TORE[t]].z,t:+t}}}}
  if(i==0&&TORE[j]!=null&&d[0]!=1&&(hin!=ziel?hin.t==j:!ziel&&Math.random()<.4)){const S=spurPkt(i,j,d,-10.2);S.halt=[i,j,d[1]?1:0,d[1]>0?0:d[1]<0?1:0];S.dx=d[0];S.dz=d[1];ai.pfad.push(S);const k=KA[KN[TORE[j]].e[0]],r=k.a==TORE[j]?1:-1,m=k.l/(k.p.length-1),i0=Math.round(12/m),aq=spurP(k,r>0?i0:k.p.length-1-i0,r);S.kr={id:i+','+j,x:knoten(i),z:knoten(j),v:d,n:[-1,0],d:dreh(d,[-1,0]),amp:1,ax:aq.x,az:aq.z};S.halt[3]=S.kr.d==1?1:0;bogen(ai,S,spurP(k,r>0?i0:k.p.length-1-i0,r));S.kr.w=linie([...ai.pfad.slice(ai.pfad.indexOf(S)),aq]);kante(ai,k,r,12,12);return}
  ziel=hin;let O=R.filter(q=>drin(i+q[0],j+q[1])&&!(q[0]==-d[0]&&q[1]==-d[1]));if(!O.length)O=[[-d[0],-d[1]]];let n;if(ziel){n=O.reduce((a,q)=>{const s=hyp(knoten(i+q[0])-ziel.x,knoten(j+q[1])-ziel.z)+(q[0]==d[0]&&q[1]==d[1]?0:8);return s<a[0]?[s,q]:a},[1e9,O[0]])[1]}else{const g=O.find(q=>q[0]==d[0]&&q[1]==d[1]);n=g&&Math.random()<.55?g:pick(O)}
  const S=spurPkt(i,j,d,-10.2),E=spurPkt(i,j,n,9.4),dr=dreh(d,n);S.halt=[i,j,d[1]?1:0,dr==1?1:0];S.kr={id:i+','+j,x:knoten(i),z:knoten(j),v:d,n,d:dr,amp:1,ax:E.x,az:E.z};ai.pfad.push(S);if(n[0]!=d[0]||n[1]!=d[1]){const t=(E.x-S.x)*d[0]+(E.z-S.z)*d[1],l=dr==1?1:0,C={x:S.x+d[0]*(t-2.25*l)-d[1]*2.15*l,z:S.z+d[1]*(t-2.25*l)+d[0]*2.15*l};for(const u of[.25,.5,.75])ai.pfad.push({x:(1-u)*(1-u)*S.x+2*u*(1-u)*C.x+u*u*E.x,z:(1-u)*(1-u)*S.z+2*u*(1-u)*C.z+u*u*E.z,kurve:1});E.kurve=1}ai.pfad.push(E);S.kr.w=linie(ai.pfad.slice(ai.pfad.indexOf(S)));ai.i=i+n[0];ai.j=j+n[1];ai.d=n}
export const neueKi=(i,j,d)=>({i,j,d,g:null,pfad:[],v:rnd(9.5,13.5),blk:0});
// Lenkt c zum Punkt, v = Wunschtempo
export function lenke(c,x,z,v){const f=vF(c),a=wd(c.h,Math.atan2(x-c.x,z-c.z));c.st=cl(a*2.4,-1,1);if(f<-1)c.st*=-1;const e=v-f;c.th=v<=.1?(f>.4?-1:0):cl(e*.45,-1,1);c.hb=v<=.1&&Math.abs(f)<1?1:0;return a}
// Freie Strecke entlang des eigenen Weges: Punkte alle 1,6 m, dagegen die Kreise der anderen
const VX=new Float32Array(48),VZ=new Float32Array(48);
function voraus(c,ai,v,pfad=ai.pfad){const eng=ai.wild?1.15:.85,f=Math.max(0,vF(c)),w=Math.min(62,f*1.25+5+c.L/2),S=Math.sin(c.h),K=Math.cos(c.h);let n=0,x=c.x,z=c.z,k=0,rest=c.L*.3,z0=v;x+=S*rest;z+=K*rest;
  for(let l=rest;l<w&&n<47;){VX[n]=x;VZ[n++]=z;let q=1.6;while(q>0){const p=pfad[k];if(!p){x+=(VX[n-1]-(VX[n-2]??x-S*1.6))*(q/1.6);z+=(VZ[n-1]-(VZ[n-2]??z-K*1.6))*(q/1.6);break}const dx=p.x-x,dz=p.z-z,d=hyp(dx,dz);if(d<=q||(dx*S+dz*K<0&&!k)){if(d<=q){x=p.x;z=p.z;q-=d}k++;continue}x+=dx/d*q;z+=dz/d*q;q=0}l+=1.6}
  let vor=null;const halb=c.W/2+.28,pr=(ox,oz,r,vx,vz,H)=>{const R=(r+halb)**2;for(let i=0;i<n;i++){const dx=ox-VX[i],dz=oz-VZ[i];if(dx*dx+dz*dz>R)continue;if((ox-c.x)*S+(oz-c.z)*K<0&&i<3)return;const j=Math.min(n-1,i+1),a=VX[j]-VX[Math.max(0,j-1)],b=VZ[j]-VZ[Math.max(0,j-1)],m=hyp(a,b)||1,q=c.L*.3+i*1.6-c.L/2-r*.4,ov=(vx*a+vz*b)/m;const nv=q<1.6?Math.max(0,Math.min(ov-.6,q>.4?9:0)):Math.max(0,ov)+(q-1.6)*(ov>4?eng:.85);if(nv<z0){z0=nv;vor=H||null}return}};
  for(const o of G.cars.values()){if(o==c||CARS[o.kind].flug||Math.abs((o.y||0)-(c.y||0))>3||Math.abs(o.x-c.x)>w+9||Math.abs(o.z-c.z)>w+9)continue;const a=Math.sin(o.h),b=Math.cos(o.h);const eng2=!o.drv&&c.kind=='bus'?.3:0;/* Busse kommen an Autos am Straßenrand knapp vorbei */for(const e of o.off)pr(o.x+a*e,o.z+b*e,o.r-eng2,o.vx,o.vz,o)}
  for(const p of G.peds.values())if(!p.tot&&Math.abs(p.x-c.x)<w&&Math.abs(p.z-c.z)<w)pr(p.x,p.z,.55,0,0);if(G.me&&!G.me.car&&!G.me.tot)pr(G.me.x,G.me.z,.6,0,0);for(const q of G.spieler.values())if(!q.car)pr(q.x,q.z,.6,0,0);ai.vor=vor;return z0}
export function kiFahrer(c,dt){const ai=c.ai;if(ai.wild==null)temperament(c,ai);while(ai.pfad.length<3)route(ai,ai.ziel);const p=ai.pfad[0],d=hyp(p.x-c.x,p.z-c.z);const f0=vF(c);ai.steh=Math.abs(f0)<.6&&!(ai.pfad[0]?.halt)?(ai.steh||0)+dt:0;let v=p.v?p.v*(ai.v/11.5):ai.v;const pan=ai.panik>G.t;if(pan)v=Math.max(20,v*1.15);let w=d;for(let n=0;n<4&&ai.pfad[n];n++){const q=ai.pfad[n];if(n)w+=hyp(q.x-ai.pfad[n-1].x,q.z-ai.pfad[n-1].z);if(q.bus!=null)v=Math.min(v,Math.sqrt(4.2*Math.max(0,w-1.2))+.9);const kv=q.kurve?(lang(c)?4.4:q.v||6.5)*(pan?1.4:ai.wild?1.2:1):q.halt&&f0>13?9:0;if(kv&&(n==0||w<9+Math.max(0,f0*f0-kv*kv)/9))v=Math.min(v,kv);if(w>70)break}
  if(p.bus!=null){ai.steh=0;const vorbei=(c.x-p.x)*p.dx+(c.z-p.z)*p.dz>-1.3;if(ai.haltT){v=0;if(G.t>ai.haltT-1.6)ai.blT=G.t+2.4;if(G.t>ai.haltT){ai.haltT=0;ai.pfad.shift();return}}else if(vorbei||pan){if(pan||d>9){ai.pfad.shift();return}v=0;if(Math.abs(f0)<.4){ai.haltT=G.t+8;G.ton?.tuer(c.x,c.z)}}}
  // Ampel und Vorfahrt; blinken, solange die nächste Abbiegung ansteht
  let wart=0;{let q=null,w2=d;for(let n=0;n<5&&ai.pfad[n];n++){const o=ai.pfad[n];if(n)w2+=hyp(o.x-ai.pfad[n-1].x,o.z-ai.pfad[n-1].z);if(o.kr){q=o;break}if(w2>60)break}if(q&&w2<38)ai.bl=q.kr.d;else if(!p.kurve&&!ai.pfad[1]?.kurve)ai.bl=0;c.blink=pan?0:p.bus!=null&&d<30?-1:G.t<(ai.blT||0)?1:ai.bl||0;
    const g=p.kr||p.halt?p:null;if(g&&!pan){const st=Math.max(0,d-c.L/2-.6),br=f0*f0/15;if(p.halt){const a=ampel(...p.halt);if(a==0&&d>c.L*.28&&!(ai.wild>1&&f0>8&&st<br+5)||a==1&&st>br*(ai.wild?2.2:.8))wart=1}if(!wart&&p.kr&&st<Math.max(7,br+4)&&d>1&&!einfahrt(c,ai,p.kr,d))wart=1;if(wart){v=Math.min(v,st<.35?0:st*.8);ai.steh=0}}}
  const ue=pan||wart?null:ueberholen(c,ai,p,v,dt,f0);if(ue)v=ue.v;let z=ue?voraus(c,ai,v,ue.pf):voraus(c,ai,v);if(ue?.max!=null)z=Math.min(z,ue.max);if(ai.lass>G.t){z=0;ai.steh=0;ai.blk=0}{const q=ai.pol?null:schranke(c);if(q!=null){ai.steh=0;ai.blk=0;if(q>-3)z=Math.min(z,q<.8?0:(q-.8)*.55)}}if(wart||p.bus!=null&&(ai.haltT||d<3)||z<1&&ai.vor?.ai&&G.t-(ai.vor.ai.wT||-9)<1){ai.wT=G.t;ai.steh=0;ai.blk=0;ai.hu=0}if(z<1&&v>1){ai.blk+=dt;if(ai.blk>(ai.wild?2:6)&&!ai.hu){ai.hu=1;G.ton?.hupe(c.x,c.z)}if(ai.blk>11||pan&&ai.blk>1.2){z=pan?9:4;if(ai.blk>14){ai.blk=0;ai.hu=0}}}else if(z>=v*.9)ai.blk=Math.max(0,ai.blk-dt*2);
  if(ue?.bl!=null)c.blink=ue.bl;const a=ue?lenke(c,ue.pf[0].x,ue.pf[0].z,z):lenke(c,p.x,p.z,z);if(p.bus==null&&!wart&&(d<(p.kurve?2.6:p.kr?3.2:p.weit?7:4.5)||p.weit&&(c.x-p.x)*p.dx+(c.z-p.z)*p.dz>0&&d<16||d<9&&Math.abs(a)>1.6))ai.pfad.shift();if(d>70||Math.abs(vF(c))<.4&&z>3&&!(ai.blk>11)){ai.st=(ai.st||0)+dt;if(ai.st>3){c.th=-1;c.st=-c.st;if(ai.st>4.5)ai.st=0}}else ai.st=0;if(pan&&Math.random()<dt*.3)G.ton?.hupe(c.x,c.z)}

// ---------- Personen ----------
export function neuerPed(o){if(G.kind)o={...o,waffe:null,typ:/gang|boss/.test(o.typ||'')?'zivil':o.typ=='swat'?'cop':o.typ};const p={id:o.id||neueId('p'),seed:o.seed??(Math.random()*9999|0),typ:o.typ||'zivil',x:o.x,z:o.z,y:o.y??boden(o.x,o.z),h:o.h||0,v:0,hp:o.hp??60,st:o.st||'geh',own:o.own??true,owner:o.owner??G.pid,gang:rnd(6),t:G.t,tot:0,fall:0,waffe:o.waffe||null,kvx:0,kvz:0,...o.extra};p.k=look(p.seed,p.typ);p.sp=o.sp||rnd(1.2,1.9);G.peds.set(p.id,p);return p}
const bM=b=>b[2]==null?[mitte(b[0]),mitte(b[1]),N,N]:[vmx(VORORTE[b[2]],b[0]),vmz(VORORTE[b[2]],b[1]),VORORTE[b[2]].ni,VORORTE[b[2]].nj];
const ecke=(b,c)=>{const q=bM(b);return{x:q[0]+(c==0||c==3?-1:1)*26.4,z:q[1]+(c<2?-1:1)*26.4}};
const zielGeh=p=>{const q=ecke(p.b,p.c);p.zx=q.x+rnd(-1,1);p.zz=q.z+rnd(-1,1)};
export function geheZu(p,x,z,v,dt){const a=Math.atan2(x-p.x,z-p.z);p.h+=wd(p.h,a+(p.aus||0))*Math.min(1,dt*8);p.v=lerp(p.v,v,Math.min(1,dt*6));bewege(p,Math.sin(p.h)*p.v,Math.cos(p.h)*p.v,dt)}
function bewege(p,vx,vz,dt){p.x+=vx*dt;p.z+=vz*dt;let hit=0;stoss(p.x,p.z,.34,p.y,(nx,nz,t)=>{p.x+=nx*t;p.z+=nz*t;hit=1});for(const c of G.cars.values()){if(Math.abs(c.x-p.x)>6||Math.abs(c.z-p.z)>6||c.kind=='heli'||Math.abs((c.y||0)-p.y)>2)continue;const S=Math.sin(c.h),K=Math.cos(c.h),dx=p.x-c.x,dz=p.z-c.z,q=dx*S+dz*K,r=dx*K-dz*S,a=c.L/2+.3-Math.abs(q),b=c.W/2+.3-Math.abs(r);if(a>0&&b>0){if(b<a){const m=Math.sign(r)*b;p.x+=K*m;p.z-=S*m}else{const m=Math.sign(q)*a;p.x+=S*m;p.z+=K*m}hit=1}}
  if(hit){p.stau=(p.stau||0)+dt;if(p.stau>.35){p.aus=(p.seed&1?1:-1)*1.2;p.ausT=G.t+.9}}else p.stau=0;if(p.ausT&&G.t>p.ausT){p.aus=0;p.ausT=0}let h=hoehe(p.x,p.z,p.y);if(h<-1&&h<p.y){p.x-=vx*dt;p.z-=vz*dt;h=p.y}p.y=lerp(p.y,h,Math.min(1,dt*12));p.gang+=p.v*dt*3.3}
export function pedSchritt(p,dt){
  if(!p.own){const n=p.n;if(n){const k=Math.min(1,dt*8);n.x+=Math.sin(n.h)*n.v*dt;n.z+=Math.cos(n.h)*n.v*dt;if(hyp(n.x-p.x,n.z-p.z)>6){p.x=n.x;p.z=n.z}p.x=lerp(p.x,n.x,k);p.z=lerp(p.z,n.z,k);p.h+=wd(p.h,n.h)*k;p.v=lerp(p.v,n.v,k);p.gang+=p.v*dt*3.3;p.y=lerp(p.y,hoehe(p.x,p.z,(p.y||0)+.3),k)}p.fall=lerp(p.fall,p.tot||p.liegt?1:0,Math.min(1,dt*9));return}
  if(p.tot||p.liegt){p.fall=Math.min(1,p.fall+dt*4.5);p.x+=p.kvx*dt;p.z+=p.kvz*dt;stoss(p.x,p.z,.3,p.y,(nx,nz,t)=>{p.x+=nx*t;p.z+=nz*t});p.kvx*=1-3*dt;p.kvz*=1-3*dt;p.v=0;if(p.liegt&&G.t>p.liegt){p.liegt=0}return}
  p.fall=Math.max(0,p.fall-dt*2.2);if(p.fall>.3)return;
  if(p.typ!='zivil')return;const m=G.me;
  if(p.st=='geh'){if(p.zx==null){const vo=p.x<-RAND-7?vorort(p.x,p.z)||ortBei(p.x,p.z).v:null;p.b=vo?[cl(Math.floor((p.x-vo.x)/P+vo.ni/2),0,vo.ni-1),cl(Math.floor((p.z-vo.z)/P+vo.nj/2),0,vo.nj-1),vo.id]:[cl(Math.floor((p.x+RAND)/P),0,N-1),cl(Math.floor((p.z+RAND)/P),0,N-1)];p.c=[0,1,2,3].reduce((a,c)=>{const q=ecke(p.b,c);return hyp(q.x-p.x,q.z-p.z)<hyp(ecke(p.b,a).x-p.x,ecke(p.b,a).z-p.z)?c:a},0);p.dr=Math.random()<.5?1:3;zielGeh(p)}
    if(p.warte>G.t){p.v=lerp(p.v,0,dt*6)}else geheZu(p,p.zx,p.zz,p.sp,dt);
    if(hyp(p.zx-p.x,p.zz-p.z)<1.2){if(Math.random()<.4){const[bi,bj]=p.b,dx=p.c==0||p.c==3?-1:1,dz=p.c<2?-1:1;const o=Math.random()<.5;const nb=o?[bi+dx,bj]:[bi,bj+dz],gr=bM(p.b);if(p.b[2]!=null)nb.push(p.b[2]);if(nb[0]>=0&&nb[1]>=0&&nb[0]<gr[2]&&nb[1]<gr[3]&&(nb[2]==null||zelle(VORORTE[nb[2]],nb[0],nb[1]))){p.b=nb;p.c=o?[1,0,3,2][p.c]:[3,2,1,0][p.c]}else p.c=(p.c+p.dr)%4}else p.c=(p.c+p.dr)%4;if(Math.random()<.15)p.warte=G.t+rnd(1,5);zielGeh(p)}}
  else if(p.st=='leben')G.leben?.(p,dt);
  else if(p.st=='flucht'){const q=p.vor||m,a=Math.atan2(p.x-q.x,p.z-q.z)+Math.sin(p.seed)*.5;geheZu(p,p.x+Math.sin(a)*10,p.z+Math.cos(a)*10,5.2+p.seed%10*.08,dt);if(G.t>p.bis){p.st='geh';p.zx=null}}
  else if(p.st=='hoch'){p.v=0;p.h+=wd(p.h,Math.atan2(m.x-p.x,m.z-p.z))*dt*6;if(G.t>p.bis){flucht(p,m,9)}}
  else if(p.st=='kampf'){const d=dist(p,m);if(m.tot||d>22||m.car||Math.abs(m.y-p.y)>1.8){p.st='geh';p.zx=null}else if(d>1.25)geheZu(p,m.x,m.z,4.4,dt);else{p.v=lerp(p.v,0,dt*9);p.h+=wd(p.h,Math.atan2(m.x-p.x,m.z-p.z))*dt*8;p.sl=(p.sl??1)+dt*2.6;if(p.sl>=2.3){p.sl=0;p.links=!p.links}if(p.sl>.45&&p.sl<.45+dt*2.7)G.ichSchaden(7,'Prügelei')}}}
export function flucht(p,vor,s=8){if(p.tot||p.typ!='zivil')return;p.st='flucht';p.vor={x:vor.x,z:vor.z};p.bis=G.t+s+rnd(3)}
export function panik(x,z,r,s=8){for(const p of G.peds.values())if(p.own&&p.st!='kampf'&&hyp(p.x-x,p.z-z)<r)flucht(p,{x,z},s);for(const c of G.cars.values())if(c.own&&c.ai&&!c.ai.pol&&hyp(c.x-x,c.z-z)<r*.8)c.ai.panik=G.t+s+3}
// Schaden an Personen; von 'ich' löst Fahndung aus
G.pedSchaden=(p,d,von,kx=0,kz=0,o={})=>{if(p.tot)return;if(!p.own){G.netz?.ev({k:'phit',to:p.owner,id:p.id,d:Math.round(d),kx:+kx.toFixed(1),kz:+kz.toFixed(1)});if(von=='ich'){p.meinT=G.t;G.verbrechen(p.typ=='zivil'?14:30,'Angriff')}return}
  p.hp-=d;if(p.typ=='gang')G.gangWut?.(p.x,p.z,G.wutR||45);const pol=p.typ=='cop'||p.typ=='swat';for(let i=0;i<4;i++)G.fx.push({x:p.x,y:p.y+1.3,z:p.z,vx:rnd(-2,2),vy:rnd(1,3),vz:rnd(-2,2),g:6,l:.45,s:.12,c:pol?[.6,.8,1.4]:[1.5,1.3,.6],a:1,k:2,r:rnd(6)});
  if(p.hp<=0){p.tot=G.t;p.fd=kx*Math.sin(p.h)+kz*Math.cos(p.h)>0?-1:1;p.kvx=kx;p.kvz=kz;p.st='tot';G.ton?.uff(p.x,p.z);if(von=='ich'){G.mord(p);G.beute(p)}G.pedTot?.(p,von)}
  else{if(hyp(kx,kz)>3.5){p.liegt=G.t+1.6;p.fall=Math.max(p.fall,.35);p.kvx=kx;p.kvz=kz;p.fd=kx*Math.sin(p.h)+kz*Math.cos(p.h)>0?-1:1}if(von=='ich'){G.verbrechen(pol?22:p.typ=='gang'?3:7,'Körperverletzung');if(p.typ=='zivil'){if(p.seed%5==0&&!G.me.car)p.st='kampf';else flucht(p,G.me)}}}};

// ---------- Nachschub ----------
// Welche Autos wo stehen: Supersportwagen nur bei Villen, Lieferwagen im Gewerbe, normale Autos in Wohngegenden
const WO={normal:['limousine','kombi','kleinwagen','knirps','suv','familie','kombi','kleinwagen','pickup','roller','wiesel','limousine'],
  R:['kombi','kleinwagen','familie','suv','volta','knirps','kombi','kleinwagen','limousine','roller','oldtimer','motorrad','kleinwagen','pickup'],
  V:['suv','limousine','coupe','cabrio','suv','sport','limousine','suv','keil','coupe','kombi','regent','volta','falke','familie'],
  D:['limousine','limousine','suv','taxi','kombi','coupe','limousine','kleinwagen','suv','roller'],
  I:['transporter','pickup','transporter','kombi','laster','pickup','kleinwagen'],G:['transporter','pickup','kombi','transporter'],
  3:['pickup','kleinwagen','gelaende','traktor','oldtimer','quad','pickup','kombi'],T:['kombi','limousine','kleinwagen','transporter','pickup'],c:['kombi','wohnmobil','suv','buggy','wohnmobil','quad','kleinwagen'],o:['limousine','wohnmobil','cabrio','suv','coupe','kombi','limousine'],J:['muscle','oldtimer','kombi','pickup'],Q:['bus','kombi','kleinwagen','limousine','suv']};WO[2]=WO[1]=WO.f=WO.g=WO.I;WO.b=WO[3];WO.h=WO.t=WO.R;WO.N=WO.K=WO.S=WO.X=['kleinwagen','limousine','kombi','taxi','suv','kleinwagen','roller','limousine','motorrad','coupe'];
const parkAuto=s=>{const L=(WO[s.zo]||WO.normal).filter(k=>CARS[k]);return L[(s.id*7919+13)%L.length]};
// Verkehr: fast nur Alltagsautos, selten mal etwas Teures
const FAHRT={stadt:['limousine','familie','knirps','wiesel','volta','limousine','kombi','kombi','kleinwagen','kleinwagen','kleinwagen','suv','suv','taxi','taxi','pickup','transporter','paket','roller','motorrad','oldtimer','gelaende','muellwagen'],land:['wohnmobil','familie','mammut','limousine','kombi','kleinwagen','pickup','gelaende','suv','transporter','oldtimer','motorrad','kombi'],bahn:['limousine','familie','volta','kombi','suv','kleinwagen','laster','laster','transporter','limousine','kombi','motorrad','coupe','wohnmobil','wohnmobil','rennmaschine']};FAHRT.ort=FAHRT.land;
const SELTEN=['sakura','bueffel','polar','mammut','wiesel','volta','leichenwagen','muscle','coupe','cabrio','eiswagen','abschlepper','rettung','feuerwehr','stretchlimo','muscle','coupe'],LUXUS=['sport','keil','regent','falke'];
export const verkehr=t=>{const z=Math.random(),k=z>.955?'polizei':z<.012?pick(LUXUS):z<.07?pick(SELTEN):pick(FAHRT[t]);return CARS[k]?k:'limousine'};
// Streifenwagen im normalen Verkehr
const streif=c=>{if(c.kind=='polizei'){c.drv.t='cop';c.ai.streife=1}return c};
// Nachts sind weniger Leute unterwegs
const nachts=()=>{const h=G.stunde??12;return h<5?.3:h<7?.6:h<21?1:h<23?.7:.45};
let nT=0;const ferne=(x,z)=>{let d=1e9;for(const s of[G.me,...G.spieler.values()])d=Math.min(d,hyp(s.x-x,s.z-z));return d};
export function nachschub(dt){nT-=dt;if(nT>0)return;nT=G.t<4?.01:.22;const m=G.me,E=G.E;
  // Parkplätze
  for(const s of W.park){const id='k'+s.id,d=hyp(s.x-m.x,s.z-m.z),c=G.cars.get(id);if(d<115&&!c&&!G.taken.has(s.id)&&(d>45||!E.vis(s.x,1,s.z,3)||G.t<2)){let k=s.pol||s.fest||parkAuto(s);if(!CARS[k])continue;const f=CARS[k].f;let fr=true;for(const o of G.cars.values())if(hyp(o.x-s.x,o.z-s.z)<(s.garage?2.6:4)){fr=false;break}if(fr)neuesAuto({id,kind:k,color:f[(s.id*31)%f.length],x:s.x,z:s.z,y:s.y,h:s.h,spot:s.id,own:false,extra:{frei:true,schau:s.schau,villa:s.villa,garage:s.garage}})}else if(c&&c.frei&&d>150)G.cars.delete(id)}
  for(const[s,t]of G.taken)if(G.t-t>240){const q=s>=1e5?W.park.find(p=>p.id==s):W.park[s];if(q&&ferne(q.x,q.z)>120&&!G.cars.has('k'+s))G.taken.delete(s)}
  // Verkehr
  let n=0,pn=0;for(const c of G.cars.values()){const d=dist(c,m);if(c.ai&&!c.ai.pol||!c.own&&!c.frei&&c.drv?.t=='npc')if(d<(m.x<-420?260:170))n++;if(c.own&&!c.frei&&c!=m.car&&!c.auftrag&&c.ai?.linie==null&&ferne(c.x,c.z)>(c.ai?(c.ai.g?300:185):c.meins?260:150)&&!(c.ai?.pol&&G.sterne))G.cars.delete(c.id);if(c.ai?.steh>(c.ai?.linie!=null?45:13)&&!c.ai.pol&&!c.auftrag&&c.own&&(d>45||!E.vis(c.x,1,c.z,3))){G.cars.delete(c.id);continue}if(c.wreck&&c.own&&G.t-c.wT>30&&!E.vis(c.x,1,c.z,3))G.cars.delete(c.id);if(!c.own&&!c.frei&&G.t-(c.nT||0)>3)G.cars.delete(c.id)}
  if(m.x<-190&&n<(G.dichte??(G.touch?14:19))&&(m.x<-420||Math.random()<.5)){const s=strassenStelle(m.x,m.z,95,m.x<-420?235:170,q=>{if(hyp(q.x-m.x,q.z-m.z)<160&&E.vis(q.x,1,q.z,4)&&G.t>2)return false;for(const c of G.cars.values())if(hyp(c.x-q.x,c.z-q.z)<16)return false;return true},1);if(s){const c=streif(neuesAuto({kind:verkehr(s.k.typ),x:s.x,y:s.y,z:s.z,h:s.h,drv:{t:'npc',seed:Math.random()*9999|0},ai:s.ai}));c.vx=Math.sin(s.h)*s.v*.8;c.vz=Math.cos(s.h)*s.v*.8}}
  else if(m.x>-420&&n<(G.dichte??(G.touch?14:19))){for(let v=0;v<20;v++){const i=Math.random()*(N+1)|0,j=Math.random()*(N+1)|0,d=pick(R);if(!drin(i+d[0],j+d[1]))continue;const ab=rnd(14,54),q=spurPkt(i,j,d,ab),e=hyp(q.x-m.x,q.z-m.z);if(e<55||e>160||e<105&&E.vis(q.x,1,q.z,4)&&G.t>2)continue;let ok=true;for(const c of G.cars.values())if(hyp(c.x-q.x,c.z-q.z)<11){ok=false;break}if(!ok)continue;const k=verkehr('stadt');const c=neuesAuto({kind:k,x:q.x,z:q.z,h:Math.atan2(d[0],d[1]),drv:{t:'npc',seed:Math.random()*9999|0},ai:neueKi(i+d[0],j+d[1],d)});streif(c);c.vx=d[0]*9;c.vz=d[1]*9;break}}
  // Passanten
  for(const p of G.peds.values()){const d=ferne(p.x,p.z);if(p.typ=='zivil'&&!p.fest&&hyp(p.x-m.x,p.z-m.z)<130&&!p.tot)pn++;if(!p.own){if(G.t-(p.nT||0)>3.5)G.peds.delete(p.id);continue}if(p.typ=='verk'||p.fest&&!(p.tot&&!p.lokal))continue;if(d>150||p.tot&&G.t-p.tot>25&&!(E.vis(p.x,1,p.z,1)&&d<40)||p.tot&&G.t-p.tot>60)G.peds.delete(p.id)}
  if(pn<(G.menge??(G.touch?28:40))*nachts())for(let v=0;v<18;v++){const vo=m.x<-330?ortBei(m.x,m.z).v:null,b=vo?[Math.random()*vo.ni|0,Math.random()*vo.nj|0,vo.id]:[Math.random()*N|0,Math.random()*N|0],bm=bM(b);if(vo&&!zelle(vo,b[0],b[1]))continue;const s=Math.random()*4|0,t=rnd(-25,25),q=s==0?[t,26.4]:s==1?[26.4,t]:s==2?[t,-26.4]:[-26.4,t],x=bm[0]+q[0],z=bm[1]+q[1],e=hyp(x-m.x,z-m.z);if(vo&&pn>(vo.art=='stadt'?26:13))break;if(e<28||e>125||e<75&&E.vis(x,1,z,1)&&G.t>2)continue;neuerPed({x,z,h:rnd(6)});break}}
