// Start, Eingabe, Hauptschleife und Zeichnen
import {touchBild} from './touch.js';
import {aktiviere,kinderSchritt,erzwungen} from './kinder.js';import {rufeAuto,alsEigen,tuningSchritt,tuningNetz} from './tuning.js';import {frei as freigabe,merkeFrei,holeFrei,pruefe} from './sperre.js';
import {Engine,MB,M4,MAT} from './engine.js';
import {makeAtlas,CARS,WAFFEN} from './models.js';
import {initDraw,drawCar,drawPed,drawProp,drawPropM,drawWaffe,waffeAt,modell,FARBE} from './draw.js';
import {aussen,bauStadt,W,boden,frei,knoten,strahl,ortWahl} from './world.js';
import {G,cl,lerp,rnd,hyp,look,dist,TAU} from './state.js';
import {neuesAuto,autosSchritt,boom,vF} from './physik.js';
import {kiFahrer,pedSchritt,nachschub,ampel} from './ki.js';
import {polizeiSchritt} from './polizei.js';
import {neuerSpieler,spielerSchritt,kamera,projSchritt,aussteigen,nachladen,wechsel,fach,mausHoch,T,M,welt} from './spieler.js';
import {coupSchritt} from './coup.js';
import {seltenSchritt,seltenZeichne} from './seltenes.js';
import {wirkSchritt,wirkZeichne,nachtsicht} from './wirkung.js';
import {angebot,jobSchritt,jobWeg,ladenSchritt,JOBS} from './jobs.js';
import {macheHud} from './hud.js';
import {macheTon} from './ton.js';
import './fahrzeuge.js';
import './orte.js';
import './haeuser.js';import './laeden.js';
import './dorf.js';
import {bahnSchritt,bahnZeichne} from './bahn.js';
import {fortSchritt} from './gebiet.js';
import './umland.js';
import './westland.js';
import {bootSchritt,schwimmt} from './boote.js';
import {busSchritt,busZeichne} from './bus.js';
import {tafelnZeichne} from './tafeln.js';
import {ampelZeichne,blinkZeichne,blinkTaste,blinkSchritt} from './signale.js';
import {benzinSchritt} from './benzin.js';
import {schichtZeichne} from './schicht.js';
import {neuSchritt} from './neuland.js';
import {neuLebenSchritt,neuLebenZeichne} from './neuleben.js';
import {SEHEN_NORD} from './sehen_nord.js';
import {SEHEN_SUED} from './sehen_sued.js';
import {SEHEN_WEST1} from './sehen_west1.js';
import {SEHEN_WEST2} from './sehen_west2.js';
import './wegrand1.js';
import './wegrand2.js';
import './neuauftrag.js';import './villen.js';import './haus.js';
import './westauftrag.js';import './raub.js';
import {naviSchritt,naviZeichne,naviStimme} from './navi.js';
import {haftSchritt,haftZeichne} from './gefaengnis.js';
import {freizeitSchritt,freizeitZeichne} from './freizeit.js';
import {SPERREN} from './taktik.js';
import {kennzeichen} from './fahndung.js';
import {macheRadio,SENDER,TITEL} from './radio.js';
import {fliege,leuteSchritt,gangWut,geschSchritt,paketSchritt,blitzSchritt,wetter,dekoStart,dekoZeichne,GESCH} from './inhalt.js';
import {naturZeichne} from './natur.js';
import {verbinde,sende,mitspielerSchritt} from './netz.js';
import './erlebnis.js';import './wahrzeichen.js';import './tiere.js';import './ladenspiel.js';import './einsatz.js';import './stadtleben.js';import './jobs2.js';import './einbruch.js';import './trubel.js';import {szeneTasten} from './szene.js';import './story.js';import {handy} from './handy.js';import './banden.js';import './planung.js';import './luftwasser.js';import './leben.js';import './online.js';import './familie.js';import {sitzPlatz} from './mitfahren.js';import './famauftrag.js';import './peilsender.js';import './firma.js';import {deckung} from './kampf.js';import {stand as weiterStand,lade as weiterLade,laufMerken,laufDa} from './weiter.js';
const $=i=>document.getElementById(i),cv=$('welt');G.boom=boom;G.fliege=fliege;G.gangWut=gangWut;
const lies=(k,d)=>{try{return JSON.parse(localStorage.getItem('ha-'+k))??d}catch{return d}},ROH={},merke=(k,v)=>{try{localStorage.setItem('ha-'+k,ROH[k]=JSON.stringify(v))}catch{}};
// Alles speichern. Beim Verlassen nur, wenn niemand den Spielstand inzwischen ersetzt hat (Spielstand-Code, Hub), sonst wäre der neue gleich wieder weg
function sichere(ende){if(!laeuft)return;const v=G.kind?'k-':'';if(ende)try{for(const k of['geld','stat','weiter'])if(ROH[v+k]!=null&&localStorage.getItem('ha-'+v+k)!==ROH[v+k])return}catch{return}
  if(ende)G.famEnde?.();merke(v+'geld',G.me.geld);if(!G.kind)merke('waffen',G.me.waffen);merke(v+'stat',G.me.stat);try{merke(v+'weiter',weiterStand())}catch(e){console.warn(e)}}
addEventListener('pagehide',()=>sichere(1));document.addEventListener('visibilitychange',()=>{if(document.hidden)sichere(1)});
let E,wuerfel,ring,schein,ampelM,bereit=false,laeuft=false,letzte=0,tz=0;
const pause=ms=>new Promise(r=>setTimeout(r,ms)),lade=(p,t)=>{const v=$('vor');if(!v)return;v.style.setProperty('--p',p/100);$('vorz').textContent=p+' %';if(t)$('vort').textContent=t};
// Ladebildschirm weg: erst wenn dahinter schon ein fertiges Bild steht
const vorWeg=()=>{const v=$('vor');if(!v)return;v.classList.add('weg');setTimeout(()=>v.remove(),800)};
// Klare Meldung statt leerer Fläche. Kein automatischer Neuversuch: wiederholte Abstürze sperren WebGL im ganzen Browser.
function kaputt(t){laufMerken(null);$('vor')?.remove();G.testStop=true;$('start').hidden=false;$('hud').hidden=true;$('online').disabled=$('solo').disabled=true;$('fehler').textContent=t}
async function los(){cv.addEventListener('webglcontextlost',e=>{e.preventDefault();E?.eff.verloren();kaputt('Die Grafik ist abgestürzt, das Spiel wurde angehalten. Starte den Browser neu, bevor du es noch einmal versuchst.')});try{E=G.E=new Engine(cv,G.grafikHoch===true)}catch(e){console.error(e);kaputt(e.message=='WebGL2 fehlt'?'WebGL2 ist gerade nicht verfügbar. Starte den Browser neu und prüfe, ob die Hardwarebeschleunigung eingeschaltet ist.':'Grafikfehler: '+String(e.message).slice(0,300));throw e}
  const freiP=holeFrei();lade(12,'Schilder werden aufgehängt');await pause(60);E.setAtlas(makeAtlas());try{document.fonts?.ready}catch{}initDraw(E);lade(30,'Städte, Straßen und Schienen werden gebaut');await pause(60);bauStadt(E);lade(74,'Autos rollen aus der Werkstatt');await pause(60);for(const k of['sport','limousine','polizei','kleinwagen','suv']){modell(k);await pause(1)}lade(88,'Die Ampeln gehen an');await pause(30);await freiP;
  let b=new MB();b.box(0,0,0,1,1,1,'#ffffff',MAT.LEUCHT);wuerfel=E.mesh(b,{noShadow:1});b=new MB();for(let i=0;i<28;i++){const a=i/28*TAU,q=(i+1)/28*TAU;b.poly([[Math.cos(a),0,Math.sin(a)],[Math.cos(q),0,Math.sin(q)],[Math.cos(q),1,Math.sin(q)],[Math.cos(a),1,Math.sin(a)]],'#ffffff',MAT.LEUCHT)}ring=E.mesh(b,{noShadow:1});b=new MB();b.box(0,0,0,.16,.02,.09,'#7ac07a').box(0,.012,0,.1,.012,.06,'#d8f0c8');schein=E.mesh(b);
  dekoStart(E);neuerSpieler({geld:lies('geld',150),waffen:lies('waffen',{faust:{mag:1,res:0}}),waffe:'faust',stat:lies('stat',{jobs:0,rennen:0})});G.hud=macheHud();G.uhrD=Date.now()/1000%86400-performance.now()/1000;
  $('name').value=lies('name','')||'Gast '+(10+rnd(89)|0);G.empf=+lies('empf',1);$('empf').value=G.empf;$('lautst').value=lies('laut',.7);E.scale=lies('quali',Math.min(devicePixelRatio||1,G.touch?1:1.25));$('quali').value=E.scale;
  const r=location.hash.slice(1).toLowerCase();if(/^[a-z0-9-]{3,24}$/.test(r))$('raum').value=r;
  const offen=/claudeusercontent|claude\.(ai|site)|anthropic/.test(location.host);if(offen){$('online').hidden=true;$('raumf').hidden=true}
  {const k=$('kindan'),z=()=>{document.body.classList.toggle('kinder',k.checked);$('slogan').textContent=k.checked?'Schnapp dir Autos, häng die Polizei ab, fahr Rennen und entdecke Freizeitpark, Safari und Skigebiet. Ganz ohne Waffen.':'Klau dir ein Auto, flieg Helikopter, räum die Bank aus, kauf dir die halbe Stadt und häng die Polizei ab.'};k.checked=erzwungen()||!freigabe();if(erzwungen())$('kindf').hidden=true;
    // Ausschalten geht nur mit Code (sperre.js): Der Schalter springt zurück und das Codefeld klappt auf
    const auf=a=>{$('codef').classList.toggle('an',a);$('codef').inert=!a;if(a)$('code').focus();else{$('code').value='';$('codem').textContent=''}};auf(false);
    k.onchange=()=>{if(k.checked){merkeFrei('');auf(false)}else if(!freigabe()){k.checked=true;auf(!$('codef').classList.contains('an'))}z()};
    $('codef').onsubmit=async e=>{e.preventDefault();const b=$('codeb');if(b.disabled)return;b.disabled=true;$('codem').textContent='Wird geprüft …';const f=await pruefe($('code').value);b.disabled=false;if(f){$('codem').textContent=f;$('codef').classList.remove('nein');void $('codef').offsetWidth;$('codef').classList.add('nein');$('code').select();return}k.checked=false;auf(false);z()};
    z()}
  bereit=true;$('online').disabled=$('solo').disabled=false;
  // Neu geladen, während gespielt wurde: gleich weiter. Das normale Spiel nur mit gültiger Freigabe, sonst Startseite im Kindermodus
  {const l=laufDa();if(l&&(l.k||freigabe()&&!erzwungen())&&!(l.r&&r&&r!=l.r)){if(l.k)$('kindan').checked=true;wartet=true;try{await starte(l.o,l.r)}catch(e){console.error(e)}if(!laeuft)wartet=false}}
  letzte=performance.now();requestAnimationFrame(bildlauf);lade(100,'Los geht’s');requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(vorWeg,350))))}
async function starte(online,fest){merke('name',$('name').value);const kind=erzwungen()||!freigabe()||$('kindan').checked;$('fehler').textContent='';if(online){$('online').disabled=true;const w=$('raum').value.toLowerCase().trim().replace(/[^a-z0-9-]+/g,'-').replace(/^-+|-+$/g,'');const L=kind?w?['kinder-'+w.replace(/^kinder-/,'')]:['kinder-1','kinder-2']:w?[(w.length<3?'raum-'+w:w).replace(/^kinder-/,'raum-')]:['stadt-1','stadt-2','stadt-3','stadt-4'];if(fest&&/^kinder-/.test(fest)==kind)L.unshift(fest);let e;for(const r of L){try{G.netz=await verbinde(r,$('name').value);break}catch(x){e=x;if(x.message!='voll')break}}$('online').disabled=false;if(!G.netz){$('fehler').textContent=e.message=='voll'?'Dieser Raum ist voll (8 Leute). Nimm einen anderen Namen.':'Der Server antwortet nicht. Du kannst allein spielen oder es gleich nochmal versuchen.';return}if(w)history.replaceState(null,'','#'+G.netz.raum)}
  if(G.netz&&parent!==window)try{parent.postMessage({lgh:'status',spiel:'heisserasphalt',raum:G.netz.raum},'*')}catch{} // Freunde im Hub sehen den Raum
  if(kind){Object.assign(G.me,{geld:lies('k-geld',3000),waffen:{faust:{mag:1,res:0}},stat:{jobs:0,rennen:0,look:G.me.stat.look,...lies('k-stat',{})}});aktiviere()}
  laeuft=true;G.pause=false;$('start').hidden=true;$('hud').hidden=false;if(G.me.stat.haft>2&&!G.haft)G.haftStart(G.me.stat.haftS||1,{},G.me.stat.haft);if(!wartet)tonAn();
  const m=G.me;if(G.pid&&!G.haft){const w=W.orte.spawn;m.x=w.x+((G.pid-1)%4-1.5)*2;m.z=w.z+((G.pid-1)%8>3?2.2:0)}
  let w=null;try{w=weiterLade(lies((kind?'k-':'')+'weiter',null))}catch(e){console.error(e)}if(!w?.auto)startAuto();
  laufMerken({o:!!G.netz,r:G.netz?.raum||'',k:kind});fang();G.hud.waffe();G.hud.liste();
  if(w)G.hud.meldung('Weiter geht’s'+(w.n?': '+w.n:''),w.tot?'Du bist wieder auf den Beinen. Die Behandlung hat etwas gekostet.':w.job?'Dein Auftrag wurde beim Neuladen beendet. Neue findest du auf der Karte (M).':w.i?'Du sitzt noch in deinem Wagen.':w.auto?'Dein Wagen steht in der Nähe.':'Du machst da weiter, wo du warst.',5.5);
  else if(!G.haft)G.hud.meldung('Willkommen in der Stadt','Dein alter Meridian steht an der Straße. Aufträge findest du auf der Karte (M).',5.5);sichere()}
function tonAn(){try{G.ton=G.ton||macheTon();G.ton.laut(+$('lautst').value);G.ton.ctx.resume();if(!G.radio){const g=G.ton.ctx.createGain();g.gain.value=.8;g.connect(G.ton.aus);G.radio=macheRadio(G.ton.ctx,g)}}catch(e){console.warn(e)}}
// Nach dem Neuladen ohne Startseite: Ton und Mausfang erlaubt der Browser erst nach der ersten Taste oder Berührung
let wartet=false;for(const n of['mousedown','keydown','touchend'])addEventListener(n,e=>{if(!wartet||!laeuft||e.key=='Escape')return;wartet=false;tonAn();fang()},true);
// Jeder bekommt seinen eigenen Platz in der Reihe am Straßenrand (Spielernummer), damit nie zwei Wagen ineinander stehen
function startAuto(){const x=knoten(3)-5.9,z=-14-((Math.max(1,G.pid)-1)%8)*6.6;for(const c of[...G.cars.values()])if(c!=G.me.car&&hyp(c.x-x,c.z-z)<4.6&&(c.frei||c.own))G.cars.delete(c.id);alsEigen(neuesAuto({kind:'limousine',x,z,h:0,color:CARS.limousine.f[(G.pid||0)%6],extra:{meins:1}}))}
// ---------- Eingabe ----------
const fang=()=>{if(!laeuft||G.menu||wartet)return;cv.focus();if(G.touch)return;try{const p=cv.requestPointerLock();p?.catch?.(()=>{G.ohneLock=true})}catch{G.ohneLock=true}};
document.addEventListener('pointerlockerror',()=>{G.ohneLock=true});
function pausiere(an){if(!laeuft)return;G.pause=an;G.ton?.pause(an&&!G.netz);$('pause').hidden=!an;neuZu();T.clear();M.l=M.r=0;if(an){$('pt').textContent=G.netz?`Raum „${G.netz.raum}“, ${G.spieler.size+1} von 8 Leuten. Die Stadt läuft weiter.`:'Das Spiel ist angehalten. Dein Spielstand wird in diesem Browser gespeichert, auch wo du gerade bist.';$('teilen').hidden=!G.netz;$('abbr').hidden=!G.job}else fang()}
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&laeuft&&!G.menu&&!G.ohneLock&&!G.pause)pausiere(true)});
cv.addEventListener('mousedown',e=>{if(!laeuft)return;if(G.touch)return;if(!document.pointerLockElement&&!G.ohneLock){fang();return}if(e.button==0)M.l=1;if(e.button==2)M.r=1});
addEventListener('mouseup',e=>{if(e.button==0){M.l=0;mausHoch()}if(e.button==2)M.r=0});cv.addEventListener('contextmenu',e=>e.preventDefault());
let lx=null,ly=0;addEventListener('mousemove',e=>{if(document.pointerLockElement){M.dx+=cl(e.movementX,-200,200);M.dy+=cl(e.movementY,-200,200)}else if(G.ohneLock&&!G.touch&&laeuft&&!G.menu&&!G.pause){if(lx!=null){M.dx+=(e.clientX-lx)*1.6;M.dy+=(e.clientY-ly)*1.6}lx=e.clientX;ly=e.clientY;const r=innerWidth*.06;G.rand=e.clientX<r?-1:e.clientX>innerWidth-r?1:0}});
addEventListener('wheel',e=>{if(laeuft&&!G.menu&&!G.pause&&!G.me.car)wechsel(e.deltaY>0?1:-1)},{passive:true});
addEventListener('keydown',e=>{if(!laeuft||/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;const k=e.code;if(G.menu=='szene'){e.preventDefault();if(!e.repeat)szeneTasten(k);return}if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(k))e.preventDefault();if(e.repeat)return;
  if(k=='Escape'||k=='KeyP'){if(G.menu){G.hud.zu();fang()}else if(G.ohneLock||G.pause||k=='KeyP'){if(!G.pause)document.exitPointerLock?.();pausiere(!G.pause)}return}
  if(G.pause)return;if(k=='KeyM'){if(G.menu=='karte'){G.hud.zu();fang()}else if(!G.menu)G.hud.karteAuf();return}if(G.menu){if(k=='KeyE'||k=='KeyT'&&G.menu=='handy'){G.hud.zu();fang()}return}if(k=='KeyT'){handy();return}
  T.add(k);const m=G.me;if(m.tot)return;
  if(k=='KeyE'||k=='KeyF'){const a=G.ang;if(a&&(!m.car||a.j||a.t.includes('verkaufen'))&&k=='KeyE'){if(a.halt){G.haltT=.001;a.start?.()}else a.f()}else if(m.car&&!m.steigt)aussteigen();else if(a&&a.f2)a.f2();else if(a&&!a.halt)a.f()}
  else if(k=='KeyR')nachladen();else if(k=='KeyG'&&!m.car)deckung();else if(k=='KeyC'){G.cam.mode=(G.cam.mode+1)%3;G.hud.meldung((G.me.fahrt?.zug?['Im Zug','Im Zug, von hinten','Zug von außen']:['Kamera nah','Kamera weit','Cockpit'])[G.cam.mode],'',1)}
  else if(k=='KeyH'){const c=m.car;if(c){if(CARS[c.kind].si)c.siren=c.siren?0:1;else{G.ton?.hupe(c.x,c.z);G.netz?.ev({k:'hupe'});for(const p of G.peds.values())if(p.own&&dist(p,c)<9&&p.st=='geh'){p.st='flucht';p.vor={x:c.x,z:c.z};p.bis=G.t+1.2}}}}
  else if(k=='KeyN'&&m.car){G.sender=((G.sender??0)+2)%(SENDER.length+1)-1;G.hud.meldung(G.sender<0?'Radio aus':SENDER[G.sender],G.sender<0?'':'„'+TITEL[G.sender]+'“',1.8)}
  else if(m.car&&blinkTaste(k)){}else if(k=='KeyL'&&m.car)m.car.lights=m.car.lights?0:1;else if(/^Digit[1-9]$/.test(k))fach(+k[5]-1);else if(k=='KeyQ')fach(-1)});
addEventListener('keyup',e=>{T.delete(e.code);if(e.code=='KeyE')G.haltT=0});addEventListener('blur',()=>{T.clear();M.l=M.r=0});
$('online').onclick=()=>starte(true);$('solo').onclick=()=>starte(false);$('navist').checked=naviStimme();$('navist').onchange=e=>naviStimme(e.target.checked);$('weiter').onclick=()=>pausiere(false);$('abbr').onclick=()=>{jobWeg();pausiere(false)};
$('ruf').onclick=()=>{pausiere(false);rufeAuto()};
$('stand').onclick=()=>window.LGH?.oeffnen();if(self!==top)document.body.classList.add('hub');
// Zurücksetzen: nur der Modus, in dem man gerade spielt. Es werden Anfangswerte geschrieben statt gelöscht, damit der Hub den leeren Stand sicher übernimmt
let neuT=0;const neuZu=()=>{clearInterval(neuT);$('neufrage').hidden=true;$('leeren').disabled=false};
$('leeren').onclick=()=>{const b=$('neuja');let n=3;$('neut').textContent=G.kind?'Spielstand im Kindermodus wirklich löschen?':'Spielstand wirklich löschen?';$('neufrage').hidden=false;$('leeren').disabled=b.disabled=true;const t=()=>{b.disabled=n>0;b.textContent='Ja, alles löschen'+(n>0?` (${n})`:'');if(n--<=0)clearInterval(neuT)};clearInterval(neuT);t();neuT=setInterval(t,1000);$('neufrage').scrollIntoView({block:'nearest'});$('neunein').focus()};
$('neunein').onclick=neuZu;
$('neuja').onclick=()=>{G.famWeg?.();const v=G.kind?'k-':'';laeuft=false;laufMerken(null);merke(v+'geld',G.kind?3000:150);if(!G.kind)merke('waffen',{faust:{mag:1,res:0}});merke(v+'stat',{jobs:0,rennen:0});merke(v+'weiter',null);location.reload()};
$('teilen').onclick=async e=>{const l=location.origin+location.pathname+'#'+G.netz.raum;try{await navigator.clipboard.writeText(l);e.target.textContent='Kopiert'}catch{e.target.textContent=l}setTimeout(()=>e.target.textContent='Raum-Link kopieren',2500)};
$('empf').oninput=e=>{G.empf=+e.target.value;merke('empf',G.empf)};$('lautst').oninput=e=>{G.ton?.laut(+e.target.value);merke('laut',+e.target.value)};$('quali').oninput=e=>{E.scale=+e.target.value;G.festQ=1;merke('quali',E.scale)};
// ---------- Himmel ----------
let meerT=0;const mi=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function himmel(){const TAG=1500,h=G.stunde=((G.uhr/TAG*24)+15.5)%24,a=(h-6)/14*Math.PI,el=Math.sin(a),tag=cl((el+.06)/.3,0,1),nacht=1-tag,gold=cl(1-Math.abs(el-.13)/.32,0,1)*tag,blau=cl(1-Math.abs(el+.03)/.11,0,1);const e=E.env;let s=el>-.05?[Math.cos(a)*.85,Math.max(.14,el),.42]:[-.4,.75,-.5];const l=Math.hypot(...s);e.sun=s.map(v=>v/l);
  const sc=mi([2.62,2.26,1.76],[3.3,1.32,.42],gold);const st=cl((el+.02)/.14,0,1);e.sunCol=el>-.05?sc.map(v=>v*st*(.35+.65*tag)):[.13,.17,.30].map(v=>v*cl((-el-.05)/.12,0,1));const g1=Math.min(1,gold*2.2),g2=Math.max(0,gold*1.8-.8);e.zen=mi(mi(mi([.013,.022,.06],[.075,.205,.58],tag),[.085,.17,.44],g1),[.15,.11,.34],g2*.9);e.hor=mi(mi(mi([.035,.045,.085],[.50,.67,.88],tag),[.80,.55,.33],g1*.95),[.95,.33,.12],g2*.95);if(blau>0){e.zen=mi(e.zen,[.055,.075,.26],blau*.75);e.hor=mi(e.hor,[.50,.27,.36],blau*.7)}e.night=cl(1-(el+.02)/.2,0,1);{const m=G.me,c=m?.car,v=c&&laeuft&&!CARS[c.kind].flug?hyp(c.vx,c.vz):0;E.tempo=lerp(E.tempo||0,G.wenigBew?0:cl((v-24)/42,0,1)*(c?.niAn>1?1.5:1),.08);if(G.t>meerT&&m){meerT=G.t+.6;E.eff.meer=laeuft&&aussen(G.cam.x,G.cam.z)>-70?1:0}}e.fog=.00088+.0003*nacht;const r=wetter();if(r>0){const g=mi([.42,.46,.50],[.03,.035,.05],nacht);e.hor=mi(e.hor,g,r*.9);e.zen=mi(e.zen,g.map(v=>v*.62),r*.9);e.sunCol=e.sunCol.map(v=>v*(1-r*.78));e.fog+=r*.0011;e.night=Math.max(e.night,r*.32)}nachtsicht(e)}
// ---------- Zeichnen ----------
const m1=M4.id(),m2=M4.id();
function balken(a,b,d,r,g,bl){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz)||1;M4.trs(m1,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,Math.atan2(dx,dz),-Math.asin(dy/l),0,d,d,l);E.add(wuerfel,m1,r,g,bl)}
// In flachen Wagen etwas tiefer sitzen, sonst schaut der Kopf durchs Dach
const sitzH=m=>m.glass&&!m.rotor&&!m.prop?Math.max(m.seat[1]-.28,Math.min(m.seat[1]-.03,m.H-1.04)):m.seat[1]-.03;
const KL={oben:0};
function zeichne(dt){const c=G.cam,m=G.me,ex=c.x,ez=c.z,n=E.env.night;
  for(const p of W.props){const d=hyp(p.x-ex,p.z-ez);if(d>170||d>25&&!E.vis(p.x,3,p.z,5))continue;const f=p.um?p.fall:0;if(f){M4.trs(m1,p.x,p.y+.05,p.z,p.rv,f);M4.trs(m2,0,0,0,p.ry-p.rv);M4.mul(m1,m1,m2);drawPropM(p.k,m1)}else drawProp(p.k,p.x,p.y,p.z,p.ry);
    if(p.k=='ampel'&&!p.um&&d<150)ampelZeichne(E,p,d,n);
    else if(p.k=='laterne'&&!p.um&&n>.15&&d<150){const S=Math.sin(p.ry),K=Math.cos(p.ry),x=p.x+1.4*K,z=p.z-1.4*S;E.part(x,p.y+5.6,z,1.5,1,.75,.42,.55*n,1);if(d<62)LICHT.push([d,x,p.y+5.2,z])}}
  for(const n of G.nagel)if(hyp(n.x-ex,n.z-ez)<150)drawProp('nagelband',n.x,n.y,n.z,n.h);for(const q of SPERREN)for(const h of q.huetchen)if(hyp(h.x-ex,h.z-ez)<150)drawProp('huetchen',h.x,boden(h.x,h.z),h.z,0);
  LICHT.sort((a,b)=>a[0]-b[0]);for(const l of LICHT.slice(0,7))E.light(l[1],l[2],l[3],22,3.5*n,2.45*n,1.3*n);LICHT.length=0;for(const l of W.lichter)if(hyp(l[0]-ex,l[2]-ez)<60)E.light(...l.slice(0,7));
  for(const v of W.vitrinen)if(!v.weg&&hyp(v.x-ex,v.z-ez)<45){if(v.tisch)waffeLiegt(v);else waffeAt(v.w,v.x,v.y,v.z,v.h,1.25)}
  for(const k of G.cars.values()){const d=hyp(k.x-ex,k.z-ez);if(d>240||d>22&&!E.vis(k.x,(k.y||0)+1,k.z,k.kind=='sattelzug'?14:k.L*.8))continue;if(n>.35&&!k.frei&&k.drv)k.lights=1;k.wing=lerp(k.wing||0,vF(k)>24?1:0,dt*3);if(k.kz==null)kennzeichen(k);const eig=k==m.car,X=drawCar(k,eig?0:d);if(k.blink)blinkZeichne(E,k,X,d);const mo=modell(k.kind);
    if(k.drv&&k.kind!='panzer'&&d<60){const t=k.drv.t;let kk,kopf=false;if(t=='me'){kk=G.meinLook();kopf=c.mode==2}else if(t=='rp'||!k.own&&k.drv.t=='me'){const s=[...G.spieler.values()].find(s=>s.car==k.id);kk=s?s.k:look(k.drv.seed)}else kk=look(k.drv.seed,t=='cop'?k.kind=='swat'?'swat':'cop':'zivil');if(!(kopf&&eig))drawPed({x:mo.seat[0],y:sitzH(mo),z:mo.seat[2],h:0,k:kk,pose:'sitz',keinKopf:kopf},X);if(k.ai?.pol&&!k.ai.halt&&k.kind!='heli')drawPed({x:-mo.seat[0],y:sitzH(mo),z:mo.seat[2],h:0,k:look(k.drv.seed+5,k.kind=='swat'?'swat':'cop'),pose:'sitz'},X)}
    if(d<60){const fid=eig?G.pid:[...G.spieler.values()].find(s=>s.car==k.id)?.id;if(fid!=null){const sp=p=>{const[x,,z]=sitzPlatz(k,mo.seat,p);return{x,y:sitzH(mo),z,h:0,pose:'sitz'}};for(const s of G.spieler.values())if(s.mit?.f==fid)drawPed({...sp(s.mit.p),k:s.k},X);if(m.fahrt?.mit==fid&&c.mode!=2)drawPed({...sp(m.fahrt.p),k:G.meinLook()},X)}}
    if(eig&&G.job?.k=='taxi'&&G.job.phase)drawPed({x:-mo.seat[0],y:sitzH(mo),z:mo.seat[2],h:0,k:look(G.job.seed),pose:'sitz'},X);
    if(k.lights&&!k.wreck&&k.kind!='heli'){const S=Math.sin(k.h),K=Math.cos(k.h),f=k.L/2+.15;if(n>.1&&d<110)for(const s of[1,-1]){const x=k.x+S*f+K*s*k.W*.33,z=k.z+K*f-S*s*k.W*.33,ry=(ex-x)*S+(ez-z)*K;if(ry>0)E.part(x,k.y+.72,z,.9,1,.95,.8,.55*n,1)}if((eig||d<35)&&n>.15)E.light(k.x+S*(f+.3),k.y+.85,k.z+K*(f+.3),eig?46:26,4.2*n,3.9*n,3.2*n,[S,-.1,K],.80)}
    if(k.siren&&!k.wreck&&CARS[k.kind].si){const on=G.t*1.9%1<.5,y=k.y+mo.H+.2;E.part(k.x,k.kind=='heli'?k.y+.7:y,k.z,2.2+n,.1,.35,1,on?.55:.12,1);if(d<55&&on)E.light(k.x,y+.6,k.z,16,.2,.7,3.4)}
    if(k.kind=='heli'&&k.hp>0){const z=k.n?m:m,dx=z.x-k.x,dy=-k.y,dz=z.z-k.z,l=Math.hypot(dx,dy,dz);E.light(k.x,k.y,k.z,70,7*(.25+n),7*(.25+n),6.4*(.25+n),[dx/l,dy/l,dz/l],.955);if(n>.3)for(let i=1;i<9;i++)E.part(k.x+dx*i/9,k.y+dy*i/9,k.z+dz*i/9,.5+i*.35,.9,.95,1,.05*n,1)}}
  for(const p of G.peds.values()){const d=hyp(p.x-ex,p.z-ez);if(d>105||d>8&&!E.vis(p.x,1,p.z,1.4))continue;drawPed({x:p.x,y:p.y||0,z:p.z,h:p.h,k:p.k,gang:p.gang,v:p.v,fall:p.fall,fd:p.fd||1,waffe:p.waffe,pose:p.st=='hoch'?'hand':p.pose||(p.st=='kampf'?'kampf':0),schlag:p.sl,links:p.links})}
  for(const s of G.spieler.values()){if(!s.da||s.zug||s.mit&&G.cars.has(G.spieler.get(s.mit.f)?.car??(s.mit.f==G.pid?m.car?.id:null))||s.car&&!s.tot&&G.cars.has(s.car))continue;drawPed({x:s.x,y:s.y,z:s.z,h:s.h,k:s.k,gang:s.gang,v:s.v,fall:s.fall,waffe:schwimmt(s)?null:s.waffe,nick:s.nick,luft:s.luft,pose:schwimmt(s)?'schwimm':(s.zielt||G.t-(s.schussT||-9)<.7)&&!WAFFEN[s.waffe].nah?'ziel':G.t-(s.schlagT||-9)<.45?(s.waffe=='schlaeger'?'schlag':'kampf'):0,schlag:cl((G.t-(s.schlagT||-9))/.4,0,1)})}
  if(!m.car&&!m.fahrt){const zi=(G.zielt||G.t-(m.schussT||-9)<.8)&&!WAFFEN[m.waffe].nah,sl=G.t-(m.schlagT||-9);G.mf=G.mf||[0,0,0];const st=m.steigt;if(!(G.zielt&&WAFFEN[m.waffe].zoom))drawPed({x:m.x,y:st&&m.sitz?st.c.y+modell(st.c.kind).seat[1]*m.sitz*.9:m.y,z:m.z,h:st&&m.sitz?lerp(st.c.h-Math.PI/2,st.c.h,m.sitz):m.h,k:G.meinLook(),gang:m.gang,v:m.v,fall:m.art=='fest'&&m.tot?0:m.fall,waffe:st||m.schw||m.tot&&m.art=='fest'?null:G.trommel(m),mf:G.mf,nick:c.pitch,luft:m.luft,links:m.links,pose:m.tot&&m.art=='fest'?'hand':st&&m.sitz>.4?'sitz':m.schw&&!m.tot?'schwimm':zi?'ziel':sl<.45?(m.waffe=='schlaeger'?'schlag':'kampf'):m.block?'kampf':m.deck&&!m.luft?'hock':0,schlag:m.block&&sl>=.45?1:cl(sl/.4,0,1)});if(zi)G.mf.t=G.t}
  naturZeichne(E);neuLebenZeichne(E,dt);dekoZeichne(E,dt);bahnZeichne(E);busZeichne(E);tafelnZeichne(E);haftZeichne(E);schichtZeichne(E);naviZeichne(E);freizeitZeichne(E,dt);wirkZeichne(E);seltenZeichne(E);
  // Beute, Markierungen, Leuchtspuren
  for(const p of G.pick){const y=p.y+.55+Math.sin(G.t*3+p.x)*.08;if(p.w)waffeAt(p.w,p.x,y,p.z,G.t*2,1.5);else{M4.trs(m1,p.x,y,p.z,G.t*2.4,.5,0,2.3);E.add(schein,m1)}E.part(p.x,y,p.z,.7,.5,.9,.4,.22,1)}
  const mark=(x,z,r,f,h=1.5)=>{const d=hyp(x-ex,z-ez);if(d>190)return;const y=boden(x,z),q=1+Math.sin(G.t*3)*.04;for(let i=0;i<4;i++)E.part(x,y+.4+i*.5,z,r*1.1,...f,.10,1);M4.trs(m1,x,y+.03,z,G.t*.4,0,0,r*q,.16,r*q);E.add(ring,m1,...f);M4.trs(m1,x,y+h+1+Math.sin(G.t*2.4)*.15,z,G.t*1.6,.785,.6,.34);E.add(wuerfel,m1,...f)};
  const F=h=>FARBE[h]||(FARBE[h]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255));if(!G.job)mark(W.orte.plan.x,W.orte.plan.z,1.3,[1,.5,.2]);if(!G.job)for(const k in JOBS){const o=W.orte[JOBS[k].o];mark(o.x,o.z,1.5,F(JOBS[k].f))}for(const k in GESCH)if(!(m.stat.besitz||[]).includes(k)&&W.orte[k])mark(W.orte[k].x,W.orte[k].z,.8,[.45,.85,.35],.8);if(m.car)mark(W.orte.lack.x,W.orte.lack.z,3,[.5,.9,.35]);if(G.ziel)mark(G.ziel.x,G.ziel.z,G.ziel.r*.6,[1,.3,.75],2.4);if(m.car)mark(W.orte.garage.x,W.orte.garage.z,3.6,[.7,.8,.85]);
  for(let i=G.spuren.length-1;i>=0;i--){const s=G.spuren[i],k=(G.t-s.t)/.075;if(k>1){G.spuren.splice(i,1);continue}const P=q=>s.a.map((v,j)=>v+(s.b[j]-v)*cl(q,0,1));balken(P(k-.1),P(k+.35),.022,1.6,1.25,.6)}
  for(const p of G.proj){balken([p.x-p.dx*.5,p.y-p.dy*.5,p.z-p.dz*.5],[p.x+p.dx*.3,p.y+p.dy*.3,p.z+p.dz*.3],.13,1,.6,.2);E.light(p.x,p.y,p.z,12,3,1.8,.6)}
  for(let i=G.fx.length-1;i>=0;i--){const f=G.fx[i];f.a0??=f.l;f.l-=dt;if(f.l<=0){G.fx[i]=G.fx[G.fx.length-1];G.fx.pop();continue}f.vy-=f.g*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;if(f.dr){const q=Math.exp(-f.dr*dt);f.vx*=q;f.vy*=q;f.vz*=q}if(f.gr)f.s=Math.max(.02,f.s+f.gr*dt);if(f.g>5&&f.y<.05){f.y=.05;f.vy*=-.35}const a=f.a*Math.min(1,f.l/f.a0*1.6);const li=f.k==0&&f.c[0]<1.2?.35+.65*(1-n*.75):1;E.part(f.x,f.y,f.z,f.s,f.c[0]*li,f.c[1]*li,f.c[2]*li,a,f.k,f.r||0)}
  const b=G.blitz;if(b){const k=1-(G.t-b.t)/(b.k?.07:.45);if(k>0)E.light(b.x,b.y,b.z,b.k?11:34,(b.k?3:9)*k,(b.k?2.1:5)*k,(b.k?1:1.8)*k)}
}
const LICHT=[];
function waffeLiegt(v){M4.trs(m1,v.x,v.y,v.z,v.h,0,Math.PI/2,1.25);drawWaffe(v.w,m1)}
// ---------- Schleife ----------
export function schritt(dt){if(G.fx.length>1400)G.fx.splice(0,G.fx.length-1400);G.t+=dt;G.uhrB=(G.uhrB??performance.now()/1000+G.uhrD)+dt;G.uhr=(G.netz?performance.now()/1000+G.uhrD:G.uhrB)+(G.uhrV||0);
  const n=Math.max(1,Math.ceil(dt/.02)),h=dt/n;for(const c of G.cars.values())if(c.own&&c.ai&&!c.ai.pol&&c.drv&&!c.wreck&&c.hp>0){if(!c.ai.warte)kiFahrer(c,dt)}else if(c.own&&!c.frei&&!c.drv&&!c.wreck&&c.kind!='heli'){c.th=0;if(!c.gesperrt)c.hb=c.hb||0}
  kinderSchritt(dt);polizeiSchritt(dt);for(let i=0;i<n;i++){spielerSchritt(h);autosSchritt(h);projSchritt(h)}
  for(const p of G.peds.values()){pedSchritt(p,dt);if(!p.own||p.tot||p.liegt>G.t)continue;for(const c of G.cars.values()){if(Math.abs(c.x-p.x)>5||Math.abs(c.z-p.z)>5||c.kind=='heli'||Math.abs((c.y||0)-(p.y||0))>1.6)continue;const v=hyp(c.vx,c.vz);if(v<4.2)continue;const S=Math.sin(c.h),K=Math.cos(c.h),dx=p.x-c.x,dz=p.z-c.z;if(Math.abs(dx*S+dz*K)<c.L/2+.4&&Math.abs(dx*K-dz*S)<c.W/2+.32){if(G.t-(p.ueT||0)<.6)continue;p.ueT=G.t;G.ton?.schlag(p.x,p.z);G.pedSchaden(p,v*v*.42,c==G.me.car?'ich':null,c.vx*.75+rnd(-1,1),c.vz*.75+rnd(-1,1));if(c==G.me.car){c.vx*=.96;c.vz*=.96}}}}
  neuSchritt(G.me.x,G.me.z);neuLebenSchritt(dt);blinkSchritt(dt);naviSchritt(dt);benzinSchritt(dt);bootSchritt(dt);haftSchritt(dt);bahnSchritt(dt);busSchritt(dt);freizeitSchritt(dt);fortSchritt(dt);jobSchritt(dt);coupSchritt();wirkSchritt(dt);seltenSchritt(dt);ladenSchritt(dt);leuteSchritt(dt);geschSchritt(dt);paketSchritt();blitzSchritt();tuningSchritt(dt);tuningNetz(dt);if(G.t>owT){owT=G.t+.5;ortWahl(G.me.x,G.me.z)}nachschub(dt);mitspielerSchritt(dt);sende(dt);
  G.ang=G.pause||G.menu?null:angebot();if(G.haltT&&G.ang?.halt){G.haltT+=dt;if(G.haltT>G.ang.halt){G.haltT=0;G.ang.f()}}else if(!G.ang?.halt)G.haltT=0;
  if(G.menu=='laden'&&G.me.tot)G.hud.zu()}
let owT=0,sp=0,fm=16,fz=0,orb=0;
G.bildJetzt=()=>bild(0);
export function bild(dt){E.resize();himmel();G.unterWasser?.(E);let k;if(laeuft)k=G.szeneKam?.(dt)||kamera(dt);else{orb+=dt*.04;const r=150;k={eye:[Math.sin(orb+2.3)*r-40,62,Math.cos(orb+2.3)*r-40],at:[-40,14,-40],fov:.9,near:.5};G.cam.x=k.eye[0];G.cam.y=k.eye[1];G.cam.z=k.eye[2]}
  E.setCam(k.eye,k.at,k.fov,k.near);zeichne(dt);G.rot=Math.max(0,(G.rot||0)-dt*1.1);E.fx=[Math.min(.5,(G.rot||0)+(G.me.hp<28&&!G.me.tot?.25+.12*Math.sin(G.t*5):0)),G.me.tot?.85:0,0];E.render(G.t,laeuft?[G.me.x,0,G.me.z]:[-40,0,-40]);if(laeuft){G.hud.update(dt);G.ton?.schritt(dt);const c=G.me.car,cl0=W.orte.club;G.drin=!!G.me.fahrt?.zug&&G.cam.mode!=2||!G.me.car&&strahl(G.cam.x,G.cam.y+.3,G.cam.z,0,1,0,30)<29;if(G.radio){const an=c&&!c.wreck&&!G.stumm?(G.sender??0):-1;if(an!==G.radioI){G.radioI=an;G.radio.setze(an)}G.radio.clubNaehe(cl(1-hyp(cl0.x-G.me.x,cl0.z-9-G.me.z)/38,0,1));G.radio.schritt()}}}
// Freigabe ohne Kindermodus: solange gespielt wird, bleibt sie gültig. Lag das Fenster länger weg, geht es zurück zur Startseite (dort ist der Kindermodus wieder an)
// Im Hintergrund-Tab läuft die Welt für die Mitspieler weiter
setInterval(()=>{if(document.hidden&&laeuft&&G.netz&&!G.testStop){for(let i=0;i<20;i++)schritt(.05);G.fx.length=G.spuren.length=0;letzte=performance.now()}},1000);
function bildlauf(t){requestAnimationFrame(bildlauf);if(G.testStop)return;touchBild();let dt=Math.min(.1,(t-letzte)/1000);if(dt<=0)return;fm=lerp(fm,Math.min(120,t-letzte),.05);letzte=t;
  fz+=dt;if(fz>4&&!G.festQ&&!document.hidden){fz=0;if(fm>27&&!E.eff.weniger()){if(E.scale>.6)E.scale=Math.max(.6,E.scale*.85);else if(fm>34)E.eff.z.bloom='aus'}}
  if(G.rand&&laeuft)M.dx+=G.rand*dt*500;if(!(G.pause&&!G.netz&&laeuft))schritt(Math.min(dt,.06));bild(dt);sp+=dt;if(sp>4&&laeuft){sp=0;sichere()}}
for(const q of[...SEHEN_NORD,...SEHEN_SUED,...SEHEN_WEST1,...SEHEN_WEST2,{o:'villen',n:'Villenviertel Goldküste'}])(G.kartenOrte??=[]).push({...q,art:'ort'});
Object.assign(G,{schritt,bild,W,T,M,starte,kamT:kamera,modell});window.HA=G;
los().catch(e=>{console.error(e);if($('vor'))kaputt('Beim Laden ist etwas schiefgegangen. Lade die Seite neu.')});
