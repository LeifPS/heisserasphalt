// Sehenswürdigkeiten in Fernwest: Ruinen, Ballonhafen, Filmstudios, Sonnenkraftwerk
import {MB,M4,MAT as M} from './engine.js';
import {decal,SCHILDER,CARS} from './models.js';
import {W,EXTRA,kol,rng} from './world.js';
import {SCHRITTE} from './neuland.js';
import {LEBEN,ANGEBOTE} from './neuleben.js';
import {neuesAuto,rauch,boomFX,vF} from './physik.js';
import {G,cl,lerp,hyp,rnd} from './state.js';
import {drawPed} from './draw.js';
const H=.15,PI=Math.PI,TAU=PI*2,HOLZ='#7a5638',ALT='#8f8d78',MOOS='#5f7345',GRAU='#77786a',BLATT='#3f6a30',STAHL='#8d969e';
export const SEHEN_WEST2=[{o:'ruinen',n:'Versunkene Stadt'},{o:'ballon',n:'Ballonhafen Dorado'},{o:'film',n:'Filmstudios Dorado'},{o:'solarturm',n:'Sonnenkraftwerk'}];
SCHILDER.push(['swRuine','VERSUNKENE STADT','#3a3a2a','#ffe2a8',360,52],['swBallon','BALLONHAFEN DORADO','#c8305a','#fff',360,52],['swFilm','FILMSTUDIOS DORADO','#1d1a2a','#ffd24a',360,52],['swSolar','SONNENKRAFTWERK','#1a3a6a','#ffe08a',360,52]);
// Bauplatz: Koordinaten relativ zur Mitte; q = Kasten ab Höhe Y mit Wand, d = Kasten ohne Wand
function platz(E,x,z,f,o={}){const y=H,b=new MB(),k={b,K:(a,c,d,e,y0,y1)=>kol(x+a,z+c,x+d,z+e,y+y0,y+y1),q(X,Y,Z,w,h,d,c,m=0,o){b.box(X,Y+h/2,Z,w,h,d,c,m,o);kol(x+X-w/2,z+Z-d/2,x+X+w/2,z+Z+d/2,y+Y,y+Y+h);return k},d(X,Y,Z,w,h,d,c,m=0,o){b.box(X,Y+h/2,Z,w,h,d,c,m,o);return k},
  tafel(n,X,Y,Z,w,ry=0){b.at(X,Y,Z,ry,()=>{b.box(0,0,0,w+.3,w*.145+.25,.14,'#22262c');decal(b,n,0,0,.09,w,{licht:1})})},licht(X,Y,Z,r=16,s=1.3){W.lichter.push([x+X,y+Y,z+Z,r,s,s*.85,s*.6])},
  baum(X,Z,art,g=1,d=0){W.baum.push([x+X,z+Z,art,g,d]);if(art!=4)kol(x+X-.24,z+Z-.24,x+X+.24,z+Z+.24,0,4)}};b.at(x,y,z,0,()=>f(k,b));E.mesh(b,{stat:1,...o})}
const flach=(b,x0,z0,x1,z1,y,c,m=0)=>b.poly([[x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0]],c,m);
const kreis=(b,x,z,r,y,c,m=0,n=24)=>{const P=[];for(let i=0;i<n;i++){const a=i/n*TAU;P.push([x+Math.sin(a)*r,y,z+Math.cos(a)*r])}b.poly(P,c,m)};
const stab=(b,a,c,d,f,m=0)=>{const l=hyp(c[0]-a[0],c[1]-a[1],c[2]-a[2]);b.box((a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2,d,d,l,f,m,{ry:Math.atan2(c[0]-a[0],c[2]-a[2]),rx:-Math.asin((c[1]-a[1])/l)})};
// Fläche, deren Vorderseite von Punkt o weg zeigt
const weg=(b,P,o,c,m)=>{const[p,q,r]=P,u=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],v=[r[0]-p[0],r[1]-p[1],r[2]-p[2]],n=(u[1]*v[2]-u[2]*v[1])*(p[0]-o[0])+(u[2]*v[0]-u[0]*v[2])*(p[1]-o[1])+(u[0]*v[1]-u[1]*v[0])*(p[2]-o[2]);b.poly(n<0?P.slice().reverse():P,c,m)};
const L={},netz=(E,n,f)=>{if(!L[n]){const b=new MB();f(b);L[n]=E.mesh(b)}return L[n]},m1=M4.id();
const sag=(a,b,s=3)=>G.hud.meldung(a,b,s),zuF=(x,z)=>hyp(x-G.me.x,z-G.me.z),frei=()=>{const m=G.me;return!m.car&&!m.tot&&!m.fahrt&&!m.steigt};
// ---------- Versunkene Stadt ----------
const RX=-11750,RZ=1950,TRUHE={x:RX-60,z:RZ-7.5};
const liane=(b,r,x,y,z,l)=>{b.box(x,y-l/2,z,.09,l,.09,'#4c6a34');for(let i=0;i<l/.8;i++)b.box(x+(r()-.5)*.3,y-i*.8-.3,z+(r()-.5)*.2,.36,.3,.12,i&1?BLATT:'#558a3c',0,{ry:r()*3,rz:r()-.5})};
const saeule=(k,r,x,z,h,ganz)=>{const{b}=k;b.box(x,.3,z,2,.6,2,GRAU).cyl(x,.6+h/2,z,.72,.62,h,ALT,0,12);for(let i=1;i<h/1.6;i++)b.cyl(x,.6+i*1.6,z,.74,.74,.1,GRAU,0,12);if(ganz)b.box(x,h+.9,z,1.9,.6,1.9,GRAU);else b.cyl(x,h+.75,z,.6,.25,.35,'#9b9882',0,7);b.cyl(x,.95,z,.8,.74,.7,MOOS,0,9);k.K(x-.75,z-.75,x+.75,z+.75,0,h+(ganz?1.2:.6));if(r()<.6)liane(b,r,x+.72,h+.5,z+.2,2+r()*2.5)};
// Mauer aus Quadern mit ausgebrochener Krone, entlang X oder Z
const mauer=(k,r,x0,z0,x1,z1,h,rest=.55)=>{const l=hyp(x1-x0,z1-z0),n=Math.max(1,Math.round(l/3)),q=Math.abs(x1-x0)>Math.abs(z1-z0);for(let i=0;i<n;i++){const t=(i+.5)/n,x=lerp(x0,x1,t),z=lerp(z0,z1,t),e=h*(rest+(1-rest)*r()),w=l/n+.04;k.q(x,0,z,q?w:1.6,e,q?1.6:w,r()<.35?'#86866f':ALT);for(let y=1.2;y<e;y+=1.2)k.d(x,y,z,q?w:1.66,.08,q?1.66:w,'#6a6b5b');if(r()<.75)k.b.box(x,e+.08,z,q?w*.9:1.9,.24,q?1.9:w*.9,MOOS);const s=r()<.5?1:-1;if(r()<.6)liane(k.b,r,x+(q?(r()-.5)*2:s*.9),e+.1,z+(q?s*.9:(r()-.5)*2),e*(.4+r()*.5))}};
const kopf=(k,x,z,ry,s=1,kipp=0)=>{const{b}=k;b.at(x,-.3,z,ry,()=>{b.box(0,.5,0,4.2,1.2,4,GRAU,0,{ch:.15}).box(0,3.6,0,3.3,5.2,3.2,ALT,0,{ch:.55,top:.9}).box(0,6.5,0,3.7,1.1,3.5,GRAU,0,{ch:.25}).box(0,7.2,0,2.6,.6,2.6,MOOS,0,{ch:.2}).box(0,4.95,1.6,2.9,.5,.6,GRAU,0,{ch:.15}).box(0,3.9,1.75,.75,1.9,.9,ALT,0,{ch:.2,top:.6}).box(0,2.2,1.6,1.7,.32,.4,'#5a5a4c').box(0,2.55,1.65,1.9,.34,.5,ALT,0,{ch:.1}).box(0,1.85,1.65,1.6,.32,.5,ALT,0,{ch:.1});for(const e of[1,-1])b.box(e*.92,4.35,1.6,.8,.46,.16,'#3e3f35').box(e*1.75,3.8,0,.4,2.4,1.1,GRAU,0,{ch:.12}).box(e*1.75,2.3,.1,.55,.6,.6,'#6a6b5b');b.box(1.2,6.2,1.7,.7,1.4,.2,MOOS).box(-1.5,3,1.5,.4,2,.3,MOOS)},kipp,0,s);const q=1.9*s;k.K(x-q,z-q,x+q,z+q,0,7*s)};
SCHRITTE.push({x:RX+5,z:RZ-5,f(E){const r=rng(411);platz(E,RX,RZ,(k,b)=>{
  // Plattenweg von der Zufahrt zum Platz, Platz mit Mosaik
  for(let i=0;i<26;i++){const t=i/25,x=lerp(108,26,t),z=lerp(-54,0,t);for(let j=-1;j<2;j++)if(r()<.86)b.box(x+j*1.1+r()*.4,.05,z+j*1.7+r()*.4,1.9+r()*.8,.12,1.7+r()*.6,r()<.3?'#7f8468':'#9a9784',0,{ry:-.58+r()*.2})}
  flach(b,-26,-24,26,24,.03,'#85856c');for(let i=-6;i<6;i++)for(let j=-5;j<6;j++)if(r()<.8)flach(b,i*4.2+.1,j*4.2-2,i*4.2+4,j*4.2+1.9,.05+r()*.02,['#9a9784','#8d8c76','#7f8468','#a5a18c'][r()*4|0]);
  // Mittelpunkt: Sonnenstein mit Stufen
  for(let i=0;i<3;i++)k.q(0,i*.4,0,9-i*2.2,.4,9-i*2.2,i&1?GRAU:ALT);b.cyl(0,3.4,0,2.1,2.1,.6,ALT,0,20,'z').cyl(0,3.4,.32,1.5,1.5,.12,'#b08a3a',M.METALL,20,'z').cyl(0,3.4,-.32,1.5,1.5,.12,'#b08a3a',M.METALL,20,'z');for(let i=0;i<12;i++){const a=i/12*TAU;for(const s of[1,-1])b.box(Math.sin(a)*1.8,3.4+Math.cos(a)*1.8,s*.34,.18,.34,.1,'#5e5e4e',0,{rz:-a})}k.K(-2,-.5,2,.5,1.2,5.5);
  // Säulenreihen, teils mit Gebälk, teils gestürzt
  for(let i=0;i<7;i++)for(const s of[1,-1]){const x=-21+i*7,g=s<0?i>2:i<3;saeule(k,r,x,s*19,g?7:2+r()*3.5,g)}
  for(const[x0,x1,z]of[[0,21,-19],[-21,-7,19]]){b.box((x0+x1)/2,8.7,z,x1-x0+2,1,1.9,ALT).box((x0+x1)/2,9.3,z,x1-x0+1.4,.3,2.1,MOOS);for(let x=x0+2;x<x1;x+=3.2)liane(b,r,x,8.3,z+.96,1.5+r()*3.4)}
  for(const[x,z,a]of[[14,9,.6],[-9,-11,2.2]])b.at(x,.7,z,a,()=>{for(let i=0;i<4;i++)b.cyl(0,r()*.12,-4+i*2.1,.68,.66,1.95,ALT,0,12,'z')}),k.K(x-1.5,z-1.5,x+1.5,z+1.5,0,1.35);
  // Steinköpfe säumen den Weg und blicken auf den Platz
  kopf(k,40,-19,PI*.66);kopf(k,46,-1,PI*.6);kopf(k,31,30,-2.4,1.25);kopf(k,-26,34,2.5);kopf(k,70,-52,.9,.8,.14);
  k.tafel('swRuine',95,2.6,-59,5,PI*.62);for(const e of[-2.2,2.2])b.box(95+e*Math.cos(PI*.62),1.1,-59-e*Math.sin(PI*.62),.2,2.4,.2,HOLZ);k.licht(0,5,8,22);k.licht(30,4,-10,18)})}},
 {x:RX-50,z:RZ-5,f(E){const r=rng(97),wa=new MB();platz(E,RX,RZ,(k,b)=>{
  // Tempelruine im Westen: hohe Wand mit Wasserfall, dahinter eine verborgene Kammer
  for(const[z,w]of[[-14,17],[14,17]])k.q(-52,0,z,3,13,w,ALT);k.q(-52,0,0,3,13,11.2,'#86866f');for(let y=1.6;y<13;y+=1.6)k.d(-52,y,0,3.1,.12,45,'#696a5a');k.q(-52,13,-15,3.4,3,9,GRAU).q(-52,13,16,3.2,1.6,8,GRAU);k.d(-52,12.9,-9,3.6,.4,20,MOOS).d(-52,12.9,12,3.6,.35,14,MOOS);
  b.box(-49.6,11.2,0,2.6,.7,5.4,GRAU).box(-49.4,10.6,2.4,2,1,.7,ALT).box(-49.4,10.6,-2.4,2,1,.7,ALT);for(const s of[1,-1]){b.at(-50.1,7,s*10.5,PI/2,()=>{b.box(0,0,0,4.6,5.4,.7,GRAU,0,{ch:.2}).box(0,-.3,.4,1,1.6,.7,ALT,0,{ch:.15}).box(0,-1.7,.4,2.4,.6,.4,'#4a4b3f').box(0,1.7,.4,3.6,.5,.5,ALT);for(const e of[1,-1])b.box(e*1.2,.7,.4,1,.8,.3,'#b08a3a',M.METALL)});for(let i=0;i<6;i++)liane(b,r,-50.3,12.9,s*(4+i*3)+r(),3+r()*6)}
  // Becken
  for(const[x,z,w,d]of[[-32.6,0,1.2,26],[-41,13.4,18,1.2],[-41,-13.4,18,1.2]]){k.q(x,0,z,w,.9,d,GRAU);k.d(x,.88,z,w+.3,.12,d+.3,MOOS)}flach(b,-50.4,-12.8,-33.2,12.8,.1,'#2f5a54');
  for(let i=0;i<9;i++){const x=-47+r()*12,z=-10+r()*20;if(Math.abs(z)<4&&x<-42)continue;b.cyl(x,.68,z,.55+r()*.4,.55,.04,'#4f8a42',0,10);if(i&1)b.ball(x,.8,z,.2,.16,.2,'#f0b8d0',0,7)}for(let i=0;i<7;i++)b.ball(-48.6+r()*2,.4,-5+i*1.7,.7+r()*.5,.6,.8,ALT,0,7,{jit:.3,rnd:r});
  // Kammer hinter der Wand, Zugang nur von der Rückseite
  mauer(k,r,-68,-13,-53.5,-13,6,.9);mauer(k,r,-68,3,-53.5,3,6,.9);k.q(-68,0,-9.6,1.6,6,5.6,ALT).q(-68,0,1,1.6,6,4,ALT);k.d(-68,3.6,-3.9,1.7,2.4,6,GRAU);k.K(-68.8,-7,-67.2,-1,3.6,6);k.q(-61,6,-5,16,.6,17.6,GRAU);k.d(-61,6.6,-5,15,.2,16.6,MOOS);flach(b,-67,-12,-53.6,2,.05,'#6a6a58');for(const z of[-11,1])b.cyl(-65,.7,z,.35,.2,1.4,GRAU,0,8).ball(-65,1.6,z,.22,.35,.22,'#ffb040',M.LAMPE,7);k.licht(-62,2.6,-5,13,1.2);for(let i=0;i<6;i++)liane(b,r,-68.9,3.7,-6.4+i*.95,1+r()*1.1);
  // Truhe
  k.q(-60,0,-7.5,1.6,.35,2.2,GRAU);b.box(-60,.7,-7.5,.9,.6,1.5,'#6a4424').cyl(-60,1,-7.5,.45,.45,1.5,'#7a5030',0,12,'z');for(const z of[-.6,0,.6])b.box(-60,.72,-7.5+z,.95,.66,.1,'#c9a24a',M.METALL).cyl(-60,1,-7.5+z,.48,.48,.1,'#c9a24a',M.METALL,12,'z');b.box(-60.5,.95,-7.5,.1,.24,.24,'#e8c050',M.METALL);k.K(-60.5,-8.3,-59.5,-6.7,0,1.4)});
  wa.at(RX,H,RZ,0,()=>flach(wa,-50.4,-12.8,-33.2,12.8,.62,'#3a9a94',M.WASSER));E.mesh(wa,{stat:1,noShadow:1})}},
 {x:RX,z:RZ+45,f(E){const r=rng(23);platz(E,RX,RZ,(k,b)=>{
  // Wohnviertel im Süden, begehbarer Turmstumpf im Norden
  for(const[x,z,w,d]of[[-4,56,18,14],[26,62,14,18],[-36,66,16,14],[52,34,14,14]]){const a=x-w/2,c=x+w/2,e=z-d/2,f=z+d/2;mauer(k,r,a,e,x-2.2,e,4.5);mauer(k,r,x+2.2,e,c,e,4.5);mauer(k,r,a,f,c,f,5);mauer(k,r,a,e,a,f,5,.4);mauer(k,r,c,e,c,f,4,.4);flach(b,a,e,c,f,.04,'#77785f');b.ball(x+2,.3,z+2,1.6,.8,1.3,GRAU,0,7,{jit:.4,rnd:r})}
  for(let i=0;i<4;i++)k.q(8,i*2,-62,20-i*4,2,20-i*4,i&1?GRAU:ALT).d(8,i*2+1.85,-62,20.3-i*4,.25,20.3-i*4,MOOS);for(let i=0;i<20;i++)k.q(8,0,-42.6-i*.5,4,.4*(i+1),.5,i&1?'#9a9784':'#8a8a74');for(const e of[2.4,-2.4])stab(b,[8+e,.5,-42.2],[8+e,8.4,-52.4],.7,GRAU);for(const e of[1,-1])for(const f of[1,-1])saeule(k,r,8+e*3,-62+f*3,.4,0),b.box(8+e*3,9.8,-62+f*3,.9,3.6,.9,ALT);b.box(8,11.9,-62,8.4,.7,8.4,GRAU).box(8,12.6,-62,6,.7,6,MOOS);b.box(8,8.7,-62,2.2,1.4,1.4,ALT).box(8,9.45,-62,2.6,.2,1.8,GRAU);
  mauer(k,r,-30,-40,-12,-40,5,.4);mauer(k,r,-56,-32,-56,-50,6,.4);mauer(k,r,26,-34,38,-34,4,.3);mauer(k,r,60,6,60,22,5,.3);
  for(let i=0;i<34;i++){const a=r()*TAU,d=30+r()*66,x=Math.sin(a)*d,z=Math.cos(a)*d;b.ball(x,.15,z,.5+r()*1.1,.4+r()*.5,.5+r(),r()<.4?MOOS:GRAU,0,7,{jit:.4,rnd:r})}
  for(let i=0;i<64;i++){const a=r()*TAU,d=34+r()*72,x=Math.sin(a)*d,z=Math.cos(a)*d;if(x>20&&Math.abs(z+(x-26)*.66)<9||Math.abs(x-8)<13&&z<-38&&z>-76||x<-28&&x>-73&&Math.abs(z)<24||[[-4,56,12],[26,62,12],[-36,66,12],[52,34,11],[31,30,5],[-26,34,5],[40,-19,5],[46,-1,5],[70,-52,5]].some(o=>hyp(x-o[0],z-o[1])<o[2]))continue;k.baum(x,z,i%5==0?4:i%3?0:3,1.1+r()*.9,r()*6)}})}});
LEBEN.push({x:RX,z:RZ,r:260,zeichne(E,dt){const f=netz(E,'fall',b=>{b.box(0,0,0,.16,10.4,3.7,'#8fd0dc',M.METALL)}),s=netz(E,'strahl',b=>b.box(0,0,0,.1,1.7,.24,'#f2fbff',0,{ch:.04})),x=RX-48.6;E.add(f,M4.trs(m1,x,H+5.9,RZ));for(let i=0;i<34;i++){const t=(G.t*.85+i*.377)%1,y=11-10.4*t*(.45+.55*t);E.add(s,M4.trs(m1,x+.12+t*.12,H+y,RZ-1.7+(i*1.618%1)*3.4,0,0,0,1,.7+t))}
  if(zuF(x,RZ)<90&&Math.random()<dt*14)G.fx.push({x:x+rnd(.2,1),y:H+.8,z:RZ+rnd(-1.8,1.8),vx:rnd(.2,1),vy:rnd(.5,1.3),vz:rnd(-.4,.4),g:.6,l:1.1,s:.5,gr:1,c:[.9,.96,1],a:.28,k:0,r:rnd(6)});
  if(!G.me.stat.truheW&&zuF(TRUHE.x,TRUHE.z)<30&&Math.random()<dt*2)G.fx.push({x:TRUHE.x+rnd(-.5,.5),y:H+1.5,z:TRUHE.z+rnd(-.7,.7),vx:0,vy:.4,vz:0,g:0,l:.7,s:.07,gr:-.05,c:[2.6,2,.8],a:.9,k:0,r:0})}});
// ---------- Ballonhafen ----------
const BX=-10350,BZ=560,BA=[[10,8,0,'#d8342c','#ffd24a'],[-32,22,0,'#2f6fd0','#f4f4f0'],[36,40,0,'#2f9a5a','#f2d04a'],[-14,50,1,'#e87a1f','#6a2f8a'],[46,-8,1,'#e0407a','#7ad0e0']],FAHRT=90;
const huelle=(c1,c2)=>b=>{const N=24,R=16,P=t=>[t<.62?8.4*Math.sin(t/.62*PI/2)**.62:8.4*Math.cos((t-.62)/.38*PI/2*.9)**.9,24-18*t];
  for(let i=0;i<N;i++){const a0=i/N*TAU,a1=(i+1)/N*TAU;for(let j=0;j<R;j++){const[p,y]=P(j/R),[q,z]=P((j+1)/R),c=j==8||j==9?((i+j)&1?c2:'#fff'):(i>>1)&1?c1:c2;const F=[[Math.sin(a0)*p,y,Math.cos(a0)*p],[Math.sin(a0)*q,z,Math.cos(a0)*q],[Math.sin(a1)*q,z,Math.cos(a1)*q],[Math.sin(a1)*p,y,Math.cos(a1)*p]];weg(b,j?F:[F[0],F[1],F[2]].map((g,n)=>n?g:[0,y,0]),[0,15,0],c)}}
  b.cyl(0,5.6,0,1.5,1.6,.7,'#3a3a40',0,16);for(const x of[1,-1])for(const z of[1,-1]){stab(b,[x*.85,2.2,z*.85],[x*1.15,5.4,z*1.15],.05,'#2a2a2e');b.box(x*.85,1.6,z*.85,.1,1.3,.1,'#5a3a22')}
  b.box(0,.12,0,2,.2,2,'#5a3a22');for(let i=0;i<5;i++)for(const s of[1,-1])b.box(0,.32+i*.2,s*.95,2,.17,.12,i&1?'#a5743f':'#8f6233').box(s*.95,.32+i*.2,0,.12,.17,2,i&1?'#a5743f':'#8f6233');for(const s of[1,-1])b.box(0,1.28,s*.95,2.1,.14,.2,'#4a2a1a',0,{ch:.05}).box(s*.95,1.28,0,.2,.14,2.1,'#4a2a1a',0,{ch:.05}).cyl(s*.7,.8,.7,.17,.17,1,'#c9ced2',M.METALL,8);b.box(0,2.5,0,1.7,.07,.07,'#4a4a50').cyl(0,2.7,0,.26,.18,.5,'#c9ced2',M.METALL,10)};
const zelt=(k,x,z,r,h,c1,c2)=>{const{b}=k,n=12;for(let i=0;i<n;i++){const a=i/n*TAU,e=(i+1)/n*TAU,A=[x+Math.sin(a)*r,h,z+Math.cos(a)*r],C=[x+Math.sin(e)*r,h,z+Math.cos(e)*r],c=i&1?c1:c2,S=[x,h+r*.75,z];weg(b,[A,C,S],[x,h,z],c);b.poly([A,C,S],c);b.poly([S,C,A],c);const q=[[A[0],h-.6,A[2]],[C[0],h-.6,C[2]],C,A];b.poly(q,i&1?c2:c1).poly(q.slice().reverse(),i&1?c2:c1);if(i%2==0){b.cyl(A[0],h/2,A[2],.08,.08,h,'#e9e4d8',0,6);k.K(A[0]-.1,A[2]-.1,A[0]+.1,A[2]+.1,0,h)}}b.cyl(x,h/2+r*.4,z,.1,.08,h+r*.8,'#e9e4d8',0,6).box(x+.6,h+r*.8+.3,z,1.2,.6,.04,c1);k.K(x-.15,z-.15,x+.15,z+.15,0,h);k.licht(x,h,z,12,1.1)};
SCHRITTE.push({x:BX,z:BZ,f(E){const r=rng(52);platz(E,BX,BZ,(k,b)=>{
  kreis(b,0,0,80,.02,'#6f9a4a',M.GRAS,40);b.poly([[-46,.05,-86],[-38,.05,-28],[-30,.05,-28],[-34,.05,-86]],'#c9b083');flach(b,-46,-30,20,-20,.05,'#c9b083');flach(b,6,-20,13,2,.05,'#c9b083');
  for(const[x,z,f,c]of BA){kreis(b,x,z,5.4,.05,'#d8c9a0',0,20);kreis(b,x,z,4.7,.06,'#7fa855',0,20);if(f){for(const[u,v]of[[4,0],[-4,0],[0,4],[0,-4]])b.box(x+u,.3,z+v,.4,.6,.4,'#5a5a60')}else if(x!=10)k.K(x-1,z-1,x+1,z+1,0,1.4);b.box(x+3,.35,z+3,1.3,.7,.8,HOLZ).cyl(x+3.9,.5,z+1.6,.22,.22,1,'#c9ced2',M.METALL,8)}
  // Kasse mit Tresen, Torbogen, Wimpelketten
  k.q(-8,0,-15,5,1.1,.7,'#c8305a').q(-10.3,0,-13,.3,3,4,'#f2ece0').q(-5.7,0,-13,.3,3,4,'#f2ece0').q(-8,0,-11,5,3,.3,'#f2ece0');for(let i=0;i<6;i++)b.box(-10.4+i*.96,3.2,-13.6,.96,.12,5.4,i&1?'#fff':'#c8305a',0,{rx:.1});k.tafel('swBallon',-8,3.9,-16.3,4.8,PI);b.box(-9,1.4,-14.9,.6,.5,.4,'#22262c');k.licht(-8,2.6,-13,11,1.2);
  for(const x of[-44,-32])k.q(x,0,-72,.6,6,.6,'#f2ece0');b.box(-38,6,-72,13,.4,.5,'#c8305a');k.tafel('swBallon',-38,7.1,-72,10);k.tafel('swBallon',-38,7.1,-72.05,10,PI);
  const wimpel=(a,c)=>{const n=16;let v=null;for(let i=0;i<=n;i++){const t=i/n,p=[lerp(a[0],c[0],t),5-Math.sin(t*PI)*1.2,lerp(a[1],c[1],t)];if(v){stab(b,v,p,.03,'#444');const T=[v,p,[(v[0]+p[0])/2,p[1]-.8,(v[2]+p[2])/2]],f=['#d8342c','#ffd24a','#2f6fd0','#2f9a5a'][i%4];b.poly(T,f).poly(T.slice().reverse(),f)}v=p}};const PF=[[-44,-60],[-44,-34],[-20,-32],[4,-32],[24,-26]];PF.forEach((p,i)=>{k.q(p[0],0,p[1],.16,5.1,.16,'#e9e4d8');if(i)wimpel(PF[i-1],p)});
  zelt(k,-34,-8,6,2.8,'#c8305a','#fff');zelt(k,-54,8,5,2.7,'#2f6fd0','#fff');zelt(k,28,-24,5,2.7,'#e8a81f','#fff');
  for(const[x,z]of[[-36,-9],[-32,-6],[-54,6],[-52,10],[27,-25],[30,-22]]){k.q(x,.7,z,1.8,.08,.9,HOLZ);for(const s of[1,-1])b.box(x,.42,z+s*.85,1.8,.07,.35,HOLZ).box(x+s*.7,.35,z,.08,.7,1.5,'#4a3a2a')}
  // Ausgelegte Hülle, Anhänger, Windsack
  b.ball(-52,.35,44,9,.5,4,'#e8a81f',0,16).ball(-46,.4,44,3,.6,3,'#c8342c',0,12);k.q(-38,.5,46,2.2,.9,3.6,'#5a6068');for(const s of[1,-1])b.cyl(-38+s*1.2,.45,46,.45,.45,.25,'#1b1b1e',0,12,'x');
  k.q(62,0,24,.2,8,.2,'#e9eef2');for(let i=0;i<5;i++)b.cyl(62.7+i*.8,7.7,24,.5-i*.05,.45-i*.05,.8,i&1?'#fff':'#e8501f',0,10,'x');
  for(let i=0;i<140;i++){const a=r()*TAU,d=20+r()*58,x=Math.sin(a)*d,z=Math.cos(a)*d;if(z<-18&&x<24)continue;b.box(x,.16,z,.14,.3,.14,['#f2d04a','#e8506a','#fff','#9a6ad8'][i&3],0,{ry:r()*3})}
  for(let i=0;i<14;i++){const a=.7+i/14*4.7,x=Math.sin(a)*76,z=Math.cos(a)*76;if(z>-60)k.baum(x,z,i&1?3:4,1+r()*.4,r()*6)}})}});
// Rundflug: Ellipse zwischen Ballonhafen und Stadtmitte; Höhe steht, bevor die ersten Hochhäuser kommen
const s01=t=>{t=cl(t,0,1);return t*t*(3-2*t)},B0=[BX+BA[0][0],BZ+BA[0][1]],WEIT=[-9790,-60];
export const ballonPos=t=>{const u=s01((t-9)/(FAHRT-18))*TAU,dx=(WEIT[0]-B0[0])/2,dz=(WEIT[1]-B0[1])/2,l=hyp(dx,dz),a=1-Math.cos(u),q=Math.sin(u)*170;return[B0[0]+dx*a+dz/l*q,H+138*s01(t/25)*s01((FAHRT-t)/25),B0[1]+dz*a-dx/l*q]};
let flug=null;
function ballonfahrt(){const m=G.me;if(m.geld<25){sag('Ballonhafen Dorado','Die Fahrt kostet 25 $.');return}G.geld(-25);const F={t0:G.t,ballon:1};F.pos=()=>ballonPos(G.t-F.t0);F.raus=()=>null;
  F.schritt=()=>{const p=F.pos();m.x=p[0];m.y=p[1]+.24;m.z=p[2];m.v=0;m.vy=0;m.luft=0;if(G.t-F.t0>=FAHRT){m.fahrt=null;Object.assign(m,{x:B0[0],z:B0[1]-3.4,y:H});sag('Sanft gelandet','Danke für die Fahrt über Dorado.')}};
  m.h=Math.atan2(WEIT[0]-B0[0],WEIT[1]-B0[1]);G.cam.yaw=m.h;G.cam.pitch=-.15;m.fahrt=F;flug=F;sag('Ballonfahrt','Rundflug über Dorado, etwa 90 Sekunden.',4)}
LEBEN.push({x:BX,z:BZ,r:1100,immer:()=>!!G.me.fahrt?.ballon,zeichne(E,dt){const f=G.me.fahrt,da=f&&f==flug,seil=netz(E,'seil',b=>b.box(0,.5,0,.05,1,.05,'#d8d2c0')),fl=netz(E,'flamme',b=>b.cyl(0,.7,0,.2,.02,1.4,'#ffb040',M.LAMPE,8));
  BA.forEach(([x,z,s,c1,c2],i)=>{const c=netz(E,'ballon'+i,huelle(c1,c2)),n=G.t*.5+i*2;let p=[BX+x,H,BZ+z];if(s)p=[p[0]+Math.sin(n*.7)*.5,H+7+Math.sin(n)*1.3,p[2]+Math.cos(n*.6)*.5];if(!i&&da)p=f.pos();E.add(c,M4.trs(m1,p[0],p[1],p[2],s||!i&&da?n*.08:i,Math.sin(n)*.012));
    if(s)for(const[u,v]of[[4,0],[-4,0],[0,4],[0,-4]]){const e=[BX+x+u,H+.5,BZ+z+v],w=[p[0]+Math.sign(u)*.9,p[1]+.2,p[2]+Math.sign(v)*.9],l=hyp(w[0]-e[0],w[2]-e[2]),L=hyp(l,w[1]-e[1]);E.add(seil,M4.trs(m1,e[0],e[1],e[2],Math.atan2(w[0]-e[0],w[2]-e[2]),Math.atan2(l,w[1]-e[1]),0,1,L,1))}
    if((s||!i&&da)&&(G.t+i*1.7)%6<1.6)E.add(fl,M4.trs(m1,p[0],p[1]+2.9,p[2],0,0,0,1,.8+Math.random()*.5))});
  if(da){const m=G.me;drawPed({x:m.x,y:m.y,z:m.z,h:m.h,k:G.meinLook(),v:0})}}});
// ---------- Filmstudios ----------
const FX=-8800,FZ=2130,MARKEN=[[-8,-30],[34,-2],[-52,2]],STAND=[-74,-18];
const kamera=(b,x,z,ry)=>b.at(x,0,z,ry,()=>{for(let i=0;i<3;i++)stab(b,[Math.sin(i*2.1)*.7,0,Math.cos(i*2.1)*.7],[0,1.4,0],.06,'#2a2d31');b.box(0,1.7,0,.4,.45,.9,'#22262c',0,{ch:.04}).cyl(0,1.7,.6,.14,.2,.4,'#15161a',M.METALL,10,'z').cyl(0,2.1,.12,.24,.24,.12,'#33383e',0,12,'x').cyl(0,2.1,-.35,.24,.24,.12,'#33383e',0,12,'x').box(0,1.75,.85,.5,.4,.05,'#33383e')});
const spot=(k,x,z,ry,h=4.4)=>{const{b}=k;b.at(x,0,z,ry,()=>{for(let i=0;i<3;i++)stab(b,[Math.sin(i*2.1)*.9,0,Math.cos(i*2.1)*.9],[0,1.3,0],.07,'#2a2d31');b.cyl(0,h/2,0,.06,.06,h,'#2a2d31',0,6);b.at(0,h,0,0,()=>b.box(0,0,0,1.1,.9,.6,'#2a2d31',0,{ch:.06}).box(0,0,.32,.9,.7,.04,'#fff2d0',M.LAMPE).box(.75,0,.45,.4,.9,.03,'#15161a',0,{ry:-.6}).box(-.75,0,.45,.4,.9,.03,'#15161a',0,{ry:.6}),.3)});k.K(x-.4,z-.4,x+.4,z+.4,0,2)};
const halle=(k,x,z,nr)=>{const{b}=k,w=42,d=30,h=11,c='#d9cdb4';k.q(x,0,z-d/2,w,h,.6,c).q(x-w/2,0,z,.6,h,d,c).q(x+w/2,0,z,.6,h,d,c);for(const s of[1,-1])k.q(x+s*14,0,z+d/2,14,h,.6,c);k.q(x,7,z+d/2,14,4,.6,c);k.K(x-w/2,z-d/2,x+w/2,z+d/2,h,h+1);for(let i=0;i<10;i++){const a=(i+.5)/10*PI;b.box(x-Math.cos(a)*w*.5,h+.2+Math.sin(a)*5,z,Math.hypot(Math.sin(a)*w*.5,Math.cos(a)*5)*PI/10+.3,.35,d+1.4,'#8a5a44',M.METALL,{rz:Math.atan2(Math.cos(a)*5,Math.sin(a)*w*.5)})}
  for(const s of[1,-1])for(let i=0;i<9;i++){const e=(i+.5)/9*PI,X=x-Math.cos(e)*w*.47;b.box(X,h+Math.sin(e)*2.45,z+s*(d/2),w/9*1.02,Math.sin(e)*4.9,.4,c)}
  flach(b,x-w/2,z-d/2,x+w/2,z+d/2,.05,'#4a4a50');k.d(x,8.6,z+d/2+.34,4.4,2.2,.08,'#8a2f2a');const Z=z+d/2+.4;nr==1?b.box(x,9.7,Z,.35,1.7,.1,'#ffe2a0'):b.box(x,10.4,Z,1,.26,.1,'#ffe2a0').box(x+.38,10,Z,.26,.8,.1,'#ffe2a0').box(x,9.65,Z,1,.26,.1,'#ffe2a0').box(x-.38,9.25,Z,.26,.8,.1,'#ffe2a0').box(x,8.9,Z,1,.26,.1,'#ffe2a0');b.box(x+8.4,5.8,Z,.5,.5,.3,'#ff3a24',M.LAMPE);for(const s of[1,-1])b.box(x+s*10.5,3.5,z+d/2+.5,6.6,7,.2,'#6f7a84',M.METALL);for(let i=0;i<4;i++){b.box(x-15+i*10,10,z,.25,.3,d-1,'#2a2d31');for(let j=0;j<3;j++)b.cyl(x-15+i*10,9.4,z-9+j*8,.3,.45,.7,'#22262c',0,8)}k.licht(x,7,z,26,1.5)};
SCHRITTE.push({x:FX-20,z:FZ-60,f(E){platz(E,FX,FZ,(k,b)=>{
  b.poly([[-112,.04,-37],[-112,.04,-23],[-86,.04,-23],[-86,.04,-37]],'#505257',M.ASPHALT);flach(b,-86,-60,46,14,.04,'#5a5c60',M.ASPHALT);
  // Eingangstor mit Klappe und Stern
  for(const s of[1,-1]){k.q(-100,0,-30+s*9.5,3,11,3,'#c9a56a');k.d(-100,11,-30+s*9.5,3.8,.6,3.8,'#8a2f2a');b.ball(-100,12.5,-30+s*9.5,1.1,1.1,1.1,'#ffd24a',M.METALL,12);k.d(-101.6,3,-30+s*9.5,.12,5,1.4,'#8a2f2a');for(let i=0;i<8;i++)b.box(-100+(i-3.5)*.001,1.2,-30+s*(12.5+i*2.6),.12,2.4,.12,'#2a2d31');k.q(-100,0,-30+s*22,.3,.5,20,'#c9a56a');b.box(-100,2.2,-30+s*22,.12,.12,20,'#2a2d31')}
  b.box(-100,9.5,-30,1.6,2.6,17,'#8a2f2a',0,{ch:.1});k.K(-101,-39,-99,-21,8,11);k.tafel('swFilm',-100.95,9.5,-30,13,-PI/2);k.tafel('swFilm',-99.05,9.5,-30,13,PI/2);for(let i=0;i<15;i++)b.ball(-100.9,8.05,-37.8+i*1.1,.16,.16,.16,'#fff0c0',M.LAMPE,6);
  k.q(-93,0,-42,4,2.8,4,'#f2ece0');k.d(-93,2.8,-42,4.8,.3,4.8,'#8a2f2a');b.box(-93,1.7,-39.95,2.6,1.2,.08,'#2a3a48',M.METALL);k.licht(-97,7,-30,20,1.5);
  halle(k,-37,-76,1);halle(k,14,-76,2);
  // Halle 1: grüne Wand mit Drachenkopf · Halle 2: Wohnzimmer-Kulisse
  k.q(-37,.05,-89,26,8.5,.3,'#2fae4a');flach(b,-50,-88.8,-24,-76,.08,'#2fae4a');b.ball(-37,2.4,-84,2.2,1.6,2.6,'#4a7a5a',0,10).box(-37,2,-81,2.4,1.1,2.8,'#4a7a5a',0,{ch:.25,topz:.9}).box(-37,1.2,-81.2,2.2,.4,2.4,'#7a2f2a').ball(-36,3.5,-82.6,.4,.4,.4,'#ffd24a',0,8).ball(-38,3.5,-82.6,.4,.4,.4,'#ffd24a',0,8);for(const s of[1,-1])b.cyl(-37+s*1.4,4.4,-85,.35,.03,2,'#e6dfd0',0,8);for(let i=0;i<6;i++)for(const s of[1,-1])b.box(-37+s*(.3+i*.14),1.6,-79.8-i*.25,.14,.4,.14,'#fff');k.K(-39.2,-86.6,-34.8,-79.5,0,3.8);kamera(b,-33,-71,PI+.3);spot(k,-46,-73,PI-.6);spot(k,-28,-72,PI+.6);
  k.q(14,.05,-88,18,5,.3,'#c98a6a').q(5,.05,-83,.3,5,10,'#b87a5c');flach(b,5,-88,23,-77,.08,'#8a6a48');flach(b,9,-86,19,-79,.1,'#7a2f3a');k.q(14,.1,-86,5,.6,1.6,'#3f5a7a');k.d(14,.6,-86.8,5,1,.4,'#3f5a7a').d(14,2.7,-87.8,3,1.6,.1,'#c9a24a').d(14,2.85,-87.72,2.6,1.3,.1,'#6a9ab0');k.q(14,.1,-82.5,2.4,.45,1.2,HOLZ);k.q(21,.1,-86.5,1.8,3,.7,HOLZ);b.cyl(9,1.6,-86.6,.04,.04,3,'#c9a24a',M.METALL,6).cyl(9,3.2,-86.6,.55,.3,.6,'#ffe8b0',M.LAMPE,12);kamera(b,17,-70,PI+.2);spot(k,6,-71,PI-.5);spot(k,25,-72,PI+.6);
  for(const[x,z]of[[-10,-50],[-4,-52],[42,-52]]){k.q(x,0,z,2.4,2.4,5.6,'#e9eef2');b.box(x,1.6,z,2.44,.4,5.62,'#8a2f2a')}
  // Wohnwagen und Regiestuhl
  for(const z of[-6,4]){k.q(-92,.5,z,3,2.6,7,'#d8dde2',M.METALL);b.box(-90.45,1.9,z+1.6,.06,1.9,.9,'#8a2f2a').box(-90.45,2.1,z-1.4,.06,.9,1.8,'#2a3a48',M.METALL);for(const e of[1,-1])b.cyl(-92+e*1.2,.45,z,.45,.45,.3,'#1b1b1e',0,10,'x')}
  b.box(STAND[0]-2,.65,STAND[1]+2,.8,.06,.7,'#22262c').box(STAND[0]-2,1.25,STAND[1]+2.35,.8,.45,.06,'#22262c');for(const e of[1,-1])b.box(STAND[0]-2+e*.4,.6,STAND[1]+2,.06,1.2,.06,HOLZ);zelt(k,STAND[0]-5,STAND[1]+7,3.5,2.6,'#22262c','#ffd24a');kamera(b,-20,-18,.7);kamera(b,20,-14,-.7);kamera(b,-34,-14,1.2);
  // Marken für den Stunt
  for(const[x,z]of MARKEN)for(const s of[1,-1]){b.cyl(x+s*4.6,.03,z,1.2,1.2,.06,'#e8b52a',0,14).cyl(x+s*4.6,.45,z,.32,.32,.9,'#c8342c',0,10).cyl(x+s*4.6,.5,z,.33,.33,.2,'#fff',0,10)}for(const[x,z]of MARKEN)for(let i=-3;i<4;i++)flach(b,x+i*1.1-.45,z-.5,x+i*1.1+.45,z+.5,.07,i&1?'#fff':'#c8342c')})}},
 {x:FX,z:FZ+45,f(E){const r=rng(808);platz(E,FX,FZ,(k,b)=>{
  // Westernstraße: nur Fassaden, dahinter Streben
  flach(b,-62,34,48,56,.04,'#b89a6a');const N=['#8a5a3a','#a8683a','#6f7f6a','#b8a078','#7a4a3a','#9a7a50'];
  for(const s of[1,-1]){const z=s>0?58:32;for(let i=0;i<9;i++){const x=-55+i*12,h=5.5+(i*7+(s>0?3:0))%4*1.1,c=N[(i*5+(s>0?2:0))%6],v=-s,T=(X,Y,w,H2,f,t=.12,m=0)=>b.box(x+X,Y+H2/2,z+v*(.2+t/2),w,H2,t,f,m);if(i==4)continue;
    k.q(x,0,z,11,h,.35,c);for(let y=.5;y<h;y+=.5)T(0,y,11,.05,'#4a3424',.04);k.d(x,h,z,11.6,.4,.8,'#5a3a26');if(i&1)k.d(x,h+.4,z,6,1.5,.35,c),k.d(x,h+1.9,z,6.6,.3,.7,'#5a3a26');T(0,0,1.7,2.4,i%3?'#5a3420':'#2a1c14');if(i%3==0)for(const e of[1,-1])T(e*.45,.7,.8,1.1,'#a5743f',.2);for(const e of[1,-1]){T(e*3.4,1,1.8,1.7,'#e9dcc0');T(e*3.4,1.12,1.5,1.45,'#2f3f48',.16,M.METALL);T(e*3.1,3.9,1.2,1.1,'#e9dcc0');T(e*3.1,4,.95,.9,'#2f3f48',.16,M.METALL)}T(0,h-1.35,7,.9,'#e9dcc0');T(0,h-1.05,3+i%3,.28,'#5a2a1a',.16);
    k.q(x,0,z+v*1.7,11,.25,2.8,'#8a6a48');k.d(x,3.1,z+v*1.7,11,.14,3,'#6a4a30');for(const e of[-5.2,0,5.2]){b.box(x+e,1.6,z+v*3,.18,3.1,.18,HOLZ);if(e||i%3)k.K(x+e-.1,z+v*3-.1,x+e+.1,z+v*3+.1,0,3.1)}
    for(const e of[-4.4,0,4.4]){stab(b,[x+e,h*.85,z-v*.2],[x+e,.1,z-v*3.6],.16,'#b08a5a');b.box(x+e,h/2,z-v*.25,.16,h,.16,'#b08a5a').box(x+e,.15,z-v*1.9,.16,.16,3.6,'#b08a5a').box(x+e,.35,z-v*3.4,.7,.4,.5,'#c9b083')}k.K(x-5,z-v*3.7,x+5,z-v*3.1,0,1)}}
  // Wasserturm, Kutsche, Fässer, Galgenlicht
  for(const e of[1,-1])for(const f of[1,-1]){stab(b,[54+e*2.2,0,46+f*2.2],[54+e*1.5,8,46+f*1.5],.3,HOLZ);k.K(54+e*2-.3,46+f*2-.3,54+e*2+.3,46+f*2+.3,0,8)}b.cyl(54,10,46,2.6,2.5,4,'#8a6a48',0,16).cyl(54,12.9,46,3,.1,1.8,'#5a3a26',0,16);for(const y of[8.6,10,11.4])b.cyl(54,y,46,2.66,2.66,.14,'#3a3a3a',0,16);
  k.q(-24,.9,48,2,1.5,3.6,'#7a2f2a');b.box(-24,2.6,48,2.2,.16,3.9,'#3a2a1c');for(const e of[1,-1])for(const f of[1.5,-1.5]){b.cyl(-24+e*1.15,.7,48+f,.7,.7,.1,'#c9a56a',0,14,'x').cyl(-24+e*1.18,.7,48+f,.55,.55,.1,'#6a4a30',0,14,'x')}for(const[x,z]of[[-40,37.5],[-39,37.9],[10,52.6],[30,37.6]]){b.cyl(x,.55,z,.42,.42,1.1,HOLZ,0,10).cyl(x,.55,z,.45,.45,.1,'#3a3a3a',0,10);k.K(x-.4,z-.4,x+.4,z+.4,0,1.1)}kamera(b,-7,45,PI/2);spot(k,-6,49,PI/2);spot(k,-6,41,PI/2);k.licht(-25,5,45,24);k.licht(20,5,45,24);
  // Kunstschnee-Set
  kreis(b,74,-26,24,.06,'#eef4f8',0,28);b.box(74,4.5,-51,40,9,.4,'#9fc4dc');k.K(54,-51.3,94,-50.7,0,9);for(let i=0;i<5;i++){const x=59+i*7.6,h=4+(i*3)%4;weg(b,[[x-5,0,-50.75],[x+5,0,-50.75],[x,h+2,-50.75]],[x,1,-60],'#7f98ac');weg(b,[[x-1.7,(h+2)*.66,-50.7],[x+1.7,(h+2)*.66,-50.7],[x,h+2,-50.7]],[x,1,-60],'#fff')}for(let i=0;i<5;i++)stab(b,[57+i*8.5,7,-51.2],[57+i*8.5,.1,-55],.2,'#b08a5a');
  for(let i=0;i<14;i++){const a=r()*TAU,d=14+r()*8;b.ball(74+Math.sin(a)*d,.1,-26+Math.cos(a)*d,2+r()*2,.7+r()*.8,2+r()*1.6,'#f7fbff',0,9)}for(const[x,z,h]of[[62,-40,5],[67,-43,6.5],[84,-42,6],[90,-34,5]]){b.cyl(x,.5,z,.25,.2,1,'#5a4532',0,6);for(let j=0;j<4;j++)b.cyl(x,1.4+j*h*.2,z,1.9-j*.42,.1,h*.32,j&1?'#e8f2f8':'#3f6a4a',0,9);k.K(x-.4,z-.4,x+.4,z+.4,0,4)}
  k.q(76,0,-33,7,2.9,5,'#8a6240');for(let i=0;i<5;i++)k.d(76,.3+i*.55,-33,7.12,.1,5.12,'#5a3a26');for(const s of[1,-1])b.box(76,3.9,-33+s*1.5,8,.35,3.9,'#f7fbff',0,{rx:s*.6});b.box(76,1.1,-30.42,1.2,2.2,.1,'#4a2f20').box(78.2,1.6,-30.42,1.1,1,.1,'#ffd98a',M.LAMPE).box(73.8,1.6,-30.42,1.1,1,.1,'#ffd98a',M.LAMPE);b.ball(68,.8,-22,.9,.85,.9,'#fff',0,10).ball(68,2,-22,.65,.6,.65,'#fff',0,10).ball(68,2.9,-22,.42,.42,.42,'#fff',0,10).cyl(68,2.9,-21.4,.08,.01,.5,'#e8781f',0,6,'z').cyl(68,3.4,-22,.35,.32,.5,'#22262c',0,10).cyl(68,3.2,-22,.55,.55,.06,'#22262c',0,10);k.K(67.3,-22.7,68.7,-21.3,0,3.4);
  k.q(58,0,-14,1.4,1.2,1.8,'#e8b52a');b.at(58,2,-14,2.3,()=>b.cyl(0,0,0,.8,.65,1.5,'#d8dde2',M.METALL,14,'z').cyl(0,0,.78,.6,.6,.05,'#22262c',0,14,'z'),-.3);spot(k,60,-20,2.2,5);spot(k,88,-12,-2.4,5);kamera(b,75,-10,PI);k.licht(76,4,-26,20);
  // Kulissen-Rakete auf ihrem Gestell
  const X=74,Z=18;k.q(X,0,Z,14,.6,14,'#8d9094');b.cyl(X,10.5,Z,2.6,2.6,15,'#f2f4f6',M.LACK,20).cyl(X,20.5,Z,2.6,1.6,5,'#f2f4f6',M.LACK,20).cyl(X,25,Z,1.6,.05,4,'#c8342c',M.LACK,20).cyl(X,2.4,Z,2,1.2,1.4,'#4a4e54',M.METALL,16);for(const y of[5,12,17.6])b.cyl(X,y,Z,2.64,2.64,.9,y==12?'#22262c':'#c8342c',M.LACK,20);for(let i=0;i<4;i++){const a=i*PI/2+PI/4;b.box(X+Math.sin(a)*3.6,4.6,Z+Math.cos(a)*3.6,.35,5.4,3,'#c8342c',M.LACK,{ry:a,topz:.35,shz:-1}).cyl(X+Math.sin(i*PI/2)*2.55,15,Z+Math.cos(i*PI/2)*2.55,.6,.6,.2,'#2a3a48',M.METALL,12,i&1?'x':'z')}k.K(X-2.4,Z-2.4,X+2.4,Z+2.4,0,23);
  for(const e of[1,-1])for(const f of[5,8])k.q(X+f,.6,Z+e*1.5,.3,22,.3,'#d8642c');for(let i=0;i<8;i++){k.d(X+6.5,2.8+i*2.7,Z,3.4,.14,3.3,'#b8541f');for(const e of[1,-1])stab(b,[X+5,.7+i*2.7,Z+e*1.5],[X+8,3+i*2.7,Z+e*1.5],.14,'#d8642c')}k.d(X+3.8,18,Z,3,.2,1.6,'#b8541f');k.licht(X-4,3,Z+5,18);spot(k,X-7,Z+8,2.4);spot(k,X-7,Z-8,.7)})}});
// Stunt: dreimal hintereinander durch die Sprengmarken
let stuntAb=0;const stern=p=>({x:FX+p[0],z:FZ+p[1]}),feuer=(x,z)=>{boomFX(x,H+.4,z,6);for(let i=0;i<10;i++)rauch(x+rnd(-1,1),H+1+i*.3,z+rnd(-1,1),1.1,.25,2.4,.5)};
function stunt(){const m=G.me,kind=['muscle','sport','limo'].find(k=>CARS[k])||Object.keys(CARS)[0];G.jobWeg(true);
  const j={k:'frei',n:'Stuntfahrt',t:0,i:0,zeit:120,c:neuesAuto({kind,x:FX-80,z:FZ-30,h:PI/2})};j.c.auftrag=1;const setz=()=>{const p=stern(MARKEN[j.i%3]);G.ziel={x:p.x,z:p.z,r:5}};
  j.text=()=>m.car!=j.c?'Steig in den Stuntwagen':`Durchgang ${Math.min(3,1+(j.i/3|0))} von 3, Marke ${1+j.i%3}, ${Math.ceil(j.zeit)} s`;const aus=t=>{G.jobWeg(true);G.ton?.ende?.('fest');sag('Schnitt!',t,3.5)};
  j.ende=()=>{j.c.auftrag=0};
  j.schritt=dt=>{const c=j.c;if(!G.cars.has(c.id)||c.wreck||c.hp<=0)return aus('Der Stuntwagen ist Schrott.');if(zuF(FX,FZ)>190)return aus('Du hast das Gelände verlassen.');if((j.zeit-=dt)<=0)return aus('Der Drehtag ist vorbei.');if(m.car!=c){G.ziel={x:c.x,z:c.z,r:3};return}
    setz();const p=stern(MARKEN[j.i%3]);if(hyp(c.x-p.x,c.z-p.z)<4.4){if(Math.abs(vF(c))<7){if(G.t-(j.w||-9)>3){j.w=G.t;sag('Zu langsam','Mit mindestens 25 km/h durch die Marke.',1.8)}return}
      for(const s of[1,-1])feuer(p.x+s*5.5,p.z);G.wackel=Math.max(G.wackel||0,.35);j.i++;if(j.i>=9){stuntAb=G.t+300;G.jobWeg(true);m.stat.jobs++;G.geld(150);G.ton?.jubel?.();sag('Im Kasten!','Drei Durchgänge gedreht.  +150 $',4.5);return}if(j.i%3==0)sag('Klappe',`Durchgang ${1+j.i/3} von 3`,1.8);setz()}};
  G.job=j;G.hud.job(j.n,j.text());G.ton?.start?.();sag(j.n,'Fahr dreimal nacheinander durch die drei Sprengmarken. Mindestens 25 km/h.',5)}
LEBEN.push({x:FX,z:FZ,r:220,zeichne(E,dt){if(Math.random()<dt*9){const t=2.3;G.fx.push({x:FX+58+Math.sin(t)*1.2,y:H+2.4,z:FZ-14+Math.cos(t)*1.2,vx:Math.sin(t)*rnd(4,7),vy:rnd(1.5,3),vz:Math.cos(t)*rnd(4,7),g:1.4,l:2.2,s:.16,gr:.25,c:[1,1,1],a:.7,k:0,r:0})}
  if(G.job?.n=='Stuntfahrt'&&G.job.c)for(const p of MARKEN)for(const s of[1,-1])if(Math.random()<dt*7)G.fx.push({x:FX+p[0]+s*4.6,y:H+1,z:FZ+p[1],vx:0,vy:1.6,vz:0,g:0,l:.45,s:.35,gr:-.4,c:[2.8,1,.25],a:.8,k:0,r:rnd(6)})}});
// ---------- Sonnenkraftwerk ----------
const SX=-8230,SZ=-2260,WEGR=[-.474,.88],GEB=[-24,96];
const spiegel=v=>({x:SX+(v&1?45:-45),z:SZ+(v&2?45:-45),f(E){platz(E,SX,SZ,(k,b)=>{for(let q=0;q<9;q++){const R=34+q*10.4,n=Math.floor(R*TAU/7.4);for(let i=0;i<n;i++){const a=(i+(q&1)*.5)/n*TAU,x=Math.sin(a)*R,z=Math.cos(a)*R;if((x>=0?1:0)+(z>=0?2:0)!=v)continue;const l=x*WEGR[0]+z*WEGR[1];if(l>0&&Math.abs(x*WEGR[1]-z*WEGR[0])<8||Math.abs(x-GEB[0])<20&&Math.abs(z-GEB[1])<13)continue;
  const n1=Math.atan2(75,R),ry=Math.atan2(-x,-z);b.box(x,1.2,z,.28,2.4,.28,'#8d9398');b.at(x,2.9,z,ry,()=>b.box(0,0,0,5,3.4,.1,'#b8d8ec',M.METALL).box(0,0,-.1,5.1,.16,.12,'#5a6068').box(0,0,.07,.05,3.4,.02,'#6a7a88').box(0,0,.07,5,.05,.02,'#6a7a88'),-(.25+n1*.55));k.K(x-1.2,z-1.2,x+1.2,z+1.2,0,3.6)}}})}});
SCHRITTE.push(spiegel(0),spiegel(1),spiegel(2),spiegel(3),{x:SX,z:SZ+20,f(E){platz(E,SX,SZ,(k,b)=>{
  kreis(b,0,0,30,.03,'#a89a80',0,32);{const p=[-WEGR[1],WEGR[0]],P=(l,s)=>[WEGR[0]*l+p[0]*s,.05,WEGR[1]*l+p[1]*s];b.poly([P(20,4),P(20,-4),P(140,-4),P(140,4)].reverse(),'#505257',M.ASPHALT).poly([P(20,4),P(20,-4),P(140,-4),P(140,4)],'#505257',M.ASPHALT)}
  // Turm mit Empfänger, Aussichtsring und Warnlichtern
  b.cyl(0,37,0,5.2,3.6,74,'#d2cdc2',0,28);for(let i=1;i<7;i++)b.cyl(0,i*10.6,0,5.24-i*.23,5.22-i*.23,.3,'#a8a398',0,28);k.K(-3.6,-3.6,3.6,3.6,0,90);b.cyl(0,75,0,4.6,4.6,2,'#5a6068',M.METALL,24).cyl(0,81,0,3.9,3.9,10,'#fffbe8',M.LEUCHT,28).cyl(0,87,0,4.6,4.6,2,'#5a6068',M.METALL,24).cyl(0,88.8,0,3,2.6,1.6,'#8d9398',M.METALL,20);for(let i=0;i<8;i++){const a=i/8*TAU;b.box(Math.sin(a)*4.2,81,Math.cos(a)*4.2,.2,10,.2,'#4a5058')}b.cyl(0,91,0,.08,.05,3,'#c8242c',0,6).box(0,92.6,0,.4,.4,.4,'#ff3020',M.LEUCHT);
  b.box(0,59.8,0,15,.4,15,'#6f7a84',M.METALL);k.K(-7.5,-7.5,7.5,7.5,59.4,60);for(const s of[1,-1]){for(const y of[60.6,61.1]){b.box(0,y,s*7.4,15,.07,.07,'#e8b52a').box(s*7.4,y,0,.07,.07,15,'#e8b52a')}for(let i=-3;i<4;i++)b.box(i*2.45,60.5,s*7.4,.08,1.2,.08,'#e8b52a').box(s*7.4,60.5,i*2.45,.08,1.2,.08,'#e8b52a');for(const e of[1,-1])stab(b,[s*3,54,e*3],[s*7,59.6,e*7],.35,'#5a6068');k.K(-7.5,s*7.4-.1,7.5,s*7.4+.1,60,61.2);k.K(s*7.4-.1,-7.5,s*7.4+.1,7.5,60,61.2)}
  // Fuß: Maschinenhaus, Aufzug, Salztanks, Leitungen
  k.q(0,0,-8,14,6,9,'#c9cdd0');k.d(0,6,-8,14.6,.4,9.6,'#5a6068');b.box(0,1.4,5.3,2.6,2.8,.6,'#3a4048').box(.62,1.3,5.62,1.1,2.5,.06,'#c9ced2',M.METALL).box(-.62,1.3,5.62,1.1,2.5,.06,'#c9ced2',M.METALL).box(0,3.1,5.62,1.4,.3,.06,'#7affa0',M.LAMPE);
  for(const s of[1,-1]){b.cyl(s*18,4.5,-6,7,7,9,s>0?'#d8dde2':'#c9b8a0',M.METALL,28).cyl(s*18,9.7,-6,7,1,1.6,'#a8b0b6',M.METALL,28);for(let i=0;i<4;i++)b.cyl(s*18,1.4+i*2.3,-6,7.06,7.06,.14,'#7f888e',0,28);k.K(s*18-6,-12,s*18+6,0,0,9.5);b.cyl(s*9,3,-4,.45,.45,6,'#e8b52a',M.METALL,10,'x');k.K(s*9-3,-4.5,s*9+3,-3.5,2.4,3.5);for(const z of[-9,-3])b.box(s*10.9,3,z,.12,6,.6,'#5a6068')}
  // Betriebsgebäude mit Leitwarte und Kühlern, vorn offen
  const[X,Z]=GEB,w=26,d=12;k.q(X,0,Z+d/2,w,4.6,.4,'#e4dfd4').q(X-w/2,0,Z,.4,4.6,d,'#e4dfd4').q(X+w/2,0,Z,.4,4.6,d,'#e4dfd4');for(const s of[1,-1])k.q(X+s*8,0,Z-d/2,10,4.6,.4,'#e4dfd4'),k.d(X+s*8,1.2,Z-d/2-.24,8,2,.08,'#2a4a5e',M.METALL);k.d(X,3.2,Z-d/2,6,1.4,.4,'#e4dfd4');k.q(X,4.6,Z,w+1.4,.5,d+1.4,'#1a3a6a');flach(b,X-w/2,Z-d/2,X+w/2,Z+d/2,.06,'#b8b4a8');k.tafel('swSolar',X,5.9,Z-d/2-.5,9,PI);k.tafel('swSolar',X,5.9,Z+d/2+.5,9);
  for(let i=0;i<3;i++){k.q(X-7+i*7,0,Z+2.4,5,.95,1.1,'#3a4048');for(let j=0;j<3;j++)b.box(X-8.6+i*7+j*1.6,1.5,Z+2.7,1.4,.8,.08,'#15222e').box(X-8.6+i*7+j*1.6,1.5,Z+2.64,1.2,.6,.03,['#4ad0ff','#7affa0','#ffd24a'][j],M.LAMPE)}b.box(X,2.9,Z+5.7,14,2,.1,'#15222e').box(X,2.9,Z+5.62,13.4,1.6,.04,'#2a6a9a',M.LAMPE).cyl(X,2.9,Z+5.58,.6,.6,.03,'#ffe08a',M.LAMPE,16,'z');k.licht(X,3.8,Z,16,1.3);
  for(let i=0;i<3;i++)k.q(X-8+i*8,5.1,Z+1,3.4,1.4,3,'#b9c0c6'),b.cyl(X-8+i*8,6.6,Z+1,1.2,1.2,.2,'#33383e',0,14);
  k.licht(0,4,10,22,1.4)})}});
const ST={x:SX,z:SZ+7},SO=60+H;
LEBEN.push({x:SX,z:SZ,r:900,schritt(dt){if(Math.random()<dt*7){const a=rnd(TAU);G.fx.push({x:SX+Math.sin(a)*2,y:H+81+rnd(-3,3),z:SZ+Math.cos(a)*2,vx:0,vy:0,vz:0,g:0,l:.9,s:8,gr:3,c:[3,2.7,2],a:.16,k:0,r:rnd(6)})}}});
// ---------- Angebote und Orte ----------
ANGEBOTE.unshift(()=>{const m=G.me;if(m.x>-7900||!frei())return null;
  if(!m.stat.truheW&&zuF(TRUHE.x,TRUHE.z)<2.6&&m.y<3)return{t:'Truhe öffnen',f:()=>{m.stat.truheW=1;G.geld(500);G.ton?.jubel?.();sag('Schatz der Versunkenen Stadt','Alte Goldmünzen.  +500 $',4.5)}};
  if(m.y<3&&(zuF(B0[0],B0[1])<5.5||zuF(BX-8,BZ-16.5)<3)&&!G.job&&!G.sterne)return{t:'Ballonfahrt über Dorado (25 $)',f:ballonfahrt};
  if(zuF(FX+STAND[0],FZ+STAND[1])<5&&!G.job&&!G.sterne)return G.t<stuntAb?{t:`Nächster Dreh in ${Math.ceil((stuntAb-G.t)/60)} min`,f:()=>sag('Drehpause','Die Pyrotechnik wird neu geladen.')}:{t:'Stuntfahrt drehen (150 $)',f:stunt};
  if(zuF(ST.x,ST.z)<3.4){if(m.y<3)return{t:'Aufzug zur Aussicht',f:()=>{Object.assign(m,{x:SX,z:SZ+5.6,y:SO+.02,vy:0});G.ton?.tuer?.(m.x,m.z)}};if(Math.abs(m.y-SO)<2)return{t:'Aufzug nach unten',f:()=>{Object.assign(m,{x:SX,z:SZ+8,y:H,vy:0});G.ton?.tuer?.(m.x,m.z)}}}return null});
EXTRA.push(()=>Object.assign(W.orte,{ruinen:{x:RX+30,z:RZ-6},ballon:{x:BX-8,z:BZ-18},film:{x:FX+STAND[0],z:FZ+STAND[1]},solarturm:{x:SX,z:SZ+9}}));
