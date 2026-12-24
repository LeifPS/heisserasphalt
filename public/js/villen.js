// Villenviertel Goldküste (Seebach): vier große, begehbare Anwesen. In ein bis zwei verschlossenen Garagen steht jeden Spieltag ein anderer Wagen der Spitzenklasse. Einbruch siehe einbruch.js.
import {MAT as M} from './engine.js';
import {decal,SCHILDER,CARS} from './models.js';
import {W,BLOCK,G0,GL} from './world.js';
import {G} from './state.js';
import {innen} from './orte.js';
import {VORORTE,vmx,vmz} from './land.js';
SCHILDER.push(['villen','GOLDKÜSTE','#1d2a30','#e8c860',240,44]);
const TOP=['natter','hyper','sturm','phantom','obsidian'],REICH=['regent','keil','sport','volta','bueffel','falke','stretchlimo'];
const wurf=(a,b)=>{let h=Math.imul(a+17,2654435761)^Math.imul(b+5,1597334677);h^=h>>>15;h=Math.imul(h,2246822519);return(h^h>>>13)>>>0};
// Spieltag aus der gemeinsamen Uhr: alle Mitspieler sehen dieselben Wagen
export const tag=()=>Math.floor((G.uhr||0)/1500);
export const topHeute=(t=tag())=>{const w=wurf(t,1),a=w%4,n=TOP.length,L=[[a,TOP[(w>>>4)%n]]];if(w>>>9&1)L.push([(a+1+(w>>>11)%3)%4,TOP[((w>>>4)+1+(w>>>14)%(n-1))%n]]);return L};
const wagen=n=>topHeute().find(q=>q[0]==n)?.[1]||REICH[wurf(tag(),n+9)%REICH.length];
const STIL=[{w:'#f4f2ec',d:'#4a5560',a:'#2b2f35',art:0},{w:'#f0dcae',d:'#8a4a38',a:'#fbf6ea',art:1},{w:'#e9d2c0',d:'#a8553a',a:'#fff4e2',art:1},{w:'#dfe3e4',d:'#c9ccca',a:'#6a4a32',art:0}];
let N=0;
// Plätze vorab, damit einbruch.js sie kennt: f = Hausfront, mz = Raummitte, Z = halbe Raumtiefe, h = Drehung
export const VILLEN=[];{const v=VORORTE.find(v=>v.n=='Seebach');v.plan.forEach((z,j)=>[...z].forEach((t,i)=>{if(t!='r')return;const n=VILLEN.length,a=STIL[n%4].art,z=vmz(v,j),h=z<900?0:Math.PI;VILLEN.push({n,x:vmx(v,i),z,h,s:Math.sin(h),k:Math.cos(h),mz:-13,Z:a?6.5:6,f:a?-6.5:-7})}))}
// Einrichtung: links Kunstzimmer, Mitte Salon, rechts Büro mit Tresor. Bewegliche Beute zeichnet einbruch.js
function villa(k,X,Z,S,v){const{b}=k,wand=(x,z0,z1)=>{b.box(x,1.95,(z0+z1)/2,.24,3.7,z1-z0,'#efe6d6');k.kol(x-.14,z0,x+.14,z1,0,3.7)};wand(5,-Z+.3,-1.05);wand(5,1.05,Z-.3);wand(-4.5,-Z+.3,-.05);wand(-4.5,2.05,Z-.3);for(const[x,z]of[[5,0],[-4.5,1]]){b.box(x,3.3,z,.24,1,2.1,'#efe6d6');for(const s of[1,-1])b.box(x,1.5,z+s*1.07,.34,2.8,.08,'#2a2e34').box(x,1.5,z+s*1.03,.1,2.5,.03,'#ff5a4a',M.LEUCHT)}
  // Salon: Teppich, Sofas, Kamin, Lüster, Flügel
  b.box(.2,G0+.08,-1,5.4,.03,4.4,'#7a2430').box(.2,G0+.1,-1,4.9,.03,3.9,'#c8a868');b.box(.2,.5,-1,1.5,.1,.9,'#3a2418').box(.2,.3,-1,1.1,.3,.6,'#d8b04a',M.METALL);k.kol(-.55,-1.45,.95,-.55,0,.6);for(const s of[1,-1]){b.box(.2+s*2.3,.42,-1,.9,.5,2.4,'#f2ece0',0,{ch:.08}).box(.2+s*2.7,.85,-1,.28,.8,2.4,'#f2ece0',0,{ch:.08});k.kol(.2+s*2.3-.5,-2.2,.2+s*2.3+.5,.2,0,1.1)}
  b.box(.2,1.2,-Z+.6,2.6,2.2,.6,'#e8e2d4').box(.2,.85,-Z+.92,1.5,1.2,.06,'#15120f').box(.2,2.36,-Z+.65,3,.16,.85,'#d8d0c0').box(.2,.6,-Z+.94,.9,.4,.05,'#ff8a2a',M.LEUCHT);k.kol(-1.2,-Z+.3,1.6,-Z+1,0,3);for(let i=0;i<8;i++){const a=i*.785;b.ball(.2+Math.sin(a)*.6,3.1,-1+Math.cos(a)*.6,.09,.12,.09,'#fff2c8',M.LEUCHT,6)}b.cyl(.2,3.4,-1,.03,.03,.7,'#d8b04a',M.METALL,6).cyl(.2,3.05,-1,.62,.62,.04,'#d8b04a',M.METALL,18);
  // Kunstzimmer: Sockel, Vitrine, Bilder
  b.box(-9,.6,.4,.7,.95,.7,'#f6f3ea',0,{ch:.03});k.kol(-9.35,.05,-8.65,.75,0,1.2);b.box(-7.4,.55,Z-1.8,1.5,.95,.8,'#20262e',0,{ch:.03}).box(-7.4,1.28,Z-1.8,1.4,.46,.7,'#b0d8ec',M.GLAS);k.kol(-8.15,Z-2.2,-6.65,Z-1.4,0,1.4);for(let i=0;i<2;i++){const z=-3.4+i*4;b.box(-X+.4,2.1,z,.08,1.5,2,'#c9a24a',M.METALL).box(-X+.45,2.1,z,.04,1.2,1.7,['#a83a3a','#3a7a6a'][i]).box(-X+.48,1.9,z+.2,.02,.6,1,'#f0dcb0')}b.box(-9,3.35,-Z+.6,2.6,.08,.3,'#fff2cc',M.LEUCHT);b.box(-9,.45,-1.9,1.8,.5,.6,'#6a2a34',0,{ch:.08});k.kol(-9.9,-2.2,-8.1,-1.6,0,.7);
  // Büro: Schreibtisch, Regale, Schlüsselkasten, Tresor
  b.box(9.6,.85,1.2,2.6,.1,1.2,'#4a2c1a').box(8.6,.45,1.2,.5,.75,1,'#3a2014').box(10.6,.45,1.2,.5,.75,1,'#3a2014').box(9.6,1.15,1.35,.8,.5,.05,'#15181c').box(9.6,1.15,1.31,.72,.42,.02,'#5ac0f0',M.LEUCHT);k.kol(8.3,.6,10.9,1.8,0,1.1);b.box(9.6,.6,2.7,.8,.14,.8,'#2a1a14',0,{ch:.05}).box(9.6,1.1,3.05,.8,1,.14,'#2a1a14',0,{ch:.05});
  b.box(X-.55,1.5,2.4,.5,2.8,4,'#4a2c1a');for(let j=0;j<4;j++)for(let i=0;i<14;i++)b.box(X-.78,.5+j*.68,.7+i*.26,.2,.42+(i*7%5)*.03,.16,['#8a2a2a','#2a4a6a','#3a6a4a','#c8a24a','#5a3a6a'][(i*3+j)%5]);k.kol(X-.85,.4,X-.3,4.4,0,2.9);
  b.box(5.2,1.6,3.4,.12,.7,.6,'#5a6068',M.METALL);for(let i=0;i<4;i++)b.box(5.28,1.72-(i>>1)*.28,3.26+(i&1)*.28,.03,.16,.06,'#e8c050',M.METALL);
  b.box(11.6,.95,-Z+.95,1.5,1.7,1.1,'#3a4048',M.METALL,{ch:.05}).box(11.6,.95,-Z+1.52,1.25,1.45,.06,'#4c545e',M.METALL).cyl(11.4,1.05,-Z+1.6,.2,.2,.08,'#d8b04a',M.METALL,16,'z').box(11.95,1.05,-Z+1.6,.1,.34,.08,'#d8d8d8',M.METALL);k.kol(10.8,-Z+.3,12.4,-Z+1.5,0,1.9);
  // Bedienfeld der Alarmanlage neben der Tür
  b.box(2.3,1.55,Z-.34,.44,.6,.06,'#e8e8e4').box(2.3,1.45,Z-.38,.3,.26,.02,'#30363e');}
BLOCK.r=k=>{const n=N++,V=VILLEN[n],S=STIL[n%4],vorn=k.t[1]<900?0:2;k.b.poly([[-25,G0+.01,-25],[25,G0+.01,-25],[25,G0+.01,25],[-25,G0+.01,25]],'#5f9a42',M.GRAS);k.at(0,0,vorn,()=>{V.kt=[];V.fertig=1;const{b}=k,WEG='#d9cfb8',flach=(x0,z0,x1,z1,y,c,m=0)=>b.poly([[x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0]],c,m);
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
  if(S.art){innen(k,-3,-13,27,13,3.86,{wand:S.w,innen:'#f4eee0',boden:'#d8cdb8',fliese:'#c4b79e',lampen:4,tuer:1.3,rahmen:'#d8b04a',dach:S.w},(k,X,Z)=>villa(k,X,Z,S,V));k.fas(-3,-13,27,13,4,8,S.w,{uw:3.2,vh:3.9,keinRand:1});k.sattel(-3,-13,27,13,8,3.4,S.d,.8,S.w);
    // Säulenvorbau mit Giebel und Balkon
    for(const x of[-9,-5,-1,3]){b.cyl(x,G0+3.6,-4.2,.38,.44,6.9,S.a,0,14).box(x,G0+.2,-4.2,1.1,.4,1.1,S.a).box(x,7.35,-4.2,1.05,.35,1.05,S.a);k.kol(x-.42,-4.62,x+.42,-3.78,0,7)}b.box(-3,7.8,-4.9,14.4,.7,3.6,S.a);for(const[z,f]of[[-3.12,1]])b.poly([[-10.2,8.15,z],[4.2,8.15,z],[-3,11,z]],S.a);for(const s of[1,-1])b.poly([[-3+s*7.4,8.1,-3],[-3,11.2,-3],[-3,11.2,-9],[-3+s*7.4,8.1,-9]],S.d,M.ZIEGEL).poly([[-3+s*7.4,8.1,-9],[-3,11.2,-9],[-3,11.2,-3],[-3+s*7.4,8.1,-3]],S.d,M.ZIEGEL);
    b.box(-3,4.35,-5.4,6,.2,2,S.a);for(let i=0;i<13;i++)b.box(-5.9+i*.48,4.85,-4.5,.08,.9,.08,S.a);b.box(-3,5.32,-4.5,6.1,.08,.14,S.a);for(const s of[1,-1]){b.box(-3+s*10,10.2,-13,1,3.4,1.3,'#9a6a54')}}
  else{innen(k,-3,-13,27,12,3.86,{wand:S.w,innen:'#eef0ee',boden:'#b9a58a',fliese:'#ab967a',lampen:4,tuer:1.3,rahmen:'#22262c',dach:'#cfcac0'},(k,X,Z)=>villa(k,X,Z,S,V));k.fas(-7,-14,16,10,4.35,8.2,S.w,{uw:4,dach:'#b9bdbb',rh:.3});b.box(5,4.55,-9.5,9,.3,8,S.a);b.box(-3,4.15,-5.4,17,.28,3.6,S.a);for(const x of[-11,5]){b.box(x,2.1,-4,.24,3.9,.24,'#22262c');k.kol(x-.15,-4.15,x+.15,-3.85,0,4)}b.box(-7,6.3,-8.9,11,2.8,.1,GL,M.METALL);for(let i=0;i<14;i++)b.box(2.3,6.2,-18+i*.6,.12,3.4,.22,S.a);b.box(5,5.1,-5.6,9,.7,.05,GL,M.GLAS)}
  // Eingang mit Stufen und Licht
  b.box(-3,G0+.03,-4.6,5.4,.06,3.4,'#e6dfd0');V.kh=k.kol(-4.3,V.f-.28,-1.7,V.f-.04,0,3.1);
  // Stromkasten an der linken Hauswand
  b.box(-16.75,1.2,-12.5,.4,1.4,1,'#8a949a',M.METALL,{ch:.03}).box(-16.97,1.45,-12.5,.03,.4,.4,'#ffd02a').box(-17,1.45,-12.5,.02,.24,.08,'#15181c');for(const s of[1,-1]){b.box(-3+s*1.75,2.7,-6.3,.25,.6,.2,'#fff2cc',M.LAMPE).cyl(-3+s*3.2,G0+.45,-3.2,.5,.36,.8,'#e6dfd0',0,14).cyl(-3+s*3.2,G0+1.5,-3.2,.55,.12,1.5,'#3a7238',M.GRAS,12)}
  // Garagenflügel rechts mit drei Toren
  {const w=(x0,z0,x1,z1)=>{b.box((x0+x1)/2,1.85,(z0+z1)/2,x1-x0,3.5,z1-z0,S.w);k.kol(x0,z0,x1,z1,0,3.6)};w(11.4,-21,23.4,-20.7);w(11.4,-20.7,11.7,-7);w(23.1,-20.7,23.4,-7);for(const[a,c]of[[11.7,12],[15.2,15.8],[19,19.6],[22.8,23.1]])w(a,-7.3,c,-7);b.box(17.4,3.32,-7.15,12,.62,.3,S.w).box(17.4,3.7,-14,12.4,.24,14.4,S.d);k.kol(11.4,-21,23.4,-7,3.6,3.85);
    b.box(17.4,G0+.03,-14,11.4,.05,13.6,'#3a3e44').box(17.4,1.9,-20.66,11.3,3.3,.04,'#e8e8e4');for(let i=0;i<3;i++){const x=13.6+i*3.8;b.box(x,3.5,-14,.3,.06,9,'#f4faff',M.LEUCHT).box(x,G0+.065,-14,2.9,.02,6,i==1?'#c8a24a':'#565c64');V.kt.push(k.kol(x-1.6,-7.25,x+1.6,-7.05,0,3))}
    for(let i=0;i<4;i++)b.box(12.6+i*3.2,.75,-20.3,1.6,1.2,.6,['#c8242c','#2a2e34'][i&1],M.LACK,{ch:.04}).box(12.6+i*3.2,1.4,-20.3,1.7,.07,.7,'#8a9096',M.METALL);k.kol(11.7,-20.7,23.1,-19.95,0,1.5);const[x,z]=k.w(17.4,-13);W.lichter.push([x,3,z,13,2.1,2.1,2.2,1])}flach(11.5,-7,23.5,0,G0+.031,WEG,M.ASPHALT);
  // Pool mit Liegen und Palmen
  b.box(15.6,G0+.05,17.4,13.6,.1,9,'#eee6d2');b.box(15.6,G0+.11,17.4,10.4,.04,5.6,'#35b4d8',M.WASSER);for(const z of[14.45,20.35])b.box(15.6,G0+.14,z,10.9,.12,.3,'#fffdf4');for(const x of[10.2,21])b.box(x,G0+.14,17.4,.3,.12,6.1,'#fffdf4');for(let i=0;i<4;i++)b.box(11.4+i*2.6,.5,13.6,.8,.16,1.7,'#fff7e6',0,{ch:.05}).box(11.4+i*2.6,.72,12.9,.8,.5,.14,'#fff7e6',0,{rx:-.5});
  b.cyl(9.6,1.5,20.6,.04,.04,2.8,'#ddd',M.METALL,6).cyl(9.6,2.9,20.6,1.7,.05,.6,n&1?'#e8b84a':'#2f8fc8',0,10);
  for(const[x,z,a]of[[-21,20,3],[-21,11,3],[-14,20,3],[4.5,21,3],[22,9.6,3],[8.6,12.6,3],[-20.5,-3,1],[-21,-20,0]])k.baum(x,z,a);
  // Wagen: einer auf dem Rondell, drei in der Garage. Der Spitzenwagen des Tages steht in der Mitte
  {const[x,z]=k.w(1,5.2),h=(k.t[2]*Math.PI/2),R=q=>REICH[wurf(tag(),n+q)%REICH.length];b.cyl(1,G0+.05,5.2,3.5,3.5,.06,'#b99a4a',M.METALL,30).cyl(1,G0+.08,5.2,3.3,3.3,.06,'#efe6cf',0,30);W.park.push({x,z,h:h+.55,villa:n+1,get fest(){return R(30)}});for(const i of[0,1,2]){const[a,c]=k.w(13.6+i*3.8,-13.6);W.park.push({x:a,z:c,h,villa:n+1,garage:n+1,get fest(){return i==1?wagen(n):['regent','keil','sport','falke'][wurf(tag(),n*3+i+50)%4]}})}W.lichter.push([x,3.4,z,13,1.7,1.5,1.1])}
  if(!n)k.ort('villen',-6,27)})};
export const teuer=c=>c.villa&&!c.meins&&!c.geklaut;
export const istTop=c=>TOP.includes(c.kind)||c.kind=='nova';
