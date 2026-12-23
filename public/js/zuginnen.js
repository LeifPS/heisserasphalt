// Züge von innen: begehbare Wagen mit echten Fenstern, Sitzen, Fahrgästen, Führerstand und Anzeige.
// Rechnet in Zugkoordinaten: l = quer (links +), q = längs über den ganzen Zug (vorn +). Wagen i steht bei q = (1-i)*25,1.
import {MB,M4,MAT as M} from './engine.js';
import {decal} from './models.js';
import {G,cl,lerp,hyp,wd,look} from './state.js';
import {drawPed} from './draw.js';
import {LINIEN_B,gleisP} from './land.js';
import {spur} from './fahrplan.js';
const L=24.4,AB=25.1,BODEN=.98,HOCH=.12,VORN=9.05; // Wagenlänge, Wagenabstand, Fußboden, Anhebung beim Zeichnen, Trennwand zum Führerstand
const FELL='#e9e6dc',GRAU='#8b9299',STOFF='#26466e',me={};
// Sitzreihen [z, Blickrichtung], je vier Plätze; der Steuerwagen hat vorn statt der letzten Gruppe eine freie Fläche mit Blick nach vorn
const MITTE=[-3.6,-1.2,1.2,3.6].flatMap(z=>[[z-.85,1],[z+.85,-1]]),HINTEN=[[-10.05,1],[-8.35,-1]],REIHEN=k=>k?[...MITTE,...HINTEN]:[...MITTE,...HINTEN,[8.35,1],[10.05,-1]];
const PLAETZE=[1,0].map(k=>REIHEN(k).flatMap(([z,d])=>[-1.13,-.66,.66,1.13].map(x=>[x,z,d]))),plaetze=i=>PLAETZE[i==1?1:0];
// Platz eines Wagens in Zugkoordinaten; der hintere Steuerwagen steht verkehrt herum
const platz=(i,n)=>{const[x,z,d]=plaetze(i)[n],s=i==2?-1:1;return{l:x*s,q:(1-i)*AB+z*s,d:d*s}};
// Schnauze: Querschnitte von der Türseite (u=0) bis zur Spitze (u=1), dazwischen weich verbunden
const NASE=u=>{const w=1.45*(1-.3*u**2.3),h=3.57-1.5*u**2.1,B=.6+.12*u,g=1.75-.3*u*u,H=[[w*.9,B],[w,1],[w,g],[w*.96,h-.32],[w*.74,h-.05]];return[...H,[0,h],...H.map(([x,y])=>[-x,y]).reverse()]};
function schnauze(b,g,R,mg){const n=6,z0=L/2-2,V=[],F=[],GF=[],GV=[],W='#f2f0ea';for(let k=0;k<=n;k++)NASE(k/n).forEach(([x,y])=>V.push([x,y,z0+3*k/n]));NASE(1).forEach(([x,y])=>V.push([x*.8,1.25+(y-1.25)*.8,z0+3.2]));
  const fl=(k,j)=>{const a=k*11+j,q=[a,a+1,a+12,a+11],s=Math.min(j,9-j);if(s==0)return[q,'#2a2e33',M.MATT];if(s==1)return[q,k>=n-1?W:R,M.LACK];if(s==2)return k>=n?[q,'#10151a',M.METALL]:[q,0];return k<2?[q,R,M.LACK]:k>=n?[q,'#10151a',M.METALL]:[q,0]};
  for(let k=0;k<=n;k++)for(let j=0;j<10;j++){const f=fl(k,j);f[1]?F.push(f):GF.push([f[0],'#10151a',mg])}
  const r=(n+1)*11;F.push([[r,r+1,r+2,r+8,r+9,r+10],W,M.LACK],[[r+2,r+3,r+4,r+5,r+6,r+7,r+8],'#10151a',M.METALL]);b.surf(V,F,46);g.surf(V,GF,46);
  // Scheibenrahmen und Wischer
  const ho=(a,c,d)=>{const l=hyp(c[0]-a[0],c[1]-a[1],c[2]-a[2]);b.box((a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2,d,d,l,'#15191e',M.METALL,{ry:Math.atan2(c[0]-a[0],c[2]-a[2]),rx:-Math.asin((c[1]-a[1])/l)})};for(let k=2;k<n;k++)for(const j of[3,7])ho(V[k*11+j],V[k*11+11+j],.07);for(const j of[2,3,4,5,6,7])ho(V[22+j],V[23+j],.07);
  const z=z0+3.2;for(const s of[1,-1]){b.box(s*.58,1.5,z-.02,.36,.05,.08,'#fff6dc',M.LAMPE);b.cyl(s*.62,1.12,z,.1,.1,.06,'#20242a',M.METALL,14,'z')}b.box(0,.78,z-.1,1.3,.26,.5,'#24272b',0,{ch:.05}).box(0,.8,z+.2,.32,.2,.3,'#3a3f45',M.METALL)}
// fern = einfache Fassung für die Ferne: gleiche Form, aber dunkle Scheiben und nichts drin
function wagen(kopf,l,fern){const b=new MB(),g=fern?b:new MB(),mg=fern?M.METALL:M.GLAS,R=l.farbe,E0=L/2,V=kopf?E0-2:E0,LZ=V+E0,MZ=(V-E0)/2,SW='#10151a',HG='#f2f0ea';
  // Unterbau mit Schürzen, Drehgestelle, Dach mit Klimageräten
  b.box(0,.92,MZ,2.92,.1,LZ,HG,M.LACK).box(0,3.32,MZ,2.9,.5,LZ,R,M.LACK,{ch:.12}).box(0,3.6,MZ,2.5,.12,LZ-.6,'#b9bfc4',M.METALL,{ch:.05}).box(0,.62,0,2.3,.5,L-1.4,'#2a2e33');
  for(const x of[1,-1])for(const[z,w]of[[0,12.6],[-11.35,1.6],...(kopf?[]:[[11.35,1.6]])])b.box(x*1.38,.68,z,.08,.42,w,'#343a42',M.METALL,{ch:.02});for(const z of kopf?[-7,2.5]:[-8,0,7.5]){b.box(0,3.78,z,1.9,.26,3,'#9aa2a9',M.METALL,{ch:.07});for(const q of[-.7,.7])b.cyl(0,3.93,z+q,.5,.5,.05,'#3a4048',M.METALL,16)}
  for(const z of[8.6,-8.6]){b.box(0,.55,z,2.1,.24,3.5,'#24272b');for(const x of[1,-1]){b.box(x*1.02,.62,z,.12,.2,3.3,'#4a5058',M.METALL,{ch:.03}).box(x*1.02,.86,z,.2,.16,.6,'#2f343a',M.METALL);for(const q of[1.2,-1.2]){b.cyl(x*.8,.62,z+q,.44,.44,.13,'#70777e',M.METALL,18,'x').cyl(x*.88,.62,z+q,.3,.3,.04,'#3a3d42',M.METALL,18,'x').box(x*1.1,.62,z+q,.1,.24,.28,'#565d65',M.METALL,{ch:.03})}}}
  if(!fern){b.poly([[-1.4,BODEN,-E0],[-1.4,BODEN,E0],[1.4,BODEN,E0],[1.4,BODEN,-E0]],'#5a6068');b.poly([[-.3,BODEN+.006,-E0],[-.3,BODEN+.006,V],[.3,BODEN+.006,V],[.3,BODEN+.006,-E0]],'#6f767e');
    b.poly([[-1.4,3.06,-E0],[1.4,3.06,-E0],[1.4,3.06,V],[-1.4,3.06,V]],'#f4f2ec');for(const x of[-.62,.62])for(let z=-10.6;z<(kopf?8:11);z+=2.65)b.box(x,3.045,z+1,.16,.03,1.9,'#fff6e2',M.LAMPE)}
  // Seitenwände mit Fensterband, dazwischen die Türen bei z = ±6,2
  const wand=(x,z0,z1,...H)=>{const m=(z0+z1)/2,w=z1-z0;b.box(x*1.41,1.32,m,.08,.86,w,R,M.LACK);if(!fern)b.box(x*1.355,1.36,m,.03,.76,w,FELL).box(x*1.34,1.755,m,.12,.04,w,'#d4d1c6').box(x*1.36,3.02,m,.05,.1,w,FELL);for(const z of[z0,...H,z1]){const k=z==z0?.05:z==z1?-.05:0;/* Holme nur zwischen den Sitzgruppen */b.box(x*1.41,2.42,z+k,.07,1.36,.12,'#1c2228',M.METALL);if(!fern)b.box(x*1.365,2.42,z+k,.03,1.32,.14,FELL)}g.box(x*1.43,2.42,m,.02,1.34,w,fern?'#3b3020':SW,fern?M.LAMPE:mg)};/* ferne Fenster glimmen nachts warm */
  for(const x of[1,-1]){wand(x,-5.42,5.42,-2.4,0,2.4);wand(x,-E0,-6.98);wand(x,6.98,V);decal(b,'re'+l.i,x*1.462,1.36,0,1.3,{ry:x*Math.PI/2});
    // weiße Schwünge neben den Türen
    for(const s of[1,-1])for(const[a,w]of[[3.5,.7],[4.45,.22]]){const X=x*1.4525,P=[[X,.97,s*a],[X,.97,s*(a+w)],[X,1.745,s*(a+w+.45)],[X,1.745,s*(a+.45)]];b.poly(x*s>0?P.reverse():P,HG,M.LACK)}
    for(const z of[6.2,-6.2]){b.box(x*1.38,BODEN+.01,z,.2,.02,1.5,'#e8b52a');if(fern)b.box(x*1.38,2.0,z,.05,2.2,1.56,'#0f1215');else for(const q of[-.88,.88]){b.cyl(x*1.02,2.02,z+q,.022,.022,2.07,'#e8b52a',M.METALL,8);b.box(x*1.2,1.75,z+q*1.02,.36,1.5,.03,'#c9ced2',M.METALL)}}
    // Gepäckablage über den Fenstern
    if(!fern)for(const[z,w]of[[0,9.6],[-9.6,4.6],...(kopf?[]:[[9.6,4.6]])]){b.box(x*1.18,2.93,z,.32,.025,w,GRAU,M.METALL);for(let q=-w/2+.6;q<w/2;q+=1.8)b.box(x*1.18,3,z+q,.3,.1,.02,GRAU,M.METALL)}}
  // Sitze: Polster, Lehne, Kopfstütze in Linienfarbe, kleiner Tisch am Fenster
  if(!fern){for(const[z,d]of REIHEN(kopf))for(const s of[1,-1]){b.box(s*.9,BODEN+.2,z,.86,.3,.34,'#3a3f46');for(const x of[.66,1.13]){b.box(s*x,BODEN+.41,z+d*.02,.44,.13,.5,STOFF,M.STOFF,{ch:.04}).box(s*x,BODEN+.78,z-d*.27,.43,.7,.11,STOFF,M.STOFF,{ch:.04}).box(s*x,BODEN+1.2,z-d*.27,.3,.17,.1,R,M.STOFF,{ch:.04})}b.box(s*.415,BODEN+.63,z,.045,.05,.42,'#2a2e33')}
    for(const z of kopf?[-9.2,-3.6,-1.2,1.2,3.6]:[-9.2,-3.6,-1.2,1.2,3.6,9.2])for(const s of[1,-1])b.box(s*1.2,BODEN+.72,z,.26,.03,.5,'#b98a58',0,{ch:.01}).box(s*1.29,BODEN+.36,z,.04,.7,.05,GRAU)}
  // Stirnwand mit Durchgang und Faltenbalg
  const stirn=e=>{for(const x of[1,-1]){b.box(x*.93,2.02,e*(E0-.04),.94,2.1,.08,FELL).box(x*.93,1.98,e*(E0+.02),.96,2.16,.04,'#22262a').box(x*.52,1.98,e*(E0+.2),.05,2.0,.42,'#30353b');for(const q of[.08,.2,.32])b.box(x*.84,1.98,e*(E0+q),.6,2.2,.06,q==.2?'#1c2024':'#343a41')}b.box(0,2.99,e*(E0+.18),1.1,.08,.44,'#30353b').box(0,3.12,e*(E0+.2),2.2,.1,.3,'#22262a').box(0,BODEN-.03,e*(E0+.18),1.1,.06,.44,'#4a5058')};
  stirn(-1);if(!kopf)stirn(1);else{const z=E0;schnauze(b,g,R,mg);
    // Führerstand: Trennwand mit Scheibe, Pult, Sitz
    if(!fern){b.box(0,1.45,VORN+.15,2.76,.94,.06,FELL).box(0,2.98,VORN+.15,2.76,.16,.06,FELL);for(const x of[-1.32,1.32])b.box(x,2.4,VORN+.15,.1,1.1,.07,'#c9ced2',M.METALL);b.box(0,1.93,VORN+.02,2.6,.05,.05,'#e8b52a',M.METALL);
      b.box(0,1.35,z-.55,2.3,.72,.7,'#2a2f36',0,{ch:.05,topz:.7}).box(.55,1.74,z-.65,.7,.04,.4,'#57e0bd',M.SCHAU).box(.55,1.4,z-1.95,.5,.12,.5,'#20242a',0,{ch:.04}).box(.55,1.8,z-2.2,.48,.75,.1,'#20242a',0,{ch:.04})}}
  if(!kopf){b.box(0,3.98,-7,1.4,.12,1.6,'#555');for(const s of[1,-1])b.box(0,4.5,-7+s*.45,.1,.08,1.5,'#444',M.METALL,{rx:s*.72}).box(s*.5,3.86,-7,.12,.2,1.2,'#8a3a2a');b.box(0,5.05,-7,1.7,.06,.3,'#333')}
  return[b,g]}
export let FERN=null;
export function baueInnen(E,halte){me.w=[1,0].map(k=>LINIEN_B.map(l=>{const[b,g]=wagen(k,l);return[E.mesh(b),E.mesh(g,{glass:1,noShadow:1})]}));me.halte=halte;FERN=[1,0].map(k=>LINIEN_B.map(l=>E.mesh(wagen(k,l,1)[0])));me.licht=['#fffbe8','#ff2214'].map(c=>{const b=new MB();for(const s of[1,-1])b.box(s*.58,1.5,L/2+1.2,.4,.06,.06,c,M.LICHT).cyl(s*.62,1.12,L/2+1.21,.075,.075,.06,c,M.LICHT,14,'z');return E.mesh(b,{noShadow:1})});
  const b=new MB();for(const z of[-.68,.68])b.box(0,0,z,.06,2.15,.1,'#e6e8ea',M.LACK);b.box(.032,-.35,.56,.02,.3,.07,'#57e08a',M.LAMPE);b.box(0,-.72,0,.06,.7,1.36,'#e6e8ea',M.LACK).box(0,1,0,.06,.15,1.36,'#e6e8ea',M.LACK);me.tuer=E.mesh(b);const g=new MB();g.box(0,.28,0,.02,1.3,1.3,'#10151a',M.GLAS);me.tuerG=E.mesh(g,{glass:1,noShadow:1});
  const an=(n,w)=>{const b=new MB();decal(b,n,0,0,0,w,{licht:1});return E.mesh(b,{noShadow:1})};me.halt=halte.map((_,i)=>an('bhf'+i,1.05));me.ziel=LINIEN_B.map(l=>[0,1].map(q=>an(`tr${l.i}-${q}`,1.1)));const r=new MB();r.box(0,0,0,1.2,.22,.07,'#0b0d0c',0,{ch:.02});for(const s of[1,-1])r.box(s*.5,.13,0,.03,.08,.03,GRAU);me.rahmen=E.mesh(r)}
// Weltpunkt zu Zugkoordinaten: [x,y,z,Wagenrichtung]
const wagenVon=q=>cl(Math.round(1-q/AB),0,2);
export function punkt(z,l,q,y=0){const i=wagenVon(q),w=z.w[i],f=q-(1-i)*AB,S=Math.sin(w.h),K=Math.cos(w.h);return[w.x+K*l+S*f,w.y+HOCH+BODEN+y+f*Math.sin(w.n||0),w.z-S*l+K*f,w.h]}
// Halbe Breite, in der man an der Stelle q stehen kann: Türraum breit, zwischen den Sitzen nur der Gang
const breite=q=>{const i=wagenVon(q),f=(q-(1-i)*AB)*(i==2?-1:1),a=Math.abs(f);return a>11.95?.27:a>5.55&&a<6.85||i!=1&&f>6.85?1.1:.3};
const RAND=AB+VORN-.3;
// Bahnsteigseite in Zugkoordinaten (links +1, rechts -1)
const steig=z=>-Math.sign(spur(z.l,z.s,z.dir)||1)*z.dir;
// ---------- Fahrgäste: aus Zug, Platz und Halt gewürfelt, steigen an Bahnhöfen ein und aus ----------
const wurf=(a,b,c)=>{let h=Math.imul(a+17,2654435761)^Math.imul(b+5,1597334677)^Math.imul(c+3,3812015801);h^=h>>>15;h=Math.imul(h,2246822519);return(h^h>>>13)>>>0};
function gast(z,i,n){const h=wurf(z.l.i*20+z.n,i*60+n,0),s=wurf(h&0xffff,((z.gast??z.next)+z.dir*9+(h>>>4)%2)>>1,z.dir+2);return s%100<34?s%9000+1:0}
// ---------- Mitfahren ----------
export function einsteigen(z,i,l){const m=G.me,F={zug:z,l:steig(z)*.95,q:(1-i)*AB+6.2*(i==2?-1:1),k:{kind:'bus',L:15,W:3,w:0},g:0,hin:0};F.i=wagenVon(F.q);F.lh=z.w[F.i].h;G.cam.yaw=F.lh-steig(z)*1.2;G.cam.pitch=-.05;m.mx=m.mz=0;return F}
export {plaetze,platz,gast};
const leerNah=F=>{let b=null,d=1.15;for(let i=Math.max(0,F.i-1);i<=Math.min(2,F.i+1);i++)plaetze(i).forEach((_,n)=>{const p=platz(i,n),e=hyp(p.l-F.l,(p.q-F.q)*1.3);if(e<d&&!gast(F.zug,i,n)){d=e;b={...p,i,n}}});return b};
export function zugFahrt(F,dt=0){const m=G.me,z=F.zug,k=F.k,T=G.tasten,an=!G.pause&&!G.menu,w0=z.w[F.i];
  // Der Blick dreht sich mit dem Zug mit
  G.cam.yaw+=wd(F.lh,w0.h);F.lh=w0.h;if(z.auf>.9||z.gast==null)z.gast=z.next;
  const da=(...K)=>K.some(q=>T?.has(q))?1:0;let v=0,r=0;if(an){v=G.stick?-G.stick.y:da('KeyW','ArrowUp')-da('KeyS','ArrowDown');r=G.stick?G.stick.x:da('KeyD','ArrowRight')-da('KeyA','ArrowLeft')}
  const s=Math.min(1,hyp(v,r));if(F.sitz&&s>.3&&G.t-F.sitz.t>.4)F.sitz=null;
  if(F.sitz){F.l=lerp(F.l,F.sitz.l,Math.min(1,dt*9));F.q=lerp(F.q,F.sitz.q,Math.min(1,dt*9));m.v=0}
  else if(s>.05){const a=G.cam.yaw-w0.h,lauf=da('ShiftLeft','ShiftRight')?3.6:2.1,dl=(Math.sin(a)*v-Math.cos(a)*r)*lauf*dt,dq=(Math.cos(a)*v+Math.sin(a)*r)*lauf*dt;
    // längs: nur weiter, wenn man schmal genug steht, sonst erst zur Mitte rücken
    const q=cl(F.q+dq,-RAND,RAND),b=breite(q);if(Math.abs(F.l)<=b+.01)F.q=q;else F.l-=Math.sign(F.l)*Math.min(Math.abs(F.l)-b,Math.abs(dq)*1.2);
    const nl=F.l+dl,B=breite(F.q);F.l=cl(nl,-B,B);F.h=lerp(0,0,0)+Math.atan2(dl,dq);F.g+=lauf*dt*2.75;m.v=lauf;
    // Gegen die offene Tür laufen: aussteigen
    if(z.halt>=0&&z.auf>.7&&nl*steig(z)>1.12&&Math.abs(Math.abs((F.q-(1-F.i)*AB))-6.2)<.75){F.hin+=dt;if(F.hin>.12){raus(F);return}}else F.hin=0}else m.v=0;
  F.i=wagenVon(F.q);const w=z.w[F.i],p=punkt(z,F.l,F.q);if(F.i!=(F.vi??F.i)){G.cam.yaw+=wd(F.lh,w.h);F.lh=w.h}F.vi=F.i;
  Object.assign(k,{x:w.x,y:w.y+.6,z:w.z,h:w.h,vx:w.vx,vz:w.vz});m.x=p[0];m.y=p[1];m.z=p[2];m.h=w.h+(F.sitz?(F.sitz.d>0?0:Math.PI):F.h||0);m.vy=0;
  // für Mitspieler im selben Zug: Zugnummer, quer, längs, sitzt
  m.zugCode=(F.nr+1)*1e6+(F.sitz?5e4:0)+Math.round((F.l+2)*10)*1e3+Math.round((F.q+40)*10)}
export function raus(F){const m=G.me,z=F.zug,w=z.w[F.i],s=steig(z),f=cl(F.q-(1-F.i)*AB,-9,9),S=Math.sin(w.h),K=Math.cos(w.h);m.x=w.x+K*s*3.2+S*f;m.z=w.z-S*s*3.2+K*f;m.y=w.y+.95;m.vy=0;m.mx=m.mz=0;m.fahrt=null;m.zugCode=0;G.cam.yaw=w.h+s*Math.PI/2;G.ton?.tuer(m.x,m.z)}
export function zugRaus(F){const z=F.zug;if(z.halt>=0&&z.auf>.4)return{t:`In ${z.l.st[z.halt].t} aussteigen`,f:()=>raus(F)};
  if(F.sitz)return{t:'Aufstehen',f:()=>{F.q+=F.sitz.d*.45;F.l=Math.sign(F.l)*.3;F.sitz=null}};const p=leerNah(F);if(p)return{t:'Hinsetzen',f:()=>{F.sitz={...p,t:G.t};
    // Blick schräg nach vorn aus dem Fenster
    G.cam.yaw=z.w[p.i].h+(p.d>0?0:Math.PI)+Math.sign(p.l)*p.d*.95;G.cam.pitch=-.04}};
  return{t:`Nächster Halt: ${z.l.st[z.halt<0?z.next:z.halt].t}`,f:()=>{}}}
// Ich-Sicht (Kamera nah) oder über die Schulter (Kamera weit); die dritte Stufe zeigt den Zug von außen
export function zugKamera(F,dt){const c=G.cam,z=F.zug,hh=F.sitz?1.2:1.62;F.hh=lerp(F.hh??hh,hh,Math.min(1,dt*8));const ru=z.v>2?Math.sin(G.t*9.3)*.004+Math.sin(G.t*23)*.0015:0,p=c.pitch,dx=Math.sin(c.yaw)*Math.cos(p),dz=Math.cos(c.yaw)*Math.cos(p),dy=Math.sin(p);let e;
  if(c.mode==1){const a=c.yaw-F.lh,dd=1.9;let l=F.l-Math.sin(a)*Math.cos(p)*dd,q=F.q-Math.cos(a)*Math.cos(p)*dd;e=punkt(z,cl(l,-1.12,1.12),cl(q,-RAND,RAND),cl(F.hh+.12-dy*dd,.5,1.92)+ru)}
  else{const a=F.sitz?[Math.sign(F.sitz.l)*.1,F.sitz.d*.16]:[0,0];e=punkt(z,F.l+a[0],F.q+a[1],F.hh+ru)}
  const eye=[e[0],e[1],e[2]];c.x=e[0];c.y=e[1];c.z=e[2];c.fov=lerp(c.fov,1.15,Math.min(1,dt*9));return{eye,at:[e[0]+dx,e[1]+dy,e[2]+dz],fov:c.fov,near:.06}}
// ---------- Zeichnen ----------
const X=M4.id(),Y=M4.id();
// Vorn weiß, hinten rot
export const lichter=(E,i,A)=>{if(i!=1)E.add(me.licht[i==2?1:0],A)};
// Wagen i des Zuges z mit Innenraum; A = seine Matrix, d = Entfernung zur Kamera
export function zeichneInnen(E,z,i,A,d){const F=G.me.fahrt,drin=F?.zug==z&&G.cam.mode!=2,w=z.w[i],S=Math.sin(w.h),K=Math.cos(w.h),m=me.w[i==1?1:0][z.l.i];E.add(m[0],A);if(!drin)E.add(m[1],A);
  const st=steig(z);for(const s of[1,-1])for(const q of[6.2,-6.2]){const a=s==st?z.auf*1.42:0,x=s*(1.43+Math.min(.07,a)),f=q+a;M4.trs(Y,w.x+K*x+S*f,w.y+HOCH+2.04+f*Math.sin(w.n||0),w.z-S*x+K*f,w.h+(s>0?0:Math.PI));E.add(me.tuer,Y);if(!drin)E.add(me.tuerG,Y)}
  if(d<34){const P=plaetze(i);for(let n=0;n<P.length;n++){const g=gast(z,i,n);if(!g||drin&&F.sitz&&F.sitz.i==i&&F.sitz.n==n)continue;const[x,q,r]=P[n];drawPed({x,y:BODEN+.38,z:q,h:r>0?0:Math.PI,k:look(g),pose:'sitz',v:0,gang:0},A)}
    if(i==0)drawPed({x:.55,y:BODEN+.36,z:L/2-1.9,h:0,k:look(z.l.i*7+z.n+3,'wache'),pose:'sitz',v:0,gang:0},A)}
  if(d<70){const t=me.ziel[z.l.i][z.dir>0?1:0],p=(x,y,q,r,g=1)=>{M4.trs(X,x,y,q,r,0,0,g);return M4.mul(Y,A,X)};for(const s of[1,-1])E.add(t,p(s*1.456,3.32,0,s*Math.PI/2,1.15));if(i!=1)E.add(t,p(0,3.02,L/2-.95,0,1.2))}
  if(d<26){// Anzeige unter der Decke: nächster Halt, im Wechsel mit Linie und Ziel
    const h=z.halt>=0?z.halt:z.next,o=me.halte.findIndex(q=>q.l==z.l&&q.i==h),t=z.halt<0&&G.t%9>6?me.ziel[z.l.i][z.dir>0?1:0]:me.halt[o];for(const q of[4.95,-4.95]){const p=(y,o,r)=>{M4.trs(X,0,2.9,q+o,r);return M4.mul(Y,A,X)};E.add(me.rahmen,p(0,0,0));if(t)for(const r of[0,Math.PI])E.add(t,p(0,r?-.045:.045,r))}}
  if(drin&&F.i==i){if(G.cam.mode==1)drawPed({x:F.l*(i==2?-1:1),y:BODEN+(F.sitz?.38:0),z:(F.q-(1-i)*AB)*(i==2?-1:1),h:G.me.h-w.h+(i==2?Math.PI:0),k:G.meinLook(),pose:F.sitz?'sitz':0,v:G.me.v,gang:F.g},A);const u=E.env.night;for(const f of[-6,6])E.light(w.x+S*f,w.y+2.9,w.z+K*f,11,.75+u*3.2,.7+u*2.9,.6+u*2.4)}
  else if(!drin&&d<48&&E.env.night>.15){const n=E.env.night*1.5;E.light(w.x,w.y+2.7,w.z,13,2.2*n,2*n,1.6*n)}
  // Mitspieler, die im selben Zug sitzen
  for(const s of G.spieler.values()){const c=s.zug;if(!c||Math.floor(c/1e6)-1!=z.nr)continue;const r=c%1e6,sitzt=r%1e5>=5e4,l=Math.floor(r%5e4/1e3)/10-2,q=r%1e3/10-40;s.zq=s.zq==null||Math.abs(s.zq-q)>4?q:lerp(s.zq,q,.2);s.zl=lerp(s.zl??l,l,.2);if(wagenVon(s.zq)!=i)continue;const v=Math.min(2.2,Math.abs(q-s.zq)*9);s.gang=(s.gang||0)+v*.03;const f=i==2?-1:1;drawPed({x:s.zl*f,y:BODEN+(sitzt?.38:0),z:(s.zq-(1-i)*AB)*f,h:s.h-w.h+(i==2?Math.PI:0),k:s.k,pose:sitzt?'sitz':0,v,gang:s.gang},A)}}
