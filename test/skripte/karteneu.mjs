// Karte des neuen Landes: ganz, Falkenstadt, Palmera
import {auf} from '../spiel.mjs';const A=await auf(8195,{w:1200,h:760});const p=await A.neu('Leif',false);const e=(f,a)=>p.evaluate(f,a);
await e(async()=>{window.N=await import('/js/neuland.js');window.B=await import('/js/bus.js');HA.schritt(.01);HA.hud.karteAuf()});
console.log(await e(()=>B.LINIEN.map(l=>`${l.nr}: ${l.L|0} m ${l.T|0} s ${l.n} Busse`).join('\n')));
const mal=()=>e(()=>{for(let i=0;i<90;i++)HA.hud.update(.05)});await mal();await e(()=>document.getElementById('kalles').click());await mal();await p.screenshot({path:'/tmp/ka0.png'});
for(const[i,x,z]of[[1,-2196,-4284],[2,-9740,-100]]){await e(([x,z])=>{HA.me.x=x;HA.me.z=z;N.neuSofort(x,z);HA.schritt(.01);document.getElementById('kich').click()},[x,z]);await mal();await p.screenshot({path:`/tmp/ka${i}.png`})}
await A.ende();
