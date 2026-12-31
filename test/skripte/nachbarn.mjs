// Zwei Leute mit demselben Haus im selben Raum: jeder bekommt sein eigenes, Türen und Garage sieht der andere mit: nachbarn.mjs [bild]
import {mehr,warte} from '../mehr.mjs';const M=await mehr(8232),{pr}=M,bild=process.argv.includes('bild');
const st=g=>({geld:9000,stat:{jobs:0,rennen:0,autos:['limousine','sport','coupe'],haus:{id:'reihe',g,kasse:0,hat:['aqua'],deko:{0:'aqua'}}}});
const a=await M.neu('Leif',st(['sport'])),b=await M.neu('Mia',st(['coupe']),bild);await warte(2500);
await warte(4500);const wo=p=>p.evaluate(()=>H.eigenesHaus()?.ort),A=await wo(a),B=await wo(b);pr('verschiedene Häuser',A=='Weidental'&&B!=A,A+' / '+B);pr('Mia weiß Bescheid',await b.evaluate(()=>MELD.some(m=>/Zuhause steht hier/.test(m))),await b.evaluate(()=>MELD.at(-1)));
pr('Leif sieht Mias Haus',await a.evaluate(()=>[...G.spieler.values()][0].haus?.h?.ort)==B);pr('Karte',await b.evaluate(()=>G.haeuser().some(h=>h.n=='Zuhause von Leif')));
// Leif geht heim, Mia steht vor seiner Tür
await a.evaluate(()=>{const q=G.heim();steh(q.x,q.z-1)});await b.evaluate(async()=>{const h=H.HAEUSER.find(h=>h.ort=='Weidental');(await import('/js/neuland.js')).neuSofort(h.x,h.z);const q=H.heim(h);steh(q.x+1.5,q.z+4)});await warte(2500);
const tuer=()=>b.evaluate(()=>{const h=H.HAEUSER.find(h=>h.ort=='Weidental');return[+h.auf.toFixed(1),+h.tor.toFixed(1),h.kh?.y0]});let t=await tuer();pr('Mia sieht die Tür aufgehen und kann rein',t[0]>.8&&t[2]<0,t.join());
if(bild){await b.evaluate(()=>{const h=H.HAEUSER.find(h=>h.ort=='Weidental');G.uhrV=(G.uhrV||0)+((13-(G.stunde||13)+24)%24)/24*1500;steh(h.x+6,h.z+22);G.cam.yaw=Math.PI+.25;G.cam.pitch=-.1});await a.evaluate(()=>{const h=H.eigenesHaus();steh(h.x+h.gx,h.z+9)});await warte(2500);await b.evaluate(()=>{HALT=1;for(let i=0;i<4;i++)G.bild(.03)});await b.screenshot({path:'/tmp/nb.png',timeout:90000});await b.evaluate(()=>{HALT=0})}
await a.evaluate(()=>steh(0,20));await b.evaluate(()=>{const h=H.HAEUSER.find(h=>h.ort=='Weidental'),q=H.heim(h);steh(q.x,q.z-1)});await warte(2500);t=await tuer();pr('Tür zu, wenn Leif weg ist',t[0]<.1&&t[2]==0,t.join());
pr('Klingeln statt Kaufen',await b.evaluate(()=>/klingeln/.test(G.ang?.t)),await b.evaluate(()=>G.ang?.t));
await a.evaluate(()=>{const h=H.eigenesHaus();steh(h.x+h.hx,h.z-3)});await warte(1500);await b.evaluate(()=>G.ang?.f());await warte(1500);pr('Leif ist da und macht auf',(await tuer())[0]>.8,await a.evaluate(()=>NACH.join(' · ')));
pr('Mias Garage in Leifs Spiel',await a.evaluate(()=>[...G.spieler.values()][0].haus.g.map(q=>q.k).join())=='coupe');
await M.ende();
