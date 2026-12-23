const {auf}=await import('/home/claude/heisserasphalt/test/spiel.mjs');const A=await auf(8222,{w:900,h:560});const p=await A.neu('T',false);p.on('pageerror',e=>console.log('FEHLER',e.message.slice(0,400),(e.stack||'').split('\n').slice(1,4).join('|')));p.on('console',m=>/error|warn/.test(m.type())&&!/GPU|GL_/.test(m.text())&&console.log(m.text().slice(0,300)));
await p.evaluate(async()=>{window.WL=await import('/js/world.js');window.S=(await import('/js/state.js')).G;window.J=await import('/js/jobs.js');document.getElementById('hud').hidden=true;window.uhr=z=>{const h=((HA.uhr/1500*24)+15.5)%24;HA.uhrV=(HA.uhrV||0)+((z-h+24)%24)/24*1500};uhr(12);lauf(1);const E=HA.E,o=E.setCam.bind(E);window.V=null;E.setCam=(e,a,f,n)=>{if(!V)return o(e,a,f,n);o(V.e,V.a,1.1,.1);S.cam.x=V.e[0];S.cam.y=V.e[1];S.cam.z=V.e[2]};
window.ab=(e,a)=>{V=e&&{e:[860+e[0],e[1],-200+e[2]],a:[860+a[0],a[1],-200+a[2]]};HA.E.farT=-99;for(let i=0;i<3;i++)HA.bild(.016)};window.hin=(x,z)=>{S.me.x=860+x;S.me.z=-200+z;S.me.y=.2};
window.nutze=()=>{const a=J.angebot();if(!a)return 'nichts';a.f();return a.t}});
const shot=async n=>p.locator('#welt').screenshot({path:`/tmp/kn_${n}.png`,timeout:60000});
console.log('Verhaftung',await p.evaluate(()=>{const m=S.me;S.gibWaffe('pistole',40);m.waffe='faust';S.verbrechen(130,'Test',3,{laut:1});const s=S.sterne;S.verhaftet();lauf(12);return JSON.stringify({s,haft:S.haft&&{rest:S.haft.rest|0,w:Object.keys(S.haft.w)},x:m.x|0,z:m.z|0,tot:m.tot,sterne:S.sterne,waffen:Object.keys(m.waffen)})}));
await p.evaluate(()=>ab());await shot('zelle');
await p.evaluate(()=>{lauf(3);ab([-46,6,-33],[0,2.5,-33])});await shot('halle');
await p.evaluate(()=>{hin(0,0);lauf(2);ab([-100,55,70],[0,0,0])});await shot('luft');
await p.evaluate(()=>{ab([40,7,18],[-10,1,-8])});await shot('hof');
await p.evaluate(()=>{hin(30,-30);lauf(1);ab([17,3.6,-23],[36,.6,-40])});await shot('kantine');
await p.evaluate(()=>{hin(36,28);lauf(1);ab([22,3.6,20],[42,.6,38])});await shot('waesche');
// Rundgang: von der Zelle in den Hof laufen (Türen frei?)
console.log('Wege',await p.evaluate(()=>{const f=(a,b)=>{const m=S.me;hin(...a);let ok=true;const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.2);for(let i=0;i<=n;i++){const x=860+a[0]+(b[0]-a[0])*i/n,z=-200+a[1]+(b[1]-a[1])*i/n;WL.stoss(x,z,.32,.2,()=>ok=[(x-860).toFixed(1),(z+200).toFixed(1)])}return ok===true?'frei':'blockiert '+ok};const c=-50+4*6+2;return JSON.stringify({zelleHalle:f([c,-43],[c,-35]),halleHof:f([-16,-33+2.5],[-16,-15]),halleKantine:f([8,-34.8],[17,-34.8]),kantineHof:f([30,-24],[30,-15]),waesche:f([36,14],[36,25]),verwaltung:f([-36,14],[-36,25]),wand:f([c,-44],[c,-48]),alleeGitter:f([c,-49],[-48,-49]),gitter:f([-48,-49],[-48,-56]),tor:f([-55,0],[-70,0])})}));
// Treppe
console.log('Treppe',await p.evaluate(()=>{const m=S.me;hin(-48.4,-30);lauf(.2);S.cam.yaw=Math.PI;S.T.add('KeyW');lauf(5);S.T.delete('KeyW');return [m.x-860,m.y,m.z+200].map(v=>v.toFixed(1)).join()}));
// Arbeit
console.log('Arbeit',await p.evaluate(()=>{const r=S.haft.rest;hin(36,29);lauf(.3);const a=nutze();lauf(.3);return a+' '+(r|0)+'->'+(S.haft.rest|0)+' | nochmal: '+nutze()}));
// Fluchtweg Tunnel
console.log('Tunnel',await p.evaluate(()=>{const R=[],c=-24,m=S.me;S.haft.rest=280;for(const p of S.peds.values())if(p.typ=='waerter'&&!p.o.turm){p.liegt=S.t+200}hin(41,-42.0);lauf(.2);R.push(nutze());hin(c,-44.6);lauf(.2);for(let i=0;i<3;i++)R.push(nutze());hin(c,-49);lauf(.2);R.push('Zone '+(S.haft?1:0));hin(-48,-50.6);lauf(.2);R.push(nutze());hin(-48,-57);lauf(1);R.push('Alarm '+(S.haftSirene||0));return R.join(' / ')}));
await p.evaluate(()=>{uhr(0);lauf(.2);ab([-95,14,-20],[-55,2,5])});await shot('nacht');
console.log('Ueber Boot weg',await p.evaluate(()=>{const m=S.me;const L=WL.W.liegen.find(l=>l.n=='Felsgrund');m.x=L.ex+6;m.z=L.ez;m.y=.6;lauf(2);let c=[...S.cars.values()].filter(c=>['polizeiboot','schnellboot'].includes(c.kind)&&Math.hypot(c.x-m.x,c.z-m.z)<15);const k=c[0];if(!k)return 'kein Boot';m.x=k.x;m.z=k.z+(k.z>m.z?-1:1)*(k.W/2+.5);S.einsteigen?.(k);lauf(2.5);const r=k.kind+' drin '+(m.car==k);if(m.car){m.car.x-=120;lauf(1)}return r+' haft '+!!S.haft+' sterne '+S.sterne+' maske '+!!S.maske}));
// Absitzen
console.log('Absitzen',await p.evaluate(()=>{const m=S.me;m.car=null;S.sterne=0;S.hitze=0;S.haftStart(1,{});lauf(12);S.haft.rest=3;hin(0,0);lauf(5);const o=WL.W.orte.revier;return 'haft '+!!S.haft+' am Revier '+(Math.hypot(m.x-o.x,m.z-o.z)|0)+' m'}));
// Wachen fangen
console.log('Fangen',await p.evaluate(()=>{const m=S.me;S.haftStart(3,{});lauf(9);const r=S.haft.rest;hin(-55,-35);let t=0,al=0;hin(-56,5);S.haft.key=0;for(const p of S.peds.values())if(p.typ=='waerter')p.liegt=0;S.imKnast('x');const g=[...S.peds.values()].filter(p=>p.typ=='waerter').length;hin(-56,-30);while(t<60){lauf(1);t++;al=Math.max(al,S.haftSirene||0);if(S.haft.rest>r+5)break}return 'Wachen '+g+' Alarm '+al+' nach '+t+' s rest '+(S.haft.rest|0)+' vorher '+(r|0)}));
await A.ende();
