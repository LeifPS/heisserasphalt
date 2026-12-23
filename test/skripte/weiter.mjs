// Neu laden = weitermachen: Ort, Wagen, Sterne, Modi getrennt, kaputte Einträge, direkter Weiterlauf, Sperre
import {start,testCodes} from '../server.mjs';import {browser} from '../browser.mjs';import {schluessel} from '../../public/js/sperre.js';import {createHash} from 'node:crypto';
const K=await schluessel('weiter-test-1');testCodes.push({n:'T',h:createHash('sha256').update(K).digest('hex')});
const PORT=8261,s=await start(PORT),b=await browser(),F=[],n=[],pr=(t,x)=>{n.push(!!x);console.log((x?'ok   ':'FALSCH ')+t)};
const c=await b.newContext({viewport:{width:480,height:300}}),p=await c.newPage();p.on('pageerror',e=>F.push(e.message.slice(0,200)));await p.route(/googleapis|gstatic/,r=>r.abort());
const fertig=async()=>{await p.waitForFunction(()=>window.HA?.hud&&!document.getElementById('solo').disabled,null,{timeout:90000});await p.waitForFunction(()=>!document.getElementById('vor')||document.getElementById('vor').classList.contains('weg'),null,{timeout:60000});await p.evaluate(()=>{HA.testStop=true})};
const neu=async()=>{await p.reload();await fertig()},laeuft=()=>p.evaluate(()=>document.getElementById('start').hidden);
const lage=()=>p.evaluate(()=>{const G=HA,m=G.me,c=m.car;return{x:m.x,y:m.y,z:m.z,sterne:G.sterne,kind:!!G.kind,ton:!!G.ton,geld:m.geld,uhr:G.uhr,marke:G.marke?.n,hp:m.hp,waffe:m.waffe,haft:!!G.haft,auto:c&&{k:c.kind,co:c.color,kz:c.kz,hp:c.hp/c.max,tank:c.tank,m:c.tu?.m,e:c.eigen,g:!!c.geklaut,b:c.dm?.b.length,z:c.z,x:c.x},n:G.cars.size,gr:(localStorage.getItem('ha-'+(G.kind?'k-':'')+'weiter')||'').length}});
const lauf=t=>p.evaluate(t=>{for(let i=0;i<t*20;i++)HA.schritt(.05)},t),nah=(a,x,z,d=3)=>Math.hypot(a.x-x,a.z-z)<d;
// schreibt einen Eintrag, ohne dass die Seite ihn beim Verlassen überschreibt (sichere() erkennt die Änderung)
const setze=async(k,v)=>{await p.evaluate(([k,v])=>localStorage.setItem(k,v),[k,typeof v=='string'?v:JSON.stringify(v)]);await neu()};
await p.goto(`http://localhost:${PORT}/`);await fertig();pr('Neustart: Startseite da',!await laeuft());
await p.evaluate(async K=>{await(await import('/js/sperre.js')).merkeFrei(K);document.getElementById('kindan').checked=false;await HA.starte(false)},K);await lauf(.3);let a=await lage();
pr('ohne Spielstand am Startplatz, normal, Meridian da',!a.kind&&!a.auto&&await p.evaluate(()=>{const o=HA.W.orte.spawn;return Math.hypot(HA.me.x-o.x,HA.me.z-o.z)<3&&[...HA.cars.values()].some(c=>c.eigen&&c.kind=='limousine')}));
const heil=()=>p.evaluate(async()=>{const{stoss,strahl,boden}=await import('/js/world.js'),{tiefe}=await import('/js/boote.js'),m=HA.me;let w=0;if(!m.car)stoss(m.x,m.z,.2,m.y+.05,()=>w=1);return!w&&tiefe(m.x,m.z)<.6&&Math.abs(boden(m.x,m.z,m.y)-m.y)<1.5});
const E=(x,y,z,o={})=>({v:1,p:[x,y,z,0],c:[0,0,0],hp:90,we:0,w:'faust',u:100,...o});
// Aufruf: ohne Zusatz alles, mit 1 oder 2 nur diese Hälfte (jedes Neuladen dauert ohne GPU rund 10 s)
const teil=process.argv[2];if(teil!='2'){
// zu Fuß in Fernwest
const w=await p.evaluate(async()=>{const L=await import('/js/land.js'),N=await import('/js/neuland.js'),k=L.KA.find(k=>k.typ=='land'&&k.p.some(q=>q[0]<-7200)),q=k.p.find(q=>q[0]<-7200);const m=HA.me;m.x=q[0];m.z=q[1];N.neuSofort(m.x,m.z);const{boden}=await import('/js/world.js');m.y=boden(m.x,m.z,boden(m.x,m.z)+.5);m.hp=61;HA.gibWaffe('pistole',30);m.waffe='pistole';HA.geld(777);HA.marke={x:-7000,z:100,r:5,n:'Zielort'};HA.uhrB=5000;for(let i=0;i<5;i++)HA.schritt(.02);return[m.x,m.z,m.geld,m.y]});
await neu();await lauf(1);a=await lage();pr('Fernwest zu Fuß: '+[a.x,a.y,a.z].map(v=>v.toFixed(1)),nah(a,w[0],w[1],4)&&Math.abs(a.y-w[3])<1.5&&!a.auto);pr('lief ohne Startseite weiter, noch ohne Ton',await laeuft()&&!a.ton);pr('Geld, Leben, Waffe, Ziel, Uhr',a.geld==w[2]&&a.hp>=60&&a.waffe=='pistole'&&a.marke=='Zielort'&&Math.abs(a.uhr-5000)<30);
await p.evaluate(()=>{HA.testStop=true});await p.keyboard.press('KeyL');await p.waitForTimeout(200);pr('Ton nach der ersten Taste',(await lage()).ton);
// eigener getunter Wagen auf der Autobahn
const w2=await p.evaluate(async()=>{const L=await import('/js/land.js'),{neuesAuto}=await import('/js/physik.js'),{alsEigen}=await import('/js/tuning.js'),{delle}=await import('/js/schaeden.js'),{boden}=await import('/js/world.js');const m=HA.me,k=L.KA.filter(k=>k.typ=='bahn').sort((a,b)=>b.l-a.l)[0],i=k.p.length>>1,q=k.p[i],r=k.p[i+1],h=Math.atan2(r[0]-q[0],r[1]-q[1]),x=q[0]-Math.cos(h)*5,z=q[1]+Math.sin(h)*5;m.stat.autos=['limousine','sport'];m.stat.tuning={sport:{co:'#6a3fa0',m:3,r:2,p:1}};(await import('/js/neuland.js')).neuSofort(x,z);const y=L.fahrbahn(x,z,30)||boden(x,z);const c=alsEigen(neuesAuto({kind:'sport',x,y,z,h,extra:{meins:1}}));c.hp=c.max*.6;c.tank=.42;delle(c,.3,.6,c.L/2,.3,.8);delle(c,-c.W/2,.6,0,.2,.8);m.car=c;c.drv={t:'me'};m.x=x;m.z=z;m.y=y;for(let i=0;i<5;i++)HA.schritt(.02);return{x:m.x,z:m.z,kz:c.kz}});
await neu();a=await lage();pr('Autobahn im eigenen Wagen: '+JSON.stringify(a.auto),nah(a,w2.x,w2.z,4)&&a.auto?.k=='sport'&&a.auto.co=='#6a3fa0'&&a.auto.m==3&&a.auto.e&&Math.abs(a.auto.hp-.6)<.03&&Math.abs(a.auto.tank-.42)<.03&&a.auto.b==2);await lauf(2);const a2=await lage();pr('steht nach 2 s noch da',nah(a2,w2.x,w2.z,6)&&Math.abs(a2.y-a.y)<1);pr('Eintrag klein: '+a.gr,a.gr>100&&a.gr<4000);
// geklauter Wagen mit 2 Sternen in der Stadt, laufender Auftrag
const w3=await p.evaluate(async()=>{const{neuesAuto}=await import('/js/physik.js'),{gestohlen,kennzeichen}=await import('/js/fahndung.js');const m=HA.me;HA.cars.delete(m.car.id);for(const c of[...HA.cars.values()])if(Math.hypot(c.x+72-3,c.z-30)<15)HA.cars.delete(c.id);const c=neuesAuto({kind:'kombi',x:-69,z:30,h:0,extra:{meins:1}});gestohlen(c,'park');m.car=c;c.drv={t:'me'};m.x=c.x;m.z=c.z;m.y=0;HA.schritt(.02);HA.verbrechen(50,'Test',2,{laut:1});return{kz:kennzeichen(c),s:HA.sterne,x:m.x,z:m.z}});
await neu();a=await lage();pr(`geklaut mit ${w3.s} Sternen: `+JSON.stringify(a.auto),a.sterne==2&&w3.s==2&&a.auto?.k=='kombi'&&a.auto.g&&!a.auto.e&&a.auto.kz==w3.kz&&nah(a,w3.x,w3.z,4));await lauf(6);pr('Polizei kommt neu',await p.evaluate(()=>[...HA.cars.values()].some(c=>c.ai?.pol)));
// Mauer, Wasser, Zug, Hubschrauber, Boot
await p.evaluate(()=>{HA.sterne=0;HA.hitze=0});
const mau=await p.evaluate(()=>{const c=HA.W.col.find(c=>!c.o&&c.x1-c.x0>9&&c.z1-c.z0>9&&c.y1>9&&c.y0<1&&Math.abs(c.x0)<250&&Math.abs(c.z0)<250);return[(c.x0+c.x1)/2,(c.z0+c.z1)/2]});
await setze('ha-weiter',E(mau[0],.15,mau[1]));a=await lage();pr('Stelle in der Mauer → '+[a.x,a.z].map(v=>v.toFixed(0))+' statt '+mau.map(v=>v.toFixed(0)),await heil()&&nah(a,...mau,130)&&!nah(a,...mau,4));
await setze('ha-weiter',E(-3000,6,-300,{f:1}));a=await lage();pr('aus dem Zug an die nächste Straße: '+[a.x,a.y,a.z].map(v=>v.toFixed(0)),await heil()&&nah(a,-3000,-300,1500));
await setze('ha-weiter',E(-100,80,100,{f:1,i:1,a:{k:'helizivil',p:[-100,80,100,0],co:'#d8442a',hp:.9}}));a=await lage();pr('Hubschrauber steht am Boden, y='+a.y.toFixed(1),a.auto?.k=='helizivil'&&a.y<3);
const see=await p.evaluate(async()=>{const{tiefe}=await import('/js/boote.js');for(let x=300;x<900;x+=5)if(tiefe(x,0)>1.5&&tiefe(x+20,0)>1.5)return x+10});
await setze('ha-weiter',E(see,-.7,0,{i:1,a:{k:'schnellboot',p:[see,-.75,0,0],co:'#c8342c',hp:1}}));await lauf(1);a=await lage();pr('Boot auf dem Wasser',a.auto?.k=='schnellboot'&&nah(a,see,0,8)&&Math.abs(a.y+.75)<1);
await setze('ha-weiter',E(see+50,-1.5,0,{f:1}));pr('Schwimmer an Land oder am Startplatz',await heil());
}if(teil!='1'){
// Kindermodus getrennt
await setze('ha-weiter',E(-69,0,30));const nor=await lage();await p.evaluate(()=>sessionStorage.clear());await neu();pr('ohne Merker: Startseite',!await laeuft());
await p.evaluate(async()=>{document.getElementById('kindan').checked=true;await HA.starte(false)});a=await lage();const sp=await p.evaluate(()=>{const o=HA.W.orte.spawn;return[o.x,o.z]});pr('Kindermodus startet eigen am Startplatz',a.kind&&nah(a,...sp,3));
await p.evaluate(()=>{HA.me.x=75;HA.me.z=110;HA.me.y=0;HA.schritt(.02)});a=await lage();await neu();const k2=await lage();pr('Kindermodus läuft weiter',k2.kind&&await laeuft()&&nah(k2,a.x,a.z,4));pr('normaler Eintrag unberührt',await p.evaluate(()=>JSON.parse(localStorage.getItem('ha-weiter')).p[0])<-60&&nah(nor,-69,30,5));
// Normales Spiel, Freigabe weg
await p.evaluate(()=>{sessionStorage.setItem('ha-lauf','{"o":false,"r":"","k":false}')});await neu();pr('mit Freigabe: normales Spiel läuft weiter',!(await lage()).kind&&await laeuft());
testCodes.length=0;await neu();pr('Freigabe weg: Startseite im Kindermodus',!await laeuft()&&await p.evaluate(()=>document.getElementById('kindan').checked));
await p.evaluate(()=>sessionStorage.setItem('ha-lauf','{"o":false,"r":"","k":true}'));
// kaputte Einträge
for(const v of['{kaputt','null','[1,2]','{"v":1}','{"v":1,"p":[null,"a",1e99,0],"a":{"k":"__proto__"}}','{"v":1,"p":[1e7,0,0,0]}','{"v":1,"p":[-69,0,30,0],"i":1,"a":{"k":"constructor","p":[0,0,0,0]},"s":["x"],"m":[{}],"c":7,"st":4,"hp":"viel","w":"toString"}']){await setze('ha-k-weiter',v);a=await lage();await lauf(.2);pr('kaputt '+v.slice(0,34),await laeuft()&&Number.isFinite(a.x)&&Math.abs(a.x)<500&&await heil())}
// ersetzter Spielstand (Spielstand-Code) wird beim Verlassen nicht überschrieben
await setze('ha-k-geld',4321);pr('eingespielter Spielstand bleibt',(await lage()).geld==4321);
// festgenommen beim Neuladen → Haft
await setze('ha-k-weiter',E(-69,0,30,{tot:2,s:[2,50]}));pr('Festnahme überlebt Neuladen',(await lage()).haft);await p.evaluate(()=>{HA.me.stat.haft=0;HA.haft=null});await setze('ha-k-stat',{jobs:0,rennen:0});
await p.evaluate(()=>sessionStorage.clear());await neu();
// Online: derselbe Raum
await p.evaluate(async()=>{document.getElementById('raum').value='weiter';await HA.starte(true)});await p.evaluate(()=>{HA.me.x=75;HA.me.z=110;HA.schritt(.02)});await neu();pr('online im selben Raum weiter',await p.evaluate(()=>HA.netz?.raum=='kinder-weiter'&&HA.kind)&&nah(await lage(),75,110,6));
}
pr('keine Fehler '+F.join(' | '),!F.length);console.log(n.filter(x=>x).length+'/'+n.length);await b.close();process.exit(n.every(x=>x)?0:1);
