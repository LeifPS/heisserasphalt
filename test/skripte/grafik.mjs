// Grafikvergleich: Bilder /tmp/g_*.png bei verschiedenen Tageszeiten, trocken und nass
import {auf} from '../spiel.mjs';const A=await auf(8203,{w:1100,h:620}),p=await A.neu('Leif',false),e=(f,a)=>p.evaluate(f,a);
await e(async()=>{window.S=await import('/js/world.js');const V=await import('/js/effekte.js');HA.me.schutz=1e9;lauf(1);const sc=HA.E.setCam.bind(HA.E);HA.E.setCam=(a,b,f,n)=>window.KAM?sc(KAM[0],KAM[1],1,n):sc(a,b,f,n);
  window.uhr=(h,nass)=>{HA.schritt(.01);const T=1500;let best=null;for(let k=0;k<40;k++){const t=HA.uhr+k*T+((h-((HA.uhr/T*24)+15.5)%24+24)%24)/24*T,q=(t+240)%1300,n=q>900&&q<1100;if(n==!!nass&&(nass||q<700)){best=t;break}}HA.uhrV+=best-HA.uhr;HA.schritt(.01)};HA.E.eff.sofort();document.getElementById('hud').style.visibility='hidden'});
console.log(await e(()=>JSON.stringify(HA.E.eff.z)));
const NUR=process.argv[2];const sh=async(n,h,nass,x,z,K)=>{if(NUR&&!NUR.split(',').includes(n))return;await e(([h,nass,x,z,K])=>{HA.me.x=x;HA.me.z=z;HA.me.y=S.boden(x,z);uhr(h,nass);lauf(1.5);KAM=K;zeig();zeig();zeig()},[h,nass,x,z,K]);await p.screenshot({path:`/tmp/g_${n}.png`,timeout:90000})};
const k=await e(()=>[S.knoten(4),S.knoten(3)]);const[x,z]=k,st=[[x-2,1.9,z+20],[x+.5,3.2,z-20]];
await sh('mittag',12,0,x,z+14,st);await sh('abend',19,0,x,z+14,[[x+20,2.2,z+3],[x-20,4.5,z-3]]);await sh('nacht',23,0,x,z+14,st);await sh('regen',22.5,1,x,z+14,st);await sh('daemmer',20.2,0,x,z+14,st);
const s=await e(()=>[S.W.orte.steg.x,S.W.orte.steg.z]);await sh('meer2',19.4,0,s[0],s[1],[[s[0]+75,2.5,s[1]+12],[s[0],8,s[1]]]);await sh('meer',18.6,0,s[0],s[1],[[s[0]+75,2.5,s[1]+12],[s[0],8,s[1]]]);
await A.ende();
