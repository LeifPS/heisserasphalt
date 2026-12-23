// Villenviertel Goldküste (Seebach): vier große Anwesen. In ein bis zwei Einfahrten steht jeden Spieltag ein anderer Wagen der Spitzenklasse.
import {MAT as M} from './engine.js';
import {decal,SCHILDER,CARS} from './models.js';
import {W,BLOCK,G0,GL} from './world.js';
import {G} from './state.js';
SCHILDER.push(['villen','GOLDKÜSTE','#1d2a30','#e8c860',240,44]);
const TOP=['natter','hyper','sturm','phantom'],REICH=['regent','keil','sport','volta','bueffel','falke','stretchlimo'];
const wurf=(a,b)=>{let h=Math.imul(a+17,2654435761)^Math.imul(b+5,1597334677);h^=h>>>15;h=Math.imul(h,2246822519);return(h^h>>>13)>>>0};
// Spieltag aus der gemeinsamen Uhr: alle Mitspieler sehen dieselben Wagen
const tag=()=>Math.floor((G.uhr||0)/1500);
export const topHeute=(t=tag())=>{const w=wurf(t,1),a=w%4,L=[[a,TOP[(w>>>4)%4]]];if(w>>>9&1)L.push([(a+1+(w>>>11)%3)%4,TOP[((w>>>4)+1+(w>>>14)%3)%4]]);return L};
const wagen=n=>topHeute().find(q=>q[0]==n)?.[1]||REICH[wurf(tag(),n+9)%REICH.length];
const STIL=[{w:'#f4f2ec',d:'#4a5560',a:'#2b2f35',art:0},{w:'#f0dcae',d:'#8a4a38',a:'#fbf6ea',art:1},{w:'#e9d2c0',d:'#a8553a',a:'#fff4e2',art:1},{w:'#dfe3e4',d:'#c9ccca',a:'#6a4a32',art:0}];
let N=0;
BLOCK.r=k=>{const n=N++,S=STIL[n%4],vorn=k.t[1]<900?0:2;k.b.poly([[-25,G0+.01,-25],[25,G0+.01,-25],[25,G0+.01,25],[-25,G0+.01,25]],'#5f9a42',M.GRAS);k.at(0,0,vorn,()=>{const{b}=k,WEG='#d9cfb8',flach=(x0,z0,x1,z1,y,c,m=0)=>b.poly([[x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0]],c,m);
  // Mauer mit Torpfeilern, hinter der Mauer eine Hecke
  const mauer=(x0,z0,x1,z1)=>{const l=x1-x0||z1-z0,q=x1!=x0;b.box((x0+x1)/2,G0+.7,(z0+z1)/2,q?l:.4,1.4,q?.4:l,S.w).box((x0+x1)/2,G0+1.45,(z0+z1)/2,q?l:.56,.12,q?.56:l,'#cfc8ba');k.kol(x0-(q?0:.2),z0-(q?.2:0),x1+(q?0:.2),z1+(q?.2:0),0,1.7);b.box((x0+x1)/2-(q?0:Math.sign(x0)*.8),G0+1,(z0+z1)/2-(q?Math.sign(z0)*.8:0),q?l-1:.8,2,q?.8:l-1,'#3a7238',M.GRAS,{ch:.12})};
  mauer(-24.6,24.4,-10,24.4);mauer(-2,24.4,24.6,24.4);mauer(-24.6,-24.4,24.6,-24.4);mauer(-24.4,-24.2,-24.4,24.2);mauer(24.4,-24.2,24.4,24.2);
  for(const x of[-10,-2]){b.box(x,G0+1.25,24.4,.9,2.5,.9,S.w,0,{ch:.05}).box(x,G0+2.6,24.4,1.15,.2,1.15,'#cfc8ba').cyl(x,G0+2.98,24.4,.26,.26,.5,'#fff2cc',M.LAMPE,10);k.kol(x-.45,23.95,x+.45,24.85,0,2.9);
    // offene Torflügel mit goldenen Spitzen
    const s=x<-6?-1:1;for(let i=0;i<9;i++)b.box(x-s*.1,G0+1,23.7-i*.38,.06,2-.03*i,.06,'#1c1f24').box(x-s*.1,G0+2.06-.03*i,23.7-i*.38,.1,.14,.1,'#d8b04a',M.METALL);b.box(x-s*.1,G0+.5,22.2,.07,.08,3.2,'#1c1f24').box(x-s*.1,G0+1.6,22.2,.07,.08,3.2,'#1c1f24');k.kol(x-.2,20.6,x+.2,23.9,0,2)}
  b.box(3.2,G0+.95,24.66,3.6,.8,.08,'#1d2a30');decal(b,'villen',3.2,G0+.95,24.72,3.4,{licht:1});
  // Auffahrt und Vorplatz mit Brunnen
  flach(-9.4,8,-2.6,29.6,G0+.03,WEG,M.ASPHALT);flach(-18,-1,16,12,G0+.032,WEG,M.ASPHALT);for(const x of[-9.6,-2.4])b.box(x,G0+.06,18,.25,.12,12,'#b5aa92');
  const bx=-12.5,bz=6.5;b.cyl(bx,G0+.3,bz,2.7,2.7,.6,'#d9d2c2',0,24).cyl(bx,G0+.62,bz,2.4,2.4,.03,'#3fb8d8',M.WASSER,24).cyl(bx,G0+1.1,bz,.3,.22,1.5,'#d9d2c2',0,12).cyl(bx,G0+1.9,bz,.5,1.25,.24,'#d9d2c2',0,20).cyl(bx,G0+2.03,bz,1.1,1.1,.03,'#7fd4e6',M.WASSER,20).cyl(bx,G0+2.4,bz,.1,.05,.7,'#d8b04a',M.METALL,10);k.kol(bx-2.4,bz-2.4,bx+2.4,bz+2.4,0,.8);
  // Haupthaus
  if(S.art){k.fas(-3,-13,27,13,G0,8,S.w,{uw:3.2,vh:3.9,keinRand:1});k.sattel(-3,-13,27,13,8,3.4,S.d,.8,S.w);
    // Säulenvorbau mit Giebel und Balkon
    for(const x of[-9,-5,-1,3]){b.cyl(x,G0+3.6,-4.2,.38,.44,6.9,S.a,0,14).box(x,G0+.2,-4.2,1.1,.4,1.1,S.a).box(x,7.35,-4.2,1.05,.35,1.05,S.a);k.kol(x-.42,-4.62,x+.42,-3.78,0,7)}b.box(-3,7.8,-4.9,14.4,.7,3.6,S.a);for(const[z,f]of[[-3.12,1]])b.poly([[-10.2,8.15,z],[4.2,8.15,z],[-3,11,z]],S.a);for(const s of[1,-1])b.poly([[-3+s*7.4,8.1,-3],[-3,11.2,-3],[-3,11.2,-9],[-3+s*7.4,8.1,-9]],S.d,M.ZIEGEL).poly([[-3+s*7.4,8.1,-9],[-3,11.2,-9],[-3,11.2,-3],[-3+s*7.4,8.1,-3]],S.d,M.ZIEGEL);
    b.box(-3,4.35,-5.4,6,.2,2,S.a);for(let i=0;i<13;i++)b.box(-5.9+i*.48,4.85,-4.5,.08,.9,.08,S.a);b.box(-3,5.32,-4.5,6.1,.08,.14,S.a);for(const s of[1,-1]){b.box(-3+s*10,10.2,-13,1,3.4,1.3,'#9a6a54')}}
  else{k.fas(-3,-13,27,12,G0,4,S.w,{uw:4.2,dach:'#cfcac0',rh:.35});k.fas(-7,-14,16,10,4.35,8.2,S.w,{uw:4,dach:'#b9bdbb',rh:.3});b.box(5,4.55,-9.5,9,.3,8,S.a);b.box(-3,2.1,-6.9,14,3.2,.1,GL,M.METALL);for(let i=0;i<6;i++)b.box(-10+i*2.8,2.1,-6.84,.12,3.2,.1,'#22262c');b.box(-3,4.15,-5.4,17,.28,3.6,S.a);for(const x of[-11,5]){b.box(x,2.1,-4,.24,3.9,.24,'#22262c');k.kol(x-.15,-4.15,x+.15,-3.85,0,4)}b.box(-7,6.3,-8.9,11,2.8,.1,GL,M.METALL);for(let i=0;i<14;i++)b.box(2.3,6.2,-18+i*.6,.12,3.4,.22,S.a);b.box(5,5.1,-5.6,9,.7,.05,GL,M.GLAS)}
  // Eingang mit Stufen und Licht
  for(let i=0;i<3;i++)b.box(-3,G0+.09+i*.1,-4.4-i*.45,5.4-i*.5,.18+i*.02,2.6,'#e6dfd0');b.box(-3,1.75,-6.42,2.6,3,.12,'#4a2c1a').box(-3,1.75,-6.34,.08,3,.06,'#d8b04a',M.METALL);for(const s of[1,-1]){b.box(-3+s*1.9,2.7,-6.3,.25,.6,.2,'#fff2cc',M.LAMPE).cyl(-3+s*3.2,G0+.45,-3.2,.5,.36,.8,'#e6dfd0',0,14).cyl(-3+s*3.2,G0+1.5,-3.2,.55,.12,1.5,'#3a7238',M.GRAS,12)}
  // Garagenflügel rechts mit drei Toren
  k.fas(17.4,-14,12,14,G0,3.6,S.w,{glatt:1,dach:S.d,rh:.4});for(let i=0;i<3;i++){b.box(13.6+i*3.8,1.5,-6.95,3.2,2.6,.08,i==1?'#33373d':'#ece8de');for(let j=0;j<4;j++)b.box(13.6+i*3.8,.5+j*.62,-6.9,3.1,.03,.03,'#8d8a82')}flach(11.5,-7,23.5,0,G0+.031,WEG,M.ASPHALT);
  // Pool mit Liegen und Palmen
  b.box(15.6,G0+.05,17.4,13.6,.1,9,'#eee6d2');b.box(15.6,G0+.11,17.4,10.4,.04,5.6,'#35b4d8',M.WASSER);for(const z of[14.45,20.35])b.box(15.6,G0+.14,z,10.9,.12,.3,'#fffdf4');for(const x of[10.2,21])b.box(x,G0+.14,17.4,.3,.12,6.1,'#fffdf4');for(let i=0;i<4;i++)b.box(11.4+i*2.6,.5,13.6,.8,.16,1.7,'#fff7e6',0,{ch:.05}).box(11.4+i*2.6,.72,12.9,.8,.5,.14,'#fff7e6',0,{rx:-.5});
  b.cyl(9.6,1.5,20.6,.04,.04,2.8,'#ddd',M.METALL,6).cyl(9.6,2.9,20.6,1.7,.05,.6,n&1?'#e8b84a':'#2f8fc8',0,10);
  for(const[x,z,a]of[[-21,20,3],[-21,11,3],[-14,20,3],[4.5,21,3],[22,9.6,3],[8.6,12.6,3],[-20.5,-3,1],[-21,-20,0]])k.baum(x,z,a);
  // Wagen: der beste direkt im Tor zu sehen, dazu einer vor der Garage
  {const[x,z]=k.w(1,5.2),h=(k.t[2]*Math.PI/2)+.55;b.cyl(1,G0+.05,5.2,3.5,3.5,.06,'#b99a4a',M.METALL,30).cyl(1,G0+.08,5.2,3.3,3.3,.06,'#efe6cf',0,30);W.park.push({x,z,h,villa:n+1,get fest(){return wagen(n)}});const[a,c]=k.w(17.4,-3.4);W.park.push({x:a,z:c,h:k.t[2]*Math.PI/2,villa:n+1,get fest(){return REICH[wurf(tag(),n+30)%REICH.length]}});W.lichter.push([x,3.4,z,13,1.7,1.5,1.1])}
  if(!n)k.ort('villen',-6,27)})};
export const teuer=c=>c.villa&&!c.meins&&!c.geklaut;
export const istTop=c=>TOP.includes(c.kind)||c.kind=='nova';
