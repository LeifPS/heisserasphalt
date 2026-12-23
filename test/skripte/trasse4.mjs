// Sucht die Trasse des RE 4 von Marienthal Hbf bis Kap Horizont (wie trasse.mjs) und gibt den Eintrag für gleisdaten.js aus. Hindernisse: /tmp/kol.json (kolbild.mjs)
import * as L from '../../public/js/land.js';import {ORTE_SEHEN} from '../../public/js/neugeo.js';import {readFileSync,writeFileSync} from 'node:fs';
const C=24,X0=-12312,Z0=-2712,NX=506,NZ=176,K=new Float32Array(NX*NZ).fill(1),key=(x,z)=>Math.round((z-Z0)/C)*NX+Math.round((x-X0)/C);
const um=(x,z,r,f)=>{for(let j=Math.floor((z-r-Z0)/C);j<=Math.ceil((z+r-Z0)/C);j++)for(let i=Math.floor((x-r-X0)/C);i<=Math.ceil((x+r-X0)/C);i++)if(i>=0&&j>=0&&i<NX&&j<NZ){const d=Math.hypot(X0+i*C-x,Z0+j*C-z);if(d<r)f(j*NX+i,d)}};
const hart=(g,x,z)=>x>g.x0&&x<g.x1&&z>g.z0&&z<g.z1&&L.rasterH(g,x,z)>1;
for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=X0+i*C,z=Z0+j*C,q=j*NX+i,k=L.kueste(x,z);if(x>-6560&&L.bergH(x,z)>.25)K[q]=Infinity;else if(k>-40)K[q]=k>-40&&k<20?6:9;if(x>-330||L.vorort(x,z,36)&&!(x>-1990&&x<-1600&&z>-330)||L.aufPlatz(x,z,24)||L.RASTER.some(g=>hart(g,x,z))||L.SEEN.some(s=>Math.hypot(x-s.x,z-s.z)<L.seeRand(s,Math.atan2(x-s.x,z-s.z))+24)||ORTE_SEHEN.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+14))K[q]=Infinity}
for(const k of L.KA)k.p.forEach((p,i)=>{const h=k.h?.[i]??.2;um(p[0],p[1],L.BREIT[k.typ]+20,q=>{if(k.typ=='bahn'||k.typ=='rampe'){if(h<6.5)K[q]=k.typ=='bahn'&&h<.5&&p[0]<-6560?Math.max(K[q],14):Infinity;else K[q]=Math.max(K[q],3)}else if(k.typ=='land'&&(!k.h||k.kuppe))K[q]=Math.max(K[q],6);else if(h<6.5)K[q]=Infinity})});
try{for(const c of JSON.parse(readFileSync('/tmp/kol.json')))if((c[2]-c[0]<200)&&(c[3]-c[1]<200)){const s=Math.max(c[2]-c[0],c[3]-c[1]);for(let x=c[0];x<=c[2]+11;x+=12)for(let z=c[1];z<=c[3]+11;z+=12)um(Math.min(x,c[2]),Math.min(z,c[3]),14,q=>{K[q]=Math.max(K[q],s>5?40:8)})}}catch{console.log('ohne kol')}
const schiene=P=>P.forEach(p=>um(p[0],p[1],34,q=>{K[q]=Math.max(K[q],25)}));
const DX=[1,1,0,-1,-1,-1,0,1],DZ=[0,1,1,1,0,-1,-1,-1];
export function suche(a,da,b,db){const N=NX*NZ*8,D=new Float32Array(N).fill(Infinity),V=new Int32Array(N).fill(-1),H=[],W=[];const rein=(w,s)=>{let i=H.length;H.push(s);W.push(w);while(i){const p=i-1>>1;if(W[p]<=w)break;H[i]=H[p];W[i]=W[p];i=p}H[i]=s;W[i]=w};
  const s0=key(...a)*8+da,z=key(...b),bx=z%NX,bz=z/NX|0;D[s0]=0;rein(0,s0);while(H.length){const s=H[0],l=H.pop(),lw=W.pop(),n=H.length;if(n){let i=0;for(;;){let q=2*i+1;if(q>=n)break;if(q+1<n&&W[q+1]<W[q])q++;if(W[q]>=lw)break;H[i]=H[q];W[i]=W[q];i=q}H[i]=l;W[i]=lw}
    const c=s>>3,d=s&7;if(c==z&&(db<0||d==db)){const R=[];for(let q=s;q>=0;q=V[q])R.push([X0+(q>>3)%NX*C,Z0+((q>>3)/NX|0)*C]);return{R:R.reverse(),w:D[s]}}
    const x=c%NX,y=c/NX|0;for(const t of[0,1,-1]){const e=d+t&7,g=t?2:3;let w=0,X=x,Y=y;for(let i=0;i<g;i++){X+=DX[e];Y+=DZ[e];if(X<0||Y<0||X>=NX||Y>=NZ){w=Infinity;break}w+=K[Y*NX+X]*(e&1?1.414:1)}if(w==Infinity)continue;if(!t)for(let i=0;i<0;i++);w+=t?2.5:0;
      // Zwischenschritte: gerade auch einzeln, damit das Ziel getroffen wird
      const o=(Y*NX+X)*8+e,W2=D[s]+w;if(W2<D[o]-1e-4){D[o]=W2;V[o]=s;rein(W2,o)}if(!t){const o2=((y+DZ[e])*NX+x+DX[e])*8+e,w2=D[s]+K[o2>>3]*(e&1?1.414:1);if(w2<D[o2]-1e-4){D[o2]=w2;V[o2]=s;rein(w2,o2)}}}}
  return null}
const dicht=R=>{const o=[R[0]];for(let i=1;i<R.length;i++){const a=R[i-1],b=R[i],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/12));for(let j=1;j<=n;j++)o.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}return o};
const glatt=(P,n=60)=>{for(let r=0;r<n;r++){const a=P.map(p=>p.slice());for(let i=2;i<P.length-2;i++)for(const k of[0,1])P[i][k]=(a[i-1][k]+2*a[i][k]+a[i+1][k])/4}return P};

// vorhandene Linien: daneben teuer, kreuzen erlaubt
for(const l of L.LINIEN_B)if(l.i<3)for(const p of l.p)um(p[0],p[1],40,q=>{K[q]=Math.max(K[q],l.i==1&&p[0]<-4200?400:p[0]>-1960&&p[0]<-1500&&p[1]<-200?60:22)});
const START=[-1700,-209],HALTE=JSON.parse(process.argv[2]||'[]');
const P=[[-1848,-209,4],...HALTE];let R=[],dir=4;for(let i=1;i<P.length;i++){const r=suche(P[i-1],dir,P[i],P[i][2]??-1);if(!r){console.log('kein Weg nach',P[i]);process.exit(1)}const q=r.R;R.push(...(i>1?q.slice(1):q));const u=q.at(-1),v=q.at(-2);dir=[0,1,2,3,4,5,6,7].find(e=>DX[e]==Math.sign(u[0]-v[0])&&DZ[e]==Math.sign(u[1]-v[1]));console.log('bis',P[i].slice(0,2).join(),'Kosten',r.w|0,'Teile',q.length)}
const G=glatt(dicht([[-1690,-209],[-1800,-209],...R.slice(1)]),70);let l=0,w=0;for(let i=1;i<G.length;i++)l+=Math.hypot(G[i][0]-G[i-1][0],G[i][1]-G[i-1][1]);for(const p of G)if(L.kueste(...p)>-5)w++;
let rm=1e9,wo;for(let i=4;i<G.length-4;i++){const a=G[i-4],b=G[i],c=G[i+4],s=Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])),r=Math.hypot(a[0]-b[0],a[1]-b[1])*Math.hypot(b[0]-c[0],b[1]-c[1])*Math.hypot(a[0]-c[0],a[1]-c[1])/(2*s||1e-9);if(r<rm){rm=r;wo=b.map(Math.round)}}
let hm=0,hw;for(const p of G){const h=L.bergH(p[0],p[1]);if(h>hm){hm=h;hw=p.map(Math.round)}}
const B=G.filter(p=>L.bergH(p[0],p[1])>.35).map(p=>p.map(Math.round)+':'+L.bergH(p[0],p[1]).toFixed(1));console.log('Boden über 0,35 m:',B.length,B.filter((_,i)=>i%5==0).join(' '));
console.log('Länge',l|0,'Wasser',w*12,'kleinster Radius',rm|0,wo,'höchster Boden',hm.toFixed(1),hw);
const kr=[];for(const x of L.LINIEN_B)if(x.i<3)for(let i=1;i<G.length;i++)for(const p of x.p)if(Math.hypot(p[0]-G[i][0],p[1]-G[i][1])<9){const e=kr.at(-1);if(!e||e[0]!=x.n||Math.hypot(e[1]-G[i][0],e[2]-G[i][1])>60)kr.push([x.n,G[i][0]|0,G[i][1]|0])}console.log('nah an anderen Gleisen',JSON.stringify(kr));
console.log(L.VORORTE.map(v=>{let d=1e9,q;for(const p of G){const e=Math.max(Math.abs(p[0]-v.x)-v.ni*L.P/2,Math.abs(p[1]-v.z)-v.nj*L.P/2);if(e<d){d=e;q=p}}return d<260?`${v.n} ${d|0} m @${q.map(Math.round)}`:0}).filter(Boolean).join(' | '));
writeFileSync('/tmp/re4.json',JSON.stringify(G.filter((p,i)=>i%3==0||i==G.length-1).map(p=>p.map(Math.round))));
