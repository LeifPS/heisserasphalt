// Gemeinsame Bahnstrecken: gleiche Richtung = gleiches Gleis, Zugabstände, Fahrplansuche. Rechnet ohne Browser.
//   node test/skripte/strecke.mjs         prüft den Fahrplan      … suche [Takt]  sucht den besten Versatz
//   node test/skripte/strecke.mjs bilder  Bilder /tmp/strecke_*.png (Browser)
const L=await import('../../public/js/land.js'),F=await import('../../public/js/fahrplan.js'),B=L.LINIEN_B,T=F.TAKT,mod=(a,n)=>((a%n)+n)%n,NAH=3.3;
// Jede Linie: alle 12 m je Richtung ein Punkt auf dem befahrenen Gleis mit Belegung [Spitze kommt, Schluss weg]
const punkte=l=>{const R=[],dt=.25,n=Math.round(l.T/dt),ph=l.ph;l.ph=0;const Q=Array.from({length:n},(_,i)=>F.zugPos({l,n:0},i*dt));l.ph=ph;
  for(const dir of[1,-1])for(let s=6;s<l.L;s+=12){const p=L.gleisP(l,s,F.spur(l,s,dir));let a=-1,b=-1;for(let i=0;i<n;i++)if(Q[i].dir==dir&&Math.abs(Q[i].s-s)<=F.ZL){if(a<0)a=i;b=i}
    // an den Enden steht der Zug über den Richtungswechsel hinweg: beide Teile zusammen belegen das Gleis
    if(a>=0)R.push({l,s,dir,x:p.x,z:p.z,dx:p.dx*dir,dz:p.dz*dir,a:a*dt,b:(b+1)*dt})}return R};
const P=B.map(punkte),paare=[];
for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const L2=[];for(const p of P[i])for(const q of P[j])if(Math.abs(p.x-q.x)<7&&Math.abs(p.z-q.z)<7&&Math.hypot(p.x-q.x,p.z-q.z)<7){const c=p.dx*q.dx+p.dz*q.dz,rx=q.x-p.x,rz=q.z-p.z,quer=Math.abs(rx*p.dz-rz*p.dx);if(quer<NAH)L2.push({p,q,c})}paare.push({i,j,L2})}
// Lücke in s zwischen zwei Belegungen im Takt; w = Versatz der zweiten gegen die erste
const luecke=(p,q,w)=>{const u=mod(q.a+w-p.a,T),dp=p.b-p.a,dq=q.b-q.a;return Math.min(u-dp,T-u-dq)};
const guete=(e,w)=>{let m=1e9,wo;for(const x of e.L2){const g=luecke(x.p,x.q,w);if(g<m){m=g;wo=x}}return[m,wo]};
if(process.argv[2]=='suche'){
  // Zufallssuche: Haltezeiten je Halt und Richtung ändern, dazu jeweils den besten Versatz aller Linien bestimmen
  const U=B.map(()=>new Set());for(const e of paare)for(const x of e.L2){U[e.i].add(x.p);U[e.j].add(x.q)}
  const zeiten=l=>{const dt=.5,n=l.T/dt,ph=l.ph;l.ph=0;for(const p of U[l.i])p.a=-1;const X=[...U[l.i]].sort((a,b)=>a.s-b.s);for(let i=0;i<n;i++){const z=F.zugPos({l,n:0},i*dt);let u=0,o=X.length;while(u<o){const m=u+o>>1;X[m].s<z.s-F.ZL?u=m+1:o=m}for(;u<X.length&&X[u].s<=z.s+F.ZL;u++){const p=X[u];if(p.dir!=z.dir)continue;if(p.a<0)p.a=i*dt;p.b=(i+1)*dt}}l.ph=ph};
  const tab=e=>{const G=new Float32Array(T);for(let w=0;w<T;w++)G[w]=guete(e,-w)[0];return G};
  const phasen=G=>{const g=(k,a,b)=>G[k][mod(b-a,T)];let best=[-1e9];for(let a=0;a<T;a++){const m=g(0,0,a);if(m<=best[0])continue;let b0=-1e9,b1;for(let b=0;b<T;b++){const k=Math.min(g(1,0,b),g(3,a,b));if(k>b0){b0=k;b1=b}}let c0=-1e9,c1;for(let c=0;c<T;c++){const k=Math.min(g(2,0,c),g(4,a,c));if(k>c0){c0=k;c1=c}}const k=Math.min(m,b0,c0);if(k>best[0])best=[k,[0,a,b1,c1]]}return best};
  const nz=B.map(l=>l.nz),mehr=B.map(()=>({}));B.forEach(l=>{F.planen(l,{});zeiten(l)});let G=paare.map(tab),best=phasen(G);const t0=Date.now(),R=[0,1,3];
  while(Date.now()-t0<(+process.argv[3]||45)*1000){const i=R[Math.random()*3|0],l=B[i],alt=mehr[i],neu={...alt};for(let k=0;k<1+Math.random()*2;k++){const h=Math.random()*l.st.length|0,d=h==0?'+':h==l.st.length-1||Math.random()<.5?(h==l.st.length-1?'+':'-'):'+';const v=Math.random()<.25?0:Math.round(Math.random()*40);if(v)neu[h+d]=v;else delete neu[h+d]}
    F.planen(l,neu);if(l.nz!=nz[i]){F.planen(l,alt);continue}zeiten(l);const H=paare.map((e,k)=>e.i==i||e.j==i?tab(e):G[k]),b=phasen(H);if(b[0]>=best[0]){if(b[0]>best[0])console.error(T,b[0]);best=b;G=H;mehr[i]=neu}else{F.planen(l,alt);zeiten(l)}}
  console.log(`beste Lücke ${best[0]} s: {takt:${T},ph:${JSON.stringify(best[1])},mehr:${JSON.stringify(mehr)}}`);process.exit()}
let fehler=0;const sag=(ok,...t)=>{if(!ok)fehler++;console.log(ok?'ok    ':'FEHLER',...t)};
// 1. Gemeinsame Stücke: genau zwei Gleise
for(const l of B)for(const o of B.slice(0,l.i)){const S=new Map(o.p.map((p,k)=>[p,k]));let n=0,m=0,gl=0,ge=1e9,hy=0;for(let j=1;j<l.p.length;j++){const a=S.get(l.p[j-1]),b=S.get(l.p[j]);if(a==null||b==null||Math.abs(a-b)!=1)continue;const s=(l.S[j-1]+l.S[j])/2,t=(o.S[a]+o.S[b])/2,r=b>a?1:-1;m+=l.S[j]-l.S[j-1];n++;
    for(const d of[1,-1]){const p=L.gleisP(l,s,F.spur(l,s,d)),q=L.gleisP(o,t,F.spur(o,t,d*r)),g=L.gleisP(o,t,F.spur(o,t,-d*r));gl=Math.max(gl,Math.hypot(p.x-q.x,p.z-q.z));ge=Math.min(ge,Math.hypot(p.x-g.x,p.z-g.z));hy=Math.max(hy,Math.abs(p.y-q.y))}}
  if(n)sag(gl<.6&&ge>3.8&&hy<.1,`${o.n}/${l.n} gemeinsam ${m|0} m: gleiche Richtung höchstens ${gl.toFixed(2)} m auseinander, Gegenrichtung mindestens ${ge.toFixed(2)} m, Höhe ${hy.toFixed(2)}`)}
// 2. Zeit: Lücke (Schluss weg bis nächste Spitze) und Folgezeit Spitze–Spitze auf demselben Gleis
for(const e of paare){const w=B[e.i].ph-B[e.j].ph;if(!e.L2.length){console.log('      ',B[e.i].n+'/'+B[e.j].n,'berühren sich nicht');continue}for(const[t,L2,min]of[['gleiches Gleis',e.L2.filter(x=>x.c>.9),8],['Kreuzen/Einfädeln',e.L2.filter(x=>x.c<=.9),5]]){if(!L2.length)continue;const[m,x]=guete({L2},w),f=Math.min(...L2.map(({p,q})=>{const u=mod(q.a+w-p.a,T);return Math.min(u,T-u)}));sag(m>=min&&(x.c<=.9||f>=25),B[e.i].n+'/'+B[e.j].n,t+': Lücke',m.toFixed(1)+' s, Folgezeit',f.toFixed(1),'s bei',x.p.x|0,x.p.z|0)}}
// 3. Echte Abstände aller Züge über einen Umlauf (Umrisse als Punktreihe), auch innerhalb einer Linie
{const Z=B.flatMap(l=>Array.from({length:l.nz},(_,n)=>({l,n})));let an=1e9,wo;for(let t=0;t<T;t+=.5){const Q=Z.map(z=>{const p=F.zugPos(z,t),K=[];for(let o=-36;o<=36;o+=6){const s=p.s+o,g=L.gleisP(z.l,s,F.spur(z.l,s,p.dir));K.push(g)}return{z,K,m:K[6]}});for(let i=0;i<Q.length;i++)for(let j=i+1;j<Q.length;j++){const a=Q[i],b=Q[j];if(Math.hypot(a.m.x-b.m.x,a.m.z-b.m.z)>95)continue;for(const u of a.K)for(const v of b.K){const d=Math.hypot(u.x-v.x,u.z-v.z);if(d<an){an=d;wo=`${a.z.l.n}#${a.z.n} ${b.z.l.n}#${b.z.n} t=${t} bei ${u.x|0},${u.z|0}`}}}}
  sag(an>3.6,'kleinster Abstand zweier Zugmitten',an.toFixed(2),'m',wo)}
console.log(B.map(l=>`${l.n}: Umlauf ${l.T} s, ${l.nz} Züge`).join(' | '),'Takt',T);console.log(fehler?fehler+' FEHLER':'alles in Ordnung');
if(process.argv[2]=='bilder'){const{auf}=await import('../spiel.mjs');const A=await auf(8197,{w:900,h:506}),p=await A.neu('Leif',false);p.on('pageerror',e=>console.log('Seitenfehler',e.message));
  await p.evaluate(async()=>{window.B=await import('/js/bahn.js');window.L=await import('/js/land.js');window.N=await import('/js/neuland.js');window.V=await import('/js/world.js');HA.me.schutz=1e9;const sc=HA.E.setCam.bind(HA.E);HA.E.setCam=(a,b,f,n)=>window.KAM?sc(KAM[0],KAM[1],.95,n):sc(a,b,f,n)});
  // Blick auf Weltpunkt x,z von (dx,dy,dz) aus; die Uhr springt vor, bis dort möglichst zwei Züge sind
  for(const[n,x,z,dx,dy,dz]of[['weiche',-2960,-500,75,42,40],['gemeinsam',-3500,-720,60,24,45],['fischbach',-2872,-500,55,24,60],['ost',-1530,-320,60,45,60]]){console.log(n,await p.evaluate(([x,z,dx,dy,dz])=>{const m=HA.me;m.x=x+22;m.z=z+22;for(let i=0;i<3;i++)N.neuSofort(m.x,m.z);m.y=V.boden(m.x,m.z);const h=((HA.uhr/1500*24)+15.5)%24;HA.uhrV=(HA.uhrV||0)+((13-h+24)%24)/24*1500;HA.schritt(.01);let k=0;const nah=()=>new Set(B.ZUEGE.filter(q=>q.w.some(w=>Math.hypot(w.x-x,w.z-z)<60)));while(k++<400&&!nah().size){HA.uhrV+=.5;HA.schritt(.01)}KAM=[[x+dx,dy,z+dz],[x,1,z]];document.getElementById('hud').style.visibility='hidden';zeig();zeig();return[...nah()].map(q=>q.l.n+(q.halt>=0?' hält':''))},[x,z,dx,dy,dz]));await p.screenshot({path:`/tmp/strecke_${n}.png`,timeout:60000})}
  await A.ende()}
