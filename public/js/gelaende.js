// Kartenbild: Gelände als weiche Fläche in Kacheln, alles Gebaute als Formen. So bleibt die Karte in jeder Zoomstufe scharf
import {W,RA,NORD,PLAN,N,HB,mitte,aussen,GEF} from './world.js';
import {SEEN,seeRand,bergH,PLATZ,VORORTE,vkx,vkz,vmx,vmz,zelle,KAI,WPLATZ,STAUSEE} from './land.js';
import {FELDER,RAST} from './umland.js';
import {inNeu} from './neugeo.js';
import {HAEUSER} from './neudaten.js';
const P=72,gl=(a,b,v)=>{const t=v<=a?0:v>=b?1:(v-a)/(b-a);return t*t*(3-2*t)};
const GRUEN=[104,152,82],SAND=[214,196,146],NASS=[190,176,136],FLACH=[104,190,188],TIEF=[42,111,138];
// Geländebild ab (x0,z0), s = Bildpunkte je Meter. Küste und Höhe werden auf einem Raster bestimmt und dazwischen glatt gerechnet
export function gelaende(x0,z0,s,px,R=4){const n=Math.ceil(px/R)+3,A=new Float32Array(n*n),H=new Float32Array(n*n),C=new Float32Array(n*n*3),d=R/s;let berg=false;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=x0+(i-1)*d,z=z0+(j-1)*d,k=j*n+i,a=A[k]=aussen(x,z);if(a<62){const h=x<-RA?bergH(x,z):0;H[k]=h;if(h>.5)berg=true}const r=.5*Math.sin(x*.031+z*.017)*Math.sin(z*.037-x*.013)+.3*Math.sin(x*.11+z*.07)*Math.sin(z*.093-x*.05);let c=GRUEN;if(a<50&&inNeu(x,z))c=W.bodenNeu?.(x,z)||c;else if(x<-3690&&a<50&&W.bodenWest)c=W.bodenWest(x,z);const q=1+r*.13;C[k*3]=c[0]*q;C[k*3+1]=c[1]*q;C[k*3+2]=c[2]*q}
  const cv=document.createElement('canvas');cv.width=cv.height=px;const g=cv.getContext('2d'),I=g.createImageData(px,px),D=I.data,w=Math.max(.6,.75/s);
  for(let y=0,o=0;y<px;y++){const v=y/R+1,j=v|0,fy=v-j;for(let x=0;x<px;x++,o+=4){const u=x/R+1,i=u|0,fx=u-i,k=j*n+i,w0=(1-fx)*(1-fy),w1=fx*(1-fy),w2=(1-fx)*fy,w3=fx*fy,L=(T)=>T[k]*w0+T[k+1]*w1+T[k+n]*w2+T[k+n+1]*w3,a=L(A);let r,e,b;
    if(a>60+w){const t=gl(60,190,a),f=1-gl(60,60+Math.max(5,3*w),a);r=FLACH[0]+(TIEF[0]-FLACH[0])*t+f*70;e=FLACH[1]+(TIEF[1]-FLACH[1])*t+f*45;b=FLACH[2]+(TIEF[2]-FLACH[2])*t+f*45}
    else{const K=k*3,c0=C[K]*w0+C[K+3]*w1+C[K+n*3]*w2+C[K+n*3+3]*w3,c1=C[K+1]*w0+C[K+4]*w1+C[K+n*3+1]*w2+C[K+n*3+4]*w3,c2=C[K+2]*w0+C[K+5]*w1+C[K+n*3+2]*w2+C[K+n*3+5]*w3;r=c0;e=c1;b=c2;
      if(berg){const h=L(H);if(h>.5){const sx=((H[k+1]-H[k])*(1-fy)+(H[k+n+1]-H[k+n])*fy)/d,sz=((H[k+n]-H[k])*(1-fx)+(H[k+n+1]-H[k+1])*fx)/d,west=x0<-3690&&!inNeu(x0,z0),t=gl(4,90,h),f=west?[186,110,72]:[150,150,132];r+=(f[0]-r)*t*.75;e+=(f[1]-e)*t*.75;b+=(f[2]-b)*t*.75;if(!west&&z0<0&&x0>-6700){const q=gl(122,146,h);r+=(238-r)*q;e+=(243-e)*q;b+=(246-b)*q}const l=Math.max(.52,Math.min(1.3,1+(sx+sz)*.55));r*=l;e*=l;b*=l;if(s>.9){const m=h/10,q=Math.abs(m-Math.round(m))*10/Math.max(.05,Math.hypot(sx,sz));if(q<.9&&h>3){r*=.86;e*=.86;b*=.86}}}}
      const t=gl(42-w,42+w,a),q=gl(50,58,a);r+=(SAND[0]+(NASS[0]-SAND[0])*q-r)*t;e+=(SAND[1]+(NASS[1]-SAND[1])*q-e)*t;b+=(SAND[2]+(NASS[2]-SAND[2])*q-b)*t;const u2=gl(60-w,60+w,a);r+=(FLACH[0]+70-r)*u2;e+=(FLACH[1]+45-e)*u2;b+=(FLACH[2]+45-b)*u2}
    D[o]=r;D[o+1]=e;D[o+2]=b;D[o+3]=255}}
  g.putImageData(I,0,0);return cv}
// ---------- Kacheln ----------
const KP=256,KT=new Map();let auftrag=[];
export const stufe=f=>f>2.2?2:f>1.1?1:.5; // f in Gerätepixeln je Meter; das Gelände ist weich, halbe Auflösung reicht
// Zeichnet alle fertigen Kacheln und merkt sich die fehlenden; liefert deren Anzahl
export function kacheln(g,x0,z0,x1,z1,s,sofort){const m=KP/s,L=[];let fehlt=0;for(let j=Math.floor(z0/m);j*m<z1;j++)for(let i=Math.floor(x0/m);i*m<x1;i++){const k=s+'|'+i+'|'+j;let c=KT.get(k);if(!c&&sofort)c=bau(k);if(c){KT.delete(k);KT.set(k,c);g?.drawImage(c,i*m-.02,j*m-.02,m+.04,m+.04)}else{fehlt++;const e=(i+.5)*m-(x0+x1)/2,f=(j+.5)*m-(z0+z1)/2;L.push([e*e+f*f,k])}}auftrag=L.sort((a,b)=>a[0]-b[0]).map(q=>q[1]);return fehlt}
function bau(k){const[s,i,j]=k.split('|').map(Number),c=gelaende(i*KP/s,j*KP/s,s,KP);KT.set(k,c);if(KT.size>420)KT.delete(KT.keys().next().value);return c}
// Rechnet fehlende Kacheln, höchstens ms Millisekunden lang; wahr, wenn etwas fertig wurde
export function rechne(ms=8){const t=performance.now();let n=0;while(auftrag.length&&(!n||performance.now()-t<ms)){const k=auftrag.shift();if(!KT.has(k)){bau(k);n++}}return n>0}
// ---------- Formen (in Weltkoordinaten) ----------
const LOS={6:'#7d9a62',7:'#7d9a62',8:'#7d9a62',9:'#86986a',0:'#6aa050',d:'#5f9a4a',R:'#7d9a62',V:'#7d9a62',h:'#7d9a62',a:'#86986a',P:'#5f9a4a',U:'#5f9a4a',F:'#6aa050',Y:'#6aa050',Q:'#8fae7a',O:'#8a9a72',b:'#8a9a62',c:'#7fa060',3:'#8a9a62',D:'#8b8f96',4:'#8b8f96',S:'#a39a8a',W:'#a39a8a',N:'#94809c',1:'#9a8f86'};
let GEB=null;const haeuser=()=>GEB??=HAEUSER.map(([a,b,c,d,h])=>({x0:a,z0:b,x1:c,z1:d,y0:0,y1:h})).concat(W.col.filter(c=>!inNeu(c.x0,c.z0)&&c.y1-c.y0>2.4&&c.y0<4.5&&c.y0>-3&&c.x1-c.x0>2.2&&c.z1-c.z0>2.2)).sort((a,b)=>a.y1-b.y1);
export function formen(g,x0,z0,x1,z1,f){const q=(a,b,c,d,s)=>{if(c>x0&&a<x1&&d>z0&&b<z1){g.fillStyle=s;g.fillRect(a,b,c-a,d-b);return 1}},rund=(a,b,c,d,r,s)=>{if(c>x0&&a<x1&&d>z0&&b<z1){g.fillStyle=s;g.beginPath();g.roundRect(a,b,c-a,d-b,r);g.fill();return 1}};
  // Felder mit Furchen
  for(const[F,c]of[[FELDER,4],[W.westFeld||[],4]])for(const e of F)if(q(e[0],e[1],e[2],e[3],typeof e[c]=='string'?e[c]:`rgb(${e[c].map(v=>v|0)})`)&&f>.7){g.strokeStyle='rgba(60,50,20,.16)';g.lineWidth=1.1;g.beginPath();for(let x=e[0]+4;x<e[2];x+=5){g.moveTo(x,e[1]);g.lineTo(x,e[3])}g.stroke()}
  for(const e of KAI)q(e[0],e[1],e[2],e[3],e==KAI[0]?'#8d9094':'#b89a72');WPLATZ.forEach((e,i)=>{if(q(e[0],e[1],e[2],e[3],i==3?'#2f527f':'#8d8578')&&i==3&&f>.5)for(let z=e[1]+8;z<e[3]-4;z+=8)q(e[0]+3,z,e[2]-3,z+3.4,'#1d3050')});for(const e of PLATZ)q(e[0],e[1],e[2],e[3],'#8d9094');
  // Seen
  for(const s of SEEN)if(s.x+s.r*1.5>x0&&s.x-s.r*1.5<x1&&s.z+s.r*1.5>z0&&s.z-s.r*1.5<z1){g.beginPath();for(let i=0;i<=90;i++){const w=i/90*6.2832,r=seeRand(s,w);g.lineTo(s.x+Math.sin(w)*r,s.z+Math.cos(w)*r)}g.strokeStyle='#d6c492';g.lineWidth=8;g.stroke();g.fillStyle='#4a9fb4';g.fill();g.strokeStyle='#9fd6da';g.lineWidth=1.6;g.stroke()}
  {const s=STAUSEE;g.fillStyle='#4a9fb4';g.beginPath();g.ellipse(s.x,s.z,s.rx*1.06,s.rz*1.06,0,0,7);g.fill();g.fillStyle='#7ba552';g.beginPath();g.ellipse(-4370,-640,104,96,0,0,7);g.fill()}
  // Orte
  for(const v of VORORTE){if(v.x+v.ni*P/2+9<x0||v.x-v.ni*P/2-9>x1||v.z+v.nj*P/2+9<z0||v.z-v.nj*P/2-9>z1)continue;for(let j=0;j<v.nj;j++)for(let i=0;i<v.ni;i++)if(zelle(v,i,j))q(vkx(v,i)-7,vkz(v,j)-7,vkx(v,i+1)+7,vkz(v,j+1)+7,'#4a4d53');for(let j=0;j<v.nj;j++)for(let i=0;i<v.ni;i++)if(zelle(v,i,j)){const x=vmx(v,i),z=vmz(v,j);rund(x-HB,z-HB,x+HB,z+HB,3,'#b7b2a6');rund(x-HB+4,z-HB+4,x+HB-4,z+HB-4,1.5,LOS[v.plan[j][i]]||'#a39f94')}}
  // Asterburg
  if(x1>-RA-5&&x0<RA+60&&z1>-RA-NORD-5&&z0<RA+5){q(-RA-4,-RA-4,RA+4,RA+4,'#a8a498');q(-RA,-RA,RA,RA,'#4a4d53');for(const k of W.karte)q(...k);PLAN.forEach((z,j)=>[...z].forEach((t,i)=>{const x=mitte(i),y=mitte(j);rund(x-HB,y-HB,x+HB,y+HB,3,'#b7b2a6');rund(x-HB+4,y-HB+4,x+HB-4,y+HB-4,1.5,LOS[t]||'#9d9a92')}))}
  // Gefängnis
  {const X=GEF.x,Z=GEF.z;q(X-96,Z-5,X-62,Z+5,'#7a7b7d');q(X-62,Z-52,X+62,Z+52,'#a9aaa2');q(X-14,Z-12,X+12,Z+12,'#b0633f');for(const[a,b,c,d]of[[-50,-46,14,-20],[14,-46,46,-20],[20,18,50,44],[-50,18,-22,44]]){q(X+a+2.5,Z+b+2.5,X+c+2.5,Z+d+2.5,'rgba(12,20,30,.34)');q(X+a,Z+b,X+c,Z+d,'#d8ccb4')}q(X-62,Z-52.6,X+62,Z-51.4,'#d8d4c8');q(X-62,Z+51.4,X+62,Z+52.6,'#d8d4c8');q(X+61.4,Z-52,X+62.6,Z+52,'#d8d4c8');q(X-62.6,Z-52,X-61.4,Z-4,'#d8d4c8');q(X-62.6,Z+4,X-61.4,Z+52,'#d8d4c8')}
  q(RAST.x-HB,RAST.z-HB,RAST.x+HB,RAST.z+HB,'#a7a9aa');
  // Stege
  for(const l of W.liegen){const a=Math.min(l.x,l.ex),b=Math.max(l.x,l.ex),c=Math.min(l.z,l.ez),d=Math.max(l.z,l.ez),k=l.w/2;q(a-(l.dz?k:0),c-(l.dx?k:0),b+(l.dz?k:0),d+(l.dx?k:0),'#8a6a48')}
  // Bäume
  if(f>.24){const r=f>.8?1:1.25;g.fillStyle='rgba(20,40,24,.32)';if(f>1){g.beginPath();for(const t of W.baum)if(t[0]>x0-5&&t[0]<x1+5&&t[1]>z0-5&&t[1]<z1+5&&t[2]!=5&&t[2]!=6){g.moveTo(t[0]+1.2+2.3*t[3],t[1]+1.2);g.arc(t[0]+1.2,t[1]+1.2,2.3*t[3],0,7)}g.fill()}for(const k of[0,1]){g.fillStyle=k?'#4f8a4a':'#3f7544';g.beginPath();let i=0;for(const t of W.baum)if(t[0]>x0-5&&t[0]<x1+5&&t[1]>z0-5&&t[1]<z1+5&&t[2]!=5&&t[2]!=6&&(++i&1)==k){const R=2.3*(t[3]||1)*r;g.moveTo(t[0]+R,t[1]);g.arc(t[0],t[1],R,0,7)}g.fill()}}
  // Gebäude mit Schlagschatten, hohe Häuser heller
  const G=haeuser(),L=G.filter(c=>c.x1>x0&&c.x0<x1+20&&c.z1>z0&&c.z0<z1+20);if(f>.4){g.fillStyle='rgba(12,20,30,.34)';for(const c of L){const h=Math.min(9,c.y1*.22);g.beginPath();g.moveTo(c.x0,c.z1);g.lineTo(c.x0+h,c.z1+h);g.lineTo(c.x1+h,c.z1+h);g.lineTo(c.x1+h,c.z0+h);g.lineTo(c.x1,c.z0);g.lineTo(c.x1,c.z1);g.fill()}}
  for(const c of L){const h=c.y1;g.fillStyle=h>32?'#d4dbe2':h>16?'#bcc2c9':h>8?'#b3a79c':'#b98a6c';g.fillRect(c.x0,c.z0,c.x1-c.x0,c.z1-c.z0);if(f>1.1){g.strokeStyle='rgba(30,28,34,.55)';g.lineWidth=Math.max(.35,1/f);g.strokeRect(c.x0,c.z0,c.x1-c.x0,c.z1-c.z0);if(f>1.8&&c.x1-c.x0>7&&c.z1-c.z0>7){g.strokeStyle='rgba(255,255,255,.35)';g.strokeRect(c.x0+1.2,c.z0+1.2,c.x1-c.x0-2.4,c.z1-c.z0-2.4)}}}}
