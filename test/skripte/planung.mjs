// Geplante Raubzüge und Schatzsuchen vollständig: planung.mjs [kinder] [bild]
import {auf} from '../spiel.mjs';import {SPIELER} from './spielauto.mjs';const kind=process.argv.includes('kinder'),A=await auf(8207,{w:1100,h:620}),p=await A.neu('Leif',false),e=(f,a)=>p.evaluate(f,a);await e(SPIELER);
await e(async k=>{window.PL=await import('/js/planung.js');window.H=await import('/js/handy.js');if(k)(await import('/js/kinder.js')).aktiviere();lauf(1);window.tipp=async(...ids)=>{G.hud.zu();H.handy('coups');for(const i of ids){const b=document.getElementById(i);if(!b)return i+' fehlt';if(b.disabled)return i+' gesperrt: '+b.textContent;b.click()}return'ok'}},kind);
const n=4;for(let i=0;i<n;i++)for(const art of kind?['los']:i<2?['leise','laut']:[i&1?'laut':'leise']){const r=await e(async([i,art])=>{const z=PL.ZIELE()[i],m=G.me;(m.stat.plan??={});delete m.stat.plan[z.k];const O=[];const g0=m.geld;let r;
    r=await tipp('coup-'+z.k,'pl-sp');O.push('spähen '+(r=='ok'?await spielDurch():r));r=await tipp('coup-'+z.k,'pl-wg');O.push('Wagen '+(r=='ok'?await spielDurch():r));
    for(const q of['fahrer','technik','stark']){r=await tipp('coup-'+z.k,'pl-'+q,`tm-${q}-1`);if(r!='ok')O.push(r)}G.hud.zu();PO.fahndungWeg();if(m.car){m.car.drv=null;m.car=null}
    const g1=m.geld;r=await tipp('coup-'+z.k,'pl-'+art);O.push(art+' '+(r=='ok'?await spielDurch(900):r));G.hud.zu();PO.fahndungWeg();return`${z.n}: ${O.join(', ')}, Lohn ${m.geld-g1} $`},[i,art]);console.log(r)}
if(process.argv.includes('bild')){await e(()=>{G.me.stat.plan={};H.handy('coups');document.getElementById(kind()?'coup-pirat':'coup-kunst')?.click();function kind(){return G.kind}zeig()});await p.waitForTimeout(700);await p.screenshot({path:'/tmp/coup.png',timeout:90000})}
await A.ende();
