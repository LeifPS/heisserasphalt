// Umland westlich der Stadt: Küste, Orte, Straßennetz. Nur Daten und Rechnung, gezeichnet wird in umland.js
export const P=72,RW=14,HB=29,CITY=288,RA=295;
// ---------- Küste ----------
export const LW={x0:-3560,x1:-250,z:1430};                     // grober Rahmen
const w3=(t,a,b,c)=>Math.sin(t*.0031+a)*70+Math.sin(t*.0083+b)*34+Math.sin(t*.021+c)*13;
const nord=x=>-1290+w3(x,.6,2.1,.3)+Math.max(0,-x-2750)**1.5*.018+Math.max(0,x+900)*.42,sued=x=>1330+w3(x,3.1,.4,1.7)-Math.max(0,-x-2650)**1.5*.02-Math.max(0,x+1000)*.40,west=z=>-3420+w3(z,1.2,4.4,2.2)+(z/900)**4*60,ost=z=>{const s=Math.min(1,Math.max(0,(Math.abs(z)-540)/160));return LW.x1+s*(45+w3(z,.2,3.3,5.1)*.75)};
// Meter außerhalb des Umlands (negativ = innen)
export const kueste=(x,z)=>Math.max(west(z)-x,x-ost(z),nord(x)-z,z-sued(x));
export const SEEN=[{x:-800,z:600,r:105,n:'Seebacher See'},{x:-2060,z:430,r:120,n:'Moorsee'},{x:-1390,z:-560,r:62,n:'Waldsee'}];
export const seeTiefe=(x,z)=>{let t=0;for(const s of SEEN){const w=Math.atan2(x-s.x,z-s.z),r=seeRand(s,w)-Math.hypot(x-s.x,z-s.z);if(r>t)t=r}return t};
export const seeRand=(s,w)=>s.r*(1+.16*Math.sin(w*2+s.x)+.09*Math.sin(w*3+s.z)+.04*Math.sin(w*7));
// ---------- Orte: eigene Raster, '.' = kein Block ----------
export const VORORTE=[
  {n:'Marienthal',x:-1800,z:-480,art:'stadt',plan:['hRUR.','RSMSt','aKZWH','JaSCL','.GeTh']},
  {n:'Lindenau',x:-820,z:-620,art:'dorf',plan:['RU','bR','T.']},
  {n:'Seebach',x:-640,z:900,art:'villen',plan:['VVh','.FV']},
  {n:'Fischbach',x:-3170,z:-420,art:'hafen',plan:['fR.','RtU','.Tf']},
  {n:'Grubenfeld',x:-2640,z:-900,art:'industrie',plan:['II','g3']},
  {n:'Waldheim',x:-1230,z:-1020,art:'wald',plan:['cc','R.']},
  {n:'Sonnenstrand',x:-1500,z:1070,art:'strand',plan:['oYV','.Po']},
  {n:'Altenburg',x:-2780,z:620,art:'altstadt',plan:['tM','Ut','R.','Th']},
  {n:'Möwitz',x:-430,z:-900,art:'dorf',plan:['b','R']}].map((v,id)=>({...v,id,ni:v.plan[0].length,nj:v.plan.length}));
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
const[MA,LI,SE,FI,GR,WA,SO,AL,MO]=VORORTE;
const E0=kn(-440,-6),W0=kn(-2950,-290),R0=kn(-2060,-800),R1=kn(-2330,-1030),FL=kn(-1326,404),BU=kn(-2560,668);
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
const A99=bau('A 99',[at(E0),[-610,44],[-770,62],[-930,10],[-1090,-110],[-1330,-196],[-1580,-184],[-1764,-124],[-1930,-20],[-2090,40],[-2250,70],[-2420,30],[-2700,-100],at(W0)]);
const sJ1=A99.nah(-1372,-198),sJ3=A99.nah(-2235,70),SUED=[0,1],F1=rahmen(A99,sJ1,SUED),F3=rahmen(A99,sJ3,SUED);
const N1=kn(...F1(0,190),{glatt:1}),N3=kn(...F3(0,190),{glatt:1});
const A7=bau('A 7',[at(N1),F1(0,240),F1(0,300),[-1335,210],[-1210,330],[-1135,480],[-1230,680],[-1400,810],[-1600,893],[-1820,893],[-2050,850],[-2215,740],[-2268,580],[-2240,410],F3(0,250),at(N3)]);
dreieck(A99,sJ1,SUED,A7,()=>N1,['a7']);dreieck(A99,sJ3,SUED,A7,()=>N3,['a7']);
const ASL=anschluss(A99,A99.nah(-690,56),[0,-1],'Lindenau'),ASM=anschluss(A99,A99.nah(-1830,-88),[0,-1],'Marienthal'),ASF=anschluss(A7,A7.nah(-1138,560),[-1,-.4],'Flug'),ASS=anschluss(A7,A7.nah(-1900,882),[0,1],'Sonnenstrand'),ASA=anschluss(A7,A7.nah(-2222,728),[-1,0],'Altenburg');
fertig(A99,E0,W0);fertig(A7,N1,N3);for(const f of RAMPEN)f();
export const OT={E0,W0,R0,R1,FL,BU,N1,N3};
// Landstraßen
weg('land',[TORE[4],E0]);
weg('land',[TORE[1],[-380,-222],[-520,-330],[-600,-520],[-672,-640],LI.K(2,1)]);
weg('land',[LI.K(0,1),[-980,-664],[-1040,-800],[-1080,-960],WA.K(2,1)]);
weg('land',[WA.K(0,2),[-1370,-930],[-1450,-770],[-1500,-600],[-1570,-520],MA.K(5,2)]);
weg('land',[ASL.P1,ASL.F(0,170),[-740,-230],[-830,-360],[-888,-440],LI.K(0,3)]);
weg('land',[TORE[7],[-390,226],[-480,380],[-500,560],[-590,700],SE.K(2,0)]);
weg('land',[SE.K(0,0),[-860,834],[-980,960],[-1140,1050],[-1300,1068],SO.K(3,1)]);
weg('land',[ASS.P1,[-1850,1030],[-1720,1064],SO.K(0,1)]);
weg('land',[SO.K(1,2),[-1600,1146],[-1760,1120],[-1960,1112],[-2200,1120],[-2460,1010],[-2700,860],[-2776,806],AL.K(1,4)]);
weg('land',[AL.K(1,0),[-2776,420],[-2700,370],[-2580,430],[-2440,560],[-2390,680],ASA.P1]);
weg('land',[W0,[-3010,-350],FI.K(3,2)]);
weg('land',[AL.K(0,1),[-2930,540],[-3080,420],[-3140,180],[-3230,-60],[-3212,-230],FI.K(1,3)]);
weg('land',[MA.K(0,2),[-2070,-510],[-2230,-560],[-2420,-560],[-2560,-680],[-2632,-770],GR.K(1,2)]);
weg('land',[GR.K(0,1),[-2790,-896],[-2900,-780],[-2990,-650],[-3110,-600],FI.K(2,0)]);
weg('land',[MA.K(1,0),[-1912,-720],[-1980,-770],R0]);
weg('land',[ASM.P1,[-1862,-250],MA.K(2,5)]);
weg('land',[ASF.P1,FL],{privat:1});
weg('land',[AL.K(2,2),[-2640,628],BU],{privat:1});
weg('land',[LI.K(2,0),[-690,-740],[-600,-860],[-530,-904],MO.K(0,1)]);
weg('land',[MO.K(1,2),[-388,-770],[-430,-600],[-392,-430],[-376,-300],TORE[1]]);
// Rennstrecke
weg('renn',[R0,[-1935,-818],[-1846,-900],[-1868,-1010],[-1960,-1030],[-2010,-960],[-2090,-940],[-2130,-1030],[-2080,-1120],[-2180,-1160],[-2290,-1130],R1,[-2240,-960],[-2210,-890],[-2300,-850],[-2270,-780],[-2170,-776]],{rund:1,privat:1});
export const andere=(k,a)=>KA[k].a==a?KA[k].b:KA[k].a;
// Übergang Autobahn – Landstraße
export const ENDEN=KN.filter(q=>q.e.filter(e=>KA[e].typ=='bahn').length==1&&q.e.some(e=>KA[e].typ=='land'));
// ---------- Kürzeste Wege. Zustand = Kante*2 + (1, wenn rückwärts): Einbahn-Rampen und Fahrtrichtung zählen mit ----------
const ri=(k,vorn,r)=>{const p=k.p,n=p.length,i=vorn==(r>0)?[0,Math.min(2,n-1)]:[Math.max(0,n-3),n-1],l=Math.hypot(p[i[1]][0]-p[i[0]][0],p[i[1]][1]-p[i[0]][1])||1;return[(p[i[1]][0]-p[i[0]][0])/l*r,(p[i[1]][1]-p[i[0]][1])/l*r]};
export const ZST=KA.length*2;const RV=[],RH=[];for(const k of KA)for(const r of[1,-1]){RV.push(ri(k,true,r));RH.push(ri(k,false,r))}
export const zst=(k,r)=>k*2+(r>0?0:1),zEnde=s=>s&1?KA[s>>1].a:KA[s>>1].b;
// mögliche Fortsetzungen am Ende eines Zustands
export const WEITER=[];for(let s=0;s<ZST;s++){const e=zEnde(s),L=[];for(const q of KN[e].e){if(q==s>>1)continue;const k=KA[q],r=k.a==e?1:-1;if(k.ein&&r<0)continue;const t=zst(q,r),g=RH[s][0]*RV[t][0]+RH[s][1]*RV[t][1];if(g<(KN[e].glatt?.2:-.975))continue;L.push(t)}if(!L.length&&!KA[s>>1].ein)L.push(s^1);WEITER.push(L)}
const INF=1e9,D=new Float64Array(ZST*KN.length).fill(INF),NX=new Int16Array(ZST*KN.length).fill(-1),NK=KN.length,kost=s=>KA[s>>1].l/KA[s>>1].v*10;
{const VOR=Array.from({length:ZST},()=>[]);for(let s=0;s<ZST;s++)for(const t of WEITER[s])VOR[t].push(s);for(let z=0;z<NK;z++){const Q=[];for(let s=0;s<ZST;s++)if(zEnde(s)==z){D[s*NK+z]=0;Q.push([0,s])}while(Q.length){let m=0;for(let i=1;i<Q.length;i++)if(Q[i][0]<Q[m][0])m=i;const[c,s]=Q[m];Q[m]=Q[Q.length-1];Q.pop();if(c>D[s*NK+z])continue;const w=c+kost(s);for(const v of VOR[s])if(w<D[v*NK+z]-1e-6){D[v*NK+z]=w;NX[v*NK+z]=s;Q.push([w,v])}}}}
// Kosten vom Ende des Zustands s bis zum Knoten z; nächster Zustand dorthin
export const kosten=(s,z)=>D[s*NK+z],naechster=(s,z)=>NX[s*NK+z];
export const vonKnoten=(n,z)=>{if(n==z)return 0;let b=INF;for(const q of KN[n].e){const k=KA[q],r=k.a==n?1:-1;if(k.ein&&r<0)continue;const c=kost(zst(q,r))+D[zst(q,r)*NK+z];if(c<b)b=c}return b};
// Straßenfläche schnell finden: Stützpunkte in Zellen
const Z=24,zell=new Map(),zk=(x,z)=>Math.floor(x/Z)*1000+Math.floor(z/Z);
for(const k of KA)k.p.forEach((p,i)=>{const q=zk(p[0],p[1]);(zell.get(q)||zell.set(q,[]).get(q)).push([p[0],p[1],k.id,i])});
// nächster Straßenpunkt im Umkreis (bis etwa 24 m): {d,k,i}
export function strasse(x,z){let b=null,bd=1e9;const X=Math.floor(x/Z),Y=Math.floor(z/Z);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const L=zell.get((X+i)*1000+Y+j);if(L)for(const q of L){const d=Math.hypot(q[0]-x,q[1]-z);if(d<bd){bd=d;b=q}}}return b?{d:bd,k:b[2],i:b[3]}:null}
// Höhe der Fahrbahn einer Kante an der Stelle (x,z), zwischen den Stützpunkten gemittelt
export function fahrHoehe(k,i,x,z){if(!k.h)return .2;const p=k.p,f=(u,v)=>{const X=p[v][0]-p[u][0],Z=p[v][1]-p[u][1],l=X*X+Z*Z||1,t=((x-p[u][0])*X+(z-p[u][1])*Z)/l;return t<0?null:k.h[u]+(k.h[v]-k.h[u])*Math.min(1,t)};return(i<p.length-1?f(i,i+1):null)??(i>0?f(i-1,i):null)??k.h[i]}
// Oberste Fahrbahn an (x,z), die nicht höher als y+1.4 liegt (y fehlt: nur ebenerdig); 0 = keine
export function fahrbahn(x,z,y=.2){let best=0;const X=Math.floor(x/Z),Y=Math.floor(z/Z),M=new Map();for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const L=zell.get((X+i)*1000+Y+j);if(L)for(const q of L){const d=(q[0]-x)**2+(q[1]-z)**2,a=M.get(q[2]);if(!a||d<a[0])M.set(q[2],[d,q[3]])}}for(const[id,[d,i]]of M){const k=KA[id],w=BREIT[k.typ]+.8;if(d>w*w+9)continue;if(k.h){if(d>(w+.2)**2)continue}else if(d>w*w)continue;const h=fahrHoehe(k,i,x,z);if(h<=y+1.4&&h>best)best=h}return best}
export const aufStrasse=(x,z,mehr=0)=>{const s=strasse(x,z);return!!s&&s.d<BREIT[KA[s.k].typ]+.8+mehr};
// befestigte Plätze (Landebahn, Raststätte, Fahrerlager)
export const PLATZ=[[-1730,352,-1330,392],[-1540,392,-1330,424],[-2140,-800,-1980,-760]];
export const aufPlatz=(x,z,m=0)=>PLATZ.some(q=>x>q[0]-m&&x<q[2]+m&&z>q[1]-m&&z<q[3]+m);
// nächste Kante, auch weit weg
export function naechsteKante(x,z){const s=strasse(x,z);if(s)return s;let bd=1e9,b=null;for(const k of KA)for(let i=0;i<k.p.length;i+=2){const d=Math.hypot(k.p[i][0]-x,k.p[i][1]-z);if(d<bd){bd=d;b={d,k:k.id,i}}}return b}
export function knotenBei(x,z){let bd=1e9,b=0;for(const k of KN){const d=Math.hypot(k.x-x,k.z-z);if(d<bd){bd=d;b=k.id}}return b}
export function ortBei(x,z){let bd=1e9,b=null;for(const v of VORORTE){const d=Math.max(Math.abs(x-v.x)-v.ni*P/2,Math.abs(z-v.z)-v.nj*P/2);if(d<bd){bd=d;b=v}}return{v:b,d:bd}}
// Fahrlinie: rechts neben der Mitte. r = 1 in Kantenrichtung, sonst -1; spur 0 rechts, 1 links (nur Autobahn)
export function spurP(k,i,r,spur=0){const p=k.p,a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)];let dx=(b[0]-a[0])*r,dz=(b[1]-a[1])*r;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const o=k.typ=='bahn'?(spur?4.6:8.6):k.typ=='rampe'?0:k.typ=='land'?2.5:3.3;return{x:p[i][0]-dz*o,z:p[i][1]+dx*o,dx,dz}}
// liegt der Punkt im Umland (und nicht in der Stadt)?
export const draussen=(x,z)=>x<-RA-3;
