// iPad und andere Geräte ohne Tastatur: Steuerkreuz links, Umsehen rechts, Knöpfe je nach Lage.
// Die Knöpfe lösen dieselben Tasten aus wie eine Tastatur, neue Funktionen auf Tasten gehen also von selbst
import {G} from './state.js';
import {CARS} from './models.js';
const $=i=>document.getElementById(i),S=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const BILD={gas:S('<path d="M12 4l7 9h-4.4v7H9.4v-7H5z"/>'),bremse:S('<path d="M12 20l7-9h-4.4V4H9.4v7H5z"/>'),
  hand:S('<path class="l" d="M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 7.5v5.2M12 16v.4"/>'),
  tuer:S('<path class="l" d="M5 20V8l4-4h9v16zM5 11.5h13M14 15h2"/>'),sprung:S('<path class="l" d="M5 19h14M12 15V5M7.6 9.2L12 4.8l4.4 4.4"/>'),
  faust:S('<path d="M6 10.2c0-1.5 2.4-1.5 2.4 0 0-1.9 2.6-1.9 2.6 0 0-1.9 2.6-1.9 2.6 0 0-1.6 2.4-1.6 2.4 0v1.1h1.2c1.6 0 1.6 2.2 0 2.6v2.2c0 2-1.6 3.4-3.6 3.4H9.6C7.4 19.5 6 18 6 16z"/>'),
  ziel:S('<path class="l" d="M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5"/>'),
  laden:S('<path class="l" d="M18.5 9A7.3 7.3 0 1 0 19.3 13.5M19.5 4.5V9.3h-4.8"/>'),
  kamera:S('<path class="l" d="M3.5 8h4l1.5-2.5h6L16.5 8h4v11h-17zM12 10.2a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.400z"/>'),
  hupe:S('<path class="l" d="M4 10v4h3.5l6 4.5v-13L7.5 10zM17 9.5a4 4 0 0 1 0 5"/>'),radio:S('<path class="l" d="M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-2.5-2.5A2.5 2.5 0 0 1 9 18zM19 16a2.5 2.5 0 1 1-2.5-2.5A2.5 2.5 0 0 1 19 16z"/>'),
  licht:S('<path class="l" d="M11 6c-5 0-7 2.7-7 6s2 6 7 6c1.7-3.5 1.7-8.5 0-12zM14.5 8h5M14.5 12h5.5M14.5 16h5"/>'),
  karte:S('<path class="l" d="M3.5 6.5l5.5-2 6 2 5.5-2v13l-5.5 2-6-2-5.5 2zM9 4.5v13M15 6.5v13"/>'),pause:S('<path d="M7 5h3.600v14H7zM13.4 5H17v14h-3.600z"/>'),zu:S('<path class="l" d="M6 6l12 12M18 6L6 18"/>'),
  hoch:S('<path class="l" d="M6 14l6-6 6 6"/>'),runter:S('<path class="l" d="M6 10l6 6 6-6"/>')};
// n: Name · t: Taste · wo: zeigt der Knopf sich gerade? · l: Lage
const auto=()=>!!G.me?.car,flug=()=>auto()&&!!CARS[G.me.car.kind].flug,fuss=()=>!auto(),bewaffnet=()=>fuss()&&!G.kind;
const KNOPF=[{n:'Gas',b:'gas',t:'KeyW',wo:auto,k:'gross gas'},{n:'Bremse, rückwärts',b:'bremse',t:'KeyS',wo:auto,k:'gross bremse'},
  {n:'Handbremse',b:'hand',t:'Space',wo:()=>auto()&&!flug(),k:'hand'},{n:'Steigen',b:'hoch',t:'Space',wo:flug,k:'hand'},{n:'Sinken',b:'runter',t:'ShiftLeft',wo:flug,k:'sinken'},
  {n:'Springen',b:'sprung',t:'Space',wo:fuss,k:'gross gas'},{n:'Angreifen',b:'faust',maus:1,wo:bewaffnet,k:'gross bremse'},{n:'Zielen',b:'ziel',um:1,wo:bewaffnet,k:'hand'},{n:'Nachladen',b:'laden',t:'KeyR',wo:bewaffnet,k:'sinken'},
  {n:'Nitro',b:'hoch',t:'ShiftLeft',wo:()=>auto()&&!!G.me.car.tu?.n,k:'sinken'},{n:'Aussteigen',b:'tuer',t:'KeyF',wo:()=>auto()&&Math.hypot(G.me.car.vx,G.me.car.vz)<14,k:'tuer'}],
  LEISTE=[{n:'Karte',b:'karte',t:'KeyM'},{n:'Kamera',b:'kamera',t:'KeyC'},{n:'Hupe, Sirene',b:'hupe',t:'KeyH',wo:auto},{n:'Radio',b:'radio',t:'KeyN',wo:auto},{n:'Licht',b:'licht',t:'KeyL',wo:auto},{n:'Pause',b:'pause',t:'KeyP'}];
const taste=(code,an)=>dispatchEvent(new KeyboardEvent(an?'keydown':'keyup',{code,cancelable:true}));
let box=null,knopf=[],stab=null,blick=null;
const CSS=`#touch{position:fixed;inset:0;z-index:4;touch-action:none;display:none}.touch #touch.an{display:block}#touch button{position:absolute;display:grid;place-items:center;width:64px;height:64px;border-radius:50%;background:#0b2a30b8;box-shadow:0 0 0 2px #fff1d63d,0 6px 16px #0006;touch-action:none;-webkit-tap-highlight-color:transparent;transition:transform .12s,background .15s,opacity .2s}#touch button.d{transform:scale(.9);background:#1c6470f2}#touch button.um{background:#ff5136d9}#touch button[hidden]{display:none}#touch svg{width:54%;height:54%;fill:var(--creme)}#touch svg .l{fill:none;stroke:var(--creme);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#touch .gross{width:92px;height:92px}#touch .gas{right:calc(26px + env(safe-area-inset-right));bottom:calc(120px + env(safe-area-inset-bottom))}#touch .bremse{right:calc(132px + env(safe-area-inset-right));bottom:calc(74px + env(safe-area-inset-bottom))}#touch .hand{right:calc(238px + env(safe-area-inset-right));bottom:calc(64px + env(safe-area-inset-bottom))}#touch .sinken{right:calc(146px + env(safe-area-inset-right));bottom:calc(182px + env(safe-area-inset-bottom))}#touch .tuer{right:calc(40px + env(safe-area-inset-right));bottom:calc(230px + env(safe-area-inset-bottom))}
#tleiste{position:absolute;left:50%;top:calc(10px + env(safe-area-inset-top));transform:translateX(-50%);display:flex;gap:10px}#touch #tleiste button{position:static;width:50px;height:50px}
#stab{position:absolute;width:148px;height:148px;margin:-74px 0 0 -74px;border-radius:50%;background:#0b2a3066;box-shadow:inset 0 0 0 2px #fff1d63d;opacity:.55;transition:opacity .2s}#stab.an{opacity:1}#stab i{position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;background:#fff1d6d9;box-shadow:0 5px 14px #0007}#stab.lauf{box-shadow:inset 0 0 0 3px var(--gold)}
#tzu{display:none;position:fixed;right:calc(16px + env(safe-area-inset-right));top:calc(14px + env(safe-area-inset-top));z-index:30;width:56px;height:56px;border-radius:50%;background:var(--rot);place-items:center;box-shadow:0 6px 16px #0008;animation:kauf .2s}#tzu svg{width:28px;height:28px;fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round}.touch #tzu.an{display:grid}
.touch #ul{--mk:150px;top:calc(12px + env(safe-area-inset-top));bottom:auto;left:calc(14px + env(safe-area-inset-left))}.touch #job{left:calc(180px + env(safe-area-inset-left));max-width:260px}.touch #wer{left:calc(182px + env(safe-area-inset-left))}.touch #navi{left:50%;top:calc(72px + env(safe-area-inset-top));transform:translate(-50%,-14px)}.touch #navi.an{transform:translateX(-50%)}.touch #tacho{right:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(50%)}.touch #blk{right:-70px}.touch #bar{bottom:calc(12px + env(safe-area-inset-bottom))}.touch #bar div{pointer-events:auto}
.touch #hin{pointer-events:auto;bottom:31%;padding:16px 26px;font-size:22px;z-index:6;touch-action:none;transition:background .15s,scale .12s}.touch #hin.d{scale:.95;background:#1c6470}.touch #hin kbd{display:none}.touch #hud{z-index:5}.touch .voll{z-index:20}.touch.imauto #bar{display:none}.touch #funk{bottom:auto;top:260px}.touch .ta,.touch #laden span>kbd,.touch #kkopf>span{display:none}.touch #welt{touch-action:none}.touch #fk{opacity:.6}
@media(max-height:620px){#touch .gross{width:78px;height:78px}#touch .gas{bottom:84px}#touch .bremse{bottom:40px;right:114px}#touch .hand{bottom:30px;right:204px}#touch .tuer{bottom:172px}#touch .sinken{bottom:128px;right:126px}}`;
function baue(){if(box)return;const st=document.createElement('style');st.textContent=CSS;document.head.append(st);box=document.createElement('div');box.id='touch';
  const mk=(d,wohin)=>{const b=document.createElement('button');b.type='button';b.className=d.k||'';b.innerHTML=BILD[d.b];b.setAttribute('aria-label',d.n);let id=null;
    const an=e=>{e.preventDefault();e.stopPropagation();if(id!=null)return;id=e.pointerId;try{b.setPointerCapture(id)}catch{}b.classList.add('d');if(d.um){G.M.r=G.M.r?0:1;b.classList.toggle('um',!!G.M.r)}else if(d.maus)G.M.l=1;else taste(d.t,true)},aus=e=>{if(e&&e.pointerId!==id||id==null)return;id=null;b.classList.remove('d');if(d.maus){G.M.l=0;dispatchEvent(new MouseEvent('mouseup',{button:0}))}else if(!d.um)taste(d.t,false)};
    b.addEventListener('pointerdown',an);for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,aus);wohin.append(b);knopf.push({d,b,aus:()=>{aus({pointerId:id});if(d.um&&G.M.r){G.M.r=0;b.classList.remove('um')}}})};
  const s=document.createElement('div');s.id='stab';s.innerHTML='<i></i>';box.append(s);for(const d of KNOPF)mk(d,box);const l=document.createElement('div');l.id='tleiste';box.append(l);for(const d of LEISTE)mk(d,l);document.body.append(box);
  const zu=document.createElement('button');zu.id='tzu';zu.type='button';zu.setAttribute('aria-label','Schließen');zu.innerHTML=BILD.zu;zu.onclick=()=>taste('Escape',true);document.body.append(zu);
  // linke Hälfte: Steuerkreuz dort, wo der Daumen aufsetzt · rechte Hälfte: umsehen
  const heim=()=>{const h=innerHeight;s.style.left='118px';s.style.top=h-(h<620?104:140)+'px';s.firstChild.style.transform='';s.classList.remove('an','lauf')};heim();addEventListener('resize',()=>{if(!stab)heim()});
  const lenk=(x,y)=>{const R=62;let dx=x-stab.x,dy=y-stab.y;const l=Math.hypot(dx,dy);if(l>R){dx*=R/l;dy*=R/l}s.firstChild.style.transform=`translate(${dx}px,${dy}px)`;const a=dx/R,b=dy/R,q=Math.hypot(a,b);G.stick=q<.14?null:{x:a,y:b,l:q};s.classList.toggle('lauf',q>.93&&fuss());tasten()};
  box.addEventListener('pointerdown',e=>{if(e.target!=box&&!s.contains(e.target))return;e.preventDefault();if(e.clientX<innerWidth*.45&&e.clientY>innerHeight*.3){if(stab)return;stab={id:e.pointerId,x:e.clientX,y:e.clientY};s.style.left=stab.x+'px';s.style.top=stab.y+'px';s.classList.add('an')}else if(!blick)blick={id:e.pointerId,x:e.clientX,y:e.clientY};try{box.setPointerCapture(e.pointerId)}catch{}});
  box.addEventListener('pointermove',e=>{if(stab?.id===e.pointerId)lenk(e.clientX,e.clientY);else if(blick?.id===e.pointerId){G.M.dx+=(e.clientX-blick.x)*2.1;G.M.dy+=(e.clientY-blick.y)*1.7;blick.x=e.clientX;blick.y=e.clientY}});
  const los=e=>{if(stab?.id===e.pointerId){stab=null;G.stick=null;tasten();heim()}if(blick?.id===e.pointerId)blick=null};for(const n of['pointerup','pointercancel','lostpointercapture'])box.addEventListener(n,los);
  // Hinweis ist selbst der Knopf (halten geht auch), Waffen antippen
  const h=$('hin');h.addEventListener('pointerdown',e=>{e.preventDefault();h.classList.add('d');taste('KeyE',true)});for(const n of['pointerup','pointercancel','pointerleave'])h.addEventListener(n,()=>{if(h.classList.contains('d')){h.classList.remove('d');taste('KeyE',false)}});
  $('bar').addEventListener('pointerdown',e=>{const i=[...$('bar').children].indexOf(e.target.closest('#bar>div'));if(i>=0){e.preventDefault();taste('Digit'+(i+1),true);taste('Digit'+(i+1),false)}});
  // Karte mit zwei Fingern zoomen
  const gk=$('gk'),F=new Map();let ab=0;const mitte=()=>{const[a,b]=[...F.values()];return[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]};
  gk.addEventListener('pointerdown',e=>{F.set(e.pointerId,[e.clientX,e.clientY]);if(F.size==2){ab=mitte()[2];gk.dispatchEvent(new PointerEvent('pointercancel'))}if(F.size>1)e.stopImmediatePropagation()},true);
  gk.addEventListener('pointermove',e=>{if(!F.has(e.pointerId))return;F.set(e.pointerId,[e.clientX,e.clientY]);if(F.size<2)return;e.stopImmediatePropagation();const[x,y,d]=mitte();if(Math.abs(d/ab-1)>.06){gk.dispatchEvent(new WheelEvent('wheel',{deltaY:d>ab?-60:60,clientX:x,clientY:y,cancelable:true,bubbles:true}));ab=d}},true);
  for(const n of['pointerup','pointercancel','pointerleave'])gk.addEventListener(n,e=>{if(e.isTrusted)F.delete(e.pointerId)},true)}
const HAELT=new Set();
// Stab auf Bewegungstasten legen: Boote, Ski, Fallschirm und Flieger lesen nur Tasten
function tasten(){const k=G.stick,fahr=auto()&&!flug(),soll=new Set();if(k){if(k.x<-.38)soll.add('KeyA');if(k.x>.38)soll.add('KeyD');if(!fahr){if(k.y<-.38)soll.add('KeyW');if(k.y>.38)soll.add('KeyS');if(k.l>.93&&fuss())soll.add('ShiftLeft')}}
  for(const c of HAELT)if(!soll.has(c)){G.T.delete(c);HAELT.delete(c)}for(const c of soll){G.T.add(c);HAELT.add(c)}}
export function touchAn(){if(G.touch)return;baue();G.touch=true;G.ohneLock=true;G.rand=0;document.body.classList.add('touch')}
const touchAus=()=>{if(!G.touch)return;G.touch=false;G.ohneLock=false;G.stick=null;tasten();document.body.classList.remove('touch')};
export function touchBild(){if(!G.touch)return;const an=!G.pause&&!$('hud').hidden&&!G.menu;box.classList.toggle('an',an);$('tzu').classList.toggle('an',!!G.menu);if(!an){if(stab||blick||HAELT.size){stab=blick=null;G.stick=null;tasten();$('stab').classList.remove('an','lauf')}for(const k of knopf)if(k.b.classList.contains('d'))k.aus();return}
  document.body.classList.toggle('imauto',auto());for(const k of knopf){const z=k.d.wo?k.d.wo():true;if(k.b.hidden==z){if(!z)k.aus();k.b.hidden=!z}}if(stab)tasten()}
// Finger erkannt: Oberfläche an. Echte Taste gedrückt (Tastatur am iPad): wieder aus
addEventListener('pointerdown',e=>{if(e.pointerType=='touch')touchAn()},true);addEventListener('keydown',e=>{if(e.isTrusted&&!/^(INPUT|TEXTAREA)$/.test(e.target.tagName))touchAus()},true);
for(const n of['gesturestart','gesturechange','dblclick'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});document.addEventListener('touchmove',e=>{if(G.touch&&!e.target.closest?.('#start,#pause,#laden,#kleg'))e.preventDefault()},{passive:false});
if(matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches||navigator.maxTouchPoints>1&&/iPad|iPhone|Macintosh/.test(navigator.userAgent))touchAn();
