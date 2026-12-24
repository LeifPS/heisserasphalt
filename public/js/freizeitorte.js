// Orte zum Zeitvertreib: Angelstege, Sprungschanzen, Schießstand, Abschlepphof, Absprungplätze. Hier wird nur gebaut, gespielt wird in freizeit.js
import {MB,MAT as M} from './engine.js';
import {decal,SCHILDER} from './models.js';
import {W,Bau,BAU,EXTRA,kol,rng,aussen} from './world.js';
import {KN,KA,OT,SEEN,seeRand,PLATZ,SPERR,bergH,strasse} from './land.js';
import './umland.js';
import {STUNT} from './neuboden.js';
const H=.15,PI=Math.PI;
// Liste für Karte und Minikarte: o = Name in W.orte
export const FREIZEIT=[
  {o:'angel0',n:'Angelsteg Seebacher See',art:'angel'},{o:'angel1',n:'Angelsteg Waldsee',art:'angel'},{o:'angel2',n:'Angelsteg Großer Nordsee',art:'angel'},{o:'angel3',n:'Seebrücke Fischbach',art:'angel'},{o:'angel4',n:'Seebrücke Asterburg',art:'angel'},
  {o:'bergAuf',n:'Bergrennen Hochkopf',art:'berg'},{o:'bergAb',n:'Abfahrt Hochkopf',art:'berg'},
  {o:'schirm',n:'Fallschirmspringen Heide',art:'schirm'},{o:'base',n:'Absprung vom Sendemast',art:'schirm'},
  {o:'schiess',n:'Schießstand Kiefernau',art:'schuss'},{o:'schlepp',n:'Abschleppdienst Lindenau',art:'schlepp'}];
// Schanzen: Fuß der Rampe und Fahrtrichtung in Vierteln; davor liegt eine Anlaufbahn
export const SCHANZEN=[{n:'Autobahnblick',x:-1130,z:701,w:0},{n:'Altenburger Satz',x:-2711,z:908,w:3},{n:'Talheimer Schanze',x:-1864,z:-1905,w:1},{n:'Nordsee-Flieger',x:-1045,z:-2291,w:2},{n:'Moorsprung',x:-2324,z:231,w:3}].map(s=>({...s,h:s.w*PI/2,l:10,b:6,H:2.7,y:H}));
// Die sechste steht am Hang: geradeaus, wo die Passstraße abbiegt
{const k=KA.filter(k=>k.berg&&(k.a==OT.PA||k.b==OT.PA)).find(k=>k.p.some(p=>Math.hypot(p[0]+2914,p[1]+1935)<8));if(k){let i=0,d=1e9;k.p.forEach((p,j)=>{const e=Math.hypot(p[0]+2914,p[1]+1935);if(e<d){d=e;i=j}});const a=k.p[i-6],b=k.p[i],h=Math.atan2(b[0]-a[0],b[1]-a[1]),x=b[0]+Math.sin(h)*31,z=b[1]+Math.cos(h)*31;SCHANZEN.push({n:'Hochkopf-Abgrund',x,z,h,l:10,b:6,H:2.4,y:bergH(x,z)+H,berg:1})}}
for(const s of STUNT)SCHANZEN.push({...s,l:10,b:6,H:2.6,y:bergH(s.x,s.z)+H,berg:1});
SCHANZEN.forEach((s,i)=>FREIZEIT.push({o:'sprung'+i,n:s.n,art:'sprung'}));
const bahn=(s,a,r)=>[s.x+Math.sin(s.h)*a+Math.cos(s.h)*r,s.z+Math.cos(s.h)*a-Math.sin(s.h)*r];
export const STAND={x:-540,z:-1586,b:13,l:26},HOF={x:-626,z:-514,b:12};
for(const s of SCHANZEN){if(!s.berg){const[a,b]=bahn(s,-72,-5),[c,d]=bahn(s,3,5);PLATZ.push([Math.min(a,c),Math.min(b,d),Math.max(a,c),Math.max(b,d)].map(Math.round))}for(const a of[-35,30,80,125]){const[x,z]=bahn(s,a,0);SPERR.push([x,z,s.berg?4:26])}}
PLATZ.push([STAND.x-STAND.b,STAND.z-STAND.l,STAND.x+STAND.b,STAND.z+STAND.l],[HOF.x-HOF.b,HOF.z-HOF.b,HOF.x+HOF.b,HOF.z+HOF.b]);
SCHILDER.push(['fzStunt','STUNTSPRUNG','#15161a','#ffb52e',420,72],['fzAngel','ANGELSTEG','#2a5a6a','#fff1d6',300,60],['fzFisch','FISCH FRISCH','#e9e2c4','#2a4a5a',300,60],['fzStand','SCHIESSSTAND KIEFERNAU','#3a2a1c','#ffd98a',512,72],['fzHof','ABSCHLEPPDIENST','#f2c230','#15161a',420,72],['fzSprung','FALLSCHIRMSPRINGEN','#d8342a','#fff',420,72],['fzBase','ABSPRUNG AUF EIGENE GEFAHR','#15161a','#ffd21a',480,64],['fzBerg','BERGRENNEN','#b81f2d','#fff',420,80],['fz30','30 m','#1f7a34','#fff',90,60],['fz50','50 m','#d88a1c','#fff',90,60],['fz75','75 m','#c8242c','#fff',90,60],...SCHANZEN.slice(0,6).map((s,i)=>['fzS'+i,s.n.toUpperCase(),'#15161a','#ffb52e',420,72]));
// Rennen am Berg: Tore entlang der Passstraße
const zug=L=>{const P=[];for(const[k,r]of L)P.push(...(r>0?k.p.map((p,i)=>[...p,k.h[i]]):k.p.map((p,i)=>[...p,k.h[i]]).reverse()).slice(P.length?1:0));return P};
const kb=(a,b)=>{const k=KA.find(k=>k.berg&&(k.a==a&&k.b==b||k.a==b&&k.b==a));return[k,k.a==a?1:-1]};
const tore=P=>{const T=[];let s=0,n=62;for(let i=1;i<P.length;i++){s+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(s>=n||i==P.length-3){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)];T.push({x:P[i][0],z:P[i][1],y:P[i][2],h:Math.atan2(b[0]-a[0],b[1]-a[1])});n=s+105;if(i==P.length-3)break}}if(T.length>1&&Math.hypot(T[T.length-1].x-T[T.length-2].x,T[T.length-1].z-T[T.length-2].z)<45)T.splice(-2,1);return T};
export const STRECKE={};
{const TA=KA.find(k=>k.berg&&k.b==OT.PA&&k.a!=OT.GI),MBk=KA.find(k=>k.berg&&k.a==OT.PA&&k.b!=OT.GI),auf=zug([[TA,1],kb(OT.PA,OT.GI)]),ab=zug([kb(OT.GI,OT.PA),[MBk,1]]);
  const st=(P,i)=>({x:P[i][0],z:P[i][1],y:P[i][2],h:Math.atan2(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1])});STRECKE.auf={start:st(auf,4),tore:tore(auf.slice(4)),n:'Bergrennen Hochkopf',z:[80,98,125]};STRECKE.ab={start:st(ab,6),tore:tore(ab.slice(6)),n:'Abfahrt Hochkopf',z:[76,94,120]}}
// Bäume in einem Bereich wieder entfernen
function roden(f){for(let i=W.baum.length;i--;){const b=W.baum[i];if(!f(b[0],b[1]))continue;W.baum.splice(i,1);for(const c of W.col)if(Math.abs((c.x0+c.x1)/2-b[0])<.02&&Math.abs((c.z0+c.z1)/2-b[1])<.02&&c.x1-c.x0<.5)c.y0=c.y1=-99}}
EXTRA.push(E=>{const b=new MB(),k=new Bau(b,0,0,rng(515)),O=W.orte;
  roden((x,z)=>SCHANZEN.some(s=>{const X=x-s.x,Z=z-s.z,a=X*Math.sin(s.h)+Z*Math.cos(s.h),r=X*Math.cos(s.h)-Z*Math.sin(s.h);return a>-85&&a<(s.berg?210:150)&&Math.abs(r)<10+Math.max(0,a)*.05})||Math.abs(x-STAND.x)<18&&Math.abs(z-STAND.z)<33||Math.abs(x-HOF.x)<18&&Math.abs(z-HOF.z)<26);
  // ---------- Schanzen ----------
  SCHANZEN.forEach((s,i)=>{const y=s.y-H;b.at(s.x,s.y,s.z,s.h,()=>{const w=s.b/2,n=8;for(let j=0;j<n;j++){const a=s.l*j/n,c=s.l*(j+1)/n,p=s.H*j/n+.03,q=s.H*(j+1)/n+.03;b.poly([[w,p,a],[w,q,c],[-w,q,c],[-w,p,a]].reverse(),j&1?'#a9763f':'#b98650')}
      b.poly([[w,-.1,0],[w,s.H,s.l],[w,-.1-(s.berg?2:0),s.l]],'#7a5638').poly([[-w,-.1,0],[-w,-.1-(s.berg?2:0),s.l],[-w,s.H,s.l]],'#7a5638').poly([[w,-2,s.l],[w,s.H,s.l],[-w,s.H,s.l],[-w,-2,s.l]],'#6a4a30');
      for(const e of[1,-1])for(let j=0;j<10;j++)b.box(e*(w-.12),s.H*(j+.5)/10+.1,s.l*(j+.5)/10,.24,.14,s.l/10,j&1?'#f4f1ea':'#d8241c',0,{rx:-Math.atan(s.H/s.l)});
      for(const e of[1,-1]){b.box(e*(w+1.6),1.7,-1,.12,3.4,.12,'#4a4f55');b.box(e*(w+1.6),s.H+1.2,s.l,.1,3,.1,'#d8241c')}b.box(w+1.6,3.2,-1,.1,1.1,5.4,'#15161a');decal(b,i<6?'fzS'+i:'fzStunt',w+1.53,3.2,-1,5,{ry:-PI/2,licht:1})
      if(!s.berg)for(let j=0;j<6;j++)b.poly([[1.3,.03,-60+j*10],[0,.03,-57+j*10],[0,.03,-55.6+j*10],[1.3,.03,-58.6+j*10]].reverse(),'#ffb52e').poly([[-1.3,.03,-60+j*10],[-1.3,.03,-58.6+j*10],[0,.03,-55.6+j*10],[0,.03,-57+j*10]].reverse(),'#ffb52e')});
    // Weitentafeln neben der Landung
    for(const[m,e]of[[30,9],[50,9.5],[75,10]]){const[x,z]=bahn(s,s.l+m,-e-(s.berg?2:0)),Y=bergH(x,z)+H;b.at(x,Y,z,s.h+PI,()=>{b.box(0,1,0,.1,2,.1,'#8d9398');b.box(0,2.1,0,1.7,1.1,.08,'#22262c');decal(b,'fz'+m,0,2.1,.06,1.5,{licht:1})})}
    // Seiten und Stirn sind fest; Kästchen, weil die Rampe schräg stehen kann
    for(let a=2.5;a<=s.l-.5;a+=1){const h=s.H*a/s.l-.4;if(h>.35)for(const e of[1,-1]){const[x,z]=bahn(s,a,e*(s.b/2-.2));kol(x-.3,z-.3,x+.3,z+.3,y-2,s.y+h)}}
    for(let r=-s.b/2+.5;r<s.b/2;r+=1){const[x,z]=bahn(s,s.l-.4,r);kol(x-.45,z-.45,x+.45,z+.45,y-2,s.y+s.H-.95)}
    const[X,Z]=bahn(s,s.berg?-31:-62,s.berg?-1.5:0);O['sprung'+i]={x:X,z:Z,h:s.h,y:bergH(X,Z)+H}});
  // ---------- Angelstege ----------
  const steg=(n,s,w)=>{const S=Math.round(Math.sin(w)),K=Math.round(Math.cos(w)),r=seeRand(s,w),P=(a,q)=>[s.x+S*(r+a)+K*q,s.z+K*(r+a)-S*q];for(let i=0;i<10;i++){const[x,z]=P(3.4-i*1.7,0);b.box(x,.38,z,K?3:1.62,.14,K?1.62:3,i&1?'#8a6a48':'#94734f')}for(const a of[2,-4,-10.6])for(const q of[1.55,-1.55]){const[x,z]=P(a,q);b.cyl(x,.2,z,.12,.12,1.9,'#5a4632',0,8)}
    {const[a,c]=P(4.2,1.5),[d,e]=P(-12.7,-1.5);kol(a,c,d,e,-1,.45)}for(const[a,q]of[[-11.6,1.1],[-11.6,-1.1]]){const[x,z]=P(a,q);b.box(x,.62,z,.42,.34,.3,a&&q>0?'#2f6fa8':'#c8503a',0,{ch:.05})}
    const[hx,hz]=P(9.5,3.4);b.at(hx,H,hz,w,()=>{b.box(0,.55,0,2.6,1.1,1.1,'#7a9aa4',0,{ch:.03}).box(0,1.12,0,2.8,.08,1.3,'#e9e6de');for(let i=0;i<7;i++)b.ball(-1+i*.33,1.22,.05,.13,.07,.32,['#8fa4ae','#b9a27a','#7f959c'][i%3],M.METALL,7);for(const e of[1.35,-1.35])for(const f of[.65,-.65])b.box(e,1.3,f,.07,2.6,.07,'#5a4632');for(let i=0;i<6;i++)b.box(-1.25+i*.5,2.62,0,.5,.06,1.7,i&1?'#f2ece0':'#2f6f8a');decal(b,'fzFisch',0,2.35,.9,2.4,{licht:1})});kol(hx-1.4,hz-1.4,hx+1.4,hz+1.4,0,1.15);
    const[tx,tz]=P(6.2,-2.6);b.at(tx,H,tz,w,()=>{for(const e of[1,-1])b.box(e,1,0,.1,2,.1,'#6a4a30');b.box(0,1.9,0,2.6,.6,.08,'#2a5a6a');decal(b,'fzAngel',0,1.9,.05,2.4,{licht:1})});
    const[ex,ez]=P(-11,0),[vx,vz]=P(8,2.2);O['angel'+n]={x:ex,z:ez,y:.45,h:w+PI,steg:1};O['fisch'+n]={x:vx,z:vz}};
  steg(0,SEEN[0],PI/2);steg(1,SEEN[2],-PI/2);steg(2,SEEN[3],0);// Seebrücken: so weit draußen, wie man laufen kann
  {let x=O.steg.x;while(aussen(x,O.steg.z)>55)x+=.5;O.angel3={x,z:O.steg.z,h:-PI/2,meer:1};O.angel4={x:350,z:150,y:.45,h:PI/2,meer:1};b.box(348,.75,152,.5,.5,.4,'#c8503a',0,{ch:.05});const o={x:x-2,z:O.steg.z};for(const e of[2,-2])b.box(o.x+5,.75,o.z+e,.5,.4,.4,e>0?'#2f6fa8':'#c8503a',0,{ch:.05})}
  // ---------- Schießstand ----------
  {const{x,z,b:B,l}=STAND,v=z+l-6;b.box(x,1.2,z-l-1.4,2*B+3,3,2.6,'#8a7350',M.GRAS,{topz:.5});kol(x-B-1.5,z-l-2.7,x+B+1.5,z-l-.2,0,7);for(const e of[1,-1]){b.box(x+e*(B+.4),1.2,z-6,.5,2.4,2*l-12,'#7a5638');kol(x+e*(B+.4)-.3,z-l,x+e*(B+.4)+.3,z+l-12,0,2.5);for(let i=0;i<5;i++)b.box(x+e*(B+.4),1.3,z-l+2+i*9,.62,2.6,.4,'#5a3f28')}
    b.box(x,3.1,v,2*B+2,.16,6.4,'#5a3f28',0,{rx:.06});for(const e of[-B,-B/3,B/3,B])for(const f of[2.7,-2.7]){b.box(x+e,1.55,v+f,.2,3.1,.2,'#6a4a30');kol(x+e-.15,v+f-.15,x+e+.15,v+f+.15,0,3)}for(let i=-1;i<=1;i++){b.box(x+i*7,.95,v-2.7,5.4,.1,.7,'#9a7448').box(x+i*7,.5,v-2.7,5.2,.8,.08,'#7a5638')}kol(x-B,v-3,x+B,v-2.4,0,1);
    for(const d of[10,20,34])b.box(x,.18,v-2.7-d,2*B-1,.02,.12,'#f2f0e6');b.box(x,3.75,v+3.3,9,1.2,.14,'#3a2a1c');decal(b,'fzStand',x,3.75,v+3.4,8.4,{licht:1});O.schiess={x,z:v,h:PI};k.prop('kiste',x+B-2,v+1.4);k.prop('kiste',x+B-2.9,v+1.6)}
  // ---------- Abschlepphof ----------
  {const{x,z,b:B}=HOF;k.at(x+3,z-8,0,()=>BAU.halle(k,0,0,16,7,5,'#c9a640',null));b.box(x+3,5.9,z-4.6,10,1.3,.3,'#15161a');decal(b,'fzHof',x+3,5.9,z-4.42,9.4,{licht:1});for(const[a,c]of[[-B,B],[B,B]])b.box(x+a,.7,z+c,.3,1.4,.3,'#f2c230');for(let i=0;i<4;i++)b.cyl(x+B-1.2,H+.2+i*.32,z+1,.46,.46,.3,'#1b1b1e',0,12);kol(x+B-1.7,z+.5,x+B-.7,z+1.5,0,1.4);b.cyl(x+4,H+.03,z+4,4.6,4.6,.02,'#f2c230',0,30).cyl(x+4,H+.04,z+4,4.2,4.2,.02,'#5b5d61',M.ASPHALT,30);
    W.park.push({x:x-7,z:z+1,h:0,fest:'abschlepper'});O.schlepp={x:x-3,z:z+B-4,h:0};O.schleppZiel={x:x+4,z:z+4}}
  // ---------- Absprungplätze und Bergrennen ----------
  {const x=-1437,z=418.5;O.schirm={x,z,h:PI};b.box(x,1.9,z+2.4,5.6,.9,.12,'#d8342a');decal(b,'fzSprung',x,1.9,z+2.33,5.2,{ry:PI,licht:1});for(const e of[-2.6,2.6])b.box(x+e,1.1,z+2.4,.14,2.2,.14,'#8d9398');kol(x-2.8,z+2.3,x+2.8,z+2.5,0,2.3);
    const g=KN[OT.GI],Y=bergH(g.x,g.z)+H,X=g.x+15,Q=g.z-14;b.box(X,Y+32.6,Q,4.6,.2,4.6,'#4a5058',M.METALL);for(const e of[2.2,-2.2])b.box(X+e,Y+33.2,Q,.08,1,4.4,'#f2c230').box(X,Y+33.2,Q-2.2,4.4,1,.08,'#f2c230');for(let i=0;i<30;i++)b.box(X,Y+1+i*1.05,Q+1.15,.7,.07,.07,'#d8dcdf',M.METALL);b.box(X-3,Y+1.5,Q+2.4,3.6,.5,.08,'#15161a');decal(b,'fzBase',X-3,Y+1.5,Q+2.45,3.4,{licht:1});for(const e of[-1.6,1.6])b.box(X-3+e,Y+.8,Q+2.4,.1,1.6,.1,'#8d9398');O.base={x:X,z:Q+3,y:Y,h:PI,oben:Y+32.7,mx:X,mz:Q}}
  for(const n of['auf','ab']){const s=STRECKE[n].start,S=Math.sin(s.h),C=Math.cos(s.h),x=s.x+C*-7.2,z=s.z-S*-7.2,y=Math.max(bergH(x,z)+H,s.y-1.6);b.at(x,y,z,s.h+PI,()=>{for(const e of[-1.9,1.9])b.box(e,1.3,0,.14,2.6,.14,'#8d9398');b.box(0,2.3,0,4.4,1,.1,'#b81f2d');decal(b,'fzBerg',0,2.3,.07,4)});O[n=='auf'?'bergAuf':'bergAb']={x:s.x-C*2.2,z:s.z+S*2.2,y:s.y,h:s.h}}
  E.mesh(b,{stat:1})});
