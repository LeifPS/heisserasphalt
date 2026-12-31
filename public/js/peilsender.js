// Peilsender: für 10.000 $ beim Schmuggler im Hafenviertel. Wer ihn hat, sieht Mitspieler auf Minikarte und Karte (karte.js fragt G.peil())
// und kann ihnen in der Handy-App „Peilsender“ folgen. Gekauft wird einmal, gespeichert in stat.peil
import {MB,M4,MAT as M} from './engine.js';
import {G,hyp,look} from './state.js';
import {W,SPAET,N,mitte,nah,boden,kol} from './world.js';
import {LEBEN,ANGEBOTE,IMMER} from './neuleben.js';
import {drawPed} from './draw.js';
import {ARTEN,ortName,weite} from './karte.js';
import {APPS,zeige,mal} from './handy.js';
const PREIS=10000,kinder=true,wer=()=>G.kind?'Tüftler':'Schmuggler',hat=()=>!!G.me?.stat.peil,sag=(a,b,s=4)=>G.hud.meldung(a,b,s),zu=o=>hyp(o.x-G.me.x,o.z-G.me.z);
ARTEN.schmuggler={get n(){return wer()},get d(){return'Verkauft Peilsender'},g:'laden',p:3};
// ---------- Stand am Hafen: erste freie Stelle auf dem Gehweg der südlichen Blöcke ----------
let ST=null;
SPAET.push(E=>{const frei=(x,z)=>{for(const c of nah(x,z))if(x>c.x0-2.2&&x<c.x1+2.2&&z>c.z0-2.2&&z<c.z1+2.2&&c.y1>.4)return false;for(const p of W.props)if(hyp(p.x-x,p.z-z)<3)return false;for(const L of[...Object.values(W.orte),...Object.values(W.alle).flat()])if(L&&hyp(L.x-x,L.z-z)<9)return false;return true};
  for(const j of[N-1,N-2])for(let i=0;i<N&&!ST;i++)for(const[dx,dz]of[[0,1],[1,0],[-1,0],[0,-1]])for(const t of[14,-14,8,-8,0]){const x=mitte(i)+dx*26.2+(dz?t:0),z=mitte(j)+dz*26.2+(dx?t:0);if(!ST&&frei(x,z))ST={x,z,h:Math.atan2(dx,dz),dx,dz}}
  if(!ST){console.warn('Peilsender: kein Platz für den Schmuggler');return}
  const y=ST.y=boden(ST.x,ST.z),b=new MB();b.at(ST.x,y,ST.z,ST.h,()=>{
    b.box(0,.86,.75,1.7,.07,.7,'#5a4632');for(const s of[1,-1])for(const q of[.48,1.02])b.box(s*.76,.42,q,.06,.84,.06,'#3a2e22');                                       // Klapptisch
    b.box(1.35,.4,-.1,.8,.8,.8,'#7a5c38').box(1.35,1.06,-.12,.6,.5,.6,'#6a4e30').box(-1.35,.35,0,.75,.7,.75,'#6a4e30').box(1.35,.4,.31,.84,.1,.03,'#4a3826');                // Kisten
    for(const[x,z]of[[-.5,.7],[-.15,.85],[.2,.68]])b.box(x,.93,z,.17,.06,.24,'#15191c').box(x,.965,z-.02,.11,.02,.1,'#4dffb0',M.LEUCHT).cyl(x+.06,1.03,z-.1,.008,.008,.2,'#aab0b8',M.METALL,5); // Peilsender
    b.cyl(.66,1,.75,.09,.07,.2,'#c8a040',M.METALL,10).ball(.66,1.16,.75,.08,.1,.08,'#ffd98a',M.LEUCHT,8)});E.mesh(b,{stat:1});
  const s=Math.abs(ST.dx);kol(ST.x+ST.dx*.4-(s?.4:.85),ST.z+ST.dz*.4-(s?.85:.4),ST.x+ST.dx*.8+(s?.3:.85),ST.z+ST.dz*.8+(s?.85:.3),y,y+.9);
  (G.kartenOrte??=[]).push({x:ST.x,z:ST.z,get n(){return wer()+' Nino'},get d(){return hat()?'Peilsender, hast du schon':'Verkauft Peilsender für 10.000 $'},art:'schmuggler',kinder})});
const NINO={...look(4711),oben:'#1d2126',unten:'#2a2f36'};
LEBEN.push({get x(){return ST?.x??1e9},get z(){return ST?.z??1e9},r:110,zeichne(){if(!ST)return;const m=G.me,d=zu(ST),blick=Math.atan2(m.x-ST.x,m.z-ST.z)-ST.h,w=Math.atan2(Math.sin(blick),Math.cos(blick));drawPed({x:ST.x-ST.dx*.15,y:ST.y,z:ST.z-ST.dz*.15,h:ST.h+(d<9&&Math.abs(w)<1.4?w*.5:Math.sin(G.t*.5)*.25),look:d<9&&Math.abs(w)<1.4?w*.4:Math.sin(G.t*.8)*.4,k:NINO,v:0,gang:0})}});
// ---------- Kaufen ----------
const geraet=cv=>{const g=cv.getContext('2d'),w=cv.width,h=cv.height,x=w/2,y=h/2+8;g.clearRect(0,0,w,h);g.strokeStyle='#aab6bd';g.lineWidth=4;g.beginPath();g.moveTo(x+18,y-26);g.lineTo(x+18,y-52);g.stroke();g.fillStyle='#12181c';g.strokeStyle='#4a5a62';g.lineWidth=3;g.beginPath();g.roundRect(x-30,y-28,60,66,10);g.fill();g.stroke();g.fillStyle='#0c3a2c';g.beginPath();g.arc(x,y,20,0,7);g.fill();g.strokeStyle='#4dffb0';g.lineWidth=2;for(const r of[7,14,20]){g.beginPath();g.arc(x,y,r,0,7);g.stroke()}g.fillStyle='#ff7ab0';g.beginPath();g.arc(x+8,y-7,4,0,7);g.fill()};
const kaufen=()=>G.hud.menue(`${wer()} Nino`,G.kind?'„Selbst gebaut! Damit findest du deine Freunde.“':'„Vom Laster gefallen. Und du hast mich nie gesehen.“',()=>[{id:'peilsender',n:'Peilsender',i:hat()?'Schau aufs Handy, App „Peilsender“':'Zeigt dir alle Mitspieler im Raum auf der Karte, für immer',p:hat()?0:PREIS,gratis:hat()?'Hast du':'',aus:hat(),mal:geraet,kinder,f(){if(hat())return;G.me.stat.peil=1;G.hud.zu();G.ton?.jubel?.();sag('Peilsender gekauft','Mitspieler sind jetzt auf deiner Karte. Im Handy kannst du ihnen folgen.',6)}}]);
ANGEBOTE.push(()=>{const m=G.me;if(!ST||m.car||m.tot||m.fahrt||zu(ST)>2.6)return null;return{t:`Mit ${wer()} Nino reden`,kinder,f:kaufen}});
// ---------- Peilen ----------
const aus=new Set();let folgt=null,fT=0,ma=null;const da=s=>s&&s.da&&!s.tot;
// Alle gepeilten Mitspieler. Ohne Gerät leer, dann zeigt die Karte wie bisher niemanden
// Die eigene Familie sieht man auch ohne Gerät
G.peil=()=>[...G.spieler.values()].filter(s=>(hat()||G.famMit?.(s.id))&&da(s)&&!aus.has(s.id));
IMMER.push(dt=>{for(const id of aus)if(!G.spieler.has(id))aus.delete(id);if(folgt==null)return;const s=G.spieler.get(folgt);
  if(!s){folgt=null;if(G.marke==ma)G.marke=null;return sag('Signal verloren','Die Person ist nicht mehr in der Stadt.')}
  if(ma&&G.marke!=ma){folgt=ma=null;if(zu(s)<30)sag(`${s.name} gefunden`,'Du bist ganz in der Nähe.');return}   // angekommen oder anderes Ziel gewählt
  if((fT-=dt)>0||!da(s))return;fT=2.5;if(!ma||hyp(ma.x-s.x,ma.z-s.z)>12)G.marke=ma={x:s.x,z:s.z,r:5,n:s.name}});
const folge=s=>{folgt=s.id;ma=null;fT=0;aus.delete(s.id);G.hud.zu();sag(`Du folgst ${s.name}`,'Die Route geht mit, solange das Signal da ist.')},stopp=()=>{if(G.marke==ma)G.marke=null;folgt=ma=null};
APPS.push({id:'peil',n:'Peilsender',kinder,da:hat,farbe:'linear-gradient(#2fc890,#0c5a48)',bild:'M12 2a10 10 0 1 0 10 10h-2.200a7.8 7.8 0 1 1-7.8-7.800zM12 6.500a5.5 5.5 0 1 0 5.5 5.500h-2.200A3.3 3.3 0 1 1 12 8.700zM20.5 2l1.5 1.5-8.6 8.600a1.6 1.6 0 1 1-1.5-1.500z',seite(id){const s=id!=null&&G.spieler.get(id);
  if(s)return[{t:s.name,s:da(s)?`${weite(zu(s))} entfernt, ${ortName(s.x,s.z)}`:'Gerade kein Signal',kinder},folgt==s.id?{id:'peil-stopp',t:'Nicht mehr folgen',kinder,f:stopp}:{id:'peil-folge',t:'Folgen',s:'Route, die mitwandert',aus:!da(s),kinder,f:()=>folge(s)},{id:'peil-sicht',t:'Auf der Karte zeigen',k:aus.has(s.id)?'Aus':'An',kinder,f(){aus.has(s.id)?aus.delete(s.id):aus.add(s.id)}}];
  if(!G.spieler.size)return[{t:'Kein Signal',s:G.netz?'Noch niemand sonst im Raum. Teile den Raum-Link aus der Pause.':'Du spielst allein. Mit Freunden siehst du sie hier.',kinder}];
  return[...G.spieler.values()].sort((a,b)=>zu(a)-zu(b)).map(s=>({id:'peil-'+s.id,t:s.name,s:!s.da?'Gerade kein Signal':s.tot?'Ausgeknockt':ortName(s.x,s.z),k:folgt==s.id?'Folgst du':aus.has(s.id)?'Aus':s.da?weite(zu(s)):'',kinder,f:()=>zeige('peil',s.id)}))}});
// Entfernungen in der offenen App laufen mit
let aT=0;IMMER.push(dt=>{if((aT-=dt)>0)return;aT=2;if(G.menu=='handy'&&document.querySelector('#handy [id^="peil-"]')&&!document.querySelector('#handy main:hover')){mal();for(const e of document.querySelectorAll('#handy .z'))e.style.animation='none'}});
