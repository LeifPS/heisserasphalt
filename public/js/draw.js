// Setzt Modelle aus Einzelteilen zusammen und zeichnet Autos und Figuren mit Animation.
import {MB,M4,rgb} from './engine.js';
import {KZL,decal,SPEC,CARS,WMODELL,LENKRAD,figuren,PROPS,BAEUME} from './models.js';
let KZ,E,F,FN,FF,WM={},PM={},LR,modelle={};const A=M4.id(),B=M4.id(),C=M4.id(),D=M4.id(),R=M4.id();
export const FARBE={};
const f3=c=>FARBE[c]||(FARBE[c]=rgb(c));
export function initDraw(engine){E=engine;const satz=g=>{const F={};for(const k in g)F[k]=Array.isArray(g[k])?g[k].map(m=>E.mesh(m)):E.mesh(g[k]);return F};F=FN=satz(figuren());FF=satz(figuren(.5));for(const k in WMODELL){const b=new MB();WMODELL[k](b);WM[k]=E.mesh(b)}for(const k in PROPS){const b=new MB();PROPS[k](b);PM[k]=E.mesh(b)}LR=E.mesh(LENKRAD());KZ=KZL.map((_,i)=>{const b=new MB();decal(b,'kz'+i,0,0,0,.46);return E.mesh(b,{noShadow:1})})}
// Modell bei Bedarf bauen
export function modell(k){let m=modelle[k];if(m)return m;const s=SPEC[k]();m=modelle[k]={...s,body:E.mesh(s.body),glass:s.glass&&E.mesh(s.glass,{glass:1}),inner:s.inner&&E.mesh(s.inner,{noShadow:1}),doors:s.doors.map(d=>({...d,m:E.mesh(d.m),g:E.mesh(d.g,{glass:1})})),wheel:s.wheel&&E.mesh(s.wheel),wheel4:s.wheel4&&s.wheel4.map(w=>E.mesh(w)),steerB:s.steerB&&{...s.steerB,m:E.mesh(s.steerB.m)},pop:s.pop&&s.pop.map(p=>({...p,m:E.mesh(p.m)})),wing:s.wing&&{...s.wing,m:E.mesh(s.wing.m)},turret:s.turret&&{...s.turret,m:E.mesh(s.turret.m)},prop:s.prop&&{...s.prop,m:E.mesh(s.prop.m)},rotor:s.rotor&&{...s.rotor,m:E.mesh(s.rotor.m)},heck:s.heck&&{...s.heck,m:E.mesh(s.heck.m)}};return m}
export const drawProp=(k,x,y,z,ry,rx=0,rz=0,s=1)=>E.add(PM[k],M4.trs(A,x,y,z,ry,rx,rz,s));
export const drawWaffe=(k,m)=>WM[k]&&E.add(WM[k],m);
export const waffeAt=(k,x,y,z,ry,s=1.6)=>E.add(WM[k],M4.trs(A,x,y,z,ry,0,0,s));
const X=M4.id();
// Kennzeichen-Stellen der drei Blender-Autos und des Transporters
const BLENDKZ={sport:[[0,.5,-2.244,Math.PI]],keil:[[0,.64,-2.219,Math.PI]],hyper:[[0,.47,-2.304,Math.PI]],transporter:[[0,.62,-2.615,Math.PI]],paket:[[0,.62,-2.615,Math.PI]]};
// c: {kind,x,y,z,h,pitch,roll,steer,rot,doorL,doorR,color,flags,aim,pop,wing}
export function drawCar(c,dist=0){const m=modell(c.kind),t=c.color?f3(c.color):[1,1,1],f=(c.lights?1:0)|(c.brake?2:0)|(c.siren?4:0)|(c.wreck?8:0);
  M4.trs(X,c.x,c.y||0,c.z,c.h,c.pitch||0,c.roll||0);E.add(m.body,X,...t,f);if(m.glass&&!c.wreck)E.add(m.glass,X,1,1,1,0);if(m.inner&&dist<55)E.add(m.inner,X,1,1,1,c.wreck?8:0);
  for(const d of m.doors){const a=d.s>0?c.doorL||0:c.doorR||0;M4.trs(B,d.p[0],d.p[1],d.p[2],-d.s*a);M4.mul(C,X,B);E.add(d.m,C,...t,f&8);if(!c.wreck)E.add(d.g,C,1,1,1,0)}
  if(!c.wreck||c.kind!='x')m.wheels.forEach((w,i)=>{const me=m.wheel4?m.wheel4[i]:m.wheel;if(!me)return;M4.trs(B,w[0],w[1]-(c.pitch||0)*0,w[2],w[3]?c.steer||0:0,c.rot||0);M4.trs(D,c.x,c.y||0,c.z,c.h);M4.mul(C,D,B);E.add(me,C,1,1,1,f&8)});
  if(dist<30&&m.steer){M4.trs(B,m.steer[0],m.steer[1],m.steer[2],Math.PI,m.steer[3]*-1);M4.mul(C,X,B);M4.trs(B,0,0,0,0,0,(c.steer||0)*3);M4.mul(D,C,B);E.add(LR,D)}
  if(dist<45&&!c.wreck&&c.kzI!=null){const q=m.kzP||(m.kzP=BLENDKZ[c.kind]||[]);for(const p of q){M4.trs(B,p[0],p[1],p[2],p[3]);M4.mul(C,X,B);E.add(KZ[c.kzI],C)}}
  if(m.steerB&&dist<30){const r=m.steerB.r,p=m.steerB.p;R.set([r[0],r[1],r[2],0,r[3],r[4],r[5],0,r[6],r[7],r[8],0,p[0],p[1],p[2],1]);M4.trs(B,0,0,0,(c.steer||0)*3);M4.mul(C,R,B);M4.mul(D,X,C);E.add(m.steerB.m,D)}
  if(m.pop)for(const p of m.pop){M4.trs(B,...p.p,0,-.56*(c.lights?1:0));M4.mul(C,X,B);E.add(p.m,C,...t,f)}
  if(m.wing){const w=c.wing||0;M4.trs(B,m.wing.p[0],m.wing.p[1]+w*.16,m.wing.p[2],0,.24*w);M4.mul(C,X,B);E.add(m.wing.m,C,...t,f)}
  if(m.turret){M4.trs(B,...m.turret.p,(c.aim??c.h)-c.h);M4.mul(C,X,B);E.add(m.turret.m,C,...t,f)}
  if(m.prop){M4.trs(B,...m.prop.p,0,0,c.spin||0);M4.mul(C,X,B);E.add(m.prop.m,C,...t)}
  if(m.rotor){M4.trs(B,...m.rotor.p,c.spin||0);M4.mul(C,X,B);E.add(m.rotor.m,C);M4.trs(B,...m.heck.p,0,(c.spin||0)*1.7);M4.mul(C,X,B);E.add(m.heck.m,C)}
  return X}
// Stoffliste je Figur: {kopf,rumpf,haut,oben,unten}
export const HAUT=['#f0c8a4','#e0ac82','#c68a5c','#8f5a38','#5f3a26'];
const P=M4.id(),Q=M4.id(),S=M4.id(),H=M4.id(),J=M4.id();
const add=(me,par,x,y,z,rx,rz,col,out)=>{M4.trs(B,x,y,z,0,rx,rz);M4.mul(out,par,B);E.add(me,out,...col,0)};
const SCHUH=['#f4f2ec','#2a2624','#5a3c28','#1c1e22','#c8ccd0','#7a2a26'],WEISS=[1,1,1],T=M4.id();
// p: {x,y,z,h,look,gang (Phase),v,pose:'steh'|'ziel'|'sitz'|'lieg'|'hand'|'schlag',fall 0..1,waffe,k:{...},rx}
// Ab 24 m genügt die einfache Fassung
export function drawPed(p,par){const e=E.eye,ox=par?par[12]:p.x,oz=par?par[14]:p.z;F=e&&(ox-e[0])**2+(oz-e[2])**2>576?FF:FN;const k=p.k,h=f3(k.haut),o=f3(k.oben),u=f3(k.unten),g=p.gang||0,pv=p.v||0,v=Math.min(1,pv/1.15),run=Math.min(1,Math.max(0,(pv-2.3)/2.6)),sg=Math.sin(g),zeit=performance.now()/1000+(p.x*3.7+p.z*1.3)%6*(v?0:1),atem=Math.sin(zeit*1.7)*(1-v*.6);
  const sit=p.pose=='sitz',fall=p.fall||0,schw=p.pose=='schwimm',aim=p.pose=='ziel',up=p.pose=='hand',kampf=p.pose=='kampf',frei=!sit&&!schw&&!p.luft&&fall<.5;
  if(par){M4.trs(B,p.x,p.y,p.z,p.h||0);M4.mul(P,par,B)}else M4.trs(P,p.x,(p.y||0)+(fall?.13*fall:0),p.z,p.h,fall?-1.5*fall*(p.fd||1):0,0,sit?1:k.gr||1);
  const sv=Math.min(1,pv/2.2);if(schw){const l=.35+.95*sv;M4.trs(P,p.x-Math.sin(p.h)*l*.8,p.y+1.2-1.6*Math.cos(l),p.z-Math.cos(p.h)*l*.8,p.h,l)}
  // Beine zuerst: die Hüfte liegt so hoch, dass der tiefere Fuß genau den Boden berührt
  const L=[];let tief=0;for(const s of[1,-1]){const f=g+(s>0?0:Math.PI),A=(.44+run*.36)*v;let a=Math.sin(f)*A-(.05+run*.2)*v,e=.07+v*(.1+run*.2+(.85+run*.75)*Math.max(0,Math.cos(f-2.65))**1.4),z=s*(.045-.03*v),fu=null;
    if(!v&&!kampf&&!aim){a=s>0?-.06:.02;e=s>0?.14:.05}if((aim||kampf)&&v<.3){a=s>0?-.3:.2;e=s>0?.3:.18;z=s*.1}
    if(sit){a=-1.45;e=1.15;z=s*.12;fu=.15}if(p.luft){a=s>0?-.75:.15;e=s>0?1.1:.7;fu=.4}if(fall>.5){a=s*.25;e=.35;z=s*.12;fu=.5}if(schw){a=Math.sin(g*2+(s>0?0:Math.PI))*.35;e=.25;z=s*.06;fu=1}
    if(fu==null)fu=-(a+e)*.72+Math.max(0,Math.cos(f-1.75))**3*.55*v;const ab=.41*Math.cos(a)*Math.cos(z)+.4*Math.cos(a+e)+.052+Math.max(0,Math.sin(a+e+fu))*.13+Math.max(0,-Math.sin(a+e+fu))*.07;if(ab>tief)tief=ab;L.push([s,a,e,z,fu])}
  const flug=run*v*.055*Math.max(0,-Math.cos(2*g+.5)),hip=sit?.12:frei?tief-.02+flug:.86,dreh=frei&&!aim&&!kampf?-sg*(.1+run*.1)*v:0,wieg=frei?Math.cos(g)*.022*v:0;
  M4.trs(B,wieg*.7,hip,0,dreh*-.45,sit?-.12:run*.2*v+.02*v+(up?.12:0),-wieg);M4.mul(Q,P,B);if(k.rumpf!=6)E.add(F.becken,Q,...u);
  M4.trs(B,0,0,0,dreh*1.45,atem*.007,0,1);M4.mul(T,Q,B);E.add(F.rumpf[k.rumpf],T,...o);E.add(F.drauf[k.rumpf],T,...WEISS);
  M4.trs(B,0,.572,-.008,(p.look||0)-dreh+(v||aim||sit?0:Math.sin(zeit*.37)*.28*Math.max(0,Math.sin(zeit*.13))),(p.nick||0)*.6-run*.17*v+atem*.012);M4.mul(H,T,B);if(!p.keinKopf){E.add(F.kopf,H,...h);E.add(F.haar[k.kopf],H,...WEISS)}
  const tee=k.rumpf==0||k.rumpf==6,ar=tee?h:o,n=-(p.nick||0);
  // Arme: s=+1 links (+X), -1 rechts
  for(const s of[1,-1]){const vor=-sg*s;let a=.03+(vor*(.38+run*.38)+run*.12)*v,z=s*(.085+run*.05),e=-.2-v*.12-run*1.15*v-Math.max(0,-vor)*.28*v+(v?0:atem*.015);
    if(sit){a=-1.05;e=-.45;z=-s*.1}if(aim){if(s<0){a=-1.5-n;e=-.05;z=s*-.12}else{a=-1.42-n;e=-.25;z=s*-.5}if(p.kurz&&s>0){a=-.2;z=.09}}if(up){a=-2.7;e=-.5;z=s*.3}if(p.pose=='schlag'&&s<0){const q=p.schlag||0;a=-2.5+q*2.2;e=-.2;z=0}if(kampf){a=-.95+Math.sin(zeit*5+s)*.05;e=-1.65;z=s*-.12;if(p.schlag!=null&&(s<0)==!p.links){const q=Math.sin(Math.min(1,p.schlag)*Math.PI);a-=.6*q;e+=1.55*q}}if(p.luft&&!aim&&!up){a=-.5;z=s*.75;e=-.5}if(fall>.5){a=-2.4*s*.4-.6;z=s*1.1;e=-.4}if(schw){a=sv>.25?-(g*.9+(s>0?0:Math.PI)):-1.1-Math.sin(g+s)*.35;z=sv>.25?s*.12:s*(.7+Math.sin(g)*.3);e=-.3}
    M4.trs(B,s*.206,.478,-.004,0,a,z);M4.mul(S,T,B);if(tee){E.add(F.haut,S,...h);if(k.rumpf==0)E.add(F.aermel,S,...o)}else E.add(F.oarm,S,...o);
    add(tee?F.haut2:F.uarm,S,0,-.27,0,e,0,ar,J);E.add(F.hand,J,...h);
    if(s<0&&p.waffe&&p.waffe!='faust'){M4.trs(B,0,-.31,.02,0,Math.PI/2+(aim?.05:.0),0,1.12);M4.mul(D,J,B);if(p.mf){p.mf[0]=D[12]+D[8]*.45;p.mf[1]=D[13]+D[9]*.45;p.mf[2]=D[14]+D[10]*.45}E.add(WM[p.waffe],D)}}
  const nackt=k.rumpf==6||k.kurz,sch=f3(k.schuh||(k.rumpf==2?SCHUH[1]:k.rumpf>=4&&k.rumpf<6?SCHUH[3]:SCHUH[(k.oben.charCodeAt(2)+k.unten.charCodeAt(3)+k.kopf)%6]));
  for(const[s,a,e,z,fu]of L){M4.trs(B,s*.088+wieg*.7,hip,0,0,a,z);M4.mul(S,P,B);E.add(F.obein,S,...(k.rumpf==6?h:u));add(nackt?F.bein:F.ubein,S,0,-.41,0,e,-z*.8,nackt?h:u,J);M4.trs(B,0,-.4,0,s*.1,fu);M4.mul(C,J,B);E.add(F.schuh,C,...sch)}
}
export const drawPropM=(k,m)=>E.add(PM[k],m);
