// Eigenes Haus: sechs Arten vom Wohnwagen bis zur Villa, jede steht an drei Orten (nr 0..2). Es gehört einem immer nur eines (stat.haus={id,nr,g:[Autos in der Garage],kasse}).
// Im Mehrspieler hat jeder Haushalt sein eigenes: Wohnt im selben Haus schon jemand, steht das eigene für diese Runde an einem der anderen Orte (ausw).
// Gebäude stehen für alle gleich; ob Tür und Tor aufgehen, entscheidet jeder für sich. Lage kommt aus den Ortsplänen, gilt also auch vor dem Laden der Kachel.
import {MB,M4,MAT as M} from './engine.js';
import {SCHILDER,CARS,decal,worte} from './models.js';
import {W,BLOCK,PLAN,mitte,G0,GL} from './world.js';
import {VORORTE,vmx,vmz} from './land.js';
import {innen} from './orte.js';
import {G,cl,hyp,pick} from './state.js';
import {drawCar,modell} from './draw.js';
import {bringe,werkstatt,frisch,schrott,kosten,flicken} from './tuning.js';
import {KLEIDER} from './inhalt.js';
import {topHeute} from './villen.js';
import {ANGEBOTE,LEBEN,IMMER} from './neuleben.js';
import {HP} from './famdaten.js';
SCHILDER.push(['zuverk','ZU VERKAUFEN','#b8302a','#fff',200,40]);
export {ANTEIL} from './famdaten.js';import {ANTEIL} from './famdaten.js';
export const F=6,TAG=1500,SP=3.8,RT=6.2,T=1.1;                 // Hausfront, Anrechnung beim Umzug, Sekunden je Spieltag, Stellplatz, halbe Türbreite
const euro=n=>Math.round(n).toLocaleString('de-DE')+' $';
// c = Buchstabe im Ortsplan, w/d/h = Raum, hx/gx = Mitte Haus/Garage, s = Spalten, r = Reihen, geld = Einnahme je Spieltag, tune 1 = Lack und Aussehen, 2 = alles
const ARTEN_H=[
  {id:'wagen',c:'6',n:'Wohnwagen',p:HP.wagen,w:9,d:4.8,h:3.3,hx:-6,gx:9,s:1,r:1,geld:0,wand:'#e9e2cf',innen:'#d9c7a2',boden:'#9a7a52',i:'Bett, Kochplatte, Kleiderschrank und ein Stellplatz unterm Dach'},
  {id:'wohnung',c:'7',n:'Kleine Wohnung',p:HP.wohnung,w:12,d:9,h:3.6,hx:-4,gx:9,s:1,r:1,geld:500,wand:'#c98f6a',innen:'#e6dcc6',boden:'#8a6844',i:'Einzelgarage, Fernseher und Sofa'},
  {id:'reihe',c:'8',n:'Reihenhaus',p:HP.reihe,w:13,d:10,h:3.6,hx:-2,gx:10.5,s:2,r:1,geld:1500,wand:'#b5654a',innen:'#ece4d4',boden:'#a07a50',i:'Doppelgarage und Garten'},
  {id:'loft',c:'9',n:'Loft',p:HP.loft,w:17,d:13,h:4.8,hx:-7,gx:10.5,s:3,r:1,geld:4000,tune:1,klavier:1,wand:'#8a4a3a',innen:'#c8b8a4',boden:'#6a5a4c',i:'Garage für 3 Autos mit Lackierplatz, Klavier'},
  {id:'strand',c:'0',n:'Strandhaus',p:HP.strand,w:18,d:12,h:4.2,hx:-9,gx:9.4,s:2,r:2,geld:8000,tune:1,pool:1,wand:'#f2efe6',innen:'#f4eee0',boden:'#c9a878',i:'Garage für 4 Autos mit Lackierplatz, eigener Pool'},
  {id:'villa',c:'d',n:'Villa Goldküste',p:HP.villa,w:24,d:14,h:4.6,hx:-10.5,gx:12,s:3,r:2,geld:20000,tune:2,pool:1,klavier:1,wand:'#f4f2ec',innen:'#f2ead8',boden:'#d9d2c4',i:'Garage für 6 Autos mit voller Werkstatt, Pool und Klavier'}];
const ZUERST={wagen:'Lindenau',wohnung:'Asterburg',reihe:'Weidental',loft:'Dorado',strand:'Sonnenstrand',villa:'Seebach'},ORTE_H={};
for(const h of ARTEN_H){const L=ORTE_H[h.c]=[];PLAN.forEach((z,j)=>[...z].forEach((t,i)=>t==h.c&&L.push({x:mitte(i),z:mitte(j),ort:'Asterburg'})));for(const v of VORORTE)v.plan.forEach((z,j)=>[...z].forEach((t,i)=>t==h.c&&L.push({x:vmx(v,i),z:vmz(v,j),ort:v.n})));L.sort((a,b)=>(b.ort==ZUERST[h.id])-(a.ort==ZUERST[h.id]))}
export const HAEUSER=ARTEN_H.flatMap(h=>ORTE_H[h.c].map((o,nr)=>({...h,...o,nr,n:h.id=='villa'&&nr?'Villa '+o.ort:h.n,rot:h.id=='villa'&&!nr?2:0})));
for(const h of HAEUSER){h.pl=h.s*h.r;h.gw=h.s*SP+.6;h.gd=h.r*RT+.6;h.auf=0;h.tor=0}
export const welt=(h,x,z)=>h.rot?[h.x-x,h.z-z]:[h.x+x,h.z+z],lokal=(h,o)=>h.rot?[h.x-o.x,h.z-o.z]:[o.x-h.x,o.z-h.z];
const stell=(h,n)=>[h.gx+((n%h.s)-(h.s-1)/2)*SP,F-.3-RT*((n/h.s|0)+.5)];       // Mitte des n-ten Stellplatzes
// Möbelpunkte im Raum (Mitte 0,0, Tür bei +Z): dort steht man zum Benutzen
const punkte=h=>{const X=h.w/2,Z=h.d/2,eng=h.id=='wagen';return eng?{bett:[-X+2.5,.9],schrank:[-X+3.2,-Z+1.6],kueche:[2,-Z+1.6],tv:[X-1.7,1]}:{bett:[-X+3,-Z+2.2],schrank:[-X+4.6,-Z+1.8],kueche:[X-2.9,-Z+1.8],tv:h.p>50000?[X-4.6,Z-.9]:[X-3.9,Z-1.4],klavier:h.klavier?[-X+2.6,Z-3.4]:null}};
for(const h of HAEUSER){h.o=punkte(h);h.tz=h.id=='wagen'?1:h.d/2-3}
// ---------- Einrichtung ----------
function moebel(k,h,X,Z){const{b}=k,edel=h.p>50000,holz=edel?'#4a2f20':'#a07848',stoff={wagen:'#8a5a3a',wohnung:'#4a6a8a',reihe:'#5a7a5a',loft:'#8a4a2a',strand:'#3f8fa8',villa:'#e8dcc4'}[h.id],eng=h.id=='wagen',y=G0;
  // Bett
  {const w=eng?1.4:edel?2.4:1.9,x=-X+.4+w/2,z=-Z+1.5;b.box(x,y+.28,z,w,.44,2.2,holz,0,{ch:.04}).box(x,y+.58,z+.05,w-.08,.24,2.05,'#f4f0e6',0,{ch:.08}).box(x,y+.68,z+.45,w-.02,.14,1.25,stoff,0,{ch:.06}).box(x,y+.75,z-1.08,w+.1,1.3,.12,holz,0,{ch:.04});for(const s of w>1.6?[1,-1]:[0])b.box(x+s*w*.24,y+.76,z-.72,w>1.6?w*.4:1,.16,.42,'#fffdf6',0,{ch:.07});k.kol(x-w/2,z-1.15,x+w/2,z+1.1,0,.8);if(!eng){b.box(x+w/2+.35,y+.3,z-.8,.5,.55,.45,holz).cyl(x+w/2+.35,y+.75,z-.8,.05,.05,.35,'#c9a24a',M.METALL,8).cyl(x+w/2+.35,y+1,z-.8,.2,.13,.26,'#fff0c8',M.LAMPE,12)}}
  // Kleiderschrank
  {const x=h.o.schrank[0],w=eng?1.3:edel?2.4:1.7;b.box(x,y+1.1,-Z+.68,w,2.15,.62,holz,0,{ch:.03});for(const s of[1,-1])b.box(x+s*w/4,y+1.1,-Z+1,w/2-.06,2,.04,edel?'#5f3f2c':'#b88c58').box(x+s*.09,y+1.1,-Z+1.04,.04,.4,.04,'#d8c08a',M.METALL);k.kol(x-w/2,-Z+.3,x+w/2,-Z+1.02,0,2.4)}
  // Küchenzeile mit Herd, Spüle, Kühlschrank und Hängeschränken
  {const w=eng?2.4:edel?5:3.4,x1=X-.45,x=x1-w/2,f=edel?'#f2efe8':'#d8cdb4';b.box(x,y+.44,-Z+.65,w,.88,.62,f).box(x,y+.92,-Z+.67,w+.04,.06,.68,edel?'#2a2c30':'#8a6a48');for(let i=0;i*.6<w-.3;i++)b.box(x-w/2+.3+i*.6,y+.44,-Z+.97,.54,.74,.03,f,0,{ch:.01}).box(x-w/2+.3+i*.6,y+.72,-Z+1,.3,.03,.03,'#999',M.METALL);b.box(x-w*.2,y+.96,-Z+.67,.62,.02,.5,'#15161a',M.METALL);for(const[a,c]of[[-.14,-.1],[.14,-.1],[-.14,.12],[.14,.12]])b.cyl(x-w*.2+a,y+.975,-Z+.67+c,.08,.08,.01,'#c8401c',M.LEUCHT,12);b.box(x+w*.18,y+.955,-Z+.67,.6,.02,.42,'#b9c0c4',M.METALL).cyl(x+w*.18,y+1.1,-Z+.5,.02,.02,.28,'#ccc',M.METALL,6);if(!eng)b.box(x+w*.1,y+1.85,-Z+.5,w*.75,.6,.36,f);b.box(x1-.32,y+1,-Z+.67,.64,1.95,.64,edel?'#b8bec4':'#eef0ee',M.METALL).box(x1-.58,y+1.3,-Z+1.01,.03,.6,.03,'#666');k.kol(x-w/2,-Z+.3,x1,-Z+1.02,0,1.1)}
  // Fernseher rechts, davor das Sofa
  {const z=h.tz,g=edel?2.6:eng?.9:1.6;b.box(X-.62,y+.25,z,.42,.5,g+.4,holz,0,{ch:.03}).box(X-.6,y+.55+g*.3,z,.07,g*.58,g,'#111317',M.METALL,{ch:.02});k.kol(X-.85,z-g/2-.2,X-.35,z+g/2+.2,0,1);
    if(!eng){const x=X-(edel?4.6:3.9),l=edel?3:2;b.box(x-.6,G0+.075,z,4.4,.02,3.4,edel?'#8a3a3a':'#7a8a6a').box(x-.6,G0+.085,z,4,.02,3,edel?'#c89a5a':'#a8b48a');b.box(x,y+.3,z,.95,.42,l,stoff,0,{ch:.08}).box(x-.42,y+.62,z,.26,.8,l,stoff,0,{ch:.08});for(const s of[1,-1])b.box(x,y+.45,z+s*l/2,.95,.6,.22,stoff,0,{ch:.07}).box(x-.18,y+.66,z+s*l*.28,.18,.42,.46,pick0(h,s),0,{ch:.08,rz:.25});k.kol(x-.55,z-l/2-.1,x+.48,z+l/2+.1,0,.75);b.box(x+1.25,y+.38,z,.6,.06,1.1,edel?'#d8e4e8':holz,edel?M.METALL:0);for(const s of[1,-1])b.box(x+1.25,y+.18,z+s*.45,.5,.36,.06,holz);k.kol(x+.95,z-.55,x+1.55,z+.55,0,.45)}}
  // Bilder und Pflanzen
  const bild=(x,yy,w,hh,c,q)=>b.box(x,yy,-Z+.37,w+.14,hh+.14,.04,edel?'#c9a24a':'#5a4030').box(x,yy,-Z+.4,w,hh,.03,c).box(x-w*.15,yy-hh*.2,-Z+.42,w*.6,hh*.35,.02,q).cyl(x+w*.22,yy+hh*.2,-Z+.42,hh*.13,hh*.13,.02,'#f4d06a',0,14,'z');
  if(!eng){bild(-X+1.6,2.45,1.3,.8,'#7ab0c8','#3f7a5a');if(h.w>16){bild(-X+7.4,2.2,1.6,1.1,'#e0a06a','#8a3a4a');bild(-X+9.8,2.2,1.6,1.1,'#5a6a9a','#2a3a5a')}}
  const topf=(x,z)=>{b.cyl(x,y+.28,z,.3,.22,.56,edel?'#e8e2d4':'#a85a3a',0,14);for(let i=0;i<7;i++)b.ball(x+Math.sin(i*.9)*.2,y+.8+i*.13,z+Math.cos(i*.9)*.2,.2,.24,.2,i&1?'#3f7a3a':'#55944a',M.LAUB,6);k.kol(x-.28,z-.28,x+.28,z+.28,0,1.4)};if(!eng)topf(-X+.8,Z-.9);if(edel)topf(X-.8,Z-.9);
  // Esstisch, bei den großen Häusern mit mehr Stühlen
  if(!eng&&h.w>12.5){const x=h.klavier?0:-X+3,z=h.klavier?-Z+4.6:Z-3.4,l=edel?2.8:1.6;b.box(x,y+.76,z,l,.07,1.1,holz,0,{ch:.02});for(const s of[1,-1])for(const q of[1,-1])b.box(x+s*(l/2-.12),y+.37,z+q*.42,.08,.74,.08,holz);for(let i=0;i<(edel?3:2);i++)for(const q of[1,-1]){const a=x-l/2+l*(i+.5)/(edel?3:2);b.box(a,y+.45,z+q*.8,.42,.07,.42,stoff).box(a,y+.75,z+q*.99,.42,.6,.05,stoff).box(a,y+.22,z+q*.8,.3,.42,.3,holz)}k.kol(x-l/2,z-1,x+l/2,z+1,0,.85);b.cyl(x,y+.86,z,.16,.1,.14,'#f4f0e6',0,12).ball(x,y+.98,z,.13,.11,.13,'#d8632a',0,7)}
  // Flügel
  if(h.klavier){const x=-X+1.5,z=Z-3.4;b.box(x,y+.85,z,1.7,.32,1.5,'#111216',M.LACK,{ch:.05}).box(x+.95,y+.78,z,.32,.08,1.35,'#f6f4ee');for(let i=0;i<14;i++)if(i%7!=2&&i%7!=6)b.box(x+.9,y+.83,z-.6+i*.092,.2,.03,.045,'#111');b.box(x-.2,y+1.45,z-.55,1.5,.05,1.3,'#111216',M.LACK,{rx:-.75});for(const[a,c]of[[-.7,.55],[-.7,-.55],[.7,0]])b.cyl(x+a,y+.35,z+c,.06,.05,.7,'#111',0,8);b.box(x+1.75,y+.45,z,.42,.1,.8,'#2a1c18',0,{ch:.03}).box(x+1.75,y+.2,z,.3,.4,.6,'#111');k.kol(x-.85,z-.75,x+1.1,z+.75,0,1.1)}
  if(h.id=='villa')for(const x of[-4.6,4.6]){b.cyl(x,h.h/2,1.2,.26,.32,h.h-.2,'#fff8e8',0,16);k.kol(x-.28,.92,x+.28,1.48,0,4)}}
const pick0=(h,s)=>s>0?'#e8b04a':'#f0e8d8';
// ---------- Gebäude und Grundstück ----------
function baue(k,h){k.at(0,0,h.rot,()=>{const{b}=k,flach=(x0,z0,x1,z1,y,c,m=M.ASPHALT)=>b.poly([[x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0]],c,m),L=h.hx-h.w/2,R=h.hx+h.w/2,hinten=F-h.d,o0=h.h+.24;
  flach(-25,-25,25,25,G0+.01,h.id=='wohnung'||h.id=='loft'?'#8fa06a':h.id=='wagen'?'#7f9450':'#5f9a42',M.GRAS);flach(h.hx-1.3,F,h.hx+1.3,29.6,G0+.03,'#c9bda4');flach(h.gx-h.gw/2,F-h.gd,h.gx+h.gw/2,14,G0+.028,'#9a9690');flach(8,14,16,29.6,G0+.028,'#9a9690');
  innen(k,h.hx,F-h.d/2,h.w,h.d,h.h,{wand:h.wand,boden:h.boden,innen:h.innen,tuer:T,lampen:h.w>16?4:2,dach:h.id=='strand'?'#cfcac0':'#5a5650',rahmen:h.p>5e4?'#22262c':'#efe8da',fliese:h.id=='villa'?'#c4bba8':null},(k,X,Z)=>moebel(k,h,X,Z));
  // Aufbau über dem Raum
  if(h.id=='wagen'){b.box(h.hx,1,F+.02,h.w-.1,.24,.06,'#c8642a').box(h.hx,.1,F-h.d/2,h.w-.6,.3,h.d+.1,'#3a3d42');for(const s of[1,-1])for(const z of[F+.12,hinten-.12])b.cyl(h.hx+s*2.9,.45,z,.4,.4,.2,'#1b1b1e',0,16,'x');b.box(R+1,.45,F-h.d/2,2,.12,.14,'#555').cyl(h.hx-3,h.h+.8,hinten+1,.12,.12,1.2,'#777',M.METALL,8);
    b.poly([[L+.2,3.1,F+.05],[h.hx-1.6,3.1,F+.05],[h.hx-1.6,2.6,F+2.4],[L+.2,2.6,F+2.4]],'#d8742a').poly([[L+.2,3.08,F+.05],[L+.2,2.58,F+2.4],[h.hx-1.6,2.58,F+2.4],[h.hx-1.6,3.08,F+.05]],'#b85a1c');for(const x of[L+.3,h.hx-1.7])b.cyl(x,1.4,F+2.35,.04,.04,2.5,'#ddd',M.METALL,6);b.cyl(L+1.8,.75,F+1.6,.5,.5,.06,'#f4f1e8',0,14).cyl(L+1.8,.45,F+1.6,.05,.05,.6,'#888',0,8)}
  else if(h.id=='wohnung'){k.fas(L-5.5,F-h.d/2,11,h.d,G0,h.h+.24,h.wand,{uw:2.8,keinRand:1});k.fas(h.hx-5.5,F-h.d/2,h.w+11,h.d,o0,o0+9.9,h.wand,{uw:2.8,dach:'#5a5650'});b.box(h.hx-5.5,o0,F-h.d/2,h.w+11.3,.26,h.d+.3,'#e6dfd0');for(let l=0;l<3;l++)for(const x of[-16,-10.5,-5,.5]){b.box(x,o0+.35+l*3.3,F+.55,2.6,.14,1.1,'#d8d2c4').box(x,o0+1.3+l*3.3,F+1.08,2.6,.06,.06,'#2c2f33');for(let i=0;i<9;i++)b.box(x-1.24+i*.31,o0+.85+l*3.3,F+1.08,.04,.9,.04,'#2c2f33')}}
  else if(h.id=='reihe'){k.fas(h.hx,F-h.d/2,h.w,h.d,o0,o0+3,h.wand,{uw:2.6,keinRand:1});k.sattel(h.hx,F-h.d/2,h.w,h.d,o0+3,3.4,'#5a4238',.4,h.wand);const x=h.hx-h.w;k.fas(x,F-h.d/2,h.w-.02,h.d,G0,o0+3,'#d8c8a4',{uw:2.6,keinRand:1});k.sattel(x,F-h.d/2,h.w-.02,h.d,o0+3,3.4,'#7a3f30',.4,'#d8c8a4');b.box(x,1.35,F+.06,1.2,2.4,.1,'#2a4a3a');b.box(h.hx+3.5,o0+6.4,F-7,.8,2.4,.8,'#7a4a3a');k.zaun(-24,20,h.hx-1.8,20);k.zaun(h.hx+1.8,20,7,20)}
  else if(h.id=='loft'){k.fas(h.hx,F-h.d/2,h.w,h.d,o0,o0+8,h.wand,{uw:3.6,vh:4,dach:'#44474c'});for(let i=0;i<=4;i++)b.box(L+.3+i*(h.w-.6)/4,(o0+8)/2,F+.14,.5,o0+8,.34,'#6f3a2c');b.box(h.hx,o0,F+.16,h.w+.4,.4,.5,'#2a2c30').box(h.hx,3.5,F+1.1,4.4,.16,2.2,'#2a2c30');b.cyl(h.hx-5,o0+10.6,F-8,1.7,1.7,3,'#7a5a3c',0,14).cyl(h.hx-5,o0+12.6,F-8,1.9,.1,1.1,'#4a4d52',0,14)}
  else if(h.id=='strand'){k.fas(h.hx-3,F-h.d/2-1.5,h.w-7,h.d-3,o0,o0+3.4,'#ffffff',{uw:3.4,dach:'#cfcac0',rh:.3});b.box(h.hx,o0+.1,F+1,h.w+1,.24,2.6,'#b8885a');for(const s of[1,-1])b.box(h.hx+s*(h.w/2),2.1,F+2,.2,4.1,.2,'#b8885a');for(let i=0;i<20;i++)b.box(h.hx-2.5+i*.6,o0+.75,F+1.9,.05,1,.05,'#f4f1e8');b.box(h.hx+3.2,o0+1.28,F+1.9,11.6,.08,.1,'#b8885a');flach(L,F,R,F+3,G0+.034,'#c89a68',0)}
  else{k.fas(h.hx,F-h.d/2-.8,h.w-3,h.d-3.4,o0,o0+4,h.wand,{uw:3.6,vh:3.9,dach:'#b9bdbb',rh:.35});b.box(h.hx,o0+.1,F+.8,h.w+1.4,.3,3,'#fbf6ea');for(const x of[-9,-4,4,9]){b.cyl(h.hx+x,2.35,F+1.9,.26,.32,4.4,'#fbf6ea',0,16);k.kol(h.hx+x-.3,F+1.6,h.hx+x+.3,F+2.2,0,4)}b.box(h.hx,o0+1.2,F+2.1,h.w+.8,.1,.12,'#d8b04a',M.METALL);for(let i=0;i<40;i++)b.box(h.hx-12+i*.615,o0+.7,F+2.1,.06,1,.06,'#fbf6ea');for(const s of[1,-1])b.cyl(h.hx+s*2,.75,F+3,.45,.32,.9,'#e6dfd0',0,14).ball(h.hx+s*2,1.6,F+3,.6,.6,.6,'#3a7238',M.LAUB,9)}
  // Garage oder Unterstand
  {const x0=h.gx-h.gw/2,x1=h.gx+h.gw/2,z0=F-h.gd,H=3.1,c=h.id=='wagen'?'#8a6a48':h.wand;if(h.id=='wagen'){for(const x of[x0+.1,x1-.1])for(const z of[z0+.2,F-.1]){b.box(x,H/2,z,.16,H,.16,c);k.kol(x-.1,z-.1,x+.1,z+.1,0,H)}b.box(h.gx,H+.05,F-h.gd/2,h.gw+.5,.12,h.gd+.4,'#8d9398',M.METALL)}
    else{const wa=(a,e,f,g)=>{b.box((a+f)/2,H/2+.05,(e+g)/2,f-a,H-.1,g-e,c);k.kol(a,e,f,g,0,H+.3)};wa(x0,z0,x1,z0+.25);wa(x0,z0,x0+.25,F);wa(x1-.25,z0,x1,F);for(let i=1;i<h.s;i++)wa(x0+.3+i*SP-.14,F-.3,x0+.3+i*SP+.14,F);b.box(h.gx,H-.02,F-.15,h.gw,.56,.3,c).box(h.gx,H+.36,F-h.gd/2,h.gw+.3,.24,h.gd+.3,'#5a5d62').box(h.gx,H/2,z0+.27,h.gw-.5,H-.2,.03,'#d8d4ca');k.kol(x0,z0,x1,F,H,H+.5);b.box(h.gx,2.95,F-h.gd/2,.25,.08,h.gd*.6,'#fff2d8',M.LEUCHT);const[a,q]=k.w(h.gx,F-h.gd/2);W.lichter.push([a,2.7,q,Math.max(h.gw,h.gd)*.8,1.6,1.5,1.3,1]);
      if(h.tune){b.box(x0+.6,.6,z0+.62,1.6,.9,.55,'#b8302a',M.LACK,{ch:.04});for(let i=0;i<3;i++)b.box(x0+.6,.4+i*.26,z0+.91,1.4,.03,.03,'#ddd',M.METALL)}}
    h.kt=h.id=='wagen'?null:k.kol(x0,F-.25,x1,F-.05,0,2.9);h.ks=[];for(let n=0;n<h.pl;n++){const[x,z]=stell(h,n);b.box(x-SP/2+.12,G0+.04,z,.1,.01,RT-1,'#e8e6dc');h.ks.push(k.kol(x-.95,z-2.2,x+.95,z+2.2,0,1.4))}}
  h.kh=k.kol(h.hx-T,F-.25,h.hx+T,F-.05,0,3.1);
  if(h.pool){const x=h.hx-3.5,z=17,w=h.id=='villa'?12:8;b.box(x,G0+.05,z,w+2.6,.1,8,'#eee6d2').box(x,G0+.11,z,w,.04,5,'#35b4d8',M.WASSER);for(const s of[1,-1])b.box(x,G0+.14,z+s*2.6,w+.4,.12,.3,'#fffdf4').box(x+s*(w/2+.1),G0+.14,z,.3,.12,5.4,'#fffdf4');for(let i=0;i<3;i++)b.box(x-3+i*2.4,.5,z+4.4,.8,.16,1.7,'#fff7e6',0,{ch:.05}).box(x-3+i*2.4,.72,z+5.1,.8,.5,.14,'#fff7e6',0,{rx:.5})}
  // Briefkasten, Hecken, Bäume
  b.box(h.hx+2.2,.7,F+3.4,.08,1.1,.08,'#555').box(h.hx+2.2,1.35,F+3.4,.4,.34,.5,'#2f6a94',M.LACK,{ch:.06});k.hecke(-24.4,0,.8,48,1.4);k.hecke(24.4,0,.8,48,1.4);k.hecke(0,-24.4,48,.8,1.4);
  const palme=h.id=='strand'||h.id=='loft'||h.id=='villa'?3:0;for(const[x,z]of[[-21,-20],[-8,-20],[6,-21],[20,-19],[21,8],[21,20],[-22,22]])k.baum(x,z,palme)})}
for(const a of ARTEN_H)BLOCK[a.c]=k=>baue(k,HAEUSER.find(h=>h.c==a.c&&hyp(h.x-k.t[0],h.z-k.t[1])<20));
// ---------- Besitz ----------
let besuch=null,drinT=0,ausw=null;
const akte=()=>G.me?.stat.haus,mein=()=>{const s=akte();if(!s)return null;const nr=ausw?.id==s.id?ausw.nr:s.nr||0;return HAEUSER.find(h=>h.id==s.id&&h.nr==nr)||HAEUSER.find(h=>h.id==s.id)||null},ist=h=>mein()==h,darfRein=h=>ist(h)||besuch==h;
// ---------- Nachbarn: wer wohnt in dieser Stadt wo? ----------
// Ereignis k:'haus': jeder meldet Haus, Garage und Möbel. s.haus={h,s:seit wann in der Stadt,f:Familie,g,d}. Wer länger da ist, behält sein Haus
let seit=null,meldT=0,alteM='';const fam=()=>G.famId?.()||'',leute=h=>[...G.spieler.values()].filter(s=>s.haus?.h==h&&!(fam()&&s.haus.f==fam())),frueher=(a,ai,b,bi)=>{const d=((a-b+43200)%86400+86400)%86400-43200;return Math.abs(d)>.01?d<0:ai<bi};
export const bewohner=h=>leute(h)[0]||null;const nameVon=s=>s.haus.f&&s.haus.fn||s.name;
function melde(zwang){if(!G.netz||!G.spieler.size)return;seit??=performance.now()/1000+G.uhrD;const h=mein(),s=akte(),t=G.me.stat.tuning||{},o={id:h?.id||'',nr:h?.nr||0,s:+seit.toFixed(2),f:fam(),fn:G.famName?.()||'',g:h?drinnen(s).slice(0,6).map(k=>[k,t[k]?.co||CARS[k].f[0],t[k]?.s||0,t[k]?.fe||0,t[k]?.u||0]):[],d:h&&s.deko||{}},q=JSON.stringify(o);if(!zwang&&q==alteM)return;alteM=q;meldT=20;G.netz.ev({k:'haus',...o})}
function pruefe(){const s=akte(),h=mein();if(!h||!G.spieler.size||seit==null)return;let S=seit,I=G.pid,chef=null;if(fam())for(const o of G.spieler.values())if(o.haus?.f==fam()&&o.haus.h&&frueher(o.haus.s,o.id,S,I)){S=o.haus.s;I=o.id;chef=o}
  const wohin=q=>{if(q==h)return;const war=imHaus(h,G.me);ausw={id:s.id,nr:q.nr};if(war&&!G.me.car){const p=heim(h);G.me.x=p.x;G.me.z=p.z}besuch=null;melde(1);if(!chef){const w=nameVon(leute(h)[0]);setTimeout(()=>sag(`Dein Zuhause steht hier in ${q.ort}`,`In ${h.ort} wohnt schon ${w}. Es ist alles da, nur an einem anderen Ort.`,7),performance.now()/1000+G.uhrD-seit<6?6000:0)}} // nicht über die Begrüßung;
  if(chef&&chef.haus.h.id==h.id)return wohin(chef.haus.h);
  if(!leute(h).some(o=>frueher(o.haus.s,o.id,S,I)))return;const frei=HAEUSER.filter(q=>q.id==h.id&&!leute(q).length);if(frei.length)wohin(frei[0])}
G.hausEv=(m,s)=>{if(m.a=='ding'){const h=mein();if(!h)return;G.ton?.tor?.();G.hud.nachricht(`${s.name} klingelt bei dir`);if(m.to===G.pid&&hyp(h.x-G.me.x,h.z-G.me.z)<32)G.netz.ev({k:'haus',a:'rein',to:s.id});return}
  if(m.a=='rein'){if(s.haus?.h&&hyp(s.haus.h.x-G.me.x,s.haus.h.z-G.me.z)<40){besuch=s.haus.h;sag(s.name+' macht auf','Komm rein!',2.5)}return}
  const neu=!s.haus,h=HAEUSER.find(h=>h.id==m.id&&h.nr==m.nr)||null,n=(v,b)=>Math.min(b,Math.max(0,v|0));if(!Number.isFinite(m.s))return;
  s.haus={h,s:m.s,f:typeof m.f=='string'&&/^[A-Z0-9]{4,12}$/.test(m.f)?m.f:'',fn:String(m.fn||'').slice(0,20),g:(Array.isArray(m.g)?m.g:[]).filter(q=>Array.isArray(q)&&Object.hasOwn(CARS,q[0])&&/^#[0-9a-f]{6}$/i.test(q[1])).slice(0,6).map(q=>({k:q[0],co:q[1],s:n(q[2],3),fe:n(q[3],5),u:n(q[4],6)})),d:m.d&&typeof m.d=='object'&&!Array.isArray(m.d)?Object.fromEntries(Object.entries(m.d).slice(0,8).filter(([k,v])=>/^\d$/.test(k)&&typeof v=='string')):{}};if(neu)melde(1);pruefe()};
{const alt=G.zeigLook;G.zeigLook=()=>{alt?.();melde(1)}}
// Bewohnte Häuser mit Möbeln, für leben.js
export const wohnungen=()=>{const h=mein(),L=h?[{h,d:akte().deko}]:[];for(const s of G.spieler.values())if(s.haus?.h&&s.haus.h!=h&&!L.some(q=>q.h==s.haus.h))L.push({h:s.haus.h,d:s.haus.d});return L};
export const eigenesHaus=mein;
// Punkt vor der eigenen Haustür (oder null), Blick zur Straße
export function heim(h=mein()){if(!h)return null;const[x,z]=welt(h,h.hx,F+2.2);return{x,z,y:G0,h:h.rot?Math.PI:0}}
const imHaus=(h,o)=>{const[x,z]=lokal(h,o);return Math.abs(x-h.hx)<h.w/2-.2&&z<F-.2&&z>F-h.d+.2&&(o.y||0)<3};
G.heim=heim;G.haeuser=()=>{const s=akte(),alt=mein();return HAEUSER.map(h=>{const e=alt==h,q=heim(h),w=!e&&bewohner(h);if(w)return{x:q.x,z:q.z,n:'Zuhause von '+nameVon(w),d:'Klingel doch mal',eigen:false,preis:''};return{x:q.x,z:q.z,n:e?'Dein Zuhause: '+h.n:h.n,d:e?h.i:`${euro(h.p)}${alt?`, dein altes Haus wird mit ${euro(alt.p*ANTEIL)} angerechnet`:''}. ${h.i}`,eigen:e,preis:e?'':euro(h.p)}})};
const sag=(a,b,s=3.5)=>G.hud.meldung(a,b,s);
export function kaufe(h){const m=G.me,alt=akte(),autos=m.stat.autos||(m.stat.autos=['limousine']);const draussen=[...G.cars.values()].filter(c=>c.eigen).map(c=>c.kind);const g=[...(alt?.g||[]),...autos].filter((a,i,A)=>A.indexOf(a)==i&&CARS[a]&&!draussen.includes(a)&&geht(a)&&!schrott(a)).slice(0,h.pl);ausw=null;m.stat.haus={id:h.id,nr:h.nr,g,kasse:alt?.kasse||0,hat:alt?.hat||[]};besuch=null;melde(1);G.ton?.jubel?.();G.hud.zu();sag(h.n+' gehört dir!',alt?'Deine Sachen sind schon umgezogen.':'Die Tür ist offen. Drinnen warten Bett, Schrank und Küche.',5)}
function kaufMenue(h){G.hud.menue(h.n+' in '+h.ort,`${h.i}.${h.geld?` Bringt ${euro(h.geld)} je Spieltag.`:''} Bett, Küche und Versteck vor der Polizei inklusive.`,()=>{const alt=mein(),re=alt?alt.p*ANTEIL:0,p=h.p-re;return[
  {id:'h-kauf',kinder:true,n:alt?'Umziehen':'Kaufen',p:Math.max(0,p),gratis:p<=0?'Du bekommst '+euro(-p):'',i:alt?`${euro(h.p)}, ${alt.n} wird mit ${euro(re)} angerechnet`:`${h.pl} ${h.pl==1?'Stellplatz':'Stellplätze'}`,mal:cv=>male(cv,h),f:()=>{if(p<0)G.geld(-p);kaufe(h)}},
  {id:'h-schau',kinder:true,n:'Besichtigen',p:0,gratis:'Kostenlos',i:'Die Tür geht auf, schau dich um',mal:cv=>male(cv,h,1),f:()=>{besuch=h;G.hud.zu();sag('Besichtigung','Die Tür ist offen. Kaufen kannst du es draußen vor der Tür.')}}]})}
// Kleines Bild fürs Menü: Größe und Farbe wie das echte Haus
function male(cv,h,tuer){const g=cv.getContext('2d'),w=cv.width,H=cv.height,n=HAEUSER.indexOf(h),B=70+n*18,o=[0,34,20,30,18,24][n],x=w/2-B/2-20,y=H-14;g.clearRect(0,0,w,H);g.fillStyle='#5f9a42';g.fillRect(20,y,w-40,5);g.fillStyle=h.wand;g.fillRect(x,y-34-o,B,34+o);g.fillRect(x+B+6,y-24,22+h.s*9,24);g.fillStyle='#4a3a34';if(n==2){g.beginPath();g.moveTo(x-6,y-34-o);g.lineTo(x+B/2,y-58-o);g.lineTo(x+B+6,y-34-o);g.fill()}else g.fillRect(x-4,y-38-o,B+8,5);g.fillStyle='#e8e4da';g.fillRect(x+B+11,y-18,12+h.s*9,18);g.fillStyle=tuer?'#ffe08a':'#3a2a20';g.fillRect(x+B/2-7,y-24,14,24);g.fillStyle='#ffe9a8';for(let r=0;r<(o>15?2:1);r++)for(let i=0;i<3+n;i++){const X=x+8+i*(B-16)/(3+n);if(r||Math.abs(X+5-x-B/2)>14)g.fillRect(X,y-27-r*24,9,11)}}
// ---------- Im Haus ----------
const stunde=()=>((G.uhr/TAG*24)+15.5)%24;
function schlafe(ziel){const m=G.me;m.hp=100;if(ziel!=null&&!G.netz)G.uhrV=(G.uhrV||0)+((ziel-stunde()+24)%24)/24*TAG;G.hud.zu?.();G.ton?.tor?.();sag(ziel==null||G.netz?'Ausgeruht':ziel<12?'Guten Morgen':'Guten Abend','Du bist wieder topfit.')}
function bett(){if(G.sterne)return sag('Jetzt nicht','Mit der Polizei vor der Tür schläft niemand.');if(G.netz)return schlafe(null);const t=(id,n,i,z)=>({id,kinder:true,n,i,p:0,gratis:'Schlafen',mal:cv=>{const g=cv.getContext('2d'),w=cv.width,H=cv.height;g.fillStyle=z==7?'#f0a860':z?'#2a3a6a':'#4a6a7a';g.fillRect(0,0,w,H);g.fillStyle=z==7?'#fff0b0':'#f4f0e0';g.beginPath();g.arc(w/2,z==7?H-20:H/2,26,0,7);g.fill();if(z!=7){g.fillStyle=z?'#2a3a6a':'#4a6a7a';g.beginPath();g.arc(w/2+12,H/2-6,22,0,7);g.fill()}},f:()=>schlafe(z)});G.hud.menue('Schlafen','Danach bist du wieder ganz gesund.',()=>[t('s-m','Bis zum Morgen','Aufwachen um 7 Uhr',7),t('s-a','Bis zum Abend','Aufwachen um 20 Uhr',20),t('s-k','Kurz hinlegen','Die Uhr bleibt, wie sie ist',null)])}
const schrank=()=>G.hud.menue('Kleiderschrank','Umziehen kostet zu Hause nichts und hilft, wenn die Polizei dich sucht.',()=>KLEIDER().map(a=>({...a,p:0,gratis:'Anziehen'})));
let tvAn=0,tvN=0;const fernsehen=()=>{tvAn=G.t+40;const top=topHeute().map(q=>CARS[q[1]].n).join(' und '),N=[['Nachrichten',`In der Goldküste steht heute: ${top}.`],['Wetterbericht',G.regen>.2?'Es bleibt nass. Fahr vorsichtig.':'Trocken und freundlich, gutes Ausflugswetter.'],['Ratgeber','Neue Kleidung und eine neue Autofarbe machen es der Polizei schwer.'],['Reisemagazin','Heute: der Freizeitpark Fantasia im Südland.']];sag(...N[tvN++%N.length],5)};
function klavier(){const c=G.ton?.ctx;if(c){const L=pick([[60,62,64,65,67,67,69,69,69,69,67],[64,64,65,67,67,65,64,62,60,60,62,64,64,62,62],[60,64,67,72,67,64,60,65,69,72,69,65,60]]),v=+(document.getElementById('lautst')?.value||.7)*.16;L.forEach((n,i)=>{const t=c.currentTime+.05+i*.3,g=c.createGain();g.connect(c.destination);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0004,t+1.1);for(const[k,a]of[[1,'triangle'],[2,'sine']]){const o=c.createOscillator();o.type=a;o.frequency.value=440*2**((n-69)/12)*k;o.connect(g);o.start(t);o.stop(t+1.15)}})}sag('Am Klavier','Das klingt schon richtig gut.',2.5)}
// ---------- Garage ----------
function geht(k){const d=CARS[k];return!!d&&!d.flug&&!d.boot&&k!='panzer'&&modell(k).L<6.3}
const draussen=k=>[...G.cars.values()].some(c=>c.own&&c.eigen&&c.kind==k),drinnen=s=>(s.g||=[]).filter(k=>CARS[k]&&!draussen(k)&&!G.famDraussen?.(k));
function parke(s,h,k){s.g=drinnen(s).filter(q=>q!=k);while(s.g.length>=h.pl)s.g.shift();s.g.push(k);flicken(k)}
function abstellen(h){const m=G.me,c=m.car,s=akte();if(!c)return;const k=c.kind;c.drv=null;m.car=null;G.cars.delete(c.id);parke(s,h,k);const[x,z]=welt(h,h.gx-h.gw/2-1,F+1.4);m.x=x;m.z=z;m.y=G0;G.ton?.tuer(x,z);G.hud.zu();sag(CARS[k].n,'steht in der Garage und ist wieder heil.')}
function garageAuto(h){const c=G.me.car;c.vx=c.vz=0;G.hud.menue('Deine Garage',h.tune==2?'Volle Werkstatt: abstellen, reparieren, umbauen.':h.tune?'Abstellen, reparieren, lackieren.':'Abstellen und kostenlos reparieren.',()=>{const c=G.me.car,L=[];if(!c)return L;const da=c.hp<c.max*.98||c.dm;
  if(c.eigen)L.push({id:'g-ab',kinder:true,n:'Abstellen',p:0,gratis:'Einparken',aus:!geht(c.kind),i:geht(c.kind)?`${drinnen(akte()).length} von ${h.pl} Plätzen belegt`:'Der Wagen ist zu lang für die Garage',car:c.kind,farbe:c.color,f:()=>abstellen(h)});
  L.push({id:'g-heil',kinder:true,n:'Reparieren',p:0,gratis:da?'Kostenlos':'Alles heil',aus:!da,i:'Beulen raus, alles wie neu',car:c.kind,farbe:c.color,f:()=>{if(G.sterne&&G.gesehen)return sag('Nicht jetzt','Die Polizei sieht zu.');frisch(c);G.ton?.tor?.()}});
  if(h.tune&&c.eigen)L.push({id:'g-tun',kinder:true,n:h.tune==2?'Umbauen':'Lack und Aussehen',p:0,gratis:'Ansehen',i:h.tune==2?'Motor, Reifen, Rahmen, Nitro und Aussehen':'Farbe, Spoiler, Felgen, Unterlicht',car:c.kind,farbe:c.color,f:()=>werkstatt(h.tune==2)});return L})}
function garageFuss(h){G.hud.menue('Deine Garage',`Platz für ${h.pl} ${h.pl==1?'Auto':'Autos'}. Alle anderen eigenen Autos kannst du herbringen lassen.`,()=>{const s=akte(),in_=drinnen(s),my=(G.me.stat.autos||['limousine']).filter(k=>CARS[k]&&!in_.includes(k)&&geht(k)),farbe=k=>G.me.stat.tuning?.[k]?.co;return[
  ...in_.map(k=>({id:'g-'+k,kinder:true,n:CARS[k].n,car:k,farbe:farbe(k),p:0,gratis:'Rausfahren',i:'Steht in der Garage',f:()=>{const[x,z]=welt(h,h.gx,F+5);bringe(k,x,z,h.rot?Math.PI:0);s.g=s.g.filter(q=>q!=k);G.hud.zu();sag(CARS[k].n,'steht vor der Garage.')}})),
  ...my.map(k=>({id:'g-'+k,kinder:true,n:CARS[k].n,car:k,farbe:farbe(k),p:schrott(k)?kosten(k):0,gratis:schrott(k)?'':'Herbringen',aus:G.me.car?.kind==k||!!G.famBelegt?.(k),i:G.famBelegt?.(k)?G.famBelegt(k)+' fährt gerade damit':schrott(k)?'Schrott, wird erst repariert':in_.length>=h.pl?'Tauscht mit dem ältesten Platz':'Stellt ihn in die Garage',f:()=>{for(const c of[...G.cars.values()])if(c.own&&c.eigen&&c.kind==k)G.cars.delete(c.id);G.famHol?.(k);parke(s,h,k)}}))]})}
// ---------- Angebote (Taste E) ----------
ANGEBOTE.push(()=>{const m=G.me,s=akte();for(const h of HAEUSER){if(Math.abs(h.x-m.x)>30||Math.abs(h.z-m.z)>30)continue;const[x,z]=lokal(h,m),e=ist(h),A=(t,f,o)=>({t,f,kinder:true,...o});
  if(m.car){const v=hyp(m.car.vx,m.car.vz);return e&&v<2.5&&Math.abs(x-h.gx)<h.gw/2+.5&&z<F+7&&z>F-h.gd&&!CARS[m.car.kind].flug&&m.car.kind!='panzer'?A(`${CARS[m.car.kind].n}: in die Garage`,()=>garageAuto(h),{j:1}):null}
  if(!e&&leute(h).length){const w=leute(h)[0];if(h.auf<.3&&Math.abs(x-h.hx)<2.2&&z>F-.1&&z<F+3)return A(`Bei ${nameVon(w)} klingeln`,()=>{G.ton?.klick?.();for(const o of leute(h))G.netz?.ev({k:'haus',a:'ding',to:o.id});sag('Ding, dong!',leute(h).some(o=>o.da&&hyp(o.x-h.x,o.z-h.z)<32)?'':'Es ist gerade niemand zu Hause.',2.5)});return null}
  if(!e){if(Math.abs(x-h.hx)<2.2&&z>F-.1&&z<F+3)return A(`${h.n} ansehen (${euro(h.p)})`,()=>kaufMenue(h));return null}
  if(Math.abs(x-h.gx)<h.gw/2&&z<F+1.3&&z>F-h.gd)return A('Garage öffnen',()=>garageFuss(h));
  if(s.kasse>=1&&hyp(x-h.hx-2.2,z-F-3.4)<1.6)return A(`Einnahmen abholen (${euro(Math.floor(s.kasse))})`,()=>{const g=Math.floor(s.kasse);s.kasse=0;G.geld(g);G.ton?.kasse?.();sag('Einnahmen',`+${euro(g)} aus der Vermietung.`)});
  if(h.pool&&hyp(Math.max(0,Math.abs(x-h.hx+3.5)-(h.id=='villa'?6:4)),Math.max(0,Math.abs(z-17)-2.5))<1.3)return A('Im Pool abkühlen',()=>{m.hp=100;G.ton?.platsch?.();sag('Herrlich','Du fühlst dich wie neu.',2.5)},{halt:1.5});
  if(!imHaus(h,m))return null;const X=x-h.hx,Z=z-F+h.d/2,nah=Object.entries(h.o).filter(q=>q[1]).map(([k,q])=>[hyp(q[0]-X,q[1]-Z),k]).sort((a,b)=>a[0]-b[0])[0];if(nah[0]>1.35)return null;
  return{bett:()=>A('Schlafen',bett),schrank:()=>A('Kleiderschrank öffnen',schrank),kueche:()=>A('Etwas kochen',()=>{m.hp=100;sag('Guten Appetit','Selbst gekocht schmeckt es am besten.',2.5)},{halt:2}),tv:()=>A('Fernsehen',fernsehen),klavier:()=>A('Klavier spielen',klavier)}[nah[1]]()}return null});
// ---------- Türen, Einnahmen, Versteck ----------
const setz=(c,zu,y=3.1)=>{if(c){c.y0=zu?0:-50;c.y1=zu?y:-50}};
IMMER.push(dt=>{const m=G.me,s=akte(),e=mein();if(G.netz)seit??=performance.now()/1000+G.uhrD;if(G.netz&&G.spieler.size){if((meldT-=dt)<0){melde(1);pruefe()}else if((G.t*2|0)!=((G.t-dt)*2|0))melde()}if(besuch&&hyp(besuch.x-m.x,besuch.z-m.z)>45)besuch=null;
  if(s&&e?.geld)s.kasse=Math.min(e.geld*2,(s.kasse||0)+e.geld*dt/TAG/(G.famTeil||1));
  for(const h of HAEUSER){if(Math.abs(h.x-m.x)>90||Math.abs(h.z-m.z)>90)continue;const L=leute(h).filter(o=>o.da&&!o.car).map(o=>lokal(h,o)),LA=leute(h).filter(o=>o.da).map(o=>lokal(h,o)),offen=L.some(q=>hyp(q[0]-h.hx,q[1]-F)<3.6),auf=darfRein(h)||offen,[x,z]=lokal(h,m);setz(h.kh,!auf);setz(h.kt,!ist(h)&&h.tor<.6,2.9);const g=ist(h)?drinnen(s):bewohner(h)?.haus.g||[];(h.ks||[]).forEach((c,i)=>setz(c,!!g[i],1.4));const zu=(a,z1,r)=>hyp(x-a,z-z1)<r;h.auf=cl(h.auf+(offen||auf&&zu(h.hx,F,3.6)?dt:-dt)*2.4,0,1);const ga=(x,z)=>Math.abs(x-h.gx)<h.gw/2+3&&z<F+13&&z>F-h.gd-1;h.tor=cl(h.tor+(ist(h)&&ga(x,z)||LA.some(q=>ga(...q))?dt:-dt)*1.4,0,1)}
  // Versteck: nur drinnen, ohne Sichtkontakt und erst, wenn die Polizei einen kurz aus den Augen verloren hat
  if(e&&G.sterne&&!m.car&&!m.tot&&imHaus(e,m)&&!G.gesehen&&G.unge>4){G.abT+=dt*2;if(!drinT){drinT=1;sag('Untergetaucht','Zu Hause vergisst dich die Polizei dreimal so schnell.')}}else if(!G.sterne||!e||!imHaus(e,m))drinT=0});
// ---------- Bewegliche Teile zeichnen ----------
const N=M4.id(),ME={},NS=new Map();
// Namensschild vor bewohnten Häusern
function namen(E,t){let m=NS.get(t);if(!m){const b=new MB();b.box(0,.8,0,.1,1.6,.1,'#efe8da').box(0,1.55,0,2,.5,.07,'#24506a',0,{ch:.03});for(const s of[1,-1])worte(b,t,0,1.55,s*.045,.26,'#fff6e4',{max:1.75,ry:s>0?0:Math.PI});m=E.mesh(b);NS.set(t,m)}return m}
function teile(E,h){if(ME[h.id])return ME[h.id];const q=ME[h.id]={},edel=h.p>5e4,f=edel?'#3a2418':'#7a4a2c';for(const s of[1,-1]){const b=new MB();b.box(-s*T/2,1.45,0,T-.04,2.9,.09,f,0,{ch:.02}).box(-s*T/2,1.9,0,T*.5,1.3,.11,GL,M.METALL).box(-s*(T-.16),1.25,0,.05,.5,.24,'#d8b04a',M.METALL);q['t'+s]=E.mesh(b)}
  {const b=new MB();b.box(0,-1.32,0,SP-.36,2.64,.08,edel?'#33373d':'#ece8de');for(let i=0;i<5;i++)b.box(0,-.3-i*.5,.05,SP-.5,.03,.03,edel?'#666c74':'#a8a49a');q.tor=E.mesh(b)}
  {const b=new MB();b.box(0,.8,0,.1,1.6,.1,'#efe8da').box(0,1.55,0,2,.5,.07,'#b8302a');decal(b,'zuverk',0,1.55,.045,1.9);decal(b,'zuverk',0,1.55,-.045,1.9,{ry:Math.PI});q.schild=E.mesh(b)}
  
  {const g=edel?2.6:h.id=='wagen'?.9:1.6,b=new MB();b.box(0,0,0,.02,g*.52,g*.94,'#8ac8f0',M.LEUCHT);q.tv=E.mesh(b,{noShadow:1})}return q}
for(const h of HAEUSER)LEBEN.push({x:h.x,z:h.z,r:130,zeichne(E){const q=teile(E,h),r=h.rot*Math.PI/2,s=akte(),setze=(m,x,y,z,ry=0,rx=0,...c)=>{const[a,b]=welt(h,x,z);M4.trs(N,a,y,b,r+ry,rx);E.add(m,N,...c)};
  for(const k of[1,-1])setze(q['t'+k],h.hx+k*T,G0,F-.15,k*h.auf*1.45);if(h.id!='wagen')for(let i=0;i<h.s;i++)setze(q.tor,h.gx+(i-(h.s-1)/2)*SP,2.84,F-.15,0,h.tor*1.5);
  const w=!ist(h)&&bewohner(h),fremd=w?w.haus.g:null;if(w)setze(namen(E,nameVon(w)),h.hx-3,G0,F+6.5);else if(!ist(h))setze(q.schild,h.hx-3,G0,F+6.5);else if(fam()&&G.netz)setze(namen(E,G.famName()),h.hx-3,G0,F+6.5);
  if(fremd&&(h.tor>.01||h.id=='wagen'))fremd.slice(0,h.pl).forEach((t,n)=>{const[x,z]=welt(h,...stell(h,n));drawCar({kind:t.k,x,y:G0,z,h:r,color:t.co,tu:t,W:modell(t.k).W,L:modell(t.k).L},hyp(x-G.cam.x,z-G.cam.z))});
  if(ist(h)){if(tvAn>G.t&&hyp(h.x-G.me.x,h.z-G.me.z)<40){const g=h.p>5e4?2.6:h.id=='wagen'?.9:1.6,l=.75+.25*Math.sin(G.t*7)*Math.sin(G.t*3.1);setze(q.tv,h.hx+h.w/2-.65,G0+.55+g*.3,F-h.d/2+h.tz,0,0,l,l,l)}
    // Autos in der eigenen Garage
    if(h.tor>.01||h.id=='wagen')drinnen(s).slice(0,h.pl).forEach((k,n)=>{const[x,z]=welt(h,...stell(h,n)),t=G.me.stat.tuning?.[k];drawCar({kind:k,x,y:G0,z,h:r,color:t?.co||CARS[k].f[0],tu:t,W:modell(k).W,L:modell(k).L},hyp(x-G.cam.x,z-G.cam.z))})}}});
