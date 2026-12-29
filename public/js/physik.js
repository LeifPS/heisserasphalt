// Fahrphysik, Kollisionen, Explosionen, Schaden
import {G,cl,lerp,wd,rnd,hyp,pick,neueId,dist,look} from './state.js';
import {CARS} from './models.js';import './fahrzeuge.js'; // vor KIND, sonst fehlen die Zusatzfahrzeuge im Netz
import {modell} from './draw.js';
import {beule,zerfetzt,heil,kraft,zug,delle,ZN,halt,bremse,stottert,defektMelden} from './schaeden.js';
import {stoss,hoehe,boden,strahl,W,wiese,grenze} from './world.js';
import {werte} from './tuning.js';import {gefuehl} from './kampf.js';
export const KIND=Object.keys(CARS);
export function neuesAuto(o){const d=CARS[o.kind],c={id:o.id||neueId('c'),kind:o.kind,color:o.color||pick(d.f),x:o.x,y:o.y??boden(o.x,o.z),z:o.z,h:o.h||0,vx:0,vz:0,w:0,steer:0,rot:0,hp:o.hp??d.hp,max:d.hp,pitch:0,roll:0,doorL:0,doorR:0,lights:0,brake:0,siren:0,own:o.own??true,owner:o.owner??G.pid,drv:o.drv||null,ai:o.ai||null,th:0,st:0,hb:0,spot:o.spot,t0:G.t,slip:0,aim:o.h||0,spin:0,...o.extra};
  const m=modell(c.kind);c.L=m.L;c.W=m.W;c.r=Math.min(m.W*.52,1.25);const n=Math.max(2,Math.round((m.L-2*c.r)/(c.r*1.5))+1);c.off=[];for(let i=0;i<n;i++)c.off.push(-m.L/2+c.r+(m.L-2*c.r)*i/(n-1));G.cars.set(c.id,c);return c}
export const vF=c=>c.vx*Math.sin(c.h)+c.vz*Math.cos(c.h);
// Ein Zeitschritt für ein eigenes Auto; c.th -1..1, c.st -1..1 (links +), c.hb Handbremse
export function fahre(c,dt){const d=c.tu?werte(c):CARS[c.kind],s=Math.sin(c.h),k=Math.cos(c.h);let f=c.vx*s+c.vz*k,l=c.vx*k-c.vz*s;const kaputt=c.hp<=0||c.emp>G.t||c.tank<=0;if(c.drv?.t=='me')defektMelden(c);const th=kaputt||c.th>0&&stottert(c,dt)?0:c.th,gras=(wiese(c.x,c.z)?(d.zwei?.7:d.gel||.8):1)*(c.platt?.46:1);if(c.platt&&Math.abs(f)>7&&Math.random()<dt*22)funken(c.x+rnd(-.8,.8),(c.y||0)+.08,c.z+rnd(-.8,.8),1);
  const ich=c.drv?.t=='me'&&c.kind!='panzer'&&gefuehl(CARS[c.kind]),lr=ich?ich.lenk:1;const af=Math.abs(f),mx=lerp(c.L>7&&c.kind!='panzer'?.92:.62,.13,cl(af/(c.L>7?26:42),0,1));c.steer+=cl(c.st*mx+((c.dm||c.hp<c.max*.7)&&af>4?zug(c):0)-c.steer,-dt*(3.4-af*.03)*lr,dt*(3.4-af*.03)*lr);
  let a=0;c.brake=0;if(th>0){if(f<-.5){a=16;c.brake=1}else{const kr=c.hp<c.max?kraft(c):1;a=d.a*kr*th*Math.max(0,1-(f/(d.v*(c.boost>1?1.16:1)*gras*(.45+.55*kr)))**2)*(c.boost||1)}}else if(th<0){if(f>.6){a=-17*-th*bremse(c);c.brake=1}else a=-d.a*.6*-th*Math.max(0,1-(f/12)**2)}
  f+=a*dt;f-=f*(.035+(1-gras)*.4)*dt;if(!th)f-=Math.sign(f)*Math.min(Math.abs(f),(kaputt?5:1.6)*dt);if(c.hb){f-=Math.sign(f)*Math.min(Math.abs(f),9*dt);c.brake=1}
  const wb=c.L*.58,gr=d.g*11*gras*halt(c);let w=f*Math.tan(c.steer)/wb;const lim=gr/Math.max(3,Math.abs(f));let wt=cl(w,-lim*1.25,lim*1.25);if(c.hb&&af>5)wt=cl(w*1.7,-2.3,2.3);
  c.w+=(wt-c.w)*Math.min(1,dt*(c.kind=='panzer'?4:ich?ich.traeg:7));if(c.kind=='panzer'&&!kaputt)c.w=c.st*.9;
  const gl=c.hb?1.5:Math.max(2.4,8.5*d.g*halt(c)*(1-cl((Math.abs(l)-2)/16,0,.65))*(ich&&!G.kind&&th>0&&af>6?1-ich.heck*cl(Math.abs(c.steer)*5,0,1):1));const l0=l;l*=Math.exp(-gl*dt);f+=Math.sign(f)*Math.abs(l0-l)*.12*(af>2?1:0);c.slip=Math.abs(l0)+(c.hb&&af>4?3:0)+(th>0&&f<d.v*.12&&d.a>11?1.5:0);
  c.h+=c.w*dt;const S=Math.sin(c.h),K=Math.cos(c.h);/* Spieler: die Masse will geradeaus weiter, die Reifen ziehen sie in die Kurve */if(ich){c.vx=s*f+k*l;c.vz=k*f-s*l}else{c.vx=S*f+K*l;c.vz=K*f-S*l}c.x+=c.vx*dt;c.z+=c.vz*dt;
  c.rot+=f/(modell(c.kind).R)*dt;const y=Math.max(boden(c.x,c.z,c.y),(boden(c.x+S*c.L*.3,c.z+K*c.L*.3,c.y)+boden(c.x-S*c.L*.3,c.z-K*c.L*.3,c.y))/2);if(c.y-y>1.2){c.fallV=(c.fallV||0)+16*dt;c.y=Math.max(y,c.y-c.fallV*dt);if(c.y<=y+.01){schaden(c,Math.max(0,c.fallV-5)*5);G.ton?.krach(c.x,c.z,.7);c.fallV=0}}else{c.fallV=0;c.y=lerp(c.y,y,Math.min(1,dt*13))}
  const p0=(boden(c.x-S*c.L*.3,c.z-K*c.L*.3,c.y)-boden(c.x+S*c.L*.3,c.z+K*c.L*.3,c.y))/(c.L*.6),wei=c.kind=='panzer'?.2:1;if(ich&&!d.zwei&&!c.sprung){const w=ich.weich,zp=p0-a*.0052*w,zr=cl(c.w*f*.0078*w,-.13,.13),D=d.feder?17:9.5-2.2*w,h2=Math.min(dt,.033);c.pv=(c.pv||0)+((zp-c.pitch)*85-(c.pv||0)*D)*h2;c.rv=(c.rv||0)+((zr-c.roll)*70-(c.rv||0)*D)*h2;c.pitch+=c.pv*h2;c.roll+=c.rv*h2}else c.pitch=lerp(c.pitch,p0-a*.0042*wei,Math.min(1,dt*7)),c.roll=lerp(c.roll,d.zwei?cl(-c.w*f*.05,-.7,.7):cl(c.w*f*.006*wei,-.09,.09),Math.min(1,dt*6));
  // Wände
  for(const o of c.off)stoss(c.x+S*o,c.z+K*o,c.r,c.y,(nx,nz,t)=>{c.x+=nx*t;c.z+=nz*t;const rx=S*o,rz=K*o,vx=c.vx+c.w*rz,vz=c.vz-c.w*rx,v=vx*nx+vz*nz;if(v<0){c.vx-=nx*v*1.15;c.vz-=nz*v*1.15;c.w+=(rz*nx-rx*nz)*-v*.16;c.w=cl(c.w,-4,4);if(v<-4)aufprall(c,-v,c.x+rx-nx*c.r,c.z+rz-nz*c.r)}});
  const gz=grenze(c,c.drv?.t=='me'||c.versinkt?900:62);if(gz&1)c.vx*=-.3;if(gz&2)c.vz*=-.3;
  // Laternen, Hydranten usw. umfahren
  if(af>2)for(const p of W.props){if(p.um||Math.abs(p.x-c.x)>6||Math.abs(p.z-c.z)>6)continue;const dx=p.x-c.x,dz=p.z-c.z,q=dx*S+dz*K,r=dx*K-dz*S;if(Math.abs(q)<c.L/2+.2&&Math.abs(r)<c.W/2+.15){if(af<4.5&&!['huetchen','sperre','tonne','muell','kiste'].includes(p.k)){c.vx*=.2;c.vz*=.2;c.x-=Math.sign(q)*S*.1;c.z-=Math.sign(q)*K*.1;continue}p.um=G.t;p.rv=Math.atan2(c.vx,c.vz);p.vx=c.vx*.8;p.vz=c.vz*.8;p.fall=0;c.vx*=.93;c.vz*=.93;if(p.k=='laterne'||p.k=='ampel')schaden(c,3,null);G.ton?.krach(p.x,p.z,.5);funken(p.x,1,p.z,8);if(p.k=='hydrant')p.wasser=G.t}}
}
export function aufprall(c,v,x,z){if(G.t-(c.lt||0)<.12)return;c.lt=G.t;const d=Math.min(42,(v-3.5)**1.4*.27)/(c.kind=='panzer'?20:c.ai?.pol?2.5:1);schaden(c,d*.8,c.stossVon,1);beule(c,v,x,z);G.ton?.krach(x,z,cl(v/22,.15,1));funken(x,c.y+.5,z,Math.min(20,v|0));if(c==G.me?.car){G.wackel=Math.max(G.wackel||0,cl(v/30,.05,.6));if(CARS[c.kind].zwei&&v>8.5)G.sturz=1;else if(v>15)G.ichSchaden?.((v-15)*.8,'Unfall')}}
export function autoGegenAuto(a,b){const R=(a.L+b.L)/2+.5;if(Math.abs(a.x-b.x)>R||Math.abs(a.z-b.z)>R||Math.abs((a.y||0)-(b.y||0))>2.5)return;const ma=CARS[a.kind].m,mb=CARS[b.kind].m,sa=Math.sin(a.h),ka=Math.cos(a.h),sb=Math.sin(b.h),kb=Math.cos(b.h);
  for(const o of a.off)for(const q of b.off){const ax=sa*o,az=ka*o,bx=sb*q,bz=kb*q;let dx=a.x+ax-b.x-bx,dz=a.z+az-b.z-bz;const r=a.r+b.r,d2=dx*dx+dz*dz;if(d2>=r*r||d2<1e-6)continue;const d=Math.sqrt(d2);dx/=d;dz/=d;const t=r-d,wa=mb/(ma+mb),wb=1-wa;
    beruehrt(a,b);if(a.own){a.x+=dx*t*wa;a.z+=dz*t*wa}if(b.own){b.x-=dx*t*wb;b.z-=dz*t*wb}
    const rx=a.vx+a.w*az-b.vx-b.w*bz,rz=a.vz-a.w*ax-b.vz+b.w*bx,v=rx*dx+rz*dz;const na=-(a.vx*dx+a.vz*dz),nb=b.vx*dx+b.vz*dz;if(v<0){const j=-v*1.18/(1/ma+1/mb);if(a.own){a.vx+=dx*j/ma;a.vz+=dz*j/ma;a.w=cl(a.w+(az*dx-ax*dz)*j/ma*.17,-4,4)}if(b.own){b.vx-=dx*j/mb;b.vz-=dz*j/mb;b.w=cl(b.w-(bz*dx-bx*dz)*j/mb*.17,-4,4)}
      if(v<-3){const x=a.x+ax-dx*a.r,z=a.z+az-dz*a.r;a.stossVon=b.drv;b.stossVon=a.drv;if(a.own)aufprall(a,-v*1.6*wa,x,z);if(b.own)aufprall(b,-v*1.6*wb,x,z);if((a==G.me?.car||b==G.me?.car))G.rempler?.(a==G.me.car?b:a,-v,a==G.me.car?na:nb)}}}}
// Geparkte Autos gehören niemandem, bis sie jemand berührt
function beruehrt(a,b){for(const[c,o]of[[a,b],[b,a]])if(c.frei&&o.own&&!o.frei)uebernimm(c)}
export function uebernimm(c){if(c.frei){c.frei=false;c.own=true;c.owner=G.pid;if(c.spot!=null){G.taken.set(c.spot,G.t);G.netz?.ev({k:'spot',s:c.spot})}}}
// art 1 = Zusammenstoß: davon fliegt kein Auto in die Luft. Erst läuft es nur noch schlecht, nach weiteren schweren Treffern ist der Motor hin
export function schaden(c,d,von,art){if(!(d>0))return;if(G.kind){art=1;if(c.hp<=c.max*.071)return}if(c.frei)uebernimm(c);if(art&&c.own&&c.hp>0){const min=c.max*.07;if(c.hp>min+.01)d=Math.min(d,c.hp-min);else if(d<(c.drv?.t=='me'?9:4)||G.t-(c.minT||0)<1)return;if(c.hp-d<=min+.01)c.minT??=G.t}
  const ich=von=='ich'||von?.t=='me';if(ich&&!c.wreck&&c.hp>0&&c.hp-d<=0)G.autoZerstoert?.(c,von);if(!c.own){G.netz?.ev({k:'vhit',to:c.owner,id:c.id,d:Math.round(d*10)/10});return}if(c.hp<=0){if(!art&&!c.boomT&&!c.wreck&&(c.glut=(c.glut||0)+d)>25){c.boomT=G.t+rnd(1.2,2.2);c.boomVon=von}return}c.hp-=d;if(c.hp<=0){c.hp=0;if(art){motorTot(c);return}c.boomT=G.t+(d>150?.05:rnd(1.6,2.6));c.boomVon=von}}
// Motor hin: das Auto rollt aus, qualmt und blinkt, die Insassen geben auf
function motorTot(c){c.glut=0;c.blink=2;c.th=c.st=0;if(c.drv?.t=='me'){G.hud?.meldung('Motor hin','Mit dem Auto kommst du nicht mehr weit. Such dir ein anderes.',4);return}if(c.ai?.pol&&c.ai.crew&&!c.ai.halt)G.polRaus?.(c);c.drv=null;c.ai=null;c.siren=0;c.hb=1}
export function funken(x,y,z,n,c=[1,.75,.3]){for(let i=0;i<n;i++)G.fx.push({x,y,z,vx:rnd(-4,4),vy:rnd(1,5),vz:rnd(-4,4),g:12,l:rnd(.2,.55),s:.05,c,a:1,k:1})}
export function rauch(x,y,z,s=.6,c=.3,l=1.6,a=.45){G.fx.push({x:x+rnd(-.2,.2),y,z:z+rnd(-.2,.2),vx:rnd(-.4,.4),vy:rnd(1,2),vz:rnd(-.4,.4),g:-.2,l,s,gr:s*1.6,c:[c,c,c],a,k:0,r:rnd(6)})}
// Explosion: von = 'ich' wenn der eigene Spieler schuld ist. Nur der Auslöser verteilt Schaden, die anderen sehen nur den Effekt.
export function boomFX(x,y,z,r=7){G.ton?.boom(x,z);for(let i=0;i<26;i++){const a=rnd(6.28),q=rnd(.3,1);G.fx.push({x,y:y+.5,z,vx:Math.cos(a)*q*r*1.1,vy:rnd(1,r*1.1),vz:Math.sin(a)*q*r*1.1,g:3,l:rnd(.35,.8),s:rnd(.6,1.5),gr:2.4,c:[3.2,rnd(.8,1.7),.25],a:.9,k:0,r:rnd(6),dr:3.5})}for(let i=0;i<14;i++)G.fx.push({x:x+rnd(-1.5,1.5),y:y+rnd(.5,2),z:z+rnd(-1.5,1.5),vx:rnd(-2,2),vy:rnd(2,5),vz:rnd(-2,2),g:-.3,l:rnd(1.6,3.2),s:1.2,gr:1.8,c:[.09,.085,.08],a:.7,k:0,r:rnd(6),dr:1});funken(x,y+.5,z,24);G.blitz={x,y:y+2,z,t:G.t};const m=G.me;if(m){const d=hyp(m.x-x,m.z-z);G.wackel=Math.max(G.wackel||0,cl(1.3-d/45,0,1))}}
export function boom(x,y,z,r,dmg,von){if(G.kind)return;boomFX(x,y,z,r);G.netz?.ev({k:'boom',x:+x.toFixed(1),y:+y.toFixed(1),z:+z.toFixed(1),r});
  for(const c of G.cars.values()){const d=hyp(c.x-x,c.z-z,(c.y||0)-y)-c.L*.3;if(d<r&&c.hp>0){const f=1-Math.max(0,d)/r;if(!c.frei||f>.2){const q=hyp(x-c.x,z-c.z)||1;beule(c,26*f,c.x+(x-c.x)/q*c.L*.5,c.z+(z-c.z)/q*c.L*.5,.8)}schaden(c,dmg*f*1.15*(c.kind=='panzer'?1.6:1),von);if(c.own&&!CARS[c.kind].flug){const m=CARS[c.kind].m,q=hyp(c.x-x,c.z-z)||1;c.vx+=(c.x-x)/q*9*f/m;c.vz+=(c.z-z)/q*9*f/m;c.w+=rnd(-2,2)*f/m}}}
  for(const p of G.peds.values()){const d=hyp(p.x-x,p.z-z,(p.y||0)-y);if(d<r&&!p.tot)G.pedSchaden(p,dmg*(1-d/r)*1.3,von,(p.x-x)/(d||1)*9,(p.z-z)/(d||1)*9)}
  for(const s of G.spieler.values()){const d=hyp(s.x-x,s.z-z,(s.y||0)-y);if(d<r&&!s.tot)G.netz?.ev({k:'hit',to:s.id,d:Math.round(dmg*(1-d/r)*(s.car?.4:.8)),w:'boom'})}
  const m=G.me;if(m&&!m.tot){const d=hyp(m.x-x,m.z-z,(m.y||0)-y);if(d<r)G.ichSchaden(dmg*(1-d/r)*(m.car?.35:.8),'Explosion')}
  for(const p of W.props)if(!p.um&&hyp(p.x-x,p.z-z)<r*.8){p.um=G.t;p.rv=Math.atan2(p.x-x,p.z-z);p.vx=(p.x-x);p.vz=(p.z-z);p.fall=0;if(p.k=='hydrant')p.wasser=G.t}
  if(von=='ich')G.verbrechen?.(30,'Explosion')}
// Alle Autos bewegen
export function autosSchritt(dt){const L=[...G.cars.values()];
  for(const c of L){
    if(c.own&&!c.frei){if(CARS[c.kind].flug){if(!c.ai?.pol)G.fliege(c,dt)}else if(!CARS[c.kind].boot){fahre(c,dt);if(c==G.me?.car)G.schanze?.(c,dt);if(c.y<-.3)G.nass(c,dt)}}
    else if(!c.frei&&c.n){const f=CARS[c.kind].flug;c.y=f?lerp(c.y,c.ny||0,Math.min(1,dt*9)):lerp(c.y,boden(c.x,c.z,Math.max(c.y,c.ny||0)),Math.min(1,dt*9));c.rot+=vF(c)/modell(c.kind).R*dt;if(f)c.spin+=dt*(c.drv?26:0)}
    if(CARS[c.kind].boot)G.boot(c,dt);else if(c.kind=='sattelzug')G.nachlauf(c,dt);
    if(c.boomT&&G.t>c.boomT&&!c.wreck&&c.own){c.wreck=1;c.boomT=0;c.wT=G.t;zerfetzt(c);const d=c.drv;c.ai=null;c.siren=0;boom(c.x,c.y+.4,c.z,c.kind=='panzer'?9:6.5,62,c.boomVon);if(d&&d.t=='me')G.ichSchaden(400,'Autoexplosion');c.drv=null;c.vx+=rnd(-2,2);c.w+=rnd(-1.5,1.5)}
    if(c.hp<c.max*.4&&!c.wreck||c.wreck&&G.t-c.wT<14){c.rt=(c.rt||0)-dt;if(c.rt<0){c.rt=c.boomT||c.wreck?.05:c.hp<=0?.11:.14+.3*(c.hp/c.max);const o=c.L*.36,x=c.x+Math.sin(c.h)*o,z=c.z+Math.cos(c.h)*o;rauch(x,c.y+.9,z,.5,c.hp<c.max*.2?.07:.3);if(c.boomT||c.wreck)G.fx.push({x:x+rnd(-.4,.4),y:c.y+.8,z:z+rnd(-.4,.4),vx:0,vy:rnd(1.5,3),vz:0,g:-1,l:.5,s:.55,gr:-.4,c:[3,1.1,.2],a:.8,k:0,r:rnd(6)})}}
    if(c.slip>3.2&&c.own&&!CARS[c.kind].flug&&!CARS[c.kind].boot&&!c.wreck){const S=Math.sin(c.h),K=Math.cos(c.h),b=-c.L*.3;for(const s of[1,-1]){const x=c.x+S*b+K*s*c.W*.4,z=c.z+K*b-S*s*c.W*.4,q=s>0?'sL':'sR',o=c[q];if(o&&hyp(o[0]-x,o[1]-z)<2.5){if(hyp(o[0]-x,o[1]-z)>.25){G.E.skid(o[0],o[1],x,z,.12,cl(c.slip*.07,.15,.55),boden(x,z,c.y)+.035);c[q]=[x,z]}}else c[q]=[x,z];if(Math.random()<dt*14)rauch(x,c.y+.15,z,.35,.75,.8,.22)}}else{c.sL=c.sR=null}
    for(const s of['doorL','doorR'])if(c[s]>0&&!c[s+'T'])c[s]=Math.max(0,c[s]-dt*3.2)}
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(CARS[a.kind].flug||CARS[b.kind].flug||a.an==b.id||b.an==a.id||(!a.own&&!b.own)||(a.frei&&b.frei))continue;autoGegenAuto(a,b)}
  for(const p of W.props)if(p.um){if(p.fall<1.5){p.fall=Math.min(1.5,p.fall+dt*4);p.x+=p.vx*dt*.35;p.z+=p.vz*dt*.35;p.vx*=.94;p.vz*=.94}if(p.wasser&&G.t-p.wasser<25){for(let i=0;i<2;i++)G.fx.push({x:p.x,y:.4,z:p.z,vx:rnd(-.8,.8),vy:rnd(6,9),vz:rnd(-.8,.8),g:9,l:1.2,s:.16,gr:.3,c:[.7,.85,.95],a:.45,k:0,r:0})}if(G.t-p.um>70&&hyp(p.x-G.cam.x,p.z-G.cam.z)>120){Object.assign(p,p.o0);p.um=0;p.wasser=0;p.fall=0}}else if(!p.o0)p.o0={x:p.x,z:p.z}}
// Trifft ein Strahl etwas Bewegliches? -> {t, car|ped|sp}
export function treffer(ox,oy,oz,dx,dy,dz,max,ohne){let best={t:strahl(ox,oy,oz,dx,dy,dz,max)};best.wand=best.t<max;
  const kapsel=(x,y,z,r,h,o)=>{const ax=x-ox,az=z-oz,q=dx*dx+dz*dz;if(q<1e-6)return;const t=(ax*dx+az*dz)/q;if(t<0||t>best.t)return;const d=hyp(ox+dx*t-x,oz+dz*t-z),yy=oy+dy*t;if(d<r&&yy>y-.05&&yy<y+h)best={t:Math.max(0,t-r*.6),...o,kopf:yy>y+h-.34}};
  for(const p of G.peds.values())if(!p.tot&&p!=ohne)kapsel(p.x,p.y||0,p.z,.34,1.8,{ped:p});for(const s of G.spieler.values())if(!s.tot&&!s.car)kapsel(s.x,s.y,s.z,.34,1.8,{sp:s});
  for(const c of G.cars.values()){if(c==ohne)continue;const ax=c.x-ox,az=c.z-oz;if(ax*dx+az*dz<-c.L||hyp(ax,az)>best.t+c.L)continue;const S=Math.sin(c.h),K=Math.cos(c.h),lx=-(ax*K-az*S),lz=-(ax*S+az*K),ly=oy-c.y,ex=dx*K-dz*S,ez=dx*S+dz*K,H=modell(c.kind).H;let n=-1e9,f=1e9;for(const[o,e,a,b]of[[lx,ex,-c.W/2,c.W/2],[ly,dy,.15,H],[lz,ez,-c.L/2,c.L/2]]){const i=1/(e||1e-9),u=(a-o)*i,v=(b-o)*i;n=Math.max(n,Math.min(u,v));f=Math.min(f,Math.max(u,v))}if(n<=f&&f>0&&n<best.t&&n>-.5)best={t:Math.max(0,n),car:c}}
  return best}
