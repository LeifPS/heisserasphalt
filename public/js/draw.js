// Setzt Modelle aus Einzelteilen zusammen und zeichnet Autos und Figuren mit Animation.
import {MB,M4,rgb} from './engine.js';
import {KZL,decal,SPEC,CARS,WMODELL,LENKRAD,figuren,PROPS,BAEUME} from './models.js';
import {netzFuer} from './schaeden.js';
import {felge,tuneZeichne} from './tuning.js';
import {kopfZub,rumpfZub,armZub} from './zubehoer.js';
let KZ,E,F,WM={},PM={},LR,modelle={};const A=M4.id(),B=M4.id(),C=M4.id(),D=M4.id(),R=M4.id();
export const FARBE={};
const f3=c=>FARBE[c]||(FARBE[c]=rgb(c));
// Figurensatz wechseln (Entwürfe in menschen.js)
export function figurSatz(g){F={};for(const k in g)F[k]=k=='m'?g[k]:Array.isArray(g[k])?g[k].map(m=>E.mesh(m)):E.mesh(g[k])}
export function initDraw(engine){E=engine;const g=figuren();F={};for(const k in g)F[k]=Array.isArray(g[k])?g[k].map(m=>E.mesh(m)):E.mesh(g[k]);for(const k in WMODELL){const b=new MB();WMODELL[k](b);WM[k]=E.mesh(b)}for(const k in PROPS){const b=new MB();PROPS[k](b);PM[k]=E.mesh(b)}LR=E.mesh(LENKRAD());KZ=KZL.map((_,i)=>{const b=new MB();decal(b,'kz'+i,0,0,0,.46);return E.mesh(b,{noShadow:1})})}
// Modell bei Bedarf bauen
export function modell(k){let m=modelle[k];if(m)return m;const s=SPEC[k]();m=modelle[k]={...s,body:E.mesh(s.body),glass:s.glass&&E.mesh(s.glass,{glass:1}),inner:s.inner&&E.mesh(s.inner,{noShadow:1}),doors:s.doors.map(d=>({...d,m:E.mesh(d.m),g:E.mesh(d.g,{glass:1})})),wheel:s.wheel&&E.mesh(s.wheel),wheel4:s.wheel4&&s.wheel4.map(w=>E.mesh(w)),steerB:s.steerB&&{...s.steerB,m:E.mesh(s.steerB.m)},pop:s.pop&&s.pop.map(p=>({...p,m:E.mesh(p.m)})),wing:s.wing&&{...s.wing,m:E.mesh(s.wing.m)},turret:s.turret&&{...s.turret,m:E.mesh(s.turret.m)},prop:s.prop&&{...s.prop,m:E.mesh(s.prop.m)},rotor:s.rotor&&{...s.rotor,m:E.mesh(s.rotor.m)},heck:s.heck&&{...s.heck,m:E.mesh(s.heck.m)}};return m}
export const drawProp=(k,x,y,z,ry,rx=0,rz=0,s=1)=>E.add(PM[k],M4.trs(A,x,y,z,ry,rx,rz,s));
export const drawWaffe=(k,m)=>WM[k]&&E.add(WM[k],m);
export const waffeAt=(k,x,y,z,ry,s=1.6)=>E.add(WM[k],M4.trs(A,x,y,z,ry,0,0,s));
const X=M4.id();
// Kennzeichen-Stellen der drei Blender-Autos und des Transporters
const BLENDKZ={sport:[[0,.5,-2.244,Math.PI]],keil:[[0,.64,-2.219,Math.PI]],hyper:[[0,.47,-2.304,Math.PI]],obsidian:[[0,.60,-2.30,Math.PI]],transporter:[[0,.62,-2.615,Math.PI]],paket:[[0,.62,-2.615,Math.PI]]};
// c: {kind,x,y,z,h,pitch,roll,steer,rot,doorL,doorR,color,flags,aim,pop,wing}
export function drawCar(c,dist=0){const m=modell(c.kind),t=c.color?f3(c.color):[1,1,1],f=(c.lights?1:0)|(c.brake?2:0)|(c.siren?4:0)|(c.wreck?8:0);
  M4.trs(X,c.x,c.y||0,c.z,c.h,c.pitch||0,c.roll||0);const dn=c.dm?netzFuer(E,c,dist):null;E.add(dn?dn.body:m.body,X,...t,f);const gm=dn?dn.glass:m.glass;if(gm&&!c.wreck)E.add(gm,X,1,1,1,0);if(dn?.extra)E.add(dn.extra,X,1,1,1,f&8);if(m.inner&&dist<55)E.add(m.inner,X,1,1,1,c.wreck?8:0);
  for(let di=0;di<m.doors.length;di++){const d=m.doors[di],dt=dn?.tuer[di],a=d.s>0?c.doorL||0:c.doorR||0;M4.trs(B,d.p[0],d.p[1],d.p[2],-d.s*a);M4.mul(C,X,B);E.add(dt?dt.m:d.m,C,...t,f&8);if(!c.wreck){const g=dt?dt.g:d.g;if(g)E.add(g,C,1,1,1,0);if(dt?.ri)E.add(dt.ri,C)}}
  if(!c.wreck||c.kind!='x')m.wheels.forEach((w,i)=>{let me=m.wheel4?m.wheel4[i]:m.wheel;if(!me)return;if(c.tu?.fe)me=felge(m.R,c.tu.fe)||me;M4.trs(B,w[0],w[1]-(c.pitch||0)*0,w[2],w[3]?c.steer||0:0,c.rot||0);M4.trs(D,c.x,c.y||0,c.z,c.h);M4.mul(C,D,B);E.add(me,C,1,1,1,f&8)});
  if(dist<30&&m.steer){M4.trs(B,m.steer[0],m.steer[1],m.steer[2],Math.PI,m.steer[3]*-1);M4.mul(C,X,B);M4.trs(B,0,0,0,0,0,(c.steer||0)*3);M4.mul(D,C,B);E.add(LR,D)}
  if(dist<45&&!c.wreck&&c.kzI!=null){const q=m.kzP||(m.kzP=BLENDKZ[c.kind]||[]);for(const p of q){M4.trs(B,p[0],p[1],p[2],p[3]);M4.mul(C,X,B);E.add(KZ[c.kzI],C)}}
  if(m.steerB&&dist<30){const r=m.steerB.r,p=m.steerB.p;R.set([r[0],r[1],r[2],0,r[3],r[4],r[5],0,r[6],r[7],r[8],0,p[0],p[1],p[2],1]);M4.trs(B,0,0,0,(c.steer||0)*3);M4.mul(C,R,B);M4.mul(D,X,C);E.add(m.steerB.m,D)}
  if(m.pop)for(const p of m.pop){M4.trs(B,...p.p,0,-.56*(c.lights?1:0));M4.mul(C,X,B);E.add(p.m,C,...t,f)}
  if(m.wing){const w=c.wing||0;M4.trs(B,m.wing.p[0],m.wing.p[1]+w*.16,m.wing.p[2],0,.24*w);M4.mul(C,X,B);E.add(m.wing.m,C,...t,f)}
  if(m.turret){M4.trs(B,...m.turret.p,(c.aim??c.h)-c.h);M4.mul(C,X,B);E.add(m.turret.m,C,...t,f)}
  if(m.prop){M4.trs(B,...m.prop.p,0,0,c.spin||0);M4.mul(C,X,B);E.add(m.prop.m,C,...t)}
  if(m.rotor){M4.trs(B,...m.rotor.p,c.spin||0);M4.mul(C,X,B);E.add(m.rotor.m,C);M4.trs(B,...m.heck.p,0,(c.spin||0)*1.7);M4.mul(C,X,B);E.add(m.heck.m,C)}
  if(c.tu)tuneZeichne(E,c,X,t,f,dist);
  return X}
// Stoffliste je Figur: {kopf,rumpf,haut,oben,unten}
export const HAUT=['#f0c8a4','#e0ac82','#c68a5c','#8f5a38','#5f3a26'];
const P=M4.id(),Q=M4.id(),S=M4.id(),H=M4.id(),J=M4.id();
const add=(me,par,x,y,z,rx,rz,col,out)=>{M4.trs(B,x,y,z,0,rx,rz);M4.mul(out,par,B);E.add(me,out,...col,0)};
// p: {x,y,z,h,look,gang (Phase),v,pose:'steh'|'ziel'|'sitz'|'lieg'|'hand'|'schlag',fall 0..1,waffe,k:{...},rx}
const MASS={sx:.255,sy:.52,ky:.56,z:.09},FRAU={2:1,3:1,8:1,11:1};
export function drawPed(p,par){const k=p.k,h=f3(k.haut),o=f3(k.oben),u=f3(k.unten),g=p.gang||0,v=Math.min(1,(p.v||0)/2.2),run=Math.min(1,Math.max(0,((p.v||0)-2.4)/3)),sw=Math.sin(g)*(.55+run*.45)*v;
  const FR=F.rumpfW&&FRAU[k.kopf],m=F.m||MASS,mw=FR&&m.W||m,sit=p.pose=='sitz',hk=p.pose=='hock',fall=p.fall||0,bob=Math.abs(Math.cos(g))*.045*v;
  if(par){M4.trs(B,p.x,p.y,p.z,p.h||0);M4.mul(P,par,B)}else M4.trs(P,p.x,(p.y||0)+(fall?.13*fall:0),p.z,p.h,fall?-1.5*fall*(p.fd||1):0);
  const schw=p.pose=='schwimm';if(schw){const l=.35+.95*v;M4.trs(P,p.x-Math.sin(p.h)*l*.8,p.y+1.2-1.6*Math.cos(l),p.z-Math.cos(p.h)*l*.8,p.h,l)}
  const hip=sit?.12:hk?.5-bob*.5:.842-bob;M4.trs(B,0,hip,0,0,(sit?-.12:hk?.2:run*.18*v)+(p.pose=='hand'?.12:0));M4.mul(Q,P,B);
  E.add((FR?F.rumpfW:F.rumpf)[k.rumpf],Q,...o);if(F.becken)E.add(F.becken,Q,...(k.rumpf==6?o:u));M4.trs(B,0,m.ky,0,(p.look||0),(p.nick||0)*.6-(run*.12*v));M4.mul(H,Q,B);if(!p.keinKopf)E.add(F.kopf[k.kopf]||F.kopf[0],H,...h);if(k.zub){if(!p.keinKopf)kopfZub(E,H,k.zub);rumpfZub(E,Q,k.zub)}
  const ar=k.rumpf==0||k.rumpf==6?h:o,aim=p.pose=='ziel',up=p.pose=='hand',n=-(p.nick||0);
  // Arme: s=+1 links (+X), -1 rechts
  for(const s of[1,-1]){let a=-sw*s*.9,z=s*(mw.z||m.z),e=-.25-run*.9*v,yz=0;
    if(sit){a=-1.05;e=-.45;z=-s*.1}if(hk){a=-.5;e=-1.1;z=s*.05}if(aim){if(s<0){a=-1.5-n;e=-.05;z=s*-.12}else{a=-1.42-n;e=-.25;z=s*-.52}if(p.kurz&&s>0){a=-.2;z=.09}}if(p.pose=='telefon'&&s<0){a=-.75;e=-2.25;z=.12}if(up){a=-2.7;e=-.5;z=s*.3}if(p.pose=='schlag'&&s<0){const q=p.schlag||0;a=-2.5+q*2.2;e=-.2;z=0}if(p.pose=='kampf'){a=-1.0;e=-1.5;z=0;if(p.schlag!=null&&(s<0)==!p.links){const q=Math.sin(Math.min(1,p.schlag)*Math.PI);a-=.55*q;e+=1.4*q}}if(fall>.5){a=-2.4*s*.4-.6;z=s*1.1;e=-.4}if(schw){a=v>.25?-(g*.9+(s>0?0:Math.PI)):-1.1-Math.sin(g+s)*.35;z=v>.25?s*.12:s*(.7+Math.sin(g)*.3);e=-.3}
    M4.trs(B,s*mw.sx,mw.sy,0,0,a,z,mw.s||1);M4.mul(S,Q,B);E.add(F.oarm,S,...o,0);add(F.uarm,S,0,-.27,0,e,0,ar,J);if(k.zub?.ta&&ar==h)armZub(E,J,k.zub);E.add(F.hand,J,...h);
    if(s<0&&p.waffe&&p.waffe!='faust'){M4.trs(B,0,-.31,.02,0,Math.PI/2+(aim?.05:.0),0,1.12);M4.mul(D,J,B);if(p.mf){p.mf[0]=D[12]+D[8]*.45;p.mf[1]=D[13]+D[9]*.45;p.mf[2]=D[14]+D[10]*.45}E.add(WM[p.waffe],D)}}
  for(const s of[1,-1]){let a=sw*s,e=Math.max(0,-Math.sin(g+(s>0?-.9:2.24)))*(.7+run*.9)*v,z=0;if(sit){a=-1.45;e=1.15;z=s*.12}if(hk){a=-1.1+sw*s*.45;e=1.7;z=s*.06}if(p.luft){a=s>0?-.7:.2;e=.8}if(fall>.5){a=s*.25;e=.35;z=s*.12}if(schw){a=Math.sin(g*2+(s>0?0:Math.PI))*.35;e=.25;z=s*.06}
    M4.trs(B,s*.09,hip+.02,0,0,a,z);M4.mul(S,P,B);E.add(F.obein,S,...(F.becken&&k.rumpf==6?h:u));add(F.ubein,S,0,-.41,0,e,0,k.rumpf==6||k.kurz?h:u,J)}
}
export const drawPropM=(k,m)=>E.add(PM[k],m);
