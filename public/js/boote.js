// Wasser und Luft: Boote, Schwimmen, versinkende Autos, Wasserschutzpolizei, Stege, Auflieger, Kleinflugzeug
import {G,cl,lerp,wd,rnd,hyp,pick,dist} from './state.js';
import {MB,MAT as M} from './engine.js';
import {CARS} from './models.js';
import {modell} from './draw.js';
import {W,EXTRA,kol,boden,hoehe,stoss,grenze,aussen,imNetz,flugfeld,frei,RA} from './world.js';
import {neuesAuto,vF,aufprall,schaden,uebernimm} from './physik.js';
import {seeTiefe,seeRand,SEEN,INSEL,WPLATZ} from './land.js';
import {welt,lokal} from './spieler.js';
import {copSchuss} from './polizei.js';
import './orte.js';
import './umland.js';
export const MEER=-.75,SEE=.21;const TIEF=1.12;                    // TIEF: so weit liegen die Füße beim Schwimmen unter Wasser
// Höhe der Wasseroberfläche an (x,z) oder null, wenn dort Land ist
export function wasserH(x,z){if(imNetz(x,z)||flugfeld(x,z))return null;if(x<-RA&&seeTiefe(x,z)>0)return SEE;return aussen(x,z)>58?MEER:null}
export const tiefe=(x,z)=>{const w=wasserH(x,z);return w==null?-1:w-boden(x,z,w)};
const welle=(x,z,ws)=>{const t=G.t,a=(ws==SEE?.02:.06)+(G.regen||0)*.05;return(Math.sin(x*.11+t*1.3)+Math.sin(z*.13-t*1.05+x*.04))*a};
const gischt=(x,y,z,vx,vy,vz,s,l,a,gr=1)=>G.fx.push({x,y,z,vx,vy,vz,g:4.6,l,s,gr,c:[.86,.93,.97],a,k:0,r:rnd(6),dr:.8});
const schaum=(x,y,z,s,l,a)=>G.fx.push({x,y,z,vx:0,vy:0,vz:0,g:0,l,s,gr:s*.5,c:[.8,.9,.94],a,k:0,r:rnd(6)});
const platsch=(x,z,ws,n)=>{for(let i=0;i<n;i++){const a=rnd(6.28),q=rnd(.5,2.6);gischt(x+Math.sin(a)*.4,ws+.1,z+Math.cos(a)*.4,Math.sin(a)*q,rnd(1.5,4),Math.cos(a)*q,rnd(.15,.4),rnd(.5,1),.6)}G.ton?.platsch?.(x,z,n)};
// ---------- Boote ----------
// c.ws = Wasserstand unter dem Boot, c.strand = Meter, die der Rumpf aufsitzt
G.boot=(c,dt)=>{const d=CARS[c.kind],eigen=c.own&&!c.frei;
  if(c.ws==null||eigen||c.n){const w=wasserH(c.x,c.z);if(w!=null)c.ws=w;else c.ws??=MEER}const ws=c.ws;
  if(c.wreck){c.sink=(c.sink||0)+dt*.55;c.y=ws-c.sink;c.roll=lerp(c.roll,.5,dt*.4);c.vx*=1-dt;c.vz*=1-dt;if(c.sink>4&&eigen)G.cars.delete(c.id);return}
  const S0=Math.sin(c.h),K0=Math.cos(c.h),q=c.L*.4;let f=c.vx*S0+c.vz*K0,schub=0;
  if(eigen){let l=c.vx*K0-c.vz*S0;const th=c.hp<=0||!c.drv?0:c.th,st=c.drv?c.st:0,af=Math.abs(f),land=ws-d.tg,gB=boden(c.x+S0*q,c.z+K0*q,ws),gM=boden(c.x,c.z,ws),gH=boden(c.x-S0*q,c.z-K0*q,ws),auf=Math.max(0,gB-land,gM-land,gH-land);c.strand=auf;
    c.steer+=cl(st*.6-c.steer,-dt*2.6,dt*2.6);
    if(th>0)schub=f<0?d.a*1.2:d.a*Math.max(0,1-(f/d.v)**2)*(c.boost||1);else if(th<0)schub=f>.5?-(d.a*.55+f*.25):-d.a*.45*Math.max(0,1-(f/4.5)**2);
    if(auf>.03){ // auf Grund: starke Reibung, weiter hinauf geht es nicht, zurück ins Tiefe schon
      const vor=gB>gH;if(schub>0&&vor||schub<0&&!vor)schub*=auf>.18?0:.25;else schub*=.95;if(af>6&&G.t-(c.aufT||-9)>1){c.aufT=G.t;G.ton?.krach(c.x,c.z,cl(af/25,.2,.8));if(af>13)schaden(c,(af-12)*1.6);if(c==G.me?.car)G.hud?.meldung('Aufgelaufen','Mit S kommst du rückwärts wieder frei. Zum Anlegen kannst du aussteigen.',2.6)}
      const r=1+auf*(schub&&schub>0!=vor?1.5:9);f*=Math.exp(-r*dt);l*=Math.exp(-(r+2)*dt);f-=Math.sign(f)*Math.min(Math.abs(f),1.1*dt)}
    f+=schub*dt;if(!th)f-=f*.24*dt+Math.sign(f)*Math.min(Math.abs(f),.25*dt);if(c.hb&&c.drv)f-=f*.9*dt;l*=Math.exp(-(c.hb?.7:1.5)*dt);
    c.vx=S0*f+K0*l;c.vz=K0*f-S0*l;
    const wt=c.steer/.6*d.dr*cl(af/6+(th?.22:0),0,1)*(1-.35*cl(af/d.v,0,1))*(f<-.5?-1:1)*(auf>.03?.3:1);c.w+=(wt-c.w)*Math.min(1,dt*d.tr);c.h+=c.w*dt;c.x+=c.vx*dt;c.z+=c.vz*dt;c.brake=0;c.slip=0;
    const S=Math.sin(c.h),K=Math.cos(c.h);
    for(const o of c.off)stoss(c.x+S*o,c.z+K*o,c.r,ws,(nx,nz,t)=>{c.x+=nx*t;c.z+=nz*t;const rx=S*o,rz=K*o,v=(c.vx+c.w*rz)*nx+(c.vz-c.w*rx)*nz;if(v<0){c.vx-=nx*v*1.2;c.vz-=nz*v*1.2;c.w=cl(c.w+(rz*nx-rx*nz)*-v*.05,-2,2);if(v<-3.5)aufprall(c,-v*.9,c.x+rx-nx*c.r,c.z+rz-nz*c.r)}});
    const g=grenze(c,900);if(g){if(g&1)c.vx*=-.3;if(g&2)c.vz*=-.3;if(c==G.me?.car&&G.t-(c.gT||-9)>6){c.gT=G.t;G.hud?.meldung('Offene See','Weiter draußen ist die Strömung zu stark.',2.4)}}
    c.gB=Math.max(ws,gB+d.tg);c.gH=Math.max(ws,gH+d.tg)}
  else f=vF(c);
  const gl=cl((Math.abs(f)-6)/10,0,1)*(d.v>15?1:0),yB=c.gB??ws,yH=c.gH??ws,ruhig=c.strand>.05?.1:1,wB=welle(c.x+S0*q,c.z+K0*q,ws)*ruhig,wH=welle(c.x-S0*q,c.z-K0*q,ws)*ruhig,k=Math.min(1,dt*5),hu=gl>.2?Math.abs(Math.sin(G.t*(3+Math.abs(f)*.16)+c.L))*.05*gl:0;
  c.y=lerp(c.y,(yB+yH)/2+(wB+wH)/2*(d.v>15?1:.6)+gl*.16+hu,Math.min(1,dt*8));
  const kick=d.v>15?cl(schub/d.a,-.6,1)*.10*Math.exp(-(((Math.abs(f)-7)/7)**2)):0;c.pitch=lerp(c.pitch,-(yB-yH+wB-wH)/(2*q)-kick-gl*.045-hu*.4,k);c.roll=lerp(c.roll,-c.w*Math.min(Math.abs(f),24)*(d.v>15?.017:.02)+Math.sin(G.t*1.1+c.x)*.02*ruhig,k);
  // Bugwelle, Heckwasser
  const G1=G.cam,e=G1?hyp(c.x-G1.x,c.z-G1.z):999,v=Math.abs(f);if(v>2.2&&e<160&&!(c.strand>.3)){c.fxT=(c.fxT||0)-dt*Math.min(1,v/9)*(e<60?1:.45);if(c.fxT<0){c.fxT=.028;const S=Math.sin(c.h),K=Math.cos(c.h),b=c.L*(gl>.5?.12:.36),y=ws+.08,kr=cl(v/22,.15,1);for(const s of[1,-1]){const w=c.W*(gl>.5?.5:.32);gischt(c.x+S*b+K*s*w,y,c.z+K*b-S*s*w,K*s*v*.16+c.vx*.25,rnd(.5,1.6)*(1+kr),-S*s*v*.16+c.vz*.25,.16+kr*.3,.35+kr*.4,.4+.2*kr,1.1)}
      const h=-c.L*.5;schaum(c.x+S*h+rnd(-.4,.4),ws+.02,c.z+K*h+rnd(-.4,.4),c.W*.32+kr*.25,1.3+kr*1.6,.42);if(gl>.3)gischt(c.x+S*h,y,c.z+K*h,-S*2+rnd(-.6,.6),rnd(1.4,2.6),-K*2+rnd(-.6,.6),.3,.6,.45)}}};
// ---------- Autos im Wasser ----------
G.nass=(c,dt)=>{const ws=wasserH(c.x,c.z);if(ws==null)return;const d=CARS[c.kind],t=ws-c.y;if(t<.08)return;const v=hyp(c.vx,c.vz),k=Math.exp(-dt*(c.versinkt?4.5:Math.min(3,t*2)));c.vx*=k;c.vz*=k;
  if(v>5&&Math.random()<dt*30)gischt(c.x+rnd(-1,1),ws+.1,c.z+rnd(-1,1),c.vx*.4+rnd(-1,1),rnd(1,3),c.vz*.4+rnd(-1,1),.35,.7,.5);
  const m=G.me,ich=m?.car==c;if(!c.versinkt&&!c.wreck&&t>(d.zwei||c.kind=='quad'?.8:c.kind=='panzer'?1.8:d.m>5?1.45:1.02)){c.versinkt=G.t;c.gesperrt=G.t;platsch(c.x,c.z,ws,22);c.lights=0;if(ich)G.hud?.meldung('Wasser im Motor',`${d.n} geht unter. Steig aus!`,2.6)}
  if(c.versinkt){const s=G.t-c.versinkt;c.y=Math.min(c.y,ws-1-s*.42);c.pitch=lerp(c.pitch,.22,dt*.8);c.siren=0;if(Math.random()<dt*9)schaum(c.x+rnd(-1,1),ws+.03,c.z+rnd(-1,1),.35,.9,.5);if(s>2.6){if(ich)G.aussteigen();else if(c.drv){c.drv=null;c.ai=null}}if(s>6&&!c.wreck){c.wreck=1;c.hp=0;c.boomT=0;c.wT=G.t-20}if(s>9)G.cars.delete(c.id)}};
// ---------- Schwimmen ----------
export const schwimmt=s=>{if(s.y>-.6)return false;const w=wasserH(s.x,s.z);return w!=null&&w-s.y>1.02&&w-s.y<1.7};
let puste=100,tick=0,warn=0;
G.schwimm=(dt,e)=>{const m=G.me,ws=m.y<.6?wasserH(m.x,m.z):null,z=ws==null?0:ws-TIEF;
  if(ws==null||ws-hoehe(m.x,m.z,m.y)<1.18||m.y>z+(m.schw?.3:.02)){m.schw=0;puste=Math.min(100,puste+dt*14);return false}
  if(!m.schw){m.schw=1;warn=0;platsch(m.x,m.z,ws,cl(-m.vy*3|0,4,26));if(m.vy<-18&&!m.schirm)G.ichSchaden((-m.vy-17)*4,'Aufprall auf dem Wasser')}
  m.vy=0;m.schirm=0;m.luft=0;m.liegt=0;m.lade=0;G.zielt=false;
  const C=G.cam,f=(e.w?1:0)-(e.s?1:0),r=(e.d?1:0)-(e.a?1:0),S=Math.sin(C.yaw),K=Math.cos(C.yaw);let x=S*f-K*r,y=K*f+S*r;const l=hyp(x,y),T=G.T,flott=e.an&&l&&puste>0&&(T.has('ShiftLeft')||T.has('ShiftRight')),v=l?(flott?3.1:1.9)*(puste>0?1:.6):0;if(l){x/=l;y/=l;m.h+=wd(m.h,Math.atan2(x,y))*Math.min(1,dt*5)}
  m.mx=lerp(m.mx,x*v,Math.min(1,dt*2.6));m.mz=lerp(m.mz,y*v,Math.min(1,dt*2.6));m.x+=m.mx*dt;m.z+=m.mz*dt;m.v=hyp(m.mx,m.mz);m.gang+=dt*(1.8+m.v*1.9);m.y=lerp(m.y,z+welle(m.x,m.z,ws),Math.min(1,dt*6));
  // Hochklettern: am Steg gegen die Kante schwimmen oder Leertaste
  let hoch=null;stoss(m.x,m.z,.38,ws,(nx,nz,t)=>{m.x+=nx*t;m.z+=nz*t;const X=m.x-nx*.95,Z=m.z-nz*.95,h=hoehe(X,Z,ws+1.3);if(h>ws+.3&&h<ws+1.9)hoch=[X,Z,h]});m.kl=hoch?(m.kl||0)+dt*(l?1:0):0;if(hoch&&(m.kl>.45||e.an&&T.has('Space'))){let fr=true;stoss(hoch[0],hoch[1],.3,hoch[2],()=>fr=false);if(fr){m.x=hoch[0];m.z=hoch[1];m.y=hoch[2]+.02;m.schw=0;m.kl=0;m.mx=m.mz=0;return true}}
  grenze(m,900);if(m.v>1&&Math.random()<dt*9)schaum(m.x+rnd(-.3,.3),ws+.04,m.z+rnd(-.3,.3),.22,.8,.4);
  puste=Math.max(0,puste-dt*(flott?3.2:l?1.05:.55));if(puste<25&&!warn){warn=1;G.hud?.meldung('Du wirst müde','Schwimm ans Ufer oder zu einem Boot.',2.6)}
  if(puste<=0&&(tick-=dt)<0){tick=1;G.ichSchaden(9,'Ertrunken')}return true};
// ---------- Von Bord gehen: erst Steg oder Strand suchen, sonst ins Wasser ----------
G.vonBord=c=>{const m=G.me,mo=modell(c.kind),ws=c.ws??MEER;let b=null,bd=1e9;const pr=(l,f,r)=>{const[x,z]=welt(c,l,f),h=hoehe(x,z,ws+1.6);if(h<ws-.7)return;let ok=true;stoss(x,z,.34,h,()=>ok=false);if(!ok)return;const q=r+Math.abs(f-mo.seat[2])*.12;if(q<bd){bd=q;b=[x,z,h,l]}};
  for(const r of[.6,1.4,2.3,3.3]){for(let f=-c.L/2;f<=c.L/2+.01;f+=c.L/6)for(const s of[1,-1])pr(s*(c.W/2+r),f,r);for(const s of[1,-1])for(const l of[0,-c.W*.3,c.W*.3])pr(l,s*(c.L/2+r),r+.4)}
  if(!b){let s=1;const[x,z]=welt(c,c.W/2+.7,mo.seat[2]);stoss(x,z,.34,ws,()=>s=-1);const[X,Z]=welt(c,s*(c.W/2+.7),mo.seat[2]);b=[X,Z,ws-TIEF-.05,s]}
  m.car=null;c.drv=null;c.th=c.st=0;c.hb=1;m.x=b[0];m.z=b[1];m.y=b[2];m.vy=0;m.schirm=0;m.mx=c.vx*.4;m.mz=c.vz*.4;m.h=c.h+(b[3]>0?Math.PI/2:-Math.PI/2);G.ton?.tuer(c.x,c.z)};
// ---------- Auflieger: läuft der Zugmaschine hinterher ----------
G.nachlauf=(c,dt)=>{const Z=modell(c.kind).turret.p[2],px=c.x+Math.sin(c.h)*Z,pz=c.z+Math.cos(c.h)*Z,f=vF(c);c.aim+=Math.sin(wd(c.aim,c.h))*f/6.6*dt;const k=wd(c.h,c.aim);if(Math.abs(k)>1.4)c.aim=c.h+Math.sign(k)*1.4;const A=c.aim,S=Math.sin(A),K=Math.cos(A),m=G.me;
  for(const d of[1.6,3.8,6,8.2]){const x=px-S*d,z=pz-K*d;if(c.own&&!c.frei&&Math.abs(f)>.2)stoss(x,z,1.2,c.y,(nx,nz,t)=>{c.aim=A+cl((-K*nx+S*nz)*t/d,-.05,.05);c.x+=nx*t*.45;c.z+=nz*t*.45;const v=c.vx*nx+c.vz*nz;if(v<0){c.vx-=nx*v;c.vz-=nz*v;if(v<-4)aufprall(c,-v*.6,x,z)}});
    if(m&&!m.car&&Math.abs(m.y-c.y)<2){const e=hyp(m.x-x,m.z-z);if(e<1.55&&e>.01){m.x=x+(m.x-x)/e*1.55;m.z=z+(m.z-z)/e*1.55}}
    if(Math.abs(f)>.2||m?.car)for(const o of G.cars.values()){if(o==c||!o.own&&!o.frei||Math.abs(o.x-x)>9||Math.abs(o.z-z)>9||Math.abs(o.y-c.y)>2.5)continue;for(const q of o.off){const X=o.x+Math.sin(o.h)*q-x,Y=o.z+Math.cos(o.h)*q-z,e=hyp(X,Y),r=1.2+o.r;if(e>=r||e<.01)continue;if(o.frei){if(!c.own)continue;uebernimm(o)}const nx=X/e,nz=Y/e,v=(o.vx-c.vx)*nx+(o.vz-c.vz)*nz;o.x+=nx*(r-e);o.z+=nz*(r-e);if(v<0){o.vx-=nx*v*1.2;o.vz-=nz*v*1.2;if(v<-4)aufprall(o,-v,x+nx,z+nz)}}}}};
// ---------- Kleinflugzeug ----------
// W Gas, S Gas weg und Bremse, A/D Kurve, Leertaste ziehen, Umschalt drücken
const VAB=21,STALL=15;
G.gleite=(c,dt)=>{const d=CARS[c.kind],an=c.drv?.t=='me'&&c.hp>0,T=G.T,frei1=an&&!G.pause&&!G.menu,zieh=frei1?(T.has('Space')?1:0)-(T.has('ShiftLeft')||T.has('ShiftRight')?1:0):0,ho=(x,z,y)=>{const h=hoehe(x,z,y),w=d.schwimmer?wasserH(x,z):null;return w!=null&&w-.1>h?w-.1:h},h0=ho(c.x,c.z,c.y+.4),am=c.y<=h0+.07;
  c.gas=cl((c.gas||0)+(an?c.th*.7:-.6)*dt,0,1);c.spin+=dt*(c.gas>0||an?14+c.gas*34:0);c.nei??=0;c.kipp??=0;let st=an?c.st:0;let f=c.vf??Math.max(0,vF(c));
  if(an&&!c.info){c.info=1;G.hud?.meldung(d.n,'W Gas, S bremsen, Leertaste hochziehen, Umschalt senken, A und D lenken. Ab 80 km/h abheben.',7)}
  f+=(c.gas*d.a-d.a*(f/d.v)**2-(am?0:9*Math.sin(c.nei))-(am?(c.th<0?7:.5)*Math.min(1,f):0)-(am&&Math.abs(boden(c.x,c.z,c.y)-.15)<.01&&!glatt(c)&&!(d.schwimmer&&wasserH(c.x,c.z)!=null)?f*.12:0))*dt;f=Math.max(0,f);
  if(am){const w=st*cl(f/4,0,1)*1.1/(1+f*.045);c.w=lerp(c.w,w,Math.min(1,dt*4));c.kipp=lerp(c.kipp,0,Math.min(1,dt*6));c.nei=lerp(c.nei,zieh>0&&f>VAB*.8?.2:0,Math.min(1,dt*3));c.vy=f>VAB&&c.nei>.07?f*Math.sin(c.nei)+.6:0}
  else{const lahm=cl((STALL+3-f)/6,0,1);// Rand der Karte: von selbst umdrehen
    if(aussen(c.x,c.z)>620&&an){const a=wd(c.h,Math.atan2(-2900-c.x,-430-c.z));if(Math.abs(a)>.5)st=Math.sign(a);if(G.t-(c.gT||-9)>8){c.gT=G.t;G.hud?.meldung('Luftraumgrenze','Das Flugzeug dreht um.',2)}}
    c.kipp=lerp(c.kipp,st*.95,Math.min(1,dt*2));c.w=lerp(c.w,Math.sin(c.kipp)*.95,Math.min(1,dt*3));const zn=lahm>.05?-.45*lahm+zieh*.2:zieh*.42-(an?0:.12);c.nei=lerp(c.nei,zn,Math.min(1,dt*(lahm>.05?1.3:1.9)));c.vy=f*Math.sin(c.nei)-lahm*9-Math.abs(Math.sin(c.kipp))*.6}
  c.vf=f;c.h+=c.w*dt;const S=Math.sin(c.h),K=Math.cos(c.h),fh=f*Math.cos(c.nei);c.vx=S*fh;c.vz=K*fh;c.x+=c.vx*dt;c.z+=c.vz*dt;c.y+=c.vy*dt;if(c.y>330){c.y=330;c.nei=Math.min(0,c.nei)}
  c.pitch=lerp(c.pitch,-c.nei,Math.min(1,dt*8));c.roll=lerp(c.roll,-c.kipp,Math.min(1,dt*8));
  const wumm=(v,x,z)=>{schaden(c,v);G.ton?.krach(x,z,1);if(c==G.me?.car){G.wackel=.5;G.ichSchaden(v*.35,'Bruchlandung')}};
  for(const[l,q]of[[0,2.6],[0,-3.8],[3.9,.4],[-3.9,.4]]){const X=c.x+S*q+K*l,Z=c.z+K*q-S*l;stoss(X,Z,l?.7:.9,c.y+(l?1.2:0),(nx,nz,t)=>{c.x+=nx*t;c.z+=nz*t;const v=-(c.vx*nx+c.vz*nz);if(v>0){c.vf*=l?.75:.35;c.w+=(l?Math.sign(l):0)*-.4;if(v>4&&G.t-(c.wuT||-9)>.3){c.wuT=G.t;wumm((v-3)*(l?3:6),X,Z)}}})}
  if(grenze(c,900))c.vf*=.9;const h=ho(c.x,c.z,c.y+.4);if(c.y<=h){if(!am||c.vy<-1){const v=-c.vy+Math.max(0,Math.abs(c.kipp)-.35)*14+Math.max(0,(h-h0)*4);if(v>6.5)wumm((v-5)*13,c.x,c.z);else if(!am){G.ton?.krach(c.x,c.z,.15);if(c==G.me?.car&&f>8)G.hud?.meldung('Gelandet',v<2.5?'Butterweich aufgesetzt':'',1.6)}}c.y=h;if(c.vy<0)c.vy=0;c.nei=Math.max(0,c.nei)}else if(am&&!c.vy)c.y=Math.max(h,c.y-dt*4);
  if(c.y<-.3&&!d.schwimmer){c.vf*=1-Math.min(1,dt*3);if(!c.versinkt){c.y=Math.min(c.y,-1.8)}G.nass(c,dt)}};
const glatt=c=>flugfeld(c.x,c.z)||c.x>-1730&&c.x<-1330&&c.z>352&&c.z<424||c.x>WPLATZ[0][0]&&c.x<WPLATZ[0][2]&&c.z>WPLATZ[0][1]&&c.z<WPLATZ[0][3];
const dieb0=G.diebstahl;G.diebstahl=k=>CARS[k].starr?G.verbrechen(50,'Flugzeug gestohlen',3,{funk:25}):dieb0(k);
// ---------- Schiffsverkehr und Wasserschutz ----------
// ai.kurs: fährt in ai.ab Metern Abstand an der Küste entlang; ai.jagd: Polizeiboot. ai.warte hält die Straßen-KI fern
export const aufWasser=()=>{const m=G.me;if(m.tot)return false;const k=m.car;return k?!!CARS[k.kind].boot&&!(k.strand>.3):!!m.schw};
const gef=(x,z)=>{const e=6,gx=aussen(x+e,z)-aussen(x-e,z),gz=aussen(x,z+e)-aussen(x,z-e),l=hyp(gx,gz)||1;return[gx/l,gz/l]};
function halte(c,a,v){const d=CARS[c.kind],f=vF(c),S=c.x,Z=c.z,w=8+Math.abs(f)*1.7,t=o=>Math.min(tiefe(S+Math.sin(c.h+o)*w,Z+Math.cos(c.h+o)*w),tiefe(S+Math.sin(c.h+o)*w*.5,Z+Math.cos(c.h+o)*w*.5));let q=wd(c.h,a);
  const brauch=d.tg+.25;if(t(cl(q,-.5,.5))<brauch){const L=t(.75),R=t(-.75);q=L>brauch||R>brauch?(L>R?1.2:-1.2):2.4;v=Math.min(v,7)}for(const p of G.cars.values())if(p!=c&&p!=G.me.car&&CARS[p.kind].boot){const x=p.x-S,z=p.z-Z,vor=x*Math.sin(c.h)+z*Math.cos(c.h),s=x*Math.cos(c.h)-z*Math.sin(c.h);if(vor>0&&vor<w+6&&Math.abs(s)<4.5)q+=s>0?-.7:.7}
  c.st=cl(q*1.8,-1,1);c.th=cl((v-f)*.5,-1,1);c.hb=v<.1?1:0}
let nT=0,pT=0,fern=0;
export function bootSchritt(dt){const m=G.me,meer=aussen(m.x,m.z),nass=aufWasser(),E=G.E;G.augeMin=m.car&&CARS[m.car.kind].boot?(m.car.ws??MEER)+.45:-9;anzeige();
  let zivil=0,pol=0;for(const c of[...G.cars.values()]){const ai=c.ai;if(!c.own||!ai||!(ai.kurs||ai.jagd))continue;if(ai.jagd){pol++;jagd(c,dt,nass);continue}zivil++;if(!c.drv||c.wreck)continue;const[gx,gz]=gef(c.x,c.z),o=aussen(c.x,c.z),k=cl((ai.ab-o)*.02,-1.2,1.2);halte(c,Math.atan2(-gz*ai.dir+gx*k,gx*ai.dir+gz*k),ai.panik>G.t?CARS[c.kind].v*.9:ai.v);c.lights=E.env.night>.3?1:0}
  if((nT-=dt)<0){nT=1.1;if(meer>-150&&zivil<3&&!m.tot)for(let v=0;v<10;v++){const w=rnd(6.28),r=rnd(105,172),x=m.x+Math.sin(w)*r,z=m.z+Math.cos(w)*r,o=aussen(x,z);if(o<100||o>420||wasserH(x,z)!=MEER||r<150&&E.vis(x,0,z,6)&&G.t>3)continue;let fr=true;for(const c of G.cars.values())if(hyp(c.x-x,c.z-z)<22)fr=false;if(!fr)continue;const kind=pick(['kutter','kutter','schnellboot','schnellboot','jetski']),dir=Math.random()<.5?1:-1,[gx,gz]=gef(x,z),h=Math.atan2(-gz*dir,gx*dir),V=kind=='kutter'?rnd(5,7):rnd(9,15),c=neuesAuto({kind,x,z,y:MEER,h,drv:{t:'npc',seed:Math.random()*9999|0},ai:{kurs:1,warte:1,dir,ab:cl(o,110,320),v:V,pfad:[]}});c.vx=Math.sin(h)*V;c.vz=Math.cos(h)*V;break}}
  const s=G.sterne,soll=nass&&meer>62?[0,0,1,2,2,3][s]:0;if(pol<soll&&(pT-=dt)<0){for(let v=0;v<26;v++){const w=rnd(6.28),r=rnd(110,190),x=m.x+Math.sin(w)*r,z=m.z+Math.cos(w)*r;if(tiefe(x,z)<1.2||wasserH(x,z)!=MEER||r<165&&E.vis(x,1,z,5))continue;let fr=true;for(const q of[.25,.5,.75])if(tiefe(m.x+(x-m.x)*q,m.z+(z-m.z)*q)<.6)fr=false;if(!fr)continue;const h=w+Math.PI,c=neuesAuto({kind:'polizeiboot',x,z,y:MEER,h,drv:{t:'cop',seed:Math.random()*99|0},ai:{jagd:1,warte:1,sT:2,pfad:[]}});c.siren=1;c.lights=1;c.vx=Math.sin(h)*14;c.vz=Math.cos(h)*14;pT=pol?7:4;if(G.t-fern>60){fern=G.t;G.hud?.meldung('Wasserschutzpolizei','Ein Polizeiboot nimmt die Verfolgung auf.',2.6)}break}if(pT<0)pT=1.2}else if(!soll)pT=rnd(3,6)}
function jagd(c,dt,nass){const m=G.me,ai=c.ai,s=G.sterne,d=dist(c,m),f=vF(c);if(!c.drv||c.wreck||c.hp<=0)return;
  if(!s||m.tot||!nass&&aussen(m.x,m.z)<40){c.siren=0;ai.ab=(ai.ab||0)+dt;const[gx,gz]=gef(c.x,c.z);halte(c,Math.atan2(gx-gz*.6,gz+gx*.6),12);if(ai.ab>9&&(d>90||!G.E.vis(c.x,1,c.z,5)))G.cars.delete(c.id);return}
  ai.ab=0;c.siren=1;if(d>260){G.cars.delete(c.id);return}const k=m.car,mv=k?hyp(k.vx,k.vz):m.v,sicht=d<130&&frei(c.x,c.y+2.2,c.z,m.x,m.y+1.3,m.z);
  if(sicht){G.gesehen=true;G.unge=0;G.abT=0;G.letzte={x:m.x,z:m.z}}const Z=sicht||G.unge<4?m:G.letzte||m,e=Math.min(1.4,d/26),zx=Z.x+(k&&Z==m?k.vx*e:0),zz=Z.z+(k&&Z==m?k.vz*e:0),a=Math.atan2(zx-c.x,zz-c.z);
  if(d<(k?k.L/2:0)+9&&mv<3)halte(c,Math.atan2(m.x-c.x,m.z-c.z),d>(k?k.W/2:0)+5.2?2.2:0);else halte(c,a,Math.min(CARS[c.kind].v,d>45?99:mv+4+d*.2));
  // Festnahme nur bis zwei Sterne und wenn das Boot steht
  if(s<=2&&!m.steigt&&d<(k?6.8:6.2)&&mv<(k?1.9:3.4)&&Math.abs(f)<5){G.fest=(G.fest||0)+dt;G.festT=G.t;if(G.fest>1.9)G.verhaftet();return}
  if((s>=3||G.t-(G.schussT||-99)<6)&&sicht&&d<52){ai.sT-=dt;if(ai.sT<0){ai.sal=s>=3?ai.sal>0?ai.sal-1:3:0;ai.sT=ai.sal?.13:rnd(1.1,1.9);copSchuss({x:c.x+Math.sin(c.h)*1.2,y:c.y+.55,z:c.z+Math.cos(c.h)*1.2,h:a,typ:'cop'},.36,s>=3?4:6,s>=3?'gewehr':'pistole')}}}
// Ausdauer-Balken unter der Gesundheit, nur sichtbar, wenn er gebraucht wird
let bar;function anzeige(){if(!bar){const w=document.getElementById('we');if(!w)return;bar=document.createElement('div');bar.className='bk';bar.id='pu';bar.style.transition='opacity .3s';bar.innerHTML='<i style="background:#ffd24a"></i>';w.after(bar)}bar.style.opacity=puste<99.5||G.me.schw?1:0;bar.firstChild.style.width=puste+'%'}
// ---------- Stege, Liegeplätze, Parkplätze ----------
EXTRA.push(E=>{const b=new MB(),HOLZ=['#8a6a48','#7d6040'];
  // Steg entlang einer Achse: beginnt am Ufer und endet, wo das Wasser tief genug ist
  const steg=(n,x,z,dx,dz,o={})=>{const w=o.w||3,y=.45,nass=(X,Z)=>o.see?seeTiefe(X,Z)>2:aussen(X,Z)>50,tf=(X,Z)=>o.see?seeTiefe(X,Z)>=(o.t||17):aussen(X,Z)>=(o.t||92);let v=0;while(!nass(x,z)&&v++<400){x+=dx;z+=dz}x-=dx*5;z-=dz*5;let l=0;while(!tf(x+dx*l,z+dz*l)&&l<90)l++;l=Math.max(l+4,14);const k=Math.round(l/2),ry=Math.atan2(dx,dz);
    for(let i=0;i<k;i++){const X=x+dx*(i+.5)*l/k,Z=z+dz*(i+.5)*l/k;b.box(X,y,Z,w,.2,l/k-.06,HOLZ[i&1],0,{ry});if(i%2==0)for(const s of[1,-1])b.cyl(X+dz*s*(w/2-.1),-.9,Z-dx*s*(w/2-.1),.16,.16,3.4,'#5a4632',0,7)}
    const ex=x+dx*l,ez=z+dz*l;kol(x-Math.abs(dz)*w/2,z-Math.abs(dx)*w/2,ex+Math.abs(dz)*w/2,ez+Math.abs(dx)*w/2,0,.55);for(const s of[1,-1]){b.cyl(ex-dx*.4+dz*s*(w/2-.15),1.0,ez-dz*.4-dx*s*(w/2-.15),.14,.14,1.2,'#5a4632',0,8);b.box(ex-dx*.4+dz*s*(w/2-.15),1.66,ez-dz*.4-dx*s*(w/2-.15),.22,.16,.22,s>0?'#ff5a3a':'#7affa0',M.LAMPE,{ch:.03})}
    const o2={n,x,z,ex,ez,dx,dz,l,w};W.liegen.push(o2);return o2};
  // Boot neben dem Steg: ab = Meter vor dem Stegende, s = Seite
  const an=(S,ab,s,fest)=>{const m={kutter:[4,12.5],schnellboot:[2.35,6.8],jetski:[1.15,3.1],polizeiboot:[2.9,8.8]}[fest],q=S.w/2+m[0]/2+.55,X=S.ex-S.dx*ab+S.dz*s*q,Z=S.ez-S.dz*ab-S.dx*s*q;ort(X,Z,Math.atan2(S.dx,S.dz),fest)};
  const ort=(x,z,h,fest)=>W.park.push({x,z,y:wasserH(x,z)??MEER,h,fest,zo:'boot'});
  // Fischbach: am Ende des vorhandenen Stegs
  {const o=W.orte.steg;ort(o.x-11,o.z,0,'kutter');ort(o.x+1,o.z+4.6,-Math.PI/2,'schnellboot');ort(o.x+21,o.z+3.9,-Math.PI/2,'jetski');W.liegen.push({n:'Fischbach',x:o.x+54,z:o.z,ex:o.x-8,ez:o.z,dx:-1,dz:0,l:62,w:5})}
  let S=steg('Nordholm',-1566,-2725,0,-1);an(S,6,1,'kutter');an(S,4,-1,'polizeiboot');an(S,15,-1,'schnellboot');
  S=steg('Sonnenstrand',-1668,1160,0,1);an(S,3,1,'schnellboot');an(S,1.5,-1,'jetski');an(S,6.5,-1,'jetski');
  S=steg('Möwenholm',INSEL.x+200,INSEL.z,1,0);an(S,6,1,'kutter');an(S,3,-1,'schnellboot');an(S,10,-1,'jetski');
  // Westland
  S=steg('Kronhafen',-4160,540,1,0);an(S,6,1,'kutter');an(S,3,-1,'schnellboot');an(S,11,-1,'jetski');
  S=steg('Sandbucht',-4560,1130,0,1);an(S,3,1,'schnellboot');an(S,1.5,-1,'jetski');an(S,6.5,-1,'jetski');
  // Stadtstrand (Steg steht schon) und Yachthafen im Süden
  W.liegen.push({n:'Stadtstrand',x:345,z:150,ex:385,ez:150,dx:1,dz:0,l:40,w:5});ort(379,154.4,Math.PI/2,'schnellboot');ort(376,146.3,Math.PI/2,'jetski');ort(388.5,150,0,'polizeiboot');
  ort(-150,RA+94,Math.PI/2,'schnellboot');ort(-82,RA+94.5,Math.PI/2,'schnellboot');ort(-48,RA+93.5,-Math.PI/2,'jetski');
  for(const[i,L]of[[0,['schnellboot','jetski']],[1,['jetski']],[3,['jetski','schnellboot']]]){const s=SEEN[i];S=steg(s.n,s.x,s.z+seeRand(s,0)+6,0,-1,{see:1,w:2.4});L.forEach((f,j)=>an(S,2.5,j?-1:1,f))}
  // Frachter und Leuchtturm vor der Stadt sind jetzt für Boote fest
  for(let i=-5;i<=5;i++){const x=RA+150+Math.sin(.2)*i*8,z=60+Math.cos(.2)*i*8;kol(x-7.4,z-5,x+7.4,z+5,-2,8.4)}kol(RA+61,-RA-55,RA+71,-RA-45,-2,24);
  // Wasserflugzeuge an zwei Stegen
  for(const i of[0,3]){const s=SEEN[i];W.park.push({x:s.x+10,z:s.z+seeRand(s,0)-24,y:SEE-.1,h:Math.PI,fest:'wasserflieger',zo:'boot'})}
  // Landfahrzeuge an passenden Orten
  const pk=(x,z,h,fest,y)=>{const q={x,z,h,fest,zo:'3'};if(y!=null)q.y=y;W.park.push(q)};pk(-1716,381,Math.PI/2,'flieger');pk(-1506,404,Math.PI,'flieger');pk(-205,-RA-154,Math.PI/2,'flieger');pk(WPLATZ[0][0]+24,(WPLATZ[0][1]+WPLATZ[0][3])/2,Math.PI/2,'flieger');
  {const q=W.orte.heide;if(q)pk(q.x+4,q.z+4,Math.PI/2,'quad')}for(const[x,z,f]of[[-2560,-2118,'buggy'],[-2570,-2126,'quad'],[-2536,-1918,'quad'],[-2530,-1878,'buggy'],[-2898,-1262,'buggy']])pk(x,z,1.2,f,boden(x,z,400));
  pk(-236,-RA-50,0,'sattelzug');pk(-1348,366,0,'sattelzug');{const q=W.park.find(q=>q.zo=='U'&&!q.fest);if(q)q.fest='leichenwagen'}
  E.mesh(b,{stat:1})});
