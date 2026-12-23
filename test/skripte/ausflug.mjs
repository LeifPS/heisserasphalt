// Fahrten im neuen Land im Browser: Gondel, Ski, Achterbahn, Riesenrad, Safari, Lava, Tod während der Fahrt
import {auf} from '../spiel.mjs';const A=await auf(8198,{w:500,h:300});const p=await A.neu('Leif',false);
console.log(await p.evaluate(async()=>{const N=await import('/js/neuland.js'),{W}=await import('/js/world.js'),{neuAngebot}=await import('/js/neuleben.js'),{angebot}=await import('/js/jobs.js'),m=HA.me,R=[];m.geld=500;m.schutz=1e9;const geh=(o,dx=0,dz=0)=>{m.fahrt=null;m.car=null;m.x=o.x+dx;m.z=o.z+dz;N.neuSofort(m.x,m.z);m.y=(o.y??.15)+.05;m.vy=0;lauf(.3)},an=()=>{const a=angebot();a?.f?.();a?.f2?.();return a?.t};
  const fahr=(n,max)=>{let t=0,my=m.y;while(m.fahrt&&t<max){lauf(1,1/20);t++;my=Math.max(my,m.y);if(m.fahrt&&!isFinite(m.x))return R.push(n+' NaN')}R.push(`${n}: ${t} s, höchstens ${my|0} m, Ende ${m.x|0},${m.y.toFixed(1)},${m.z|0} ${m.fahrt?'noch drin':'ausgestiegen'} hp ${m.hp|0} Geld ${m.geld|0}`)};
  geh(W.orte.skiTal);R.push(an());fahr('Gondel hoch',80);R.push(an());fahr('Ski',120);
  geh(W.orte.skiGipfel);
  geh(W.orte.achterbahn);R.push(an());fahr('Achterbahn',100);geh(W.orte.riesenrad);R.push(an());fahr('Riesenrad',100);geh({x:-5080,z:4254});R.push(an());fahr('Safari',130);
  geh(W.orte.achterbahn);R.push(an());lauf(8);HA.ichSchaden?.(1e4,'Test');m.schutz=0;HA.ichSchaden?.(1e4,'Test');lauf(12);R.push(`Tod in der Bahn: tot ${m.tot} Fahrt ${!!m.fahrt} bei ${m.x|0},${m.z|0}`);
  m.schutz=0;geh({x:-5420,z:5190,y:120});m.y=130;const h=m.hp;lauf(4);R.push(`Lava: hp ${h|0} -> ${m.hp|0} tot ${m.tot}`);return R.join('\n')}));await A.ende();
