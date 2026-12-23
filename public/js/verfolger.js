// Fahrkunst der Polizei: freie Wege prüfen, Straßennetz, Ausbremsen, Einkesseln, Hindernis-Fühler und Wegsuche zu Fuß
import {G,cl,wd,rnd,hyp,dist} from './state.js';
import {CARS} from './models.js';
import {N,P,RAND,RA,knoten,boden,stoss,nah} from './world.js';
import {vF} from './physik.js';
import {route,lenke,drin,spurPkt,kante,einfaedeln,zielK,zielKosten,stadtWeg,geheZu} from './ki.js';
import {KN,KA,TORE,BREIT,BAHNEN,kantenNah,fahrHoehe,kosten,zst,zEnde,draussen} from './land.js';
import {voraus} from './taktik.js';
const vz=v=>v<0?-1:1;
// ---------- Ist der Weg frei? ----------
// Strahl mit Breite r auf Fahrzeughöhe (gleiche Regel wie stoss), st = Steigung. Liefert die freie Strecke bis max.
export function blick(x,z,y,dx,dz,max,r,st=0){let b=max;const ix=1/(dx||1e-9),iz=1/(dz||1e-9);
  for(let t=0;t<b+7;t+=6)for(const c of nah(x+dx*Math.min(t,max),z+dz*Math.min(t,max))){const a0=(c.x0-r-x)*ix,a1=(c.x1+r-x)*ix,b0=(c.z0-r-z)*iz,b1=(c.z1+r-z)*iz,n=Math.max(Math.min(a0,a1),Math.min(b0,b1)),f=Math.min(Math.max(a0,a1),Math.max(b0,b1));if(n>f||f<0||n>=b)continue;const Y=y+st*Math.max(0,n);if(Y>=c.y1-.3||Y+1.6<c.y0)continue;if(c.o){const[X,Q,hx,hz,s,k]=c.o,u=(x-X)*k-(z-Q)*s,v=(x-X)*s+(z-Q)*k,iu=1/(dx*k-dz*s||1e-9),iv=1/(dx*s+dz*k||1e-9),p0=(-hx-r-u)*iu,p1=(hx+r-u)*iu,q0=(-hz-r-v)*iv,q1=(hz+r-v)*iv,n2=Math.max(Math.min(p0,p1),Math.min(q0,q1)),f2=Math.min(Math.max(p0,p1),Math.max(q0,q1));if(n2>f2||f2<0||n2>=b)continue;if(n2>0){b=n2;continue}}
    if(n<=0){if(((c.x0+c.x1)/2-x)*dx+((c.z0+c.z1)/2-z)*dz<=0)continue;return 0}b=n}return b}
// Gelände zwischen zwei Punkten: keine Klippe, kein Wasser, keine Brückenkante
function gelaende(ax,az,ay,bx,bz,by){if(ax>-RA&&bx>-RA)return true;const d=hyp(bx-ax,bz-az),n=Math.ceil(d/5);let h=ay;for(let i=1;i<=n;i++){const t=i/n,q=boden(ax+(bx-ax)*t,az+(bz-az)*t,h);if(q<-.1||Math.abs(q-h)>d/n*.32+.25)return false;h=q}return by==null||Math.abs(h-by)<1.6}
export function wegFrei(c,x,z,y,r=c.W/2+.25,luft=2.5){const dx=x-c.x,dz=z-c.z,d=hyp(dx,dz)||1,dy=y-c.y;if(Math.abs(dy)>1.2+d*.16)return false;return blick(c.x,c.z,c.y,dx/d,dz/d,d,r,dy/d)>=d-luft&&gelaende(c.x,c.z,c.y,x,z,y)}
// ---------- Wo auf dem Netz? k Kante, s Meter ab Kantenanfang, lat Meter neben der Mitte (+ = Fahrbahn in Kantenrichtung) ----------
export function wo(x,z,y,alt){let B=null,bw=1e9;for(const[id,[d2,i]]of kantenNah(x,z)){const k=KA[id],p=k.p,n=p.length;let b=null;for(const j of[i-1,i]){if(j<0||j>=n-1)continue;const X=p[j+1][0]-p[j][0],Z=p[j+1][1]-p[j][1],l=hyp(X,Z)||1,t=cl(((x-p[j][0])*X+(z-p[j][1])*Z)/l,0,l),e=hyp(p[j][0]+X/l*t-x,p[j][1]+Z/l*t-z);if(!b||e<b.d)b={d:e,k:id,i:t>l/2?j+1:j,s:k.S[j]+t,dx:X/l,dz:Z/l,j}}
    if(!b)continue;const h=k.h?fahrHoehe(k,b.i,x,z):.2,dh=y==null?0:Math.abs(h-y);if(dh>3)continue;const w=b.d-BREIT[k.typ]*.8+Math.max(0,dh-.8)*4-(id==alt?2.5:0);if(w<bw){bw=w;B=b;B.lat=(x-p[b.j][0])*-b.dz+(z-p[b.j][1])*b.dx}}
  if(B){B.nr=KA[B.k].nr;B.S=B.nr?KA[B.k].s0+B.s:0;B.seite=vz(B.lat);B.auf=B.d<BREIT[KA[B.k].typ]+4}return B}
// Punkt auf einer Kante bzw. auf einer ganzen Autobahn
function punkt(k,s,lat){const S=k.S,p=k.p;let a=0,b=S.length-1;s=cl(s,0,k.l);while(b-a>1){const m=a+b>>1;S[m]<=s?a=m:b=m}const l=S[b]-S[a]||1,t=(s-S[a])/l,X=(p[b][0]-p[a][0])/l,Z=(p[b][1]-p[a][1])/l;return{x:p[a][0]+(p[b][0]-p[a][0])*t-Z*lat,z:p[a][1]+(p[b][1]-p[a][1])*t+X*lat,dx:X,dz:Z}}
function bahnP(nr,s,lat){const B=BAHNEN[nr];s=cl(s,1,B.L-1);const k=B.k.find(k=>s<=k.s0+k.l)||B.k[B.k.length-1];return punkt(k,s-k.s0,lat)}
// Lage und Fahrtrichtung des Verdächtigen, zehnmal je Sekunde
const MP={t:-1,w:null,r:1,v:0,dx:0,dz:1,st:false};
export function ichLage(){const m=G.me;if(G.t<MP.t&&G.t>MP.t-1)return MP;MP.t=G.t+.1;const c=m.car,v=MP.v=c?hyp(c.vx,c.vz):0;if(v>2){MP.dx=c.vx/v;MP.dz=c.vz/v}else if(c){MP.dx=Math.sin(c.h);MP.dz=Math.cos(c.h)}
  MP.w=draussen(m.x,m.z)?wo(m.x,m.z,m.y,MP.w?.k):null;if(MP.w)MP.r=vz(MP.dx*MP.w.dx+MP.dz*MP.w.dz);
  // in der Stadt: Achse der Straße, auf der er fährt
  MP.st=false;if(!draussen(m.x,m.z)){const lx=Math.abs(MP.dx)>Math.abs(MP.dz),q=lx?m.z:m.x,o=knoten(cl(Math.round((q+RAND)/P),0,N));if(Math.abs(q-o)<8&&Math.max(Math.abs(MP.dx),Math.abs(MP.dz))>.85){MP.st=true;MP.ax=lx?vz(MP.dx):0;MP.az=lx?0:vz(MP.dz);MP.o=o}}return MP}
// Ist der Wagen VOR dem Verdächtigen auf derselben Fahrbahn? {q Meter Vorsprung, dx, dz Fahrtrichtung dort, pt(m, quer) Punkt voraus, lat Spur des Verdächtigen}
function vorn(c){const M=ichLage(),m=G.me,dy=Math.abs(c.y-m.y);if(!m.car||M.v<2.5)return null;const w=c.ai.wo;
  if(M.w?.auf&&w?.auf){const a=M.w,r=M.r,kt=KA[a.k].typ;let q=null;if(a.nr&&a.nr==w.nr){if(a.seite==w.seite)q=(w.S-a.S)*r;else return null}else if(a.k==w.k)q=(w.s-a.s)*r;
    if(q!=null){if(q<3||q>190)return null;const g=kt=='bahn'?null:kt=='land'?3:kt=='rampe'?1.4:4.5,lat=g?cl(a.lat,-g,g):a.seite*cl(Math.abs(a.lat),4.2,10.6);return{q,dx:w.dx*r,dz:w.dz*r,lat,clat:w.lat,g,sei:a.seite,r,pt:(ab,o)=>a.nr?bahnP(a.nr,w.S+ab*r,o):punkt(KA[w.k],w.s+ab*r,o)}}}
  const X=c.x-m.x,Z=c.z-m.z,ax=M.st?M.ax:M.dx,az=M.st?M.az:M.dz,q=X*ax+Z*az,l=-X*az+Z*ax;if(q<3||q>(M.st?95:55)||Math.abs(l)>9||dy>3||!wegFrei(c,m.x,m.z,m.y,.6))return null;
  const o=M.st?(M.ax?M.o*M.ax:-M.o*M.az):-m.x*az+m.z*ax,mitte=o,ml=-m.x*az+m.z*ax-mitte;return{q,dx:ax,dz:az,lat:cl(ml,-4.5,4.5),clat:-c.x*az+c.z*ax-mitte,g:4.5,sei:0,r:1,pt:(ab,o)=>{const s=c.x*ax+c.z*az+ab,u=mitte+o;return{x:ax*s-az*u,z:az*s+ax*u}}}}
// ---------- Planung auf dem Straßennetz ----------
const rich=(ai,k,s,r)=>{ai.pfad=[];ai.spur=ai.rolle=='links'?1:ai.rolle=='rechts'?0:ai.spur??0;const v=r>0?s:k.l-s;kante(ai,k,r,Math.min(k.l-1,v+7),KN[zEnde(zst(k.id,r))].glatt?0:12);ai.fest=0;ai.vg=null};
const haengeAn=(ai,V)=>{const g=ai.g;route(ai,V);if(ai.g!=g){ai.vg=g?.k;ai.vr=g?.r}},faehrt=(ai,k,r)=>!ai.fest&&ai.pfad?.length&&ai.g&&(ai.g.k==k&&ai.g.r==r||ai.vg==k&&ai.vr==r);
const kost=(A,r,s,Z)=>{const k=KA[A.k];return(r>0?k.l-s:s)/k.v*10+zielK(n=>kosten(zst(k.id,r),n),Z)};
const strecke=(ai,nr,a,b,lat0,lat1)=>{const d=vz(b-a),n=Math.max(1,Math.ceil(Math.abs(b-a)/16));for(let i=1;i<=n;i++){const t=i/n,q=bahnP(nr,a+(b-a)*t,lat0+(lat1-lat0)*Math.min(1,i/3));ai.pfad.push({x:q.x,z:q.z,weit:1,dx:q.dx*d,dz:q.dz*d})}};
// über eine Lücke in der Mittelleitplanke auf die andere Fahrbahn
function wechsel(ai,A,g,zu){const s=A.seite,d=vz(Math.abs(g-A.S)<20?(ai.dir||1):g-A.S);ai.pfad=[];const a=g-15*d;if((a-A.S)*d>12)strecke(ai,A.nr,A.S,a,A.lat,s*5.2);for(const[ab,l]of[[-7,2.9],[0,0],[7,-2.9],[15,-5.2]]){const q=bahnP(A.nr,g+ab*d,l*s);ai.pfad.push({x:q.x,z:q.z,weit:1,dx:q.dx*d,dz:q.dz*d})}const nr=A.nr;if(zu!=null)strecke(ai,nr,g+18*d,zu,-s*5.2,-s*6.6);ai.fest=1}
export function plane(c,Z,ich){const ai=c.ai,M=ichLage();
  if(!draussen(c.x,c.z)){planeStadt(c,Z);return}
  const A=ai.wo;if(!A){if(!ai.pfad?.length||!ai.g)Object.assign(ai,einfaedeln(c),{fest:0});return}
  const k=KA[A.k],T=draussen(Z.x,Z.z)?(ich&&Z.ich&&M.w?M.w:wo(Z.x,Z.z,ich?Z.y:null)):null,br=vz(Math.sin(c.h)*A.dx+Math.cos(c.h)*A.dz);
  // an Kreuzungen erst fertig abbiegen
  if(!ai.neu&&ai.pfad?.length>2&&!ai.fest&&(Math.min(A.s,k.l-A.s)<17&&k.typ!='bahn'))return;ai.neu=0;
  if(T?.nr&&Z.dx!=null)T.seite=vz(Z.dx*T.dx+Z.dz*T.dz)*(M.w?.nr?M.w.seite*M.r:1);const Q={x:Z.x,z:Z.z};if(T&&T.d<40){Q.kante={k:T.k,i:T.i};if(T.nr)Q.r=T.seite}
  if(A.nr){const nr=A.nr,B=BAHNEN[nr];
    if(T?.nr==nr&&T.auf){const vor=T.S-A.S;if(T.seite==A.seite){const d=Math.abs(vor)<8?br:vz(vor),lat=A.seite*(ai.rolle=='links'?4.8:ai.rolle=='rechts'?9:7);ai.pfad=[];ai.g=null;ai.dir=d;strecke(ai,nr,A.S,T.S+d*60,A.lat,lat);ai.fest=1;return}
      let b=1e9,g=null;const mv=ich?M.v*M.r:0;for(const l of B.luecken){const w=Math.abs(l.s-A.S),t=w/28,q=w+Math.abs(l.s-(T.S+mv*t))*.9+(vz(l.s-A.S)!=br&&w>12?50:0)+(ai.lue==l.s?-60:0);if(q<b){b=q;g=l.s}}
      if(g!=null){ai.lue=g;ai.g=null;const t=Math.abs(g-A.S)/28;ai.dir=br;const zu=T.S+mv*t;wechsel(ai,A,g,Math.abs(zu-g)<40?g+40*vz(zu-g):zu);return}}
    // Ziel liegt an einer anderen Straße: weiterfahren oder an der nächsten Lücke wenden
    const a=kost(A,A.seite,A.s,Q)+(br==A.seite?0:25);let b=1e9,g=null;for(const l of B.luecken){const kl=B.k.find(k=>l.s<=k.s0+k.l),w=Math.abs(l.s-A.S)/2.6+25+kost({k:kl.id},-A.seite,l.s-kl.s0,Q);if(w<b){b=w;g=l}}
    if(b<a-20){ai.dir=br;wechsel(ai,A,g.s,g.s-A.seite*60);ai.g=null;return}
    if(faehrt(ai,A.k,A.seite))return;rich(ai,k,A.s,A.seite);return}
  let r;if(T&&T.k==A.k){const d=T.s-A.s;r=Math.abs(d)<10?br:vz(d)}else{const w=i=>(i<0&&k.ein?400:0)+kost(A,i,A.s,Q)+(i==br?0:30)-(faehrt(ai,A.k,i)?8:0);r=w(1)<=w(-1)?1:-1}
  if(faehrt(ai,A.k,r))return;rich(ai,k,A.s,r)}
function planeStadt(c,Z){const ai=c.ai,u=(c.x+RAND)/P,v=(c.z+RAND)/P,i=cl(Math.round(u),0,N),j=cl(Math.round(v),0,N),ox=Math.abs(c.x-knoten(i)),oz=Math.abs(c.z-knoten(j)),f=[Math.sin(c.h),Math.cos(c.h)];
  let zx=Z.x,zz=Z.z;if(draussen(zx,zz)){let b=1e9;for(const t in TORE){const w=stadtWeg(c.x,c.z,t)+zielKosten(TORE[t],Z)*1.2;if(w<b){b=w;zx=KN[TORE[t]].x;zz=KN[TORE[t]].z}}}
  if(ox<17&&oz<17&&!ai.neu&&ai.pfad?.length)return;ai.neu=0;
  const L=[];const auf=(n,m,d,ab)=>{if(drin(n,m)&&drin(n-d[0],m-d[1]))L.push([n,m,d,ab])};const kr=ox<12&&oz<12;
  if(kr)for(const d of[[0,1],[1,0],[0,-1],[-1,0]])auf(i+d[0],j+d[1],d,(c.x-knoten(i))*d[0]+(c.z-knoten(j))*d[1]);
  else if(ox<=oz||ox<9){const a=cl(Math.floor(v),0,N-1),w=c.z-knoten(a);auf(i,a+1,[0,1],w);auf(i,a,[0,-1],P-w)}else{const a=cl(Math.floor(u),0,N-1),w=c.x-knoten(a);auf(a+1,j,[1,0],w);auf(a,j,[-1,0],P-w)}
  let B=null,b=1e9;for(const q of L){const[n,m,d,ab]=q,kx=knoten(n),kz=knoten(m),rest=P-ab,vor=(zx-c.x)*d[0]+(zz-c.z)*d[1],quer=Math.abs((zx-c.x)*d[1])+Math.abs((zz-c.z)*d[0]);let w=quer<9&&vor>=-4&&vor<rest+4?vor-60:rest+Math.abs(kx-zx)+Math.abs(kz-zz);const h=d[0]*f[0]+d[1]*f[1];w+=h<-.4?22:h<.4?7:0;if(w<b){b=w;B=q}}
  if(!B)return;const[n,m,d,ab]=B;ai.g=null;ai.fest=0;ai.i=n;ai.j=m;ai.d=d;ai.pfad=ab<P-24?[spurPkt(n-d[0],m-d[1],d,Math.max(kr?9.4:0,ab+8))]:[]}
// Pfad abfahren: Punkt voraus und Tempo, das die nächsten Kurven erlauben
function folge(c,V,vmax){const ai=c.ai,p=ai.pfad,f=Math.max(0,vF(c));let g=0;while(!ai.fest&&p.length<4&&g++<8)haengeAn(ai,V);
  while(p.length>1){const a=p[0],b=p[1],X=b.x-a.x,Z=b.z-a.z,e=hyp(a.x-c.x,a.z-c.z);if(e<4||(c.x-a.x)*X+(c.z-a.z)*Z>0&&e<26){p.shift();if(!ai.fest&&p.length<4)haengeAn(ai,V)}else break}
  if(p.length<2&&ai.fest)ai.plT=0;
  const weit=Math.max(7,f*.62);let x=c.x,z=c.z,s=0,X=null,Z=0,v=vmax,ax=0,az=0,al=0;const max=f*f/20+18;
  for(let i=0;i<p.length&&i<26;i++){const dx=p[i].x-x,dz=p[i].z-z,l=hyp(dx,dz);if(l<.3)continue;if(X==null&&s+l>=weit){const t=(weit-s)/l;X=x+dx*t;Z=z+dz*t}if(al&&i>1){const b=Math.abs(wd(Math.atan2(ax,az),Math.atan2(dx,dz)));if(b>.03){const r=(al+l)/2/b,kv=Math.sqrt(9.5*Math.max(3.4,r));v=Math.min(v,Math.sqrt(kv*kv+18*Math.max(0,s-4)))}}ax=dx;az=dz;al=l;s+=l;x=p[i].x;z=p[i].z;if(s>max&&X!=null)break}
  if(X==null){X=x;Z=z}return{x:X,z:Z,v}}
// ---------- Hindernis-Fühler und Lenkung ----------
const WI=[.18,-.18,.4,-.4,.7,-.7,1.05,-1.05];
function steuer(c,x,z,v,dt,ohne){const ai=c.ai,f=vF(c),D=hyp(x-c.x,z-c.z),za=Math.atan2(x-c.x,z-c.z);let a=wd(c.h,za);
  if(G.t>(ai.fuT||0)||ai.fuA==null){ai.fuT=G.t+(D<200&&dist(c,G.me)<90?.1:.25);const af=Math.abs(f),S=Math.sin(c.h),K=Math.cos(c.h),L=cl(af*.8+7+c.L/2,9,42),st=draussen(c.x,c.z)&&(c.y>.6||c.y<-.1)?cl((boden(c.x+S*7,c.z+K*7,c.y)-c.y)/7,-.35,.35):0,H=[];
    // stehende oder langsamere Autos zählen als Hindernis
    for(const o of G.cars.values()){if(o==c||o==ohne||CARS[o.kind].flug||Math.abs((o.y||0)-c.y)>3)continue;const X=o.x-c.x,Z=o.z-c.z,d=hyp(X,Z);if(d>L+4||d<.1)continue;if((o.vx*X+o.vz*Z)/d>af-3&&af>3)continue;const s=Math.sin(o.h)*o.L*.3,k=Math.cos(o.h)*o.L*.3;H.push([X+s,Z+k],[X-s,Z-k])}
    const klar=w=>{const dx=Math.sin(w),dz=Math.cos(w);let b=blick(c.x,c.z,c.y,dx,dz,L,c.W/2-.05,st);for(const[X,Z]of H){const q=X*dx+Z*dz,l=Math.abs(X*dz-Z*dx);if(q>0&&l<c.W/2+1.05)b=Math.min(b,Math.max(0,q-1.2))}return b};
    const g=cl(a,-1.15,1.15),not=Math.min(L,D+(ohne?0:1));let bw=0,bk=klar(c.h+g);ai.vornF=klar(c.h);if(bk<not-1){let be=Math.min(1,bk/not);for(const w of WI){const k=klar(c.h+g+w),e=Math.min(1,k/not)-Math.abs(w)*.3-(ai.fuW&&vz(ai.fuW)!=vz(w)?.08:0);if(e>be){be=e;bw=w;bk=k}}}ai.fuW=bw;ai.fuA=1;const frei=bk-c.L/2;ai.fuV=bk<not-1||bk<L*.7&&bk<D-3?Math.sqrt(2*8*Math.max(0,frei-1))+1.6:99}
  a=cl(a,-1.4,1.4)+ai.fuW;const q=Math.abs(a);v=Math.min(v,ai.fuV,q>1.15?7:q>.7?11:q>.4?20:99);
  lenke(c,c.x+Math.sin(c.h+a)*12,c.z+Math.cos(c.h+a)*12,v);
  // Wende auf engem Raum: vor der Wand rechtzeitig zurücksetzen
  if(v>1&&!(ai.rueck>G.t)&&ai.vornF<c.L/2+(ai.vorT>G.t?.15:1)&&Math.abs(f)<3&&c.th>0&&!ohne){ai.rueck=G.t+rnd(.8,1.2);ai.rW=vz(a)}}
// Abstand zu anderen Autos: nicht auffahren, seitlich Platz lassen
function abstand(c,ich){const S=Math.sin(c.h),K=Math.cos(c.h),f=vF(c);if(f<4||c.kind=='panzer')return;let b=0,v=99;for(const o of G.cars.values()){if(o==c||o==ich||CARS[o.kind].flug||Math.abs((o.y||0)-c.y)>3)continue;const dx=o.x-c.x,dz=o.z-c.z;if(Math.abs(dx)>50||Math.abs(dz)>50)continue;const q=dx*S+dz*K,r=dx*K-dz*S,of=o.vx*S+o.vz*K,pol=o.ai?.pol,l=(c.L+o.L)/2;
    if(q>l*.6&&q<l+4+f*.8&&Math.abs(r)<2.4&&of<f+1)b+=(r>0?-1:1)*(1-q/(l+5+f*.8));else if(pol&&Math.abs(q)<=l*.6+1&&Math.abs(r)<3.1)b+=(r>0?-1:1)*.35;
    if(q>l*.6&&Math.abs(r)<(pol?2:1.9)&&of<f){const luft=q-l-1.2;v=Math.min(v,Math.max(0,of)+Math.sqrt(2*11*Math.max(0,luft)))}}
  // Kreuzen sich zwei Streifenwagen, wartet der hintere
  for(const o of G.cars.values()){if(o==c||!o.ai?.pol||o.ai.halt||(o.ai.rang??9)>(c.ai.rang??9))continue;const X=o.x-c.x,Z=o.z-c.z,U=o.vx-c.vx,V=o.vz-c.vz,n=U*U+V*V;if(n<4||Math.abs(X)>40||Math.abs(Z)>40||X*S+Z*K<0)continue;const t=-(X*U+Z*V)/n;if(t>0&&t<1.3&&hyp(X+U*t,Z+V*t)<3.1)v=Math.min(v,f*.55)}
  if(b)c.st=cl(c.st+cl(b,-1,1)*.45,-1,1);if(v<f)c.th=Math.min(c.th,cl((v-f)*.45,-1,0))}
// ---------- Ausbremsen und Querstellen ----------
function blockiere(c,V,dt){const ai=c.ai,M=ichLage(),m=G.me,f=vF(c),hd=Math.atan2(V.dx,V.dz),H=Math.cos(wd(c.h,hd)),eta=V.q/Math.max(3,M.v),pz=c.kind=='panzer';
  // Der Nächste nimmt die Spur des Verdächtigen, die Übrigen machen den Rest der Fahrbahn zu
  const n=ai.block||0;let lat=V.lat;if(n){const o=n&1?1:-1;lat+=o*4.6;if(V.sei?lat*V.sei<3.6||lat*V.sei>11.4:Math.abs(lat)>V.g+1)lat-=2*o*4.6;if(V.sei)lat=V.sei*cl(lat*V.sei,3.8,11.2);else lat=cl(lat,-V.g,V.g)}
  if(H>.35&&!ai.quer&&(V.q<48&&f>M.v*.3||V.q<13)){const v=M.v<4?0:V.q>28?M.v*.55:V.q>13?M.v*.74:M.v*.66-1,q=V.pt(Math.max(9,f*.65),lat);steuer(c,q.x,q.z,Math.max(0,v),dt,m.car);if(v<f-1)c.th=Math.max(-1,(v-f)*.4);return'brems'}
  ai.quer=G.t+.5;const dl=lat-V.clat;
  if(f>7){const q=V.pt(H>0?f*.7+6:-f*.7-6,lat);lenke(c,q.x,q.z,0);c.th=-1;c.hb=0;return'quer'}
  // quer zur Fahrbahn, dabei auf seine Spur rollen
  const rx=-V.dz*V.r,rz=V.dx*V.r,zu=vz(Math.abs(dl)>1?dl:Math.sin(c.h)*rx+Math.cos(c.h)*rz),a=wd(c.h,Math.atan2(rx*zu,rz*zu)),dh=Math.abs(a);if(pz&&dh>1){c.th=f>.5?-1:0;c.hb=1;return'quer'}
  if((dh>.3||Math.abs(dl)>1.6)&&eta>.7&&!(ai.steh>G.t)){const vf=blick(c.x,c.z,c.y,Math.sin(c.h),Math.cos(c.h),9,c.W/2-.1)-c.L/2;if(ai.qR>G.t||vf<1.1&&dh>.3){if(!(ai.qR>G.t))ai.qR=G.t+.8;c.th=-.8;c.st=-vz(a);c.hb=0}else{c.st=vz(a)*Math.min(1,dh*2.4);const w=5;c.th=cl((w-f)*.5,-1,1);c.hb=0}if(dh<.3&&Math.abs(dl)<2.2)ai.steh=G.t+2}
  else{c.th=f>.4?-1:f<-.4?1:0;c.hb=1;c.st=0}return'quer'}
// ---------- Einkesseln: feste Plätze rund um das stehende Auto ----------
const PLATZ=[[Math.PI,7.6],[0,7.6],[2.2,6.6],[-2.2,6.6],[.9,6.6],[-.9,6.6],[1.57,6],[-1.57,6]],pl=(m,i)=>{const[w,r]=PLATZ[i];return{x:m.x+Math.sin(m.h+w)*r,z:m.z+Math.cos(m.h+w)*r}};
function kessel(c){const m=G.me,ai=c.ai;if(ai.kess!=null&&!(G.t>ai.kessT))return ai.kess<0?null:pl(m,ai.kess);ai.kessT=G.t+1.5;const weg=new Set();for(const o of G.cars.values())if(o!=c&&o.ai?.pol&&o.ai.kess>=0)weg.add(o.ai.kess);let b=1e9,n=-1;for(let i=0;i<PLATZ.length;i++){if(weg.has(i))continue;const q=pl(m,i),e=hyp(q.x-c.x,q.z-c.z)+(i>1?3:0)-(ai.kess==i?4:0);if(e>=b)continue;const d=hyp(q.x-m.x,q.z-m.z);if(blick(m.x,m.z,m.y,(q.x-m.x)/d,(q.z-m.z)/d,d+1.5,1)<d+1.4)continue;b=e;n=i}ai.kess=n;return n<0?null:pl(m,n)}
// ---------- Eine Verfolgung, ein Zeitschritt ----------
// Z = Ziel (Spieler oder Suchpunkt), ziel2 = Abfangpunkt für die Rolle „vorn“. Liefert 'halt', wenn die Besatzung aussteigen soll.
export function verfolge(c,dt,Z,s,ges,luft,ziel2){const m=G.me,ai=c.ai,M=ichLage(),ich=Z==m,d=hyp(Z.x-c.x,Z.z-c.z),f=vF(c),pz=c.kind=='panzer',max=pz?11:CARS[c.kind].v,ty=luft?c.y:m.y;
  if(G.t>(ai.woT||0)){ai.woT=G.t+(d<80?.15:.3);ai.wo=draussen(c.x,c.z)?wo(c.x,c.z,c.y,ai.wo?.k):null}
  // Festgefahren? Vorwärts gewollt, aber kaum vom Fleck gekommen: zurücksetzen und den direkten Weg eine Weile sperren
  if(ai.rueck>G.t){const S=Math.sin(c.h),K=Math.cos(c.h),h=G.t>(ai.rbT||0)?(ai.rbT=G.t+.12,ai.rb=blick(c.x,c.z,c.y,-S,-K,c.L/2+3,c.W/2-.1)-c.L/2):ai.rb;if(h<.2){ai.rueck=0;ai.vorT=G.t+.9}else{c.th=f<-5?0:-1;c.st=-(ai.rW||1);c.hb=0;return}}
  if(G.t>(ai.prT||0)){const e=ai.pr?hyp(c.x-ai.pr[0],c.z-ai.pr[1]):9;if(ai.will>.75&&e<1.1){ai.n=(G.t-(ai.stT||-99)<14?ai.n||0:0)+1;ai.stT=G.t;ai.rueck=G.t+rnd(1,1.5)+Math.min(1,ai.n*.3);ai.rW=ai.fuW?vz(ai.fuW):ai.rW?-ai.rW:1;ai.neu=1;ai.plT=0;ai.dirW=G.t+(d<25?1:3+ai.n*2);ai.kess=undefined}ai.pr=[c.x,c.z];ai.will=0;ai.prT=G.t+1}
  const w=fahr();if(w!='halt'&&(c.th>.15))ai.will+=dt;return w;
  function fahr(){
    // Steht er, wird er eingekesselt; ist er zu Fuß, steigen sie in der Nähe aus
    if(ich&&!pz&&!luft){const nahe=m.car?d<13:d<17;
      if(nahe&&ai.crew&&M.v<2.2&&Math.abs(m.y-c.y)<12){if(G.t>(ai.gfT||0)){ai.gfT=G.t+.3;const e=d||1;ai.gf=blick(c.x,c.z,c.y,(m.x-c.x)/e,(m.z-c.z)/e,e,.3,(m.y-c.y)/e)>e-1.6}if(ai.gf||ai.n>1){ai.kT=ai.kT||G.t;const p=m.car&&ai.kess>=0?pl(m,ai.kess):null,e=p?hyp(p.x-c.x,p.z-c.z):0;if(!p||e<2.6||d<6.8||G.t-ai.kT>3.5){if(Math.abs(f)>2.5){c.th=f>0?-1:1;c.st=0;return}return'halt'}}}else ai.kT=0;
      // Weg für das Auto versperrt, aber er ist zu Fuß ganz nah: den Rest läuft die Besatzung
      if(!m.car&&ai.crew&&d<34&&Math.abs(m.y-c.y)<12){ai.naheT=(ai.naheT||0)+dt;if(ai.naheT>4||ai.n){if(Math.abs(f)>2.5){c.th=f>0?-1:1;return}return'halt'}}else ai.naheT=0;
      if(m.car&&ai.crew&&ai.n>2&&d<30&&M.v<2.2){if(Math.abs(f)>2.5){c.th=f>0?-1:1;return}return'halt'}}
    if(M.v>5)ai.kess=undefined;
    // Vor ihm auf derselben Fahrbahn: nicht wegfahren, sondern ausbremsen oder querstellen
    if(ich&&ges&&!pz&&!luft&&m.car&&M.v>=2.5){if(G.t>(ai.voT||0)){ai.voT=G.t+.12;ai.vo=vorn(c)}if(ai.vo){const w=blockiere(c,ai.vo,dt);if(w=='brems')abstand(c,m.car);ai.art=w;return}}else ai.vo=null;
    if(ai.quer&&G.t>ai.quer){ai.quer=0;ai.neu=1;ai.plT=0;ai.steh=0}
    // Zum Abfangpunkt vor ihm fahren und dort warten
    if(ziel2&&hyp(ziel2.x-c.x,ziel2.z-c.z)<14){c.th=f>1.5?-1:0;c.hb=1;c.st=1;return}
    // Direkte Verfolgung nur, wenn das Auto auf ganzer Breite durchpasst
    if(!ziel2&&!(ai.dirW>G.t)){const weit=draussen(c.x,c.z)?70:60;if(d<weit){if(G.t>(ai.dfT||0)){ai.dfT=G.t+(d<30?.15:.3)+rnd(.05);direkt()}if(ai.ziel){const q=ai.ziel,p=ai.zv;let x=q.x+(q.mit?m.car.vx*(G.t-q.t):0),z=q.z+(q.mit?m.car.vz*(G.t-q.t):0),v=typeof p=='number'?p:max;
          if(q.stopp!=null){const e=hyp(x-c.x,z-c.z);v=Math.min(v,Math.sqrt(2*7*Math.max(0,e-q.stopp))+.4);if(e<q.stopp+.6&&M.v<2.2){c.th=f>.5?-1:0;c.hb=1;c.st=0;ai.art='steht';return}}
          if(pz&&d<26&&ges){c.th=f>.5?-1:0;c.st=0;return}
          steuer(c,x,z,Math.min(max,v),dt,q.pit?m.car:null);abstand(c,q.pit?m.car:m.car&&d<9&&f<8?m.car:null);ai.war=1;ai.art=q.pit?'pit':'direkt';return}}else ai.ziel=null}
    else ai.ziel=null;
    if(ai.war){ai.war=0;ai.neu=1;ai.plT=0}
    // sonst über das Straßennetz
    const V=ziel2||(ich&&m.car&&ges&&d>45&&!(ai.rolle=='dran'&&d<90)?abfang(d):ich?{x:m.x,z:m.z,y:m.y,ich:1}:Z);
    if(!ai.pfad||!ich&&d<28&&!ges){if(!ai.pfad||ai.fest||ai.neu){ai.neu=1;ai.fest=0;Object.assign(ai,draussen(c.x,c.z)?einfaedeln(c):{});if(!ai.pfad||!draussen(c.x,c.z))planeStadt(c,Z)}ai.suT=Math.min(ai.suT||0,G.t+2);if(!ai.pfad)return;const q=folge(c,null,13);steuer(c,q.x,q.z,Math.min(q.v,pz?11:13),dt);abstand(c);return}
    if(G.t>(ai.plT||0)){ai.plT=G.t+(ich?.8:2.5)+rnd(.25);plane(c,V,ich)}
    if(!ai.pfad){c.th=0;return}
    const q=folge(c,V,ich?max:Math.min(max,30));steuer(c,q.x,q.z,q.v,dt);abstand(c);ai.art='netz'}
  // Zielpunkt der direkten Verfolgung; null, wenn etwas im Weg ist
  function direkt(){ai.ziel=null;const zy=ich?ty:c.y,F=(x,z,o)=>wegFrei(c,x,z,zy,c.W/2+.2,o);if(!ich&&d<28)return;if(!ich||!m.car||!ges||pz||luft){if(F(Z.x,Z.z)){ai.ziel={x:Z.x,z:Z.z};ai.zv=pz?11:m.car&&ich&&ges?max:cl(d*.9,6,22)}return}
    const mc=m.car,S=Math.sin(mc.h),K=Math.cos(mc.h);
    if(M.v<2.5){const p=kessel(c);if(p&&F(p.x,p.z,.6)){ai.ziel={x:p.x,z:p.z,stopp:1.2};ai.zv=26}else if(F(m.x,m.z,5)){ai.ziel={x:m.x,z:m.z,stopp:8};ai.zv=22}return}
    if(!F(m.x,m.z,2.5+mc.W))return;const q=(c.x-m.x)*M.dx+(c.z-m.z)*M.dz,r=(c.x-m.x)*M.dz-(c.z-m.z)*M.dx,gl=Math.cos(wd(c.h,mc.h)),rx=M.dz,rz=-M.dx,setz=(x,z,o)=>{ai.ziel={x,z,t:G.t,mit:1,...o}};
    if(q<4&&gl>.75&&d<30&&M.v>7){let e=ai.rolle=='links'?1:ai.rolle=='rechts'?-1:vz(r);const pit=s>=3&&ai.rolle!='vorn'&&M.v>8&&(ai.rang??0)<2;
      if(pit){// PIT-Rempler: neben das Heck setzen, dann hinter der Hinterachse eindrücken
        if(Math.abs(r)<4.5&&Math.abs(r)>.8)e=vz(r);const hinten=q<-(mc.L+c.L)*.5+.3,x=m.x-M.dx*mc.L*.34+rx*e*(hinten?(mc.W+c.W)*.5+.25:-.2)+M.dx*(hinten?0:3),z=m.z-M.dz*mc.L*.34+rz*e*(hinten?(mc.W+c.W)*.5+.25:-.2)+M.dz*(hinten?0:3);
        for(const g of[e,-e]){const X=g==e?x:m.x-M.dx*mc.L*.34+rx*g*2.4,Q=g==e?z:m.z-M.dz*mc.L*.34+rz*g*2.4;if(blick(m.x,m.z,m.y,rx*g,rz*g,4,.6)>=3.4&&F(X,Q,1)){setz(X,Q,{pit:1});ai.zv=M.v+5+cl(-q-5,0,40)*.6;return}}}
      else if(ai.rolle!='dran'||s<3&&LG.n<2){// überholen und sich davorsetzen
        for(const g of[e,-e]){if(blick(m.x,m.z,m.y,rx*g,rz*g,5,.8)<4.6)continue;const x=m.x+rx*g*3.3+M.dx*(q<-7?-4:9),z=m.z+rz*g*3.3+M.dz*(q<-7?-4:9);if(F(x,z,1)){setz(x,z);ai.zv=M.v+7+cl(-q-6,0,40)*.5;return}}}
      // dranbleiben
      setz(m.x-M.dx*4,m.z-M.dz*4);ai.zv=M.v+cl((-q-8.5-Math.max(0,(ai.rang||0)-1)*6)*.8,-6,14);return}
    // Abfangpunkt: dorthin, wo er in t Sekunden ist
    for(const t of[cl(d/Math.max(16,f+M.v*(q>0?.8:-.2)),.1,1.8),0]){const x=m.x+mc.vx*t,z=m.z+mc.vz*t;if(!t||F(x,z,2)){setz(x,z);ai.zv=q>0&&M.v>9||d>16+M.v?max:M.v+4+Math.max(0,d-7)*.7;return}}}
}
export const LG={n:0};
// Wo ist er, wenn der Wagen dort sein kann? Folgt der Straße
function abfang(d){const m=G.me,M=ichLage(),t=cl(d/38,0,4.5);if(LG.vt==null||G.t>LG.vt||G.t<LG.vt-2){LG.vt=G.t+.4;LG.p=[45,90,140].map(a=>M.v>5?voraus(a,1):null)}const a=M.v*t,p=a<25?null:LG.p[a<68?0:a<115?1:2];return p?{x:p.x,z:p.z,dx:p.dx,dz:p.dz}:{x:m.x,z:m.z,y:m.y,ich:1}}
// ---------- Zu Fuß: Wegsuche auf einem feinen Raster um Häuser, Zäune und stehende Autos ----------
const FR=1.1,FN=56,ST=new Map(),KO=new Float32Array(FN*FN),VO=new Int16Array(FN*FN),ZU=new Uint8Array(FN*FN);let weT=0;
const belegt=(i,j,y)=>{const Y=Math.round(y/.6),k=(i+8192)*16384+(j+8192)+Y*268435456;let b=ST.get(k);if(b==null){b=0;stoss(i*FR,j*FR,.42,y,()=>b=1);if(ST.size>30000)ST.clear();ST.set(k,b)}return b};
function suche(p,zx,zz){const i0=Math.round((p.x+zx)/2/FR)-(FN>>1),j0=Math.round((p.z+zz)/2/FR)-(FN>>1),n=(x,z)=>[cl(Math.round(x/FR)-i0,0,FN-1),cl(Math.round(z/FR)-j0,0,FN-1)],[si,sj]=n(p.x,p.z),[zi,zj]=n(zx,zz),H=[];KO.fill(1e9);ZU.fill(0);
  for(const c of G.cars.values()){if(CARS[c.kind].flug||hyp(c.vx,c.vz)>1.5||Math.abs(c.y-p.y)>2)continue;const S=Math.sin(c.h),K=Math.cos(c.h),R=c.L/2+1,a=n(c.x-R,c.z-R),b=n(c.x+R,c.z+R);if(a[0]==b[0]||a[1]==b[1])continue;for(let j=a[1];j<=b[1];j++)for(let i=a[0];i<=b[0];i++){const X=(i+i0)*FR-c.x,Z=(j+j0)*FR-c.z;if(Math.abs(X*S+Z*K)<c.L/2+.35&&Math.abs(X*K-Z*S)<c.W/2+.35)ZU[j*FN+i]=2}}
  const s=sj*FN+si,z=zj*FN+zi,h=q=>{const a=Math.abs(q%FN-zi),b=Math.abs((q/FN|0)-zj);return Math.max(a,b)+.414*Math.min(a,b)},rein=(w,q)=>{let i=H.length;H.push([w,q]);while(i){const v=i-1>>1;if(H[v][0]<=w)break;H[i]=H[v];i=v}H[i]=[w,q]},raus=()=>{const o=H[0],l=H.pop();if(H.length){let i=0;for(;;){let k=2*i+1;if(k>=H.length)break;if(k+1<H.length&&H[k+1][0]<H[k][0])k++;if(H[k][0]>=l[0])break;H[i]=H[k];i=k}H[i]=l}return o};
  KO[s]=0;VO[s]=-1;rein(h(s),s);let be=s,bh=h(s),g=0;while(H.length&&g++<1700){const[,q]=raus();if(ZU[q]==1)continue;ZU[q]=1;const e=h(q);if(e<bh){bh=e;be=q}if(q==z)break;const i=q%FN,j=q/FN|0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;const I=i+a,J=j+b;if(I<0||J<0||I>=FN||J>=FN)continue;const u=J*FN+I;if(ZU[u]||belegt(I+i0,J+j0,p.y))continue;if(a&&b&&(belegt(I+i0,j+j0,p.y)||belegt(i+i0,J+j0,p.y)))continue;const k=KO[q]+(a&&b?1.414:1);if(k<KO[u]){KO[u]=k;VO[u]=q;rein(k+h(u),u)}}}
  const L=[];for(let q=be;q>=0&&L.length<400;q=VO[q])L.push({x:(q%FN+i0)*FR,z:((q/FN|0)+j0)*FR});return L.reverse()}
const gang=(p,x,z)=>{const d=hyp(x-p.x,z-p.z)||1;return blick(p.x,p.z,p.y,(x-p.x)/d,(z-p.z)/d,d,.36)>=d-.5&&!autoImWeg(p,(x-p.x)/d,(z-p.z)/d,d)};
// stehende Autos auf dem Fußweg
function autoImWeg(p,dx,dz,d){for(const c of G.cars.values()){const X=c.x-p.x,Z=c.z-p.z;if(Math.abs(X)>d+4||Math.abs(Z)>d+4||hyp(c.vx,c.vz)>1.5||CARS[c.kind].flug||Math.abs(c.y-p.y)>2)continue;const S=Math.sin(c.h),K=Math.cos(c.h),l=-(X*K-Z*S),q=-(X*S+Z*K),el=dx*K-dz*S,eq=dx*S+dz*K,W=c.W/2+.31,L=c.L/2+.31;if(l*el+q*eq>=0)continue;const u=1/(el||1e-9),v=1/(eq||1e-9),a=(-W-l)*u,b=(W-l)*u,e=(-L-q)*v,f=(L-q)*v,n=Math.max(Math.min(a,b),Math.min(e,f)),m=Math.min(Math.max(a,b),Math.max(e,f));if(n<=m&&m>0&&n<d-.8)return true}return false}
export function laufe(p,x,z,v,dt){p.aus=0;let zx=x,zz=z;const D=hyp(x-p.x,z-p.z);if(D>27){const k=27/D;zx=p.x+(x-p.x)*k;zz=p.z+(z-p.z)*k}
  if(G.t>(p.weT||0)){p.weT=G.t+.3+rnd(.1);const eng=p.stau>.25;if(eng)p.wegT=0;if(gang(p,zx,zz)&&!eng)p.weg=null;else if((!p.weg||G.t>(p.wegT||0)||hyp(p.wx-zx,p.wz-zz)>4)&&G.t>weT){weT=G.t+.03;p.weg=suche(p,zx,zz);p.wegT=G.t+1.8;p.wx=zx;p.wz=zz}
    if(p.weg){let n=0;while(p.weg.length>1&&n++<10&&gang(p,p.weg[1].x,p.weg[1].z))p.weg.shift()}}
  const w=p.weg;if(w){while(w.length>1&&hyp(w[0].x-p.x,w[0].z-p.z)<.7)w.shift();if(w.length){if(w.length==1&&hyp(w[0].x-p.x,w[0].z-p.z)<.7){p.v*=1-Math.min(1,dt*8);geheZu(p,zx,zz,0,dt);return}geheZu(p,w[0].x,w[0].z,v,dt);return}}geheZu(p,zx,zz,v,dt)}
