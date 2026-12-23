// Fahrplan der Bahn: hängt nur an der gemeinsamen Uhr, deshalb fahren die Züge bei allen gleich. Ohne Grafik, damit er in Node prüfbar ist.
import {LINIEN_B,gleisP} from './land.js';
// Aufeinander abgestimmt mit: node test/skripte/strecke.mjs suche. ph = Versatz je Linie in s, mehr = längerer Halt {Halt+Richtung: s}
const PLAN={takt:180,ph:[0,12,107,2],mehr:[{"0+":6,"1-":7,"2-":10,"5+":6,"7-":1,"2+":7,"4-":2},{"5+":35,"4-":26,"5-":16,"1-":15,"0+":14,"2+":21,"6+":19},{},{"4-":17,"2+":22,"5+":5,"6+":12,"3-":19,"5-":18}]};
// ---------- Fahrplan: alle Linien fahren im selben Takt, die Halte werden dafür etwas gestreckt ----------
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const VM=32,AB=.85,HALT=17,WENDE=26;export const ZL=38,SP=2.2,TAKT=PLAN.takt;
export function planen(l,mehr){const n=l.st.length,plan=x=>{const EV=[];let t=0;const leg=(a,b)=>{const d=Math.abs(b-a),z=d>VM*VM/AB?d/VM+VM/AB:2*Math.sqrt(d/AB);EV.push({t0:t,t1:t+z,a,b,d,dir:b>a?1:-1});t+=z},halt=(i,dir,z)=>{EV.push({t0:t,t1:t+z,i,dir});t+=z};
    for(let i=0;i<n;i++){halt(i,i==n-1?-1:1,x+(i==0||i==n-1?WENDE:HALT)+(mehr[i+'+']??0));if(i<n-1)leg(l.st[i].s,l.st[i+1].s)}for(let i=n-1;i>0;i--){leg(l.st[i].s,l.st[i-1].s);if(i>1)halt(i-1,-1,x+HALT+(mehr[i-1+'-']??0))}EV.T=t;return EV};
  const T=plan(0).T;l.nz=Math.ceil(T/TAKT);l.EV=plan((l.nz*TAKT-T)/(2*n-2));l.T=l.nz*TAKT}
for(const l of LINIEN_B){planen(l,PLAN.mehr[l.i]);l.ph=PLAN.ph[l.i]}
export const uhr=(l,n,t)=>((t+l.ph+n*TAKT)%l.T+l.T)%l.T;
// Abfahrten am Halt i der Linie, nach Zeit sortiert; s = Sekunden bis zur Einfahrt, 0 = steht da
export function zugAbfahrten(l,i,t,seite){const R=[];for(const e of l.EV)if(e.i===i&&(!seite||Math.sign(spur(l,l.st[i].s,e.dir))==seite))for(let n=0;n<l.nz;n++){const u=uhr(l,n,t);R.push({l,dir:e.dir,s:u>=e.t0&&u<e.t1?0:((e.t0-u)%l.T+l.T)%l.T})}return R.sort((a,b)=>a.s-b.s)}
export function zugPos({l,n},t){t=uhr(l,n,t);const e=l.EV.find(e=>t<e.t1)||l.EV[0];if(e.i!=null){const s=l.st[e.i].s;return{s,dir:e.dir,v:0,halt:e.i,rest:e.t1-t,seit:t-e.t0,next:e.i+e.dir}}
  const u=t-e.t0,z=e.t1-e.t0,b=Math.min(z/2,VM/AB);let d,v;if(u<b){d=AB*u*u/2;v=AB*u}else if(u>z-b){const r=z-u;d=e.d-AB*r*r/2;v=AB*r}else{d=AB*b*b/2+VM*(u-b);v=VM}return{s:e.a+e.dir*d,dir:e.dir,v,halt:-1,next:l.st.findIndex(q=>q.s==e.b)}}
// Gleis: rechts fahren; an den Endbahnhöfen wechselt der Zug beim Ausfahren über eine Weiche die Seite
export const spur=(l,s,dir)=>{const e=dir>0?s-l.st[0].s:l.st[l.st.length-1].s-s,k=cl((e-60)/110,0,1);return dir*SP*(2*k*k*(3-2*k)-1)};
