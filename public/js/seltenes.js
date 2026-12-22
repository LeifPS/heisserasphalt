// Seltene Waffen freischalten: Fundorte mit Wachen, Waffenschieber bei Nacht, Rekorde, Teile. Der Stand liegt in G.me.stat.selten.
import {G,hyp,look} from './state.js';
import {WAFFEN} from './models.js';
import {W,stoss,hoehe,boden,frei} from './world.js';
import {INSEL} from './land.js';
import {neuerPed} from './ki.js';
import {drawProp,waffeAt} from './draw.js';
import {bild} from './hud.js';
const O=n=>W.orte[n],eur=n=>Math.round(n).toLocaleString('de-DE')+' $',zu=o=>hyp(o.x-G.me.x,o.z-G.me.z);
export const stand=()=>{const s=G.me.stat.selten||(G.me.stat.selten={});s.frei=s.frei||{};s.teile=s.teile||[0,0,0];return s};
const std=()=>((G.uhr/1500*24)+15.5)%24,nachts=()=>std()>=21||std()<5,nachtNr=()=>Math.floor(((G.uhr/1500*24)+3.5)/24);
const RETT=3,COUP=2,GOLD=[88,64],BAU=15000,LEISE=12000,TIPP=400;
const kappen=()=>{const L=[];W.pakete.forEach((p,i)=>{if(p.x<-300&&p.z<-900)L.push(i)});const s=G.me.stat.pakete||[];return[L.filter(i=>s.includes(i)).length,L.length]};
const gold=()=>{const s=G.me.stat;return(s.rennen&&s.rennen<=GOLD[0]?1:0)+(s.ring&&s.ring<=GOLD[1]?1:0)};
const TEIL=['Motor','Rohrbündel','Trommelmagazin'];
// geb = Gebühr nach einer Verhaftung, mun = Preis einer Ladung Munition, h = Hinweis, s = Stand
export const SELTEN={
  signal:{geb:600,mun:120,h:'Am Strand von Möwenholm liegt noch eine alte Seenotkiste.',s:()=>'Insel absuchen'},
  taeuber:{geb:1500,mun:150,h:'Die Klinik gibt so etwas nur an Leute, die ganze Rettungsschichten schaffen.',s:()=>`${stand().rett||0} von ${RETT} Schichten`},
  leise:{geb:2500,mun:180,h:'Ein Schieber handelt nur nachts und steht jede Nacht woanders.',s:()=>`${eur(LEISE)} mitbringen`},
  haft:{geb:4000,mun:500,h:'Wer große Überfälle selbst plant und durchzieht, bekommt Post.',s:()=>`${G.me.stat.coups||0} von ${COUP} Überfällen`},
  emp:{geb:5000,mun:600,h:'Ein Rennstall verschenkt Prototypen. Aber nur an doppelte Goldfahrer: Straßenrennen und Nordheide-Ring.',s:()=>`${gold()} von 2 Goldzeiten`},
  gold:{geb:5000,mun:300,h:'Ein Sammler im Norden tauscht ihn gegen alle goldenen Radkappen des Nordlands.',s:()=>kappen().join(' von ')+' Kappen'},
  nacht:{geb:6000,mun:400,h:'An der Sternwarte auf dem Hochkopf beobachtet nachts jemand nicht nur Sterne.',s:()=>'Nur zwischen 21 und 5 Uhr'},
  gwerfer:{geb:7000,mun:700,h:'Fort Kessel, Kisten im Südwesten. Zählt erst, wenn du die Polizei abgehängt hast.',s:()=>G.heiss=='gwerfer'?'Häng die Polizei ab':'Schwer bewacht'},
  minigun:{geb:9000,mun:900,h:'Drei Teile: Dach des Strandhotels, Burgruine Altenburg, Revier der KS 99 am Stadion.',s:()=>`${stand().teile.filter(Boolean).length} von 3 Teilen`}};
export function gibFrei(w){const s=stand();if(s.frei[w])return;s.frei[w]=1;G.gibWaffe(w);G.ton?.jubel();G.hud?.meldung(WAFFEN[w].n,`Seltene Waffe freigeschaltet. Taste ${WAFFEN[w].g}, mehrfach drücken wechselt im Fach.`,5)}
G.jobFertig=k=>{if(k=='rettung'){const s=stand();s.rett=(s.rett||0)+1}};
// ---------- Fundorte ----------
const platz=(x,z,y)=>{for(let r=0;r<16;r+=1.2)for(let i=0;i<(r?10:1);i++){const X=x+Math.sin(i*.628+r)*r,Z=z+Math.cos(i*.628+r)*r,Y=hoehe(X,Z,y??2);if(y!=null&&Math.abs(Y-y)>1||y==null&&boden(X,Z)<.1)continue;let ok=1;stoss(X,Z,.9,Y+.1,()=>ok=0);if(ok)return{x:X,z:Z,y:Y}}return{x,z,y:hoehe(x,z,y??2)}};
let F=null;function funde(){const L=[],teil=(i,o,y,n,wf,hp)=>L.push({id:'t'+i,w:'mTeil'+i,t:TEIL[i]+' mitnehmen',halt:4,...platz(o.x,o.z,y),wache:n,wf,hp,offen:()=>!stand().teile[i]&&!stand().frei.minigun,f:()=>{const s=stand();s.teile[i]=1;const n=s.teile.filter(Boolean).length;G.ton?.jubel();G.verbrechen(30,'Einbruch',1);G.hud.meldung(`${TEIL[i]} eingesteckt`,n<3?`Noch ${3-n} für die Minigun.`:'Alle Teile da. Krause baut sie zusammen.',4)}});
  const kiste=(w,o,t,halt,q={})=>L.push({id:w,w,t,halt,...o,offen:()=>!stand().frei[w]&&G.heiss!=w,f:()=>gibFrei(w),...q});
  kiste('signal',platz(INSEL.x-140,INSEL.z+120),'Seenotkiste öffnen',2);
  if(O('gipfel'))kiste('nacht',platz(O('gipfel').x-6,O('gipfel').z+2,O('gipfel').y),'Gewehrkoffer aufbrechen',4,{nacht:1,wache:2,wf:'gewehr',hp:110});
  if(O('fort'))kiste('gwerfer',platz(O('fort').x-54,O('fort').z+36),'Waffenkiste aufbrechen',6,{f:()=>{G.heiss='gwerfer';G.ton?.alarm();G.verbrechen(120,'Einbruch ins Fort',4,{laut:1});G.hud.meldung('Granatwerfer eingepackt','Raus hier und die Polizei abhängen, sonst ist er weg.',4)}});
  if(O('dach')&&O('dachsafe'))teil(0,{x:O('dach').x+5,z:O('dach').z},O('dachsafe').y,2,'mp',110);if(O('burg'))teil(1,{x:O('burg').x+4,z:O('burg').z+6},null,4,'gewehr',120);if(O('gang3'))teil(2,O('gang3'),null,3,'mp',110);return L}
export const FUNDE=()=>F||(F=funde());
const wachen=f=>Array.from({length:f.wache},(_,i)=>{const a=i*6.283/f.wache+.7,q=platz(f.x+Math.sin(a)*3.4,f.z+Math.cos(a)*3.4,f.y>3?f.y:undefined),p=neuerPed({typ:'gang',seed:170+i,x:q.x,z:q.z,y:q.y,h:a,hp:f.hp,waffe:i%2?'pistole':f.wf,extra:{fest:1,lokal:1,st:'wache',px:q.x,pz:q.z,ph:a}});p.k=look(i%4,'wache');return p});
// ---------- Waffenschieber ----------
const PLATZ=[['parkplatz','auf dem Parkplatz im Süden der Stadt'],['jobDuell','an der Autobahnraststätte'],['hofladen','am Hofladen in Lindenau'],['fischerei','bei der Fischerei in Fischbach'],['heide','am Flugplatz Heide'],['jobFracht','am Kieswerk in Grubenfeld'],['bhf5','am Bahnhof Nordholm']];
let sch=null;export function schieber(){const n=nachtNr();if(!nachts())return null;if(sch?.n!=n){const L=PLATZ.filter(p=>O(p[0])),[k,t]=L[(n*5+2)%L.length],o=O(k);if(sch?.p)G.peds.delete(sch.p.id);sch={n,t,...platz(o.x+9,o.z+7),weg:0}}return sch.weg?null:sch}
function schieberSchritt(){const s=schieber(),d=s?zu(s):1e9;if(sch?.p&&(d>110||!G.peds.has(sch.p.id))){if(sch.p.tot)sch.weg=1;G.peds.delete(sch.p.id);sch.p=null}if(!s)return;if(s.p?.tot){if(G.t-s.p.tot>20){s.weg=1;G.peds.delete(s.p.id);s.p=null}return}
  if(d<80&&!s.p){s.p=neuerPed({id:'ws'+G.pid,typ:'verk',seed:5,x:s.x,z:s.z,y:s.y,h:0,hp:150,extra:{st:'laden',lokal:1,fest:1}});s.p.k={...look(5,'verk'),kopf:10,rumpf:1,oben:'#23262c',unten:'#17191d'}}if(s.p&&d<9)s.p.h=Math.atan2(G.me.x-s.p.x,G.me.z-s.p.z)}
// ---------- Schritt ----------
let tT=0;export function seltenSchritt(dt){tT-=dt;if(tT>0||G.pause)return;tT=.4;const m=G.me,s=stand();
  if(G.heiss){if(m.tot){G.heiss=null;G.hud?.meldung('Beute verloren','Der Granatwerfer liegt wieder im Fort.',3)}else if(!G.sterne&&zu(O('fort'))>260){const w=G.heiss;G.heiss=null;gibFrei(w)}}
  if(!m.tot){if((m.stat.coups||0)>=COUP)gibFrei('haft');if(gold()==2)gibFrei('emp');if((s.rett||0)>=RETT)gibFrei('taeuber');const[a,b]=kappen();if(b&&a==b)gibFrei('gold')}
  for(const f of FUNDE()){const da=f.offen()&&(!f.nacht||nachts()),d=zu(f);f.da=da&&d<130;if(f.L&&(d>170||!da&&d>60)){for(const p of f.L)G.peds.delete(p.id);f.L=null}
    if(f.wache&&da&&d<75&&!f.L&&!(f.id=='t0'&&G.job?.c=='hotel'))f.L=wachen(f);if(f.L&&!m.tot)for(const p of f.L)if(!p.tot&&!(p.liegt>G.t)&&!(p.boese>G.t)&&Math.abs(p.y-m.y)<3&&hyp(p.x-m.x,p.z-m.z)<10&&((m.x-p.x)*Math.sin(p.h)+(m.z-p.z)*Math.cos(p.h)>0||m.v>3)&&frei(p.x,p.y+1.6,p.z,m.x,m.y+1.2,m.z)){for(const q of f.L)if(!(q.liegt>G.t))q.boese=G.t+25;G.hud?.meldung('Wachleute','Sie haben dich entdeckt.',2);break}}
  schieberSchritt()}
// ---------- Angebote und Menüs ----------
export function seltenAngebot(){const m=G.me;if(m.car)return null;for(const f of FUNDE())if(f.da&&zu(f)<1.9&&Math.abs(m.y-f.y)<1.6)return{t:f.t,rot:1,halt:f.halt,f:()=>{if(f.L)for(const p of f.L)if(!p.tot&&!(p.liegt>G.t))p.boese=G.t+30;f.f();f.da=0}};
  const p=sch?.p;if(p&&!p.tot&&!(p.liegt>G.t)&&zu(p)<2.3)return{t:'Mit dem Schieber handeln',f:()=>{if(G.sterne){G.hud.meldung('Kein Geschäft','Komm wieder, wenn dich keiner sucht.',2.5);return}G.hud.menue('Der Schieber','„Bar und schnell. Du warst nie hier.“',schieberMenue)}};return null}
const munition=w=>{const d=WAFFEN[w],b=G.me.waffen[w];return{id:'m-'+w,n:d.n,w,p:SELTEN[w].mun,mun:1,i:`+${d.amm} Schuss (${b.res+b.mag} vorhanden)`,f:()=>G.gibWaffe(w,d.amm)}};
const schatten=w=>c=>{bild(c,w);const g=c.getContext('2d');g.globalCompositeOperation='source-atop';g.fillStyle='#3d6a72';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='source-over'};
function schieberMenue(){const s=stand(),m=G.me,L=[];if(!s.frei.leise)L.push({id:'k-leise',n:WAFFEN.leise.n,w:'leise',p:LEISE,i:'Kaum zu hören. Ein Kopftreffer genügt.',f:()=>gibFrei('leise')});for(const w in SELTEN)if(m.waffen[w])L.push(munition(w));if(!L.length)L.push({id:'nix',n:'Nichts für dich',w:'leise',p:0,gratis:'Komm wieder',aus:1,i:'Ohne seltene Waffe keine Munition.',f(){}});return L}
export function seltenMenue(){const s=stand(),m=G.me,L=[];for(const w in SELTEN){const d=WAFFEN[w],q=SELTEN[w];if(m.waffen[w])L.push(munition(w));else if(s.frei[w])L.push({id:'g-'+w,n:d.n,w,p:q.geb,i:'Eingezogen. Krause holt sie dir zurück.',f:()=>G.gibWaffe(w)});
    else if(w=='minigun'&&s.teile.every(Boolean))L.push({id:'bau',n:d.n,w,p:BAU,i:'Alle drei Teile sind da. Krause baut sie zusammen.',f:()=>{G.hud.zu();gibFrei(w)}});
    else L.push({id:'h-'+w,n:d.n,mal:schatten(w),p:0,gratis:q.s(),i:q.h,f(){}})}
  if(!s.frei.leise)L.splice(3,0,{id:'tipp',n:'Tipp: der Schieber',mal:c=>{const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.fillStyle='#ffc847';g.font='400 80px Bungee,Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('?',c.width/2,c.height/2)},p:nachts()?TIPP:0,...(nachts()?{}:{gratis:'Ab 21 Uhr',aus:1}),i:'Krause trägt dir ein, wo er heute steht.',f:()=>{const o=schieber();G.hud.zu();if(!o){G.hud.meldung('Heute nicht','Der Schieber ist untergetaucht.',3);return}G.marke={x:o.x,z:o.z,r:5};G.hud.meldung('Der Schieber',`Er steht heute ${o.t}.`,4)}});return L}
export const seltenEintrag=()=>({id:'selten',n:'Seltene Waffen',mal:schatten('gold'),p:0,gratis:`${Object.keys(stand().frei).length} von ${Object.keys(SELTEN).length}`,i:'Gerüchte, Nachschub und eingezogene Stücke',f:()=>G.hud.menue('Seltene Waffen','„Ich habe da etwas gehört ...“',seltenMenue)});
// ---------- Zeichnen ----------
export function seltenZeichne(E){const c=G.cam;if(F)for(const f of F)if(f.da&&hyp(f.x-c.x,f.z-c.z)<90){drawProp('kiste',f.x,f.y,f.z,.4);waffeAt(f.w,f.x,f.y+1.25+Math.sin(G.t*2)*.06,f.z,G.t*1.1,1.2);E.part(f.x,f.y+1.2,f.z,1.6,1,.75,.25,.3,1);E.light(f.x,f.y+1.6,f.z,7,1.6,1.1,.4)}
  const s=sch;if(s?.p&&hyp(s.x-c.x,s.z-c.z)<100){drawProp('kiste',s.x+1.3,s.y,s.z-.6,.2);drawProp('kiste',s.x+1.2,s.y+.8,s.z-.5,.7,0,0,.7);E.light(s.x+1.2,s.y+2,s.z,9,1.7,1.1,.5);E.part(s.x+1.2,s.y+1.6,s.z-.4,.5,1,.7,.3,.8,1)}}
