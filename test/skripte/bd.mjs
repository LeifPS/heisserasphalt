import {auf} from '../spiel.mjs';const A=await auf(8193,{w:1000,h:560});const p=await A.neu('Leif',false);const e=f=>p.evaluate(f);
await e(async()=>{window.U=await import('/js/bus.js');HA.dichte=8;HA.me.schutz=1e9;const h=HA.W.halte.find(h=>h.n=='Stadtbank'),m=HA.me;m.x=h.sx+h.dx*2;m.z=h.sz+h.dz*2;m.y=.15;window.h=h});
for(let k=0;k<14;k++)console.log(JSON.stringify(await e(()=>{lauf(12);const o=[];for(const c of HA.cars.values())if(c.kind=='bus'){const q=c.ai?.pfad?.[0]||{};o.push([c.id,c.own,c.x|0,c.z|0,Math.hypot(c.vx,c.vz).toFixed(1),c.hp|0,'idx',c.ai?.idx,'ziel',q.x|0,q.z|0,q.bus??'','st',(c.ai?.steh||0).toFixed(0),'blk',(c.ai?.blk||0).toFixed(0),'d',Math.hypot(c.x-h.x,c.z-h.z)|0])}return o})));
await A.ende();
