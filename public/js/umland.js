// Zeichnet das Umland: Wiesen, Felder, Wald, See, Autobahn, Landstraßen, Vororte, Raststätte und Höfe
import {MB,MAT as M} from './engine.js';
import {decal,SCHILDER} from './models.js';
import {W,Bau,BAU,EXTRA,kol,nah,boden,rng,karte,NORD} from './world.js';
import {P,HB,RW,RA,LW,RING,SEE,VORORTE,vkx,vkz,vmx,vmz,vorort,KN,KA,RK,BREIT,TORE,strasse,aufStrasse,draussen} from './land.js';
SCHILDER.push(['aStadt','Stadtmitte','#0d3f8a','#fff'],['aLinde','Lindenau','#0d3f8a','#fff'],['aSee','Seebach','#0d3f8a','#fff'],['aNr','A 99','#0d3f8a','#fff'],['aRast','Raststätte Westkuppe','#0d3f8a','#fff'],['oLinde','Lindenau','#ffd21a','#111'],['oSee','Seebach','#ffd21a','#111'],['oStadt','Stadtmitte','#ffd21a','#111']);
const AS=M.ASPHALT,H=.15,HS=.2,GRUEN='#6f9a4a',TEER='#4a4b4f';
export const FELDER=[],WALD=[],RAST={x:-1661,z:0};
const HOEFE=[[49,.62,1],[50,.55,-1],[51,.12,1],[51,.5,1],[51,.86,1]];
const tangente=(k,i)=>{const p=KA[k].p,a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l]};
const innenOrt=(x,z)=>x>-RA||!!vorort(x,z);
EXTRA.push((E)=>{
  const rr=rng(9091),loch=[];
  for(const v of VORORTE)loch.push([v.x-v.ni*P/2-RW/2,v.z-v.nj*P/2-RW/2,v.x+v.ni*P/2+RW/2,v.z+v.nj*P/2+RW/2]);loch.push([RAST.x-HB,RAST.z-HB,RAST.x+HB,RAST.z+HB]);
  const hof=HOEFE.map(([k,t,s])=>{const i=KA[k].p.length*t|0,p=KA[k].p[i],[dx,dz]=tangente(k,i);return{x:p[0]-dz*s*30,z:p[1]+dx*s*30,h:Math.atan2(dz*s,-dx*s)}});
  // Felder: Rechtecke, die keine Straße, keinen Ort und keinen See berühren
  const F=['#c9b25a','#8fa94a','#a38a5c','#d8c26a','#7f9f44','#b7a058'];
  for(let v=0;v<900&&FELDER.length<34;v++){const w=60+rr()*90,d=50+rr()*80,x=LW.x0+60+rr()*(LW.x1-LW.x0-190),z=(rr()*2-1)*(LW.z-90),r=[x-w/2,z-d/2,x+w/2,z+d/2];if(Math.hypot(x-SEE.x,z-SEE.z)<SEE.r+95||x+w/2>-315)continue;let ok=true;for(const q of[...loch,...FELDER])if(r[0]<q[2]+8&&r[2]>q[0]-8&&r[1]<q[3]+8&&r[3]>q[1]-8)ok=false;for(const h of hof)if(Math.abs(h.x-x)<w/2+26&&Math.abs(h.z-z)<d/2+26)ok=false;if(!ok)continue;for(let a=r[0]-6;ok&&a<=r[2]+6;a+=9)for(let b=r[1]-6;b<=r[3]+6;b+=9)if(aufStrasse(a,b,9)){ok=false;break}if(ok)FELDER.push([...r.map(Math.round),F[rr()*F.length|0]])}
  // Boden aus Rechtecken mit gemeinsamen Kanten, damit nichts flimmert
  const g=new MB(),xs=new Set([LW.x0-42,-RA-4,LW.x1+42]),zs=new Set([-LW.z-42,LW.z+42,RA+42,-RA-NORD-42]);for(const q of[...loch,...FELDER]){xs.add(q[0]);xs.add(q[2]);zs.add(q[1]);zs.add(q[3])}for(let x=LW.x0;x<-RA;x+=190)xs.add(Math.round(x)+.5);
  const X=[...xs].sort((a,b)=>a-b),Z=[...zs].sort((a,b)=>a-b);
  for(let j=0;j<Z.length-1;j++){let s=null;const fl=(x1)=>{if(s){g.poly([[s.x,H,Z[j]],[x1,H,Z[j]],[x1,H,Z[j+1]],[s.x,H,Z[j+1]]],s.c,M.GRAS);s=null}};for(let i=0;i<X.length-1;i++){const x=(X[i]+X[i+1])/2,z=(Z[j]+Z[j+1])/2;let c=GRUEN;if(x>-RA-4&&z<RA+42&&z>-RA-NORD-42)c=null;for(const q of loch)if(x>q[0]&&x<q[2]&&z>q[1]&&z<q[3])c=null;for(const q of FELDER)if(x>q[0]&&x<q[2]&&z>q[1]&&z<q[3])c=q[4];if(!c){fl(X[i]);continue}if(s&&(s.c!=c||X[i]-s.x>380))fl(X[i]);if(!s)s={x:X[i],c}}fl(X[X.length-1])}
  // Strand rundherum
  const st=(a,b,c,d)=>g.poly([[a[0],H,a[1]],[b[0],H,b[1]],[c[0],-1.55,c[1]],[d[0],-1.55,d[1]]],'#dcc896',M.GRAS),x0=LW.x0-42,x1=LW.x1+42,zz=LW.z+42,q=34;
  st([x0,-zz],[x0,zz],[x0-q,zz+q],[x0-q,-zz-q]);for(const s of[1,-1])st([x0,s*zz],[x1,s*zz],[x1+q,s*(zz+q)],[x0-q,s*(zz+q)]);st([x1,-zz],[x1,-RA-NORD],[x1+q,-RA-NORD],[x1+q,-zz-q]);st([x1,zz],[x1,RA],[x1+q,RA],[x1+q,zz+q]);
  // See mit Ufer
  g.cyl(SEE.x,H+.01,SEE.z,SEE.r+7,SEE.r+7,.02,'#cdb987',M.GRAS,48).cyl(SEE.x,H+.05,SEE.z,SEE.r,SEE.r,.02,'#2a7f9a',M.WASSER,48);
  E.mesh(g,{stat:1,noShadow:1});
  // ---------- Straßen ----------
  const knick=(k,i)=>{const p=KA[k].p[i],[dx,dz]=tangente(k,i);return{x:p[0],z:p[1],nx:-dz,nz:dx}};
  const naheAbfahrt=(x,z,r)=>[0,3,9].some(i=>Math.hypot(KN[RK[i]].x-x,KN[RK[i]].z-z)<r);
  for(const k of KA){if(k.typ=='ort')continue;const b=new MB(),n=k.p.length,bahn=k.typ=='bahn';
    const band=(A,B,o0,o1,c,m,y=HS)=>b.poly([[A.x+A.nx*o0,y,A.z+A.nz*o0],[B.x+B.nx*o0,y,B.z+B.nz*o0],[B.x+B.nx*o1,y,B.z+B.nz*o1],[A.x+A.nx*o1,y,A.z+A.nz*o1]],c,m);
    let L=0;for(let i=0;i<n-1;i++){let A=knick(k.id,i),B=knick(k.id,i+1);const a=innenOrt(A.x,A.z),c=innenOrt(B.x,B.z);if(a&&c)continue;const l=Math.hypot(A.x-B.x,A.z-B.z);
      if(a||c){let u=0,o=1;for(let s=0;s<12;s++){const t=(u+o)/2;innenOrt(A.x+(B.x-A.x)*t,A.z+(B.z-A.z)*t)==a?u=t:o=t}const R={...(a?B:A),x:A.x+(B.x-A.x)*u,z:A.z+(B.z-A.z)*u},dx=(a?-1:1)*(B.x-A.x)/l,dz=(a?-1:1)*(B.z-A.z)/l,T={...R,x:R.x+dx*2.2,z:R.z+dz*2.2};const w=BREIT.land;b.poly([[R.x+R.nx*w,HS,R.z+R.nz*w],[R.x-R.nx*w,HS,R.z-R.nz*w],[T.x-T.nx*w,.012,T.z-T.nz*w],[T.x+T.nx*w,.012,T.z+T.nz*w]],TEER,AS);if(a)A=R;else B=R}
      if(bahn){const auf=naheAbfahrt((A.x+B.x)/2,(A.z+B.z)/2,17);for(const s of[1,-1]){band(A,B,s*2.4,s*12.5,TEER,AS);if(!auf||s>0&&false)band(A,B,s*3,s*3.2,'#e6e3d6',0,HS+.03);const rand=naheAbfahrt((A.x+B.x)/2,(A.z+B.z)/2,13);if(!rand)band(A,B,s*11.4,s*11.6,'#e6e3d6',0,HS+.03);if(L%18<9)band(A,B,s*6.55,s*6.7,'#e6e3d6',0,HS+.03)}if(auf)band(A,B,-2.4,2.4,TEER,AS)}
      else{const RD=RK.some(r=>Math.hypot(KN[r].x-(A.x+B.x)/2,KN[r].z-(A.z+B.z)/2)<14);if(!RD||1)band(A,B,-BREIT.land,BREIT.land,TEER,AS,RD?HS-.004:HS);if(!RD){for(const s of[1,-1])band(A,B,s*4.5,s*4.64,'#e6e3d6',0,HS+.03);if(L%12<6)band(A,B,-.07,.07,'#e6e3d6',0,HS+.03)}}
      L+=l}
    E.mesh(b,{stat:1,noShadow:1});
    // Leitplanken und Leitpfosten
    const r=new MB();let s=0,sp=20;for(let i=0;i<n-1;i++){const A=knick(k.id,i),B=knick(k.id,i+1),l=Math.hypot(A.x-B.x,A.z-B.z),ry=Math.atan2(B.x-A.x,B.z-A.z),mx=(A.x+B.x)/2,mz=(A.z+B.z)/2;s+=l;sp+=l;if(innenOrt(mx,mz))continue;
      if(bahn&&!naheAbfahrt(mx,mz,20)){for(const e of[1.1,-1.1])r.box(mx+A.nx*e,HS+.62,mz+A.nz*e,.06,.3,l+.1,'#b9bfc4',M.METALL,{ry});r.box(mx+A.nx*1.05,HS+.35,mz+A.nz*1.05,.1,.7,.1,'#8d9398').box(mx-A.nx*1.05,HS+.35,mz-A.nz*1.05,.1,.7,.1,'#8d9398');for(const t of[.25,.75]){const x=A.x+(B.x-A.x)*t,z=A.z+(B.z-A.z)*t;kol(x-1.15,z-1.15,x+1.15,z+1.15,0,1)}}
      if(sp>42){sp=0;const o=bahn?13.6:6;for(const e of[o,-o]){const x=A.x+A.nx*e,z=A.z+A.nz*e;if(!innenOrt(x,z)&&!naheAbfahrt(x,z,24))r.box(x,H+.5,z,.13,1,.1,'#f2f0ea',0,{ry}).box(x,H+.82,z,.14,.18,.11,'#1b1d21',0,{ry})}}}
    if(r.i.length)E.mesh(r,{stat:1})}
  // ---------- Vororte ----------
  for(const v of VORORTE){const b=new MB(),x0=vkx(v,0)-7,x1=vkx(v,v.ni)+7,z0=vkz(v,0)-7,z1=vkz(v,v.nj)+7;b.poly([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],TEER,AS);for(const[a,c,d,e]of[[x0,z0,x1,z0],[x1,z0,x1,z1],[x1,z1,x0,z1],[x0,z1,x0,z0]])b.poly([[a,0,c],[d,0,e],[d,H,e],[a,H,c]],'#bdbab1');
    const li=(x,z,w,d)=>b.poly([[x-w/2,.03,z-d/2],[x+w/2,.03,z-d/2],[x+w/2,.03,z+d/2],[x-w/2,.03,z+d/2]],'#e6e3d6');for(let i=0;i<=v.ni;i++)for(let j=0;j<v.nj;j++)for(let q=-5;q<=5;q++)li(vkx(v,i),vmz(v,j)+q*4.4,.14,2.2);for(let j=0;j<=v.nj;j++)for(let i=0;i<v.ni;i++)for(let q=-5;q<=5;q++)li(vmx(v,i)+q*4.4,vkz(v,j),2.2,.14);E.mesh(b,{stat:1,noShadow:1});
    v.plan.forEach((z,j)=>[...z].forEach((t,i)=>W.block(t,vmx(v,i),vmz(v,j),500+v.id*50+i*7+j)));W.orte['ort'+v.id]={x:v.x,z:v.z}}
  // ---------- Raststätte ----------
  {const n0=W.park.length;W.block('T',RAST.x,RAST.z,777);for(let i=W.park.length;i-->n0;)if(Math.abs(W.park[i].x-RAST.x)>HB||Math.abs(W.park[i].z-RAST.z)>HB)W.park.splice(i,1);const b=new MB();b.poly([[RAST.x-HB,.1,RAST.z-HB],[RAST.x+HB,.1,RAST.z-HB],[RAST.x+HB,.1,RAST.z+HB],[RAST.x-HB,.1,RAST.z+HB]],'#6c6d6f',AS);for(let i=0;i<4;i++)W.park.push({x:RAST.x-18+i*5,z:RAST.z-23,h:0,zo:'T',fest:i==1?'laster':null});E.mesh(b,{stat:1,noShadow:1})}
  // ---------- Schilderbrücken und Ortstafeln ----------
  const s=new MB(),bruecke=(ri,dir,namen)=>{const w=(ri+dir*-.42)*Math.PI/6,x=RING.x+Math.cos(w)*RING.a,z=RING.z+Math.sin(w)*RING.b,tx=-Math.sin(w)*RING.a*dir,tz=Math.cos(w)*RING.b*dir,l=Math.hypot(tx,tz),dx=tx/l,dz=tz/l,ry=Math.atan2(-dx,-dz);s.at(x,0,z,ry,()=>{ // +Z zeigt den Fahrern entgegen, ihre Seite liegt bei -X
      for(const a of[-1,-13.6]){s.box(a,3.6,0,.35,7.2,.35,'#8d9398',M.METALL)}s.box(-7.3,7.1,0,13,.35,.35,'#8d9398',M.METALL);namen.forEach((n,i)=>{const X=namen.length==1?-7.3:-4.2-i*6.2;s.box(X,6.7,.22,5.8,1.7,.08,'#0d3f8a');decal(s,n,X,6.7,.28,5.4,{licht:1})})});for(const a of[-1,-13.6]){const S=Math.sin(ry),K=Math.cos(ry),X=x+a*K,Q=z-a*S;kol(X-.3,Q-.3,X+.3,Q+.3,0,7)}};
  for(const[i,n]of[[0,'aStadt'],[3,'aSee'],[9,'aLinde'],[6,'aRast']])for(const d of[1,-1])bruecke(i,d,['aNr',n]);
  const tafel=(k,t,name)=>{const e=KA[k],i=t<0?e.p.length+t:t,p=e.p[i],[dx,dz]=tangente(k,i),r=t<0?1:-1,X=p[0]-dz*r*7.2,Q=p[1]+dx*r*7.2;s.at(X,0,Q,Math.atan2(-dx*r,-dz*r),()=>{for(const a of[-1.2,1.2])s.box(a,1.1,0,.08,2.2,.08,'#8d9398');s.box(0,2.1,0,3.2,1,.06,'#ffd21a');decal(s,name,0,2.1,.05,3,{});});kol(X-.6,Q-.6,X+.6,Q+.6,0,2)};
  tafel(49,-4,'oLinde');tafel(47,3,'oLinde');tafel(51,4,'oLinde');tafel(50,-4,'oSee');tafel(48,3,'oSee');tafel(51,-5,'oSee');tafel(46,4,'oStadt');tafel(49,5,'oStadt');tafel(50,5,'oStadt');
  // Windräder als Landmarken
  for(const[x,z]of[[-1250,-250],[-1320,-180],[-760,190],[-690,120]]){if(aufStrasse(x,z,10))continue;s.cyl(x,24,z,1.3,.7,48,'#eef0f1',0,12);s.box(x,48.6,z+.8,1.6,1.6,4,'#eef0f1',0,{ch:.2});for(let i=0;i<3;i++)s.at(x,48.6,z+3,0,()=>s.box(0,11,0,1.2,22,.25,'#f6f7f7',0,{top:.3}),0,i*2.094+x);kol(x-1.2,z-1.2,x+1.2,z+1.2,0,48)}
  // Heuballen auf den hellen Feldern
  for(const f of FELDER)if(f[4][1]>'b')for(let i=0;i<7;i++){const x=f[0]+6+rr()*(f[2]-f[0]-12),z=f[1]+6+rr()*(f[3]-f[1]-12);s.cyl(x,H+.75,z,.75,.75,1.3,'#d9bd62',0,10,'x');kol(x-.7,z-.75,x+.7,z+.75,0,1.6)}
  E.mesh(s,{stat:1});
  // ---------- Höfe ----------
  hof.forEach((h,i)=>{const b=new MB(),k=new Bau(b,h.x,h.z,rng(60+i));b.at(h.x,0,h.z,0,()=>{const q=((Math.round(h.h/(Math.PI/2))%4)+4)%4;BAU.haus(k,0,0,q);k.at(0,0,q,()=>{BAU.halle(k,-17,-6,14,18,6,'#8a4a36',null);k.hecke(12,-9,10,.8);k.baum(9,-4,0);k.baum(-6,-12,0)});});E.mesh(b,{stat:1});W.park.push({x:h.x+Math.cos(h.h)*9+Math.sin(h.h)*8,z:h.z-Math.sin(h.h)*9+Math.cos(h.h)*8,h:h.h,zo:'3'})});
  // ---------- Wald ----------
  const frei=(x,z)=>{if(x>-312||x<LW.x0-20||Math.abs(z)>LW.z+18||vorort(x,z)||aufStrasse(x,z,5)||Math.hypot(x-SEE.x,z-SEE.z)<SEE.r+9||Math.abs(x-RAST.x)<40&&Math.abs(z-RAST.z)<36)return false;for(const f of FELDER)if(x>f[0]-2&&x<f[2]+2&&z>f[1]-2&&z<f[3]+2)return false;for(const h of hof)if(Math.hypot(h.x-x,h.z-z)<32)return false;for(const c of nah(x,z))if(x>c.x0-1.5&&x<c.x1+1.5&&z>c.z0-1.5&&z<c.z1+1.5)return false;return true};
  const baum=(x,z,a)=>{W.baum.push([x,z,a,.85+rr()*.8,rr()*6]);kol(x-.22,z-.22,x+.22,z+.22,0,4)};
  for(let i=0;i<16;i++){let x,z;for(let v=0;v<40;v++){x=LW.x0+80+rr()*1330;z=(rr()*2-1)*(LW.z-60);if(frei(x,z))break}const r=45+rr()*60,n=26+r*.55|0,nadel=rr()<.6;WALD.push([x,z,r]);for(let j=0;j<n;j++){const w=rr()*6.28,d=Math.sqrt(rr())*r,a=x+Math.sin(w)*d,b=z+Math.cos(w)*d;if(frei(a,b))baum(a,b,nadel?(rr()<.85?1:0):rr()<.8?0:2)}}
  for(let i=0;i<260;i++){const x=LW.x0+rr()*1460,z=(rr()*2-1)*LW.z;if(frei(x,z))baum(x,z,rr()*3|0)}
});
// Große Karte: Stadt und Umland zusammen
export function karteGross(px=2048){const stadt=karte(1024),cv=document.createElement('canvas');cv.width=cv.height=px;const g=cv.getContext('2d'),S=1120,ox=-740,oz=0,f=px/(2*S),X=v=>(v-ox+S)*f,Z=v=>(v-oz+S)*f;g.fillStyle='#2a6f8a';g.fillRect(0,0,px,px);
  const R=(x0,z0,x1,z1,e,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(X(x0-e),Z(z0-e),(x1-x0+2*e)*f,(z1-z0+2*e)*f,e*f*.5);g.fill()};for(const[e,c]of[[62,'#cdb987'],[42,'#5f8a4a']]){R(-RA,-RA-NORD,RA,RA,e,c);R(LW.x0,-LW.z,LW.x1,LW.z,e,c)}
  for(const q of FELDER){g.fillStyle=q[4];g.globalAlpha=.75;g.fillRect(X(q[0]),Z(q[1]),(q[2]-q[0])*f,(q[3]-q[1])*f)}g.globalAlpha=1;
  g.fillStyle='rgba(38,78,44,.75)';for(const t of W.baum)if(t[0]<-RA){g.beginPath();g.arc(X(t[0]),Z(t[1]),3.4*f+1,0,7);g.fill()}
  g.fillStyle='#2a7f9a';g.beginPath();g.arc(X(SEE.x),Z(SEE.z),SEE.r*f,0,7);g.fill();
  for(const v of VORORTE){g.fillStyle='#3f4248';g.fillRect(X(vkx(v,0)-7),Z(vkz(v,0)-7),(v.ni*P+14)*f,(v.nj*P+14)*f);v.plan.forEach((z,j)=>[...z].forEach((t,i)=>{g.fillStyle='#8aa06e';g.fillRect(X(vmx(v,i)-HB),Z(vmz(v,j)-HB),2*HB*f,2*HB*f)}))}
  for(const[t,w,c]of[['land',12,'#2c2f34'],['land',8,'#e9e4d2'],['bahn',28,'#2c2f34'],['bahn',23,'#f0a63a'],['bahn',3,'#8a5a1c']]){g.strokeStyle=c;g.lineWidth=w*f;g.lineJoin='round';for(const k of KA)if(k.typ==t){g.beginPath();k.p.forEach(p=>g.lineTo(X(p[0]),Z(p[1])));g.stroke()}}
  g.fillStyle='#a7a9aa';g.fillRect(X(RAST.x-HB),Z(RAST.z-HB),2*HB*f,2*HB*f);g.fillStyle='rgba(40,38,44,.6)';for(const c of W.col)if(c.x1<-RA&&c.y1>3&&c.x1-c.x0>4&&c.y0<4.5)g.fillRect(X(c.x0),Z(c.z0),(c.x1-c.x0)*f,(c.z1-c.z0)*f);
  // Stadt schärfer darüberlegen
  g.save();g.beginPath();g.rect(X(-RA),Z(-RA-NORD),(2*RA+42)*f,(2*RA+NORD)*f);g.clip();g.drawImage(stadt.cv,X(-stadt.S),Z(stadt.oz-stadt.S),2*stadt.S*f,2*stadt.S*f);g.restore();
  g.textAlign='center';g.textBaseline='middle';for(const[t,x,z,s]of[['Stadtmitte',0,-20,30],['Lindenau',VORORTE[0].x,VORORTE[0].z-104,24],['Seebach',VORORTE[1].x,VORORTE[1].z+104,24],['A 99',-560,-255,22],['A 99',-1440,255,22]]){g.font=`900 ${s*1.5*f}px "Arial Narrow",Arial,sans-serif`;g.lineWidth=7*f;g.strokeStyle='#10262b';g.strokeText(t,X(x),Z(z));g.fillStyle='#fff1d6';g.fillText(t,X(x),Z(z))}
  return{cv,S,ox,oz,f,stadt}}
