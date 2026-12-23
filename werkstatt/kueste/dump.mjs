const R='/home/claude/heisserasphalt/public/js/';const L=await import(R+'land.js'),N=await import(R+'neugeo.js');const fs=await import('node:fs');
const P=[];for(const k of L.KA)k.p.forEach(p=>{if(!k.see||L.kueste(...p)<-70)P.push([...p,95])});for(const p of L.GL.p)P.push([...p,95]);
for(const v of L.VORORTE)for(let a=-1;a<=1.01;a+=.2)for(let b=-1;b<=1.01;b+=.2)P.push([v.x+a*v.ni*36,v.z+b*v.nj*36,100]);
for(const o of N.ORTE_SEHEN)P.push([o.x,o.z,o.r+60]);for(const s of L.SEEN)if(s.neu)P.push([s.x,s.z,s.r*1.3+75]);
// Brücken bleiben über Wasser: Punkte, die nass sein müssen
const S=[];for(const k of L.KA)if(k.see)k.p.forEach(p=>{if(L.kueste(...p)>10)S.push(p)});
const F=(f,x0,z0,x1,z1,m)=>{const nx=Math.round((x1-x0)/m)+1,nz=Math.round((z1-z0)/m)+1,A=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)A.push(+f(x0+i*m,z0+j*m).toFixed(1));return{x0,z0,m,nx,nz,A}};
const hohes=N.RASTER_NEU.map(g=>[g.x0,g.z0,g.x1,g.z1]);
fs.writeFileSync('/tmp/k.json',JSON.stringify({P,S,hohes,N:F(N.kuesteNeu,-6900,-8260,60,-2421,20),S_:F((x,z)=>N.kuesteNeu(x,z),-6900,1001,60,7141,20),W:F((x,z)=>N.kuesteWest(Math.min(x,-6541),z),-13000,-3400,-6600,3300,20)}));
