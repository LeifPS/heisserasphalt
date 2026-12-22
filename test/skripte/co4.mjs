import {auf} from '../spiel.mjs';const A=await auf(8196);const a=await A.neu('Leif',true),b=await A.neu('Mia',true);
const beide=async s=>{for(let i=0;i<s*5;i++){await Promise.all([a,b].map(p=>p.evaluate(()=>{HA.me.schutz=HA.t+999;lauf(.2)})));await new Promise(r=>setTimeout(r,15))}};
for(const p of[a,b])await p.evaluate(()=>{HA.dichte=.3;HA.me.geld=5000;window.hin=(o,dx=0,dz=0)=>{const m=HA.me;m.x=o.x+dx;m.z=o.z+dz;m.y=o.y??.2;m.car=null;lauf(.3)};window.tu=()=>{lauf(.05);const a=HA.ang;if(!a)return'nichts';if(a.start)a.start();a.f();return a.t}});
await beide(2);await a.evaluate(()=>{HA.me.stat.coup={codeB:1};hin(HA.W.orte.plan);tu();document.getElementById('kauf-c-bank').click();document.getElementById('kauf-los').click()});await b.evaluate(()=>hin(HA.W.orte.plan,3,3));await beide(1);
console.log('Mia',await b.evaluate(()=>[document.getElementById('mel').textContent,tu()]));await beide(1);console.log('Team',await a.evaluate(()=>[HA.job.team.size,document.getElementById('mel').textContent]),await b.evaluate(()=>document.getElementById('job').textContent));
await a.evaluate(()=>{hin(HA.W.orte.tresor)});await b.evaluate(()=>hin(HA.W.orte.tresor,1,0));await beide(1);console.log(await a.evaluate(()=>{const r=tu();hin(HA.W.orte.tresor);return[r,tu(),HA.job.ph]}));await beide(1.5);
console.log('Mia offen',await b.evaluate(()=>[HA.job.ph,HA.W.tresor.auf,HA.job.L.length,HA.W.tresor.kol.y0]));
for(let i=0;i<3;i++){await a.evaluate(i=>{hin(HA.W.orte['fach'+i]);tu()},i);await b.evaluate(i=>{hin(HA.W.orte['fach'+(5-i)]);tu()},i);await beide(.8)}
console.log('Beute',await a.evaluate(()=>[HA.job.bag,HA.job.weg.size,HA.job.ich]),await b.evaluate(()=>[HA.job.bag,HA.job.weg.size,HA.job.ich]));await beide(25);console.log('Sterne',await a.evaluate(()=>HA.sterne),await b.evaluate(()=>HA.sterne));
await a.evaluate(()=>hin(HA.W.orte.tresor,60,0));await beide(1);const g=[await a.evaluate(()=>HA.me.geld),await b.evaluate(()=>HA.me.geld)];await a.evaluate(()=>{hin(HA.ziel);HA.sterne=0;HA.hitze=0;lauf(.1)});await beide(1);
console.log('Lohn',await a.evaluate(()=>[HA.me.geld,!!HA.job]),await b.evaluate(()=>[HA.me.geld,!!HA.job,!!HA.maske]),g);await A.ende();
