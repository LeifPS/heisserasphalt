// Misst, wie stark Wagen beim Fahren nicken und wanken. Aufruf: federung.mjs [Wagen ...]
import {auf} from '../spiel.mjs';const A=await auf(8197,{w:300,h:200}),p=await A.neu('Leif',false);
for(const k of process.argv.length>2?process.argv.slice(2):['obsidian','hyper','nova','sport'])console.log(await p.evaluate(async k=>{
  const F=await import('/js/physik.js'),{CARS}=await import('/js/models.js'),{gefuehl}=await import('/js/kampf.js'),o=HA.W.orte.flughafen||HA.me;
  const c=F.neuesAuto({kind:k,x:o.x,z:o.z,h:0});c.drv={t:'me'};const dt=1/60,R={};
  // a: Gas, bremsen, rollen · b: Slalom. x0/z0 halten den Wagen auf ebenem Boden fest
  const lauf=(n,s,f)=>{let P=[],Q=[];for(let t=0;t<s;t+=dt){f(t);c.x=o.x;c.z=o.z;c.y=0;c.hp=c.max;F.fahre(c,dt);P.push(c.pitch);Q.push(c.roll)}
    const wende=L=>{let n=0,r=0;for(let i=1;i<L.length;i++){const d=Math.sign(L[i]-L[i-1]);if(d&&r&&d!=r)n++;if(d&&Math.abs(L[i]-L[i-1])>2e-5)r=d}return n},g=L=>+((Math.max(...L)-Math.min(...L))*57.3).toFixed(1);R[n]={nick:g(P),nickWenden:wende(P),wank:g(Q),wankWenden:wende(Q)}};
  lauf('gas',3,()=>{c.th=1;c.st=0});lauf('bremse',1.5,()=>{c.th=-1});lauf('auslauf',2,()=>{c.th=0});lauf('gas2',3,()=>{c.th=1});lauf('slalom',4,t=>{c.th=.6;c.st=Math.sin(t*4)>0?1:-1});
  HA.cars.delete(c.id);return k+' weich '+gefuehl(CARS[k]).weich.toFixed(2)+' '+JSON.stringify(R)},k));
await A.ende();
