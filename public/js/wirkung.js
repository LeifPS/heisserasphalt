// Wirkung der seltenen Waffen: Wurfbahnen, Haftladungen, EMP, Signalfeuer, Betäubung, Nachtsicht
import {G,cl,rnd,hyp} from './state.js';
import {WAFFEN,CARS} from './models.js';
import {M4} from './engine.js';
import {drawWaffe,modell} from './draw.js';
import {hoehe,stoss,strahl,frei} from './world.js';
import {schaden,treffer,funken,rauch} from './physik.js';
import {panik} from './ki.js';
G.wurf=[];const m1=M4.id();
const FALL={granate:13,haft:13,signal:8,emp:0},DAUER={granate:2.6,haft:180,signal:16,emp:2.4};
const lokal=(c,x,z)=>{const S=Math.sin(c.h),K=Math.cos(c.h),a=x-c.x,b=z-c.z;return[a*K-b*S,a*S+b*K]};
const neu=(d,a,v,von)=>{const p={art:d.wurf,d:d.dmg,x:a[0],y:a[1],z:a[2],vx:v[0],vy:v[1],vz:v[2],t:0,von,dr:rnd(6)};G.wurf.push(p);return p};
// Startgeschwindigkeit vom Lauf zum Zielpunkt, mit etwas Bogen nach oben
const start=(d,a,z)=>{const x=z[0]-a[0],y=z[1]-a[1],q=z[2]-a[2],l=hyp(x,y,q)||1;return[x/l*d.v,(y/l+d.hoch)*d.v,q/l*d.v]};
G.werfe=(w,d,a,z)=>{if(d.wurf=='haft'){const L=G.wurf.filter(p=>p.art=='haft'&&p.von=='ich');if(L.length>=5)weg(L[0]);if(!L.length)G.hud?.meldung('Haftladung','R zündet alle Ladungen aus der Ferne.',2.2)}
  const v=start(d,a,z),r=q=>+q.toFixed(1);neu(d,a,v,'ich');G.netz?.ev({k:'schuss',a:[...a,...a.map((q,i)=>q+v[i]*.05)].map(r),w,v:v.map(r)})};
// Geschosse der Mitspieler: nur zu sehen, den Schaden meldet der Schütze
G.wurfNetz=m=>{const d=WAFFEN[m.w];if(!d?.wurf||!Array.isArray(m.v)||m.v.length!=3||!m.v.every(q=>Number.isFinite(q)&&Math.abs(q)<90)||!m.a.every(Number.isFinite)||G.wurf.length>60)return;neu(d,m.a,m.v,'netz')};
G.wurfBoom=(x,z)=>{for(const p of [...G.wurf])if(p.von=='netz'&&p.art!='signal'&&hyp(p.x-x,p.z-z)<2.5)weg(p)};
const weg=p=>{const i=G.wurf.indexOf(p);if(i>=0)G.wurf.splice(i,1)};
G.zuenden=()=>{if(G.me.waffe!='haft')return false;const L=G.wurf.filter(p=>p.art=='haft'&&p.von=='ich'&&p.t<1e3);if(!L.length)return false;L.forEach((p,i)=>{p.zu=G.t+.12+i*.14});G.ton?.piep();return true};
// Berührt das Geschoss jemanden oder ein Fahrzeug?
function beweglich(p){for(const q of G.peds.values())if(!q.tot&&hyp(q.x-p.x,q.z-p.z)<.42&&p.y>(q.y||0)-.05&&p.y<(q.y||0)+(q.liegt>G.t?.6:1.85))return{ped:q};for(const s of G.spieler.values())if(!s.tot&&!s.car&&hyp(s.x-p.x,s.z-p.z)<.42&&p.y>s.y&&p.y<s.y+1.85)return{sp:s};
  for(const c of G.cars.values()){if(Math.abs(c.x-p.x)>7||Math.abs(c.z-p.z)>7||c==G.me.car)continue;const y=p.y-(c.y||0);if(y<.1||y>modell(c.kind).H+.05)continue;const[l,f]=lokal(c,p.x,p.z);if(Math.abs(l)<c.W/2+.06&&Math.abs(f)<c.L/2+.06)return{car:c}}return null}
function klebe(p,h){p.fest=1;p.vx=p.vy=p.vz=0;if(h?.car){p.an=h.car.id;[p.l,p.f]=lokal(h.car,p.x,p.z);p.o=p.y-(h.car.y||0)}else if(h?.ped)p.ped=h.ped.id;G.ton?.kling(p.x,p.z)}
function platze(p){weg(p);if(p.von=='ich')G.boom(p.x,p.y+.1,p.z,p.art=='haft'?7.5:6.5,p.d,'ich')}
function feuer(p,h){p.fest=1;p.t=Math.max(p.t,2);p.brenn=G.t;if(p.von=='ich'){if(h?.ped)G.pedSchaden(h.ped,p.d,'ich',p.vx*.12,p.vz*.12);if(h?.sp)G.netz?.ev({k:'hit',to:h.sp.id,d:p.d*.7,w:'signal'});
    // Das Licht zieht suchende Streifen an
    if(G.sterne&&!G.gesehen){G.letzte={x:p.x,z:p.z};G.unge=Math.max(G.unge,3.1);G.hud?.meldung('Ablenkung','Die Polizei sucht jetzt beim Signalfeuer.',2.4)}else if(!G.sterne)panik(p.x,p.z,7,4)}p.vx=p.vy=p.vz=0}
// Elektroschlag: Fahrzeuge im Umkreis bleiben stehen, Hubschrauber sacken ab
function entlade(p){weg(p);G.ton?.emp(p.x,p.z);G.blitz={x:p.x,y:p.y+1,z:p.z,t:G.t};for(let i=0;i<46;i++){const a=i/46*6.283,v=rnd(20,26);G.fx.push({x:p.x,y:p.y+.3,z:p.z,vx:Math.cos(a)*v,vy:rnd(-1,3),vz:Math.sin(a)*v,g:0,l:.55,s:.5,gr:-.5,c:[.3,1.1,2.6],a:.9,k:1,dr:1})}
  if(p.von!='ich')return;let n=0,pol=0;for(const c of G.cars.values()){if(c.wreck||hyp(c.x-p.x,(c.y||0)-p.y,c.z-p.z)>13)continue;if(c.drv||c==G.me.car)n++;if(c.ai?.pol==1)pol=1;if(c.own)G.lahm(c,8);else if(!c.frei)G.netz?.ev({k:'vhit',to:c.owner,id:c.id,d:0,emp:8})}
  if(n)G.verbrechen(pol?22:12,'Sabotage',pol?2:1)}
G.lahm=(c,s)=>{const k=CARS[c.kind].flug?s*.75:c.kind=='panzer'?s*.6:s;if(!(c.emp>G.t))c.sirAlt=c.siren;c.emp=G.t+Math.min(10,k);c.siren=0;c.lights=0;c.sink=0};
// Polizeihubschrauber ohne Strom: sinkt, wer tief fliegt, stürzt ab
G.lahmFlug=(c,dt)=>{c.sink=Math.min(5,(c.sink||0)+4*dt);c.y-=c.sink*dt;c.x+=c.vx*dt*.5;c.z+=c.vz*dt*.5;c.h+=dt*1.7;c.roll=Math.sin(G.t*5)*.16;if(c.y<=hoehe(c.x,c.z,c.y)+1)schaden(c,9999,'ich')};
// ---------- Betäubung ----------
G.betaeube=(p,s)=>{if(p.tot)return;for(let i=0;i<5;i++)G.fx.push({x:p.x,y:(p.y||0)+1.3,z:p.z,vx:rnd(-1,1),vy:rnd(1,2),vz:rnd(-1,1),g:2,l:.7,s:.12,c:[.5,1.4,.7],a:1,k:2,r:rnd(6)});
  if(!p.own)G.netz?.ev({k:'phit',to:p.owner,id:p.id,d:0,s});else schlafe(p,s);G.ton?.uff(p.x,p.z);
  const m=G.me,pol=p.typ=='cop'||p.typ=='swat';let z=0;for(const q of G.peds.values())if(q!=p&&!q.tot&&!(q.liegt>G.t)&&q.typ!='gang'&&hyp(q.x-m.x,q.z-m.z)<13&&frei(q.x,q.y+1.6,q.z,m.x,m.y+1.4,m.z)){z=1;break}if(z)G.verbrechen(pol?14:6,pol?'Polizist betäubt':'Körperverletzung',pol?2:0)};
const schlafe=(p,s)=>{const k=Math.min(12,s)*(p.typ=='swat'?.6:1);p.liegt=Math.max(p.liegt||0,G.t+k);p.fall=Math.max(p.fall||0,.35);p.kvx=p.kvz=0;p.boese=0;p.pose=0;if(p.typ=='zivil'&&p.st!='tot'){p.st='geh';p.zx=null}};G.schlafe=schlafe;
// ---------- Schritt ----------
function flug(p,dt){const g=FALL[p.art],n=Math.max(1,Math.ceil(hyp(p.vx,p.vy,p.vz)*dt/.2)),h=dt/n;
  for(let i=0;i<n;i++){p.vy-=g*h;p.x+=p.vx*h;p.y+=p.vy*h;p.z+=p.vz*h;const b=beweglich(p);if(b){if(p.art=='granate')return platze(p);if(p.art=='emp')return entlade(p);if(p.art=='signal'){if(b.car){p.vx*=-.2;p.vz*=-.2;continue}return feuer(p,b)}return klebe(p,b)}
    const u=hoehe(p.x,p.z,p.y)+.08;let wand=0;
    if(p.y<u){if(p.art=='emp')return entlade(p);p.y=u;if(p.art=='haft')return klebe(p);if(p.art=='signal')return feuer(p);if(p.vy<-1.2)G.ton?.kling(p.x,p.z);p.vy=p.vy<-1?-p.vy*.42:0;p.vx*=p.vy?.72:1-4*h;p.vz*=p.vy?.72:1-4*h}
    stoss(p.x,p.z,.1,p.y,(nx,nz,t)=>{p.x+=nx*t;p.z+=nz*t;const v=p.vx*nx+p.vz*nz;if(v<0){wand=1;const e=p.art=='signal'?1.15:1.5;p.vx-=nx*v*e;p.vz-=nz*v*e;if(v<-3&&p.art!='haft'&&p.art!='emp')G.ton?.kling(p.x,p.z)}});if(wand){if(p.art=='emp')return entlade(p);if(p.art=='haft')return klebe(p)}}}
export function wirkSchritt(dt){const m=G.me;for(const c of G.cars.values())if(c.emp){if(G.t>c.emp||c.wreck){c.emp=0;if(!c.wreck&&c.ai?.pol==1)c.siren=c.sirAlt}else if(Math.random()<dt*9)funken(c.x+rnd(-.8,.8),(c.y||0)+rnd(.6,1.3),c.z+rnd(-.8,.8),2,[.4,1.2,2.8])}
  if(m.tot)for(const p of [...G.wurf])if(p.art=='haft'&&p.von=='ich'&&!p.zu)weg(p);
  for(const p of [...G.wurf]){p.t+=dt;if(!p.fest)flug(p,dt);else if(p.an){const c=G.cars.get(p.an);if(!c){weg(p);continue}const S=Math.sin(c.h),K=Math.cos(c.h);p.x=c.x+S*p.f+K*p.l;p.z=c.z+K*p.f-S*p.l;p.y=(c.y||0)+p.o}else if(p.ped){const q=G.peds.get(p.ped);if(q){p.x=q.x;p.z=q.z;p.y=(q.y||0)+(q.tot||q.liegt?.35:1.1)}else p.ped=null}
    if(p.zu&&G.t>p.zu){platze(p);continue}
    if(p.brenn){if(Math.random()<dt*9)rauch(p.x,p.y+.2,p.z,.4,.55,1.8,.35);if(Math.random()<dt*24)funken(p.x,p.y+.1,p.z,1,[3,.7,.5]);if(p.von=='ich'&&G.t>(p.bT||0)){p.bT=G.t+.6;for(const q of G.peds.values())if(!q.tot&&hyp(q.x-p.x,q.z-p.z,(q.y||0)-p.y)<1.3)G.pedSchaden(q,11,'ich')}}
    if(p.t>DAUER[p.art]){if(p.art=='granate')platze(p);else if(p.art=='emp')entlade(p);else weg(p)}}}
// ---------- Anzeige ----------
G.trommel=m=>m.waffe=='minigun'&&m.anl>.05&&(m.dreh=(m.dreh||0)+m.anl*.5)%2>1?'minigunB':m.waffe;
const richt=()=>{const c=G.cam,p=c.pitch;return[Math.sin(c.yaw)*Math.cos(p),Math.sin(p),Math.cos(c.yaw)*Math.cos(p)]};
export function wirkZeichne(E){const c=G.cam,m=G.me;for(const p of G.wurf){if(hyp(p.x-c.x,p.z-c.z)>220)continue;
    if(p.art=='granate'){M4.trs(m1,p.x,p.y,p.z,p.dr,p.t*9,0,1.5);drawWaffe('mGranate',m1);E.part(p.x,p.y,p.z,.35,1,.5,.15,.35,1)}
    else if(p.art=='haft'){M4.trs(m1,p.x,p.y,p.z,p.dr,p.fest?0:p.t*8,0,1.4);drawWaffe('mHaft',m1);if((G.t*(p.zu?9:1.6)+p.dr)%1<.3)E.part(p.x,p.y+.1,p.z,.7,1,.15,.1,.9,1)}
    else if(p.art=='emp'){for(let i=0;i<4;i++)E.part(p.x+rnd(-.15,.15),p.y+rnd(-.15,.15),p.z+rnd(-.15,.15),rnd(.4,1),.3,.8,1,.7,1);E.light(p.x,p.y,p.z,14,.6,1.8,4)}
    else{const k=.8+Math.random()*.4;E.part(p.x,p.y+.1,p.z,1.7*k,1,.22,.12,.9,1);E.part(p.x,p.y+.1,p.z,.5,1,.9,.7,1,1);E.light(p.x,p.y+.8,p.z,p.fest?26:44,5*k,.9*k,.5*k)}}
  // Bogen der Wurfwaffen beim Zielen
  const d=WAFFEN[m.waffe];if(G.zielt&&d?.wurf&&FALL[d.wurf]&&G.mf&&!m.tot){const r=richt(),v=Math.max(0,(m.x-c.x)*r[0]+(m.z-c.z)*r[2]-.2),o=[c.x+r[0]*v,c.y+r[1]*v,c.z+r[2]*v],t=strahl(...o,...r,d.range),a=[G.mf[0],G.mf[1],G.mf[2]],s=start(d,a,o.map((q,i)=>q+r[i]*t));let[x,y,z]=a;const g=FALL[d.wurf];for(let i=0;i<90;i++){s[1]-=g*.03;x+=s[0]*.03;y+=s[1]*.03;z+=s[2]*.03;let zu=y<hoehe(x,z,y)+.08;stoss(x,z,.1,y,()=>{zu=1});if(i%2==0)E.part(x,y,z,zu?.5:.12,1,.85,.4,.8,1);if(zu){E.part(x,y+.05,z,.8,1,.5,.2,.7,1);break}}}
  if(G.zielt&&d?.nacht&&!m.car){for(const p of G.peds.values())if(!p.tot&&hyp(p.x-c.x,p.z-c.z)<260)E.part(p.x,(p.y||0)+1,p.z,1.3,.5,1,.45,.55,1);for(const k of G.cars.values())if(!k.wreck&&k.drv&&hyp(k.x-c.x,k.z-c.z)<260)E.part(k.x,(k.y||0)+.8,k.z,2.4,.35,.8,.3,.35,1)}}
let nv=null;export function nachtsicht(e){const an=!!(G.zielt&&WAFFEN[G.me?.waffe]?.nacht&&!G.me.car);if(an!==nv){nv=an;document.getElementById('zf')?.classList.toggle('nv',an)}if(!an)return;const k=cl(e.night,0,1),q=(a,b)=>a.map((v,i)=>v+(b[i]-v)*k);e.sunCol=q(e.sunCol,[.5,1.25,.6]);e.zen=q(e.zen,[.16,.42,.2]);e.hor=q(e.hor,[.2,.5,.24]);e.fog*=1-.5*k}
