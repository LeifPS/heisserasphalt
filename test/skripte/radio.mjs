// Alle Sender durchschalten, Pegel am Ausgang messen, Club prüfen
const {auf}=await import('/home/claude/heisserasphalt/test/spiel.mjs');const A=await auf(8238,{w:300,h:200});const p=await A.neu('T',false);p.on('pageerror',e=>console.log('FEHLER',e.message.slice(0,300)));
await p.evaluate(async()=>{window.S=(await import('/js/state.js')).G;window.PH=await import('/js/physik.js');window.WL=await import('/js/world.js');S.me.schutz=1e9;lauf(1);await S.ton.ctx.resume();S.ton.mess.disconnect();window.an=S.ton.ctx.createAnalyser();an.fftSize=32768;S.ton.mess.connect(an);an.connect(S.ton.ctx.destination);window.peg=()=>{const b=new Float32Array(32768);an.getFloatTimeDomainData(b);let e=0,m=0;for(const x of b){e+=x*x;m=Math.max(m,Math.abs(x))}return (20*Math.log10(Math.sqrt(e/b.length)+1e-6)).toFixed(0)+' dB, Spitze '+m.toFixed(2)}});
for(let i=0;i<5;i++){await p.evaluate(i=>S.radio.setze(i),i);await p.waitForTimeout(2500);console.log(i,await p.evaluate(()=>peg()+' '+JSON.stringify(S.radio.stand)))}
await p.evaluate(()=>{for(const i of[0,1,0,3,1,2])S.radio.setze(i)});await p.waitForTimeout(3500);console.log('schnell',await p.evaluate(()=>peg()+' '+JSON.stringify(S.radio.stand)));
await p.evaluate(()=>S.radio.setze(-1));await p.waitForTimeout(1800);console.log('aus',await p.evaluate(()=>peg()+' '+JSON.stringify(S.radio.stand)));
for(const v of[.2,.9]){await p.evaluate(v=>S.radio.clubNaehe(v),v);await p.waitForTimeout(2500);console.log('Club',v,await p.evaluate(()=>peg()))}
await p.evaluate(()=>S.radio.clubNaehe(0));await p.waitForTimeout(1500);console.log('weg',await p.evaluate(()=>peg()+' '+JSON.stringify(S.radio.stand)));
// Im echten Ablauf: Auto, dann Taste N
console.log('Auto',await p.evaluate(async()=>{const c=PH.neuesAuto({kind:'sport',x:S.me.x,z:S.me.z,h:0,drv:{t:'me'}});S.me.car=c;HA.bild(.016);await new Promise(r=>setTimeout(r,2500));return peg()+' '+JSON.stringify(S.radio.stand)}));await p.keyboard.press('n');console.log('Taste N -> Sender',await p.evaluate(()=>S.sender));
await A.ende();
