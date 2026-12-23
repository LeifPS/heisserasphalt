// Kindermodus: listet alles, was sichtbar bleibt und was wegfällt, und probiert die Grundregeln aus
import {start} from '../server.mjs';import {browser} from '../browser.mjs';
const s=await start(8250),b=await browser(),p=await(await b.newContext({viewport:{width:1100,height:640}})).newPage(),F=[];p.on('pageerror',e=>F.push(e.message.slice(0,300)));
await p.goto('http://localhost:8250/');await p.waitForFunction(()=>!document.getElementById('solo').disabled,null,{timeout:90000});await p.evaluate(()=>{localStorage.setItem('ha-geld','77777')});
await p.click('.kindl');await p.waitForTimeout(400);await p.screenshot({path:'/tmp/ki0.png'});
await p.evaluate(()=>{HA.testStop=1});await p.click('#solo');await p.waitForTimeout(300);
const e=(f,a)=>p.evaluate(f,a);
console.log(await e(async()=>{const G=HA,K=await import('/js/kinder.js'),A=await import('/js/karte.js'),J=await import('/js/jobs.js'),PH=await import('/js/physik.js'),N=await import('/js/neuland.js'),NA=await import('/js/neuauftrag.js'),WA=await import('/js/westauftrag.js'),W=(await import('/js/world.js')).W,KI=await import('/js/ki.js');const lauf=(t)=>{for(let i=0;i<t/.05;i++)G.schritt(.05)};lauf(1);const m=G.me,out=['Geld '+m.geld+', Kind '+G.kind];
const L=A.orte(1);const z={};for(const o of L)(z[o.art]??=new Set()).add(o.n);out.push('KARTE: '+Object.entries(z).map(([a,n])=>a+': '+[...n].slice(0,30).join(', ')).join('\n   '));
const alle=[...NA.NEU_AUFTRAEGE,...WA.WEST_AUFTRAEGE];out.push('AUFTRÄGE bleiben: '+alle.filter(o=>K.passt({q:o})).map(o=>o.n).join(', '));out.push('AUFTRÄGE weg: '+alle.filter(o=>!K.passt({q:o})).map(o=>o.n).join(', '));
// Angebote an allen Orten einsammeln
const T=new Set();let n=0;for(const o of L){if(o.art=='halt'||o.art=='foto')continue;m.x=o.x;m.z=o.z;m.y=.2;m.car=null;m.v=0;N.neuSofort(m.x,m.z);for(const[a,c]of[[0,0],[1.2,0],[-1.2,0],[0,1.4],[0,-1.4]]){m.x=o.x+a;m.z=o.z+c;const x=J.angebot();if(x)T.add(x.t.replace(/\d+/g,'#'))}if(++n>420)break}out.push('ANGEBOTE: '+[...T].join(' | '));
// Regeln
m.x=0;m.z=-20;m.y=.2;const pd=KI.neuerPed({x:3,z:-20,typ:'gang',waffe:'mp'});out.push('Bandenfigur wird '+pd.typ+', Waffe '+pd.waffe);G.pedSchaden(pd,500,'ich',9,0);out.push('Fußgänger nach Zusammenstoß: tot '+pd.tot+', Zustand '+pd.st);G.ichSchaden(500,'x');G.verbrechen(200,'x',5,{laut:1});G.sterne=3;lauf(.2);out.push('Spieler HP '+m.hp+', Sterne '+G.sterne+', Waffe '+m.waffe);
const c=PH.neuesAuto({kind:'kombi',x:0,z:-60,h:0,drv:{t:'me'}});m.car=c;for(let i=0;i<14;i++){G.t+=1.3;PH.aufprall(c,24,c.x,c.z+2)}const a=c.hp;PH.schaden(c,999,'ich');PH.boom(c.x,1,c.z,8,500,'ich');out.push('Auto nach 14 Crashs '+a.toFixed(0)+', nach 999 Schaden '+c.hp.toFixed(0)+', boomT '+(c.boomT||0));lauf(6);out.push('nach 6 s '+c.hp.toFixed(0)+', Beulen '+!!c.dm);
m.car=null;c.drv=null;const q=[...G.cars.values()].find(k=>k.frei);if(q){m.x=q.x+1.6;m.z=q.z;m.y=q.y;out.push('Geparktes Auto: '+J.angebot()?.t);J.angebot()?.f();lauf(2);out.push('drin: '+!!m.car+', Sterne '+G.sterne)}lauf(60);out.push('nach 1 Minute Sterne '+G.sterne+', Bewaffnete '+[...G.peds.values()].filter(p=>p.waffe).length);return out.join('\n')}));
await e(()=>{HA.kamT?.(.1);HA.bild(.05);HA.bild(.05)});await p.screenshot({path:'/tmp/ki1.png',timeout:90000});
console.log('Speicher',await e(()=>[localStorage['ha-geld'],localStorage['ha-k-geld'],localStorage['ha-kind']].join(' ')));console.log(F.length?F:'keine Fehler');await b.close();s.close();process.exit(0);
