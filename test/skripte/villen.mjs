// Villenviertel Goldküste: Bilder /tmp/v_*.png, Wagen je Spieltag, Alarmanlage knacken
import {auf} from '../spiel.mjs';const A=await auf(8191,{w:1100,h:620}),p=await A.neu('Leif',false),e=(f,a)=>p.evaluate(f,a);p.on('console',m=>/Atlas|rror/.test(m.text())&&console.log(m.text()));
await e(async()=>{window.VI=await import('/js/villen.js');window.G=(await import('/js/state.js')).G;window.V=await import('/js/world.js');window.J=await import('/js/jobs.js');window.M=await import('/js/models.js');HA.me.schutz=1e9;const sc=HA.E.setCam.bind(HA.E);HA.E.setCam=(a,b,f,n)=>window.KAM?sc(KAM[0],KAM[1],1,n):sc(a,b,f,n);const h=((HA.uhr/1500*24)+15.5)%24;HA.uhrV=(HA.uhrV||0)+((13-h+24)%24)/24*1500;HA.schritt(.01)});
console.log(await e(()=>{const a=[0,0,0,0],t={},n=[0,0,0];for(let i=0;i<400;i++){const L=VI.topHeute(i);n[L.length]++;for(const[x,k]of L){a[x]++;t[k]=(t[k]||0)+1}}return JSON.stringify({haeuser:a,wagen:t,anzahl:n,atlas:M.UV._voll,heute:VI.topHeute(),park:V.W.park.filter(q=>q.villa).map(q=>[q.villa,q.fest,q.x|0,q.z|0])})}));
const P=await e(()=>V.W.park.filter(q=>q.villa).map(q=>[q.villa,q.fest,q.x,q.z,q.h]).filter((q,i)=>i%2==0));
const bild=async(n,K,m)=>{await e(([K,m])=>{KAM=K;HA.me.x=m[0];HA.me.z=m[1];HA.me.y=V.boden(...m);lauf(1.2)},[K,m]);await e(()=>{document.getElementById('hud').style.visibility='hidden';zeig();zeig()});await p.screenshot({path:`/tmp/v_${n}.png`,timeout:60000})};
await bild('luft',[[-640,95,1090],[-640,0,890]],[-640,930]);
for(const[n,,x,z]of P){const s=z<900?1:-1;await bild('haus'+n,[[x-s*11,4.5,z+s*27],[x-s*2,3,z-s*8]],[x-s*7,z+s*30])}
// Klauen und Einbruch prüft einbruch.mjs
await A.ende();
