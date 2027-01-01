// Zwei Spieler: fragen, ablehnen/nicht reagieren, erlauben, mitfahren, aussteigen, absetzen, Fahrer steigt aus. Zweites Argument: kinder
const W=process.cwd();const {start}=await import(W+'/test/server.mjs'),{browser}=await import(W+'/test/browser.mjs');
const kind=process.argv[2]=='kinder';const s=await start(8317),b=await browser(),P=[],F=[];
const neu=async n=>{const p=await(await b.newContext({viewport:{width:800,height:500}})).newPage();p.on('pageerror',e=>F.push(n+': '+e.stack.slice(0,400)));await p.route(/googleapis|gstatic/,r=>r.abort());
  await p.goto('http://localhost:8317/'+(kind?'?kinder':'')+'#probe-1');await p.waitForFunction(()=>window.HA&&!document.getElementById('solo').disabled,null,{timeout:150000});
  if(!kind)await p.evaluate(async()=>{(await import('/js/sperre.js')).merkeFrei('a'.repeat(64));document.getElementById('kindan').checked=false});
  await p.evaluate(()=>{HA.testStop=true;HA.testNetz=1});await p.fill('#name',n);await p.evaluate(()=>HA.starte(true));
  await p.evaluate(()=>{HA.ohneLock=true;HA.pause=false;document.getElementById('pause').hidden=true;window.MELD=[];const m=HA.hud.meldung;HA.hud.meldung=(a,b,c)=>{MELD.push(a);m(a,b,c)};let l=performance.now();setInterval(()=>{const j=performance.now(),dt=Math.min(.06,(j-l)/1000);l=j;if(dt>0)HA.schritt(dt)},30)});P.push(p);return p};
const a=await neu('Leif'),c=await neu('Mia'),warte=ms=>new Promise(r=>setTimeout(r,ms));await warte(2500);
const ang=p=>p.evaluate(async()=>{const J=await import('/js/jobs.js'),x=J.angebot();return x?x.t+(x.t2?' | '+x.t2:''):null}),druck=(p,code)=>p.evaluate(code=>{dispatchEvent(new KeyboardEvent('keydown',{code}));dispatchEvent(new KeyboardEvent('keyup',{code}))},code),
  zeig=async(n,p)=>console.log(n,JSON.stringify(await p.evaluate(()=>({kind:!!HA.kind,fahrt:HA.me.fahrt?.p??null,x:+HA.me.x.toFixed(1),z:+HA.me.z.toFixed(1),meld:MELD.splice(0),mit:[...HA.spieler.values()].map(s=>s.mit?.p??null)}))),'Angebot:',await ang(p));
await a.evaluate(()=>{const c=[...HA.cars.values()].find(c=>c.own&&c.meins);c.drv={t:'me'};HA.me.car=c});await warte(1200);
const hin=()=>c.evaluate(()=>{const s=[...HA.spieler.values()][0],k=HA.cars.get(s.car);HA.me.car=null;HA.me.x=k.x+Math.cos(k.h)*1.7;HA.me.z=k.z-Math.sin(k.h)*1.7;HA.me.y=k.y||0});
await hin();await warte(300);await zeig('vor der Frage',c);
await druck(c,'KeyE');await warte(700);await zeig('Fahrer gefragt',a);await warte(13500);await zeig('ohne Antwort',c);
await hin();await druck(c,'KeyE');await warte(900);await druck(a,'KeyE');await warte(1500);await zeig('erlaubt, Mitfahrer',c);await zeig('erlaubt, Fahrer',a);
await a.evaluate(()=>HA.T.add('KeyW'));await warte(3000);await a.evaluate(()=>{HA.T.delete('KeyW')});await warte(1500);await zeig('nach Fahrt, Mitfahrer',c);await zeig('nach Fahrt, Fahrer',a);
await a.evaluate(()=>{HA.cam.mode=1;HA.cam.yaw=HA.me.car.h+2.6;HA.cam.ruhe=HA.t});await warte(900);await a.screenshot({path:'/tmp/fahrer.png'});await c.screenshot({path:'/tmp/mit.png'});
await a.evaluate(()=>{HA.me.car.vx=HA.me.car.vz=0});await warte(800);await druck(c,'KeyF');await warte(1200);await zeig('selbst ausgestiegen',c);await zeig('Fahrer danach',a);
await hin();await druck(c,'KeyE');await warte(900);await druck(a,'KeyE');await warte(1500);await a.evaluate(async()=>(await import('/js/handy.js')).handy('online'));await warte(300);await a.click('[id^=mw-]');await warte(1200);await zeig('abgesetzt',c);await a.evaluate(()=>HA.hud.zu());
await hin();await druck(c,'KeyE');await warte(900);await druck(a,'KeyE');await warte(1500);await druck(a,'KeyF');await warte(2000);await zeig('Fahrer steigt aus',c);
console.log(F.length?F.slice(0,5):'keine Fehler');await b.close();process.exit(0);
