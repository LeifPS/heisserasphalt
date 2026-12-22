import {browser} from './browser.mjs';import {serve} from './serve.mjs';import fs from 'node:fs';
const s=await serve(new URL('../public',import.meta.url).pathname,8143),b=await browser(),p=await b.newPage();let schlecht=0;
p.on('pageerror',e=>{schlecht++;console.log('FEHLER',e.message)});
await p.route('**/radio.html',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync(new URL('./radio.html',import.meta.url),'utf8')}));
await p.goto('http://localhost:8143/radio.html');await p.waitForFunction(()=>window.bereit,null,{timeout:10000});
for(const [i,d] of [[0,10],[1,10],[2,10],[3,10],[4,10],...(process.argv[2]?[0,1,2,3].map(i=>[i,+process.argv[2]]):[])]){const m=await p.evaluate(([i,d])=>messe(i,d),[i,d]);const ok=!m.fehler&&!m.nan&&m.spitze<.35&&m.rms>.01&&m.stilleS<1;if(!ok)schlecht++;console.log(ok?'ok ':'!! ',d+'s',JSON.stringify(m))}
console.log('live:',await p.evaluate(()=>Promise.race([live(),new Promise(r=>setTimeout(()=>r('Zeitlimit'),4000))])));
await b.close();s.close();process.exit(schlecht?1:0);
