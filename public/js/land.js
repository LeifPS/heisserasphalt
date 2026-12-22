// Umland westlich der Stadt: Autobahnring, Landstraßen, zwei Vororte. Nur Daten und Rechnung, gezeichnet wird in umland.js
export const P=72,RW=14,HB=29,CITY=288,RA=295;
export const LW={x0:-1780,x1:-250,z:860};                      // Landfläche (Rechteck, hängt an der Stadt)
export const RING={x:-1000,z:0,a:620,b:420};                   // Autobahnring
export const SEE={x:-1190,z:40,r:120};
// Vororte als kleine Straßenraster aus denselben Blöcken wie die Stadt
export const VORORTE=[{n:'Lindenau',x:-964,z:-640,plan:['RUR','RTR']},{n:'Seebach',x:-1036,z:640,plan:['VFV','RLR']}].map((v,id)=>({...v,id,ni:v.plan[0].length,nj:v.plan.length}));
export const vkx=(v,i)=>v.x+(i-v.ni/2)*P,vkz=(v,j)=>v.z+(j-v.nj/2)*P;                    // Kreuzung
export const vmx=(v,i)=>vkx(v,i)+P/2,vmz=(v,j)=>vkz(v,j)+P/2;                              // Blockmitte
export const vorort=(x,z)=>{for(const v of VORORTE)if(Math.abs(x-v.x)<v.ni*P/2+RW/2&&Math.abs(z-v.z)<v.nj*P/2+RW/2)return v;return null};
export const vBoden=(v,x,z)=>{const f=(a,o,n)=>{const q=a-o+n*P/2;return((q%P)+P)%P-P/2},u=Math.abs(f(x,v.x,v.ni)),w=Math.abs(f(z,v.z,v.nj));const innen=Math.abs(x-v.x)<v.ni*P/2&&Math.abs(z-v.z)<v.nj*P/2;return innen&&u<HB&&w<HB&&u+w<2*HB-2.4?.15:0};

// ---------- Straßennetz ----------
export const KN=[],KA=[];                                       // Knoten {x,z,e:[Kante],tor?}, Kanten {a,b,p:[[x,z]..],typ,v,l}
const kn=(x,z,o={})=>{KN.push({x,z,e:[],id:KN.length,...o});return KN.length-1};
export const BREIT={bahn:12.5,land:5,ort:7},TEMPO={bahn:27,land:17,ort:10};
const ka=(a,b,p,typ)=>{let l=0;for(let i=1;i<p.length;i++)l+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);const k={a,b,p,typ,l,v:TEMPO[typ],id:KA.length};KA.push(k);KN[a].e.push(k.id);KN[b].e.push(k.id);return k};
const linie=(a,b)=>{const A=KN[a],B=KN[b],n=Math.max(1,Math.round(Math.hypot(A.x-B.x,A.z-B.z)/6));return Array.from({length:n+1},(_,i)=>[A.x+(B.x-A.x)*i/n,A.z+(B.z-A.z)*i/n])};
const kurve=(P0,P1,P2,P3)=>{const r=[],n=Math.round((Math.hypot(P1[0]-P0[0],P1[1]-P0[1])+Math.hypot(P2[0]-P1[0],P2[1]-P1[1])+Math.hypot(P3[0]-P2[0],P3[1]-P2[1]))/7);for(let i=0;i<=n;i++){const t=i/n,u=1-t;r.push([0,1].map(k=>u*u*u*P0[k]+3*u*u*t*P1[k]+3*u*t*t*P2[k]+t*t*t*P3[k]))}return r};
export const TORE={};                                           // Stadtkreuzung (0,j) -> Knoten
for(const j of[1,4,7])TORE[j]=kn(-CITY,(j-4)*P,{tor:j});
export const RK=[];for(let i=0;i<12;i++){const w=i*Math.PI/6;RK.push(kn(RING.x+Math.cos(w)*RING.a,RING.z+Math.sin(w)*RING.b,{ring:i}))}
for(let i=0;i<12;i++){const p=[];for(let k=0;k<=48;k++){const w=(i+k/48)*Math.PI/6;p.push([RING.x+Math.cos(w)*RING.a,RING.z+Math.sin(w)*RING.b])}ka(RK[i],RK[(i+1)%12],p,'bahn')}
for(const v of VORORTE){v.k=[];for(let j=0;j<=v.nj;j++)for(let i=0;i<=v.ni;i++)v.k.push(kn(vkx(v,i),vkz(v,j),{ort:v.id}));const K=(i,j)=>v.k[j*(v.ni+1)+i];v.K=K;for(let j=0;j<=v.nj;j++)for(let i=0;i<=v.ni;i++){if(i<v.ni)ka(K(i,j),K(i+1,j),linie(K(i,j),K(i+1,j)),'ort');if(j<v.nj)ka(K(i,j),K(i,j+1),linie(K(i,j),K(i,j+1)),'ort')}}
const[LI,SE]=VORORTE,at=k=>[KN[k].x,KN[k].z];
ka(TORE[4],RK[0],linie(TORE[4],RK[0]),'land');
ka(LI.K(1,2),RK[9],linie(LI.K(1,2),RK[9]),'land');ka(SE.K(2,0),RK[3],linie(SE.K(2,0),RK[3]),'land');
ka(TORE[1],LI.K(3,1),kurve(at(TORE[1]),[-400,-216],[-560,-640],at(LI.K(3,1))),'land');
ka(TORE[7],SE.K(3,1),kurve(at(TORE[7]),[-400,216],[-600,640],at(SE.K(3,1))),'land');
ka(LI.K(0,1),SE.K(0,1),kurve(at(LI.K(0,1)),[-1900,-640],[-1900,640],at(SE.K(0,1))),'land');
// kürzeste Wege (Meter) zwischen allen Knoten, dazu die erste Kante
const n=KN.length;export const WEG=KN.map((_,i)=>KN.map((_,j)=>i==j?0:1e9)),ERST=KN.map(()=>Array(n).fill(-1));
for(const k of KA){const c=k.l/k.v*10;if(c<WEG[k.a][k.b]){WEG[k.a][k.b]=WEG[k.b][k.a]=c;ERST[k.a][k.b]=ERST[k.b][k.a]=k.id}}
for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++){const c=WEG[i][k]+WEG[k][j];if(c<WEG[i][j]-1e-6){WEG[i][j]=c;ERST[i][j]=ERST[i][k]}}
export const andere=(k,a)=>KA[k].a==a?KA[k].b:KA[k].a;
// Straßenfläche schnell finden: Stützpunkte in Zellen
const Z=24,zell=new Map(),zk=(x,z)=>Math.floor(x/Z)*1000+Math.floor(z/Z);
for(const k of KA)k.p.forEach((p,i)=>{const q=zk(p[0],p[1]);(zell.get(q)||zell.set(q,[]).get(q)).push([p[0],p[1],k.id,i])});
// nächster Straßenpunkt im Umkreis (bis etwa 24 m): {d,k,i}
export function strasse(x,z){let b=null,bd=1e9;const X=Math.floor(x/Z),Y=Math.floor(z/Z);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const q of zell.get((X+i)*1000+Y+j)||[]){const d=Math.hypot(q[0]-x,q[1]-z);if(d<bd){bd=d;b=q}}return b?{d:bd,k:b[2],i:b[3]}:null}
export const aufStrasse=(x,z,mehr=0)=>{const s=strasse(x,z);return!!s&&s.d<BREIT[KA[s.k].typ]+.8+mehr};
// nächste Kante, auch weit weg
export function naechsteKante(x,z){const s=strasse(x,z);if(s)return s;let bd=1e9,b=null;for(const k of KA)for(let i=0;i<k.p.length;i+=2){const d=Math.hypot(k.p[i][0]-x,k.p[i][1]-z);if(d<bd){bd=d;b={d,k:k.id,i}}}return b}
export function knotenBei(x,z){let bd=1e9,b=0;for(const k of KN){const d=Math.hypot(k.x-x,k.z-z);if(d<bd){bd=d;b=k.id}}return b}
// Fahrlinie: rechts neben der Mitte. r = 1 in Kantenrichtung, sonst -1; spur 0 rechts, 1 links (nur Autobahn)
export function spurP(k,i,r,spur=0){const p=k.p,a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)];let dx=(b[0]-a[0])*r,dz=(b[1]-a[1])*r;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const o=k.typ=='bahn'?(spur?4.6:8.6):k.typ=='land'?2.5:3.3;return{x:p[i][0]-dz*o,z:p[i][1]+dx*o,dx,dz}}
// liegt der Punkt im Umland (und nicht in der Stadt)?
export const draussen=(x,z)=>x<-RA-3;
// Grenzen: Stadtinsel oder Umland
export const RECHT=NORD=>[[-RA,-RA-NORD,RA,RA],[LW.x0,-LW.z,LW.x1,LW.z]];
