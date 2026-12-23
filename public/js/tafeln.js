// Abfahrtstafeln an Bushaltestellen und Bahnsteigen: Ziel und Minuten bis zur nächsten Abfahrt
import {MB,M4,MAT as M} from './engine.js';
import {decal,SCHILDER} from './models.js';
import {G,hyp} from './state.js';
import {W,EXTRA} from './world.js';
import {GL,gleisP} from './land.js';
import {LINIEN} from './bus.js';
import {zugAbfahrten} from './bahn.js';
const BG='#0b0d0c',FG='#ffb52e',ZEIT=['jetzt',...Array.from({length:30},(_,i)=>i+1+' min')],ende=(l,q)=>l.ring?'Ringlinie':l.H[q?l.H.length-1:0][0];
LINIEN.forEach((l,i)=>{for(const q of l.ring?[0]:[0,1])SCHILDER.push([`tz${i}-${q}`,`${l.nr}  ${ende(l,q)}`,BG,FG,360,46])});
const BE=[0,GL.st.length-1];BE.forEach((s,q)=>SCHILDER.push(['tr'+q,'RE 1  '+GL.st[s].n,BG,FG,360,46]));
ZEIT.forEach((t,i)=>SCHILDER.push(['tm'+i,t,BG,FG,112,46]));SCHILDER.push(['tleer','Hier hält kein Zug',BG,FG,420,46]);
let ZIEL={},MIN=[],TAF=[],LEER;
EXTRA.push(E=>{const mach=(n,w)=>{const b=new MB();decal(b,n,0,0,0,w,{licht:1});return E.mesh(b,{noShadow:1})};
  LINIEN.forEach((l,i)=>{for(const q of l.ring?[0]:[0,1])ZIEL[`b${i}-${q}`]=mach(`tz${i}-${q}`,1.5)});BE.forEach((_,q)=>ZIEL['r'+q]=mach('tr'+q,1.5));LEER=mach('tleer',1.95);MIN=ZEIT.map((_,i)=>mach('tm'+i,.467));
  const c=new MB(),tafel=(x,y,z,ry,g,mast)=>{c.at(x,0,z,ry,()=>{if(mast)c.box(1.12*g,y/2+.2,0,.09,y+.4,.09,'#8d9398');c.box(0,y,0,2.2*g,.78*g,.12,BG,0,{ch:.02}).box(0,y+.42*g,0,2.26*g,.06,.18,'#8d9398')});return{x,y,z,ry,g}};
  // Bushaltestellen: neben dem Häuschen, von Straße und Gehweg lesbar
  for(const h of W.halte){const A=[];for(const i of h.L){const l=LINIEN[i],n=l.H.length-1;for(const k of l.halt)if(l.p[k].hs==h){let q=0;if(!l.ring)for(let j=1;j<=l.p.length;j++){const b=l.p[(k+j)%l.p.length].bus;if(b===0||b===n){q=b?1:0;break}}A.push({l,k,z:`b${i}-${q}`})}}
    const rx=-h.dz,rz=h.dx;TAF.push({...tafel(h.sx-h.dx*3.5,2.75,h.sz-h.dz*3.5,Math.atan2(-rx,-rz),1,1),ab:t=>busAb(A,t),n:h.n})}
  // Bahnsteige: unter dem Dach, quer zum Gleis
  GL.st.forEach((s,i)=>{const p=gleisP(s.s),ry=Math.atan2(p.dx,p.dz);for(const e of[1,-1])TAF.push({...tafel(p.x-p.dz*e*6,3.55,p.z+p.dx*e*6,ry,1.25,0),ab:t=>zugAbfahrten(i,t,e).map(a=>({z:a.dir>0?'r1':'r0',s:a.s})),n:s.n})});
  W.tafeln=TAF;E.mesh(c,{stat:1})});
// Ein Bus in der Nähe ist ein echtes Auto und kann im Verkehr hängen: dann zählt seine wirkliche Lage
function busAb(A,t){const R=[];for(const{l,k,z}of A)for(let n=0;n<l.n;n++){const c=G.cars.get(`b${l.i}-${n}`);let u=((t+n*l.T/l.n)%l.T+l.T)%l.T;if(c?.ai?.linie!=null&&c.ai.idx!=null)u=l.t[(c.ai.idx-Math.max(1,c.ai.pfad.length)+l.p.length*2)%l.p.length];const s=((l.t[k]-u)%l.T+l.T)%l.T;R.push({z,s:l.T-s<13?0:s})}return R.sort((a,b)=>a.s-b.s)}
const X=new Float32Array(16);
export function tafelnZeichne(E){const c=G.cam;for(const t of TAF){const d=hyp(t.x-c.x,t.z-c.z);if(d>60||!E.vis(t.x,t.y,t.z,1.6))continue;if(!(t.neu>G.t)){t.neu=G.t+1;t.R=t.ab(G.uhr).slice(0,3)}
  for(const r of[0,Math.PI]){const h=t.ry+r,S=Math.sin(h),K=Math.cos(h);if((c.x-t.x)*S+(c.z-t.z)*K<0)continue;if(!t.R.length){M4.trs(X,t.x+S*.07,t.y,t.z+K*.07,h,0,0,t.g);E.add(LEER,X);continue}t.R.forEach((a,i)=>{const y=t.y+(.24-i*.24)*t.g,m=a.s<=0?0:Math.min(30,Math.max(1,Math.ceil(a.s/60)));for(const[me,o]of[[ZIEL[a.z],-.29],[MIN[m],.8]]){const q=o*t.g;M4.trs(X,t.x+K*q+S*.07,y,t.z-S*q+K*.07,h,0,0,t.g);E.add(me,X)}})}}}
