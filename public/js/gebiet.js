// Besondere Orte im Norden: Fort Kessel (Militärgelände) und der Hochkopf mit Sternwarte
import {MB,MAT as M} from './engine.js';
import {decal,SCHILDER} from './models.js';
import {W,Bau,BAU,EXTRA,kol,rng,GL} from './world.js';
import {G,hyp,look} from './state.js';
import {KN,OT,BASIS,bergH,aufStrasse} from './land.js';
import {neuerPed} from './ki.js';
SCHILDER.push(['fort','FORT KESSEL','#39402c','#e9e2c4',420,80],['sperr','MILITÄRISCHES SPERRGEBIET','#d8241c','#fff',512,80],['gipfel','HOCHKOPF 1164 m','#5a4a3a','#ffe9c0',420,80],['sternw','STERNWARTE','#1d2a4a','#fff',420,80]);
let FORT=[];
EXTRA.push(E=>{
  {const b=new MB(),k=new Bau(b,0,0,rng(404)),[x0,z0,x1,z1]=BASIS,cx=(x0+x1)/2,cz=(z0+z1)/2,T=KN[OT.KS].z;
    const zaun=(ax,az,bx,bz)=>{const lx=Math.abs(bx-ax)>Math.abs(bz-az),l=lx?Math.abs(bx-ax):Math.abs(bz-az),mx=(ax+bx)/2,mz=(az+bz)/2;b.box(mx,1.5,mz,lx?l:.06,2.7,lx?.06:l,'#7f8a80',M.METALL).box(mx,3,mz,lx?l:.3,.12,lx?.3:l,'#4a5048');for(let i=0;i<=l/6;i++)b.box(lx?Math.min(ax,bx)+i*6:ax,1.6,lx?az:Math.min(az,bz)+i*6,.14,3.2,.14,'#5a625a');kol(Math.min(ax,bx)-.2,Math.min(az,bz)-.2,Math.max(ax,bx)+.2,Math.max(az,bz)+.2,0,3.1)};
    zaun(x0,z0,x1,z0);zaun(x0,z1,x1,z1);zaun(x0,z0,x0,z1);zaun(x1,z0,x1,T-7);zaun(x1,T+7,x1,z1);
    b.box(x1+.3,2.2,T-13,.12,1.5,8,'#39402c');decal(b,'fort',x1+.38,2.2,T-13,7.4,{ry:Math.PI/2,licht:1});b.box(x1+.3,2.2,T+13,.12,1.4,9,'#d8241c');decal(b,'sperr',x1+.38,2.2,T+13,8.4,{ry:Math.PI/2,licht:1});
    b.box(x1-4,1.5,T-10,3.2,3,3.2,'#8a8f7a').box(x1-4,2,T-8.36,2.4,1.1,.06,GL,M.METALL).box(x1-4,3.1,T-10,3.8,.2,3.8,'#4a5048');kol(x1-5.6,T-11.6,x1-2.4,T-8.4,0,3.2);
    k.at(x0+38,z0+22,0,()=>BAU.halle(k,0,0,44,26,9,'#6a7258',null));k.at(x0+92,z0+22,0,()=>BAU.halle(k,0,0,44,26,9,'#5f684f',null));k.at(x0+36,z1-22,2,()=>BAU.halle(k,0,0,40,18,6,'#7a8068',null));
    for(let i=0;i<4;i++){const x=x0+76+i*15,z=z1-16;b.cyl(x,2.2,z,5.4,5.4,4.4,'#6a7258',M.METALL,18,'x').box(x,1,z-5,5,2,.3,'#3a4032');kol(x-2.4,z-5.2,x+2.4,z+5.2,0,5)}
    for(const[x,z]of[[x0+8,z0+8],[x1-8,z1-8],[x0+8,z1-8]]){for(const a of[1.6,-1.6])for(const c of[1.6,-1.6])b.box(x+a,4.5,z+c,.25,9,.25,'#5a4a34');b.box(x,9,z,4.4,.25,4.4,'#6a563c').box(x,9.8,z,4.4,1.2,.15,'#6a563c').box(x,12,z,4.8,.2,4.8,'#4a5048');b.box(x+2.1,9.7,z,.15,1.2,4.4,'#6a563c').box(x-2.1,9.7,z,.15,1.2,4.4,'#6a563c');for(const a of[2,-2])b.box(x+a,10.7,z+a,.15,2.6,.15,'#5a4a34');kol(x-1.9,z-1.9,x+1.9,z+1.9,0,12)}
    b.cyl(cx+30,.16,cz-4,11,11,.05,'#3f4144',M.ASPHALT,28);for(const q of[-2,2])b.box(cx+30+q,.22,cz-4,.7,.03,7,'#f2f0e6');b.box(cx+30,.22,cz-4,4,.03,.7,'#f2f0e6');b.cyl(cx-10,9,cz+6,.12,.1,18,'#d0d4d6',M.METALL,8).box(cx-8.4,16.6,cz+6,3,1.8,.05,'#1d1d1d').box(cx-8.4,16,cz+6,3.02,.6,.06,'#d8241c').box(cx-8.4,15.4,cz+6,3.02,.6,.06,'#f2c21c');
    for(const[f,x,z,h]of[['panzer',x0+84,cz-12,0],['panzer',x0+96,cz-12,0],['militaerjeep',x0+30,cz-10,0],['militaerjeep',x0+37,cz-10,0],['militaerjeep',x0+44,cz-10,0],['laster',x0+22,cz+20,Math.PI/2],['helizivil',cx+30,cz-4,Math.PI/2]])W.park.push({x,z,h,fest:f,mil:1});
    for(let i=0;i<9;i++)k.prop('kiste',cx-60+(i%3)*1.1,cz+38+(i/3|0)*1.1);W.orte.fort={x:cx,z:cz};E.mesh(b,{stat:1});FORT=[[x1-6,T-5,1.57],[x1-6,T+5,1.57],[x0+60,cz-8,0],[x0+90,cz-4,0],[cx+16,cz-14,1],[cx-4,cz+12,2],[x0+40,cz+24,3]]}
  // Gipfel
  {const b=new MB(),k=new Bau(b,0,0,rng(405)),{x,z}=KN[OT.GI],Y=bergH(x,z)+.15,K=(a,c,d,e,h)=>kol(x+a,z+c,x+d,z+e,Y,Y+h);b.cyl(x,Y+.02,z,27,27,.05,'#6c6d6f',M.ASPHALT,40);
    b.cyl(x-14,Y+3,z-12,7,7,6,'#eceff1',0,24);for(let i=0;i<5;i++){const t=i/5*1.571,u=(i+1)/5*1.571;b.cyl(x-14,Y+6+7*(Math.sin(t)+Math.sin(u))/2,z-12,7*Math.cos(t),7*Math.cos(u)+.01,7*(Math.sin(u)-Math.sin(t)),'#cfd6dc',M.METALL,24)}b.at(x-14,Y+9.6,z-12,.8,()=>b.box(0,0,4.4,1.6,5.4,5,'#1b2026',0,{rx:-.7}));K(-20,-18,-8,-6,9);b.at(x-14,Y,z-12,.86,()=>{b.box(0,1.3,7,1.6,2.6,.3,'#3a4a58');b.box(0,3.4,7.1,5.4,1,.2,'#1d2a4a');decal(b,'sternw',0,3.4,7.22,5,{licht:1})});
    for(let i=0;i<4;i++)b.box(x+15,Y+6+i*7.6,z-14,1.9-i*.42,7.6,1.9-i*.42,i&1?'#f2f0ea':'#d8241c',M.METALL);b.cyl(x+15,Y+37,z-14,.12,.05,9,'#ddd',M.METALL,6).ball(x+15,Y+41.6,z-14,.3,.3,.3,'#ff2a1a',M.LAMPE,6);K(14,-15,16,-13,34);
    b.box(x+6,Y+3.4,z-19,.35,6.8,.35,'#6a4a30').box(x+6,Y+5,z-19,3.4,.35,.35,'#6a4a30');K(5.7,-19.3,6.3,-18.7,6.8);b.box(x+1,Y+1.6,z-18,4,.9,.12,'#5a4a3a');decal(b,'gipfel',x+1,Y+1.6,z-17.93,3.8);for(const e of[-1.7,1.7])b.box(x+1+e,Y+.8,z-18,.12,1.7,.12,'#4a3a2a');
    for(let i=0;i<22;i++){const w=i/22*6.2832,X=x+Math.sin(w)*28,Z=z+Math.cos(w)*28;if(aufStrasse(X,Z,2.5))continue;b.box(X,Y+.5,Z,.16,1.1,.16,'#6a4a30').at(X,Y+.85,Z,w,()=>b.box(0,0,0,8.1,.12,.1,'#7a5638'));for(const o of[-2.6,0,2.6]){const A=X+Math.cos(w)*o,B=Z-Math.sin(w)*o;kol(A-1.2,B-1.2,A+1.2,B+1.2,Y,Y+1)}}
    for(let i=0;i<3;i++){const X=x+10+i*4,Z=z+18;b.box(X,Y+.5,Z,1.8,.1,.5,'#9a6a3c').box(X,Y+.25,Z,1.4,.5,.1,'#555');W.leute.push({typ:'steh',x:X,z:Z+1.2,y:Y,h:.2+i})}for(let i=0;i<4;i++)W.park.push({x:x-4+i*4,z:z+12,y:Y,h:Math.PI,zo:'V'});W.orte.gipfel={x:x+4,z:z-10,y:Y};E.mesh(b,{stat:1})}});
// Wer aufs Militärgelände geht, hat sofort Ärger
let fT=0,L=null;
export function fortSchritt(dt){fT-=dt;if(fT>0)return;fT=.4;const m=G.me,o=W.orte.fort,d=hyp(m.x-o.x,m.z-o.z);if(d<230&&!L)L=FORT.map(([x,z,h],i)=>{const p=neuerPed({typ:'gang',seed:300+i,x,z,h,hp:120,waffe:'gewehr',extra:{fest:1,lokal:1,st:'wache',wer:'Soldaten von Fort Kessel',px:x,pz:z,ph:h}});p.k={...look(i,'wache'),kopf:10,oben:'#5b6146',unten:'#474c38'};return p});else if(d>300&&L){for(const p of L)G.peds.delete(p.id);L=null}
  const[x0,z0,x1,z1]=BASIS;if(L&&!m.tot&&m.x>x0&&m.x<x1&&m.z>z0&&m.z<z1&&m.y<30){for(const p of L)if(!p.tot)p.boese=G.t+20;if(!(G.fortT>G.t-60)||G.sterne<4){G.fortT=G.t;G.verbrechen(120,'Militärisches Sperrgebiet',4,{laut:1})}}}
