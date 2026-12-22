// Dialogleiste mit gezeichneten Porträts, Funksprüche während der Fahrt, Rückfrage nach einem Fehlschlag.
// Baut seine Elemente und sein Aussehen selbst auf, damit die Seite nicht angefasst werden muss.
import {G,cl} from './state.js';
// ---------- Figuren ----------
export const LEUTE={
  gerda:{n:'Gerda Priem',r:'Kiosk am Uferpark',bg:'#2f7f78',haut:'#ecc09c',haar:'#c3b8d6',art:'locken',brille:'rund',brille2:'#c8a03a',ober:'#8a3a5a',kragen:'perlen',mund:'#b04a4a'},
  rudi:{n:'Rudi Knabe',r:'Taxi und Ausreden',bg:'#3a5a8a',haut:'#dca57a',haar:'#6b4423',art:'kappe',hut:'#5f6b46',ober:'#c77f2a',bart:'schnauz',mund:'#8a4a3a',braue:-.18},
  zins:{n:'Dr. Almut Zins',r:'Steuerprüferin außer Dienst',bg:'#7a3a4a',haut:'#f0cba8',haar:'#23202a',art:'bob',brille:'eckig',brille2:'#15161a',ober:'#2a3350',kragen:'bluse',mund:'#a8323a',braue:.2},
  fiete:{n:'Fiete Flaute',r:'Kapitän, wird seekrank',bg:'#2a6f9a',haut:'#d99a74',haar:'#eef0ee',art:'kapitaen',hut:'#1d2f4a',ober:'#22405e',kragen:'rolli',bart:'voll',mund:'#8a3f36',braue:.1},
  kuemmel:{n:'Detlef Kümmel',r:'Buchhalter mit Gewissen',bg:'#6f6a4a',haut:'#f2cfae',haar:'#7a6a55',art:'glatze',brille:'eckig',brille2:'#6a5a44',ober:'#8a8f7a',kragen:'schlips',schweiss:1,mund:'#a8625a',braue:-.45},
  protz:{n:'Kunibert Protz',r:'Bauunternehmer',bg:'#8a2f2a',haut:'#cf8d5c',haar:'#e3bd62',art:'gel',brille:'dunkel',brille2:'#111317',ober:'#f0ece2',kragen:'gold',mund:'#7a3028',kinn:7,braue:.3},
  enno:{n:'Enno Tiede',r:'Goldschmied auf Möwenholm',bg:'#4a6a3a',haut:'#c68a5c',haar:'#3a2618',art:'wild',brille:'lupe',brille2:'#c8a03a',ober:'#5a4636',kragen:'schuerze',bart:'kinn',mund:'#7a3a30'}};
const mix=(c,k)=>{const v=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));return`rgb(${v.map(q=>Math.round(k>0?q+(255-q)*k:q*(1+k))).join()})`};
// Kopf und Schultern aus wenigen flachen Flächen, Licht von links oben. m = Mund offen 0..1, z = Augen zu
export function portraet(cv,wer,m=0,z=0,wipp=0){const p=LEUTE[wer],g=cv.getContext('2d'),s=cv.width/160;g.setTransform(s,0,0,s,0,0);g.lineJoin='round';
  const F=(c,k,...P)=>{g.fillStyle=g.strokeStyle=k?mix(c,k):c;g.lineWidth=.7;g.beginPath();for(let i=0;i<P.length;i+=2)g.lineTo(P[i],P[i+1]);g.closePath();g.fill();g.stroke()},Sp=(c,k,...P)=>{F(c,k,...P);F(c,k-.16,...P.map((v,i)=>i&1?v:160-v))},K=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
  // Hintergrund
  F(p.bg,0,0,0,160,0,160,160,0,160);F(p.bg,.14,0,0,92,0,0,104);F(p.bg,.07,92,0,160,0,60,160,0,160,0,104);F(p.bg,-.14,160,52,160,160,98,160);
  // Schultern
  const o=p.ober;F(o,.12,6,160,14,134,50,118,80,132,80,160);F(o,-.1,154,160,146,134,110,118,80,132,80,160);F(o,-.05,14,134,50,118,44,160,6,160);F(o,-.24,146,134,110,118,116,160,154,160);
  g.save();g.translate(0,wipp);const h=p.haut,kn=p.kinn||0;
  // Hals
  F(h,-.2,64,100,96,100,98,128,80,138,62,128);F(h,-.3,64,104,96,104,88,120,72,120);
  if(p.kragen=='bluse'){Sp('#f4f2ec',0,62,120,80,140,66,150,54,122)}if(p.kragen=='schlips'){Sp('#e9e6de',0,62,120,80,138,68,150,54,124);F('#7a3a3a',0,74,136,86,136,89,160,71,160);F('#7a3a3a',.15,75,136,85,136,82,144,78,144)}
  if(p.kragen=='perlen')for(let i=0;i<9;i++){const w=.35+i/8*2.44;K('#f6f0e2',80-Math.cos(w)*23,121+Math.sin(w)*14,3.1);K('#fff',79-Math.cos(w)*23,120+Math.sin(w)*14,1)}
  if(p.kragen=='rolli'){F(o,.2,60,116,80,122,80,136,56,130);F(o,.02,100,116,80,122,80,136,104,130)}if(p.kragen=='gold'){Sp('#2a2d35',0,62,120,80,140,64,156,50,122);F('#d8a82a',0,75,138,85,138,88,160,72,160);F('#f2cf5a',0,75,138,85,138,81,147)}if(p.kragen=='schuerze'){F('#8a6a44',0,52,142,108,142,112,160,48,160);Sp('#6a5034',0,52,142,58,118,63,119,59,142)}
  // Haare hinten
  const H=p.haar;if(p.art=='bob'){Sp(H,.1,42,62,48,34,80,24,80,112,50,112,42,96)}if(p.art=='locken'){for(const[x,y,r]of[[46,54,15],[42,72,13],[46,90,11],[114,54,15],[118,72,13],[114,90,11]])K(mix(H,x<80?-.02:-.22),x,y,r)}if(p.art=='wild'){Sp(H,.08,38,60,44,34,56,24,80,18,80,100,46,96,36,80)}
  // Ohren, Gesicht aus sechs Flächen
  if(p.art!='bob'){Sp(h,-.08,49,66,44,68,46,84,52,86)}
  F(h,.1,52,52,80,46,80,78,60,82,50,72);F(h,-.07,108,52,80,46,80,78,100,82,110,72);F(h,.02,50,72,60,82,68,113+kn,55,98);F(h,-.2,110,72,100,82,92,113+kn,105,98);F(h,.05,60,82,80,78,80,117+kn,68,113+kn);F(h,-.12,100,82,80,78,80,117+kn,92,113+kn);
  // Augen
  for(const e of[-1,1]){const x=80+e*13,y=73;if(p.brille=='dunkel')break;F('#fbf8f2',e>0?-.06:0,x-6.5,y,x,y-4.2+z*4,x+6.5,y,x,y+3.6-z*3.4);if(z<.6)K('#2a2420',x+.6,y-.2,2.7);F(h,e>0?-.26:-.12,x-7,y-.5,x,y-5,x+7,y-.5,x,y-3.4+z*4)}
  // Brauen, Nase, Mund
  const b=p.braue||0,bf=p.art=='kapitaen'?'#dfe2e0':H;for(const e of[-1,1]){const i=e*6;F(bf,-.25,80+i,64+b*8,80+e*21,63-b*7,80+e*21,60-b*7,80+i,60.5+b*8)}
  F(h,.2,80,70,74,90,80,92);F(h,-.24,80,70,86,90,80,92);
  const y=101,d=1+m*6;if(p.bart=='voll'){F(H,.05,51,80,60,92,80,94,80,134,62,124,52,104);F(H,-.14,109,80,100,92,80,94,80,134,98,124,108,104);F(H,-.03,66,94,80,91,94,94,88,99,72,99)}
  if(p.bart=='kinn'){F(H,.05,60,98,70,108,80,110,80,130,66,120);F(H,-.15,100,98,90,108,80,110,80,130,94,120)}
  F(p.mund,0,70,y,80,y-1.6,90,y,80,y+1.5+d);if(m>.25)F('#3a1512',0,73,y+.6,87,y+.6,80,y+d);
  if(p.bart=='schnauz'){F(H,.08,80,91,64,98,62,103,80,99);F(H,-.12,80,91,96,98,98,103,80,99)}
  // Haare vorn, Hüte
  if(p.art=='locken'){F(H,-.05,48,60,58,40,80,34,102,40,112,60,100,53,80,49,60,53)}if(p.art=='locken')for(const[x,y,r]of[[54,42,13],[68,34,14],[84,32,14],[100,38,13],[80,20,12]])K(mix(H,x<82?.08:-.1),x,y,r);
  if(p.art=='bob'){F(H,.16,46,70,50,38,80,28,80,54,58,56,52,72);F(H,-.02,114,70,110,38,80,28,80,54,102,56,108,72);F(H,.3,56,42,76,33,70,46)}
  if(p.art=='glatze'){F(h,.16,52,54,58,38,80,32,80,48);F(h,-.02,108,54,102,38,80,32,80,48);Sp(H,0,49,74,47,58,54,48,54,66);F(h,.4,64,40,76,37,70,43)}
  if(p.art=='gel'){F(H,.18,49,60,50,40,66,28,80,30,76,46,58,52);F(H,-.06,111,60,112,42,98,28,80,30,76,46,102,52);F(H,.42,60,40,80,31,96,36,78,38);Sp(H,-.1,49,58,54,54,53,74,49,72)}
  if(p.art=='wild'){F(H,.14,46,64,48,40,60,28,80,24,80,48,64,46,56,60);F(H,-.06,114,64,112,40,100,28,80,24,80,48,96,46,104,60);F(H,.24,56,38,74,27,70,42);F(H,.08,84,28,99,33,96,44)}
  if(p.art=='kappe'){Sp(H,0,49,72,48,56,55,52,54,70);F(p.hut,.16,44,54,50,36,80,28,80,54);F(p.hut,-.06,116,54,110,36,80,28,80,54);F(p.hut,-.28,46,54,114,54,104,62,80,60,56,62);F(p.hut,.3,58,38,78,31,70,42)}
  if(p.art=='kapitaen'){Sp(H,-.04,48,78,47,58,55,56,54,76);F('#f4f2ec',0,38,40,58,22,80,20,80,46,46,48);F('#f4f2ec',-.16,122,40,102,22,80,20,80,46,114,48);F(p.hut,.1,47,46,80,42,80,55,49,57);F(p.hut,-.15,113,46,80,42,80,55,111,57);F('#0f1622',0,52,56,80,54,108,56,96,63,80,64,64,63);F('#e0b23a',0,80,40,86,46,80,53,74,46);F('#fbe08a',0,80,40,80,53,74,46)}
  // Brillen
  g.lineWidth=2.4;g.strokeStyle=p.brille2||'#000';const st=(f)=>{for(const e of[-1,1]){g.beginPath();f(e);g.stroke()}g.beginPath();g.moveTo(77,72);g.lineTo(83,72);g.stroke()};
  if(p.brille=='rund'){st(e=>g.arc(80+e*13.5,74,11,0,7));g.fillStyle='#ffffff30';for(const e of[-1,1]){g.beginPath();g.arc(80+e*13.5,74,10,3.4,5);g.fill()}}if(p.brille=='eckig'){st(e=>g.rect(80+e*13.5-10,67,20,13));Sp('#ffffff',0,0,0,0,0,0,0)}
  if(p.brille=='dunkel'){for(const e of[-1,1]){F('#15171c',0,80+e*2.5,67,80+e*27,66,80+e*25,79,80+e*13,83,80+e*4,79);F('#5a6a86',0,80+e*13-8,69,80+e*13+3,68.5,80+e*13-5,76)}F('#15171c',0,76,67,84,67,84,71,76,71)}
  if(p.brille=='lupe'){g.beginPath();g.arc(93,73,9.5,0,7);g.stroke();g.fillStyle='#bfe8ff55';g.fill();g.beginPath();g.moveTo(102,76);g.lineTo(111,96);g.stroke()}
  if(p.schweiss){F('#a8dcf4',0,104,46,108.5,55,104,59,99.5,55);F('#e8f8ff',0,104,48,104,57,101,55)}
  g.restore()}
// ---------- Elemente ----------
const st=document.createElement('style');st.textContent=`
#dlg{position:fixed;left:50%;bottom:26px;width:min(860px,94vw);transform:translate(-50%,26px);opacity:0;pointer-events:none;display:flex;align-items:stretch;background:#0b2a30f2;border-radius:18px;box-shadow:0 0 0 2px #fff1d62e,0 18px 50px #000a;transition:opacity .22s,transform .3s cubic-bezier(.2,.9,.3,1.15);z-index:5;color:#fff1d6}
#dlg.an{opacity:1;transform:translate(-50%,0);pointer-events:auto;cursor:pointer}
#dlg canvas{width:148px;height:148px;margin:-18px 0 14px 16px;border-radius:14px;box-shadow:0 0 0 3px #ffc847,0 8px 18px #0008;flex:none}
#dlg canvas.neu{animation:dlgp .28s}@keyframes dlgp{from{transform:translateX(-10px) scale(.95);opacity:.2}}
#dlg>div{flex:1;padding:15px 20px 40px 22px;position:relative}#dlg b{font:400 20px/1.15 Bungee,Impact,sans-serif;color:#ffc847}#dlg small{font-size:15px;opacity:.72;margin-left:10px}#dlg p{margin:7px 0 0;font-size:21px;line-height:1.32;min-height:56px}
#dlg footer{position:absolute;right:18px;left:22px;bottom:11px;display:flex;gap:8px;align-items:center;font-size:15px;opacity:.85}#dlg footer i{width:7px;height:7px;border-radius:50%;background:#fff1d640;transition:background .2s}#dlg footer i.an{background:#ffc847}#dlg footer kbd{min-width:24px;height:24px;font-size:14px;background:#fff1d6;color:#1a1a1a}#dlg footer kbd:first-of-type{margin-left:auto}
#hud #ul,#hud #bar,#hud #job,#hud #tacho,#hud #mel{transition:opacity .25s}#hud.ruhe #ul,#hud.ruhe #bar,#hud.ruhe #job,#hud.ruhe #tacho,#hud.ruhe #mel,#hud.ruhe #fk{opacity:0}
#ruf{position:fixed;left:50%;bottom:96px;transform:translate(-50%,14px);opacity:0;display:flex;gap:12px;align-items:center;max-width:min(560px,60vw);background:#0b2a30e6;border-radius:14px;padding:8px 18px 8px 8px;pointer-events:none;transition:opacity .25s,transform .3s;z-index:4;color:#fff1d6;font-size:18px;line-height:1.25}#ruf.an{opacity:1;transform:translate(-50%,0)}#ruf canvas{width:62px;height:62px;border-radius:10px;flex:none}#ruf b{display:block;font-size:14px;color:#ffc847}
#wahl{position:fixed;inset:0;display:grid;place-items:center;background:#0009;z-index:6;color:#fff1d6;animation:auf .3s}#wahl>div{background:#0d3f47;border-radius:18px;padding:26px 32px;max-width:520px;box-shadow:0 20px 60px #000b;text-align:center}#wahl h2{font:400 34px/1.05 Bungee,Impact,sans-serif;color:#ff5136}#wahl.gut h2{color:#ffc847}#wahl p{margin:10px 0 18px;font-size:19px}#wahl button{display:inline-flex;align-items:center;gap:9px;margin:5px;padding:11px 18px;border-radius:11px;background:#ffc847;color:#1a1a1a;font-weight:700;font-size:18px;transition:transform .12s}#wahl button+button{background:#fff1d626;color:#fff1d6}#wahl button:hover{transform:translateY(-2px)}#wahl kbd{background:#0003;min-width:24px;height:24px}
#sucher{position:fixed;inset:0;pointer-events:none;opacity:0;transition:opacity .25s;z-index:3}#sucher.an{opacity:1}#sucher i{position:absolute;width:46px;height:46px;border:3px solid #fff;opacity:.9;transition:border-color .2s}#sucher.gut i{border-color:#7ed957}#sucher i:nth-child(1){left:22%;top:16%;border-right:0;border-bottom:0}#sucher i:nth-child(2){right:22%;top:16%;border-left:0;border-bottom:0}#sucher i:nth-child(3){left:22%;bottom:20%;border-right:0;border-top:0}#sucher i:nth-child(4){right:22%;bottom:20%;border-left:0;border-top:0}#sucher b{position:absolute;left:50%;top:18%;transform:translateX(-50%);background:#000a;border-radius:9px;padding:5px 14px;font-size:18px}
#foto{position:fixed;right:34px;top:34%;width:250px;background:#fbf8f0;color:#2a2420;padding:10px 10px 12px;transform:rotate(4deg);box-shadow:0 14px 34px #000a;z-index:4;pointer-events:none;font-size:16px;line-height:1.2;text-align:center;animation:foto 4.6s forwards}#foto canvas{width:100%;display:block;margin-bottom:7px}@keyframes foto{0%{opacity:0;transform:translateY(-30px) rotate(-3deg)}7%{opacity:1;transform:rotate(4deg)}90%{opacity:1;transform:rotate(4deg)}100%{opacity:0;transform:translateX(40px) rotate(7deg)}}
#blende{position:fixed;inset:0;background:#fff;pointer-events:none;z-index:5;animation:blende .5s forwards}@keyframes blende{to{opacity:0}}
#jmess{margin-top:9px;font-size:14px;line-height:1.1}#jmess div{height:9px;border-radius:5px;background:#0008;overflow:hidden;margin-top:4px}#jmess i{display:block;height:100%;border-radius:5px;transition:width .15s,background .3s}`;document.head.append(st);
const el=(t,id,h)=>{const e=document.createElement(t);e.id=id;e.innerHTML=h;document.body.append(e);return e};
const D=el('div','dlg','<canvas width="296" height="296"></canvas><div><b></b><small></small><p></p><footer></footer></div>'),R=el('div','ruf','<canvas width="124" height="124"></canvas><span><b></b><span></span></span>'),S=el('div','sucher','<i></i><i></i><i></i><i></i><b></b>');D.setAttribute('role','dialog');
// ---------- Szene: hält die Steuerung an, bis alle Zeilen durch sind ----------
let sz=null,wahl=null;
const ruhe=an=>document.getElementById('hud').classList.toggle('ruhe',!!an);
export const offen=()=>!!(sz||wahl);
export function szene(L,danach){if(!L?.length){danach?.();return}if(sz)schluss(false);G.hud?.zu();G.menu='dialog';sz={L,i:-1,danach,t:0};G.T?.clear();if(G.M)G.M.l=G.M.r=0;D.classList.add('an');ruhe(1);R.classList.remove('an');zeile();if(!sz.uhr){sz.uhr=setInterval(tipp,33)}}
function zeile(){const s=sz;s.i++;if(s.i>=s.L.length)return schluss(true);const[wer,text]=s.L[s.i],p=LEUTE[wer];s.n=0;s.text=text;D.querySelector('b').textContent=p.n;D.querySelector('small').textContent=p.r;D.querySelector('p').textContent='';const c=D.querySelector('canvas');if(s.wer!=wer){c.classList.remove('neu');void c.offsetWidth;c.classList.add('neu')}s.wer=wer;portraet(c,wer);
  D.querySelector('footer').innerHTML=s.L.map((_,i)=>`<i class="${i<=s.i?'an':''}"></i>`).join('')+'<kbd>E</kbd> weiter <kbd>X</kbd> überspringen'}
function tipp(){const s=sz;if(!s)return;s.t++;const voll=s.n>=s.text.length;if(!voll){s.n=Math.min(s.text.length,s.n+2);D.querySelector('p').textContent=s.text.slice(0,s.n)}const z=s.t%110;portraet(D.querySelector('canvas'),s.wer,voll?0:Math.abs(Math.sin(s.t*.55)),z<4?1:0,Math.sin(s.t*.06)*.8)}
export function weiter(){const s=sz;if(!s)return;if(s.n<s.text.length){s.n=s.text.length;D.querySelector('p').textContent=s.text;return}zeile()}
export function schluss(ruf=true){const s=sz;if(!s)return;clearInterval(s.uhr);sz=null;ruhe(0);D.classList.remove('an');if(G.menu=='dialog')G.menu=null;if(ruf){fang();s.danach?.()}}
const fang=()=>{if(document.pointerLockElement||G.ohneLock||G.pause)return;try{document.getElementById('welt').requestPointerLock()?.catch?.(()=>{})}catch{}};
// Rückfrage: [[Taste, Text, f], ...]. Die erste Antwort ist die empfohlene
export function frage(titel,text,A,gut){wahl?.e.remove();if(sz)schluss(false);G.hud?.zu();G.menu='dialog';G.T?.clear();document.exitPointerLock?.();const e=el('div','wahl','<div><h2></h2><p></p></div>');if(gut)e.className='gut';e.querySelector('h2').textContent=titel;e.querySelector('p').textContent=text;const zu=f=>{e.remove();wahl=null;if(G.menu=='dialog')G.menu=null;fang();f?.()};for(const[t,n,f]of A){const b=document.createElement('button'),k=document.createElement('kbd');k.textContent=t;b.append(k,n);b.onclick=()=>zu(f);e.firstChild.append(b)}wahl={e,A,zu}}
export const frageWeg=()=>{if(wahl)wahl.zu()};
// Eingaben gehören der Dialogleiste, solange sie offen ist
addEventListener('keydown',e=>{if(!sz&&!wahl||e.target.tagName=='INPUT'||G.pause)return;e.stopImmediatePropagation();e.preventDefault();if(e.repeat)return;const k=e.code;
  if(wahl){const a=k=='Enter'||k=='Space'?wahl.A[0]:k=='Escape'?wahl.A[wahl.A.length-1]:wahl.A.find(a=>k=='Key'+a[0]);if(a)wahl.zu(a[2]);return}
  if(k=='KeyX'||k=='Escape')schluss(true);else if(['KeyE','Space','Enter','KeyF'].includes(k))weiter()},true);
addEventListener('mousedown',e=>{if(!sz||wahl||G.pause)return;e.stopImmediatePropagation();e.preventDefault();if(e.button==0)weiter()},true);
// ---------- Funkspruch: läuft nebenher, eine Meldung nach der anderen ----------
const schl=[];let rT=0,rA=0;
export function sag(wer,text,s=0){schl.push([wer,text,s||2+text.length*.055])}
export const sagWeg=()=>{schl.length=0;rT=0;R.classList.remove('an')};
export function rufSchritt(){if(sz||wahl)return;if(rA&&G.t>rT){rA=0;R.classList.remove('an');rT=G.t+.35;return}if(!rA&&G.t>rT&&schl.length){const[w,t,s]=schl.shift();portraet(R.firstChild,w);R.querySelector('b').textContent=LEUTE[w].n;R.querySelector('span span').textContent=t;R.classList.add('an');rA=1;rT=G.t+s}}
// ---------- Balken im Auftragsfeld ----------
let M=null;
export function mess(name,w,f='#7ed957'){if(!M){M=document.createElement('div');M.id='jmess';M.innerHTML='<span></span><div><i></i></div>';document.getElementById('job').append(M)}M.hidden=!name;if(!name)return;const s=M.firstChild,i=M.lastChild.firstChild;if(s.textContent!=name)s.textContent=name;i.style.width=cl(w,0,1)*100+'%';i.style.background=f}
// ---------- Kamera ----------
export function sucher(an,text,gut){S.classList.toggle('an',!!an);S.classList.toggle('gut',!!gut);if(an&&S.lastChild.textContent!=text)S.lastChild.textContent=text}
export function knips(text){const alt=document.getElementById('foto');alt?.remove();G.bild?.(.001);const w=document.getElementById('welt'),e=el('div','foto','<canvas width="460" height="320"></canvas><span></span>'),q=Math.min(w.width/460,w.height/320)*.8;try{e.firstChild.getContext('2d').drawImage(w,(w.width-460*q)/2,(w.height-320*q)/2,460*q,320*q,0,0,460,320)}catch{}e.lastChild.textContent=text;const b=el('div','blende','');setTimeout(()=>b.remove(),600);setTimeout(()=>e.remove(),4700)}
