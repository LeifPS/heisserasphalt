// Schrott bleibt Schrott: Rufen, Autohaus, Garage und Kontakte dürfen nichts umsonst heil machen: schrott.mjs [kinder]
import {auf} from '../spiel.mjs';const A=await auf(8231,{w:500,h:300}),p=await A.neu('Leif',false),kind=process.argv.includes('kinder');
const r=await p.evaluate(async kind=>{const G=HA,o=[],pr=(n,b,x='')=>o.push((b?'ok    ':'FALSCH ')+n+' '+x);if(kind)(await import('/js/kinder.js')).aktiviere();const T=await import('/js/tuning.js'),m=G.me;G.menge=G.dichte=0;m.geld=5000;m.stat.autos=['limousine','sport'];m.stat.letztes='sport';
  const mein=k=>[...G.cars.values()].filter(c=>c.eigen&&c.kind==k),klick=id=>{const a=G.hud.liste2().find(a=>a.id==id);if(!a)return null;m.geld-=a.p;a.f();return a},warte=()=>lauf(21);
  T.rufeAuto();let c=mein('sport')[0];pr('gerufen, heil',c&&c.hp==c.max);c.hp=c.max*.5;c.dm=null;(await import('/js/schaeden.js')).delle(c,0,.6,c.L/2,.4,1);lauf(1);warte();T.rufeAuto();c=mein('sport')[0];pr('halb kaputt bleibt halb kaputt',Math.abs(c.hp/c.max-.5)<.12&&!!c.dm,(c.hp/c.max).toFixed(2));
  // einsteigen, zu Schrott fahren, aussteigen, sofort rufen
  m.car=c;c.drv={t:'me'};lauf(.2);c.hp=0;c.wreck=1;c.wT=G.t;G.aussteigen();warte();T.rufeAuto();pr('Schrott: Menü statt neuem Wagen',G.menu=='laden'&&mein('sport').every(c=>c.wreck),G.hud.liste2().map(a=>a.id+':'+a.p).join());
  const g=m.geld;klick('s-heil');lauf(.6);c=mein('sport')[0];pr('nach dem Bezahlen heil',c&&!c.wreck&&c.hp==c.max&&m.geld<g&&mein('sport').length==1,g-m.geld+' $');
  c.hp=0;c.wreck=1;c.wT=G.t;lauf(.6);G.cars.delete(c.id);G.hud.zu();const L=T.AUTOS(()=>[m.x+6,m.z,0],1)().find(a=>a.id=='a-sport');pr('Werkstatt verlangt Reparatur',L.p>0&&/Schrott/.test(L.i),L.p+' '+L.i);
  T.schrottMenue('sport',T.rufeAuto);warte();T.schrottMenue('sport',T.rufeAuto);klick('s-alt');lauf(.6);pr('Meridian als Ersatz',mein('limousine').length==1&&T.schrott('sport'));
  m.geld=0;m.stat.kap.limousine=0;pr('Meridian ohne Geld umsonst',T.kosten('limousine')==0);m.stat.kap={sport:0};
  T.bringe('sport',m.x+9,m.z,0);lauf(1);pr('Leihwagen in Spielrunden repariert nichts',T.schrott('sport'));return o},kind);console.log(r.join('\n'));await A.ende();
