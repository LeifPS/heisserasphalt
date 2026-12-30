// Spielstand zurücksetzen: Abfrage, Abbrechen, Löschen je Modus, Neuladen
import {start,testCodes} from '../server.mjs';import {browser} from '../browser.mjs';
const PORT=8331,s=await start(PORT),b=await browser(),F=[];let schlecht=0;const pr=(t,x)=>{if(!x)schlecht++;console.log((x?'ok   ':'FALSCH ')+t)};
const p=await(await b.newContext({viewport:{width:960,height:540}})).newPage();p.on('pageerror',e=>F.push(e.message.slice(0,300)));await p.route(/googleapis|gstatic/,r=>r.abort());
const fertig=async()=>{await p.waitForFunction(()=>window.HA?.hud&&!document.getElementById('solo').disabled,null,{timeout:120000});await p.evaluate(()=>{HA.testStop=true})};
const los=async kind=>{await p.evaluate(async k=>{if(!k)await(await import('/js/sperre.js')).merkeFrei('a'.repeat(64));document.getElementById('kindan').checked=k;document.getElementById('vor')?.remove();await HA.starte(false);HA.ohneLock=true},kind)};
const st=()=>p.evaluate(()=>Object.fromEntries(['geld','stat','weiter','waffen','k-geld','k-stat','laut','fotos'].map(k=>[k,localStorage.getItem('ha-'+k)])));
const fuelle=()=>p.evaluate(()=>{const m=HA.me;m.geld=77777;m.stat.siege=18;m.stat.peil=1;m.stat.autos=['limousine','obsidian'];localStorage.setItem('ha-laut','0.3');localStorage.setItem('ha-fotos','["x"]');dispatchEvent(new Event('pagehide'))});
const auf=()=>p.evaluate(()=>{dispatchEvent(new KeyboardEvent('keydown',{code:'KeyP',key:'p'}));if(document.getElementById('pause').hidden)document.exitPointerLock?.()});
const klick=i=>p.evaluate(i=>document.getElementById(i).click(),i),sicht=i=>p.evaluate(i=>!document.getElementById(i).hidden,i);
await p.goto(`http://localhost:${PORT}/`);await fertig();
await los(false);await fuelle();await p.reload();await fertig();await los(true);await fuelle();   // beide Modi gefüllt, Kindermodus läuft
let a=await st();pr('beide Modi gespeichert',a.geld=='77777'&&a['k-geld']=='77777');
await auf();if(!await sicht('pause'))await p.evaluate(()=>{document.getElementById('pause').hidden=false});pr('Pause offen, Frage zu',await sicht('pause')&&!await sicht('neufrage'));
await klick('leeren');pr('Frage offen, Knopf gesperrt',await sicht('neufrage')&&await p.evaluate(()=>document.getElementById('neuja').disabled));await p.screenshot({path:'/tmp/neu.png',timeout:90000});
await klick('neuja');await p.waitForTimeout(300);pr('gesperrter Knopf tut nichts',(await st())['k-geld']=='77777');
await klick('neunein');pr('Abbrechen schließt',!await sicht('neufrage'));
await klick('leeren');await p.waitForTimeout(4600);await p.screenshot({path:'/tmp/neu2.png',timeout:90000});await Promise.all([p.waitForNavigation({timeout:60000}),klick('neuja')]);await fertig();
a=await st();pr('Startseite nach dem Löschen',await sicht('start'));pr('Kindermodus leer',a['k-geld']=='3000'&&!/siege|peil|obsidian/.test(a['k-stat']));pr('Normaler Modus unberührt',a.geld=='77777'&&/obsidian/.test(a.stat));pr('Einstellungen und Fotos bleiben',a.laut=='0.3'&&a.fotos=='["x"]');
await los(true);pr('Kindermodus startet neu',await p.evaluate(()=>HA.me.geld==3000&&!HA.me.stat.siege&&!HA.me.stat.peil));
await p.reload();await fertig();if(!await p.evaluate(()=>document.getElementById('start').hidden))await los(false);else{await p.evaluate(()=>sessionStorage.clear());await p.goto(`http://localhost:${PORT}/?x`);await fertig();await los(false)}
pr('normaler Stand geladen',await p.evaluate(()=>!HA.kind&&HA.me.geld==77777));await klick('leeren');await p.waitForTimeout(4600);await Promise.all([p.waitForNavigation({timeout:60000}),klick('neuja')]);await fertig();a=await st();
pr('normaler Modus leer',a.geld=='150'&&!/siege|obsidian/.test(a.stat)&&a.waffen=='{"faust":{"mag":1,"res":0}}');await los(false);pr('startet mit 150 $',await p.evaluate(()=>HA.me.geld==150));
console.log(F.length?F:'keine Fehler',schlecht?schlecht+' FALSCH':'alles ok');await b.close();process.exit(schlecht?1:0);
