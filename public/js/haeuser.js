// Weitere Gebäudetypen: hängt sich vor die Fassungen in BAU (world.js). Zufall nur über k.r(), damit alle dieselbe Stadt sehen.
import {BAU,G0,GL,WAND,pick} from './world.js';
import {MAT as M} from './engine.js';
import {decal} from './models.js';
const PUTZ=['#efe6d2','#d9a07a','#a9bfc4','#e3cf9a','#c4cdb0','#e9e4dc','#c98a80'],DACH=['#8a3f30','#5a4238','#4a5560','#a3563a'],TUER=['#6a2a22','#2a4a3a','#3a3f55','#7a5a34'],HELL='#efeae0',STUCK='#e6dfd0';
// Walmdach: Traufe bei y, First läuft entlang X
function walm(b,x,z,w,d,y,h,c,ue=.55){const X=w/2+ue,Z=d/2+ue,f=Math.max(.3,X-Z);
  for(const s of[1,-1]){b.poly([[x-X,y,z+s*Z],[x+X,y,z+s*Z],[x+f,y+h,z],[x-f,y+h,z]],c,M.ZIEGEL);b.poly([[x+s*X,y,z-Z],[x+s*X,y,z+Z],[x+s*f,y+h,z]],c,M.ZIEGEL)}
  b.box(x,y-.1,z,2*X-.04,.16,2*Z-.04,HELL);b.box(x,y+h,z,2*f+.2,.14,.28,c)}
function kamin(b,x,y,z){b.box(x,y,z,.7,2.6,.7,'#8a5a48').box(x,y+1.37,z,.86,.14,.86,'#5a4a42')}
function tuer(k,x,Z,da,vordach=1){const{b,r}=k;b.box(x,1.4,Z+.05,1.4,2.5,.08,HELL).box(x,1.36,Z+.1,1.1,2.2,.08,pick(r,TUER)).box(x+.38,1.3,Z+.17,.06,.2,.06,'#ddd',M.METALL);b.box(x,.25,Z+.7,2,.22,1.3,'#a7a198');
  if(vordach){b.box(x,2.8,Z+.7,2.2,.12,1.5,da);for(const s of[1,-1])b.box(x+s*.9,1.55,Z+1.3,.1,2.4,.1,HELL)}
  b.poly([[x-.6,G0+.02,Z+1.36],[x+.6,G0+.02,Z+1.36],[x+.6,G0+.02,9.2],[x-.6,G0+.02,9.2]],'#b7afa0')}
function garten(k,tx,w){k.zaun(tx+1,8.4,w/2+1.4,8.4);k.zaun(-w/2-1.4,8.4,tx-1,8.4);k.prop('briefkasten',tx+1.3,8.9,0);k.prop('tonne',w/2+.9,4.4,0);k.baum(w/2+.8,6.4,k.r()*3|0)}

const HAUS=[
  // Walmdach-Haus mit Gaube
  k=>{const{b,r}=k,c=pick(r,WAND),da=pick(r,DACH),w=10.5,d=7.6,h=6,Z=d/2;b.box(0,G0+.15,0,w+.3,.3,d+.3,'#8b857a');k.fas(0,0,w,d,G0,h,c,{keinRand:1,offen:1,uw:2.8});b.box(0,3.15,0,w+.14,.18,d+.14,HELL);walm(b,0,0,w,d,h+.2,2.7,da);
    b.box(-1.8,h+1.05,Z-.9,1.9,1.5,1.8,c).box(-1.8,h+1.1,Z+.03,1.3,1,.05,GL,M.METALL).box(-1.8,h+1.88,Z-.9,2.3,.14,2.2,da);kamin(b,2.2,h+2.5,-1);tuer(k,2.4,Z,da);garten(k,2.4,w)},
  // Fachwerk
  k=>{const{b,r}=k,c=pick(r,['#f0e8d6','#efe0c0','#e8e2d6']),da=pick(r,['#8a3f30','#a3563a','#6a4034']),H=pick(r,['#4a3222','#5a3a26','#3c2c24']),w=10,d=7.4,h=6,Z=d/2,g=3.6;b.box(0,G0+.2,0,w+.3,.4,d+.3,'#7d776c');k.fas(0,0,w,d,G0,h,c,{keinRand:1,offen:1,uw:2.5,vh:2.95});k.sattel(0,0,w,d,h,g,da,.6,c);
    for(const s of[1,-1]){for(const y of[.62,3.1,5.6])b.box(0,y,s*(Z+.05),w+.16,.22,.12,H);for(let i=0;i<=4;i++)b.box(-w/2+i*w/4,3.05,s*(Z+.06),.2,5.1,.14,H);
      for(const y of[.62,3.1,5.95])b.box(s*(w/2+.05),y,0,.12,.22,d-.4,H);for(let i=1;i<3;i++)b.box(s*(w/2+.06),3.2,-Z+i*d/3,.14,5.4,.18,H);
      b.box(s*(w/2+.06),h+g*.42,0,.12,g*.84,.2,H).box(s*(w/2+.05),h+g*.45,0,.1,.18,d*.52,H);
      for(const q of[1,-1])b.box(q*(w/2-1.25),4.5,s*(Z+.04),.15,3.1,.08,H,0,{rz:q*.72})}
    kamin(b,-2.8,h+3,-1);tuer(k,1.25,Z+.1,da,0);b.box(1.25,2.85,Z+.55,1.9,.12,1,da);for(const X of[-3.75,-1.25,3.75])b.box(X,3.42,Z+.3,1.5,.26,.3,'#6a4a30').box(X,3.66,Z+.3,1.4,.26,.32,pick(r,['#c8403a','#e07a9a','#e8b838']),M.GRAS);garten(k,1.25,w)},
  // Bungalow mit Flachdach und Garage
  k=>{const{b,r}=k,c=pick(r,['#f0ede6','#e4d8c4','#cfd6d6']),a=pick(r,['#9a6a42','#6a5040','#4e565e']),d=7.4,Z=d/2;k.fas(-1,0,9,d,G0,3.5,c,{keinRand:1,offen:1,uw:3});k.fas(5.4,-.6,3.8,6.2,G0,2.9,c,{glatt:1,keinRand:1,offen:1});b.box(-1,3.68,.25,10.2,.32,8.7,'#4a4e54',0,{ch:.05}).box(-1,3.88,.25,9.6,.1,8.1,'#8d8a84');b.box(5.45,3.02,-.4,4.1,.24,7,'#4a4e54');
    b.box(-3.6,1.85,Z+.06,3.2,2.9,.1,a).box(-3.6,1.85,Z+.13,2.8,2.4,.05,GL,M.METALL).box(-3.6,1.85,Z+.17,.08,2.4,.05,HELL);b.box(5.4,1.35,2.56,3,2.2,.08,'#e9e6df');for(let i=0;i<4;i++)b.box(5.4,.5+i*.55,2.62,3,.04,.04,'#b5b0a6');b.poly([[3.9,G0+.02,2.6],[6.9,G0+.02,2.6],[6.9,G0+.02,9.2],[3.9,G0+.02,9.2]],'#a7a59f',M.ASPHALT);
    b.box(-3,4.75,-1.6,.9,1.7,.7,'#8a5a48').box(-3,5.65,-1.6,1.06,.12,.86,'#5a4a42');for(let i=0;i<3;i++)b.box(-.6+i*1.5,4.2,-1.2,1.3,.06,2,'#1c2a48',M.METALL,{rx:.3});tuer(k,1.2,Z,a,0);k.zaun(-5.8,8.4,.2,8.4,'#5b5f64',.8);k.hecke(-5.9,2,.7,11);k.prop('briefkasten',2.4,8.9,0);k.baum(-3.8,6.4,r()*3|0)},
  // Doppelhaus: zwei Farben, zwei Türen
  k=>{const{b,r}=k,c1=pick(r,WAND),c2=pick(r,['#b86f52','#e9e4dc','#8fa3a8','#d9b46a']),da=pick(r,DACH),d=7.6,h=6,Z=d/2;b.box(0,G0+.15,0,13.3,.3,d+.3,'#8b857a');for(const s of[1,-1]){const c=s>0?c1:c2;k.fas(s*3.25,0,6.5,d,G0,h,c,{keinRand:1,offen:1,uw:2.2});
      b.box(s*4.6,3.2,Z+.55,2.6,5.8,1.1,c).box(s*4.6,1.7,Z+1.12,2,1.6,.05,GL,M.METALL).box(s*4.6,4.7,Z+1.12,2,1.5,.05,GL,M.METALL).box(s*4.6,3.2,Z+1.14,2.7,.2,.12,HELL);b.box(s*4.6,6.02,Z+.75,3,.2,1.7,da);
      tuer(k,s*1.5,Z,da,0);b.box(s*1.5,2.85,Z+.5,1.9,.12,1,da);kamin(b,s*4,h+2.5,-1);k.zaun(s*2.4,8.4,s*6.8,8.4);k.kol(s*4.6-1.3,Z,s*4.6+1.3,Z+1.1,0,6)}
    k.sattel(0,0,13,d,h,2.9,da,.5,c1);b.box(0,2.95,Z+.05,.2,5.4,.12,HELL);k.hecke(0,6.6,.5,3.4,.9);k.prop('briefkasten',2.8,8.9,0)}
];
const haus0=BAU.haus;BAU.haus=(k,x,z,rot)=>{const v=k.r()*6|0;if(v<2)return haus0(k,x,z,rot);k.at(x,z,rot,()=>HAUS[v-2](k))};

function sockel(k,x,z,w,d,c,st){const{b}=k;k.fas(x,z,w+1.2,d+1.2,G0,4.4,c,{glatt:1,keinRand:1});for(const s of[0,1,2,3])k.at(x,z,s,()=>{const L=s&1?d:w,Z=(s&1?w:d)/2+.62;b.box(0,2.2,Z,L-1,3.1,.06,GL,M.SCHAU);for(let i=0;i<=5;i++)b.box(-(L/2-.5)+i*(L-1)/5,2.2,Z+.04,.22,3.4,.16,st);b.box(0,3.95,Z+.5,4,.16,1.2,st)})}
const TURMX=[
  // Glasturm mit schräger Krone
  (k,x,z,w,d,h)=>{const{b,r}=k,c=pick(r,['#5a7f94','#4e6a86','#5f8a8c']),X=w/2,Z=d/2,e=w*.38;sockel(k,x,z,w,d,'#2c3036','#c3c7ca');k.fas(x,z,w,d,4.4,h,c,{uw:1.7,keinRand:1});const y=h+.03;
    for(const s of[1,-1])b.poly([[x-X,y,z+s*Z],[x+X,y,z+s*Z],[x-X,y+e,z+s*Z]],c,M.METALL);b.poly([[x-X,y,z-Z],[x-X,y,z+Z],[x-X,y+e,z+Z],[x-X,y+e,z-Z]],c,M.METALL);b.poly([[x+X,y,z-Z],[x+X,y,z+Z],[x-X,y+e,z+Z],[x-X,y+e,z-Z]],'#8fb4c4',M.METALL);
    for(const s of[1,-1]){for(const q of[1,-1])b.box(x+s*X,(4.4+h)/2,z+q*Z,.4,h-4.4,.4,'#dfe4e8',M.METALL);for(let i=1;i<5;i++)b.box(x-X+i*w/5,(4.4+h)/2,z+s*(Z+.08),.14,h-4.4,.2,'#c8d0d6',M.METALL)}
    for(let y2=4.4+9.9;y2<h-3;y2+=9.9)b.box(x,y2,z,w+.24,.3,d+.24,'#dfe4e8')},
  // Eckpfeiler und Dachgarten
  (k,x,z,w,d,h)=>{const{b,r}=k,c=pick(r,['#a8937c','#8a9484','#b0a498']),p='#e2dccf';sockel(k,x,z,w,d,'#4a443c',p);k.fas(x,z,w,d,4.4,h,c,{uw:2.6,dach:'#6f8f52',rh:1});for(const s of[1,-1])for(const q of[1,-1])b.box(x+s*(w/2-.3),(4.4+h+2)/2,z+q*(d/2-.3),2,h-2.4,2,p,0,{ch:.12});
    for(let y=4.4+6.6;y<h-3;y+=13.2)b.box(x,y,z,w+.3,.4,d+.3,p);const n=w*d>450?8:5;for(let i=0;i<n;i++){const a=i/n*6.283,X=x+Math.cos(a)*w*.32,Z=z+Math.sin(a)*d*.32;b.box(X,h+.35,Z,1.8,.6,1.8,'#8a6a4a').ball(X,h+2,Z,1.3,1.5,1.3,pick(r,['#4a8a3e','#5f9a44','#3f7a3a']),M.GRAS,7,{jit:.2,rnd:r})}
    b.box(x,h+1.5,z,w*.3,3,d*.3,'#d8d2c4').box(x,h+3.1,z,w*.42,.2,d*.42,'#9a6a42')},
  // Art déco: Staffelung und Spitze
  (k,x,z,w,d,h)=>{const{b,r}=k,c=pick(r,['#c9b48e','#b9a58c','#c4b8a4']),g='#e9dcc0',S=[[1,4.4,h*.55],[.78,h*.55,h*.8],[.54,h*.8,h*.95],[.34,h*.95,h*1.06]];sockel(k,x,z,w,d,'#3c342c','#c8a24a');
    for(const[s,y0,y1]of S){const A=w*s,B=d*s;k.fas(x,z,A,B,y0,y1,c,{uw:2.1,rh:.8,rand:g});const n=Math.max(2,Math.round(A/4.2));for(const q of[1,-1])for(let i=0;i<=n;i++){const t=-.5+i/n;b.box(x+t*A,(y0+y1)/2+.7,z+q*(B/2+.12),.45,y1-y0+1.4,.36,g);b.box(x+q*(A/2+.12),(y0+y1)/2+.7,z+t*B,.36,y1-y0+1.4,.45,g)}}
    const y=h*1.06,R=w*.15;b.cyl(x,y+2.5,z,R,R*.55,5,'#7fa394',M.METALL,8).cyl(x,y+7.5,z,R*.55,.12,5,'#7fa394',M.METALL,8).cyl(x,y+13,z,.12,.03,6,'#c8a24a',M.METALL,6).box(x,y+16.1,z,.3,.3,.3,'#ff3020',M.LEUCHT)}
];
const turm0=BAU.turm;BAU.turm=(k,x,z,w,d,h)=>{const v=k.r()*6|0;if(v<3)return turm0(k,x,z,w,d,h);TURMX[v-3](k,x,z,w,d,h)};

const alt0=BAU.altbau;BAU.altbau=(k,x,w,d,h,name)=>{const{b,r}=k,v=r()*4|0;if(v<2)return alt0(k,x,w,d,h,name);const Z=d/2,c=pick(r,WAND),da=pick(r,['#8a3f30','#4a5058','#6a4034']);
  k.fas(x,0,w,d,G0,4,'#8d8272',{glatt:1,keinRand:1,offen:1});k.fas(x,0,w,d,4,h,c,{uw:2.6,keinRand:1});k.laden(x,Z,w,name,{mk:pick(r,[['#c8342c','#f2ece0'],['#1f6a5a','#f2ece0'],['#d8942a','#f7efdc'],['#2a4a7a','#f2ece0']])});b.box(x,4.05,0,w+.1,.28,d+.5,STUCK);
  if(v==2){ // Erker mit Spitzdach
    b.box(x,h+.1,0,w+.1,.36,d+.7,STUCK);k.dachkram(x,-1,w,d-3,h+.28);const n=w>13?2:1,e=3.2;for(let i=0;i<n;i++){const X=x+(n>1?(i?1:-1)*w*.27:0);b.box(X,(5.1+h)/2,Z+.6,e,h-5.1,1.2,c).box(X,4.9,Z+.55,e+.3,.4,1.4,STUCK,0,{ch:.08});for(let y=5.35;y<h-1.6;y+=3.3){b.box(X,y+1.2,Z+1.22,2.3,1.8,.06,GL,M.METALL).box(X,y+1.2,Z+1.27,.1,1.8,.06,HELL).box(X,y+2.4,Z+1.24,e+.16,.22,.16,STUCK)}
      const q=h+.3;b.box(X,q,Z+.55,e+.4,.24,1.6,STUCK);const a=e/2+.1;b.poly([[X-a,q+.14,Z+1.3],[X+a,q+.14,Z+1.3],[X,q+3,Z+.4]],da,M.ZIEGEL);for(const s of[1,-1])b.poly([[X+s*a,q+.14,Z+1.3],[X+s*a,q+.14,Z-.5],[X,q+3,Z+.4]],da,M.ZIEGEL);b.poly([[X-a,q+.14,Z-.5],[X+a,q+.14,Z-.5],[X,q+3,Z+.4]],da,M.ZIEGEL)}}
  else{ // Treppengiebel mit Stuckbändern
    const nv=Math.max(1,Math.round((h-4)/3.3));for(let j=1,y;j<nv;j++)y=4+j*(h-4)/nv,b.box(x,y,Z+.08,w-.1,.22,.2,STUCK);for(const s of[1,-1])b.box(x+s*(w/2-.4),(4.2+h)/2,Z+.1,.6,h-4.2,.26,STUCK);b.box(x,h+.1,Z,w+.1,.36,.8,STUCK);const g=w*.36;for(const s of[1,-1])b.poly([[x+s*(w/2-.1),h+.1,-Z],[x+s*(w/2-.1),h+.1,Z-.3],[x,h+g,Z-.3],[x,h+g,-Z]],da,M.ZIEGEL);b.poly([[x-w/2+.1,h+.1,-Z],[x+w/2-.1,h+.1,-Z],[x,h+g,-Z]],c);
    for(let i=0;i<5;i++){const W2=w*(1-i*.2),H=(g+.8)/5;b.box(x,h+.28+H*(i+.5),Z-.1,W2,H,.5,c).box(x,h+.28+H*(i+1),Z-.1,W2+.12,.14,.66,STUCK)}b.cyl(x,h+g*.42,Z+.2,.95,.95,.14,STUCK,0,16,'z').cyl(x,h+g*.42,Z+.29,.72,.72,.06,GL,M.METALL,16,'z')}};

const halle0=BAU.halle;BAU.halle=(k,x,z,w,d,h,c,name)=>{if(k.r()<.55)return halle0(k,x,z,w,d,h,c,name);const{b}=k,H=Math.min(4.5,d*.2),n=12,X=w/2+.3,D=d/2+.25;k.fas(x,z,w,d,G0,h,c,{glatt:1,keinRand:1,offen:1});
  const P=i=>{const a=Math.PI*i/n;return[h+Math.sin(a)*H,z+Math.cos(a)*D]};for(let i=0;i<n;i++){const[y,q]=P(i),[y2,q2]=P(i+1);b.poly([[x-X,y,q],[x+X,y,q],[x+X,y2,q2],[x-X,y2,q2]],i==4||i==7?'#9fc4d4':'#8d959b',M.METALL)}
  for(const s of[1,-1])b.poly(Array.from({length:n+1},(_,i)=>[x+s*w/2,...P(i)]),c);const g=Math.max(2,Math.round(w/5));for(let j=0;j<=g;j++)for(let i=0;i<n;i++){const[y,q]=P(i),[y2,q2]=P(i+1),t=x-X+j*2*X/g;b.poly([[t-.12,y+.08,q],[t+.12,y+.08,q],[t+.12,y2+.08,q2],[t-.12,y2+.08,q2]],'#5d656c')}
  b.box(x,h,z+D,2*X,.24,.2,'#5d656c').box(x,h,z-D,2*X,.24,.2,'#5d656c');const m=Math.max(1,Math.floor(w/8));for(let i=0;i<m;i++){const T=x-w/2+w*(i+.5)/m;b.box(T,2.3,z+d/2+.1,4.2,4.2,.1,'#5d646b');for(let j=0;j<9;j++)b.box(T,.5+j*.46,z+d/2+.16,4.1,.05,.03,'#474d53');b.box(T,4.5,z+d/2+.12,4.6,.2,.16,'#e8b52a')}
  if(name)decal(b,name,x,h-.9,z+d/2+.18,Math.min(8,w*.6),{licht:1})};
