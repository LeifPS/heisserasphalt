// Regionalbahn RE 1: Gleise, Bahnhöfe, Bahnübergänge und Züge. Der Fahrplan hängt nur an der gemeinsamen Uhr (G.uhr),
// deshalb fahren die Züge bei allen Mitspielern gleich, ohne dass etwas verschickt wird.
import {MB,M4,MAT as M} from './engine.js';
import {decal,SCHILDER} from './models.js';
import {G,cl,lerp,hyp,rnd} from './state.js';
import {W,kol,EXTRA,GL as GLAS} from './world.js';
import {GL,gleisP,UEB,KN,KA,aufStrasse} from './land.js';
import {schaden,funken} from './physik.js';
GL.st.forEach((s,i)=>SCHILDER.push(['bhf'+i,s.n=='Asterburg'||s.n=='Falkenstadt'?s.n+' Hbf':s.n,'#123a8c','#fff',420,66]));
SCHILDER.push(['re1','RE 1','#d8281e','#fff',160,66],['bahnhof','BAHNHOF','#123a8c','#fff',420,80]);
// ---------- Fahrplan ----------
const VM=32,AB=.85,HALT=17,WENDE=26,SP=2.2;export const ZL=38,NZ=14;
const EV=[];{let t=0;const n=GL.st.length,leg=(a,b)=>{const d=Math.abs(b-a),z=d>VM*VM/AB?d/VM+VM/AB:2*Math.sqrt(d/AB);EV.push({t0:t,t1:t+z,a,b,d,dir:b>a?1:-1});t+=z};
  const halt=(i,dir,z)=>{EV.push({t0:t,t1:t+z,i,dir});t+=z};for(let i=0;i<n;i++){halt(i,i==n-1?-1:1,i==0||i==n-1?WENDE:HALT);if(i<n-1)leg(GL.st[i].s,GL.st[i+1].s)}for(let i=n-1;i>0;i--){leg(GL.st[i].s,GL.st[i-1].s);if(i>1)halt(i-1,-1,HALT)}EV.T=t}
export const UMLAUF=EV.T;
// Abfahrten an Bahnhof i, nach Zeit sortiert; s = Sekunden bis zur Einfahrt, 0 = steht da
export function zugAbfahrten(i,t,seite){const R=[];for(const e of EV)if(e.i===i&&(!seite||Math.sign(spur(GL.st[i].s,e.dir))==seite))for(let n=0;n<NZ;n++){const u=((t+n*EV.T/NZ)%EV.T+EV.T)%EV.T;R.push({dir:e.dir,s:u>=e.t0&&u<e.t1?0:((e.t0-u)%EV.T+EV.T)%EV.T})}return R.sort((a,b)=>a.s-b.s)}
export function zugPos(n,t){t=((t+n*EV.T/NZ)%EV.T+EV.T)%EV.T;const e=EV.find(e=>t<e.t1)||EV[0];if(e.i!=null){const s=GL.st[e.i].s;return{s,dir:e.dir,v:0,halt:e.i,rest:e.t1-t,seit:t-e.t0,next:e.i+e.dir}}
  const u=t-e.t0,z=e.t1-e.t0,b=Math.min(z/2,VM/AB);let d,v;if(u<b){d=AB*u*u/2;v=AB*u}else if(u>z-b){const r=z-u;d=e.d-AB*r*r/2;v=AB*r}else{d=AB*b*b/2+VM*(u-b);v=VM}return{s:e.a+e.dir*d,dir:e.dir,v,halt:-1,next:GL.st.findIndex(q=>q.s==e.b)}}
// Gleis: rechts fahren; an den Endbahnhöfen wechselt der Zug beim Ausfahren über eine Weiche die Seite
const spur=(s,dir)=>{const e=dir>0?s-GL.st[0].s:GL.st[GL.st.length-1].s-s,k=cl((e-60)/110,0,1);return dir*SP*(2*k*k*(3-2*k)-1)};
export const ZUEGE=Array.from({length:NZ},(_,i)=>({i,s:0,dir:1,v:0,halt:-1,w:[{},{},{}],auf:0}));
// ---------- Bauen ----------
let me={};
EXTRA.push(E=>{
  const G0=.15,H=.15,P=GL.p,lagen=(s0,s1,fn)=>{for(let s=s0;s<s1;s+=6)fn(gleisP(s),gleisP(Math.min(s1,s+6)),s)};
  const naheUe=s=>UEB.some(u=>Math.abs(u.s-s)<7);
  for(let s0=0;s0<GL.L;s0+=300){const b=new MB(),s1=Math.min(GL.L,s0+300),Q=(p,o,y)=>[p.x-p.dz*o,y,p.z+p.dx*o];
    lagen(s0,s1,(A,B,s)=>{const u=naheUe(s+3);if(!u){b.poly([Q(A,-4.1,.27),Q(B,-4.1,.27),Q(B,4.1,.27),Q(A,4.1,.27)],'#7f7a70',M.ASPHALT);for(const e of[1,-1])b.poly([Q(A,e*4.1,.27),Q(B,e*4.1,.27),Q(B,e*4.9,.14),Q(A,e*4.9,.14)],'#7f7a70',M.ASPHALT)}else b.poly([Q(A,-4,.225),Q(B,-4,.225),Q(B,4,.225),Q(A,4,.225)],'#5a5850',M.ASPHALT);
      const l=hyp(B.x-A.x,B.z-A.z)+.05,ry=Math.atan2(B.x-A.x,B.z-A.z);for(const o of[SP-.72,SP+.72,-SP-.72,-SP+.72]){const a=Q(A,o,0),c=Q(B,o,0);b.box((a[0]+c[0])/2,u?.235:.36,(a[2]+c[2])/2,.08,u?.05:.14,l,'#8d7f74',M.METALL,{ry})}
      if(!u)for(let q=0;q<4;q++){const p=gleisP(s+q*1.5);for(const o of[SP,-SP])b.poly([[-1.25,-.13],[1.25,-.13],[1.25,.13],[-1.25,.13]].map(([a,f])=>[p.x-p.dz*(o+a)+p.dx*f,.29,p.z+p.dx*(o+a)+p.dz*f]),'#a39c90')}});E.mesh(b,{stat:1,noShadow:1})}
  // Oberleitung
  for(let s0=20;s0<GL.L;s0+=294){const b=new MB();for(let s=s0;s<Math.min(GL.L-4,s0+294);s+=49){const p=gleisP(s),q=gleisP(Math.min(GL.L-4,s+49)),ry=Math.atan2(p.dx,p.dz);for(const e of[1,-1]){const x=p.x-p.dz*e*5.6,z=p.z+p.dx*e*5.6;if(GL.st.some(t=>Math.abs(t.s-s)<50)||aufStrasse(x,z,.6))continue;b.box(x,3.6,z,.22,7,.22,'#8a9298',M.METALL);b.at(x,6.4,z,ry,()=>b.box(e*1.75,0,0,3.5,.09,.09,'#8a9298',M.METALL));kol(x-.25,z-.25,x+.25,z+.25,0,7)}
      for(const o of[SP,-SP]){const A=[p.x-p.dz*o,p.z+p.dx*o],n=4;let v=A;for(let i=1;i<=n;i++){const t=gleisP(s+49*i/n>GL.L-4?GL.L-4:s+49*i/n),w=[t.x-t.dz*o,t.z+t.dx*o];b.box((v[0]+w[0])/2,5.6,(v[1]+w[1])/2,.03,.03,hyp(w[0]-v[0],w[1]-v[1]),'#33383d',0,{ry:Math.atan2(w[0]-v[0],w[1]-v[1])});v=w}}}E.mesh(b,{stat:1,noShadow:1})}
  // Bahnhöfe
  W.bhf=GL.st.map((st,i)=>{const b=new MB(),p=gleisP(st.s),ry=Math.atan2(p.dx,p.dz),pos=(o,l)=>{const q=gleisP(st.s+l);return[q.x-q.dz*o,q.z+q.dx*o]};
    for(const e of[1,-1]){for(let l=-42;l<42;l+=6){const A=gleisP(st.s+l),B=gleisP(st.s+l+6),R=(q,o,y)=>[q.x-q.dz*o*e,y,q.z+q.dx*o*e],k=(a,c)=>e>0?b.poly(a,...c):b.poly([...a].reverse(),...c);const V=[3.82,8.4];
        const f=(a,c,m)=>b.poly(a,c,m);f([R(A,V[0],.95),R(B,V[0],.95),R(B,V[1],.95),R(A,V[1],.95)],'#a5a29a',M.ASPHALT);f([R(A,V[0]+.35,.96),R(B,V[0]+.35,.96),R(B,V[0]+.6,.96),R(A,V[0]+.6,.96)],'#f2f0e6');for(const o of V)f([R(A,o,.1),R(B,o,.1),R(B,o,.95),R(A,o,.95)],'#8f8c84');
        const c=pos(e*6.1,l+3),lx=Math.abs(p.dx)>.7;kol(c[0]-(lx?3:2.3),c[1]-(lx?2.3:3),c[0]+(lx?3:2.3),c[1]+(lx?2.3:3),0,.95)}
      for(const q of[1,-1]){const A=pos(e*6.1,q*42),R=A;b.at(A[0],0,A[1],ry,()=>{for(const[j,h]of[[0,.72],[1,.48],[2,.26]])b.box(0,h/2+.05,q*(j*.6+.3),4.5,h,.6,'#99968e')});for(const[j,h]of[[0,.72],[1,.48],[2,.26]]){const c=pos(e*6.1,q*(42.3+j*.6));kol(c[0]-1.6,c[1]-1.6,c[0]+1.6,c[1]+1.6,0,h*.99)}}
      // Dach, Bänke, Schilder, Licht
      const D=pos(e*6.5,0);b.at(D[0],0,D[1],ry,()=>{b.box(0,4.3,0,4.2,.18,30,'#dfe4e8',M.METALL).box(0,4.15,0,4.3,.16,30.2,'#123a8c');for(let l=-12;l<=12;l+=8)b.box(e*-.3*-1,2.6,l,.22,3.3,.22,'#7f868c',M.METALL);for(const l of[-9,7]){b.box(e*-.9*-1,1.4,l,.5,.08,2.2,'#9a6a3c').box(e*-.9*-1,1.18,l,.4,.4,.1,'#555')}for(const l of[-19,19]){for(const t of[-.9,.9])b.box(0,2,l+t,.1,2.2,.1,'#7f868c');b.box(0,2.9,l,.1,.62,3.9,'#123a8c');decal(b,'bhf'+i,e*-.07,2.9,l,3.8,{ry:-e*Math.PI/2,licht:1});decal(b,'bhf'+i,e*.07,2.9,l,3.8,{ry:e*Math.PI/2,licht:1})}
        for(const l of[-32,0,32]){if(l){b.box(0,3.2,l,.12,4.6,.12,'#4a5056');b.box(0,5.5,l,.5,.12,1.2,'#ffe9b0',M.LAMPE)}else b.box(0,4.03,0,.3,.06,20,'#fff3d0',M.LAMPE)}});
      for(const l of[-12,-4,4,12]){const c=pos(e*6.8,l);kol(c[0]-.2,c[1]-.2,c[0]+.2,c[1]+.2,.95,4.2)}for(let n=0;n<3;n++){const c=pos(e*(6+n*.5),-26+n*21+e*4);W.leute.push({typ:'steh',x:c[0],z:c[1],y:.95,h:ry-e*Math.PI/2})}for(const l of[-24,0,24]){const c=pos(e*6,l);W.lichter.push([c[0],4.6,c[1],16,1.2,1,.7])}}
    // Empfangsgebäude auf der Straßenseite
    const o=st.seite*17,C=pos(o,0),frei=[-12,-6,0,6,12].every(l=>[10,17,24].every(q=>{const c=pos(st.seite*q,l);return!aufStrasse(c[0],c[1],1)}));if(frei){b.at(C[0],0,C[1],ry+(st.seite>0?Math.PI/2:-Math.PI/2),()=>{const g=['Asterburg','Marienthal','Neustadt','Falkenstadt','Palmera'].includes(st.n);b.box(0,2.9,0,g?26:16,5.6,8.5,g?'#c98a5a':'#b86f52').box(0,5.9,0,g?27:17,.5,9.4,'#4a4f55').box(0,.25,0,g?26.4:16.4,.5,8.9,'#8b857a');if(g){b.box(0,4.6,0,8,9,9,'#d9a878').box(0,9.4,0,8.8,.5,9.8,'#4a4f55');for(const s of[1,-1])b.cyl(0,7.6,s*4.55,1,1,.1,'#f7f2e2',M.LAMPE,20,'z').box(0,7.9,s*4.62,.1,.6,.04,'#222').box(.2,7.6,s*4.62,.45,.09,.04,'#222')}for(const s of[1,-1]){for(let x=g?-11:-6;x<=(g?11:6);x+=g?2.75:3)if(Math.abs(x)>2){b.box(x,2.8,s*4.27,1.5,2.4,.06,GLAS,M.METALL).box(x,4.15,s*4.3,1.8,.2,.12,'#efe6d2')}b.box(0,1.75,s*(g?4.52:4.27),2.6,3,.06,'#3a4a52',M.METALL);b.box(0,3.6,s*(g?4.75:4.5),6.6,1,.2,'#123a8c');decal(b,'bahnhof',0,3.6,s*(g?4.87:4.62),5.2,{ry:s>0?0:Math.PI,licht:1})}});const lx=Math.abs(p.dx)>.7,g=i==2||i==1||i==4,a=g?13:8;kol(C[0]-(lx?a:4.3),C[1]-(lx?4.3:a),C[0]+(lx?a:4.3),C[1]+(lx?4.3:a),0,g?9.6:6.1);
      // Vorplatz mit Parkplätzen
      const V=pos(st.seite*26,0);if(!aufStrasse(V[0],V[1],8)){b.at(V[0],0,V[1],ry,()=>b.poly([[-4.5,.17,-16],[4.5,.17,-16],[4.5,.17,16],[-4.5,.17,16]],'#6c6d6f',M.ASPHALT));for(const l of[-10,-4,8]){const c=pos(st.seite*26,l);W.park.push({x:c[0],z:c[1],h:ry+Math.PI/2})}}}
    E.mesh(b,{stat:1});const c=pos(st.seite*6.1,0);return W.orte['bhf'+i]={x:c[0],z:c[1],y:.95,n:st.n,i}});
  // Bahnübergänge: Andreaskreuz, Blinklicht, Schranke
  for(const u of UEB){const b=new MB();u.arm=[];for(const r of[1,-1]){const dx=u.dx*r,dz=u.dz*r,x=u.x-dx*8.6-dz*5.9,z=u.z-dz*8.6+dx*5.9,ry=Math.atan2(-dx,-dz);b.at(x,0,z,ry,()=>{b.box(0,1.7,0,.14,3.4,.14,'#e9e6de').box(0,.55,.0,.5,1,.6,'#c9ced2',M.METALL);for(const s of[1,-1])b.box(0,3.1,.1,1.5,.2,.05,'#f4f2ec',0,{rz:s*.62}).box(s*.55,3.1+.39,.13,.3,.2,.03,'#d8241c',0,{rz:s*.62}).box(s*.55,3.1-.39,.13,.3,.2,.03,'#d8241c',0,{rz:-s*.62});b.box(0,2.2,.12,.5,.75,.1,'#15181b')});kol(x-.3,z-.3,x+.3,z+.3,0,3.4);
      const A={x,z,ry,kol:[]};for(const q of[1.6,3,4.6]){const X=x+dz*q,Z=z-dx*q;A.kol.push(kol(X-.75,Z-.75,X+.75,Z+.75,0,-1))}A.dx=dz;A.dz=-dx;u.arm.push(A)}E.mesh(b,{stat:1})}
  // Zugmodelle: Kopf (vorn +Z) und Mittelwagen
  const wagen=kopf=>{const b=new MB(),R='#d8281e',L=24.4;b.box(0,1.32,0,2.9,.86,L,R,M.LACK,{ch:.05}).box(0,.92,0,2.92,.1,L,'#f2f0ea',M.LACK).box(0,2.42,kopf?-.9:0,2.86,1.36,L-(kopf?1.8:0),'#1c2228',M.METALL).box(0,3.32,kopf?-.7:0,2.9,.5,L-(kopf?1.4:0),R,M.LACK,{ch:.12}).box(0,3.66,-.6,2.3,.26,L-3,'#b9bfc4',M.METALL,{ch:.08}).box(0,.62,0,2.5,.5,L-1.4,'#2a2e33');
    for(const x of[1,-1]){for(let i=0;i<11;i++){const z=-10.4+i*2.08;if(Math.abs(Math.abs(z)-6.2)<1)continue;b.box(x*1.44,2.42,z,.05,1.36,.16,'#d9dcde',M.LACK)}for(const z of[6.2,-6.2])b.box(x*1.44,2.0,z,.05,2.2,1.5,'#0f1215');decal(b,'re1',x*1.47,1.36,0,1.5,{ry:x*Math.PI/2});for(const z of[8.6,-8.6])for(const q of[1.2,-1.2])b.cyl(x*.75,.62,z+q,.44,.44,.14,'#3a3d42',M.METALL,14,'x')}for(const z of[8.6,-8.6])b.box(0,.55,z,2.1,.3,3.4,'#24272b');
    if(kopf){const z=L/2;b.poly([[-1.43,1.75,z-.02],[1.43,1.75,z-.02],[1.25,3.1,z-1.5],[-1.25,3.1,z-1.5]],'#10151a',M.METALL).box(0,3.3,z-1.75,2.7,.5,.9,R,M.LACK,{ch:.12}).box(0,1.3,z+.02,2.7,.75,.12,'#f2f0ea',M.LACK,{ch:.05});for(const s of[1,-1]){b.poly([[s*1.43,1.75,z-.02],[s*1.25,3.1,z-1.5],[s*1.43,3.1,z-1.9],[s*1.43,1.75,z-1.9]],'#1c2228',M.METALL);b.poly([[s*1.43,1.75,z-1.9],[s*1.43,3.1,z-1.9],[s*1.25,3.1,z-1.5],[s*1.43,1.75,z-.02]],'#1c2228',M.METALL);b.box(s*.95,1.4,z+.1,.42,.2,.06,'#fff6dc',M.LAMPE).box(s*.5,1.4,z+.1,.2,.14,.06,'#ff2a1a',M.LAMPE)}b.box(0,.75,z+.1,1.6,.3,.5,'#24272b');decal(b,'re1',0,3.28,z-1.28,.9,{licht:1})}
    else{b.box(0,4,-7,1.4,.12,.3,'#555');for(const s of[1,-1])b.box(0,4.5,-7+s*.45,.1,.08,1.5,'#444',M.METALL,{rx:s*.72});b.box(0,5.05,-7,1.7,.06,.3,'#333')}b.box(0,2,-L/2-.3,1.9,2.6,.7,'#22262a');if(!kopf)b.box(0,2,L/2+.3,1.9,2.6,.7,'#22262a');return E.mesh(b)};
  me.kopf=wagen(1);me.mitte=wagen(0);let b=new MB();b.box(0,0,0,.06,2.15,1.46,'#e6e8ea',M.LACK).box(.02,.35,0,.05,1,.9,'#1c2228',M.METALL);me.tuer=E.mesh(b);b=new MB();b.box(2.9,0,0,5.8,.13,.1,'#f4f2ec');for(let i=0;i<4;i++)b.box(.9+i*1.45,0,0,.7,.135,.105,'#d8241c');b.box(-.5,0,0,.9,.3,.22,'#8d9398');me.arm=E.mesh(b)});
// ---------- Jeder Schritt ----------
const lok=(w,x,z)=>{const S=Math.sin(w.h),K=Math.cos(w.h),a=x-w.x,b=z-w.z;return[a*K-b*S,a*S+b*K]};
let glT=0;
export function bahnSchritt(dt){const m=G.me,t=G.uhr;
  for(const z of ZUEGE){const p=zugPos(z.i,t);z.s=p.s;z.dir=p.dir;z.v=p.v;if(z.halt>=0&&p.halt<0)z.ab=G.t;z.halt=p.halt;z.rest=p.rest;z.next=p.next;z.auf=lerp(z.auf,p.halt>=0&&p.seit>1&&p.rest>2.5?1:0,Math.min(1,dt*3));
    for(let i=0;i<3;i++){const w=z.w[i],c=p.s+p.dir*(1-i)*25.1,q=l=>{const s=c+l;return gleisP(s,spur(s,p.dir))},A=q(8.6*p.dir),B=q(-8.6*p.dir),x=(A.x+B.x)/2,y=(A.z+B.z)/2;const h=Math.atan2(A.x-B.x,A.z-B.z);w.vx=Math.sin(h)*p.v;w.vz=Math.cos(h)*p.v;w.x=x;w.z=y;w.h=h}
    const w=z.w[1];if(Math.abs(w.x-m.x)>1200||Math.abs(w.z-m.z)>1200)continue;treffen(z,dt)}
  for(const u of UEB){let zu=0;for(const z of ZUEGE){if(Math.abs(z.s-u.s)>700)continue;let a=1e9,b=-1e9;for(const q of[0,4,8,11]){const s=zugPos(z.i,t+q).s;a=Math.min(a,s);b=Math.max(b,s)}if(u.s>a-ZL-4&&u.s<b+ZL+4)zu=1}if(zu&&!u.zu)for(const z of ZUEGE)if(z.v>5&&Math.abs(z.s-u.s)<600&&(u.s-z.s)*z.dir>0)G.ton?.horn?.(z.w[0].x,z.w[0].z);u.zu=zu;u.w=cl((u.w??0)+(zu?dt:-dt)*.45,0,1);for(const A of u.arm)for(const k of A.kol)k.y1=u.w>.75?1.15:-1}
  glT-=dt;if(glT<0){glT=.55;for(const u of UEB)if(u.zu)G.ton?.glocke?.(u.x,u.z)}
}
function treffen(z,dt){const m=G.me;for(const w of z.w){
  if(!m.tot&&!m.car&&!m.fahrt&&m.y<3.6&&hyp(w.x-m.x,w.z-m.z)<16){const[l,f]=lok(w,m.x,m.z),a=1.45+.34-Math.abs(l),b=12.5+.34-Math.abs(f);if(a>0&&b>0){const S=Math.sin(w.h),K=Math.cos(w.h);if(a<b||z.v<2){m.x+=K*Math.sign(l)*a;m.z-=S*Math.sign(l)*a}if(z.v>4&&(b<1.2||a>.35)){m.liegt=G.t+1.6;m.kvx=w.vx*.6+K*Math.sign(l)*4;m.kvz=w.vz*.6-S*Math.sign(l)*4;G.ichSchaden(z.v*9,'Zug');G.ton?.schlag(m.x,m.z)}}}
  for(const c of G.cars.values()){if(!c.own||c.frei||Math.abs(c.x-w.x)>19||Math.abs(c.z-w.z)>19||(c.y||0)>3.6)continue;const S=Math.sin(c.h),K=Math.cos(c.h);for(const o of c.off){const x=c.x+S*o,y=c.z+K*o,[l,f]=lok(w,x,y),a=1.45+c.r-Math.abs(l),b=12.6+c.r-Math.abs(f);if(a<=0||b<=0)continue;const Z=Math.sin(w.h),C=Math.cos(w.h),si=Math.sign(l)||1;if(b<a&&z.v>1){const v=Math.sign(f);c.x+=Z*v*b;c.z+=C*v*b}else{c.x+=C*si*a;c.z-=Z*si*a}
      if(z.v>3){if(!(c.zugT>G.t-.5)){c.zugT=G.t;schaden(c,z.v*7,null);G.ton?.krach(c.x,c.z,1);funken(x,1,y,14);if(c==m.car){G.wackel=.6;G.ichSchaden(z.v*1.1,'Zug')}}c.vx=w.vx*.8+C*si*5;c.vz=w.vz*.8-Z*si*5;c.w=cl(c.w+si*rnd(.5,2),-4,4)}else{const q=c.vx*C*si-c.vz*Z*si;if(q<0){c.vx-=C*si*q;c.vz+=Z*si*q}}}}
  for(const p of G.peds.values())if(p.own&&!p.tot&&z.v>3&&Math.abs(p.x-w.x)<16&&Math.abs(p.z-w.z)<16){const[l,f]=lok(w,p.x,p.z);if(Math.abs(l)<1.7&&Math.abs(f)<12.7)G.pedSchaden(p,400,null,w.vx*.7,w.vz*.7)}}}
// Verkehr: Abstand bis zur Haltelinie eines geschlossenen Übergangs, sonst null
export function schranke(c,weit=60){for(const u of UEB){if(!u.zu)continue;const x=u.x-c.x,z=u.z-c.z;if(Math.abs(x)>weit||Math.abs(z)>weit)continue;const S=Math.sin(c.h),K=Math.cos(c.h),q=x*S+z*K,r=Math.abs(x*K-z*S);if(q<4||r>weit*.3+4||Math.abs(S*u.dx+K*u.dz)<.6)continue;return q-10-c.L/2}return null}
// ---------- Mitfahren ----------
export const preis=3;
const ziele=z=>GL.st[z.dir>0?GL.st.length-1:0].n;
export function zugAngebot(){const m=G.me;for(const z of ZUEGE){if(z.halt<0||z.auf<.5)continue;for(let i=0;i<3;i++){const w=z.w[i],[l,f]=lok(w,m.x,m.z);if(Math.abs(l)<4.6&&Math.abs(f)<12&&m.y>.6)return{t:`RE 1 nach ${ziele(z)} einsteigen (${preis} $)`,j:1,f:()=>{if(m.geld<preis){G.hud.meldung('Kein Ticket',`Die Fahrt kostet ${preis} $.`,2);return}G.geld(-preis);m.fahrt={zug:z,i,seite:Math.sign(l)||1,k:{kind:'bus',L:15,W:3,w:0}};G.ton?.tuer(m.x,m.z);G.hud.meldung('RE 1',`Richtung ${ziele(z)}. Nächster Halt: ${GL.st[z.next]?.n}`,3)}}}}return null}
export function zugFahrt(F){const m=G.me,z=F.zug,w=z.w[F.i],k=F.k;Object.assign(k,{x:w.x,y:.6,z:w.z,h:w.h,vx:w.vx,vz:w.vz});m.x=w.x;m.z=w.z;m.y=.95;m.h=w.h;m.v=0;m.vy=0;if(z.ab!=F.ab&&z.halt<0){if(F.ab!=null)G.hud.meldung('Nächster Halt',GL.st[z.next].n,2.6);F.ab=z.ab}}
export function zugRaus(F){const z=F.zug;if(z.halt<0||z.auf<.4)return{t:`Nächster Halt: ${GL.st[z.halt<0?z.next:z.halt].n}`,f:()=>{}};return{t:`In ${GL.st[z.halt].n} aussteigen`,f:()=>{const m=G.me,w=z.w[F.i],p=gleisP(z.s),l=z.dir*spur(z.s,z.dir)>=0?1:-1,S=Math.sin(w.h),K=Math.cos(w.h);
  // rechts in Fahrtrichtung liegt der Bahnsteig des eigenen Gleises
  const o=spur(z.s,z.dir)>0?1:-1;m.x=w.x-p.dz*o*3.4+p.dx*rnd(-3,3);m.z=w.z+p.dx*o*3.4+p.dz*rnd(-3,3);m.y=.95;m.fahrt=null;G.cam.yaw=Math.atan2(-p.dz*o,p.dx*o);G.ton?.tuer(m.x,m.z)}}}
// ---------- Zeichnen ----------
const A=M4.id();
export function bahnZeichne(E){const c=G.cam,n=E.env.night;for(const z of ZUEGE)z.w.forEach((w,i)=>{const d=hyp(w.x-c.x,w.z-c.z);if(d>750||d>40&&!E.vis(w.x,2,w.z,14))return;M4.trs(A,w.x,.12,w.z,w.h+(i==2?Math.PI:0));E.add(i==1?me.mitte:me.kopf,A);const S=Math.sin(w.h),K=Math.cos(w.h);if(d<160)for(const s of[1,-1])for(const q of[6.2,-6.2]){const a=z.auf*1.35,x=s*(1.475+Math.min(.05,a)),f=q+a;M4.trs(A,w.x+K*x+S*f,2.1,w.z-S*x+K*f,w.h+(s>0?0:Math.PI));E.add(me.tuer,A)}
    if(n>.15&&d<260){if(i==0)for(const s of[1,-1])E.part(w.x+S*12.6+K*s*.95,1.55,w.z+K*12.6-S*s*.95,1.6,1,.95,.8,.6*n,1);if(i==0&&d<90)E.light(w.x+S*13,1.8,w.z+K*13,46,4*n,3.8*n,3.2*n,[S,-.06,K],.85);if(d<70)E.light(w.x,3,w.z,14,1.5*n,1.35*n,1*n)}});
  for(const u of UEB)if(hyp(u.x-c.x,u.z-c.z)<320)u.arm.forEach((a,i)=>{const w=(1-(u.w||0))*1.45;M4.trs(A,a.x,1.05,a.z,Math.atan2(-a.dz,a.dx),0,w);E.add(me.arm,A);if(u.zu&&(G.t*1.8+i*.5)%1<.5)E.part(a.x,2.3,a.z,.8,1,.1,.05,.9,1)})}
G.fahrtSchritt=F=>F.zug?zugFahrt(F):F.schritt(F);G.fahrtRaus=F=>F.zug?zugRaus(F):F.raus(F);
