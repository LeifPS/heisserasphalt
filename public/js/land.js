// Umland westlich der Stadt: Küste, Orte, Straßennetz. Nur Daten und Rechnung, gezeichnet wird in umland.js
import {TRASSEN,VERBUND} from './gleisdaten.js';
import {ORTE_NEU,AUSBAU,SEEN_NEU,kuesteNeu,kuesteWest,WX,strassenNeu,RASTER_NEU,ausbau,ORTE_SEHEN,NZ,SZ as SUEDZ} from './neugeo.js';
export const P=72,RW=14,HB=29,CITY=288,RA=295;
// ---------- Küste ----------
export const LW={x0:-3560,x1:-250,zn:-3140,zs:2260};                     // grober Rahmen
const w3=(t,a,b,c)=>Math.sin(t*.0031+a)*70+Math.sin(t*.0083+b)*34+Math.sin(t*.021+c)*13;
export const INSEL={x:-2230,z:1860,r:285,n:'Möwenholm'};const nord=x=>-2960+w3(x,.6,2.1,.3)+Math.max(0,-x-2750)**1.5*.018+Math.max(0,x+900)*.42,sued=x=>1330+w3(x,3.1,.4,1.7)-Math.max(0,-x-2650)**1.5*.02-Math.max(0,x+1000)*.40,west=z=>-3420+w3(z,1.2,4.4,2.2)+(Math.max(0,z)/900)**4*60+Math.max(0,-z-2350)**1.5*.022,ost=z=>{const s=Math.min(1,Math.max(0,(Math.abs(z)-540)/160));const u=v=>{const t=Math.min(1,Math.max(0,v));return t*t*(3-2*t)},b=z>300?-34*u((z-315)/45)*(1-u((z-375)/60))+80*u((z-425)/70)*(.72+.28*Math.sin(z*.045)):0,g=Math.abs(z)>500?-172-26*(1+Math.sin(z*.019+.4))*(.7+.3*Math.sin(z*.047))*u((Math.abs(z)-500)/80):-172;return Math.min(g,LW.x1+b*(1-s*.4)+s*(45+w3(z,.2,3.3,5.1)*.75))};
// ---------- Westland: zweites Festland jenseits der Meerenge. Küste = Vieleck plus Rauschen ----------
export const LWW={x0:-6480,x1:-3840,zn:-2460,zs:1620};
export const WK=[[-4110,-2070],[-4010,-1820],[-4080,-1560],[-3985,-1280],[-4060,-1010],[-3980,-760],[-4050,-470],[-3990,-190],[-4064,0],[-4064,520],[-3985,640],[-3980,900],[-4090,1080],[-4270,1200],[-4430,1160],[-4560,1064],[-4790,1056],[-4930,1130],[-5040,1330],[-5240,1450],[-5480,1400],[-5700,1240],[-5900,1180],[-6130,1010],[-6260,720],[-6180,420],[-6290,120],[-6320,-260],[-6200,-600],[-6290,-980],[-6220,-1400],[-6050,-1760],[-5780,-1980],[-5500,-2000],[-5250,-2130],[-4980,-2090],[-4760,-2210],[-4500,-2280],[-4260,-2210]];
// Kaimauern und Seebrücken: Rechtecke, die bis übers Wasser begehbar und befahrbar sind
export const KAI=[[-4190,44,-4004,476],[-4722,1040,-4694,1236],[-4790,1236,-4626,1322]];
export const aufKai=(x,z,m=0)=>x<-3690&&KAI.some(q=>x>q[0]-m&&x<q[2]+m&&z>q[1]-m&&z<q[3]+m);
function westland(x,z){let d=1e12,c=false;for(let i=0,j=WK.length-1;i<WK.length;j=i++){const[a,b]=WK[i],[e,f]=WK[j],ux=e-a,uz=f-b,t=Math.max(0,Math.min(1,((x-a)*ux+(z-b)*uz)/(ux*ux+uz*uz))),q=(a+ux*t-x)**2+(b+uz*t-z)**2;if(q<d)d=q;if((b>z)!=(f>z)&&x<(e-a)*(z-b)/(f-b)+a)c=!c}
  const h=Math.min(1,Math.max(0,(Math.max(Math.abs(x+4064)-90,Math.abs(z-255)-240))/120)),r=(c?-1:1)*Math.sqrt(d)+h*(20*Math.sin(x*.0113+z*.0171)+11*Math.sin(x*.031-z*.027)+5*Math.sin(x*.07+z*.061));return aufKai(x,z)?Math.min(r,40):r}
// Meter außerhalb des Umlands (negativ = innen)
const inselRand=w=>INSEL.r*(1+.13*Math.sin(w*2+.7)+.08*Math.sin(w*3+2)+.03*Math.sin(w*7));
const kuesteAlt=(x,z)=>{const a=Math.max(west(z)-x,x-ost(z),nord(x)-z,z-sued(x));if(x<-3690)return Math.min(a,westland(x,z));if(z<1300)return a;const dx=x-INSEL.x,dz=z-INSEL.z;return Math.min(a,Math.hypot(dx,dz)-inselRand(Math.atan2(dx,dz)))};
const kuesteOst=(x,z)=>z<-3400||z>2500?kuesteNeu(x,z):z<-2420||z>1000?Math.min(kuesteAlt(x,z),kuesteNeu(x,z)):kuesteAlt(x,z);
export const kueste=(x,z)=>x<-6560?Math.min(kuesteOst(x,z),kuesteWest(x,z)):kuesteOst(x,z);
export const SEEN=[{x:-800,z:600,r:105,n:'Seebacher See'},{x:-2060,z:430,r:120,n:'Moorsee'},{x:-1390,z:-560,r:62,n:'Waldsee'},{x:-1480,z:-2190,r:135,n:'Großer Nordsee'},{x:-640,z:-2330,r:80,n:'Krähensee'},{x:-4270,z:-1330,r:72,n:'Kellersee',west:1},{x:-5110,z:-500,r:46,n:'Oase',west:1},...SEEN_NEU.map(s=>({...s,neu:1}))];
export const seeTiefe=(x,z)=>{let t=0;for(const s of SEEN){const d=Math.hypot(x-s.x,z-s.z);if(d>s.r*1.3)continue;const w=Math.atan2(x-s.x,z-s.z),r=seeRand(s,w)-d;if(r>t)t=r}return t};
export const seeRand=(s,w)=>s.r*(1+.16*Math.sin(w*2+s.x)+.09*Math.sin(w*3+s.z)+.04*Math.sin(w*7));
// ---------- Orte: eigene Raster, '.' = kein Block ----------
export const VORORTE=[
  {n:'Marienthal',x:-1800,z:-480,art:'stadt',plan:['hRUR.','RSMSt','aKZWH','JaSCL','.GeTh']},
  {n:'Lindenau',x:-820,z:-620,art:'dorf',plan:['RU','b6','T.']},
  {n:'Seebach',x:-640,z:900,art:'villen',plan:['rrr','.dr']},
  {n:'Fischbach',x:-3170,z:-420,art:'hafen',plan:['fR.','RtU','.Tf']},
  {n:'Grubenfeld',x:-2640,z:-900,art:'industrie',plan:['II','g3']},
  {n:'Waldheim',x:-1230,z:-1020,art:'wald',plan:['cc','R.']},
  {n:'Sonnenstrand',x:-1500,z:1070,art:'strand',plan:['oY0','.Po']},
  {n:'Altenburg',x:-2780,z:620,art:'altstadt',plan:['tM','Ut','R.','Th']},
  {n:'Möwitz',x:-430,z:-900,art:'dorf',plan:['b','R']},
  {n:'Neustadt',x:-900,z:-1900,art:'stadt',plan:['RhSVR','aeDKh','RSMDa','ZPSOh','hRTaR']},
  {n:'Kiefernau',x:-470,z:-1450,art:'dorf',plan:['Rb','hU']},
  {n:'Nordholm',x:-1500,z:-2640,art:'hafen',plan:['fRo','RUT']},
  {n:'Talheim',x:-1950,z:-1700,art:'berg',plan:['cR','tM','Rt']},
  {n:'Möwenholm',x:-2230,z:1860,art:'strand',plan:['Yf','RV']},
  {n:'Kronhafen',x:-4456,z:250,art:'stadt',west:1,plan:['.ak..k.','..kSDaH','kPDzDSW','.kDZDNk','.aSyDkk','.JCEPkI','..TOSFI','....a..']},
  {n:'Sandbucht',x:-4680,z:900,art:'strand',west:1,plan:['VhNR','oYPo']},
  {n:'Dürrbach',x:-5560,z:-235,art:'wueste',west:1,plan:['mwl','lTw']},
  {n:'Silberstein',x:-6000,z:-180,art:'geist',west:1,plan:['vx','.v']},
  {n:'Rebental',x:-4480,z:-1000,art:'wein',west:1,plan:['uR','Mt','qu']},
  {n:'Klippenau',x:-4700,z:-1960,art:'hafen',west:1,plan:['fUi','.Rf']},...ORTE_NEU.map(v=>({...v,neu:1}))].map((v,id)=>({...v,id,ni:v.plan[0].length,nj:v.plan.length}));
export const vkx=(v,i)=>v.x+(i-v.ni/2)*P,vkz=(v,j)=>v.z+(j-v.nj/2)*P;                    // Kreuzung
export const vmx=(v,i)=>vkx(v,i)+P/2,vmz=(v,j)=>vkz(v,j)+P/2;                              // Blockmitte
export const zelle=(v,i,j)=>i>=0&&j>=0&&i<v.ni&&j<v.nj&&v.plan[j][i]!='.';
export const vorort=(x,z,m=RW/2)=>{for(const v of VORORTE){const a=x-v.x+v.ni*P/2,b=z-v.z+v.nj*P/2;if(a<-m||b<-m||a>v.ni*P+m||b>v.nj*P+m)continue;const i0=Math.floor((a-m)/P),i1=Math.floor((a+m)/P),j0=Math.floor((b-m)/P),j1=Math.floor((b+m)/P);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)if(zelle(v,i,j))return v}return null};
export const vBoden=(v,x,z)=>{const a=x-v.x+v.ni*P/2,b=z-v.z+v.nj*P/2,i=Math.floor(a/P),j=Math.floor(b/P);if(!zelle(v,i,j))return 0;const u=Math.abs(a-i*P-P/2),w=Math.abs(b-j*P-P/2);return u<HB&&w<HB&&u+w<2*HB-2.4?.15:0};

// ---------- Straßennetz ----------
export const KN=[],KA=[];                                       // Knoten {x,z,e:[Kante],tor?}, Kanten {a,b,p:[[x,z]..],typ,v,l,privat?}
const kn=(x,z,o={})=>{KN.push({x,z,e:[],id:KN.length,...o});return KN.length-1};
export const BREIT={bahn:12.5,land:5,ort:7,renn:6.5,rampe:3.7},TEMPO={bahn:27,land:17,ort:10,renn:20,rampe:13};
const ka=(a,b,p,typ,o={})=>{let l=0;for(let i=1;i<p.length;i++)l+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);const k={a,b,p,typ,l,v:TEMPO[typ],id:KA.length,...o};KA.push(k);KN[a].e.push(k.id);KN[b].e.push(k.id);return k};
const at=k=>[KN[k].x,KN[k].z],linie=(a,b)=>{const A=KN[a],B=KN[b],n=Math.max(1,Math.round(Math.hypot(A.x-B.x,A.z-B.z)/6));return Array.from({length:n+1},(_,i)=>[A.x+(B.x-A.x)*i/n,A.z+(B.z-A.z)*i/n])};
// Weiche Kurve durch alle Punkte (Catmull-Rom); an Knotennummern wird in Kanten geteilt
const cm=(a,b,c,d,t)=>{const u=t*t,w=u*t;return[0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*u+(3*b[k]-a[k]-3*c[k]+d[k])*w))};
function linienzug(Q,rund){const n=Q.length,g=i=>rund?Q[(i+n)%n]:i<0?[2*Q[0][0]-Q[1][0],2*Q[0][1]-Q[1][1]]:i>=n?[2*Q[n-1][0]-Q[n-2][0],2*Q[n-1][1]-Q[n-2][1]]:Q[i],T=[];for(let i=0;i<(rund?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),m=Math.max(2,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/6)),p=[];for(let s=1;s<=m;s++)p.push(cm(a,b,c,d,s/m));T.push(p)}return T}
function weg(typ,L,o={}){const Q=L.map(q=>typeof q=='number'?at(q):q),n=Q.length;let von=L[0],p=[Q[0]];linienzug(Q,o.rund).forEach((t,i)=>{p.push(...t);const e=L[(i+1)%n];if(typeof e=='number'){ka(von,e,p,typ,o);von=e;p=[at(e)]}})}
export const TORE={};                                           // Stadtkreuzung (0,j) -> Knoten
for(const j of[1,4,7])TORE[j]=kn(-CITY,(j-4)*P,{tor:j});
for(const v of VORORTE){v.k={};const da=(i,j)=>[0,-1].some(a=>[0,-1].some(b=>zelle(v,i+a,j+b)));for(let j=0;j<=v.nj;j++)for(let i=0;i<=v.ni;i++)if(da(i,j))v.k[i+','+j]=kn(vkx(v,i),vkz(v,j),{ort:v.id});const K=v.K=(i,j)=>v.k[i+','+j];
  for(let j=0;j<=v.nj;j++)for(let i=0;i<=v.ni;i++){if(zelle(v,i,j)||zelle(v,i,j-1))ka(K(i,j),K(i+1,j),linie(K(i,j),K(i+1,j)),'ort');if(zelle(v,i,j)||zelle(v,i-1,j))ka(K(i,j),K(i,j+1),linie(K(i,j),K(i,j+1)),'ort')}}
const[MA,LI,SE,FI,GR,WA,SO,AL,MO,NE,KI,NO,TA,IN,KR,SU,DU,GS,RE,KL]=VORORTE;
const E0=kn(-440,-6),W0=kn(-5325,-235),R0=kn(-2060,-800),R1=kn(-2330,-1030),FL=kn(-1326,404),BU=kn(-2560,668),TK=kn(-400,-236),E5=kn(-462,-500),E6=kn(-1750,-1640),PA=kn(-2520,-1900),GI=kn(-2610,-2140),MB=kn(-2900,-1250),KS=kn(-3012,-1100),IB=kn(-2200,1120);
// ---------- Autobahnen mit Kreuzen ----------
// Erst die Linie, dann Schnittstellen eintragen, zum Schluss in Kanten zerlegen
function bau(nr,Q){const P=[Q[0],...linienzug(Q).flat()],S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  const auf=s=>{s=Math.max(0,Math.min(S[S.length-1],s));let i=1;while(i<S.length-1&&S[i]<s)i++;const t=(s-S[i-1])/(S[i]-S[i-1]||1),a=P[Math.max(0,i-2)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return{x:P[i-1][0]+(P[i][0]-P[i-1][0])*t,z:P[i-1][1]+(P[i][1]-P[i-1][1])*t,dx:(b[0]-a[0])/l,dz:(b[1]-a[1])/l}};
  const nah=(x,z)=>{let b=0,d=1e9;P.forEach((p,i)=>{const e=Math.hypot(p[0]-x,p[1]-z);if(e<d){d=e;b=i}});return S[b]};return{nr,P,S,L:S[S.length-1],auf,nah,cut:[]}}
const schnitt=(A,s,o={})=>{const c={s,o};A.cut.push(c);return c};
function fertig(A,von,bis){A.cut.sort((a,b)=>a.s-b.s);let v=von,p=[at(von)],i=1;const zu=(ziel,s)=>{while(i<A.P.length&&A.S[i]<s-1.5){if(A.S[i]>(p.s||0)+1.5)p.push(A.P[i]);i++}p.push(at(ziel));ka(v,ziel,p,'bahn',{nr:A.nr});v=ziel;p=[at(ziel)];p.s=s};for(const c of A.cut){const q=A.auf(c.s);c.id=kn(q.x,q.z,{glatt:1,...c.o});zu(c.id,c.s)}zu(bis,A.L)}
// Koordinaten entlang der Autobahn: a = Meter in Fahrtrichtung der nahen Fahrbahn, b = Meter zur Seite der Abzweigung
const rahmen=(A,s0,seite)=>{const q=A.auf(s0),r=[-q.dz,q.dx],g=r[0]*seite[0]+r[1]*seite[1]>=0?1:-1;return(a,b)=>{const p=A.auf(s0+g*a);return[p.x-p.dz*b*g,p.z+p.dx*b*g]}};
const HOCH=6.6,stufe=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
// Einbahn-Rampe; H = Stützstellen [Anteil der Länge, Höhe]
function rampe(a,b,Q,H,o={}){const p=[Q[0],...linienzug(Q).flat()];const k=ka(a,b,p,'rampe',{ein:1,...o});if(H)hoehen(k,H);return k}
function hoehen(k,H){let l=0;k.h=k.p.map((p,i)=>{if(i)l+=Math.hypot(p[0]-k.p[i-1][0],p[1]-k.p[i-1][1]);const t=l/k.l;let j=0;while(j<H.length-2&&t>H[j+1][0])j++;const[A,B]=[H[j],H[j+1]];return .2+A[1]+(B[1]-A[1])*stufe((t-A[0])/(B[0]-A[0]||1))})}
const anteil=(Q,punkt)=>{const p=[Q[0],...linienzug(Q).flat()];let l=0,b=0,d=1e9;p.forEach((q,i)=>{if(i)l+=Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]);const e=Math.hypot(q[0]-punkt[0],q[1]-punkt[1]);if(e<d){d=e;b=l}});return b/l};
export const AUSF=[];                                           // Ausfahrten für die Beschilderung {knoten, dx, dz, ziel}
const RAMPEN=[];
let sbK;function KN_SB(){return sbK??=kn(-4200,744)}
// Autobahndreieck: B beginnt 190 m neben A. Zwei Rampen rechts herum, eine Schleife und ein Bogen über die Brücke
function dreieck(A,s0,seite,B,anfang,ziele){const F=rahmen(A,s0,seite),g=rahmen(A,s0,seite),q=A.auf(s0),gr=(-q.dz*seite[0]+q.dx*seite[1])>=0?1:-1;
  const c={a1:schnitt(A,s0-gr*200),a2:schnitt(A,s0+gr*200),f1:schnitt(A,s0+gr*118),f2:schnitt(A,s0-gr*262)};
  RAMPEN.push(()=>{const N=anfang(),R=40,L=[];for(let i=0;i<=9;i++){const w=i/9*Math.PI*1.5;L.push(F(-4.6-R-Math.sin(w)*R,-15-R+Math.cos(w)*R))}
    rampe(c.a1.id,N,[F(-200,8.6),F(-130,13),F(-70,34),F(-26,84),F(-10,140),F(-8.6,190)]);
    rampe(N,c.a2.id,[F(8.6,190),F(10,140),F(26,84),F(70,34),F(130,13),F(200,8.6)]);
    const q4=[F(118,-8.6),F(60,-13),F(0,-15),...L,F(-4.6,-20),F(-4.6,30),F(-4.6,100),F(-4.6,190)];rampe(c.f1.id,N,q4,[[0,0],[anteil(q4,F(-4.6-R,-15)),0],[anteil(q4,F(-4.6,-30)),HOCH],[anteil(q4,F(-4.6,24)),HOCH],[anteil(q4,F(-4.6,135)),0],[1,0]],{v:11});
    const q3=[F(4.6,190),F(4.6,100),F(4.6,30),F(4.6,-40),F(0,-92),F(-26,-122),F(-70,-127),F(-118,-98),F(-168,-46),F(-212,-15),F(-262,-8.6)];rampe(N,c.f2.id,q3,[[0,0],[anteil(q3,F(4.6,135)),0],[anteil(q3,F(4.6,24)),HOCH],[anteil(q3,F(4.6,-30)),HOCH],[anteil(q3,F(-80,-126)),0],[1,0]]);
    const p1=A.auf(c.a1.s),p2=A.auf(c.f1.s);AUSF.push({k:c.a1.id,dx:p1.dx*gr,dz:p1.dz*gr,z:ziele[0]},{k:c.f1.id,dx:-p2.dx*gr,dz:-p2.dz*gr,z:ziele[0]})});return F}
// Anschlussstelle: Landstraße quert auf einer Brücke, vier Rampen
function anschluss(A,s0,seite,ziel){const F=rahmen(A,s0,seite),q=A.auf(s0),gr=(-q.dz*seite[0]+q.dx*seite[1])>=0?1:-1,W=165,T=118,P1=kn(...F(0,T),{as:1}),P2=kn(...F(0,-T),{as:1}),c={n1:schnitt(A,s0-gr*W),n2:schnitt(A,s0+gr*W)};
  RAMPEN.push(()=>{const br=[F(0,T),F(0,60),F(0,0),F(0,-60),F(0,-T)],k=ka(P1,P2,[br[0],...linienzug(br).flat()],'land',{bruecke:1});hoehen(k,[[0,0],[.40,HOCH],[.60,HOCH],[1,0]]);
    for(const e of[1,-1]){const X=e>0?P1:P2,v=e>0?c.n1:c.n2,b=e>0?c.n2:c.n1;rampe(v.id,X,[F(-e*W,e*8.6),F(-e*105,e*14),F(-e*64,e*38),F(-e*34,e*76),F(-e*7,e*(T-8))]);rampe(X,b.id,[F(e*7,e*(T-8)),F(e*34,e*76),F(e*64,e*38),F(e*105,e*14),F(e*W,e*8.6)]);const p=A.auf(v.s);AUSF.push({k:v.id,dx:p.dx*gr*e,dz:p.dz*gr*e,z:ziel})}});return{P1,P2,F}}
const A99=bau('A 1',[at(E0),[-610,44],[-770,62],[-930,10],[-1090,-110],[-1330,-196],[-1580,-184],[-1764,-124],[-1930,-20],[-2090,40],[-2250,70],[-2420,30],[-2700,-100],[-2840,-176],[-2970,-216],[-3110,-222],[-3260,-200],[-3440,-180],[-3700,-172],[-3980,-170],[-4180,-172],[-4400,-162],[-4580,-140],[-4760,-150],[-4960,-190],[-5150,-226],at(W0)]);
const sJ1=A99.nah(-1372,-198),sJ3=A99.nah(-2235,70),SUED=[0,1],F1=rahmen(A99,sJ1,SUED),F3=rahmen(A99,sJ3,SUED);
const N1=kn(...F1(0,190),{glatt:1}),N3=kn(...F3(0,190),{glatt:1});
const A7=bau('A 2',[at(N1),F1(0,240),F1(0,300),[-1335,210],[-1210,330],[-1135,480],[-1230,680],[-1400,810],[-1600,893],[-1820,893],[-2050,850],[-2215,740],[-2268,580],[-2240,410],F3(0,250),at(N3)]);
dreieck(A99,sJ1,SUED,A7,()=>N1,['a7']);dreieck(A99,sJ3,SUED,A7,()=>N3,['a7']);
const ASL=anschluss(A99,A99.nah(-690,56),[0,-1],'Lindenau'),ASM=anschluss(A99,A99.nah(-1830,-88),[0,-1],'Marienthal'),ASF=anschluss(A7,A7.nah(-1138,560),[-1,-.4],'Flug'),ASS=anschluss(A7,A7.nah(-1900,882),[0,1],'Sonnenstrand'),ASA=anschluss(A7,A7.nah(-2222,728),[-1,0],'Altenburg'),ASX=anschluss(A99,A99.nah(-2790,-150),[0,-1],'Fischbach'),ASK=anschluss(A99,A99.nah(-4420,-160),[0,1],'Kronhafen'),ASR=anschluss(A99,A99.nah(-4930,-184),[0,-1],'Rebental');
const A5=bau('A 3',[at(E5),[-530,-640],[-600,-760],[-645,-860],[-655,-1000],[-655,-1150],[-705,-1320],[-825,-1450],[-1000,-1505],[-1250,-1530],[-1500,-1600],[-1630,-1635],at(E6)]);
const ASO=anschluss(A5,A5.nah(-645,-860),[1,0],'Möwitz'),ASN=anschluss(A5,A5.nah(-1020,-1506),[0,-1],'Neustadt');
fertig(A99,E0,W0);fertig(A7,N1,N3);fertig(A5,E5,E6);for(const f of RAMPEN)f();
// Höhen einer Brücke: Stützstellen [x-Wert, Höhe] entlang der Kante
function brueckeH(k,H,o){Object.assign(k,{bruecke:1,see:1,hoch:1,...o});let l=0;const S=k.p.map((p,i)=>i?l+=Math.hypot(p[0]-k.p[i-1][0],p[1]-k.p[i-1][1]):0),T=H.map(([x,h])=>{let b=0,d=1e9;k.p.forEach((p,i)=>{const e=Math.abs(p[0]-x);if(e<d){d=e;b=i}});return[S[b]/l,h]});if(T[0][0]>T[T.length-1][0])T.reverse();hoehen(k,[[0,0],...T,[1,0]])}
const NB=KA.find(k=>k.typ=='bahn'&&k.p.some(p=>Math.abs(p[0]+3700)<9));brueckeH(NB,[[-2955,0],[-3075,8.4],[-3160,8.7],[-3440,18],[-3990,18],[-4175,6.5],[-4205,4]],{name:'Westbrücke',pyl:[-3860,-3590]});
export const OT={E0,W0,R0,R1,FL,BU,N1,N3,E5,E6,PA,GI,KS};
// Landstraßen
weg('land',[TORE[4],E0]);
weg('land',[TORE[1],[-340,-219],TK,[-520,-330],[-600,-520],[-672,-640],LI.K(2,1)]);
weg('land',[LI.K(0,1),[-980,-664],[-1040,-800],[-1080,-960],WA.K(2,1)]);
weg('land',[WA.K(0,2),[-1370,-930],[-1450,-770],[-1500,-600],[-1570,-520],MA.K(5,2)]);
weg('land',[ASL.P1,ASL.F(0,170),[-740,-230],[-830,-360],[-888,-440],LI.K(0,3)]);
const JL=kn(-480,380),JA=kn(-1850,540),JF=kn(-3140,180);
weg('land',[TORE[7],[-390,226],JL]);weg('land',[JL,[-500,560],[-590,700],SE.K(2,0)]);
const SW2=kn(-870,845);weg('land',[SE.K(0,0),SW2]);weg('land',[SW2,[-980,960],[-1140,1050],[-1300,1068],SO.K(3,1)]);
weg('land',[ASS.P1,[-1850,1030],[-1720,1064],SO.K(0,1)]);
weg('land',[SO.K(1,2),[-1600,1146],[-1760,1120],[-1960,1112],IB,[-2460,1010],[-2700,860],[-2776,806],AL.K(1,4)]);
weg('land',[AL.K(1,0),[-2776,420],[-2700,370],[-2580,430],[-2440,560],[-2390,680],ASA.P1]);
weg('land',[ASX.P1,ASX.F(0,146),[-2712,-330],[-2772,-376],[-2880,-392],[-2985,-392],FI.K(3,2)]);
weg('land',[AL.K(0,1),[-2930,540],[-3080,420],JF]);weg('land',[JF,[-3230,-60],[-3212,-230],FI.K(1,3)]);
weg('land',[MA.K(0,2),[-2070,-510],[-2230,-560],[-2420,-560],[-2560,-680],[-2632,-770],GR.K(1,2)]);
weg('land',[GR.K(0,1),[-2790,-896],[-2900,-780],[-2990,-650],[-3110,-600],FI.K(2,0)]);
weg('land',[MA.K(1,0),[-1912,-720],[-1980,-770],R0]);
weg('land',[ASM.P1,[-1862,-250],MA.K(2,5)]);
weg('land',[ASF.P1,FL],{privat:1});
weg('land',[AL.K(2,2),[-2640,628],BU],{privat:1});
weg('land',[ASO.P2,LI.K(2,0)]);
weg('land',[ASO.P1,ASO.F(0,135),MO.K(0,1)]);
// Jede Abfahrt führt auf beiden Seiten weiter
weg('land',[ASL.P2,[-650,270],[-570,340],JL]);weg('land',[ASF.P2,[-985,655],[-930,740],SW2]);
weg('land',[ASM.P2,[-1745,130],[-1760,330],JA]);weg('land',[ASS.P2,[-1880,650],JA]);weg('land',[ASA.P2,[-2040,600],[-1950,545],JA]);
weg('land',[ASX.P2,[-2870,60],[-2960,150],JF]);
const MK=kn(-396,-430);weg('land',[MO.K(1,2),[-388,-770],[-404,-600],MK,[-392,-330],TK]);weg('land',[MK,[-430,-462],E5]);
// Norden
weg('land',[MO.K(0,0),[-466,-1090],[-478,-1230],[-470,-1320],KI.K(1,2)]);
weg('land',[KI.K(0,0),[-600,-1590],[-700,-1640],[-770,-1670],NE.K(4,5)]);
weg('land',[ASN.P1,ASN.F(0,160),NE.K(2,5)]);
weg('land',[ASN.P2,ASN.F(0,-150),[-1100,-1270],[-1190,-1180],WA.K(1,0)]);
weg('land',[NE.K(1,0),[-1040,-2200],[-1180,-2350],[-1360,-2440],[-1445,-2500],NO.K(2,2)]);
weg('land',[NO.K(0,1),[-1720,-2610],[-1810,-2480],[-1830,-2300],[-1860,-2100],[-1935,-1930],TA.K(1,0)]);
weg('land',[NE.K(0,2),[-1250,-1930],[-1450,-1860],[-1650,-1800],[-1780,-1755],TA.K(2,1)]);
weg('land',[E6,[-1810,-1650],TA.K(2,2)]);
// Passstraße: Punkte mit Höhe
function berg(L,o={}){const n0=KA.length;weg('land',L.map(q=>q.length==3?[q[0],q[1]]:q[0]),{berg:1,...o});const k=KA[n0],y=[];let j=0;const Q=L.map(q=>q.length==3?q:[...at(q[0]),q[1]]);let l=0;const S=k.p.map((p,i)=>i?l+=Math.hypot(p[0]-k.p[i-1][0],p[1]-k.p[i-1][1]):0),T=Q.map(q=>{let b=0,d=1e9;k.p.forEach((p,i)=>{const e=Math.hypot(p[0]-q[0],p[1]-q[1]);if(e<d&&i>=j){d=e;b=i}});j=b;return S[b]});
  const roh=s=>{let i=0;while(i<T.length-2&&s>T[i+1])i++;const t=Math.max(0,Math.min(1,(s-T[i])/(T[i+1]-T[i]||1)));return Q[i][2]+(Q[i+1][2]-Q[i][2])*t};k.h=S.map(s=>{if(s<1||s>l-1)return .2+roh(s);let a=0;const w=Math.min(36,s,l-s);for(let q=-3;q<=3;q++)a+=roh(s+q*w/3);return .2+a/7});return k}
berg([[TA.K(0,1),0],[-2110,-1728,0],[-2220,-1690,9],[-2340,-1660,20],[-2404,-1684,27],[-2404,-1744,33],[-2340,-1772,39],[-2210,-1790,51],[-2150,-1822,58],[-2152,-1880,64],[-2215,-1906,70],[-2380,-1896,83],[PA,94]]);
berg([[PA,94],[-2650,-1840,86],[-2780,-1850,74],[-2890,-1930,60],[-2990,-1920,49],[-3060,-1830,38],[-3070,-1700,26],[-3020,-1580,14],[-2950,-1450,3],[-2910,-1350,0],[MB,0]]);
berg([[PA,94],[-2590,-1970,102],[-2700,-2030,113],[-2770,-2120,123],[-2740,-2230,134],[-2630,-2280,144],[-2520,-2240,154],[-2500,-2160,160],[-2550,-2125,163],[GI,164]],{privat:1});
weg('land',[MB,[-2850,-1120],[-2780,-1020],GR.K(0,0)]);
weg('land',[MB,[-2945,-1190],KS],{privat:1});
// Inselbrücke
{const n0=KA.length;weg('land',[IB,[-2204,1200],[-2212,1300],[-2224,1500],[-2230,1640],IN.K(1,0)],{bruecke:1,see:1});const k=KA[n0];hoehen(k,[[0,0],[70/k.l,0],[200/k.l,HOCH+1],[380/k.l,HOCH+1],[520/k.l,0],[1,0]])}
// ---------- Westland ----------
weg('land',[AL.K(0,3),[-2960,704],[-3080,722],[-3240,734],[-3440,740],[-3700,742],[-3960,742],[-4100,740],KN_SB()]);brueckeH(KA[KA.length-1],[[-3130,0],[-3430,17],[-3930,17],[-4172,0]],{name:'Rote Brücke',pyl:[-3850,-3580]});
weg('land',[KN_SB(),[-4282,690],[-4300,590],KR.K(6,7)]);weg('land',[KN_SB(),[-4310,800],[-4420,868],[-4490,892],SU.K(4,1)]);
weg('land',[KR.K(3,7),[-4500,560],[-4560,650],[-4650,740],SU.K(2,0)]);
weg('land',[ASK.P1,KR.K(4,1)]);weg('land',[KR.K(7,4),[-4170,250],kn(-4110,250)],{privat:1});
const SZ=kn(-5000,110),FA=kn(-5150,486),FB=kn(-5420,478),WS=kn(-5850,880),KP=kn(-5380,1190),CN=kn(-5560,-500),CE=kn(-5130,-1836),D1=kn(-5590,-1440),D2=kn(-5790,-1462),QU=kn(-4800,-770),SB2=kn(-5178,-986),LT=kn(-5330,1330),LN=kn(-4246,-2060),VP=kn(-5966,-1560);
Object.assign(OT,{KP,LT,LN,VP,D1,D2,SB2,CN});
weg('land',[KR.K(1,4),[-4760,236],[-4880,176],SZ]);weg('land',[ASR.P2,[-4966,-10],SZ]);
weg('land',[SZ,[-5040,260],[-5090,400],FA]);weg('land',[FA,[-5280,470],FB]);
weg('land',[W0,DU.K(3,1)]);weg('land',[DU.K(2,2),[-5510,-40],[-5545,140],[-5500,330],FB]);
weg('land',[FB,[-5540,540],[-5600,690],[-5720,810],WS]);
weg('land',[DU.K(0,1),[-5760,-256],[-5850,-226],GS.K(2,1)]);weg('land',[GS.K(1,2),[-6040,20],[-6060,200],[-6030,380],[-6060,560],[-6000,760],WS]);
weg('land',[WS,[-5720,1030],[-5550,1110],KP]);weg('land',[KP,[-5220,1168],[-5090,1050],[-4960,936],SU.K(0,1)]);weg('land',[KP,[-5360,1262],LT],{privat:1});
weg('land',[ASR.P1,[-4920,-420],[-4860,-600],QU]);weg('land',[QU,[-4700,-880],[-4620,-920],RE.K(0,2)]);
weg('land',[QU,[-4920,-850],[-5040,-960],SB2],{privat:1});
weg('land',[RE.K(2,2),[-4300,-900],[-4190,-740],[-4160,-560],[-4230,-400],[-4360,-330],ASK.P2]);
weg('land',[RE.K(1,0),[-4440,-1230],[-4370,-1420],[-4420,-1590],[-4540,-1720],[-4600,-1800],KL.K(2,2)]);
weg('land',[KL.K(3,1),[-4500,-1980],[-4390,-2060],LN],{privat:1});weg('land',[KL.K(0,1),[-4920,-1940],[-5030,-1880],CE]);
weg('land',[DU.K(1,0),[-5586,-400],CN]);
berg([[CN,0],[-5470,-640,0],[-5510,-770,2],[-5640,-860,4],[-5690,-970,6],[-5620,-1090,10],[-5480,-1130,17],[-5380,-1200,25],[-5390,-1310,33],[-5500,-1390,40],[D1,42]]);
{weg('land',[D1,[-5690,-1470],D2],{bruecke:1,damm:1});const k=KA[KA.length-1];k.h=k.p.map(()=>42.2)}
berg([[D2,42],[-5890,-1500,43],[VP,46]]);
berg([[VP,46],[-5970,-1680,46],[-5880,-1770,42],[-5740,-1810,34],[-5580,-1826,24],[-5420,-1850,12],[-5270,-1850,2],[CE,0]]);
// Rennstrecke
weg('renn',[R0,[-1935,-818],[-1846,-900],[-1868,-1010],[-1960,-1030],[-2010,-960],[-2090,-940],[-2130,-1030],[-2080,-1120],[-2180,-1160],[-2290,-1130],R1,[-2240,-960],[-2210,-890],[-2300,-850],[-2270,-780],[-2170,-776]],{rund:1,privat:1});
for(const k of KA){const x=k.p[0][0],y=k.p[k.p.length-1][0];if(x<-3690||y<-3690)k.west=1}
// ---------- Nordland und Südland ----------
export const K_ALT=KA.length;const ZUS=KA.filter(k=>k.typ=='ort'&&VORORTE[KN[k.a].ort].id>=VORORTE.length-ORTE_NEU.length+AUSBAU).length;strassenNeu({brueckeH,kn,weg,bau,fertig,dreieck,anschluss,berg,at,rahmen,hoehen,O:VORORTE,NO,AL,IN,KN,KA,RAMPEN,OT});
// ---------- Neue Landstraßen schwingen seitlich: zwei Sinuswellen, an beiden Enden ausgeblendet. Wo es nicht passt: schwächer oder gespiegelt ----------
// Zuerst die alten Straßen (ohne Rücksicht auf die zweite Ausbaustufe, damit sie bleiben, wo sie waren), dann der Ausbau und dessen Straßen
// GQ = alte Trassen (nur für die Straßenerzeugung, damit keine Straße wandert), GN = gebaute Trassen mit gemeinsamen Strecken
const GQ=TRASSEN.map(t=>[t.q[0],...linienzug(t.q).flat()]);
const GN=GQ.slice();for(const[l,T]of VERBUND){const nah=(P,q)=>{let b=0,d=1e9;P.forEach((p,i)=>{const e=Math.hypot(p[0]-q[0],p[1]-q[1]);if(e<d){d=e;b=i}});return b};
  // Stücke übernehmen dieselben Punkt-Objekte: daran erkennt der Bau, was gemeinsam ist
  const S=T.map(([q,a,b])=>{const P=(q[0]=='o'?GQ:GN)[+q[1]],i=a?nah(P,a):0,j=b?nah(P,b):P.length-1;return i<=j?P.slice(i,j+1):P.slice(j,i+1).reverse()}),R=[...S[0]];
  for(const s of S.slice(1)){const a=R[R.length-1],a0=R[R.length-2],b=s[0],D=Math.hypot(b[0]-a[0],b[1]-a[1]);if(D<1){R.push(...s.slice(1));continue}
    const e=(u,v)=>{const n=Math.hypot(v[0]-u[0],v[1]-u[1]);return[(v[0]-u[0])/n*D,(v[1]-u[1])/n*D]},A=e(a0,a),B=e(b,s[1]),n=Math.ceil(D/12);
    for(let i=1;i<n;i++){const t=i/n,t2=t*t,t3=t2*t;R.push([0,1].map(k=>a[k]*(2*t3-3*t2+1)+A[k]*(t3-2*t2+t)+b[k]*(3*t2-2*t3)+B[k]*(t3-t2)))}R.push(...s)}
  GN[l]=R}
{const C=40,H=new Map(),hk=(x,z)=>Math.floor(x/C)*4096+Math.floor(z/C),rein=(p,k)=>{const q=hk(p[0],p[1]);(H.get(q)||H.set(q,[]).get(q)).push([p[0],p[1],k])};
  let ORT=VORORTE.filter(v=>v.id<VORORTE.length-ORTE_NEU.length+AUSBAU);for(const k of KA)if(k.typ!='ort'||ORT.some(v=>v.id==KN[k.a].ort))for(const p of k.p)rein(p,k);
  const schiene=new Map();for(const p of GQ.slice(0,3).flat()){/* RE 4 kam später: die Straßen bleiben, wo sie sind */const q=hk(p[0],p[1]);(schiene.get(q)||schiene.set(q,[]).get(q)).push(p)}
  const nahS=(x,z,r)=>{let d=1e9;const X=Math.floor(x/C),Y=Math.floor(z/C),n=Math.ceil(r/C);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(const p of schiene.get((X+i)*4096+Y+j)??[])d=Math.min(d,Math.hypot(p[0]-x,p[1]-z));return d};
  const sm=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  // wie viel Luft ein Punkt hat (negativ = zu nah): Küste, Seen, Orte, Sehenswürdigkeiten, Gleis, andere Straßen
  const luft=(k,p)=>{const[x,z]=p;let m=-kueste(x,z)-48;for(const s of SEEN){const d=Math.hypot(x-s.x,z-s.z);if(d<s.r*1.4+30)m=Math.min(m,d-seeRand(s,Math.atan2(x-s.x,z-s.z))-22)}
    for(const v of ORT){const d=Math.max(Math.abs(x-v.x)-v.ni*P/2,Math.abs(z-v.z)-v.nj*P/2);m=Math.min(m,d-30)}
    for(const o of ORTE_SEHEN)m=Math.min(m,Math.hypot(x-o.x,z-o.z)-o.r-14);m=Math.min(m,nahS(x,z,80)-55);
    const X=Math.floor(x/C),Y=Math.floor(z/C);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const q of H.get((X+i)*4096+Y+j)??[]){const o=q[2];if(o==k)continue;const g=[k.a,k.b].filter(n=>n==o.a||n==o.b);if(g.some(n=>Math.hypot(x-KN[n].x,z-KN[n].z)<190))continue;m=Math.min(m,Math.hypot(x-q[0],z-q[1])-BREIT[k.typ]-BREIT[o.typ]-14)}return m};
  const radius=P=>{let m=1e9;for(let i=2;i<P.length-2;i++){const a=P[i-2],b=P[i],c=P[i+2],s=Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]));if(s>1e-6)m=Math.min(m,Math.hypot(a[0]-b[0],a[1]-b[1])*Math.hypot(b[0]-c[0],b[1]-c[1])*Math.hypot(a[0]-c[0],a[1]-c[1])/(2*s))}return m};
  const schwung=von=>{for(let q=von;q<KA.length;q++){const k=KA[q];if(k.typ!='land'||k.alt||k.see||k.berg||k.bruecke||k.privat||k.h||k.l<260)continue;
    const p=k.p,S=[0];for(let i=1;i<p.length;i++)S.push(S[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const L=S[S.length-1];
    const basis=p.map(o=>Math.min(0,luft(k,o))),fest=p.map(o=>sm((nahS(o[0],o[1],160)-50)/110)),r0=radius(p),f1=(q-ZUS)*2.399,f2=(q-ZUS)*1.137;
    const aus=p.map((o,i)=>(46*Math.sin(S[i]/600*6.2832+f1)+16*Math.sin(S[i]/260*6.2832+f2))*sm((S[i]-25)/120)*sm((L-25-S[i])/120)*fest[i]);
    for(const m of[1,-1,.7,-.7,.45,-.45,.25,-.25]){const N=p.map((o,i)=>{if(!i||i==p.length-1)return o;const a=p[i-1],b=p[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,w=aus[i]*m;return[o[0]-(b[1]-a[1])/l*w,o[1]+(b[0]-a[0])/l*w]});
      if(radius(N)<Math.min(55,r0)||N.some((o,i)=>i&&i<N.length-1&&Math.abs(aus[i]*m)>.25&&luft(k,o)<basis[i]-.5))continue;
      for(const o of p){const c=H.get(hk(o[0],o[1])),j=c.findIndex(e=>e[2]==k);if(j>=0)c.splice(j,1)}for(const o of N)rein(o,k);k.p=N;k.l=N.reduce((s,o,i)=>i?s+Math.hypot(o[0]-N[i-1][0],o[1]-N[i-1][1]):0,0);k.kurvig=m;break}}};
  schwung(K_ALT);const K2=KA.length;ausbau({kn,weg,KN,KA,O:VORORTE});H.clear();ORT=VORORTE;for(const k of KA)for(const p of k.p)rein(p,k);schwung(K2);for(let i=K_ALT;i<KA.length;i++)KA[i].neu=1}
for(const k of KA){k.x0=k.z0=1e9;k.x1=k.z1=-1e9;for(const p of k.p){k.x0=Math.min(k.x0,p[0]);k.x1=Math.max(k.x1,p[0]);k.z0=Math.min(k.z0,p[1]);k.z1=Math.max(k.z1,p[1])}}
export const andere=(k,a)=>KA[k].a==a?KA[k].b:KA[k].a;
// Übergang Autobahn – Landstraße
export const ENDEN=KN.filter(q=>q.e.filter(e=>KA[e].typ=='bahn').length==1&&q.e.some(e=>KA[e].typ=='land'));
// ---------- Kürzeste Wege. Zustand = Kante*2 + (1, wenn rückwärts): Einbahn-Rampen und Fahrtrichtung zählen mit ----------
const ri=(k,vorn,r)=>{const p=k.p,n=p.length,i=vorn==(r>0)?[0,Math.min(2,n-1)]:[Math.max(0,n-3),n-1],l=Math.hypot(p[i[1]][0]-p[i[0]][0],p[i[1]][1]-p[i[0]][1])||1;return[(p[i[1]][0]-p[i[0]][0])/l*r,(p[i[1]][1]-p[i[0]][1])/l*r]};
export const ZST=KA.length*2;const RV=[],RH=[];for(const k of KA)for(const r of[1,-1]){RV.push(ri(k,true,r));RH.push(ri(k,false,r))}
export const zst=(k,r)=>k*2+(r>0?0:1),zEnde=s=>s&1?KA[s>>1].a:KA[s>>1].b;
// mögliche Fortsetzungen am Ende eines Zustands
export const WEITER=[];for(let s=0;s<ZST;s++){const e=zEnde(s),L=[];for(const q of KN[e].e){if(q==s>>1)continue;const k=KA[q],r=k.a==e?1:-1;if(k.ein&&r<0)continue;const t=zst(q,r),g=RH[s][0]*RV[t][0]+RH[s][1]*RV[t][1];if(g<(KN[e].glatt?.2:-.975))continue;L.push(t)}if(!L.length&&!KA[s>>1].ein)L.push(s^1);WEITER.push(L)}
// Kosten zu einem Zielknoten werden beim ersten Bedarf für das ganze Netz gerechnet und gemerkt
const INF=1e9,kost=s=>KA[s>>1].l/KA[s>>1].v*10,VOR=Array.from({length:ZST},()=>[]),ENDET=KN.map(()=>[]);for(let s=0;s<ZST;s++){for(const t of WEITER[s])VOR[t].push(s);ENDET[zEnde(s)].push(s)}
const LAGER=new Map();function feld(z){let f=LAGER.get(z);if(f){if(LAGER.size>300){LAGER.delete(z);LAGER.set(z,f)}return f}const D=new Float32Array(ZST).fill(INF),NX=new Int16Array(ZST).fill(-1),H=[],W=[];const rein=(w,s)=>{let i=H.length;H.push(s);W.push(w);while(i){const p=i-1>>1;if(W[p]<=w)break;H[i]=H[p];W[i]=W[p];i=p}H[i]=s;W[i]=w};
  for(const s of ENDET[z]){D[s]=0;rein(0,s)}while(H.length){const s=H[0],c=W[0],l=H.pop(),lw=W.pop(),n=H.length;if(n){let i=0;for(;;){let q=2*i+1;if(q>=n)break;if(q+1<n&&W[q+1]<W[q])q++;if(W[q]>=lw)break;H[i]=H[q];W[i]=W[q];i=q}H[i]=l;W[i]=lw}if(c>D[s]+1e-3)continue;const w=c+kost(s);for(const v of VOR[s])if(w<D[v]-1e-3){D[v]=w;NX[v]=s;rein(w,v)}}
  f={D,NX};LAGER.set(z,f);if(LAGER.size>600)LAGER.delete(LAGER.keys().next().value);return f}
// Kosten vom Ende des Zustands s bis zum Knoten z; nächster Zustand dorthin
export const kosten=(s,z)=>feld(z).D[s],naechster=(s,z)=>feld(z).NX[s];
export const vonKnoten=(n,z)=>{if(n==z)return 0;let b=INF;for(const q of KN[n].e){const k=KA[q],r=k.a==n?1:-1;if(k.ein&&r<0)continue;const c=kost(zst(q,r))+feld(z).D[zst(q,r)];if(c<b)b=c}return b};
// Straßenfläche schnell finden: Stützpunkte in Zellen
const Z=24,zell=new Map(),zk=(x,z)=>Math.floor(x/Z)*1000+Math.floor(z/Z);
for(const k of KA)k.p.forEach((p,i)=>{const q=zk(p[0],p[1]);(zell.get(q)||zell.set(q,[]).get(q)).push([p[0],p[1],k.id,i])});
// nächster Straßenpunkt im Umkreis (bis etwa 24 m): {d,k,i}
export function strasse(x,z){let b=null,bd=1e9;const X=Math.floor(x/Z),Y=Math.floor(z/Z);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const L=zell.get((X+i)*1000+Y+j);if(L)for(const q of L){const d=Math.hypot(q[0]-x,q[1]-z);if(d<bd){bd=d;b=q}}}return b?{d:bd,k:b[2],i:b[3]}:null}
// Höhe der Fahrbahn einer Kante an der Stelle (x,z), zwischen den Stützpunkten gemittelt
export function fahrHoehe(k,i,x,z){if(!k.h)return .2;const p=k.p,f=(u,v)=>{const X=p[v][0]-p[u][0],Z=p[v][1]-p[u][1],l=X*X+Z*Z||1,t=((x-p[u][0])*X+(z-p[u][1])*Z)/l;return t<0?null:k.h[u]+(k.h[v]-k.h[u])*Math.min(1,t)};return(i<p.length-1?f(i,i+1):null)??(i>0?f(i-1,i):null)??k.h[i]}
// Oberste Fahrbahn an (x,z), die nicht höher als y+1.4 liegt (y fehlt: nur ebenerdig); 0 = keine
export function fahrbahn(x,z,y=.2){let best=0;const X=Math.floor(x/Z),Y=Math.floor(z/Z),M=new Map();for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const L=zell.get((X+i)*1000+Y+j);if(L)for(const q of L){const d=(q[0]-x)**2+(q[1]-z)**2,a=M.get(q[2]);if(!a||d<a[0])M.set(q[2],[d,q[3]])}}for(const[id,[d,i]]of M){const k=KA[id],w=BREIT[k.typ]+.8;if(d>w*w+9)continue;if(k.h){if(d>(w+.2)**2)continue}else if(d>w*w)continue;const h=fahrHoehe(k,i,x,z);if(h<=y+1.4&&h>best)best=h}return best}
// Jede Straße in Reichweite zählt, nicht nur die nächste: neben einer schmalen Rampe liegt oft noch die breite Autobahn
export const aufStrasse=(x,z,mehr=0)=>{const X=Math.floor(x/Z),Y=Math.floor(z/Z);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const L=zell.get((X+i)*1000+Y+j);if(L)for(const q of L){const w=BREIT[KA[q[2]].typ]+.8+mehr,a=q[0]-x,b=q[1]-z;if(a*a+b*b<w*w)return true}}return false};
// befestigte Plätze (Landebahn, Raststätte, Fahrerlager)
export const BASIS=[-3216,-1186,-3006,-986],PLATZ=[[-1730,352,-1330,392],[-1540,392,-1330,424],[-2140,-800,-1980,-760],BASIS];
// Westland: Wüstenflugplatz, Vorfeld, Solarpark, Autokino, Steinbruchsohle
export const WPLATZ=[[-5480,540,-4960,584],[-5230,584,-5010,640],[-5176,494,-5124,540],[-4910,370,-4700,610],[-5760,-420,-5660,-340]];
export const PLATZA=[...PLATZ,...WPLATZ];
export const SPERR=[];                                          // Kreise [x,z,r], in denen keine Höfe und Felder entstehen
export const aufPlatz=(x,z,m=0)=>PLATZA.some(q=>x>q[0]-m&&x<q[2]+m&&z>q[1]-m&&z<q[3]+m);
// nächste Kante, auch weit weg
export function naechsteKante(x,z){const s=strasse(x,z);if(s)return s;let bd=1e9,b=null;for(const k of KA)for(let i=0;i<k.p.length;i+=2){const d=Math.hypot(k.p[i][0]-x,k.p[i][1]-z);if(d<bd){bd=d;b={d,k:k.id,i}}}return b}
export function knotenBei(x,z){let bd=1e9,b=0;for(const k of KN){const d=Math.hypot(k.x-x,k.z-z);if(d<bd){bd=d;b=k.id}}return b}
export function ortBei(x,z){let bd=1e9,b=null;for(const v of VORORTE){const d=Math.max(Math.abs(x-v.x)-v.ni*P/2,Math.abs(z-v.z)-v.nj*P/2);if(d<bd){bd=d;b=v}}return{v:b,d:bd}}
// Fahrlinie: rechts neben der Mitte. r = 1 in Kantenrichtung, sonst -1; spur 0 rechts, 1 links (nur Autobahn)
export function spurP(k,i,r,spur=0){const p=k.p,a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)];let dx=(b[0]-a[0])*r,dz=(b[1]-a[1])*r;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const o=k.typ=='bahn'?(spur?4.6:8.6):k.typ=='rampe'?0:k.typ=='land'?2.5:3.3;return{x:p[i][0]-dz*o,z:p[i][1]+dx*o,dx,dz}}
// liegt der Punkt im Umland (und nicht in der Stadt)?
export const draussen=(x,z)=>x<-RA-3;

// ---------- Bahn: vier Linien mit je zwei Gleisen. h = Höhe der Trasse (nur über Wasser höher als 0) ----------
export const LINIEN_B=TRASSEN.map((t,i)=>{const p=GN[i],S=[0];for(let j=1;j<p.length;j++)S.push(S[j-1]+Math.hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]));const h=new Float32Array(p.length),L=S[S.length-1],w=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  // Brücke: über breitem Wasser steigt die Trasse auf 6 m, damit Boote darunter durchpassen
  const nass=p.map(q=>kueste(q[0],q[1])>0);for(let a=0;a<p.length;a++)if(nass[a]){let b=a;while(b<p.length-1&&nass[b+1])b++;if(S[b]-S[a]>330)for(let j=a;j<=b;j++)h[j]=6*Math.min(w((S[j]-S[a])/160),w((S[b]-S[j])/160));a=b}
  // Über eine ebenerdige Autobahn geht es auf einer Brücke, lange Rampen auf beiden Seiten
  const ho=[];if(i>2)for(const k of KA)if(k.typ=='bahn'&&k.p[0][0]<-6500)for(let u=1;u<k.p.length;u++){if((k.h?.[u]??.2)>1)continue;const c=k.p[u-1],e=k.p[u];for(let j=1;j<p.length;j++){const f=p[j-1],g=p[j];if(Math.abs(c[0]-f[0])>40||Math.abs(c[1]-f[1])>40)continue;const D=(g[0]-f[0])*(e[1]-c[1])-(g[1]-f[1])*(e[0]-c[0]);if(Math.abs(D)<1e-9)continue;const a=((c[0]-f[0])*(e[1]-c[1])-(c[1]-f[1])*(e[0]-c[0]))/D,b=((c[0]-f[0])*(g[1]-f[1])-(c[1]-f[1])*(g[0]-f[0]))/D;if(a>=0&&a<=1&&b>=0&&b<=1)ho.push(S[j-1]+a*(S[j]-S[j-1]))}}
  for(const s0 of ho)for(let j=0;j<p.length;j++)h[j]=Math.max(h[j],7.6*w((270-Math.abs(S[j]-s0))/230));
  const l={i,n:t.n,weg:t.weg,farbe:t.farbe,p,S,h,L,st:[]};
  for(const[n,x,z,seite]of t.st){let b=0,d=1e9;p.forEach((q,j)=>{const e=Math.hypot(q[0]-x,q[1]-z);if(e<d){d=e;b=j}});l.st.push({n,t:['Marienthal','Asterburg','Falkenstadt','Dorado'].includes(n)?n+' Hbf':n,hbf:n=='Marienthal',s:Math.max(48,Math.min(L-48,S[b])),seite})}return l});
export function gleisP(l,s,o=0){const{p:P,S,h}=l;s=Math.max(0,Math.min(l.L,s));let a=0,b=S.length-1;while(b-a>1){const m=a+b>>1;S[m]<=s?a=m:b=m}const p=P[a],q=P[b],t=(s-S[a])/(S[b]-S[a]||1),p0=P[Math.max(0,a-1)],q1=P[Math.min(P.length-1,b+1)],T=(u,v)=>{const X=v[0]-u[0],Z=v[1]-u[1],n=Math.hypot(X,Z)||1;return[X/n,Z/n]},A=T(p0,q),B=T(p,q1);let dx=A[0]+(B[0]-A[0])*t,dz=A[1]+(B[1]-A[1])*t;const n=Math.hypot(dx,dz)||1;dx/=n;dz/=n;return{x:p[0]+(q[0]-p[0])*t-dz*o,z:p[1]+(q[1]-p[1])*t+dx*o,dx,dz,y:h[a]+(h[b]-h[a])*t}}
// Gemeinsame Strecken: l.f je Abschnitt: 1 = gehört einer früheren Linie (die baut Gleise, Masten, Übergänge), 2 = Weichenbereich dicht daneben
{const da=new Map();for(const l of LINIEN_B){const n=l.p.length,fr=LINIEN_B.slice(0,l.i).flatMap(o=>o.p);l.f=new Uint8Array(n);for(let j=1;j<n;j++)l.f[j-1]=da.has(l.p[j-1])&&da.has(l.p[j])?1:fr.some(q=>Math.abs(q[0]-l.p[j][0])<14&&Math.abs(q[1]-l.p[j][1])<14)?2:0;l.p.forEach(p=>da.set(p,l))}
  // Halte am selben Fleck sind ein Bahnhof: der erste führt die anderen in mit (r = -1: Linie läuft dort andersherum)
  for(const l of LINIEN_B)l.st.forEach((s,i)=>{const p=gleisP(l,s.s);for(const o of LINIEN_B.slice(0,l.i))for(const[k,q]of o.st.entries())if(!s.teil&&!q.teil&&q.n==s.n){const g=gleisP(o,q.s);if(Math.hypot(g.x-p.x,g.z-p.z)<3){s.teil=1;(q.mit??=[{l:o,i:k,r:1}]).push({l,i,r:Math.sign(g.dx*p.dx+g.dz*p.dz)})}}})}
export const gleisArt=(l,s)=>{let a=0,b=l.S.length-1;while(b-a>1){const m=a+b>>1;l.S[m]<=s?a=m:b=m}return l.f[a]};
// Meter bis zur nächsten Gleismitte (bis etwa 24 m, sonst 99)
const gz=new Map();for(const l of LINIEN_B)l.p.forEach((p,i)=>{const q=zk(p[0],p[1]);(gz.get(q)||gz.set(q,[]).get(q)).push([p,l.p[Math.min(l.p.length-1,i+1)]])});
export function gleisD(x,z){let b=99;const X=Math.floor(x/Z),Y=Math.floor(z/Z);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const L=gz.get((X+i)*1000+Y+j);if(L)for(const[p,q]of L){const ux=q[0]-p[0],uz=q[1]-p[1],l=ux*ux+uz*uz||1,t=Math.max(0,Math.min(1,((x-p[0])*ux+(z-p[1])*uz)/l)),d=Math.hypot(p[0]+ux*t-x,p[1]+uz*t-z);if(d<b)b=d}}return b}
// Schnittpunkt zweier Strecken a-b und c-d: [t,u] oder null
const kreuzt=(a,b,c,d)=>{const r0=b[0]-a[0],r1=b[1]-a[1],s0=d[0]-c[0],s1=d[1]-c[1],D=r0*s1-r1*s0;if(Math.abs(D)<1e-6)return null;const t=((c[0]-a[0])*s1-(c[1]-a[1])*s0)/D,u=((c[0]-a[0])*r1-(c[1]-a[1])*r0)/D;return t<0||t>=1||u<0||u>=1?null:[t,u]};
// Bahnübergänge. Liegen auf einer Straße mehrere dicht hintereinander, gehören sie zusammen (nb)
export const UEB=[];for(const k of KA)for(let i=1;i<k.p.length;i++){const a=k.p[i-1],b=k.p[i];if((k.h?.[i]??.2)>5||gleisD((a[0]+b[0])/2,(a[1]+b[1])/2)>9)continue;for(const l of LINIEN_B)for(let j=1;j<l.p.length;j++){const c=l.p[j-1];if(Math.abs(c[0]-a[0])>40||Math.abs(c[1]-a[1])>40)continue;const q=kreuzt(a,b,c,l.p[j]);if(!q)continue;const r0=b[0]-a[0],r1=b[1]-a[1],n=Math.hypot(r0,r1);const us=l.S[j-1]+q[1]*(l.S[j]-l.S[j-1]);if(gleisP(l,us).y>4.6)continue;const X=a[0]+r0*q[0],Y=a[1]+r1*q[0],da=l.f[j-1]==1&&UEB.find(u=>u.k==k.id&&Math.hypot(u.x-X,u.z-Y)<1);if(da){da.L.push({l,s:us});continue}UEB.push({L:[{l,s:us}],x:a[0]+r0*q[0],z:a[1]+r1*q[0],s:l.S[j-1]+q[1]*(l.S[j]-l.S[j-1]),l,k:k.id,dx:r0/n,dz:r1/n,y:k.h?.[i]??.2,zu:0})}}
for(const u of UEB)u.nb=UEB.filter(v=>v!=u&&v.k==u.k&&Math.hypot(v.x-u.x,v.z-u.z)<46);
// Stellen, an denen sich zwei Linien auf gleicher Höhe kreuzen: der Fahrplan hält sie frei
export const KREUZ=[];LINIEN_B.forEach((a,i)=>LINIEN_B.slice(i+1).forEach(b=>{for(let m=1;m<a.p.length;m++)for(let n=1;n<b.p.length;n++){const p=a.p[m],q=b.p[n];if(Math.abs(p[0]-q[0])>20||Math.abs(p[1]-q[1])>20)continue;/* gemeinsames Gleis ist keine Kreuzung */if(a.p[m-1]==q||a.p[m-1]==b.p[n-1]||p==q||p==b.p[n-1])continue;const c=kreuzt(a.p[m-1],p,b.p[n-1],q);if(c)KREUZ.push({a,b,sa:a.S[m-1]+c[0]*(a.S[m]-a.S[m-1]),sb:b.S[n-1]+c[1]*(b.S[n]-b.S[n-1]),x:p[0],z:p[1]})}}));
// ---------- Gebirge: Höhenraster (10 m). Straßen liegen auf einem eingeebneten Streifen ----------
export const BG={x0:-3260,z0:-2800,nx:122,nz:132,m:10};BG.x1=BG.x0+BG.nx*BG.m;BG.z1=BG.z0+BG.nz*BG.m;const BH=BG.h=new Float32Array((BG.nx+1)*(BG.nz+1));
{const RP=[];for(const k of KA)if(k.typ!='ort'&&k.p.some(p=>p[0]<BG.x1+60&&p[1]>BG.z0&&p[1]<BG.z1+60))k.p.forEach((p,i)=>RP.push([p[0],p[1],(k.h?.[i]??.2)-.5]));const PZ=new Map();for(const p of RP){const q=zk(p[0],p[1]);(PZ.get(q)||PZ.set(q,[]).get(q)).push(p)}
  const gip=[[-2610,-2140,168,300],[-2330,-2440,118,190],[-2930,-2330,128,200],[-2470,-1790,62,190],[-2790,-2560,70,170],[-2700,-1700,48,150]],glatt=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const natur=(x,z)=>{let h=0;for(const[a,b,H,r]of gip){const d=((x-a)**2+(z-b)**2)/(r*r);h=Math.max(h,H*Math.exp(-d*1.15))+Math.min(h,H*Math.exp(-d*1.15))*.35}h+=(Math.abs(Math.sin(x*.021+z*.009))*9+Math.abs(Math.sin(z*.027-x*.012+1))*8+Math.sin(x*.06)*Math.sin(z*.055)*3)*Math.min(1,h/45);const e=Math.min(x-BG.x0,BG.x1-x,z-BG.z0,BG.z1-z)/150,k=(-kueste(x,z)-46)/110;return h*glatt(Math.min(e,k,1))};
  for(let j=0;j<=BG.nz;j++)for(let i=0;i<=BG.nx;i++){const x=BG.x0+i*BG.m,z=BG.z0+j*BG.m;let h=natur(x,z),sw=0,sh=0,dm=1e9;const X=Math.floor(x/Z),Y=Math.floor(z/Z);for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){const L=PZ.get((X+a)*1000+Y+b);if(L)for(const p of L){const d=Math.hypot(p[0]-x,p[1]-z);if(d<dm)dm=d;const w=1/(Math.max(.8,d-15)**3);sw+=w;sh+=w*p[2]}}
    if(sw){const t=glatt((dm-19)/44);h=h*t+Math.max(0,sh/sw)*(1-t)}const g=Math.hypot(x-KN[GI].x,z-KN[GI].z);if(g<74)h=h*glatt((g-34)/40)+163.7*(1-glatt((g-34)/40));BH[j*(BG.nx+1)+i]=h<.05?0:h}}
// ---------- Weitere Raster im Westland: Canyon mit Staudamm, Tafelberge, Meteoritenkrater ----------
export const STAUSEE={x:-5690,z:-1610,rx:128,rz:104,y:39.4},BRUCH={x:-5200,z:-1010},KRATER={x:-5240,z:140,r:66};
const glatt=t=>t<=0?0:t>=1?1:t*t*(3-2*t),STUFEN=[0,11,24,39,55,72,90];
// Schichtstufen: flache Absätze, dazwischen steile Wände
const stufig=h=>{let i=0;while(i<STUFEN.length-2&&h>STUFEN[i+1])i++;const a=STUFEN[i],b=STUFEN[i+1],t=(h-a)/(b-a);return a+(b-a)*(t<.55?t*.22:.121+glatt((t-.55)/.4)*.879)};
const streckeD=(x,z,L)=>{let d=1e9;for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],ux=b[0]-a[0],uz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*ux+(z-a[1])*uz)/(ux*ux+uz*uz)));d=Math.min(d,Math.hypot(a[0]+ux*t-x,a[1]+uz*t-z))}return d};
export const TAL=[[-5690,-1474],[-5722,-1340],[-5770,-1200],[-5736,-1070],[-5690,-970]];
const welle=(x,z)=>.5+.27*Math.sin(x*.0102+z*.0061+1)+.2*Math.sin(z*.0131-x*.0072+2.2)+.13*Math.sin(x*.023+z*.019)+.08*Math.sin(x*.047-z*.039);
const canyon=(x,z)=>{const r=1-Math.abs(Math.sin(x*.0074+z*.0031+.6)+.55*Math.sin(z*.0107-x*.0028))*.9;let h=78*glatt(welle(x,z)*1.35-.12)*(1-.75*glatt(r*2.1-.9));const s=STAUSEE,e=Math.hypot((x-s.x)/s.rx,(z-s.z)/s.rz)*(1+.07*Math.sin(Math.atan2(x-s.x,z-s.z)*3+1));if(z<-1466+(x>-5600||x<-5780?70:0))h=Math.max(h,52*glatt((1.75-e)/.35));return h},
  see=(x,z)=>{const s=STAUSEE;return Math.hypot((x-s.x)/s.rx,(z-s.z)/s.rz)*(1+.07*Math.sin(Math.atan2(x-s.x,z-s.z)*3+1))};
const raster=(x0,z0,x1,z1,m,natur,o={})=>{const g={x0,z0,nx:Math.round((x1-x0)/m),nz:Math.round((z1-z0)/m),m,...o};g.x1=x1;g.z1=z1;g.h=new Float32Array((g.nx+1)*(g.nz+1));const PZ=new Map();for(const k of KA)if(k.typ!='ort'&&!k.damm)k.p.forEach((p,i)=>{if(p[0]<x0-70||p[0]>x1+70||p[1]<z0-70||p[1]>z1+70)return;const q=zk(p[0],p[1]);(PZ.get(q)||PZ.set(q,[]).get(q)).push([p[0],p[1],(k.h?.[i]??.2)-.5])});
  for(let j=0;j<=g.nz;j++)for(let i=0;i<=g.nx;i++){const x=x0+i*m,z=z0+j*m,rand=glatt(Math.min(Math.min(x-x0,x1-x,z-z0,z1-z)/(o.rand||110),(-kueste(x,z)-30)/90,1));let h=natur(x,z)*rand,sw=0,sh=0,dm=1e9;const X=Math.floor(x/Z),Y=Math.floor(z/Z);for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){const L=PZ.get((X+a)*1000+Y+b);if(L)for(const p of L){const d=Math.hypot(p[0]-x,p[1]-z);if(d<dm)dm=d;const w=1/(Math.max(.8,d-15)**3);sw+=w;sh+=w*p[2]}}
    if(sw){const t=glatt((dm-18)/40);h=h*t+Math.max(0,sh/sw)*(1-t)}if(o.stufig)h+=(stufig(h)-h)*glatt((dm-20)/12);if(o.nach)h=o.nach(x,z,h,dm);g.h[j*(g.nx+1)+i]=h<.05?0:h}return g};
export const CANYON=raster(-6190,-1960,-4990,-560,10,canyon,{stufig:1,nach(x,z,h,dm){const e=see(x,z),frei=glatt((dm-20)/14);
  if(z<-1452){if(e<1.12)h=Math.min(h,h+(38.6-h)*frei*glatt((1.12-e)/.1));else if(e<1.5)h=Math.max(h,43.5)}
  if(z>-1470){const d=streckeD(x,z,TAL);h=Math.min(h,Math.max(3.2,h+(3.2-h)*frei*glatt((74-d)/46)))}
  // Steinbruch: Abbausohlen in den Tafelberg geschnitten
  const b=Math.hypot(x-BRUCH.x,z-BRUCH.z);if(b<150){const s=b<44?1:b<60?13:b<76?25:b<92?37:47,off=x>BRUCH.x&&Math.abs(z-BRUCH.z-26)<30;if(b>44&&b<150&&!off&&dm>24)h=b<92?s:Math.max(h,47*glatt((150-b)/40));else if(b<=44)h=0}return h}});
export const TAFEL=raster(-5985,20,-5585,640,10,(x,z)=>{let h=0;for(const[a,b,H,r]of[[-5760,120,62,78],[-5840,300,74,92],[-5700,430,48,60],[-5890,500,38,56],[-5880,130,26,40]]){const d=Math.hypot(x-a,(z-b)*.85)*(1+.12*Math.sin(Math.atan2(x-a,z-b)*4+a));h=Math.max(h,H*(d<r*.62?1:glatt((r-d)/(r*.3))*.8+.2*glatt((r*1.6-d)/(r*.98))))}return h},{rand:40});
export const LOCHR=raster(-5370,10,-5110,270,10,(x,z)=>{const d=Math.hypot(x-KRATER.x,z-KRATER.z)/KRATER.r*(1+.05*Math.sin(Math.atan2(x-KRATER.x,z-KRATER.z)*5));return d<1?15*glatt((d-.42)/.55):15*glatt((1.85-d)/.85)},{rand:12});
// Die Raster überschneiden sich nicht
const kuppen=L=>(x,z)=>{let h=0;for(const[a,b,H,r]of L)h+=H*Math.exp(-(((x-a)**2+(z-b)**2)/(r*r))*1.4);return h+Math.min(1,h/6)*(Math.sin(x*.031+z*.017)+Math.sin(z*.043-x*.022))*1.1};
export const HUEGEL=[raster(-4960,-1540,-4580,-1120,10,kuppen([[-4830,-1400,27,95],[-4690,-1260,21,80],[-4870,-1230,17,75],[-4680,-1440,15,70]]),{rand:70}),raster(-4380,-1240,-4030,-980,10,kuppen([[-4210,-1110,23,90],[-4300,-1160,12,60],[-4130,-1050,15,70]]),{rand:60}),raster(-4290,820,-4020,1140,10,kuppen([[-4170,980,26,90],[-4100,900,15,60],[-4230,1070,12,55]]),{rand:60})];
export const RASTER=[BG,CANYON,TAFEL,LOCHR,...HUEGEL];const NALT=RASTER.length-1;
export const RNEU=RASTER_NEU.map(q=>raster(q.x0,q.z0,q.x1,q.z1,q.m,q.f,q.o));RASTER.push(...RNEU);
const inR=(g,x,z)=>x>g.x0&&x<g.x1&&z>g.z0&&z<g.z1;
export function rasterH(g,x,z){const u=(x-g.x0)/g.m,v=(z-g.z0)/g.m;if(u<0||v<0||u>=g.nx||v>=g.nz)return 0;const i=u|0,j=v|0,a=u-i,b=v-j,n=g.nx+1,H=g.h,h0=H[j*n+i],h1=H[j*n+i+1],h2=H[(j+1)*n+i+1],h3=H[(j+1)*n+i];return a>b?h0+(h1-h0)*a+(h2-h1)*b:h0+(h2-h3)*a+(h3-h0)*b}
const hartH=(x,z)=>{if(x<WX||z<NZ-460||z>SUEDZ+400){for(const g of RNEU)if(inR(g,x,z))return rasterH(g,x,z);return 0}if(x>-3690)return x<BG.x1&&x>BG.x0?rasterH(BG,x,z):0;for(let i=1;i<=NALT;i++)if(inR(RASTER[i],x,z))return rasterH(RASTER[i],x,z);return 0};
// ---------- Sanftes Hügelland im neuen Land: je Land ein 15-m-Raster. Rund um Küste, Orte, Seen, Sehenswürdigkeiten, Bahn und die alten Raster flach ----------
const gs=(x,z,a,b,q)=>Math.exp(-(((x-a)**2+(z-b)**2)/(q*q))),sm=(a,b,v)=>glatt((v-a)/(b-a));
// höchste Höhe an (x,z): Nord 26 m, Süd 14, Savanne 5, Wüste 12, Dschungel 22, Salzebene 0
const hub=(x,z)=>{if(x<WX){const salz=sm(.3,.55,gs(x,z,-7740,760,430)),dj=sm(.35,.7,gs(x,z,-11300,1650,1500)+gs(x,z,-10300,2100,900)*.8);return(12+10*dj)*(1-salz)}if(z<0)return 26;return 14-9*Math.min(1,gs(x,z,-4700,3900,1050)*1.3)};
const wellig=(x,z)=>sm(.16,.92,(Math.sin(x*.0119+z*.0047)+Math.sin(z*.0137-x*.0061+2)+.6*Math.sin(x*.0233+z*.0191+4)+.4*Math.sin(z*.029-x*.017)+2)/4);
const imLand=(x,z)=>Math.max(x<WX?WX-x:0,x<-298?Math.min(-298-x,-3300-z):0,x<-298?Math.min(-298-x,z-2440):0,Math.min(z-1300,-2640-x,x+3400));
function frei(x,z){let d=imLand(x,z);if(d<=0)return 0;d=Math.min(d,-kueste(x,z)-40);if(d<=0)return 0;
  for(const o of SEEN)if(o.neu)d=Math.min(d,Math.hypot(x-o.x,z-o.z)-o.r*1.3-20);
  for(const v of VORORTE)d=Math.min(d,Math.max(Math.abs(x-v.x)-v.ni*P/2,Math.abs(z-v.z)-v.nj*P/2)-45);
  for(const o of ORTE_SEHEN)d=Math.min(d,Math.hypot(x-o.x,z-o.z)-o.r-30);
  for(const g of RASTER)d=Math.min(d,Math.max(g.x0-x,x-g.x1,g.z0-z,z-g.z1)-10);
  return sm(0,130,d)}
// Kuppen: flache Landstraßen steigen mit dem Gelände, höchstens 5 %
{const C=60,H=new Map(),hk=(x,z)=>Math.floor(x/C)*4096+Math.floor(z/C),rein=(p,k)=>{const q=hk(p[0],p[1]);(H.get(q)||H.set(q,[]).get(q)).push([p[0],p[1],k])};
  for(const k of KA)for(const p of k.p)rein(p,k);for(const p of GN.flat())rein(p,null);
  const andereD=(k,x,z)=>{let d=1e9;const X=Math.floor(x/C),Y=Math.floor(z/C);for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)for(const q of H.get((X+i)*4096+Y+j)??[])if(q[2]!=k)d=Math.min(d,Math.hypot(x-q[0],z-q[1]));return d};
  for(let q=K_ALT;q<KA.length;q++){const k=KA[q];if(k.typ!='land'||k.see||k.berg||k.bruecke||k.privat||k.h||k.l<360)continue;
    const p=k.p,n=p.length,S=[0];for(let i=1;i<n;i++)S.push(S[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const L=S[n-1];
    const y=p.map(([x,z],i)=>hub(x,z)*wellig(x,z)*frei(x,z)*sm(35,130,andereD(k,x,z))*sm(30,110,S[i])*sm(30,110,L-S[i]));
    for(let i=1;i<n;i++)y[i]=Math.min(y[i],y[i-1]+.047*(S[i]-S[i-1]));for(let i=n-2;i>=0;i--)y[i]=Math.min(y[i],y[i+1]+.047*(S[i+1]-S[i]));
    for(let r=0;r<6;r++){const a=y.slice();for(let i=1;i<n-1;i++)y[i]=(a[i-1]+a[i]*2+a[i+1])/4}
    if(Math.max(...y)<1.5)continue;k.h=y.map(v=>.2+v);k.berg=1;k.kuppe=1}}
export const WEICH=[[-6960,-8160,-240,-3240],[-12720,-3360,-6720,3360],[-6960,1200,-240,6960]].map(([x0,z0,x1,z1])=>{const m=15,g={x0,z0,x1,z1,m,nx:(x1-x0)/m,nz:(z1-z0)/m},W=g.nx+1,N=W*(g.nz+1),dm=new Float32Array(N).fill(1e9),ziel=new Float32Array(N);g.h=new Float32Array(N);
  // Straßen und Gleise ins Raster stempeln: bis 20 m Straßenhöhe (meist 0), ab 75 m volles Gelände
  const stempel=(x,z,t)=>{if(x<x0-82||x>x1+82||z<z0-82||z>z1+82)return;const ci=Math.round((x-x0)/m),cj=Math.round((z-z0)/m);for(let j=Math.max(0,cj-6);j<=Math.min(g.nz,cj+6);j++)for(let i=Math.max(0,ci-6);i<=Math.min(g.nx,ci+6);i++){const d=Math.hypot(x0+i*m-x,z0+j*m-z),a=j*W+i;if(d<dm[a]){dm[a]=d;ziel[a]=t}}};
  for(const k of KA)if(k.typ!='ort')k.p.forEach((p,i)=>stempel(p[0],p[1],k.kuppe?Math.max(0,k.h[i]-.45):0));for(const p of GN.flat())stempel(p[0],p[1],0);
  // Gelände selbst nur alle 60 m rechnen und dazwischen mitteln (es ist weich, das spart Ladezeit)
  const C=4,cw=g.nx/C+1,G=new Float32Array(cw*(g.nz/C+1)).fill(-1),grob=(i,j)=>{const q=j*cw+i;if(G[q]<0){const x=x0+i*C*m,z=z0+j*C*m,f=frei(x,z);G[q]=f?f*hub(x,z)*wellig(x,z):0}return G[q]};
  for(let j=1;j<g.nz;j++)for(let i=1;i<g.nx;i++){const a=j*W+i,f=sm(28,82,dm[a]),I=i/C|0,J=j/C|0,u=i/C-I,v=j/C-J;let h=f>0?(grob(I,J)*(1-u)+grob(I+1,J)*u)*(1-v)+(grob(I,J+1)*(1-u)+grob(I+1,J+1)*u)*v:0;h=h*f+(f<1?ziel[a]*(1-f):0);g.h[a]=h<.05?0:h}return g});
const weichH=(x,z)=>{for(const g of WEICH)if(x>g.x0&&x<g.x1&&z>g.z0&&z<g.z1){const h=rasterH(g,x,z);if(h)return h}return 0};
export const bergH=(x,z)=>hartH(x,z)||weichH(x,z);
// Bauplatz einebnen (vor dem ersten Zeichnen aufrufen): bis r flach, dann über rand Meter auslaufend
export function ebnen(x,z,r,rand=40){const a=r+rand;for(const g of WEICH){if(x<g.x0-a||x>g.x1+a||z<g.z0-a||z>g.z1+a)continue;const W=g.nx+1;for(let j=Math.max(0,Math.ceil((z-a-g.z0)/g.m));j<=Math.min(g.nz,Math.floor((z+a-g.z0)/g.m));j++)for(let i=Math.max(0,Math.ceil((x-a-g.x0)/g.m));i<=Math.min(g.nx,Math.floor((x+a-g.x0)/g.m));i++)g.h[j*W+i]*=sm(r,a,Math.hypot(g.x0+i*g.m-x,g.z0+j*g.m-z))}}
// Liegt eine hochgelegte Kuppenstraße näher als r? Dort darf nichts eingeebnet werden
let KPP=null;export function kuppeNah(x,z,r){if(!KPP){KPP=[];for(const k of KA)if(k.kuppe)k.p.forEach((p,i)=>{if(k.h[i]>.7)KPP.push(p)})}const q=r*r;return KPP.some(p=>(p[0]-x)**2+(p[1]-z)**2<q)}
export const huegelig=(x0,z0,x1,z1)=>WEICH.some(g=>{if(x1<=g.x0||x0>=g.x1||z1<=g.z0||z0>=g.z1)return false;const W=g.nx+1;for(let j=Math.max(0,Math.floor((z0-g.z0)/g.m));j<=Math.min(g.nz,Math.ceil((z1-g.z0)/g.m));j++)for(let i=Math.max(0,Math.floor((x0-g.x0)/g.m));i<=Math.min(g.nx,Math.ceil((x1-g.x0)/g.m));i++)if(g.h[j*W+i]>0)return true;return false});
export const inBerg=(x,z)=>RASTER.some(g=>inR(g,x,z));
// ---------- Für die Verfolgung: Lage auf dem Netz, durchgehende Autobahnen, Lücken in der Mittelleitplanke ----------
// alle Kanten im Umkreis mit ihrem nächsten Stützpunkt: Map Kante -> [Abstand², Index]
export function kantenNah(x,z){const M=new Map(),X=Math.floor(x/Z),Y=Math.floor(z/Z);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const L=zell.get((X+i)*1000+Y+j);if(L)for(const q of L){const d=(q[0]-x)**2+(q[1]-z)**2,a=M.get(q[2]);if(!a||d<a[0])M.set(q[2],[d,q[3]])}}return M}
export const BAHNEN={};for(const k of KA){k.S=[0];for(let i=1;i<k.p.length;i++)k.S.push(k.S[i-1]+Math.hypot(k.p[i][0]-k.p[i-1][0],k.p[i][1]-k.p[i-1][1]));if(k.typ=='bahn'){const B=BAHNEN[k.nr]??={L:0,k:[],luecken:[]};k.s0=B.L;B.L+=k.l;B.k.push(k)}}
// Betriebsüberfahrten: etwa alle 450 m ist die Mittelleitplanke 28 m weit offen (umland.js lässt sie bei ENDEN weg)
for(const nr in BAHNEN){const B=BAHNEN[nr];let l=-200;for(const k of B.k)for(let i=1;i<k.p.length-1;i++){const s=k.s0+k.S[i],[x,z]=k.p[i];if(s-l<450||s<120||s>B.L-120||KA.some(q=>q.nr!=nr&&q.p.some(p=>Math.hypot(p[0]-x,p[1]-z)<42)))continue;l=s;B.luecken.push({s,x,z});ENDEN.push({x,z,luecke:1})}}
