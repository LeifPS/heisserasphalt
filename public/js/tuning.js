// Eigene Autos, Autohaus und Tuning. Nur gekaufte Wagen (c.eigen) lassen sich umbauen; geklaute bekommen höchstens neue Farbe und Schilder.
// Der Umbau hängt am Fahrzeugtyp: stat.tuning[typ] = {co Farbe, m Motor, r Reifen, p Rahmen, n Nitro (je 0–3), s Spoiler, fe Felgen, u Unterlicht}
import {G,cl,hyp,rnd,pick} from './state.js';
import {CARS,SPEC,wheel,DK} from './models.js';
import {M4,MB,MAT} from './engine.js';
import {modell,FARBE} from './draw.js';
import {W,boden,nah,aussen} from './world.js';
import {neuesAuto,vF,rauch} from './physik.js';
import {umlackiert} from './fahndung.js';
import {heil,delle} from './schaeden.js';
const euro=n=>Math.round(n).toLocaleString('de-DE')+' $';
export const LACKE=['#e8342a','#e8641c','#f2b21c','#f4f1e8','#1c1e24','#8d949c','#1f7a5a','#7fc43a','#57c0b0','#2f6fd8','#1f2f6a','#6a3fa0','#d98fb0','#7a4a2a'];
export const LICHT=['','#38e0ff','#ff3fb4','#7dff4a','#ffb52e','#a46bff','#ff3b30'];
const LACKN=['Feuerrot','Orange','Gelb','Creme','Schwarz','Silber','Tannengrün','Hellgrün','Türkis','Blau','Nachtblau','Lila','Rosa','Kupfer'];
const FELGEN=[null,[0,'#c9ced4'],[1,'#22252b'],[2,'#e6c65a'],[3,'#ff5136'],[4,'#f4f4f0']],FN=['Serie','Silber','Schwarz','Gold','Rot','Weiß'],SN=['ohne','klein','Sport','Rennflügel'],LN=['aus','Eisblau','Pink','Grün','Orange','Lila','Rot'];
const TEILE={m:{n:'Motor',p:[1100,3200,8500],i:['schneller und kräftiger','deutlich mehr Leistung','alles, was geht']},r:{n:'Reifen',p:[700,2100,5600],i:['mehr Haftung','Sportreifen','Rennreifen']},p:{n:'Rahmen',p:[500,1500,3800],i:['hält mehr aus','verstärkt','Überrollkäfig']},n:{n:'Nitro',p:[2400,6000,14000],i:['kurzer Schub','längerer Schub','lädt schnell nach']}};
const st=()=>{const s=G.me.stat;s.autos??=[];if(!s.autos.includes('limousine'))s.autos.unshift('limousine');return s},akte=k=>{const s=G.me.stat;return(s.tuning??={})[k]??={}};
const faktor=k=>cl((CARS[k].p||CARS[k].w*4)/6000,.6,5),taugt=k=>!!CARS[k]&&!CARS[k].flug&&!CARS[k].boot&&k!='panzer';
export const preis=k=>CARS[k].p||CARS[k].w*4;
// ---------- Zustand eigener Wagen ----------
// stat.kap[typ] = Anteil 0..1, 0 = Schrott, fehlt = heil. Wird laufend gemerkt, damit Rufen und Abholen nichts reparieren
const kap=()=>G.me.stat.kap??={};
const merkeKap=c=>{if(!c.eigen||!c.own||c.leih)return;const f=c.wreck||c.hp<=0||c.versinkt?0:Math.round(c.hp/c.max*100)/100,K=kap();if(f>=.98)delete K[c.kind];else if(K[c.kind]!==f)K[c.kind]=f};
export const schrott=k=>G.me.stat.kap?.[k]===0;
export const flicken=k=>{delete kap()[k];for(const c of[...G.cars.values()])if(c.eigen&&c.own&&c.kind==k&&(c.wreck||c.hp<=0||c.versinkt))G.cars.delete(c.id)};
// Aus Schrott wieder ein Auto machen kostet 8 % vom Preis. Der alte Meridian geht notfalls umsonst, damit niemand ganz ohne Auto dasteht
export const kosten=k=>{const p=Math.round(Math.max(80,Math.min(4000,preis(k)*.08))/10)*10;return k=='limousine'?Math.min(p,G.me.geld):p};
// Schrott gerufen: erst zahlen, dann kommt er. Oder den Meridian nehmen
export function schrottMenue(k,holen){G.hud.menue(`${CARS[k].n} ist Schrott`,'Der Abschleppdienst hat ihn. Erst reparieren, dann fährt er wieder.',()=>{const L=[{id:'s-heil',kinder:true,n:'Reparieren und bringen',car:k,farbe:G.me.stat.tuning?.[k]?.co,p:kosten(k),gratis:kosten(k)?'':'Kostenlos',i:'Danach ist er wie neu',f(){flicken(k);G.hud.zu();holen(k)}}];if(k!='limousine'&&!schrott('limousine')&&!G.famBelegt?.('limousine'))L.push({id:'s-alt',kinder:true,n:CARS.limousine.n,car:'limousine',farbe:G.me.stat.tuning?.limousine?.co,p:0,gratis:'Bringen',i:'Der Alte tut es auch',f(){G.hud.zu();holen('limousine')}});return L})}
// ---------- Fahrwerte ----------
export function werte(c){const d=CARS[c.kind],t=c.tu;if(!t||!(t.m||t.r))return d;const q=(t.m||0)*4+(t.r||0);if(c.tuQ!==q){c.tuQ=q;const m=t.m||0,r=t.r||0;c.tuW={...d,v:d.v*(1+[0,.03,.07,.12][m]),a:d.a*(1+[0,.1,.2,.32][m]),g:d.g*(1+[0,.05,.1,.16][r])}}return c.tuW}
const ausruesten=(c,t)=>{c.tu={...t};if(t.co)c.color=t.co;const m=CARS[c.kind].hp*(1+.25*(t.p||0)),q=c.hp/c.max;c.max=m;c.hp=m*q;return c};
// Eigenen Wagen vor die Tür stellen; ein schon herumstehender wird abgeholt, es gibt jeden nur einmal
export function bringe(k,x,z,h){let alt=null;if(k!='limousine')G.famHol?.(k);for(const c of[...G.cars.values()])if(c.own&&c!=G.me.car&&(c.eigen&&c.kind==k||hyp(c.x-x,c.z-z)<4.5&&!c.drv)||c.frei&&hyp(c.x-x,c.z-z)<4.5){if(c.eigen&&c.kind==k){merkeKap(c);alt=c}G.cars.delete(c.id)}const c=neuesAuto({kind:k,x,z,h,extra:{meins:1,eigen:1}});ausruesten(c,akte(k));const f=kap()[k];if(f===0)c.leih=1;else if(f<1){c.hp=c.max*Math.max(.07,f);if(alt?.dm&&!alt.wreck){c.dm=alt.dm;c.dm.alt=1}else if(f<.8){const t=.5*(1-f);delle(c,c.W*.2,.62,c.L/2,t,1,false);delle(c,-c.W/2,.62,-.4,t,.9,false)}}melde(c);return c}
// Aus dem Pausenmenü: der zuletzt benutzte eigene Wagen kommt neben dich
let rufT=-99;export function rufeAuto(wahl){const m=G.me,sag=(a,b)=>G.hud.meldung(a,b,2.6);if(m.car)return sag('Du sitzt schon in einem Auto','');if(G.haft||m.tot||m.fahrt||m.schw||(m.y||0)>4)return sag('Hier geht das nicht','Komm erst an eine Straße.');if(G.sterne)return sag('Nicht jetzt','Häng erst die Polizei ab.');if(G.t-rufT<20)return sag('Moment noch',`In ${Math.ceil(20-G.t+rufT)} Sekunden wieder.`);
  let k=typeof wahl=='string'?wahl:st().autos.includes(m.stat.letztes)?m.stat.letztes:'limousine';const wer=G.famBelegt?.(k);if(wer){G.hud.nachricht(`${wer} fährt gerade mit dem ${CARS[k].n}`);k='limousine'}for(const c of G.cars.values())merkeKap(c);if(schrott(k))return schrottMenue(k,rufeAuto);const mo=modell(k),y=m.y||0;for(let i=0;i<90;i++){const a=i*2.4,d=mo.W+2+i*.16,x=m.x+Math.sin(a)*d,z=m.z+Math.cos(a)*d,h=m.h;let ok=Math.abs(boden(x,z)-y)<1&&aussen(x,z)<-2;for(const c of G.cars.values())if(hyp(c.x-x,c.z-z)<mo.L*.5+c.L*.5+.4&&!(c.eigen&&c.kind==k))ok=false;for(const o of[-.45,0,.45])for(const c of nah(x+Math.sin(h)*mo.L*o,z+Math.cos(h)*mo.L*o)){const X=x+Math.sin(h)*mo.L*o,Z=z+Math.cos(h)*mo.L*o,r=mo.W*.5+.3;if(X>c.x0-r&&X<c.x1+r&&Z>c.z0-r&&Z<c.z1+r&&c.y1>y+.35&&c.y0<y+2)ok=false}if(!ok)continue;bringe(k,x,z,h);rufT=G.t;G.ton?.hupe(x,z);return sag(CARS[k].n,'steht neben dir.')}
  sag('Kein Platz','Geh ein paar Schritte ins Freie.')}
export const alsEigen=c=>{st();c.eigen=1;ausruesten(c,akte(c.kind));return c};G.alsEigen=alsEigen;
// ---------- Voraussetzungen für die Spitzenklasse ----------
export function fehlt(k){const d=CARS[k],s=G.me.stat,L=[],n=(d.siege||0)-(G.famSumme?.('w')??s.siege??0),j=(d.jobs||0)-(G.famSumme?.('j')??s.jobs??0);if(n>0)L.push(`noch ${n} ${n==1?'Rennsieg':'Rennsiege'}`);if(j>0)L.push(`noch ${j} ${j==1?'Auftrag':'Aufträge'}`);if(d.alle){const m=['natter','hyper','sturm','phantom'].filter(q=>!(s.autos||[]).includes(q)).length;if(m)L.push(`noch ${m} ${m==1?'Wagen':'Wagen'} der Klasse S`)}return L.join(', ')}
G.sieg=()=>{const s=G.me.stat;s.siege=(s.siege||0)+1;const neu=Object.keys(CARS).filter(k=>CARS[k].siege==s.siege&&!fehlt(k));setTimeout(()=>G.hud?.meldung(`Rennsieg Nummer ${s.siege}`,neu.length?`Das Autohaus verkauft dir jetzt: ${neu.map(k=>CARS[k].n).join(', ')}`:'Siege schalten die schnellsten Wagen im Autohaus frei.',5),4800)};
const REIHE=['knirps','roller','kleinwagen','limousine','quad','kombi','buggy','familie','motorrad','suv','gelaende','oldtimer','wiesel','wohnmobil','leichenwagen','sattelzug','muscle','mammut','coupe','volta','sakura','polar','regent','falke','bueffel','stretchlimo','sport','keil','rennmaschine','natter','hyper','sturm','phantom','nova','obsidian'];
const tempo=k=>{const t=G.me.stat.tuning?.[k];return Math.round(CARS[k].v*(1+[0,.03,.07,.12][t?.m||0])*3.6)};
export const AUTOS=(platz,nurEigene)=>()=>{const my=st().autos,L=[];for(const k of [...REIHE,...my.filter(k=>!REIHE.includes(k))]){if(!CARS[k])continue;const hat=my.includes(k);if(nurEigene&&!hat)continue;const wer=hat&&G.famBelegt?.(k),f=hat?'':fehlt(k),kl=CARS[k].kl;
  L.push({id:'a-'+k,n:CARS[k].n,car:k,farbe:hat?G.me.stat.tuning?.[k]?.co:null,p:hat?schrott(k)?kosten(k):0:preis(k),gratis:hat&&!schrott(k)?'Abholen':'',aus:!!f||!!wer,kl:f?'zu':'',i:`${tempo(k)} km/h${kl?`, Klasse ${kl}`:''}${wer?`. ${wer} fährt gerade damit`:f?'. Gesperrt: '+f:hat&&schrott(k)?'. Schrott, erst reparieren':''}`,f:()=>{if(!hat)my.push(k);if(hat&&schrott(k))flicken(k);const[x,z,h]=platz();bringe(k,x,z,h);G.hud.zu();G.hud.meldung(CARS[k].n,hat?'steht vor der Tür.':'gehört jetzt dir. In der Werkstatt kannst du ihn umbauen.',3)}})}const m=a=>my.includes(a.car)?1:0;return L.sort((a,b)=>m(b)-m(a))};
// ---------- Werkstatt ----------
const rauchen=c=>{for(let i=0;i<14;i++)rauch(c.x+rnd(-1.5,1.5),c.y+rnd(.3,1.4),c.z+rnd(-1.5,1.5),.8,.8,1.4,.4);G.ton?.tor()};
export function werkstatt(teile=true){const c=G.me.car;if(!c)return;c.vx=c.vz=0;let blatt='';const t=()=>akte(c.kind),neu=()=>{ausruesten(c,t());melde(c)},F=faktor(c.kind),runde=p=>Math.round(p*F/50)*50;
  const auto=(co,x)=>cv=>G.hud.autoBild(cv,c.kind,co||c.color,x),stufe=n=>cv=>{const g=cv.getContext('2d'),w=cv.width,h=cv.height;g.clearRect(0,0,w,h);for(let i=0;i<3;i++){const a=28+i*18;g.fillStyle=i<n?'#ffc847':'#ffffff26';g.beginPath();g.roundRect(w/2-78+i*56,h/2+36-a,44,a,9);g.fill()}};
  const liste=()=>{const q=t(),L=[];
    if(blatt=='farbe'){L.push({id:'t-zu',n:'Zurück',p:0,gratis:' ',i:'',mal:stufe(0),f:()=>{blatt=''}});for(const co of LACKE)L.push({id:'t-'+co,n:LACKN[LACKE.indexOf(co)],p:co==c.color?0:150,gratis:co==c.color?'Drauf':'',i:'neue Schilder und repariert',mal:auto(co),f:()=>{if(co==c.color)return;if(!darf())return;q.co=co;c.color=co;frisch(c);umlackiert(c);neu();rauchen(c)}});return L}
    if(blatt=='optik'){L.push({id:'t-zu',n:'Zurück',p:0,gratis:' ',i:'',mal:stufe(0),f:()=>{blatt=''}});const w=(id,na,i,p,jetzt,wert,co)=>L.push({id:'t-'+id+wert,n:na,i,p:jetzt==wert?0:p,gratis:jetzt==wert?'Drauf':p?'':'Kostenlos',mal:auto(null,co),f:()=>{if(jetzt==wert)return;q[id]=wert;neu();rauchen(c)}});
      if(!CARS[c.kind].zwei&&!CARS[c.kind].fl)SN.forEach((n,i)=>w('s','Spoiler '+n,i?'':'wieder ab',i?[0,400,900,1800][i]:0,q.s||0,i,{s:i}));FELGEN.forEach((n,i)=>w('fe','Felgen '+FN[i],'',i?350:0,q.fe||0,i,{fe:i}));LICHT.forEach((n,i)=>w('u','Unterlicht '+LN[i],'',i?600:0,q.u||0,i,{u:i}));return L}
    L.push({id:'t-farbe',n:'Lack',p:0,gratis:'Ansehen',i:'14 Farben, je 150 $',mal:auto(),f:()=>{blatt='farbe'}},{id:'t-optik',n:'Aussehen',p:0,gratis:'Ansehen',i:CARS[c.kind].fl?'Felgen, Unterlicht':'Spoiler, Felgen, Unterlicht',mal:auto(null,{s:CARS[c.kind].fl||CARS[c.kind].zwei?0:3,fe:3,u:1}),f:()=>{blatt='optik'}});
    if(teile)for(const k in TEILE){const T0=TEILE[k],n=q[k]||0;if(k=='n'&&CARS[c.kind].zwei)continue;L.push({id:'t-'+k,n:`${T0.n} ${n<3?'Stufe '+(n+1):'voll ausgebaut'}`,p:n<3?runde(T0.p[n]):0,gratis:n<3?'':'Fertig',aus:n>=3,i:n<3?T0.i[n]+(k=='n'&&!n?', Taste Shift':''):`${T0.i[2]}`,mal:stufe(n),f:()=>{if(n>=3)return;q[k]=n+1;neu();rauchen(c);G.ton?.jubel?.()}})}
    if(c.hp<c.max*.98)L.push({id:'t-heil',n:'Reparieren',p:80,i:'Beulen raus, alles wie neu',mal:auto(),f:()=>{frisch(c);rauchen(c)}});return L};
  G.hud.menue(CARS[c.kind].n+' umbauen',`${tempo(c.kind)} km/h.`,liste)}
const darf=()=>{if(G.sterne&&G.gesehen){G.hud.meldung('Nicht jetzt','Die Polizei sieht zu. Häng sie erst ab.',2.4);G.geld(150);return false}return true};
export const frisch=c=>{c.hp=c.max;c.wreck=0;c.minT=null;c.platt=0;c.boomT=0;c.warn=0;heil(c)};
// Angebot an jeder Werkstatt. In einem eigenen Wagen das Umbau-Menü, zu Fuß die eigene Garage
export function tuningAngebot(){const m=G.me,c=m.car;for(const o of W.alle.lack||[]){const d=hyp(o.x-m.x,o.z-m.z);if(c){if(d<4.4&&c.eigen&&taugt(c.kind)&&hyp(c.vx,c.vz)<2.5)return{t:`${CARS[c.kind].n} umbauen`,j:1,f:werkstatt}}else if(d<3)return{t:'Eigenes Auto holen',f:()=>G.hud.menue('Deine Garage','Alle eigenen Autos stehen in jeder Werkstatt bereit.',AUTOS(()=>[o.x,o.z+1,0],1))}}
  return null}
// ---------- Nitro ----------
G.nitro=c=>{const n=c.tu?.n;if(!n)return 1;const T=G.T;c.ni??=1;const an=(T.has('ShiftLeft')||T.has('ShiftRight'))&&c.th>0&&!c.niAus&&!G.menu&&!G.pause;return c.niAn=an?1.75:1};
let kapT=0;export function tuningSchritt(dt){const c=G.me?.car;if((kapT-=dt)<0){kapT=.4;for(const k of G.cars.values())merkeKap(k)}if(c?.eigen)G.me.stat.letztes=c.kind;const e=document.getElementById('nit');if(e)e.hidden=!c?.tu?.n;if(!c?.tu?.n)return;const n=c.tu.n;if(c.niAn>1){c.ni-=dt/[0,2.2,3.4,4.6][n];if(c.ni<=0){c.ni=0;c.niAus=1}const S=Math.sin(c.h),K=Math.cos(c.h);for(const s of[.35,-.35])G.fx.push({x:c.x-S*c.L*.52+K*s,y:c.y+.32,z:c.z-K*c.L*.52-S*s,vx:c.vx-S*7,vy:.2,vz:c.vz-K*7,g:0,l:.13,s:.17,c:[.5,1,2.6],a:.8,k:1,r:rnd(6)})}else{c.ni=Math.min(1,c.ni+dt/[0,14,11,7][n]);if(c.ni>.25)c.niAus=0}
  if(e){e.firstElementChild.firstChild.style.width=c.ni*100+'%';e.className=c.niAn>1?'an':''}}
// ---------- Aussehen ----------
const FE={},SP={},hoch={},X=M4.id(),B=M4.id();
export const felgeRoh=(R,i)=>wheel(R,.26,FELGEN[i][0],FELGEN[i][1]),felge=(R,i)=>FELGEN[i]?FE[R.toFixed(2)+i]??=G.E.mesh(felgeRoh(R,i)):null;
// Höchster Punkt des Hecks aus der Karosserie: dort sitzt der Spoiler
export const heck=k=>hoch[k]??=(()=>{const s=SPEC[k](),d=s.body.vb?s.body:s.body.data(),f=new Float32Array(d.vb),z0=-s.L/2+.18,z1=-s.L/2+.62;let y=0;for(let i=0;i<f.length;i+=7)if(f[i+2]>z0&&f[i+2]<z1&&Math.abs(f[i])<s.W*.42)y=Math.max(y,f[i+1]);return[y||.9,-s.L/2+.3]})();
export const spoilerRoh=(i,w)=>{const b=new MB();if(i==1)b.box(0,.05,0,w*.78,.05,.2,'#ffffff',MAT.LACK,{rx:.2,ch:.01});else{const h=i==2?.2:.38,q=w*(i==2?.8:.96);b.box(0,h,0,q,.04,i==2?.26:.36,i==2?'#ffffff':DK,i==2?MAT.LACK:0,{rx:.14,ch:.01});for(const s of[1,-1]){b.box(s*q*.33,h/2,.03,.05,h,.14,DK);if(i==3)b.box(s*q/2,h+.02,0,.03,.17,.42,'#ffffff',MAT.LACK,{ch:.01})}}return b};
const spoiler=(i,w)=>SP[i+w.toFixed(1)]??=G.E.mesh(spoilerRoh(i,w));
export function tuneZeichne(E,c,P,t,f,dist){const u=c.tu;if(u.s&&dist<140&&!c.wreck){const h=heck(c.kind);M4.trs(B,0,h[0]-.02,h[1]);M4.mul(X,P,B);E.add(spoiler(u.s,modell(c.kind).W),X,...t,f&8)}
  const l=LICHT[u.u];if(l&&dist<110&&!c.wreck){const q=FARBE[l]??=[1,3,5].map(i=>parseInt(l.slice(i,i+2),16)/255),S=Math.sin(c.h),K=Math.cos(c.h),n=.35+.65*(E.env.night||0),p=.9+.1*Math.sin(G.t*3);for(const z of[-.32,0,.32])for(const s of[1,-1])E.part(c.x+S*c.L*z+K*s*c.W*.5,c.y+.13,c.z+K*c.L*z-S*s*c.W*.5,1.05,...q,.3*n*p,1);if(dist<40&&n>.5)E.light(c.x,c.y+.25,c.z,6,q[0]*1.8*n,q[1]*1.8*n,q[2]*1.8*n)}}
// ---------- Mitspieler ----------
let mT=0;const melde=c=>{mT=6;if(G.netz&&c.tu)G.netz.ev({k:'tu',id:c.id,co:c.color,s:c.tu.s||0,fe:c.tu.fe||0,u:c.tu.u||0})};
export function tuningNetz(dt){if(!G.netz||!G.me?.car?.tu)return;mT-=dt;if(mT<0)melde(G.me.car)}
G.tuEv=m=>{const c=G.cars.get(m.id);if(!c||c.own||!/^#[0-9a-f]{6}$/i.test(m.co))return;const n=(v,h)=>Math.min(h,Math.max(0,v|0));c.color=m.co;c.tu={s:n(m.s,3),fe:n(m.fe,5),u:n(m.u,6)}};
