// Sichtbare Schäden: Karosserie verformt sich dort, wo es kracht (Haube, Heck, Türen, Dach), Scheiben reißen und brechen, Lampen gehen aus.
// c.dm = {b:[[x,y,z,nx,nz,tiefe,radius]…] Beulen in Autokoordinaten, zo:{v,h,l,r} Zonen 0..1, s:{v,h,l,r} Scheiben 0 heil · 1 gerissen · 2 weg, li:Bits kaputter Lampen}
import {G,cl,rnd,hyp} from './state.js';
import {MB,M4,MAT as M} from './engine.js';
import {CARS,SPEC} from './models.js';
const STARR=k=>{const d=CARS[k];return !d||d.zwei||d.flug||d.boot||k=='panzer'};
const neu=()=>({b:[],zo:{v:0,h:0,l:0,r:0},s:{v:0,h:0,l:0,r:0},li:0,loch:[],alt:1,ab:null});
export const heil=c=>{if(c.dm){c.dm=null;c.dmV=0}};
export const ZN={v:'Front',h:'Heck',l:'linke Seite',r:'rechte Seite'};
// ---------- Schaden eintragen ----------
export function delle(c,lx,ly,lz,tiefe,radius,netz=true){if(STARR(c.kind)||!(tiefe>.008))return;const d=c.dm||(c.dm=neu()),X=c.W/2,Z=c.L/2;lx=cl(lx,-X,X);lz=cl(lz,-Z,Z);
  const qx=Math.abs(lx)/X,qz=Math.abs(lz)/Z,laengs=Math.abs(lz)>Z-.75&&qz>=qx*.8,zone=laengs?lz>0?'v':'h':lx>0?'l':'r';
  let nx=laengs?-Math.sign(lx)*qx*.35:-Math.sign(lx||1),nz=laengs?-Math.sign(lz):-Math.sign(lz)*qz*.15;const l=hyp(nx,nz);nx/=l;nz/=l;
  const max=laengs?Math.min(.62,c.L*.13):Math.min(.3,c.W*.15);tiefe=Math.min(max,tiefe*(laengs?1:.62));
  // gleiche Stelle: Beule wird tiefer statt neu
  let b=null,bd=.55;for(const q of d.b){const e=hyp(q[0]-lx,q[2]-lz);if(e<bd&&q[3]*nx+q[4]*nz>.6){bd=e;b=q}}if(!b&&d.b.length>=18)b=d.b[d.b.length*Math.random()|0];
  if(b){b[5]=Math.min(max,b[5]+tiefe*.55);b[6]=Math.min(1.7,Math.max(b[6],radius))}else d.b.push([lx,ly,lz,nx,nz,tiefe,radius]);
  const z0=d.zo[zone],z1=d.zo[zone]=Math.min(1,z0+tiefe*(laengs?1.5:2.6));
  // Lampen an der getroffenen Ecke (1 vorne links, 2 vorne rechts, 4 hinten links, 8 hinten rechts)
  if(laengs&&z1>.12){const bit=zone=='v'?1:4;for(const[s,m]of[[1,bit],[-1,bit*2]])if(!(d.li&m)&&(lx*s>-.15||z1>.55)&&(lx*s>.25||z1>.3)){d.li|=m;scherben(c,s*X*.7,.7,lz>0?Z:-Z,7)}}
  // Scheiben: reißen ab mittlerem, brechen bei starkem Schaden
  if(z1>(laengs?.34:.2)&&d.s[zone]<1)scheibe(c,zone,1);if(z1>(laengs?.72:.48)&&d.s[zone]<2)scheibe(c,zone,2);if(zone=='v'&&z1>.95&&d.s.h<1)scheibe(c,'h',1);
  if(tiefe>.12)scherben(c,lx,ly,lz,5,1);d.alt=1;
  if(netz&&G.netz&&c.own&&G.t-(d.nT||0)>.15){d.nT=G.t;G.netz.ev({k:'delle',id:c.id,v:[lx,ly,lz,tiefe/(laengs?1:.62),radius].map(q=>Math.round(q*100)/100)})}}
function scheibe(c,z,stufe){const d=c.dm;if(d.s[z]>=stufe)return;d.s[z]=stufe;d.alt=1;const X=c.W/2,Z=c.L/2;if(stufe>1)scherben(c,z=='l'?X*.9:z=='r'?-X*.9:0,1.1,z=='v'?Z*.25:z=='h'?-Z*.45:0,22)}
function scherben(c,lx,ly,lz,n,blech){const s=Math.sin(c.h),k=Math.cos(c.h),x=c.x+lx*k+lz*s,z=c.z-lx*s+lz*k;for(let i=0;i<n;i++)G.fx.push({x:x+rnd(-.3,.3),y:(c.y||0)+ly+rnd(-.15,.2),z:z+rnd(-.3,.3),vx:c.vx*.5+rnd(-2,2),vy:rnd(.6,3),vz:c.vz*.5+rnd(-2,2),g:11,l:rnd(.5,1.1),s:rnd(.014,blech?.05:.026),c:blech?[.16,.16,.17]:[.62,.78,.82],a:.95,k:0,r:rnd(6)})}
// Treffer an einer Weltstelle: v = Tempo in m/s
export function beule(c,v,x,z,y){if(v<3.2)return;const s=Math.sin(c.h),k=Math.cos(c.h),dx=x-c.x,dz=z-c.z,m=cl(1.5/(CARS[c.kind]?.m||1),.3,1.15);delle(c,dx*k-dz*s,y??.62,dx*s+dz*k,(v-3)*.019*m,cl(.5+v*.022,.55,1.25))}
// Schuss: kleines Loch, Scheiben reißen beim ersten und brechen beim dritten Treffer
export function einschuss(c,x,y,z){if(STARR(c.kind))return;const d=c.dm||(c.dm=neu()),s=Math.sin(c.h),k=Math.cos(c.h),dx=x-c.x,dz=z-c.z,lx=dx*k-dz*s,lz=dx*s+dz*k,ly=y-(c.y||0),H=(CARS[c.kind].H||SPECH(c.kind));
  if(ly>H*.58&&ly<H*.93){const vorn=Math.abs(lz)/c.L>Math.abs(lx)/c.W*.42,zo=vorn?lz>0?'v':'h':lx>0?'l':'r';d.sn??={};d.sn[zo]=(d.sn[zo]||0)+1;scheibe(c,zo,d.sn[zo]>2?2:1);scherben(c,lx,ly,lz,4)}
  else{if(d.loch.length<26)d.loch.push([lx,ly,lz]);const bit=(lz>0?1:4)*(lx>0?1:2);if(Math.abs(lz)>c.L/2-.35&&Math.abs(lx)>c.W*.22&&ly>.4&&ly<.95&&!(d.li&bit)){d.li|=bit;scherben(c,lx,ly,lz,8)}}d.alt=1}
let hoehen={};const SPECH=k=>hoehen[k]??(roh(k).H||1.4);
// Explosion oder Ausbrennen: rundherum zerknautscht, alle Scheiben weg
export function zerfetzt(c){if(STARR(c.kind))return;const X=c.W/2,Z=c.L/2;c.dm??=neu();for(const[x,z,t]of[[.3,Z,.5],[-X,.5,.3],[X,-.7,.3],[-.4,-Z,.45],[X*.5,Z,.4]])delle(c,x,.8,z,t,1.3,false);Object.assign(c.dm.s,{v:2,h:2,l:2,r:2});c.dm.li=15;c.dm.dach=.22;c.dm.alt=1}
// ---------- Auswirkung aufs Fahren: 1 = wie neu ----------
// Je kaputter, desto schlechter: weniger Leistung, schwächere Bremsen, weniger Halt, die Lenkung zieht zur eingedrückten Seite und flattert, der Motor stottert
export const defekt=c=>c.max?cl((1-c.hp/c.max-.08)/.85,0,1):0;
export function kraft(c){const d=c.dm,z=defekt(c);let k=1-.5*z;if(d)k*=1-.24*d.zo.v;return Math.max(.36,k)}
export const halt=c=>1-.3*defekt(c)+(c==G.me?.car?G.boni?.f||0:0),bremse=c=>1-.4*defekt(c)-(c.dm?.12*Math.max(c.dm.zo.l,c.dm.zo.r):0);
export function zug(c){const d=c.dm,z=defekt(c);let q=d?(d.zo.l-d.zo.r)*(.05+.075*z):0;if(z>.3&&c.drv?.t=='me')q+=Math.sin(G.t*8.3)*Math.sin(G.t*3.1)*(z-.3)*.06;return q}
// Zündaussetzer ab etwa halb kaputt, je schlimmer, desto öfter
export function stottert(c,dt){const z=defekt(c);if(z<.5||c.drv?.t!='me')return false;if(c.aus1>G.t)return true;if(Math.random()<dt*(z-.45)*1.7){c.aus1=G.t+.12+Math.random()*.28;G.ton?.klick?.();return true}return false}
const TEXTE=[[.3,'Dein Auto hat gelitten','Es zieht schlechter und bremst später.'],[.55,'Der Motor stottert','Eine Werkstatt oder Lackiererei macht es wieder heil.'],[.8,'Das Auto fällt fast auseinander','Fahr vorsichtig oder nimm ein anderes.']];
export function defektMelden(c){const z=defekt(c),n=TEXTE.filter(t=>z>=t[0]).length;if(n>(c.dfN||0))G.hud?.meldung(TEXTE[n-1][1],TEXTE[n-1][2],2.8);c.dfN=n}
// ---------- Netze ----------
// Vorlage je Fahrzeugart: Dreiecke so lange geteilt, bis keine Kante länger als 32 cm ist, sonst knickt das Blech nicht
const VOR={};
function fein(q,max){const d=q.vb?q:q.data(),f0=new Float32Array(d.vb),u0=new Uint8Array(d.vb),n0=f0.length/7,F=[],n8=new Int8Array(d.vb);
  const P=[],N=[],C=[],U=[];for(let i=0;i<n0;i++){P.push(f0[i*7],f0[i*7+1],f0[i*7+2]);U.push(f0[i*7+5],f0[i*7+6]);const o=i*28;N.push(n8[o+12],n8[o+13],n8[o+14]);C.push(u0[o+16],u0[o+17],u0[o+18],u0[o+19])}
  let I=[...d.ib];for(let r=0;r<4;r++){const M_=new Map(),J=[];let neuE=0;const mitte=(a,b)=>{const k=a<b?a*1e6+b:b*1e6+a;let m=M_.get(k);if(m!=null)return m;const e=hyp(P[a*3]-P[b*3],P[a*3+1]-P[b*3+1],P[a*3+2]-P[b*3+2]);if(e<=max){M_.set(k,-1);return-1}m=P.length/3;for(let i=0;i<3;i++){P.push((P[a*3+i]+P[b*3+i])/2);N.push((N[a*3+i]+N[b*3+i])/2)}for(let i=0;i<3;i++)C.push((C[a*4+i]+C[b*4+i])/2);C.push(C[a*4+3]);U.push((U[a*2]+U[b*2])/2,(U[a*2+1]+U[b*2+1])/2);M_.set(k,m);neuE++;return m};
    for(let i=0;i<I.length;i+=3){let a=I[i],b=I[i+1],c=I[i+2],x=mitte(a,b),y=mitte(b,c),z=mitte(c,a);const n=(x>=0)+(y>=0)+(z>=0);if(!n)J.push(a,b,c);else if(n==3)J.push(a,x,z,x,b,y,z,y,c,x,y,z);
      else{while(x<0||n==2&&y<0){[a,b,c]=[b,c,a];[x,y,z]=[y,z,x]}if(n==1)J.push(a,x,c,x,b,c);else J.push(x,b,y,a,x,y,a,y,c)}}I=J;if(!neuE||P.length>90000)break}
  return{P:Float32Array.from(P),N:Int8Array.from(N),C:Uint8Array.from(C),U:Float32Array.from(U),I:Uint32Array.from(I),n:P.length/3}}
function roh(k){let v=VOR[k];if(v)return v;const s=SPEC[k](),teil=(m,o,max)=>m&&({...fein(m,max),o:o||[0,0,0]});v=VOR[k]={H:s.H,L:s.L,W:s.W,body:teil(s.body,null,.32),glass:teil(s.glass,null,.4),tuer:s.doors.map(d=>({s:d.s,m:teil(d.m,d.p,.32),g:teil(d.g,d.p,.4)}))};hoehen[k]=s.H||1.4;
  // Scheiben nach Lage sortieren: vorn, hinten, links, rechts
  const g=v.glass;if(g){g.art=new Uint8Array(g.I.length/3);let zm=0;for(let i=0;i<g.n;i++)zm+=g.P[i*3+2]/g.n;for(let t=0;t<g.art.length;t++){const[a,b,c]=[0,1,2].map(q=>g.I[t*3+q]*3),P=g.P,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],nx=Math.abs(uy*vz-uz*vy),nz=Math.abs(ux*vy-uy*vx),z=(P[a+2]+P[b+2]+P[c+2])/3,x=P[a]+P[b]+P[c];g.art[t]=nz>nx?z>zm?0:1:x>0?2:3}}
  return v}
const Z4=['v','h','l','r'],rausch=(x,y,z)=>Math.sin(x*9.1+y*5.3+z*3.7)*.5+Math.sin(z*11.3-x*6.1+y*8.9+2)*.35+Math.sin(y*17.1+z*13.7+x*15.1)*.25;
// Verschobene Stelle eines Punktes (x,y,z in Autokoordinaten); w = wie stark hier
function schieb(d,x,y,z,o){let X=x,Y=y,Zz=z,w0=0;const r=rausch(x,y,z);for(const b of d.b){const dx=x-b[0],dy=(y-b[1])*.72,dz=z-b[2],R=b[6]*(.8+b[5]*.9),q=(dx*dx+dy*dy+dz*dz)/(R*R);if(q>=1)continue;const w=(1-q)**1.6,t=b[5]*w;X+=b[3]*t*(1+r*.34);Zz+=b[4]*t*(1+r*.34);
    // Blech wirft sich auf: Haube und Kofferraum heben sich, Seitenwände wellen sich
    if(Math.abs(b[4])>.6)Y+=t*(y>.62?.34+r*.42:-.06+r*.12);else{Y+=t*r*.22;Zz+=t*r*.2}w0=Math.max(w0,w*Math.min(1,b[5]*3.2))}
  if(d.dach&&y>1){const t=d.dach*Math.min(1,(y-1)*2.4);Y-=t*(1+r*.6)}o[0]=X;o[1]=Y;o[2]=Zz;return w0}
const o3=[0,0,0];
function forme(v,d,lampen,weg){const n=v.n,vb=new ArrayBuffer(n*28),f=new Float32Array(vb),b=new Int8Array(vb),u=new Uint8Array(vb),W=new Float32Array(n),[ox,oy,oz]=v.o;
  for(let i=0;i<n;i++){const p=i*3,q=i*7,k=i*28,x=v.P[p]+ox,y=v.P[p+1]+oy,z=v.P[p+2]+oz,w=W[i]=schieb(d,x,y,z,o3);f[q]=o3[0]-ox;f[q+1]=o3[1]-oy;f[q+2]=o3[2]-oz;f[q+5]=v.U[i*2];f[q+6]=v.U[i*2+1];b[k+12]=v.N[p];b[k+13]=v.N[p+1];b[k+14]=v.N[p+2];
    let c0=v.C[i*4],c1=v.C[i*4+1],c2=v.C[i*4+2],m=v.C[i*4+3];
    if((m==M.LICHT||m==M.RUECK)&&d.li&(z>0?1:4)*(x>0?1:2)){m=M.MATT;const e=w>.2||rausch(x*3,y*3,z*3)>0?26:70;c0=c1=c2=e}
    else if(w>.18){// Lack: Kratzer bis aufs Blech, Schmutz in den Falten
      const r=rausch(x*2.3+3,y*3.1,z*2.7),e=1-Math.min(.45,w*.42*(1+r*.5));c0*=e;c1*=e;c2*=e;if(m==M.LACK&&w>.42&&r>.42){m=M.METALL;c0=c1=c2=118+r*30}}
    u[k+16]=c0;u[k+17]=c1;u[k+18]=c2;u[k+19]=m}
  // Normalen dort neu rechnen, wo sich etwas bewegt hat
  const S=new Float32Array(n*3),I=v.I;for(let t=0;t<I.length;t+=3){const a=I[t],e=I[t+1],c=I[t+2];if(!(W[a]>0||W[e]>0||W[c]>0||d.dach))continue;const A=a*7,E=e*7,C=c*7,ux=f[E]-f[A],uy=f[E+1]-f[A+1],uz=f[E+2]-f[A+2],vx=f[C]-f[A],vy=f[C+1]-f[A+1],vz=f[C+2]-f[A+2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;if(nx*(v.N[a*3]+v.N[e*3]+v.N[c*3])+ny*(v.N[a*3+1]+v.N[e*3+1]+v.N[c*3+1])+nz*(v.N[a*3+2]+v.N[e*3+2]+v.N[c*3+2])<0&&hyp(v.N[a*3],v.N[a*3+1],v.N[a*3+2])>9){nx=-nx;ny=-ny;nz=-nz}for(const q of[a,e,c]){S[q*3]+=nx;S[q*3+1]+=ny;S[q*3+2]+=nz}}
  for(let i=0;i<n;i++){const l=hyp(S[i*3],S[i*3+1],S[i*3+2]);if(l<1e-9)continue;const k=i*28;for(let j=0;j<3;j++)b[k+12+j]=S[i*3+j]/l*126}
  let ib=I;if(weg){const J=[];for(let t=0;t<I.length/3;t++)if(!weg(t))J.push(I[t*3],I[t*3+1],I[t*3+2]);ib=Uint32Array.from(J)}return{vb,ib,f}}
// Spinnennetz aus Rissen auf einer Scheibe: Strahlen und Ringe um den Einschlag, auf die Dreiecke gelegt
function risse(mb,g,f,tri,r,ox=[0,0,0]){if(!tri.length)return;const T=tri.map(t=>[0,1,2].map(q=>{const i=g.I[t*3+q]*7;return[f[i]+ox[0],f[i+1]+ox[1],f[i+2]+ox[2]]}));let N=[0,0,0],F=0,mi=[0,0,0];
  for(const[a,b,c]of T){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=hyp(...n);if(n[0]*N[0]+n[1]*N[1]+n[2]*N[2]<0)n=n.map(q=>-q);N=N.map((q,i)=>q+n[i]);F+=l;mi=mi.map((q,i)=>q+(a[i]+b[i]+c[i])/3*l)}
  mi=mi.map(q=>q/F);const nl=hyp(...N)||1;N=N.map(q=>q/nl);if(N[1]<0||Math.abs(N[1])<.05&&N[0]*mi[0]+N[2]*mi[2]<0)N=N.map(q=>-q);
  let U=hyp(N[2],N[0])>.01?[N[2],0,-N[0]]:[1,0,0];const ul=hyp(...U);U=U.map(q=>q/ul);const V=[N[1]*U[2]-N[2]*U[1],N[2]*U[0]-N[0]*U[2],N[0]*U[1]-N[1]*U[0]],p2=p=>{const d=p.map((q,i)=>q-mi[i]);return[d[0]*U[0]+d[1]*U[1]+d[2]*U[2],d[0]*V[0]+d[1]*V[1]+d[2]*V[2],d[0]*N[0]+d[1]*N[1]+d[2]*N[2]]},T2=T.map(t=>t.map(p2));
  const auf=(x,y)=>{for(const[a,b,c]of T2){const D=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(D)<1e-9)continue;const s=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/D,t=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/D;if(s<-.01||t<-.01||s+t>1.01)continue;const h=a[2]*s+b[2]*t+c[2]*(1-s-t)+.012;return mi.map((q,i)=>q+U[i]*x+V[i]*y+N[i]*h)}return null};
  const cx=(r()-.5)*.5,cy=(r()-.5)*.2,strich=(x0,y0,x1,y1,b)=>{const A=auf(x0,y0),B=auf(x1,y1);if(!A||!B)return false;const d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l=hyp(...d)||1,q=[d[1]*N[2]-d[2]*N[1],d[2]*N[0]-d[0]*N[2],d[0]*N[1]-d[1]*N[0]].map(v=>v/l*b);mb.poly([A.map((v,i)=>v-q[i]),A.map((v,i)=>v+q[i]),B.map((v,i)=>v+q[i]),B.map((v,i)=>v-q[i])],'#d3dfe4');return true};
  const n=13,W=[];for(let i=0;i<n;i++)W.push((i+r()*.7)/n*6.283);for(const w0 of W){let x=cx,y=cy,w=w0;for(let s=0;s<14;s++){w+=(r()-.5)*.35;const X=x+Math.cos(w)*.085,Y=y+Math.sin(w)*.085;if(!strich(x,y,X,Y,.0042-.0002*s))break;x=X;y=Y}}
  for(const R of[.05,.12,.21,.33])for(let i=0;i<n;i++){if(r()<.22)continue;const a=W[i],b=W[(i+1)%n];strich(cx+Math.cos(a)*R,cy+Math.sin(a)*R,cx+Math.cos(b)*R,cy+Math.sin(b)*R,.003)}}
const CACHE=new Map();const zuf=s=>()=>(s=s*16807%2147483647)/2147483647;
function entferne(E,q){for(const m of q.alle)E.wegM(m);q.alle=[]}
function baue(E,c,q){const d=c.dm,v=roh(c.kind);entferne(E,q);const mk=(x,o)=>{const m=E.mesh(x,o);if(m)q.alle.push(m);return m};q.body=mk(forme(v.body,d));q.glass=null;const R=new MB(),r=zuf(1+[...String(c.id)].reduce((s,a)=>s*31+a.charCodeAt(0)&0xffffff,7));
  if(v.glass){const g=forme(v.glass,d,0,t=>d.s[Z4[v.glass.art[t]]]>1);if(g.ib.length)q.glass=mk(g,{glass:1});for(let a=0;a<4;a++)if(d.s[Z4[a]]==1){const L=[];v.glass.art.forEach((x,t)=>{if(x==a)L.push(t)});risse(R,v.glass,g.f,L,r)}}
  q.tuer=v.tuer.map(t=>{const zo=t.s>0?'l':'r',m=mk(forme(t.m,d)),st=d.s[zo];let g=null,ri=null;if(t.g&&st<2){const x=forme(t.g,d);g=mk(x,{glass:1});if(st==1){const b=new MB();risse(b,t.g,x.f,Array.from({length:t.g.I.length/3},(_,i)=>i),r);ri=b.i.length?mk(b,{noShadow:1}):null}}return{m,g,ri}});
  for(const[x,y,z]of d.loch){schieb(d,x,y,z,o3);const s=Math.abs(z)>c.L/2-.5;const e=Math.sign(s?z:x)||1;R.cyl(o3[0]+(s?0:e*.012),o3[1],o3[2]+(s?e*.012:0),.026,.026,.012,'#0c0c0e',0,7,s?'z':'x').cyl(o3[0]+(s?0:e*.006),o3[1],o3[2]+(s?e*.006:0),.05,.05,.01,'#9a9da2',M.METALL,8,s?'z':'x')}
  q.extra=R.i.length?mk(R,{noShadow:1}):null;d.alt=0}
let gebaut=0,bild=0;
// Liefert die verformten Netze oder null (dann zeichnet drawCar das heile Modell). Höchstens zwei Umbauten je Bild
export function netzFuer(E,c,dist){const d=c.dm;if(!d)return null;d.min=Math.min(d.min??1e9,c.hp);if(c.max&&c.hp>=c.max&&d.min<c.max-.5&&!c.wreck){heil(c);return null}let q=CACHE.get(c.id);if(q&&q.dm!=d){entferne(E,q);CACHE.delete(c.id);q=null}if(dist>120&&!q)return null;if(bild!=G.t){bild=G.t;gebaut=0;if((G.t*2|0)!=(putzT|0)){putzT=G.t*2;putze(E)}}
  if(!q||d.alt){if(gebaut>=2)return q?.body?q:null;gebaut++;q??={alle:[],dm:d};CACHE.set(c.id,q);baue(E,c,q)}q.t=G.t;return q}
let putzT=0;function putze(E){for(const[id,q]of CACHE)if(G.t-(q.t??G.t)>6||CACHE.size>48&&G.t-q.t>.5){entferne(E,q);CACHE.delete(id);const c=G.cars.get(id);if(c?.dm==q.dm&&c?.dm)c.dm.alt=1}}
export const stand=()=>({autos:CACHE.size});
