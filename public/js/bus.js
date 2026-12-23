// Buslinien: feste Wege mit Haltestellen. Weit weg fährt ein Bus nur nach Fahrplan (G.uhr), in der Nähe wird daraus ein echtes Auto.
import {MB,M4,MAT} from './engine.js';
import {decal,SCHILDER,CARS} from './models.js';
import {G,cl,hyp,rnd,pick} from './state.js';
import {W,EXTRA,knoten,nah} from './world.js';
import {VORORTE,vkx,vkz,vmx,vmz,KN,KA,knotenBei,draussen,zelle} from './land.js';
import {route,neueKi} from './ki.js';
import {neuesAuto,vF} from './physik.js';
import {modell} from './draw.js';
const V=n=>VORORTE.findIndex(v=>v.n==n);
// Haltestelle: [Name, i, j, Achse, Ort?] = Mitte des Straßenstücks ab Kreuzung (i,j)
// Haltestelle mitten im Ort: waagerechtes Straßenstück mit Häusern auf beiden Seiten, möglichst nah an der Ortsmitte
const mitte=n=>{const v=VORORTE[V(n)];let b=null,d=1e9;for(let j=0;j<=v.nj;j++)for(let i=0;i<v.ni;i++){const o=zelle(v,i,j-1),u=zelle(v,i,j);if(!o&&!u)continue;const e=Math.hypot(i+.5-v.ni/2,j-v.nj/2)+(o&&u?0:1.5);if(e<d){d=e;b=[n,i,j,'x',n]}}return b};
const HBF=['Hauptbahnhof',0,1,'z'];
export const LINIEN=[
  {nr:'1',n:'Stadtring',f:'#e23b2e',ring:1,H:[HBF,['Krause',2,3,'x'],['Stadtbank',4,3,'x'],['Klinik',5,4,'x'],['Strand',8,4,'z'],['Kraftwerk',7,7,'x'],['Stadion',3,7,'x'],['Hafen',1,7,'x'],['Uferpark',0,4,'z']]},
  {nr:'2',n:'Hbf – Marienthal',f:'#2f7fd0',H:[HBF,['Lindenau',0,1,'z','Lindenau'],['Waldheim',1,0,'z','Waldheim'],['Marienthal Ost',4,2,'x','Marienthal'],['Marienthal Markt',1,2,'x','Marienthal'],['Marienthal Bahnhof',2,4,'z','Marienthal']]},
  {nr:'3',n:'Marienthal – Altenburg',f:'#e08a1e',H:[['Marienthal Markt',1,2,'x','Marienthal'],['Grubenfeld',0,1,'x','Grubenfeld'],['Fischbach Bahnhof',1,1,'x','Fischbach'],['Fischbach Hafen',1,1,'z','Fischbach'],['Altenburg Markt',1,0,'z','Altenburg'],['Altenburg Süd',0,3,'x','Altenburg']]},
  {nr:'4',n:'Hbf – Talheim',f:'#2fa05a',H:[HBF,['Möwitz',0,1,'x','Möwitz'],['Kiefernau',1,0,'z','Kiefernau'],['Neustadt Bahnhof',4,2,'x','Neustadt'],['Neustadt Zentrum',2,2,'x','Neustadt'],['Talheim',1,1,'z','Talheim']]},
  {nr:'5',n:'Uferpark – Möwenholm',f:'#8a4fc0',H:[['Uferpark',0,4,'z'],['Seebach',1,0,'x','Seebach'],['Sonnenstrand',1,1,'x','Sonnenstrand'],['Möwenholm',0,1,'x','Möwenholm']]},
  {nr:'6',n:'Neustadt – Nordholm – Talheim',f:'#1fa3a3',H:[['Neustadt Zentrum',2,2,'x','Neustadt'],['Nordholm Hafen',1,1,'x','Nordholm'],['Talheim',1,1,'z','Talheim']]},
  {nr:'7',n:'Kronhafen – Sandbucht',f:'#c8641e',H:[['Kronhafen Rathaus',4,4,'x','Kronhafen'],['Kronhafen Hafen',6,5,'z','Kronhafen'],['Sandbucht Strand',1,1,'x','Sandbucht']]},
  {nr:'8',n:'Kronhafen – Rebental – Klippenau',f:'#7a5ad0',H:[['Kronhafen Rathaus',4,4,'x','Kronhafen'],['Rebental',0,1,'x','Rebental'],['Klippenau',1,1,'x','Klippenau']]},
  {nr:'9',n:'Falkenstadt Ring',f:'#d84a7a',ring:1,H:[['Falkenstadt Hbf',5,8,'x','Falkenstadt'],['Oststadt',9,5,'z','Falkenstadt'],['Nordpark',5,1,'x','Falkenstadt'],['Weststadt',1,4,'z','Falkenstadt']]},
  {nr:'10',n:'Falkenstadt – Birkensee – Steinach',f:'#4a9fe0',H:[['Falkenstadt Hbf',5,8,'x','Falkenstadt'],['Weidental',0,1,'x','Weidental'],['Birkensee',1,1,'x','Birkensee'],['Steinach Markt',1,2,'x','Steinach']]},
  {nr:'11',n:'Kohlenbach – Hochtal',f:'#8a8f3a',H:[['Kohlenbach Werk',1,1,'x','Kohlenbach'],['Holzhausen',1,1,'x','Holzhausen'],['Hochtal Skischule',1,1,'x','Hochtal']]},
  {nr:'12',n:'Palmera – Rosental – Weizenfeld',f:'#e8a020',H:[['Palmera Boulevard',2,4,'x','Palmera'],['Rosental',1,1,'x','Rosental'],['Weizenfeld',1,1,'x','Weizenfeld']]},
  {nr:'13',n:'Palmera – Santa Rosa – Savanna',f:'#c84ab0',H:[['Palmera Boulevard',2,4,'x','Palmera'],['Santa Rosa',1,1,'x','Santa Rosa'],['Olivera',1,1,'x','Olivera'],['Lodge Savanna',1,1,'x','Lodge Savanna']]},
  {nr:'14',n:'Nordlicht – Eiderfjord',f:'#5ac8c8',H:[['Nordlicht Hafen',1,1,'x','Nordlicht'],['Tannrode',1,1,'x','Tannrode'],['Eiderfjord',1,1,'x','Eiderfjord']]},
  {nr:'15',n:'Dorado Ring',f:'#ffcf3a',ring:1,H:[['Dorado Boulevard',5,4,'x','Dorado'],['Dorado Casino',8,3,'z','Dorado'],['Dorado Nord',4,1,'x','Dorado'],['Dorado West',2,4,'z','Dorado']]},
  {nr:'16',n:'Dorado – San Telmo – Palmares',f:'#ff7a5a',H:[['Dorado Boulevard',5,4,'x','Dorado'],['San Telmo',1,1,'x','San Telmo'],['Palmares',1,1,'x','Palmares']]},
  {nr:'17',n:'Dorado – Mesa Verde – Rotklipp',f:'#3fae8a',H:[['Dorado Boulevard',5,4,'x','Dorado'],mitte('Dorado Norte'),mitte('Mesa Verde'),mitte('Rotklipp')]},
  {nr:'18',n:'Dorado – Kupferberg – Dos Palmas',f:'#b0622a',H:[['Dorado Boulevard',5,4,'x','Dorado'],mitte('Mirador'),mitte('Kupferberg'),mitte('Dos Palmas')]},
  {nr:'19',n:'Dorado – Jadehain – Palmares',f:'#4f9a3a',H:[['Dorado Boulevard',5,4,'x','Dorado'],mitte('Dorado Sur'),mitte('Selva Alta'),mitte('Jadehain'),['Palmares',1,1,'x','Palmares']]},
  {nr:'20',n:'Dorado – Oase – Salzgrund',f:'#3a8fc8',H:[['Dorado Boulevard',5,4,'x','Dorado'],mitte('Oase Serena'),mitte('Salzgrund')]},
  {nr:'21',n:'San Telmo – Costa Brisa – Bahía Azul',f:'#d0507a',H:[['San Telmo',1,1,'x','San Telmo'],mitte('Costa Brisa'),mitte('Bahía Azul')]},
  {nr:'22',n:'Dos Palmas – Kap Horizont – Jadehain',f:'#7a6ad8',H:[mitte('Dos Palmas'),mitte('Kap Horizont'),mitte('Jadehain')]},
  {nr:'23',n:'Rotklipp – Puerto Oro – Kupferberg',f:'#c89a1e',H:[mitte('Rotklipp'),mitte('Puerto Oro'),mitte('Kupferberg')]},
  {nr:'24',n:'Kronhafen – Dürrbach – Silberstein',f:'#8a7a5a',H:[['Kronhafen Rathaus',4,4,'x','Kronhafen'],mitte('Dürrbach'),mitte('Silberstein')]},
  {nr:'25',n:'Palmera – Las Flores – Puerto Sol',f:'#e06a3a',H:[['Palmera Boulevard',2,4,'x','Palmera'],mitte('Palmera Sur'),['Rosental',1,1,'x','Rosental'],mitte('Las Flores'),mitte('Puerto Sol')]},
  {nr:'26',n:'Weizenfeld – San Isidro – Punta Arena',f:'#5a8ad8',H:[['Weizenfeld',1,1,'x','Weizenfeld'],mitte('San Isidro'),mitte('Aschbach'),mitte('Punta Arena')]},
  {nr:'27',n:'Santa Rosa – Villa Verde – Weizenfeld',f:'#6fae2f',H:[['Santa Rosa',1,1,'x','Santa Rosa'],mitte('Villa Verde'),['Weizenfeld',1,1,'x','Weizenfeld']]},
  {nr:'28',n:'Laguna – Monte Claro – Savanna',f:'#a85ac8',H:[mitte('Laguna'),mitte('Monte Claro'),['Lodge Savanna',1,1,'x','Lodge Savanna']]},
  {nr:'29',n:'Falkenstadt – Grenzwald – Holzhausen',f:'#2fa8a0',H:[['Falkenstadt Hbf',5,8,'x','Falkenstadt'],mitte('Falkenau'),mitte('Grenzwald'),['Holzhausen',1,1,'x','Holzhausen']]},
  {nr:'30',n:'Tannrode – Tannberg – Seeblick',f:'#5f7fd0',H:[['Tannrode',1,1,'x','Tannrode'],mitte('Silbertal'),mitte('Tannberg'),['Steinach Markt',1,2,'x','Steinach'],mitte('Seeblick')]},
  {nr:'31',n:'Nordlicht – Eisbucht',f:'#8ac8e8',H:[['Nordlicht Hafen',1,1,'x','Nordlicht'],mitte('Eisbucht')]},
  {nr:'32',n:'Kohlenbach – Moosbach – Holzhausen',f:'#9a6a3a',H:[['Kohlenbach Werk',1,1,'x','Kohlenbach'],mitte('Moosbach'),['Holzhausen',1,1,'x','Holzhausen']]}];
SCHILDER.push(...LINIEN.map((l,i)=>['linie'+i,`${l.nr}  ${l.n}`,'#111417','#ffb52e',280,40]),['hst','H','#ffd21a','#1f7a34',66,66]);
const P2=36,ort=h=>{const v=h[4]?VORORTE[V(h[4])]:null,X=v?vkx(v,h[1]):knoten(h[1]),Z=v?vkz(v,h[2]):knoten(h[2]);return h[3]=='x'?{n:h[0],x:X+P2,z:Z}:{n:h[0],x:X,z:Z+P2}};
// Weg einer Linie: das Verkehrs-Navi einmal rundherum fahren lassen und alle Punkte festhalten
function bauLinie(l){const S=l.H.map(ort),R=l.ring?S:[...S,...S.slice(1,-1).reverse()];l.S=R;const h=l.H[0],v=h[4]?VORORTE[V(h[4])]:null;let ai;if(v){const a=v.K(h[1],h[2]),b=h[3]=='x'?v.K(h[1]+1,h[2]):v.K(h[1],h[2]+1),k=KA.find(k=>k.a==a&&k.b==b);ai={pfad:[],g:{k:k.id,r:1},spur:0,v:10.5}}else{ai=neueKi(h[1]+(h[3]=='x'?1:0),h[2]+(h[3]=='z'?1:0),h[3]=='x'?[1,0]:[0,1]);ai.spur=0}
  const nr=[],L=[];let alt='';for(let runde=0;runde<4;runde++){L.length=0;for(let q=1;q<=R.length;q++){const s=R[q%R.length];let ok=0;for(let i=0;i<260&&!ok;i++){const n0=L.length;route(ai,{x:s.x,z:s.z});L.push(...ai.pfad);const letzter=ai.pfad[ai.pfad.length-1];ai.pfad=letzter?[letzter]:[];for(let j=Math.max(1,n0);j<L.length;j++){const a=L[j-1],b=L[j],X=b.x-a.x,Z=b.z-a.z,w=X*X+Z*Z;if(w<.01)continue;const t=((s.x-a.x)*X+(s.z-a.z)*Z)/w;if(t<0||t>1)continue;const x=a.x+X*t,z=a.z+Z*t;if(hyp(x-s.x,z-s.z)>5.2)continue;const e=Math.sqrt(w);L.splice(j,0,{x,z,dx:X/e,dz:Z/e,bus:q%R.length});ok=1;break}}if(!ok)console.warn('Linie',l.nr,'erreicht nicht',s.n)}
    const e=L.filter(p=>p.bus===0).pop(),key=e?e.x.toFixed(0)+','+e.z.toFixed(0):'';if(key==alt)break;alt=key}
  // Start der Runde hinter den Halt 0 legen, doppelte Punkte weg
  let i0=L.findIndex(p=>p.bus===0);l.p=[...L.slice(i0),...L.slice(0,i0)].filter((p,i,A)=>p.bus!=null||!i||hyp(p.x-A[i-1].x,p.z-A[i-1].z)>.5);
  let t=0,s=0;l.t=[0];l.s=[0];for(let i=1;i<=l.p.length;i++){const a=l.p[i-1],b=l.p[i%l.p.length],d=hyp(b.x-a.x,b.z-a.z);s+=d;t+=(a.bus!=null?13:0)+d/(a.v?a.v*.82:a.kurve?6:8.6);l.t.push(t);l.s.push(s)}l.T=t;l.L=s;l.n=cl(Math.round(t/210),2,7);l.halt=l.p.map((p,i)=>p.bus!=null?i:-1).filter(i=>i>=0)}
export const wo=(l,n,t)=>{t=((t+n*l.T/l.n)%l.T+l.T)%l.T;let a=0,b=l.t.length-1;while(b-a>1){const m=a+b>>1;l.t[m]<=t?a=m:b=m}const p=l.p[a],q=l.p[(a+1)%l.p.length],h=p.bus!=null?13:0,k=cl((t-l.t[a]-h)/(l.t[a+1]-l.t[a]-h||1),0,1);return{i:a,x:p.x+(q.x-p.x)*k,z:p.z+(q.z-p.z)*k,h:Math.atan2(q.x-p.x,q.z-p.z)}};
let SCH=[],MAST;
EXTRA.push(E=>{const c=new MB(),da=[];LINIEN.forEach((l,i)=>{bauLinie(l);l.i=i;for(const n of l.halt){const p=l.p[n];let e=da.find(d=>hyp(d.x-p.x,d.z-p.z)<9);if(!e){e={x:p.x,z:p.z,dx:p.dx,dz:p.dz,n:l.S[p.bus].n,L:[]};da.push(e)}if(!e.L.includes(i))e.L.push(i);p.hs=e}});
  W.halte=da;for(const h of da){const rx=-h.dz,rz=h.dx,ry=Math.atan2(-rx,-rz);let best=null;for(const l of[2,-3,6,-7,10,-11,14,-15]){const x=h.x+h.dx*l+rx*6.1,z=h.z+h.dz*l+rz*6.1;let ok=true;for(const c of nah(x,z))if(x>c.x0-1.9&&x<c.x1+1.9&&z>c.z0-1.9&&z<c.z1+1.9&&c.y1>.5)ok=false;for(const p of W.props)if(hyp(p.x-x,p.z-z)<2.6)ok=false;for(const b of W.baum)if(hyp(b[0]-x,b[1]-z)<2.4)ok=false;if(ok){best=[x,z];break}}
    const[x,z]=best||[h.x+rx*5.6,h.z+rz*5.6];h.sx=x;h.sz=z;if(best){W.props.push({k:'haltestelle',x,z,y:.15,ry,s:1});for(let i=0;i<2;i++)W.leute.push({typ:'steh',x:x+h.dx*(i*1.2-.6)-rx*.5,z:z+h.dz*(i*1.2-.6)-rz*.5,h:ry,halt:h})}
    c.at(x+h.dx*2.6,0,z+h.dz*2.6,ry,()=>{c.box(0,1.7,0,.08,3.1,.08,'#8d9398').box(0,3.3,0,.75,.75,.06,'#1f7a34');for(const s of[1,-1])decal(c,'hst',0,3.3,s*.04,.62,{ry:s>0?0:Math.PI,licht:1});h.L.forEach((i,q)=>c.box((q-(h.L.length-1)/2)*.3,2.72,0,.26,.26,.07,LINIEN[i].f))});
    // Haltebucht-Markierung auf der Straße
    const y=.035,Q=(l,o)=>[h.x+h.dx*l+rx*o,y,h.z+h.dz*l+rz*o];for(const[a,b,u,v]of[[-7,7,1.7,1.85],[-7,-6.85,-1.4,1.85],[6.85,7,-1.4,1.85]])c.poly([Q(a,u),Q(b,u),Q(b,v),Q(a,v)],'#ffd21a')}E.mesh(c,{stat:1});
  // Anzeige außen am Bus
  SCH=LINIEN.map((l,i)=>{const b=new MB(),H=10.6/2;decal(b,'linie'+i,0,2.86,H+.05,2.2,{licht:1});decal(b,'linie'+i,0,2.86,-H-.05,2.2,{ry:Math.PI,licht:1});for(const s of[1,-1])decal(b,'linie'+i,s*1.27,2.88,2.4,2.4,{ry:s*Math.PI/2,licht:1});return E.mesh(b,{noShadow:1})});
  // Busbahnhof am Hauptbahnhof
  const o=W.bhf.find(b=>b.n=='Asterburg');W.orte.jobBus={x:-312,z:o.z+13};W.park.push({x:-316,z:o.z-4,h:0,fest:'bus'});{const b=new MB();b.poly([[-321,.165,o.z-18],[-295,.165,o.z-18],[-295,.165,o.z+18],[-321,.165,o.z+18]],'#6c6d6f',MAT.ASPHALT);E.mesh(b,{stat:1,noShadow:1})}
});
export const linieVon=c=>{const m=/^b(\d+)-/.exec(c.id);return m&&c.kind=='bus'?LINIEN[+m[1]]:null};
// ---------- Jeder Schritt: Busse in der Nähe aufstellen ----------
let bT=0;
export function busSchritt(dt){bT-=dt;if(bT>0)return;bT=.4;const m=G.me,E=G.E;
  for(const l of LINIEN)for(let n=0;n<l.n;n++){const id=`b${l.i}-${n}`,c=G.cars.get(id);if(c){if(c.own&&c.ai?.linie!=null){let d=1e9;for(const s of[m,...G.spieler.values()])d=Math.min(d,hyp(s.x-c.x,s.z-c.z));if(d>360&&m.fahrt?.bus!=c)G.cars.delete(id)}continue}
    const w=wo(l,n,G.uhr),d=hyp(w.x-m.x,w.z-m.z);if(d>270||d<100&&G.t>3&&E.vis(w.x,1,w.z,6)||d<25)continue;let ok=true;for(const s of G.spieler.values())if(s.id<G.pid&&hyp(s.x-w.x,s.z-w.z)<260)ok=false;for(const o of G.cars.values())if(hyp(o.x-w.x,o.z-w.z)<13)ok=false;if(!ok)continue;
    const b=neuesAuto({id,kind:'bus',color:l.f,x:w.x,z:w.z,h:w.h,drv:{t:'npc',seed:l.i*17+n*5+3},ai:{linie:l.i,idx:(w.i+1)%l.p.length,pfad:[],g:null,v:10.5,blk:0,spur:0}});b.vx=Math.sin(w.h)*5;b.vz=Math.cos(w.h)*5}}
// nächster Halt eines Busses, aus seiner Lage auf der Linie
export function naechster(c){const l=linieVon(c);if(!l)return null;let b=0,d=1e9;if(c.ai?.linie!=null)b=(c.ai.idx-c.ai.pfad.length+l.p.length)%l.p.length;else l.p.forEach((p,i)=>{const e=hyp(p.x-c.x,p.z-c.z);if(e<d){d=e;b=i}});for(let i=0;i<l.p.length;i++){const p=l.p[(b+i)%l.p.length];if(p.bus!=null)return l.S[p.bus].n}return null}
const ziel=(l,c)=>{if(l.ring)return'Ringlinie';const n=l.H.length-1;let b=c.ai?.linie!=null?c.ai.idx:0;for(let i=0;i<l.p.length;i++){const q=l.p[(b+i)%l.p.length].bus;if(q===0||q===n)return l.S[q].n}return l.n};
// ---------- Mitfahren ----------
export const nahBus=()=>{const m=G.me;for(const c of G.cars.values()){if(c.kind!='bus'||c.drv?.t!='npc'||!linieVon(c)||c.wreck||hyp(c.vx,c.vz)>1.2)continue;const S=Math.sin(c.h),K=Math.cos(c.h),x=m.x-c.x,z=m.z-c.z;const r=z*S-x*K;if(r>-2.6&&r<7.6&&Math.abs(x*S+z*K)<6.6)return c}return null};
export function busAngebot(){const c=nahBus();if(!c)return null;const l=linieVon(c),m=G.me;return{t:`Linie ${l.nr} mitfahren: ${ziel(l,c)} (2 $)`,j:1,f2:()=>G.einsteigen(c),f:()=>{if(m.geld<2){G.hud.meldung('Kein Ticket','Die Fahrt kostet 2 $.',2);return}G.geld(-2);G.ton?.tuer(m.x,m.z);G.hud.meldung('Linie '+l.nr,'Nächster Halt: '+naechster(c),2.6);m.fahrt={bus:c,k:c,schritt(F){if(!G.cars.has(c.id)||c.wreck||c.hp<=0||c.drv?.t!='npc'){raus(F);return}m.x=c.x;m.z=c.z;m.y=c.y;m.h=c.h;m.v=0;m.vy=0;const n=naechster(c);if(n!=F.n){if(F.n)G.hud.meldung('Nächster Halt',n,2.2);F.n=n}},raus(F){return hyp(c.vx,c.vz)<1.5?{t:'Aussteigen',f:()=>raus(F)}:{t:'Nächster Halt: '+(F.n||''),f:()=>G.hud.meldung('Halt gewünscht','',1)}}}}}}
function raus(){const m=G.me,c=m.fahrt?.bus;if(!c)return;const S=Math.sin(c.h),K=Math.cos(c.h),o=-(c.W/2+1);m.x=c.x+K*o+S*3.4;m.z=c.z-S*o+K*3.4;m.y=(c.y||0)+.15;m.fahrt=null;G.cam.yaw=c.h-.6;G.ton?.tuer(m.x,m.z)}
// ---------- Busfahrer ----------
const bild=l=>c=>{const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.fillStyle=l.f;g.beginPath();g.arc(c.width/2,c.height/2,c.height*.36,0,7);g.fill();g.fillStyle='#fff';g.font=`900 ${c.height*.46}px Arial`;g.textAlign='center';g.textBaseline='middle';g.fillText(l.nr,c.width/2,c.height/2+2)};
export const lohn={};
export const busMenue=()=>G.hud.menue('Busbahnhof','Welche Linie fährst du?',()=>LINIEN.map((l,i)=>({id:'bus-'+i,n:`Linie ${l.nr}`,i:`${l.n}. ${l.ring?l.H.length+1:l.H.length} Halte, ${(l.L/(l.ring?1:2)/1000).toFixed(1).replace('.',',')} km`,p:0,gratis:'Fahren',mal:bild(l),f:()=>{G.hud.zu();dienst(l)}})));
// dauer: feste Stelle, die Linie wird ohne Ende gefahren und der Lohn gesammelt
export function dienst(l,dauer){if(!dauer)G.jobWeg(true);const m=G.me,n=dauer?600:l.ring?l.halt.length+1:l.H.length,H=[];for(let i=0;i<n;i++)H.push(l.p[l.halt[i%l.halt.length]]);if(dauer){let b=0,e=1e9;l.halt.forEach((h,i)=>{const d=hyp(l.p[h].x-m.x,l.p[h].z-m.z);if(d<e){e=d;b=i}});for(let i=0;i<n;i++)H[i]=l.p[l.halt[(i+b)%l.halt.length]]}
  const j={k:'bus',t:0,n:`Linie ${l.nr}`,l,H,i:0,gast:0,zufr:100,verd:0,warte:0,bus:null,zeit:0};
  const setz=()=>{const p=H[j.i],a=j.i?H[j.i-1]:m,i1=j.i?l.p.indexOf(H[j.i-1]):0,i2=l.p.indexOf(p),d=j.i?((l.s[i2]-l.s[i1]+l.L)%l.L||l.L):hyp(p.x-m.x,p.z-m.z)*1.4;j.weg=d;j.zeit=22+d/10.5;G.ziel={x:p.x,z:p.z,r:6}};
  j.text=()=>{if(m.car!=j.bus||!j.bus)return'Steig in deinen Bus';const s=Math.round(j.zeit);return j.warte?`${H[j.i].hs.n}: Fahrgäste steigen um`:`${H[j.i].hs.n}, ${j.gast} Fahrgäste, ${s>=0?'noch '+s+' s':-s+' s zu spät'}`};
  j.schritt=dt=>{if(!j.bus){if(m.car?.kind=='bus'){j.bus=m.car;j.bus.auftrag=1;j.hp=j.bus.hp;j.v=0;setz();G.hud.meldung('Linie '+l.nr,`Erster Halt: ${H[0].hs.n}`,3)}return}
    const c=j.bus;if(!G.cars.has(c.id)||c.hp<=0){G.hud.meldung('Dienst beendet','Der Bus ist Schrott.',3);G.jobWeg(true);return}if(m.car!=c){G.ziel={x:c.x,z:c.z,r:4};j.weg2=1;return}if(j.weg2){j.weg2=0;const p=H[j.i];G.ziel={x:p.x,z:p.z,r:6}}
    j.zeit-=dt;const v=Math.abs(vF(c)),p=H[j.i];if(c.hp<j.hp-.5){j.zufr=Math.max(0,j.zufr-(j.hp-c.hp)*.9);j.hp=c.hp;if(j.gast&&G.t>(j.mT||0)){j.mT=G.t+5;G.hud.meldung('Fahrgäste beschweren sich',`Zufriedenheit ${Math.round(j.zufr)} %`,1.8)}}if((j.v-v)/Math.max(dt,.001)>13&&j.gast)j.zufr=Math.max(0,j.zufr-dt*18);j.v=v;
    if(hyp(p.x-c.x,p.z-c.z)<8&&v<.6){if(!j.warte){j.warte=.01;G.ton?.tuer(c.x,c.z)}j.warte+=dt;if(j.warte>3.2){j.warte=0;const letzter=j.i==H.length-1,aus=letzter?j.gast:Math.min(j.gast,Math.random()*(j.gast*.6+1)|0),ein=letzter?0:2+(Math.random()*7|0),puenkt=j.i==0||j.zeit>=0;const g=Math.round((aus*5+(j.i?j.weg*.075:0))*(puenkt?1.25:.8));j.gast+=ein-aus;j.verd+=g;if(g){if(dauer){lohn.f?.(g);G.schicht&&G.schicht.n++}else G.geld(g)}for(const q of W.leute)if(q.halt==p.hs){const id='l'+G.pid+'-'+W.leute.indexOf(q),e=G.peds.get(id);if(e&&!e.tot){G.peds.delete(id);q.t=G.t+45}}
        if(letzter){const b=Math.round(j.verd*.4*j.zufr/100);m.stat.jobs++;m.stat.bus=(m.stat.bus||0)+1;c.auftrag=0;c.meins=1;const V=j.verd+b;j.bus=null;G.jobWeg(true);G.geld(b);G.ton?.jubel();G.hud.meldung('Endstation',`Verdient: ${V} $. Zufriedenheit ${Math.round(j.zufr)} %`,4.5);return}
        G.hud.meldung(p.hs.n,`${ein} ein, ${aus} aus${j.i?puenkt?', pünktlich':', verspätet':''}`,2.2);j.i++;setz()}}else j.warte=0};
  j.ende=()=>{if(j.bus)j.bus.auftrag=0};G.job=j;
  // Bus bereitstellen
  let c=m.car?.kind=='bus'?m.car:[...G.cars.values()].find(c=>c.kind=='bus'&&!c.drv&&c.hp>40&&hyp(c.x-m.x,c.z-m.z)<40);if(!c){for(const o of[...G.cars.values()])if(!o.drv&&hyp(o.x+316,o.z-W.bhf.find(b=>b.n=='Asterburg').z+4)<8)G.cars.delete(o.id);c=neuesAuto({kind:'bus',color:l.f,x:-316,z:W.bhf.find(b=>b.n=='Asterburg').z-4,h:0,extra:{meins:1}});if(dauer){G.cars.delete(c.id);c=lohn.wagen('bus',m,9);c.meins=1}}else{c.frei=false;c.own=true;c.meins=1}c.color=l.f;c.schild=l.i;c.tank=1;G.ziel={x:c.x,z:c.z,r:3};G.hud.job(j.n,j.text());G.ton?.start();G.hud.meldung('Busfahrer','Halte an jeder Haltestelle. Pünktlich und sanft fahren bringt mehr.',4)}
// ---------- Zeichnen ----------
const X=M4.id();
export function busZeichne(E){const c=G.cam;for(const b of G.cars.values()){if(b.kind!='bus'||b.wreck||hyp(b.x-c.x,b.z-c.z)>120)continue;const l=b.schild??linieVon(b)?.i;if(l==null)continue;M4.trs(X,b.x,b.y||0,b.z,b.h,b.pitch||0,b.roll||0);E.add(SCH[l],X)}}
