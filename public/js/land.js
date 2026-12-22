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
export const BREIT={bahn:12.5,land:5,ort:7,renn:6.5},TEMPO={bahn:27,land:17,ort:10,renn:20};
const ka=(a,b,p,typ,o={})=>{let l=0;for(let i=1;i<p.length;i++)l+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);const k={a,b,p,typ,l,v:TEMPO[typ],id:KA.length,...o};KA.push(k);KN[a].e.push(k.id);KN[b].e.push(k.id);return k};
const at=k=>[KN[k].x,KN[k].z],linie=(a,b)=>{const A=KN[a],B=KN[b],n=Math.max(1,Math.round(Math.hypot(A.x-B.x,A.z-B.z)/6));return Array.from({length:n+1},(_,i)=>[A.x+(B.x-A.x)*i/n,A.z+(B.z-A.z)*i/n])};
// Weiche Kurve durch alle Punkte (Catmull-Rom); an Knotennummern wird in Kanten geteilt
function weg(typ,L,o={}){const Q=L.map(q=>typeof q=='number'?at(q):q),zu=o.rund,n=Q.length,g=i=>zu?Q[(i+n)%n]:i<0?[2*Q[0][0]-Q[1][0],2*Q[0][1]-Q[1][1]]:i>=n?[2*Q[n-1][0]-Q[n-2][0],2*Q[n-1][1]-Q[n-2][1]]:Q[i];let von=L[0],p=[Q[0]];
  for(let i=0;i<(zu?n:n-1);i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),m=Math.max(2,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/6));for(let s=1;s<=m;s++){const t=s/m,u=t*t,w=u*t;p.push([0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*u+(3*b[k]-a[k]-3*c[k]+d[k])*w)))}const e=L[(i+1)%n];if(typeof e=='number'){ka(von,e,p,typ,o);von=e;p=[at(e)]}}}
export const TORE={};                                           // Stadtkreuzung (0,j) -> Knoten
for(const j of[1,4,7])TORE[j]=kn(-CITY,(j-4)*P,{tor:j});
for(const v of VORORTE){v.k={};const da=(i,j)=>[0,-1].some(a=>[0,-1].some(b=>zelle(v,i+a,j+b)));for(let j=0;j<=v.nj;j++)for(let i=0;i<=v.ni;i++)if(da(i,j))v.k[i+','+j]=kn(vkx(v,i),vkz(v,j),{ort:v.id});const K=v.K=(i,j)=>v.k[i+','+j];
  for(let j=0;j<=v.nj;j++)for(let i=0;i<=v.ni;i++){if(zelle(v,i,j)||zelle(v,i,j-1))ka(K(i,j),K(i+1,j),linie(K(i,j),K(i+1,j)),'ort');if(zelle(v,i,j)||zelle(v,i-1,j))ka(K(i,j),K(i,j+1),linie(K(i,j),K(i,j+1)),'ort')}}
const[MA,LI,SE,FI,GR,WA,SO,AL,MO]=VORORTE;
const E0=kn(-440,-6),J1=kn(-1090,-80),J2=kn(-1764,-130),J3=kn(-2420,30),J4=kn(-1130,520),J5=kn(-1800,890),W0=kn(-2950,-290),R0=kn(-2060,-800),R1=kn(-2330,-1030),FL=kn(-1290,404),BU=kn(-2560,668),m1=kn(-770,62),m2=kn(-2090,40),m3=kn(-1400,800),m4=kn(-2270,620);
export const OT={E0,J1,J2,J3,J4,J5,W0,R0,R1,FL,BU};
// A 99 und A 7
weg('bahn',[E0,[-610,44],m1,[-930,10],J1,[-1400,-208],J2,[-1930,-20],m2,[-2250,70],J3,[-2700,-100],W0],{nr:'A 99'});
weg('bahn',[J1,[-1040,90],[-1010,300],J4,m3,[-1590,900],J5,[-2060,800],m4,[-2310,330],J3],{nr:'A 7'});
// Landstraßen
weg('land',[TORE[4],E0]);
weg('land',[TORE[1],[-380,-222],[-520,-330],[-600,-520],[-672,-640],LI.K(2,1)]);
weg('land',[LI.K(0,1),[-980,-664],[-1040,-800],[-1080,-960],WA.K(2,1)]);
weg('land',[WA.K(0,2),[-1370,-930],[-1450,-770],[-1500,-600],[-1570,-520],MA.K(5,2)]);
weg('land',[J1,[-1070,-230],[-1020,-370],[-960,-490],LI.K(0,3)]);
weg('land',[TORE[7],[-390,226],[-480,380],[-500,560],[-590,700],SE.K(2,0)]);
weg('land',[SE.K(0,0),[-860,834],[-980,960],[-1140,1050],[-1300,1068],SO.K(3,1)]);
weg('land',[J5,[-1800,960],[-1740,1040],SO.K(0,1)]);
weg('land',[SO.K(1,2),[-1600,1146],[-1760,1120],[-1960,1090],[-2200,1110],[-2460,1010],[-2700,860],[-2776,806],AL.K(1,4)]);
weg('land',[AL.K(1,0),[-2776,400],[-2700,270],[-2560,170],J3]);
weg('land',[W0,[-3010,-350],FI.K(3,2)]);
weg('land',[AL.K(0,1),[-2930,540],[-3080,420],[-3140,180],[-3230,-60],[-3212,-230],FI.K(1,3)]);
weg('land',[MA.K(0,2),[-2070,-510],[-2230,-560],[-2420,-560],[-2560,-680],[-2632,-770],GR.K(1,2)]);
weg('land',[GR.K(0,1),[-2790,-896],[-2900,-780],[-2990,-650],[-3110,-600],FI.K(2,0)]);
weg('land',[MA.K(1,0),[-1912,-720],[-1980,-770],R0]);
weg('land',[J2,[-1764,-210],MA.K(3,5)]);
weg('land',[J4,[-1200,470],FL],{privat:1});
weg('land',[AL.K(2,2),[-2640,628],BU],{privat:1});
weg('land',[LI.K(2,0),[-690,-740],[-600,-860],[-530,-904],MO.K(0,1)]);
weg('land',[MO.K(1,2),[-388,-770],[-430,-600],[-392,-430],[-376,-300],TORE[1]]);
// Rennstrecke
weg('renn',[R0,[-1935,-818],[-1846,-900],[-1868,-1010],[-1960,-1030],[-2010,-960],[-2090,-940],[-2130,-1030],[-2080,-1120],[-2180,-1160],[-2290,-1130],R1,[-2240,-960],[-2210,-890],[-2300,-850],[-2270,-780],[-2170,-776]],{rund:1,privat:1});
// kürzeste Wege (Zehntelsekunden) zwischen allen Knoten, dazu die erste Kante
const n=KN.length;export const WEG=KN.map((_,i)=>KN.map((_,j)=>i==j?0:1e9)),ERST=KN.map(()=>Array(n).fill(-1));
for(const k of KA){const c=k.l/k.v*10;if(c<WEG[k.a][k.b]){WEG[k.a][k.b]=WEG[k.b][k.a]=c;ERST[k.a][k.b]=ERST[k.b][k.a]=k.id}}
for(let k=0;k<n;k++)for(let i=0;i<n;i++){const a=WEG[i][k];if(a<1e8)for(let j=0;j<n;j++){const c=a+WEG[k][j];if(c<WEG[i][j]-1e-6){WEG[i][j]=c;ERST[i][j]=ERST[i][k]}}}
export const andere=(k,a)=>KA[k].a==a?KA[k].b:KA[k].a;
// Abfahrten: Autobahnknoten, an denen etwas anderes abzweigt. ENDEN: hier wird die Autobahn zur Landstraße
export const ABF=KN.filter(q=>q.e.filter(e=>KA[e].typ=='bahn').length>1&&q.e.length>2),ENDEN=KN.filter(q=>q.e.filter(e=>KA[e].typ=='bahn').length==1);
// Straßenfläche schnell finden: Stützpunkte in Zellen
const Z=24,zell=new Map(),zk=(x,z)=>Math.floor(x/Z)*1000+Math.floor(z/Z);
for(const k of KA)k.p.forEach((p,i)=>{const q=zk(p[0],p[1]);(zell.get(q)||zell.set(q,[]).get(q)).push([p[0],p[1],k.id,i])});
// nächster Straßenpunkt im Umkreis (bis etwa 24 m): {d,k,i}
export function strasse(x,z){let b=null,bd=1e9;const X=Math.floor(x/Z),Y=Math.floor(z/Z);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const L=zell.get((X+i)*1000+Y+j);if(L)for(const q of L){const d=Math.hypot(q[0]-x,q[1]-z);if(d<bd){bd=d;b=q}}}return b?{d:bd,k:b[2],i:b[3]}:null}
export const aufStrasse=(x,z,mehr=0)=>{const s=strasse(x,z);return!!s&&s.d<BREIT[KA[s.k].typ]+.8+mehr};
// befestigte Plätze (Landebahn, Raststätte, Fahrerlager)
export const PLATZ=[[-1690,352,-1290,392],[-1500,392,-1290,424],[-2140,-800,-1980,-760]];
export const aufPlatz=(x,z,m=0)=>PLATZ.some(q=>x>q[0]-m&&x<q[2]+m&&z>q[1]-m&&z<q[3]+m);
// nächste Kante, auch weit weg
export function naechsteKante(x,z){const s=strasse(x,z);if(s)return s;let bd=1e9,b=null;for(const k of KA)for(let i=0;i<k.p.length;i+=2){const d=Math.hypot(k.p[i][0]-x,k.p[i][1]-z);if(d<bd){bd=d;b={d,k:k.id,i}}}return b}
export function knotenBei(x,z){let bd=1e9,b=0;for(const k of KN){const d=Math.hypot(k.x-x,k.z-z);if(d<bd){bd=d;b=k.id}}return b}
export function ortBei(x,z){let bd=1e9,b=null;for(const v of VORORTE){const d=Math.max(Math.abs(x-v.x)-v.ni*P/2,Math.abs(z-v.z)-v.nj*P/2);if(d<bd){bd=d;b=v}}return{v:b,d:bd}}
// Fahrlinie: rechts neben der Mitte. r = 1 in Kantenrichtung, sonst -1; spur 0 rechts, 1 links (nur Autobahn)
export function spurP(k,i,r,spur=0){const p=k.p,a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)];let dx=(b[0]-a[0])*r,dz=(b[1]-a[1])*r;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const o=k.typ=='bahn'?(spur?4.6:8.6):k.typ=='land'?2.5:3.3;return{x:p[i][0]-dz*o,z:p[i][1]+dx*o,dx,dz}}
// liegt der Punkt im Umland (und nicht in der Stadt)?
export const draussen=(x,z)=>x<-RA-3;
