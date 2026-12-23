// Schreibt alle größeren festen Hindernisse als JSON (für die Trassensuche der Bahn)
import {auf} from '../spiel.mjs';import {writeFileSync} from 'node:fs';const A=await auf(8197,{w:400,h:300});const p=await A.neu('Leif',false);
const r=await p.evaluate(async()=>{const w=await import('/js/world.js'),S=new Set(),R=[];for(let x=-6700;x<-300;x+=12)for(let z=-7900;z<6000;z+=12)for(const c of w.nah(x,z))if(!S.has(c)){S.add(c);if((c.x1-c.x0>3||c.z1-c.z0>3)&&c.y1>.5)R.push([c.x0,c.z0,c.x1,c.z1].map(Math.round))}return R});
writeFileSync('/tmp/kol.json',JSON.stringify(r));console.log(r.length);await A.ende();
