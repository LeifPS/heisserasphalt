// Gefängnisinsel Felsgrund vor der Ostküste von Asterburg: Haftzeit absitzen, arbeiten oder ausbrechen
import {MB,M4,MAT as M} from './engine.js';
import {decal,SCHILDER,WAFFEN} from './models.js';
import {G,cl,lerp,wd,hyp,rnd,look,dist} from './state.js';
import {W,EXTRA,kol,boden,hoehe,stoss,frei,aussen,GEF,inselRandG,G0} from './world.js';
import {neuerPed,geheZu} from './ki.js';
import {copSchuss} from './polizei.js';
SCHILDER.push(['jva','JVA FELSGRUND','#20303a','#fff',512,80],['jvaA','HAFTHAUS','#20303a','#ffd21a',256,64],['jvaK','KANTINE','#20303a','#ffd21a',256,64],['jvaW','WÄSCHEREI','#20303a','#ffd21a',256,64],['jvaV','VERWALTUNG','#20303a','#ffd21a',256,64],['jvaZ','KEIN ZUTRITT','#d8241c','#fff',256,64]);
const CX=GEF.x,CZ=GEF.z,ME=M.METALL,WX=62,WZ=52,ORANGE={oben:'#e8782a',unten:'#d86a20',rumpf:0},NACHT=()=>G.E?.env.night>.4;
// Haftdauer in Sekunden je Fahndungsstufe
const DAUER=[40,45,75,120,180,240];
// Meine Zelle: Erdgeschoss, Nordseite
const ZB=4,ZN=16,MEIN=6,zx=i=>-50+ZB*i+ZB/2,ZELLE={x:CX+zx(MEIN),z:CZ-43};
const P=(x,z)=>({x:CX+x,z:CZ+z});
let TUER={},me={};
EXTRA.push(E=>{
  const b=new MB(),in_=new MB(),B=(x,y,z,w,h,d,c,m=0,o)=>b.box(CX+x,y,CZ+z,w,h,d,c,m,o),K=(x0,z0,x1,z1,y0,y1)=>kol(CX+x0,CZ+z0,CX+x1,CZ+z1,y0,y1),fl=(x0,z0,x1,z1,y,c,m=M.ASPHALT)=>b.poly([[CX+x0,y,CZ+z0],[CX+x1,y,CZ+z0],[CX+x1,y,CZ+z1],[CX+x0,y,CZ+z1]],c,m),L=(x,y,z,r=13,s=1)=>W.lichter.push([CX+x,y,CZ+z,r,1.25*s,1.2*s,1.05*s]);
  // Insel: Wiese, Strand und Unterwasserhang folgen der Uferlinie
  {const O=[0,41,42,43.5,49,58,80],F=['#6f9a4a','#6f9a4a','#b9b070','#dcc896','#cdb584','#b8a47a'],n=96,R=O.map((o,k)=>Array.from({length:n+1},(_,i)=>{const a=i/n*6.2832,r=k?inselRandG(a)+o-42:Math.min((WX-.6)/Math.max(1e-6,Math.abs(Math.sin(a))),(WZ-.6)/Math.max(1e-6,Math.abs(Math.cos(a))));return[CX+Math.sin(a)*r,.15-Math.max(0,o-42)*.05,CZ+Math.cos(a)*r]}));const g=new MB();for(let k=0;k<O.length-1;k++)for(let i=0;i<n;i++){const q=[R[k][i],R[k+1][i],R[k+1][i+1],R[k][i+1]];g.poly(q,F[k],M.GRAS)}E.mesh(g,{stat:1,noShadow:1})}
  fl(-WX,-WZ,WX,WZ,.16,'#8f9089');fl(-WX-34,-5,-WX,5,.19,'#6c6d6f');
  // Außenmauer mit Stacheldraht, Tor nach Westen, Abflussgitter im Norden
  const mauer=(x0,z0,x1,z1)=>{const lx=x1-x0>z1-z0,l=lx?x1-x0:z1-z0,x=(x0+x1)/2,z=(z0+z1)/2;B(x,2.9,z,lx?l:.9,5.8,lx?.9:l,'#b9b6ac');B(x,5.9,z,lx?l:1.2,.25,lx?1.2:l,'#8f8c84');b.cyl(CX+x,6.45,CZ+z,.38,.38,l,'#9aa3a8',ME,7,lx?'x':'z');K(lx?x0:x-.45,lx?z-.45:z0,lx?x1:x+.45,lx?z+.45:z1,0,7)};
  mauer(-WX,-WZ,-49.2,-WZ);mauer(-46.8,-WZ,WX,-WZ);mauer(-WX,WZ,WX,WZ);mauer(WX,-WZ,WX,WZ);mauer(-WX,-WZ,-WX,-4);mauer(-WX,4,-WX,WZ);B(-48,4,-WZ,2.4,3.8,.9,'#b9b6ac');K(-49.2,-WZ-.45,-46.8,-WZ+.45,2.1,7);
  for(const s of[1,-1]){B(-WX,4.2,s*4.6,1.8,8.4,1.6,'#8f8c84');K(-WX-.9,s*4.6-.8,-WX+.9,s*4.6+.8,0,8.4)}B(-WX,7.7,0,1.6,1.4,8,'#8f8c84');decal(b,'jva',CX-WX-.85,7.7,CZ,7,{ry:-Math.PI/2,licht:1});L(-WX-4,6,0,20);L(-WX+5,6,0,18);
  // Wachtürme außen an den Ecken
  for(const[x,z]of[[-WX,-WZ],[WX,-WZ],[-WX,WZ],[WX,WZ]]){b.cyl(CX+x,5,CZ+z,1.9,1.7,10,'#a9a69c',0,10);B(x,10.2,z,6,.4,6,'#6d6b66');for(const s of[1,-1]){B(x+s*2.8,11,z,.2,1.2,5.8,'#6d6b66');B(x,11,z+s*2.8,5.8,1.2,.2,'#6d6b66');for(const t of[1,-1])B(x+s*2.7,12.2,z+t*2.7,.18,2.6,.18,'#4a5056')}B(x,13.6,z,6.6,.3,6.6,'#4a5056');B(x,13.3,z,1,.2,1,'#fff3d0',M.LAMPE);K(x-1.8,z-1.8,x+1.8,z+1.8,0,10);W.lichter.push([CX+x*.86,8,CZ+z*.86,34,1.5,1.45,1.25])}
  // Verbotene Streifen hinter dem Hafthaus
  const zaun=(x0,x1,z)=>{const l=x1-x0,x=(x0+x1)/2;B(x,1.7,z,l,3.4,.06,'#8a9499',ME);B(x,3.45,z,l,.12,.14,'#5a6268',ME);for(let i=0;i<=l/3;i++)B(x0+i*3,1.7,z,.12,3.4,.12,'#5a6268',ME);K(x0,z-.15,x1,z+.15,0,5);decal(b,'jvaZ',CX+x,2.2,CZ+z+.1,2)};
  zaun(-WX+.4,-50,-20);zaun(46,WX-.4,-20);
  // ---------- Gebäudehülle: Wände mit Lücken, Dach, Boden ----------
  const wand=(x0,z0,x1,z1,h,c,y0=0)=>{const lx=x1-x0>z1-z0,l=lx?x1-x0:z1-z0;B((x0+x1)/2,(y0+h)/2,(z0+z1)/2,lx?l:.4,h-y0,lx?.4:l,c);K(lx?x0:x0-.2,lx?z0-.2:z0,lx?x1:x1+.2,lx?z1+.2:z1,y0,h)};
  // Wand mit Türöffnungen T=[[Mitte,Breite]...] entlang x (q=0) oder z (q=1)
  const wandT=(q,f,a,e,h,c,T=[])=>{let s=a;const w=(u,v,y)=>v-u>.05&&(q?wand(f,u,f,v,h,c,y):wand(u,f,v,f,h,c,y));for(const[m,br]of T){w(s,m-br/2,0);w(m-br/2,m+br/2,2.7);s=m+br/2}w(s,e,0)};
  const haus=(x0,z0,x1,z1,h,c,bo,T)=>{fl(x0,z0,x1,z1,.18,bo,0);wandT(0,z0,x0,x1,h,c,T.n);wandT(0,z1,x0,x1,h,c,T.s);wandT(1,x0,z0,z1,h,c,T.w);wandT(1,x1,z0,z1,h,c,T.o);B((x0+x1)/2,h+.15,(z0+z1)/2,x1-x0+.8,.3,z1-z0+.8,'#6d6b66');K(x0-.4,z0-.4,x1+.4,z1+.4,h,h+.3)};
  // ---------- Hafthaus: zwei Etagen Zellen ----------
  const H=8,PUTZ='#c9c4b4';haus(-50,-46,14,-20,H,PUTZ,'#8d8f8a',{n:[[zx(MEIN),1.3]],s:[[zx(8),2.4]],o:[[-33,3]]});
  decal(b,'jvaA',CX+zx(8),3.5,CZ-19.75,4,{licht:1});
  const git=(x0,x1,z,y,tuer)=>{for(let x=x0+.15;x<x1;x+=.3)if(!tuer||x<tuer[0]||x>tuer[1])B(x,y+1.35,z,.06,2.7,.06,'#4a5258',ME);B((x0+x1)/2,y+2.72,z,x1-x0,.1,.12,'#4a5258',ME);if(tuer){K(x0,z-.08,tuer[0],z+.08,y,y+3);K(tuer[1],z-.08,x1,z+.08,y,y+3)}else K(x0,z-.08,x1,z+.08,y,y+3)};
  for(const s of[-1,1]){const vz=s<0?-41:-25,hz=s<0?-46:-20;
    for(let i=0;i<ZN;i++){const x0=-50+ZB*i,x=zx(i),gang=s>0&&i==8;
      for(const y of[.2,3.8]){if(gang&&y<1)continue;if(i)wand(x0,Math.min(vz,hz),x0,Math.max(vz,hz),y<1?3.6:7.6,'#b7b2a2',y<1?0:3.8);
        git(x0,x0+ZB,vz,y,y<1&&[x-.65,x+.65]);const z=(vz+hz)/2;B(x-1.35,y+.45,z,.9,.12,2.1,'#6a7278',ME);B(x-1.35,y+.58,z,.86,.16,2,'#d8d4c4');B(x-1.35,y+.72,z-.75,.6,.14,.4,'#f2efe6');B(x+1.3,y+.4,hz-s*.8,.5,.5,.6,'#cfd4d6',ME);B(x+1.35,y+1.1,hz-s*.5,.5,.18,.4,'#e6e8ea');B(x,y+2.62,z,1,.05,.25,'#fff3d0',M.LAMPE);K(x-1.8,z-1.05,x-.9,z+1.05,y,y+.62)}}
    // Decke des Erdgeschosses und Laufgang
    B(-18,3.7,(vz+hz)/2,64,.2,5,'#9a978c');K(-50,Math.min(vz,hz),14,Math.max(vz,hz),3.6,3.8);const g0=s<0?-41:-27;B(-18,3.7,g0+1,64,.2,2,'#7d8288',ME);K(-50,g0,14,g0+2,3.6,3.8);const ge=s<0?-39:-27,von=s<0?-46.5:-42.5;B((von+14)/2,4.85,ge,14-von,.06,.06,'#ffd21a',ME);for(let x=von;x<14;x+=2)B(x,4.3,ge,.06,1.1,.06,'#ffd21a',ME);K(von,ge-.06,14,ge+.06,3.8,4.9);if(s>0){B(-48,4.85,ge,4,.06,.06,'#ffd21a',ME);K(-50,ge-.06,-46.2,ge+.06,3.8,4.9)}}
  // Treppen: links zur Nordgalerie, daneben zur Südgalerie
  for(const[x0,x1,za,ze]of[[-49.8,-47,-31,-39],[-46,-43,-35,-27]])for(let i=0;i<13;i++){const t=(ze-za)/13,z=za+t*i,h=.15+.281*(i+1);B((x0+x1)/2,h-.08,z+t/2,x1-x0,.16,Math.abs(t)+.05,'#7d8288',ME);K(x0,Math.min(z,z+t),x1,Math.max(z,z+t),h-.3,h)}
  for(let x=-40;x<=8;x+=12){B(x,7.8,-33,5,.12,1.2,'#fff3d0',M.LAMPE);L(x,6.6,-33,15)}for(const x of[-30,-18,-6]){B(x,.95,-33,2.6,.12,1.1,'#8a6a48');B(x,.55,-33,.3,.7,.3,'#555');for(const s of[1,-1]){B(x,.65,-33+s*1.05,2.4,.1,.4,'#8a6a48');B(x,.4,-33+s*1.05,.2,.4,.2,'#555')}K(x-1.3,-33.6,x+1.3,-32.4,0,1)}
  // Poster in meiner Zelle verdeckt die lockere Wand
  // ---------- Kantine ----------
  haus(14.4,-46,46,-20,5,'#c4beaa','#9aa09a',{w:[[-33,3]],s:[[30,2.6]]});decal(b,'jvaK',CX+30,3.5,CZ-19.75,4,{licht:1});for(let i=0;i<3;i++)for(let j=0;j<2;j++){const x=22+i*8,z=-37+j*8;B(x,.95,z,4.6,.1,1.2,'#d8d4c4');B(x,.55,z,.2,.8,.8,'#6a7278',ME);for(const s of[1,-1])B(x,.6,z+s*1.1,4.4,.1,.4,'#4a7a8a');K(x-2.3,z-.6,x+2.3,z+.6,0,1)}B(30,.7,-43.6,22,1.1,1,'#cfd4d6',ME);B(30,1.28,-43.6,22.2,.08,1.2,'#e6e8ea',ME);K(19,-44.1,41,-43.1,0,1.3);for(let i=0;i<7;i++)B(21+i*3,1.42,-43.6,1.4,.2,.8,['#c8643a','#d8b03a','#6a9a4a','#e6ddca'][i%4]);for(const x of[22,38]){B(x,4.8,-33,3,.1,1,'#fff3d0',M.LAMPE);L(x,4,-33,14)}
  // ---------- Wäscherei ----------
  haus(20,18,50,44,5,'#b9c0bc','#8f9694',{n:[[36,2.6]]});decal(b,'jvaW',CX+36,3.5,CZ+17.75,4,{ry:Math.PI,licht:1});for(let i=0;i<8;i++){const x=23+i*3.3;B(x,.95,42.6,1.7,1.5,1.6,'#e6e8ea',ME,{ch:.05});b.cyl(CX+x,1,CZ+41.76,.5,.5,.06,'#39485a',ME,18,'z');B(x+.5,1.55,41.76,.3,.1,.05,'#7affa0',M.LAMPE)}K(21,41.8,49,43.6,0,1.8);for(const x of[26,36,45]){B(x,.85,31,3.4,.12,1.6,'#d8d4c4');B(x,.5,31,.3,.7,1,'#6a7278',ME);for(let q=0;q<4;q++)B(x-1+q*.7,1.03,31+(q&1?.2:-.2),.55,.25,.6,q&1?'#e8782a':'#f2efe6');K(x-1.7,30.2,x+1.7,31.8,0,1)}for(const x of[27,43]){B(x,4.8,30,3,.1,1,'#fff3d0',M.LAMPE);L(x,4,30,15)}
  // ---------- Verwaltung mit Asservatenkammer ----------
  haus(-50,18,-22,44,5,'#a9b0b4','#7f8a8f',{n:[[-36,1.6]]});decal(b,'jvaV',CX-36,3.5,CZ+17.75,4,{ry:Math.PI,licht:1});wandT(0,32,-50,-22,5,'#b9c0c2',[[-44,1.6]]);B(-30,.9,26,3.4,.1,1.5,'#6a4a30');B(-30,.5,26,3,.8,1.1,'#5a3a26');K(-31.7,25.2,-28.3,26.8,0,1);B(-30,1.3,26,.9,.6,.08,'#22262c');B(-23,1.4,24,.5,1.6,1.2,'#d8d4c4');B(-22.4,1.6,24,.2,.5,.4,'#ff4a3a',M.LAMPE);for(let i=0;i<9;i++)B(-47+i*2.6,1.25,43.2,2,2.1,1,i==4?'#c8443a':'#6f7f8a',ME,{ch:.03});K(-48,42.6,-24,43.8,0,2.4);for(const z of[25,38]){B(-36,4.8,z,3,.1,1,'#fff3d0',M.LAMPE);L(-36,4,z,14)}
  // ---------- Hof: Basketball, Hanteln, Bänke ----------
  fl(-14,-12,12,12,.185,'#a8573a');for(const[a,c,d,e]of[[-14,-12,12,-11.85],[-14,11.85,12,12],[-14,-12,-13.85,12],[11.85,-12,12,12],[-1.1,-12,-.95,12]])fl(a,c,d,e,.19,'#f4f0e6',0);for(const s of[1,-1]){B(-1+s*13.4,1.8,0,.16,3.4,.16,'#50585e',ME);B(-1+s*12.9,3.5,0,.1,1.1,1.7,'#f4f0e6');b.cyl(CX-1+s*12.5,3.15,CZ,.24,.24,.04,'#e8571c',ME,12);K(-1+s*13.4-.15,-.15,-1+s*13.4+.15,.15,0,4)}
  for(let i=0;i<3;i++){const z=-9+i*5;B(24,.55,z,1.9,.14,.45,'#2b2f36');B(24,.3,z,.2,.5,.35,'#555',ME);B(23.2,1.15,z,.06,.06,1.9,'#aab0b6',ME);for(const s of[1,-1]){B(23.2,.7,z+s*.6,.07,1,.07,'#555',ME);b.cyl(CX+23.2,1.15,CZ+z+s*.85,.28,.28,.12,'#1b1d21',0,14,'z')}K(22.9,z-.4,25,z+.4,0,.62)}for(const[x,z]of[[-30,-12],[-30,-6],[-30,8],[34,8],[42,8]]){B(x,.6,z,2.6,.1,.5,'#8a6a48');B(x,.35,z,2,.45,.12,'#666');K(x-1.3,z-.25,x+1.3,z+.25,0,.65)}
  for(const[x,z]of[[-40,0],[40,0],[-1,-16],[-1,16]]){B(x,3.4,z,.14,6.6,.14,'#50585e',ME);B(x,6.7,z,1,.14,.5,'#ffe9b0',M.LAMPE);K(x-.1,z-.1,x+.1,z+.1,0,6.7);L(x,6,z,20)}
  // ---------- Anleger und Landeplatz ----------
  {const x0=-WX-34;let l=0;while(aussen(CX+x0-l,CZ)<92&&l<80)l++;const n=Math.round(l/2)+3;for(let i=0;i<n;i++){B(x0-i*2,.45,0,1.95,.2,4,i&1?'#7d6040':'#8a6a48');if(i%2==0)for(const s of[1,-1])b.cyl(CX+x0-i*2,-.9,CZ+s*1.9,.17,.17,3.4,'#5a4632',0,7)}const e=x0-n*2+2;K(e-1,-2,x0+1,2,0,.55);W.liegen.push({n:'Felsgrund',x:CX+x0,z:CZ,ex:CX+e,ez:CZ,dx:-1,dz:0,l:x0-e,w:4});W.park.push({x:CX+e+6,z:CZ+4.2,y:-.75,h:-Math.PI/2,fest:'polizeiboot',zo:'boot'},{x:CX+e+6,z:CZ-3.9,y:-.75,h:-Math.PI/2,fest:'schnellboot',zo:'boot'});W.orte.gefSteg={x:CX+e+6,z:CZ}}
  b.cyl(CX-78,.19,CZ+34,8,8,.05,'#3f4144',M.ASPHALT,28);for(const q of[-1.6,1.6])B(-78+q,.24,34,.6,.03,5.4,'#f2f0e6');B(-78,.24,34,3,.03,.6,'#f2f0e6');W.park.push({x:CX-78,z:CZ+34,h:-Math.PI/2,fest:'heli'});
  E.mesh(b,{stat:1});W.orte.gefaengnis={x:CX,z:CZ};
  // Bewegliches: Zellentür, Tor, lockere Wand, Gitter
  let d=new MB();for(let i=-2;i<=2;i++)d.box(i*.28,1.35,0,.06,2.7,.06,'#4a5258',ME);d.box(0,1.3,0,1.3,.12,.1,'#4a5258',ME).box(0,2.65,0,1.3,.1,.1,'#4a5258',ME).box(.5,1.2,.05,.2,.3,.1,'#c8a83a',ME);me.zt=E.mesh(d);d=new MB();for(let i=0;i<14;i++)d.box(0,3.3,-3.6+i*.55,.12,6.6,.12,'#3a4248',ME);for(const y of[.6,3.2,6])d.box(0,y,0,.16,.25,7.6,'#3a4248',ME);me.tor=E.mesh(d);d=new MB();d.box(0,1.35,0,1.3,2.7,.4,PUTZ).box(0,1.5,.22,1,1.5,.03,'#2f7fd0').box(0,1.75,.24,.8,.5,.02,'#ffd21a').box(0,1.2,.24,.5,.5,.02,'#e8571c');me.wand=E.mesh(d);d=new MB();for(let i=0;i<8;i++)d.box(-1.05+i*.3,1.05,0,.08,2.1,.08,'#5a4a3a',ME);d.box(0,1.05,0,2.4,.1,.1,'#5a4a3a',ME);me.git=E.mesh(d);d=new MB();d.box(0,1.35,0,1.6,2.7,.14,'#3a4a58').box(.55,1.2,.1,.12,.3,.1,'#c8a83a',ME);me.vt=E.mesh(d);
  const mt=(x0,z0,x1,z1,h)=>({k:K(x0,z0,x1,z1,0,h),h,zu:1,a:0});TUER={zt:mt(zx(MEIN)-.65,-41.1,zx(MEIN)+.65,-40.9,2.8),tor:mt(-WX-.3,-4,-WX+.3,4,7),wand:mt(zx(MEIN)-.65,-46.2,zx(MEIN)+.65,-45.8,2.7),git:mt(-49.2,-WZ-.2,-46.8,-WZ+.2,2.1),vt:mt(-36.8,17.8,-35.2,18.2,2.7)};TUER.zt.zu=0;TUER.zt.k.y1=-1;
  // Mitgefangene
  const ins=(x,z,h,y)=>W.leute.push({typ:'steh',x:CX+x,z:CZ+z,h,y,k:ORANGE});for(const[x,z,h]of[[-30,-31.4,3.1],[-6,-34.6,0],[22,-35.4,3.1],[30,-30.6,0],[38,-27.4,3.1],[26,29,0],[45,33,3.1],[-29,-10.6,3.1],[33,6.6,0],[21.5,-9,1.6],[-41.8,-42.5,0],[-9.6,-43,.5],[2.2,-23,2.6]])ins(x,z,h,.2);
});
// ---------- Zustand ----------
let H=null,L=null,alarm=0,sieht=0,sT=0;const tuerSetz=(n,zu)=>{const t=TUER[n];t.zu=zu;t.k.y1=zu?t.h:-1};
const loc=o=>[o.x-CX,o.z-CZ],innen=(o,r=0)=>{const[x,z]=loc(o);return Math.abs(x)<WX+r&&Math.abs(z)<WZ+r};
const verboten=o=>{const[x,z]=loc(o);if(!innen(o))return true;if(z<-46&&x>-50.5||z<-20&&(x<-50.3||x>46.3))return true;return x>-50&&x<-22&&z>18&&z<44};
const zeit=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
// Verhaftung: s = Fahndungsstufe, w = eingezogene Waffen
G.haftStart=(s,w,rest)=>{const m=G.me;H=G.haft={rest:rest??DAUER[s]??60,ges:rest??DAUER[s]??60,s,w:w||{},grab:0,loeffel:0,key:0,t:G.t,frisch:7};for(const n of['tor','wand','git','vt','zt'])tuerSetz(n,1);alarm=0;sieht=0;G.maske={...ORANGE,kopf:G.me.stat.look?.kopf??0};G.zeigLook?.();zelle();wachen(1);
  G.hud?.meldung(`${Math.ceil(H.rest)} Sekunden Haft`,'Sitz deine Zeit ab, verkürze sie in der Wäscherei oder finde einen Weg hinaus.',5.5)};
function zelle(){const m=G.me;Object.assign(m,{x:ZELLE.x+.6,z:ZELLE.z,y:.2,h:0,hp:Math.max(m.hp,60),tot:0,vy:0,v:0,mx:0,mz:0,liegt:0,car:null,fahrt:null,schw:0,schutz:G.t+3});G.fest=0;G.cam.yaw=0;G.cam.pitch=-.1}
function ausHaft(){H=G.haft=null;G.maske=null;G.zeigLook?.();G.hud?.job(null);G.me.stat.haft=0;alarm=0;G.haftSirene=0}
function entlassen(){const m=G.me,o=W.orte.revier;ausHaft();Object.assign(m,{x:o.x+rnd(-1,1),z:o.z+rnd(0,1.5),y:.15,h:o.h||0,vy:0,v:0,hp:100,schutz:G.t+3});G.cam.yaw=m.h;G.hud?.meldung('Entlassen','Deine Strafe ist abgesessen. Die Schusswaffen bleiben eingezogen.',4.5);G.ton?.tor?.()}
function entkommen(){const m=G.me,laut=alarm>0,s=H.s;m.stat.ausbruch=(m.stat.ausbruch||0)+1;H=G.haft=null;G.hud?.job(null);m.stat.haft=0;alarm=0;G.haftSirene=0;G.ton?.jubel();
  if(laut){G.verbrechen(130,'Gefängnisausbruch',Math.max(3,Math.min(4,s)),{laut:1});G.hud?.meldung('Ausgebrochen!','Die ganze Insel hat es gemerkt. Häng sie ab und zieh dich um.',5)}else{G.ausbruchT=G.t+50;G.hud?.meldung('Ausgebrochen!','Noch hat es niemand gemerkt. Zieh den Overall aus und tauch unter.',5)}}
function erwischt(){const m=G.me;H.rest=Math.min(300,H.rest+30);H.ges=Math.max(H.ges,H.rest);H.key=0;alarm=0;G.haftSirene=0;for(const w in m.waffen)if(w!='faust'){H.w[w]=m.waffen[w];delete m.waffen[w]}m.waffe='faust';H.gen=0;G.hud?.waffe();for(const n of['tor','git','vt','zt'])tuerSetz(n,1);H.frisch=6;zelle();for(const p of L||[]){p.x=p.px;p.z=p.pz;p.y=p.py;p.boese=0;p.liegt=0;p.fall=0;p.i=0}G.hud?.meldung('Erwischt','Zurück in die Zelle, 30 Sekunden obendrauf.',4);G.ton?.ende('fest')}
G.haftTot=()=>{if(!H)return false;const m=G.me;m.hp=60;m.tot=0;erwischt();return true};
// ---------- Wachen ----------
const POSTEN=[{W:[[-40,-36],[8,-36],[8,-30],[-40,-30]]},{W:[[-22,-14],[18,-14],[18,14],[-22,14]],key:1},{W:[[44,-22],[17,-22],[17,-41],[44,-41]]},{x:-57,z:-3,h:1.57},{x:-39,z:16,h:3.14},{W:[[22,24],[48,24],[48,38],[22,38]]},{W:[[-70,-8],[-70,30],[-90,14],[-90,-10]],aus:1},{x:-WX,z:-WZ,y:10.4,turm:1},{x:WX,z:-WZ,y:10.4,turm:1},{x:-WX,z:WZ,y:10.4,turm:1},{x:WX,z:WZ,y:10.4,turm:1}];
function wachen(an){if(L&&(!an||L.some(p=>p.tot))){for(const p of L)G.peds.delete(p.id);L=null}if(an&&!L)L=POSTEN.map((o,i)=>{const[x,z]=o.W?.[0]||[o.x,o.z],p=neuerPed({typ:'waerter',seed:700+i,x:CX+x,z:CZ+z,y:o.y??.2,h:o.h||0,hp:55,waffe:o.turm?'gewehr':null,extra:{fest:1,lokal:1,st:'wache',px:CX+x,pz:CZ+z,py:o.y??.2,ph:o.h??0,o,i:0}});p.k={...look(i+3,'cop'),oben:'#3a5a4a',unten:'#22302a',kopf:9};if(o.turm)p.ph=Math.atan2(-x,-z);return p})}
function siehtMich(p){const m=G.me,d=dist(p,m),n=NACHT()?.62:1,r=(p.o.turm?62:21)*n;if(p.tot||p.liegt>G.t||d>r||Math.abs(p.y-m.y)>(p.o.turm?14:3.4))return false;if(d>2.6&&!p.o.turm&&Math.sin(p.h)*(m.x-p.x)+Math.cos(p.h)*(m.z-p.z)<d*.35)return false;return frei(p.x,p.y+1.7,p.z,m.x,m.y+1.2,m.z)}
function alarmAn(t){if(!alarm){G.hud?.meldung('Alarm!',t,3.5);G.ton?.alarm()}alarm=Math.max(alarm,24)}
// Taten im Gefängnis zählen nicht für die Fahndung, sondern lösen Alarm aus, wenn es eine Wache sieht
G.imKnast=was=>{if(!H||dist(G.me,GEF)>170)return false;if(L?.some(p=>siehtMich(p)))alarmAn(was);return true};
function wache(p,dt){const o=p.o,m=G.me;if(p.tot||p.liegt>G.t)return;
  if(o.turm){const d=dist(p,m);if(alarm&&H&&verboten(m)&&d<95&&!m.tot){p.h+=wd(p.h,Math.atan2(m.x-p.x,m.z-p.z))*dt*5;p.pose='ziel';p.sT=(p.sT??rnd(.6,1.6))-dt;if(p.sT<0&&frei(p.x,p.y+1.7,p.z,m.x,m.y+1.2,m.z)){p.sT=rnd(1.1,2.2);copSchuss(p,.3,7,'gewehr','Gefängniswache')}}else{p.pose=0;p.h+=wd(p.h,p.ph+Math.sin(G.t*.35+p.seed)*.9)*dt*1.2}return}
  if(alarm&&H&&!m.tot&&(dist(p,m)<60)){const d=dist(p,m);if(d>1.3||Math.abs(p.y-m.y)>1.6){if(m.schw||m.car){p.v=lerp(p.v,0,dt*5);return}lauf(p,m.x,m.z,5.1,dt)}else{p.v=lerp(p.v,0,dt*9);p.h+=wd(p.h,Math.atan2(m.x-p.x,m.z-p.z))*dt*8;if(!m.car){G.fest=(G.fest||0)+dt*.9;G.festT=G.t;if(G.fest>1.5)erwischt()}}return}
  if(o.W){const[x,z]=o.W[p.i%o.W.length];if(hyp(CX+x-p.x,CZ+z-p.z)<.7){p.i++;p.w=G.t+rnd(1,2.6)}else if(p.w>G.t)p.v=lerp(p.v,0,dt*6);else lauf(p,CX+x,CZ+z,1.35,dt)}else if(hyp(p.px-p.x,p.pz-p.z)>.8)lauf(p,p.px,p.pz,1.8,dt);else{p.v=lerp(p.v,0,dt*5);p.h+=wd(p.h,p.ph+Math.sin(G.t*.4+p.seed)*.7)*dt*2}}
// Einfache Wegsuche: Räume mit Türen als Knoten
const KNO=[[-17+zx(8)+17,-18],[zx(8),-22.5],[zx(8),-28],[-18,-29.5],[10,-33],[18,-33],[30,-23],[30,-17],[36,15],[36,21],[-36,15],[-36,21],[-44,29.5],[-44,35],[-20,-16],[20,-16],[-24,15],[16,15],[-40,-8],[-57,0],[-66,0],[-40,-36],[40,-23],[zx(MEIN),-38]];
const gerade=(ax,az,bx,bz)=>frei(CX+ax,1,CZ+az,CX+bx,1,CZ+bz);let NETZ=null;
function lauf(p,x,z,v,dt){let zx_=x,zz=z;if(!frei(p.x,p.y+.9,p.z,x,p.y+.9,z)){if(!(p.wT>G.t)||!p.weg){p.wT=G.t+.8;p.weg=weg(p.x-CX,p.z-CZ,x-CX,z-CZ)}const q=p.weg;if(q?.length){while(q.length>1&&hyp(CX+q[0][0]-p.x,CZ+q[0][1]-p.z)<.8)q.shift();zx_=CX+q[0][0];zz=CZ+q[0][1]}}else p.weg=null;geheZu(p,zx_,zz,v,dt)}
function weg(ax,az,bx,bz){NETZ??=KNO.map((a,i)=>KNO.map((c,j)=>i!=j&&gerade(...a,...c)?hyp(a[0]-c[0],a[1]-c[1]):0));const n=KNO.length,D=Array(n).fill(1e9),V=Array(n).fill(-1),F=new Set(KNO.keys());for(let i=0;i<n;i++)if(gerade(ax,az,...KNO[i]))D[i]=hyp(KNO[i][0]-ax,KNO[i][1]-az);while(F.size){let u=-1;for(const i of F)if(u<0||D[i]<D[u])u=i;F.delete(u);if(D[u]>1e8)break;for(const i of F)if(NETZ[u][i]&&D[u]+NETZ[u][i]<D[i]){D[i]=D[u]+NETZ[u][i];V[i]=u}}let b=-1,bd=1e9;for(let i=0;i<n;i++)if(D[i]<1e8&&gerade(...KNO[i],bx,bz)){const d=D[i]+hyp(KNO[i][0]-bx,KNO[i][1]-bz);if(d<bd){bd=d;b=i}}if(b<0)return null;const R=[[bx,bz]];while(b>=0){R.unshift(KNO[b]);b=V[b]}return R}
// ---------- Jeder Schritt ----------
export function haftSchritt(dt){const m=G.me,d=hyp(m.x-CX,m.z-CZ);for(const n in TUER){const t=TUER[n];t.a=lerp(t.a,t.zu?0:1,Math.min(1,dt*3))}
  if(!H&&d<260)wachen(1);else if(!H&&d>300&&L)wachen(0);
  if(G.ausbruchT&&G.t>G.ausbruchT){G.ausbruchT=0;if(!m.tot&&!H)if(G.maske){G.verbrechen(50,'Ausbruch bemerkt',2,{laut:1,still:1});G.hud?.meldung('Ausbruch bemerkt','Im orangen Overall fällst du überall auf.',3.5)}else G.hud?.meldung('Ausbruch bemerkt','Im Funk wird nach einem orangen Overall gesucht. Gut, dass du ihn los bist.',4)}
  if(L)for(const p of L)wache(p,dt);
  if(!H){if(L&&!m.tot&&innen(m)&&m.y<9&&!(G.gefT>G.t-60)){G.gefT=G.t;G.verbrechen(70,'Einbruch ins Gefängnis',3,{laut:1})}return}
  if(m.tot)return;
  if(d>(m.car?175:190)){entkommen();return}
  if(H.frisch>0){H.frisch-=dt;if(H.frisch<=0){tuerSetz('zt',0);G.hud?.meldung('Aufschluss','Du darfst dich im Hafthaus, in Kantine, Wäscherei und Hof frei bewegen.',4)}}
  if(alarm){alarm=Math.max(0,alarm-dt);G.haftSirene=1;if(L?.some(p=>siehtMich(p)))alarm=Math.max(alarm,14);if(!alarm){G.haftSirene=0;G.hud?.meldung('Alarm vorbei','Die Wachen gehen zurück auf ihre Posten.',2.5)}}
  else{H.rest-=dt;if(H.rest<=0&&innen(m)&&!verboten(m)){entlassen();return}H.rest=Math.max(0,H.rest);
    // Entdeckt werden: im verbotenen Bereich füllt sich die Aufmerksamkeit
    if(verboten(m)&&L?.some(p=>siehtMich(p))){sieht+=dt;if(sieht>.9){sieht=0;alarmAn('Gefangener außerhalb des erlaubten Bereichs!')}}else sieht=Math.max(0,sieht-dt*.6)}
  G.fest=G.festT>G.t-.4?G.fest:Math.max(0,(G.fest||0)-dt);
  sT-=dt;if(sT<0){sT=.25;m.stat.haft=Math.ceil(H.rest);m.stat.haftS=H.s;const[x,z]=loc(m);G.hud?.job(alarm?'Alarm':'Haft in Felsgrund',alarm?'Versteck dich oder flieh von der Insel':H.rest<=0?'Geh zurück ins Hafthaus, du wirst entlassen':sieht>.1?'Du wirst beobachtet':H.key?'Du hast den Schlüsselbund. Tor und Verwaltung stehen dir offen':H.grab>=3?'Hinter der Wand führt ein Abfluss nach draußen':H.loeffel?'Mit dem Löffel lässt sich die Wand in deiner Zelle bearbeiten':'Absitzen, arbeiten oder ausbrechen',alarm||H.rest)}}
// ---------- Benutzen ----------
const zu=(x,z)=>hyp(CX+x-G.me.x,CZ+z-G.me.z);
export function haftAngebot(){if(!H)return null;const m=G.me,ruhe=!alarm;
  if(ruhe&&!H.key)for(const p of L||[]){if(p.o.turm||p.tot||p.liegt>G.t)continue;const d=dist(p,m);if(d<1.7&&Math.sin(p.h)*(m.x-p.x)+Math.cos(p.h)*(m.z-p.z)<0)return{t:p.o.key?'Von hinten überwältigen, Schlüssel nehmen':'Von hinten überwältigen',rot:1,halt:.5,f:()=>{p.liegt=G.t+60;p.kvx=p.kvz=0;p.fall=.4;G.ton?.uff(p.x,p.z);if(p.o.key){H.key=1;G.hud.meldung('Schlüsselbund','Damit öffnest du das Haupttor und die Verwaltung.',4)}if(L.some(q=>q!=p&&siehtMich(q)))alarmAn('Angriff auf eine Wache!')}}}
  if(H.grab<3&&zu(zx(MEIN),-44.9)<1.2)return H.loeffel?{t:`Wand aufkratzen (${H.grab} von 3)`,halt:4,rot:1,f:()=>{H.grab++;G.ton?.schlag(m.x,m.z);if(H.grab>=3){tuerSetz('wand',0);G.hud.meldung('Durchbruch','Hinter der Wand liegt der verbotene Streifen. Der Abfluss ist ganz links.',4.5)}}}:{t:'Die Wand hinter dem Poster ist locker',f:()=>G.hud.meldung('Lockere Wand','Mit bloßen Händen geht das nicht. In der Kantine gibt es Besteck.',4)};
  if(TUER.git.zu&&zu(-48,-51)<1.7)return{t:'Rostiges Gitter aufdrücken',halt:3,rot:1,f:()=>{tuerSetz('git',0);G.ton?.krach(m.x,m.z,.3);G.hud.meldung('Das Gitter ist offen','Der Anleger liegt im Westen. Pass auf die Türme auf.',4)}};
  if(TUER.git.zu&&zu(-48,-53)<1.5)return null;
  if(!H.loeffel&&zu(41,-42.3)<1.6)return{t:'Löffel einstecken',rot:1,f:()=>{H.loeffel=1;if(L.some(p=>siehtMich(p)&&dist(p,m)<7)){H.loeffel=0;H.rest+=10;G.hud.meldung('Hände weg!','Die Wache hat es gesehen. 10 Sekunden mehr.',3)}else G.hud.meldung('Löffel eingesteckt','In deiner Zelle hängt ein Poster vor einer lockeren Wand.',4)}};
  if(zu(30,-42.3)<2&&m.hp<100)return{t:'Essen fassen',halt:1.2,f:()=>{m.hp=Math.min(100,m.hp+40);G.ton?.kasse()}};
  if(ruhe)for(const x of[26,36,45])if(zu(x,29.4)<1.5||zu(x,32.6)<1.5){if(H.platz==x)return{t:'Dieser Stapel ist fertig, nimm den nächsten Tisch',f:()=>{}};return{t:'Wäsche falten (8 Sekunden weniger)',halt:2.6,f:()=>{H.platz=x;H.rest=Math.max(0,H.rest-8);G.geld(4);G.ton?.klick()}}}
  if(zu(23.5,-6.5)<1.7||zu(23.5,-1.5)<1.7||zu(23.5,-11.5)<1.7)return{t:'Hanteln stemmen',halt:2.4,f:()=>{m.hp=Math.min(100,m.hp+10);H.fit=(H.fit||0)+1;G.hud.meldung('Training',['Geht doch.','Das zieht.','Die anderen nicken anerkennend.'][H.fit%3],1.4)}};
  if(TUER.vt.zu&&(zu(-36,17)<1.5||zu(-36,19)<1.5))return H.key?{t:'Verwaltung aufschließen',halt:1,rot:1,f:()=>{tuerSetz('vt',0);G.ton?.tuer(m.x,m.z)}}:{t:'Abgeschlossen',f:()=>G.hud.meldung('Verwaltung','Die Wache im Hof trägt den Schlüsselbund.',3)};
  if(!H.gen&&zu(-36.6,41.8)<2)return{t:'Eigene Sachen nehmen',halt:1.5,rot:1,f:()=>{H.gen=1;const n=Object.keys(H.w).filter(w=>w!='faust');for(const w of n)m.waffen[w]=H.w[w];H.w={};G.maske=null;G.zeigLook?.();G.hud.waffe();G.hud.meldung('Asservatenkammer',n.length?'Waffen und eigene Kleidung zurück.':'Deine eigene Kleidung, Waffen waren keine dabei.',3.5)}};
  if(TUER.tor.zu&&zu(-23.4,24)<1.8)return{t:'Haupttor öffnen',rot:1,f:()=>{tuerSetz('tor',0);G.ton?.tor();alarmAn('Das Haupttor geht auf!')}};
  if(TUER.tor.zu&&zu(-60.5,0)<3)return H.key?{t:'Tor aufschließen',halt:2.5,rot:1,f:()=>{tuerSetz('tor',0);G.ton?.tor()}}:{t:'Haupttor, abgeschlossen',f:()=>G.hud.meldung('Haupttor','Du brauchst den Schlüsselbund aus dem Hof.',3)};
  return null}
export const haftDrin=()=>!!H&&innen(G.me,1);
// ---------- Zeichnen ----------
const X=new Float32Array(16);
export function haftZeichne(E){const c=G.cam;if(hyp(c.x-CX,c.z-CZ)>240)return;const z=(m,x,y,q,h=0)=>{M4.trs(X,CX+x,y,CZ+q,h);E.add(m,X)},t=TUER;z(me.zt,zx(MEIN)+t.zt.a*1.25,.2,-41+.12*(t.zt.a>.02));z(me.tor,-WX,-6.4*t.tor.a,0);if(t.wand.zu)z(me.wand,zx(MEIN),0,-46);if(t.git.zu)z(me.git,-48,0,-WZ);else z(me.git,-48,.1,-WZ-1.6,.4);z(me.vt,-36+t.vt.a*1.5,0,18.1)}
