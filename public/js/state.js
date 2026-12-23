// Gemeinsamer Spielzustand und kleine Helfer
export const G={t:0,uhr:0,cars:new Map(),peds:new Map(),spieler:new Map(),proj:[],me:null,pid:0,n:1,taken:new Map(),fx:[],solo:true,pause:true,netz:null,hud:null,ton:null,E:null};
export const TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,hyp=Math.hypot;
export const wd=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};          // kürzester Winkelabstand
export const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
export const dist=(a,b)=>hyp(a.x-b.x,a.z-b.z);
const SITZ=Math.random().toString(36).slice(2,8);
export const neueId=p=>`${p}${SITZ}-${G.n++}`;                                                      // je Browser eindeutig
// Aussehen aus einer Zahl, damit alle Mitspieler dieselbe Person sehen
const HAUT=['#f0c8a4','#e0ac82','#c68a5c','#8f5a38','#5f3a26'],OBEN=['#c8503a','#3a5a8a','#2a2d35','#5a8a5a','#d98fb0','#e8b84a','#f0ece2','#6a4a8a','#2f8f8a','#8a3a3a'],UNTEN=['#2c3a55','#3a3a3a','#6a5a44','#22242a','#4a5a6a'];
// Schrittphase je Meter: gehen in kurzen, laufen in langen Schritten
export const takt=v=>v*Math.max(2.35,Math.min(4.4,5.1-v*.55));
const LK=new Map();
export function look(seed,typ='zivil'){const key=typ+seed;let k=LK.get(key);if(k)return k;const h=n=>{let x=Math.sin(seed*12.9898+n*78.233)*43758.5453;return x-Math.floor(x)},p=(a,n)=>a[h(n)*a.length|0];
  k={haut:p(HAUT,1),oben:p(OBEN,2),unten:p(UNTEN,3),gr:.95+h(7)*.1,kopf:[0,1,2,3,4,0,1,7,8,11,12,13,14,6][h(4)*14|0],rumpf:[0,0,1,1,2,3,3,6][h(5)*8|0]};if(k.kopf==5||k.kopf==6)k.kopf-=5;if(k.rumpf==6){k.kopf=[2,3,8,11,14,12][h(6)*6|0];k.gr-=.03};
  if(typ=='cop'){k.kopf=9;k.rumpf=4;k.oben='#2f5fae';k.unten='#1d2a4a'}if(typ=='swat'){k.kopf=10;k.rumpf=5;k.oben='#2a2f36';k.unten='#23272d'}if(typ=='gang'){k.kopf=seed%3?7:3;k.rumpf=3;k.oben='#6a3a9a';k.unten='#22242a'}if(typ=='boss'){k.kopf=0;k.rumpf=2;k.oben='#f0ece2';k.unten='#f0ece2'}if(typ=='wache'){k.kopf=7;k.rumpf=4;k.kopf=[0,3,4,1][seed%4];k.oben='#5a6a78';k.unten='#22262c'}if(typ=='verk'){k.kopf=4;k.rumpf=1;k.oben='#6a4a2a';k.unten='#3a3a3a'}
  if(LK.size>4000)LK.clear();LK.set(key,k);return k}
