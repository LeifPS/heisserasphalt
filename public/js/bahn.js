// Regionalbahn RE 1 bis RE 4: Gleise, Bahnhöfe, Bahnübergänge und Züge. Der Fahrplan hängt nur an der gemeinsamen Uhr (G.uhr),
// deshalb fahren die Züge bei allen Mitspielern gleich, ohne dass etwas verschickt wird.
import {MB,M4,MAT as M} from './engine.js';
import {decal,SCHILDER} from './models.js';
import {G,cl,lerp,hyp,rnd} from './state.js';
import {W,kol,kolS,EXTRA,GL as GLAS} from './world.js';
import {LINIEN_B,gleisP,gleisArt,gleisD,kueste,UEB,aufStrasse} from './land.js';
import {TAKT,ZL,SP,spur,zugPos,zugAbfahrten} from './fahrplan.js';
import {schaden,funken} from './physik.js';
// alle Bahnsteiganlagen in fester Reihenfolge; der Hauptbahnhof kommt je Linie einmal vor
export const HALTE=LINIEN_B.flatMap(l=>l.st.map((st,i)=>({l,st,i})));
HALTE.forEach(({st},i)=>SCHILDER.push(['bhf'+i,st.t,'#123a8c','#fff',284,44]));
LINIEN_B.forEach((l,i)=>SCHILDER.push(['re'+i,l.n,l.farbe,'#fff',106,44]));SCHILDER.push(['bahnhof','BAHNHOF','#123a8c','#fff',420,80],['hbf','MARIENTHAL HBF','#123a8c','#fff',640,80]);
export {TAKT,ZL,zugPos,zugAbfahrten};
export const ZUEGE=LINIEN_B.flatMap(l=>Array.from({length:l.nz},(_,n)=>({l,n,s:0,dir:1,v:0,halt:-1,w:[{},{},{}],auf:0})));
// ---------- Bauen ----------
let me={};
EXTRA.push(E=>{
  for(const GL of LINIEN_B){const gl=(s,o)=>gleisP(GL,s,o),lagen=(s0,s1,fn)=>{for(let s=s0;s<s1;s+=6)fn(gl(s),gl(Math.min(s1,s+6)),s)};
  const naheUe=s=>UEB.some(u=>u.L.some(q=>q.l==GL&&Math.abs(q.s-s)<7));
  for(let s0=0;s0<GL.L;s0+=300){const b=new MB(),s1=Math.min(GL.L,s0+300),Q=(p,o,y)=>[p.x-p.dz*o,y+p.y,p.z+p.dx*o];
    lagen(s0,s1,(A,B,s)=>{const art=gleisArt(GL,s+3);if(art==1)return;/* gemeinsames Stück baut die erste Linie; im Weichenbereich liegt der Schotter eine Spur tiefer, sonst flimmert es */if(art==2){A={...A,y:A.y-.015*GL.i};B={...B,y:B.y-.015*GL.i}}const u=naheUe(s+3),ym=(A.y+B.y)/2;
      // Brücke über Wasser: Platte, Geländer, Pfeiler
      if(kueste(A.x,A.z)>-14||A.y>.35){const ry=Math.atan2(B.x-A.x,B.z-A.z),x=(A.x+B.x)/2,z=(A.z+B.z)/2;b.poly([Q(A,5.4,-.7),Q(B,5.4,-.7),Q(B,-5.4,-.7),Q(A,-5.4,-.7)],'#8f8b81');b.poly([Q(A,-5.4,.13),Q(B,-5.4,.13),Q(B,5.4,.13),Q(A,5.4,.13)],'#a9a59a');for(const e of[1,-1]){const R=[Q(A,e*5.4,-.7),Q(B,e*5.4,-.7),Q(B,e*5.4,1.1),Q(A,e*5.4,1.1)];b.poly(R,'#a9a59a');b.poly([...R].reverse(),'#a9a59a')}kolS(x,z,5.4,3.05,ry,ym-.7,ym+.25);if(Math.round(s/6)%6==0&&!aufStrasse(x,z,2))b.box(x,ym/2-4.4,z,8,ym+7.6,1.6,'#a9a59a',0,{ry})}
      if(!u){b.poly([Q(A,-4.1,.27),Q(B,-4.1,.27),Q(B,4.1,.27),Q(A,4.1,.27)],'#7f7a70',M.ASPHALT);for(const e of[1,-1])b.poly([Q(A,e*4.1,.27),Q(B,e*4.1,.27),Q(B,e*4.9,.14),Q(A,e*4.9,.14)],'#7f7a70',M.ASPHALT)}else b.poly([Q(A,-4,.225),Q(B,-4,.225),Q(B,4,.225),Q(A,4,.225)],'#5a5850',M.ASPHALT);
      const l=hyp(B.x-A.x,B.z-A.z)+.05,ry=Math.atan2(B.x-A.x,B.z-A.z);for(const o of[SP-.72,SP+.72,-SP-.72,-SP+.72]){const a=Q(A,o,0),c=Q(B,o,0);b.box((a[0]+c[0])/2,ym+(u?.235:.36),(a[2]+c[2])/2,.08,u?.05:.14,l,'#8d7f74',M.METALL,{ry})}
      if(!u)for(let q=0;q<4;q++){const p=gl(s+q*1.5);for(const o of[SP,-SP])b.poly([[-1.25,-.13],[1.25,-.13],[1.25,.13],[-1.25,.13]].map(([a,f])=>[p.x-p.dz*(o+a)+p.dx*f,.29+p.y-(art==2?.012*GL.i:0),p.z+p.dx*(o+a)+p.dz*f]),'#a39c90')}});E.mesh(b,{stat:1,noShadow:1})}
  // Oberleitung
  for(let s0=20;s0<GL.L;s0+=294){const b=new MB();for(let s=s0;s<Math.min(GL.L-4,s0+294);s+=49){if(gleisArt(GL,s)==1&&gleisArt(GL,Math.min(GL.L-1,s+49))==1)continue;const p=gl(s),q=gl(Math.min(GL.L-4,s+49)),ry=Math.atan2(p.dx,p.dz);for(const e of[1,-1]){if(gleisArt(GL,s)==1)break;const x=p.x-p.dz*e*5.6,z=p.z+p.dx*e*5.6;if(GL.st.some(t=>Math.abs(t.s-s)<50)||aufStrasse(x,z,.6)||gleisD(x,z)<5.2)continue;b.box(x,p.y+3.6,z,.22,7,.22,'#8a9298',M.METALL);b.at(x,p.y+6.4,z,ry,()=>b.box(e*1.75,0,0,3.5,.09,.09,'#8a9298',M.METALL));kol(x-.25,z-.25,x+.25,z+.25,p.y,p.y+7)}
      for(const o of[SP,-SP]){const A=[p.x-p.dz*o,p.z+p.dx*o,p.y],n=4;let v=A;for(let i=1;i<=n;i++){const t=gl(s+49*i/n>GL.L-4?GL.L-4:s+49*i/n),w=[t.x-t.dz*o,t.z+t.dx*o,t.y];b.box((v[0]+w[0])/2,5.6+(v[2]+w[2])/2,(v[1]+w[1])/2,.03,.03,hyp(w[0]-v[0],w[1]-v[1]),'#33383d',0,{ry:Math.atan2(w[0]-v[0],w[1]-v[1])});v=w}}}E.mesh(b,{stat:1,noShadow:1})}}
  // Bahnhöfe
  W.bhf=HALTE.map(({l,st},i)=>{if(st.teil)return{neben:1};/* steht schon: gemeinsamer Bahnhof */const gl=s=>gleisP(l,s);const b=new MB(),p=gl(st.s),ry=Math.atan2(p.dx,p.dz),pos=(o,l)=>{const q=gl(st.s+l);return[q.x-q.dz*o,q.z+q.dx*o]};
    for(const e of[1,-1]){const weg=l=>{const c=pos(e*6.1,l);return aufStrasse(c[0],c[1],3.6)};/* Bahnsteig endet vor kreuzenden Straßen */for(let l=-42;l<42;l+=6){if(weg(l+3))continue;const A=gl(st.s+l),B=gl(st.s+l+6),R=(q,o,y)=>[q.x-q.dz*o*e,y,q.z+q.dx*o*e],k=(a,c)=>e>0?b.poly(a,...c):b.poly([...a].reverse(),...c);const V=[3.82,8.4];
        const f=(a,c,m)=>b.poly(a,c,m);f([R(A,V[0],.95),R(B,V[0],.95),R(B,V[1],.95),R(A,V[1],.95)],'#a5a29a',M.ASPHALT);f([R(A,V[0]+.35,.96),R(B,V[0]+.35,.96),R(B,V[0]+.6,.96),R(A,V[0]+.6,.96)],'#f2f0e6');for(const o of V)f([R(A,o,.1),R(B,o,.1),R(B,o,.95),R(A,o,.95)],'#8f8c84');
        const c=pos(e*6.1,l+3),g=gl(st.s+l+3);kolS(c[0],c[1],2.3,3.1,Math.atan2(g.dx,g.dz),0,.95)}
      for(const q of[1,-1]){if(weg(q*40)||weg(q*43))continue;const A=pos(e*6.1,q*42),R=A;b.at(A[0],0,A[1],ry,()=>{for(const[j,h]of[[0,.72],[1,.48],[2,.26]])b.box(0,h/2+.05,q*(j*.6+.3),4.5,h,.6,'#99968e')});for(const[j,h]of[[0,.72],[1,.48],[2,.26]]){const f=q*(j*.6+.3);kolS(A[0]+p.dx*f,A[1]+p.dz*f,2.25,.3,ry,0,h*.99+.05)}}
      // Dach, Bänke, Schilder, Licht
      const D=pos(e*6.5,0);b.at(D[0],0,D[1],ry,()=>{if(!st.hbf)b.box(0,4.3,0,4.2,.18,30,'#dfe4e8',M.METALL).box(0,4.15,0,4.3,.16,30.2,'#123a8c');if(!st.hbf)for(let l=-12;l<=12;l+=8)b.box(e*-.3*-1,2.6,l,.22,3.3,.22,'#7f868c',M.METALL);for(const l of[-9,7]){b.box(e*-.9*-1,1.4,l,.5,.08,2.2,'#9a6a3c').box(e*-.9*-1,1.18,l,.4,.4,.1,'#555')}for(const l of[-19,19]){for(const t of[-.9,.9])b.box(0,2,l+t,.1,2.2,.1,'#7f868c');b.box(0,2.9,l,.1,.62,3.9,'#123a8c');decal(b,'bhf'+i,e*-.07,2.9,l,3.8,{ry:-e*Math.PI/2,licht:1});decal(b,'bhf'+i,e*.07,2.9,l,3.8,{ry:e*Math.PI/2,licht:1})}
        for(const l of[-32,0,32]){if(l){b.box(0,3.2,l,.12,4.6,.12,'#4a5056');b.box(0,5.5,l,.5,.12,1.2,'#ffe9b0',M.LAMPE)}else if(!st.hbf)b.box(0,4.03,0,.3,.06,20,'#fff3d0',M.LAMPE)}});
      if(!st.hbf)for(const l of[-12,-4,4,12]){const c=pos(e*6.8,l);kol(c[0]-.2,c[1]-.2,c[0]+.2,c[1]+.2,.95,4.2)}for(let n=0;n<3;n++){const c=pos(e*(6+n*.5),-26+n*21+e*4);W.leute.push({typ:'steh',x:c[0],z:c[1],y:.95,h:ry-e*Math.PI/2})}for(const l of[-24,0,24]){const c=pos(e*6,l);W.lichter.push([c[0],4.6,c[1],16,1.2,1,.7])}}
    // Bohlenübergang am Bahnsteigende, damit man auch hier auf die andere Seite kommt (am Hauptbahnhof gibt es die Brücke)
    let bohle;const krumm=q=>{const g=gl(st.s+q*45);return-(g.dx*p.dx+g.dz*p.dz)};/* lieber am geraderen Ende */if(!st.hbf)for(const q of[1,-1].sort((a,b)=>krumm(a)-krumm(b))){const l=q*45.3;if([40,43,45.3,47].some(v=>[-6.1,0,6.1].some(o=>{const c=pos(o,q*v);return aufStrasse(c[0],c[1],3.6)})))continue;const g=gl(st.s+l),r=Math.atan2(g.dx,g.dz);if(Math.abs(g.y)>.3)continue;b.at(g.x,g.y,g.z,r,()=>{for(let i=0;i<30;i++)b.box(-8.12+i*.56,.27,0,.53,.3,2.5,i%2?'#8a6a48':'#7c5e40');for(const s of[1,-1])b.box(0,.425,s*1.18,16.6,.01,.1,'#f2f0e6')});kolS(g.x,g.z,8.4,1.25,r,g.y,g.y+.42);bohle=l;break}
    // Empfangsgebäude auf der Straßenseite
    const o=st.seite*(st.hbf?18:17),C=pos(o,0),frei=(!st.hbf||!l.i)&&[-12,-6,0,6,12].every(l=>[10,17,24].every(q=>{const c=pos(st.seite*q,l);return!aufStrasse(c[0],c[1],1)}));if(frei){b.at(C[0],0,C[1],ry+(st.seite>0?Math.PI/2:-Math.PI/2),()=>{const g=['Asterburg','Marienthal','Neustadt','Falkenstadt','Palmera','Dorado'].includes(st.n);b.box(0,2.9,0,g?26:16,5.6,8.5,g?'#c98a5a':'#b86f52').box(0,5.9,0,g?27:17,.5,9.4,'#4a4f55').box(0,.25,0,g?26.4:16.4,.5,8.9,'#8b857a');if(g){b.box(0,4.6,0,8,9,9,'#d9a878').box(0,9.4,0,8.8,.5,9.8,'#4a4f55');for(const s of[1,-1])b.cyl(0,7.6,s*4.55,1,1,.1,'#f7f2e2',M.LAMPE,20,'z').box(0,7.9,s*4.62,.1,.6,.04,'#222').box(.2,7.6,s*4.62,.45,.09,.04,'#222')}for(const s of[1,-1]){for(let x=g?-11:-6;x<=(g?11:6);x+=g?2.75:3)if(Math.abs(x)>2){b.box(x,2.8,s*4.27,1.5,2.4,.06,GLAS,M.METALL).box(x,4.15,s*4.3,1.8,.2,.12,'#efe6d2')}b.box(0,1.75,s*(g?4.52:4.27),2.6,3,.06,'#3a4a52',M.METALL);b.box(0,3.6,s*(g?4.75:4.5),6.6,1,.2,'#123a8c');decal(b,'bahnhof',0,3.6,s*(g?4.87:4.62),5.2,{ry:s>0?0:Math.PI,licht:1})}});const lx=Math.abs(p.dx)>.7,g=['Asterburg','Marienthal','Neustadt','Falkenstadt','Palmera','Dorado'].includes(st.n),a=g?13:8;kol(C[0]-(lx?a:4.3),C[1]-(lx?4.3:a),C[0]+(lx?a:4.3),C[1]+(lx?4.3:a),0,g?9.6:6.1);
      // Vorplatz mit Parkplätzen
      const V=pos(st.seite*26,0);if(!aufStrasse(V[0],V[1],8)){b.at(V[0],0,V[1],ry,()=>b.poly([[-4.5,.17,-16],[4.5,.17,-16],[4.5,.17,16],[-4.5,.17,16]],'#6c6d6f',M.ASPHALT));for(const l of[-10,-4,8]){const c=pos(st.seite*26,l);W.park.push({x:c[0],z:c[1],h:ry+Math.PI/2})}}}
    E.mesh(b,{stat:1});const c=pos(st.seite*6.1,0);const O={x:c[0],z:c[1],y:.95,n:st.n,t:st.t,i,L:LINIEN_B.filter(q=>q.st.some(v=>v.n==st.n)),neben:st.hbf&&l.i>0,bohle};return W.orte['bhf'+i]=O}).filter(o=>!o.neben);
  // Halle des Hauptbahnhofs: Bogendach auf vier Säulenreihen über allen vier Linien
  {const l=LINIEN_B[1],st=l.st.find(q=>q.hbf),p=gleisP(l,st.s,8.5),ry=Math.atan2(p.dx,p.dz),b=new MB(),B=35.5,LH=66,Y=x=>7.6+7*(1-(x/B)**2),n=16;b.at(p.x,0,p.z,ry,()=>{
      for(let i=0;i<n;i++){const a=-B+i*2*B/n,c=a+2*B/n,w=Math.atan2(Y(c)-Y(a),c-a),m=(a+c)/2,y=(Y(a)+Y(c))/2,q=hyp(c-a,Y(c)-Y(a))+.06;b.box(m,y,0,q,.16,LH,i%3==1?'#bcd0da':'#5f6f7a',M.METALL,{rz:w});for(let z=-LH/2;z<=LH/2;z+=11)b.box(m,y-.25,z,q,.4,.3,'#2f4a5e',0,{rz:w})}
      for(const x of[-34.9,-17,0,17,34.9])for(let z=-LH/2;z<=LH/2;z+=11){const h=Y(x)-.95;b.box(x,.95+h/2,z,.42,h,.42,'#2f4a5e',M.METALL);b.box(x,1.2,z,.8,.5,.8,'#8b857a')}
      for(const e of[1,-1]){b.box(0,9.4,e*(LH/2+.2),13,1.7,.24,'#123a8c');decal(b,'hbf',0,9.4,e*(LH/2+.35),12,{ry:e>0?0:Math.PI,licht:1});b.box(0,11.6,e*(LH/2),.3,3.6,.2,'#2f4a5e')}
      for(const x of[-25.5,-8.5,8.5,25.5])b.box(x,Y(x)-.7,0,.35,.1,54,'#fff3d0',M.LAMPE)});E.mesh(b,{stat:1});
    for(const x of[-34.9,-17,0,17,34.9])for(let z=-LH/2;z<=LH/2;z+=11){const X=p.x+p.dz*x+p.dx*z,Z=p.z-p.dx*x+p.dz*z;kol(X-.25,Z-.25,X+.25,Z+.25,.9,8)}for(const z of[-22,0,22])for(const x of[-25.5,-8.5,8.5,25.5])W.lichter.push([p.x+p.dz*x+p.dx*z,7.5,p.z-p.dx*x+p.dz*z,22,1.3,1.1,.8])
    // Fußgängerbrücke am Westende der Halle: eine Treppe auf jeden Bahnsteig und eine zum Vorplatz. Unterkante 7,5 m, die Züge samt Stromabnehmer sind 5,2 m hoch
    const H=7.9,Z1=-48.5,Z0=Z1-3,X0=-33.1,X1=38.3,K=(x,z,hx,hz,y0,y1)=>kolS(p.x+p.dz*x+p.dx*z,p.z-p.dx*x+p.dz*z,hx,hz,ry,y0,y1),bs=new MB(),ST='#2f4a5e',GR='#7f868c';
    // [Mitte quer, Breite, Fußhöhe, Stufen, Linien links/rechts]
    const TR=[[-31.8,2.2,.95,50,[,3]],[-16.95,2.6,.95,50,[2,3]],[-.25,2.6,.95,50,[1,2]],[16.7,2.6,.95,50,[0,1]],[31.9,2.2,.95,50,[0]],[37,2.6,.15,56,[]]];
    bs.at(p.x,0,p.z,ry,()=>{
      // schmale Lücke zwischen den mittleren Bahnsteigen schließen
      bs.box(-.35,.52,-9,1.5,.84,66,'#a5a29a',M.ASPHALT);K(-.35,-9,.75,33,0,.95);
      bs.box((X0+X1)/2,H-.2,Z1-1.5,X1-X0,.4,3,'#a5a29a',M.ASPHALT);K((X0+X1)/2,Z1-1.5,(X1-X0)/2,1.5,H-.4,H);
      for(const z of[Z0,Z1])bs.box((X0+X1)/2,H-.28,z,X1-X0+.1,.62,.16,ST,M.METALL);
      const gel=(a,b,z)=>{const m=(a+b)/2,l=b-a;if(l<.1)return;for(const y of[.3,.6,.9])bs.box(m,H+y,z,l,.04,.04,GR,M.METALL);bs.box(m,H+1.15,z,l,.09,.1,ST,M.METALL);for(let i=0,n=Math.ceil(l/2.6);i<=n;i++)bs.box(a+l*i/n,H+.57,z,.07,1.15,.07,ST,M.METALL);K(m,z,l/2,.06,H-.4,H+1.25)};
      gel(X0,X1,Z0+.06);let v=X0;for(const[x,w]of TR){gel(v,x-w/2,Z1-.06);v=x+w/2}gel(v,X1,Z1-.06);
      for(const x of[X0+.05,X1-.05]){for(const y of[.3,.6,.9,1.15])bs.box(x,H+y,Z1-1.5,.06,.06,3,y>1?ST:GR,M.METALL);K(x,Z1-1.5,.06,1.5,H-.4,H+1.25)}
      // Dach mit Lichtband
      bs.box((X0+X1)/2,H+3,Z1-1.5,X1-X0+.6,.14,3.8,'#5f6f7a',M.METALL).box((X0+X1)/2,H+2.9,Z1-1.5,X1-X0-2,.06,.25,'#fff3d0',M.LAMPE);
      for(const[x,w,y0,n,L]of TR){const l=n*.25,d=(H-y0)/n,a=Math.atan(d/.25),g=hyp(l,H-y0),zm=Z1+l/2,ym=(H+y0)/2;
        bs.box(x,(H-.4)/2,Z0+.7,.5,H-.4,.5,ST,M.METALL);K(x,Z0+.7,.25,.25,0,H-.4);for(const s of[1,-1])bs.box(x+s*w/2,H+1.5,Z0+.1,.1,3,.1,ST,M.METALL).box(x+s*w/2,H+1.5,Z1,.1,3,.1,ST,M.METALL);
        // Stufen: flach genug, dass man ohne Anstoßen hinaufläuft
        for(let i=0;i<n;i++){const y=y0+(i+1)*d,z=Z1+l-.125-i*.25;bs.box(x,y-.1,z,w,.2,.27,i%2?'#a5a29a':'#99968e');K(x,z,w/2,.125,y-.35,y)}
        for(const s of[1,-1]){const X=x+s*w/2;bs.box(X,ym-.12,zm,.1,.42,g,ST,M.METALL,{rx:a});for(const y of[.4,.7])bs.box(X,ym+y,zm,.04,.04,g,GR,M.METALL,{rx:a});bs.box(X,ym+1.1,zm,.09,.1,g,ST,M.METALL,{rx:a});for(let i=0;i<=5;i++)bs.box(X,y0+(H-y0)*i/5+.55,Z1+l*(1-i/5),.07,1.1,.07,ST,M.METALL);
          for(let i=0;i<n;i+=4){const q=Math.min(4,n-i),y=y0+(i+q/2)*d;K(X,Z1+l-(i+q/2)*.25,.06,q*.125,y-.6,y+1.35)}}
        const zp=Z1+l*.45,yp=y0+(H-y0)*.55-.35;bs.box(x,yp/2,zp,.3,yp,.3,ST,M.METALL);K(x,zp,.15,.15,0,yp);
        // Linienschilder über dem Treppenkopf, jedes auf der Seite seines Gleises
        L.forEach((r,i)=>{const X=x+(i?-.6:.6);bs.box(X,H+2.5,Z1-.1,1.06,.46,.06,'#1c2228');decal(bs,'re'+r,X,H+2.5,Z1-.15,1,{ry:Math.PI,licht:1})})}
      // Weg vom Vorplatz zum Treppenfuß
      const F=Z1+14;bs.poly([[35.2,.17,F],[35.2,.17,F+4],[54,.17,F+4],[54,.17,F]],'#8d8a84',M.ASPHALT).poly([[48,.17,F+4],[48,.17,F+13],[54,.17,F+13],[54,.17,F+4]],'#8d8a84',M.ASPHALT);
      for(const s of[1,-1])bs.box(37+s*1.7,1.5,F+.2,.12,3,.12,ST,M.METALL);bs.box(37,3.1,F+.2,3.6,.75,.14,'#123a8c');decal(bs,'bahnhof',37,3.1,F+.29,3.2,{ry:0,licht:1})});E.mesh(bs,{stat:1});
    for(const x of[-24,-8,8,24])W.lichter.push([p.x+p.dz*x+p.dx*(Z1-1.5),H+2.6,p.z-p.dx*x+p.dz*(Z1-1.5),13,1.2,1,.7]);W.steg={H,Z1,TR,ort:(x,z)=>[p.x+p.dz*x+p.dx*z,p.z-p.dx*x+p.dz*z]};}
  // Bahnübergänge: Andreaskreuz, Blinklicht, Schranke
  for(const u of UEB){const b=new MB();u.arm=[];for(const r of[1,-1]){const dx=u.dx*r,dz=u.dz*r;if(u.nb.some(v=>(u.x-v.x)*dx+(u.z-v.z)*dz>0))continue;const x=u.x-dx*8.6-dz*5.9,z=u.z-dz*8.6+dx*5.9,ry=Math.atan2(-dx,-dz);b.at(x,0,z,ry,()=>{b.box(0,1.7,0,.14,3.4,.14,'#e9e6de').box(0,.55,.0,.5,1,.6,'#c9ced2',M.METALL);for(const s of[1,-1])b.box(0,3.1,.1,1.5,.2,.05,'#f4f2ec',0,{rz:s*.62}).box(s*.55,3.1+.39,.13,.3,.2,.03,'#d8241c',0,{rz:s*.62}).box(s*.55,3.1-.39,.13,.3,.2,.03,'#d8241c',0,{rz:-s*.62});b.box(0,2.2,.12,.5,.75,.1,'#15181b')});kol(x-.3,z-.3,x+.3,z+.3,0,3.4);
      const A={x,z,ry,kol:[]};for(const q of[1.6,3,4.6]){const X=x+dz*q,Z=z-dx*q;A.kol.push(kol(X-.75,Z-.75,X+.75,Z+.75,0,-1))}A.dx=dz;A.dz=-dx;u.arm.push(A)}E.mesh(b,{stat:1})}
  // Zugmodelle: Kopf (vorn +Z) und Mittelwagen
  const wagen=(kopf,l)=>{const b=new MB(),R=l.farbe,re='re'+l.i,L=24.4;b.box(0,1.32,0,2.9,.86,L,R,M.LACK,{ch:.05}).box(0,.92,0,2.92,.1,L,'#f2f0ea',M.LACK).box(0,2.42,kopf?-.9:0,2.86,1.36,L-(kopf?1.8:0),'#1c2228',M.METALL).box(0,3.32,kopf?-.7:0,2.9,.5,L-(kopf?1.4:0),R,M.LACK,{ch:.12}).box(0,3.66,-.6,2.3,.26,L-3,'#b9bfc4',M.METALL,{ch:.08}).box(0,.62,0,2.5,.5,L-1.4,'#2a2e33');
    for(const x of[1,-1]){for(let i=0;i<11;i++){const z=-10.4+i*2.08;if(Math.abs(Math.abs(z)-6.2)<1)continue;b.box(x*1.44,2.42,z,.05,1.36,.16,'#d9dcde',M.LACK)}for(const z of[6.2,-6.2])b.box(x*1.44,2.0,z,.05,2.2,1.5,'#0f1215');decal(b,re,x*1.47,1.36,0,1.5,{ry:x*Math.PI/2});for(const z of[8.6,-8.6])for(const q of[1.2,-1.2])b.cyl(x*.75,.62,z+q,.44,.44,.14,'#3a3d42',M.METALL,14,'x')}for(const z of[8.6,-8.6])b.box(0,.55,z,2.1,.3,3.4,'#24272b');
    if(kopf){const z=L/2;b.poly([[-1.43,1.75,z-.02],[1.43,1.75,z-.02],[1.25,3.1,z-1.5],[-1.25,3.1,z-1.5]],'#10151a',M.METALL).box(0,3.3,z-1.75,2.7,.5,.9,R,M.LACK,{ch:.12}).box(0,1.3,z+.02,2.7,.75,.12,'#f2f0ea',M.LACK,{ch:.05});for(const s of[1,-1]){b.poly([[s*1.43,1.75,z-.02],[s*1.25,3.1,z-1.5],[s*1.43,3.1,z-1.9],[s*1.43,1.75,z-1.9]],'#1c2228',M.METALL);b.poly([[s*1.43,1.75,z-1.9],[s*1.43,3.1,z-1.9],[s*1.25,3.1,z-1.5],[s*1.43,1.75,z-.02]],'#1c2228',M.METALL);b.box(s*.95,1.4,z+.1,.42,.2,.06,'#fff6dc',M.LAMPE).box(s*.5,1.4,z+.1,.2,.14,.06,'#ff2a1a',M.LAMPE)}b.box(0,.75,z+.1,1.6,.3,.5,'#24272b');decal(b,re,0,3.28,z-1.28,.9,{licht:1})}
    else{b.box(0,4,-7,1.4,.12,.3,'#555');for(const s of[1,-1])b.box(0,4.5,-7+s*.45,.1,.08,1.5,'#444',M.METALL,{rx:s*.72});b.box(0,5.05,-7,1.7,.06,.3,'#333')}b.box(0,2,-L/2-.3,1.9,2.6,.7,'#22262a');if(!kopf)b.box(0,2,L/2+.3,1.9,2.6,.7,'#22262a');return E.mesh(b)};
  me.kopf=LINIEN_B.map(l=>wagen(1,l));me.mitte=LINIEN_B.map(l=>wagen(0,l));let b=new MB();b.box(0,0,0,.06,2.15,1.46,'#e6e8ea',M.LACK).box(.02,.35,0,.05,1,.9,'#1c2228',M.METALL);me.tuer=E.mesh(b);b=new MB();b.box(2.9,0,0,5.8,.13,.1,'#f4f2ec');for(let i=0;i<4;i++)b.box(.9+i*1.45,0,0,.7,.135,.105,'#d8241c');b.box(-.5,0,0,.9,.3,.22,'#8d9398');me.arm=E.mesh(b)});
// ---------- Jeder Schritt ----------
const lok=(w,x,z)=>{const S=Math.sin(w.h),K=Math.cos(w.h),a=x-w.x,b=z-w.z;return[a*K-b*S,a*S+b*K]};
let glT=0;
export function bahnSchritt(dt){const m=G.me,t=G.uhr;
  for(const z of ZUEGE){const p=zugPos(z,t);z.s=p.s;z.dir=p.dir;z.v=p.v;if(z.halt>=0&&p.halt<0)z.ab=G.t;z.halt=p.halt;z.rest=p.rest;z.next=p.next;z.auf=lerp(z.auf,p.halt>=0&&p.seit>1&&p.rest>2.5?1:0,Math.min(1,dt*3));
    for(let i=0;i<3;i++){const w=z.w[i],c=p.s+p.dir*(1-i)*25.1,q=l=>{const s=c+l;return gleisP(z.l,s,spur(z.l,s,p.dir))},A=q(8.6*p.dir),B=q(-8.6*p.dir),x=(A.x+B.x)/2,y=(A.z+B.z)/2;const h=Math.atan2(A.x-B.x,A.z-B.z);w.vx=Math.sin(h)*p.v;w.vz=Math.cos(h)*p.v;w.x=x;w.z=y;w.h=h;w.y=(A.y+B.y)/2;w.n=Math.atan2(A.y-B.y,17.2)}
    const w=z.w[1];if(Math.abs(w.x-m.x)>1200||Math.abs(w.z-m.z)>1200)continue;treffen(z,dt)}
  for(const u of UEB){let zu=0;for(const z of ZUEGE){const us=u.L.find(q=>q.l==z.l)?.s;if(us==null||Math.abs(z.s-us)>700)continue;let a=1e9,b=-1e9;for(const q of[0,4,8,11]){const s=zugPos(z,t+q).s;a=Math.min(a,s);b=Math.max(b,s)}if(us>a-ZL-4&&us<b+ZL+4)zu=1}u.ich=zu;if(u.nb.some(v=>v.ich))zu=1;if(zu&&!u.zu)for(const z of ZUEGE)for(const q of u.L)if(z.l==q.l&&z.v>5&&Math.abs(z.s-q.s)<600&&(q.s-z.s)*z.dir>0)G.ton?.horn?.(z.w[0].x,z.w[0].z);u.zu=zu;u.w=cl((u.w??0)+(zu?dt:-dt)*.45,0,1);for(const A of u.arm)for(const k of A.kol)k.y1=u.w>.75?1.15:-1}
  glT-=dt;if(glT<0){glT=.55;for(const u of UEB)if(u.zu)G.ton?.glocke?.(u.x,u.z)}
}
function treffen(z,dt){const m=G.me;for(const w of z.w){
  if(!m.tot&&!m.car&&!m.fahrt&&m.y<w.y+3.6&&m.y>w.y-1.5&&hyp(w.x-m.x,w.z-m.z)<16){const[l,f]=lok(w,m.x,m.z),a=1.45+.34-Math.abs(l),b=12.5+.34-Math.abs(f);if(a>0&&b>0){const S=Math.sin(w.h),K=Math.cos(w.h);if(a<b||z.v<2){m.x+=K*Math.sign(l)*a;m.z-=S*Math.sign(l)*a}if(z.v>4&&(b<1.2||a>.35)){m.liegt=G.t+1.6;m.kvx=w.vx*.6+K*Math.sign(l)*4;m.kvz=w.vz*.6-S*Math.sign(l)*4;G.ichSchaden(z.v*9,'Zug');G.ton?.schlag(m.x,m.z)}}}
  for(const c of G.cars.values()){if(!c.own||c.frei||Math.abs(c.x-w.x)>19||Math.abs(c.z-w.z)>19||(c.y||0)>w.y+3.6||(c.y||0)<w.y-1.5)continue;const S=Math.sin(c.h),K=Math.cos(c.h);for(const o of c.off){const x=c.x+S*o,y=c.z+K*o,[l,f]=lok(w,x,y),a=1.45+c.r-Math.abs(l),b=12.6+c.r-Math.abs(f);if(a<=0||b<=0)continue;const Z=Math.sin(w.h),C=Math.cos(w.h),si=Math.sign(l)||1;if(b<a&&z.v>1){const v=Math.sign(f);c.x+=Z*v*b;c.z+=C*v*b}else{c.x+=C*si*a;c.z-=Z*si*a}
      if(z.v>3){if(!(c.zugT>G.t-.5)){c.zugT=G.t;schaden(c,z.v*7,null);G.ton?.krach(c.x,c.z,1);funken(x,1,y,14);if(c==m.car){G.wackel=.6;G.ichSchaden(z.v*1.1,'Zug')}}c.vx=w.vx*.8+C*si*5;c.vz=w.vz*.8-Z*si*5;c.w=cl(c.w+si*rnd(.5,2),-4,4)}else{const q=c.vx*C*si-c.vz*Z*si;if(q<0){c.vx-=C*si*q;c.vz+=Z*si*q}}}}
  for(const p of G.peds.values())if(p.own&&!p.tot&&z.v>3&&w.y<2&&Math.abs(p.x-w.x)<16&&Math.abs(p.z-w.z)<16){const[l,f]=lok(w,p.x,p.z);if(Math.abs(l)<1.7&&Math.abs(f)<12.7)G.pedSchaden(p,400,null,w.vx*.7,w.vz*.7)}}}
// Verkehr: Abstand bis zur Haltelinie eines geschlossenen Übergangs, sonst null
export function schranke(c,weit=60){for(const u of UEB){if(!u.zu)continue;const x=u.x-c.x,z=u.z-c.z;if(Math.abs(x)>weit||Math.abs(z)>weit)continue;const S=Math.sin(c.h),K=Math.cos(c.h),q=x*S+z*K,r=Math.abs(x*K-z*S);if(q<4||r>weit*.3+4||Math.abs(S*u.dx+K*u.dz)<.6||u.nb.some(v=>(v.x-c.x)*S+(v.z-c.z)*K<q-3))continue;return q-10-c.L/2}return null}
// ---------- Mitfahren ----------
export const preis=3;
const ziele=z=>z.l.st[z.dir>0?z.l.st.length-1:0].t,umst=s=>s.hbf?' (Umsteigen: '+LINIEN_B.map(l=>l.n).join(', ')+')':'';
export function zugAngebot(){const m=G.me;for(const z of ZUEGE){if(z.halt<0||z.auf<.5)continue;for(let i=0;i<3;i++){const w=z.w[i],[l,f]=lok(w,m.x,m.z);if(Math.abs(l)<4.6&&Math.abs(f)<12&&m.y>.6)return{t:`${z.l.n} nach ${ziele(z)} einsteigen (${preis} $)`,j:1,f:()=>{if(m.geld<preis){G.hud.meldung('Kein Ticket',`Die Fahrt kostet ${preis} $.`,2);return}G.geld(-preis);m.fahrt={zug:z,i,seite:Math.sign(l)||1,k:{kind:'bus',L:15,W:3,w:0}};G.ton?.tuer(m.x,m.z);G.hud.meldung(z.l.n,`Richtung ${ziele(z)}. Nächster Halt: ${z.l.st[z.next]?.t}`,3)}}}}return null}
export function zugFahrt(F){const m=G.me,z=F.zug,w=z.w[F.i],k=F.k;Object.assign(k,{x:w.x,y:w.y+.6,z:w.z,h:w.h,vx:w.vx,vz:w.vz});m.x=w.x;m.z=w.z;m.y=w.y+.95;m.h=w.h;m.v=0;m.vy=0;if(z.ab!=F.ab&&z.halt<0){if(F.ab!=null)G.hud.meldung('Nächster Halt',z.l.st[z.next].t+umst(z.l.st[z.next]),z.l.st[z.next].hbf?4:2.6);F.ab=z.ab}}
export function zugRaus(F){const z=F.zug;if(z.halt<0||z.auf<.4)return{t:`Nächster Halt: ${z.l.st[z.halt<0?z.next:z.halt].t}`,f:()=>{}};return{t:`In ${z.l.st[z.halt].t} aussteigen`,f:()=>{const m=G.me,w=z.w[F.i],p=gleisP(z.l,z.s),S=Math.sin(w.h),K=Math.cos(w.h);
  // rechts in Fahrtrichtung liegt der Bahnsteig des eigenen Gleises
  const o=spur(z.l,z.s,z.dir)>0?1:-1;m.x=w.x-p.dz*o*3.4+p.dx*rnd(-3,3);m.z=w.z+p.dx*o*3.4+p.dz*rnd(-3,3);m.y=.95;m.fahrt=null;G.cam.yaw=Math.atan2(-p.dz*o,p.dx*o);G.ton?.tuer(m.x,m.z)}}}
// ---------- Zeichnen ----------
const A=M4.id();
export function bahnZeichne(E){const c=G.cam,n=E.env.night;for(const z of ZUEGE)z.w.forEach((w,i)=>{const d=hyp(w.x-c.x,w.z-c.z);if(d>750||d>40&&!E.vis(w.x,w.y+2,w.z,14))return;M4.trs(A,w.x,w.y+.12,w.z,w.h+(i==2?Math.PI:0),i==2?w.n:-w.n);E.add((i==1?me.mitte:me.kopf)[z.l.i],A);const S=Math.sin(w.h),K=Math.cos(w.h);if(d<160)for(const s of[1,-1])for(const q of[6.2,-6.2]){const a=z.auf*1.35,x=s*(1.475+Math.min(.05,a)),f=q+a;M4.trs(A,w.x+K*x+S*f,w.y+2.1,w.z-S*x+K*f,w.h+(s>0?0:Math.PI));E.add(me.tuer,A)}
    if(n>.15&&d<260){if(i==0)for(const s of[1,-1])E.part(w.x+S*12.6+K*s*.95,w.y+1.55,w.z+K*12.6-S*s*.95,1.6,1,.95,.8,.6*n,1);if(i==0&&d<90)E.light(w.x+S*13,w.y+1.8,w.z+K*13,46,4*n,3.8*n,3.2*n,[S,-.06,K],.85);if(d<70)E.light(w.x,w.y+3,w.z,14,1.5*n,1.35*n,1*n)}});
  for(const u of UEB)if(hyp(u.x-c.x,u.z-c.z)<320)u.arm.forEach((a,i)=>{const w=(1-(u.w||0))*1.45;M4.trs(A,a.x,1.05,a.z,Math.atan2(-a.dz,a.dx),0,w);E.add(me.arm,A);if(u.zu&&(G.t*1.8+i*.5)%1<.5)E.part(a.x,2.3,a.z,.8,1,.1,.05,.9,1)})}
G.fahrtSchritt=F=>F.zug?zugFahrt(F):F.schritt(F);G.fahrtRaus=F=>F.zug?zugRaus(F):F.raus(F);
