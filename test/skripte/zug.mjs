import {auf} from '../spiel.mjs';const A=await auf(8194,{w:1000,h:560});const p=await A.neu('Leif',false);let n=0;const e=f=>p.evaluate(f),bild=async()=>{await e(()=>{lauf(.1);for(let i=0;i<2;i++)zeig()});await p.screenshot({path:`/tmp/k${n++}.png`,timeout:60000})};
await e(async()=>{window.B=await import('/js/bahn.js');window.L=await import('/js/land.js');window.tag=()=>{const h=((HA.uhr/1500*24)+15.5)%24;HA.uhrV=(HA.uhrV||0)+((12-h+24)%24)/24*1500;HA.schritt(.01)};HA.me.geld=100;HA.dichte=0;HA.me.schutz=1e9;tag();window.bis=(f,m=600)=>{let s=0;while(!f()&&s<m){lauf(.25);s+=.25}return s}});
console.log('Umlauf',await e(()=>[B.UMLAUF|0,B.ZUEGE.map(z=>[z.s|0,z.dir,z.v|0,z.halt])]));
await e(()=>{const o=HA.W.bhf.find(b=>b.n=="Marienthal"),m=HA.me;m.x=o.x;m.z=o.z;m.y=.95});
console.log('warten',await e(()=>{const s=bis(()=>B.ZUEGE.some(z=>z.halt==4&&z.auf>.8));const z=B.ZUEGE.find(z=>z.halt==4);window.Z=z;const g=L.gleisP(z.s),o=z.dir*3.9;const m=HA.me;m.x=g.x-g.dz*z.dir*5.2;m.z=g.z+g.dx*z.dir*5.2;m.y=.95;HA.cam.yaw=Math.atan2(g.dz*z.dir,-g.dx*z.dir)+.9;HA.cam.pitch=-.05;lauf(.1);return[s,z.dir,HA.ang?.t,m.y]}));await bild();
console.log('ein',await e(()=>{HA.ang.f();lauf(.1);return[!!HA.me.fahrt,HA.ang?.t,HA.me.geld]}));await e(()=>lauf(28));await bild();
console.log('fahrt',await e(()=>[Z.v|0,HA.ang?.t]));console.log('an',await e(()=>{const s=bis(()=>Z.halt>=0&&Z.auf>.8);const t=HA.ang?.t;HA.ang.f();lauf(1);const m=HA.me;return[s,t,m.x|0,m.z|0,m.y,!!m.fahrt]}));await bild();
// Übergang
await e(()=>{HA.dichte=22;const u=L.UEB[0],m=HA.me;m.x=u.x-14;m.z=u.z+16;m.y=.2;HA.cam.yaw=Math.atan2(14,-12);HA.cam.pitch=-.05});
console.log('Übergang',await e(()=>{const u=L.UEB[0],R=[];bis(()=>!u.zu,200);let ww=0;const s=bis(()=>u.zu&&B.ZUEGE.some(z=>Math.abs(z.s-u.s)<45&&z.v>4),300);const c=[...HA.cars.values()].filter(c=>Math.hypot(c.x-u.x,c.z-u.z)<60);return[s,'Autos nah',c.map(c=>[Math.hypot(c.x-u.x,c.z-u.z)|0,Math.hypot(c.vx,c.vz).toFixed(1),c.hp|0])]}));await bild();
console.log('Dauer',await e(()=>{let t=0,z=0,k=0,tot=0;const u=L.UEB[0];for(let i=0;i<1200;i++){lauf(.25);if(u.zu)z++;for(const c of HA.cars.values())if(c.zugT&&!c.q){c.q=1;k++}}return['zu %',z/12,'Autos vom Zug erfasst',k]}));
// Auto auf Gleis
console.log('Crash',await e(()=>{HA.dichte=0;HA.me.schutz=0;HA.me.hp=100;const z=B.ZUEGE[0];bis(()=>z.v>30);const g=L.gleisP(z.s+z.dir*90,z.dir*2.2);const m=HA.me;m.x=g.x;m.z=g.z;m.y=.3;lauf(4);return[m.tot>0,document.getElementById('mel').textContent]}));
await A.ende();
