// Große Überfälle: planen, vorbereiten, durchziehen, abhauen. Die Vorbereitung bleibt gespeichert, die Beute zählt erst im Versteck.
// Online können andere mitmachen: Wer den Überfall startet, führt ihn und teilt den Stand jede halbe Sekunde.
import {G,cl,rnd,hyp,pick,dist,look} from './state.js';
import {CARS,WAFFEN} from './models.js';
import {W,frei,hoehe} from './world.js';
import {KA,spurP} from './land.js';
import {neuerPed,einfaedeln} from './ki.js';
import {neuesAuto,vF,funken,rauch,boomFX} from './physik.js';
import {neueSchilder} from './fahndung.js';
const eur=n=>Math.round(n).toLocaleString('de-DE')+' $',O=n=>W.orte[n],zu=o=>o?hyp(o.x-G.me.x,o.z-G.me.z):1e9;
const stand=()=>G.me.stat.coup||(G.me.stat.coup={});
const v=k=>stand()[k];
const ziel=(p,r=5)=>{G.ziel={x:p.x,z:p.z,r}};
// ---------- Vorbereitungen ----------
export const VOR={
  spreng:{n:'Sprengstoff besorgen',i:'Liegt im Kieswerk in Grubenfeld, drei Mann passen auf',art:'hol',o:'jobFracht',wache:3,t:'Sprengstoff einpacken',cr:['Einbruch',1]},
  fahrplan:{n:'Fahrplan besorgen',i:'Der Fahrer macht Pause am Diner. Damit siehst du den Wagen ständig',art:'person',o:'diner',t:'Fahrplan'},
  codeB:{n:'Tresorcode besorgen',i:'Der Filialleiter geht am Parkplatz spazieren. Code statt Bohrer: Sekunden statt Minuten',art:'person',o:'parkplatz',t:'Code'},
  bohrer:{n:'Bohrer besorgen',i:'Die KS 99 hat einen schweren Bohrer im Revier',art:'hol',o:'gang2',t:'Bohrer mitnehmen',cr:['Einbruch',1]},
  stoer:{n:'Störsender besorgen',i:'Steht vor der Polizeiwache. Der Alarm geht damit später los',art:'hol',o:'revier',t:'Störsender mitnehmen',cr:['Einbruch bei der Polizei',2]},
  flucht:{n:'Fluchtwagen abstellen',i:'Ein schnelles Auto neben die Bank. Es bekommt frische Schilder',art:'wagen',o:'fluchtplatz'},
  codeH:{n:'Safecode besorgen',i:'Die Hotelchefin ist vor dem Strandhotel unterwegs',art:'person',o:'strandhotel',t:'Code'}};
export const COUPS={
  geld:{n:'Geldtransporter',p:300,muss:['spreng'],kann:['fahrplan'],b:'Einholen, stoppen, aufsprengen. Etwa 9.000 $',ok:()=>v('spreng')},
  hotel:{n:'Strandhotel',p:800,muss:[],kann:['codeH'],b:'Der Safe steht auf dem Dach. Komm von oben. Etwa 16.000 $',ok:()=>1},
  bank:{n:'Stadtbank',p:2000,muss:['codeB','bohrer'],kann:['stoer','flucht'],b:'Der große Tresor, vier Sterne garantiert. Bis 26.000 $ pro Tasche',ok:()=>v('codeB')||v('bohrer')}};
const pause={};
// ---------- Planungstisch ----------
const M=(c,f)=>{const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.save();g.translate(c.width/2,c.height/2);f(g,(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x,y,w,h)});g.restore()};
const BILD={bank:c=>M(c,(g,R)=>{g.fillStyle='#e8dcc0';g.beginPath();g.moveTo(-60,-18);g.lineTo(0,-46);g.lineTo(60,-18);g.fill();for(let i=0;i<5;i++)R(-52+i*23,-14,11,44,'#d8cca8');R(-60,32,120,9,'#e8dcc0')}),
  hotel:c=>M(c,(g,R)=>{R(-34,-34,68,80,'#e9e6dc');R(-34,-42,68,8,'#1f7a92');for(let i=0;i<4;i++)for(let k=0;k<4;k++)R(-26+k*14,-26+i*17,9,9,(i*3+k)%4?'#5aa0b8':'#ffd27a')}),
  spreng:c=>M(c,(g,R)=>{for(let i=0;i<3;i++)R(-26+i*18,-24,15,56,'#d23a2c');R(-30,-6,60,9,'#23282d');g.strokeStyle='#ffd27a';g.lineWidth=3;g.beginPath();g.moveTo(0,-24);g.quadraticCurveTo(6,-46,26,-42);g.stroke()}),
  zettel:c=>M(c,(g,R)=>{g.rotate(-.07);R(-40,-30,80,60,'#f7f0dc');for(let i=0;i<3;i++)R(-30,-18+i*15,[58,40,50][i],5,'#7a8a90')}),
  bohrer:c=>M(c,(g,R)=>{R(-50,-22,58,26,'#e8a81c');R(-44,2,18,34,'#23282d');R(8,-16,12,14,'#6b7278');R(20,-12,42,6,'#b9c2c8')}),
  stoer:c=>M(c,(g,R)=>{R(-32,-4,64,36,'#2f3a42');for(let i=0;i<3;i++)R(-20+i*18,-38,5,34,'#9aa7ab');R(-24,12,10,8,'#7ed957')})};
BILD.fahrplan=BILD.codeB=BILD.codeH=BILD.zettel;
const wahl=()=>{const L=[];for(const k in COUPS){const c=COUPS[k],w=pause[k]>G.t;L.push({id:'c-'+k,n:c.n,i:w?`Zu heiß. In ${Math.ceil((pause[k]-G.t)/60)} Min. wieder`:c.b,p:0,gratis:'Planen',aus:w,...(k=='geld'?{car:'geld'}:{mal:BILD[k]}),f:()=>plan(k)})}return L};
function plan(k){const c=COUPS[k];G.hud.menue(c.n,k=='bank'?'Du brauchst den Code oder den Bohrer. Alles andere macht es leichter.':c.muss.length?'Erst vorbereiten, dann losschlagen.':'Leise von oben: Mit dem Fallschirm landen, Wachen aus dem Weg gehen.',()=>[
  {id:'los',n:'Überfall starten',i:c.ok()?'Overall und Maske sind dabei':'Es fehlt noch etwas',p:c.p,aus:!c.ok(),...(k=='geld'?{car:'geld'}:{mal:BILD[k]}),f:()=>{G.hud.zu();starten(k)}},
  ...[...c.muss,...c.kann].map(x=>({id:'v-'+x,n:VOR[x].n,i:VOR[x].i,p:0,gratis:v(x)?'Erledigt':'Los',aus:!!v(x),...(x=='flucht'?{car:'limousine'}:{mal:BILD[x]}),f:()=>{G.hud.zu();vorbereiten(x)}}))])}
const neuJob=(o)=>{G.jobWeg(true);G.job=Object.assign(o,{k:'coup',t:0});G.hud.job(o.n,o.text());G.ton?.start()};
const weg=still=>{const j=G.job;if(!still&&j)G.hud.meldung(j.n,'Abgebrochen',2);G.jobWeg(true)};
const wachen=(L,o={})=>L.map((q,i)=>{const p=neuerPed({typ:'gang',seed:70+i,x:q.x,z:q.z,y:q.y,h:q.h||0,hp:o.hp||95,waffe:i%2?'mp':'pistole',extra:{fest:1,lokal:1,st:'wache',px:q.x,pz:q.z,ph:q.h||0}});p.k=look(i%4,'wache');return p});
const wachenWeg=L=>{for(const p of L||[]){p.fest=0;if(!p.tot)p.boese=0}};
const wut=L=>{for(const p of L)p.boese=G.t+60};
function vorbereiten(x){const V=VOR[x],o=O(V.o),j={n:V.n,x,V,text:()=>j.hin||'Fahr hin'};
  const fertig=()=>{stand()[x]=1;j.fertig=1;G.jobWeg(true);G.ton?.jubel();G.hud.meldung('Erledigt',V.n,2.6)};
  if(V.art=='hol'){j.schritt=()=>{if(V.wache&&!j.w&&zu(o)<70)j.w=wachen([0,1,2].map(i=>({x:o.x+Math.sin(i*2.1+.6)*3.4,z:o.z+Math.cos(i*2.1+.6)*3.4,h:i*2.1+.6})));j.hin=zu(o)<25?V.wache||x=='bohrer'?'Vorbei an den Leuten und zugreifen':'Unauffällig zugreifen':'Fahr hin'};
    j.angebot=()=>!G.me.car&&zu(o)<2.4?{t:V.t,rot:1,halt:2.5,f:()=>{if(j.w)wut(j.w);G.verbrechen(30,V.cr[0],V.cr[1],x=='stoer'?{laut:1}:{});fertig()}}:null}
  else if(V.art=='person'){j.schritt=()=>{if(!j.p&&zu(o)<75){const p=j.p=neuerPed({x:o.x+rnd(-3,3),z:o.z+rnd(3,5),seed:41,hp:70,sp:1.15,extra:{fest:1,lokal:1}});p.k={...look(41),rumpf:2,oben:'#2a3350',unten:'#22242a',kopf:x=='codeH'?2:4}}
      const p=j.p;if(!p){j.hin='Fahr hin';return}if(!G.peds.has(p.id)){j.p=null;return}ziel(p,2);const m=G.me;j.hin=p.tot?`${V.t} aus der Tasche nehmen`:p.st=='hoch'?`${V.t} abnehmen`:'Von hinten in die Tasche greifen oder mit der Waffe drohen';
      if(!p.tot&&!m.car&&G.zielt&&!WAFFEN[m.waffe].nah&&dist(p,m)<8&&p.st!='hoch'&&frei(m.x,m.y+1.4,m.z,p.x,p.y+1.2,p.z)){p.st='hoch';p.bis=G.t+12;G.verbrechen(20,'Bedrohung',1)}};
    j.angebot=()=>{const p=j.p,m=G.me;if(!p||m.car||dist(p,m)>1.9)return null;const da=()=>{p.fest=0;fertig()};if(p.tot||p.st=='hoch')return{t:`${V.t} nehmen`,rot:1,halt:.8,f:da};const q=((m.x-p.x)*Math.sin(p.h)+(m.z-p.z)*Math.cos(p.h))/(dist(p,m)||1);return q<.1?{t:'In die Tasche greifen',rot:1,halt:1.6,f:da}:null}}
  else{j.schritt=()=>{const c=G.me.car;j.hin=!c?'Besorg dir ein schnelles Auto':CARS[c.kind].v<44||CARS[c.kind].flug||CARS[c.kind].pol||CARS[c.kind].zwei?'Dieses Auto taugt nicht zur Flucht':zu(o)<6?'Steig aus, der Wagen bleibt hier':'Stell den Wagen neben die Bank'};
    j.angebot=()=>{const c=G.me.car;if(!c||zu(o)>5||Math.abs(vF(c))>1.5||j.hin[0]!='S'||j.hin[2]!='e')return null;return{t:'Fluchtwagen hier lassen',f:()=>{if(G.sterne){G.hud.meldung('Nicht mit Polizei','Häng sie erst ab.',2);return}neueSchilder(c);G.aussteigen();c.auftrag=1;c.fest=1;stand().wagen=[c.kind,c.color];stand().wid=c.id;fertig()}}}}
  j.ende=()=>{wachenWeg(j.w);if(j.p)j.p.fest=0};neuJob(j);ziel(o,3)}
// ---------- Der Überfall ----------
const TASCHE=5;                                                                    // so viele Griffe passen in eine Tasche
const VERSTECK=['garage','hofladen','fischerei'];
const maske=an=>{G.maske=an?{oben:'#3a4650',unten:'#3a4650',rumpf:3,kopf:10}:null;G.zeigLook?.()};
export function tresor(auf){W.tresor.auf=auf;const k=W.tresor.kol;k.y0=auf?90:0;k.y1=auf?91:5}
function starten(k){const c=COUPS[k],j={n:c.n,c:k,ph:0,L:[],weg:new Set(),ich:0,bag:0,team:new Map(),w:null,text:()=>TEXT(j),angebot:()=>ANG[k](j),schritt:dt=>schritt(j,dt)};
  j.ende=()=>{wachenWeg(j.w);if(j.car){j.car.auftrag=0;j.car.gesperrt=0}for(const id of j.team.keys())G.netz?.ev({k:'coup',a:'ende',to:id});if(!j.gut&&j.bag)G.hud.meldung(c.n,'Die Beute ist verloren.',3)};
  neuJob(j);maske(1);START[k](j);G.netz?.ev({k:'coup',a:'an',c:k});G.hud.meldung(c.n,'Overall an, Maske auf.',3)}
const START={
  bank(j){tresor(0);ziel(O('tresor'),3);const s=stand();if(s.flucht&&!G.cars.has(s.wid)){const o=O('fluchtplatz');const c=neuesAuto({kind:s.wagen?.[0]||'limousine',color:s.wagen?.[1],x:o.x,z:o.z,h:o.h,extra:{meins:1,auftrag:1}});s.wid=c.id}j.flucht=s.flucht?G.cars.get(s.wid):null;for(let i=0;i<8;i++)j.L.push({...O('fach'+i),y:.2,g:Math.round(rnd(3600,5200)/50)*50,halt:2.2})},
  hotel(j){const o=O('dachsafe');ziel(o,3);W.dachsafe.auf=0;for(let i=0;i<5;i++)j.L.push({x:o.x,z:o.z,y:o.y,g:Math.round(rnd(2800,3600)/50)*50,halt:1.6,safe:1})},
  geld(j){const m=G.me,L=[];for(const k of KA)if(k.typ=='bahn')for(let i=8;i<k.p.length-8;i+=4){const d=hyp(k.p[i][0]-m.x,k.p[i][1]-m.z);if(d>350&&d<1100)L.push([k,i])}const[k,i]=pick(L.length?L:[[KA.find(k=>k.typ=='bahn'),8]]),r=k.ein?1:pick([1,-1]),q=spurP(k,i,r,0);
    for(const c of[...G.cars.values()])if(c.own&&c!=m.car&&hyp(c.x-q.x,c.z-q.z)<12)G.cars.delete(c.id);const c=j.car=neuesAuto({kind:'geld',x:q.x,z:q.z,h:Math.atan2(q.dx,q.dz),drv:{t:'npc',seed:77},extra:{auftrag:1,gesperrt:1}});c.y=hoehe(q.x,q.z,(k.h?.[i]||0)+1);c.ai={...einfaedeln(c),v:8,blk:0};j.seh=0;ziel(c,6)}};
const TEXT=j=>{const B=j.bag?`Beute ${eur(j.bag)}. `:'';if(j.ph==9)return B+(G.sterne?'Häng die Polizei ab, dann zum Versteck':'Bring alles zum Versteck');
  if(j.ph==3)return j.ich>=TASCHE?B+'Deine Tasche ist voll. Raus hier!':B+(j.bag?'Nimm mehr oder hau ab':'Pack die Taschen voll');
  if(j.c=='bank')return j.ph==0?'Geh in die Stadtbank':j.ph==1?'Ruf den Überfall aus':j.bohr!=null?j.klemmt?'Der Bohrer klemmt! Zurück zur Tür':`Bohrer läuft: ${Math.round(j.bohr*100)} %`:'Zur Tresortür';
  if(j.c=='hotel')return j.ph==0?'Aufs Hoteldach: Hubschrauber oder Fallschirm':j.laut?'Sie wissen Bescheid. An den Safe!':'Schleich zum Safe, bleib aus ihrem Blick';
  return j.ph==0?j.car?.hp<j.car?.max?'Weiter so, bis er liegen bleibt':'Finde den Geldtransporter und halte ihn an':j.bombe?'Deckung!':'Sprengstoff an die Hecktür'};
// Alarm: ab jetzt läuft die Fahndung
const alarm=(j,s,was)=>{if(j.al)return;j.al=1;G.ton?.alarm();G.verbrechen(150,was,s,{laut:1})};
const beute=j=>{let b=null,bd=1.5;j.L.forEach((l,i)=>{if(j.weg.has(i))return;const d=l.safe?zu(l)*.55:zu(l);if(d<bd&&Math.abs((l.y||0)-G.me.y)<2){bd=d;b=i}});return b};
const griff=(j,f)=>{const i=beute(j);if(i==null||j.ph!=3&&j.ph!=9)return null;if(j.ich>=TASCHE)return{t:'Die Tasche ist voll',f:()=>{}};return{t:'Einpacken',rot:1,halt:j.L[i].halt,f:()=>{if(j.weg.has(i))return;j.weg.add(i);j.ich++;G.ton?.kasse();f(i)}}};
const nimm=(j,i)=>{j.bag+=j.L[i].g;G.hud.meldung(`+${eur(j.L[i].g)}`,`In der Tasche: ${eur(j.bag)}`,1.3)};
const ANG={
  bank(j){const m=G.me,T=O('tresor');if(m.car)return null;
    if(j.ph==1&&zu(T)<17)return{t:'Überfall ausrufen',rot:1,halt:.8,f:()=>{j.ph=2;j.alT=G.t+(v('stoer')?55:25);for(const p of G.peds.values())if(p.own&&p.typ=='zivil'&&!p.tot&&zu(p)<26){p.st='hoch';p.bis=G.t+120}const[a,b]=j.w||[];if(a&&!a.tot&&!WAFFEN[m.waffe].nah){a.typ='zivil';a.st='hoch';a.bis=G.t+240;a.waffe=null}else if(a)a.boese=G.t+60;if(b&&!b.tot)b.boese=G.t+60;G.ton?.schrei?.(m.x,m.z);G.hud.meldung('Das ist ein Überfall!',v('stoer')?'Der Störsender hält den Alarm noch auf.':'Gleich drückt jemand den Alarmknopf.',3)}};
    if(j.ph==2&&zu(T)<2.3){if(v('codeB'))return{t:'Code eingeben',rot:1,halt:4,f:()=>auf(j)};if(j.bohr==null)return{t:'Bohrer ansetzen',rot:1,halt:2.5,f:()=>{j.bohr=0;j.kl=rnd(.2,.4)}};if(j.klemmt)return{t:'Bohrer lösen',rot:1,halt:1.5,f:()=>{j.klemmt=0;j.kl=j.bohr+rnd(.22,.4)}}}
    return griff(j,i=>nimm(j,i))},
  hotel(j){const o=O('dachsafe');if(G.me.car)return null;if(j.ph==1&&zu(o)<2.4&&G.me.y>o.y-1)return{t:v('codeH')?'Code eingeben':'Safe knacken',rot:1,halt:v('codeH')?3:16,f:()=>{j.ph=3;W.dachsafe.auf=1;G.ton?.tuer(o.x,o.z)}};return griff(j,i=>nimm(j,i))},
  geld(j){const c=j.car,m=G.me;if(m.car)return null;if(j.ph==2&&!j.bombe){const h=heck(c);if(zu(h)<1.9)return{t:'Sprengstoff anbringen',rot:1,halt:2.5,f:()=>{j.bombe=G.t+4;G.hud.meldung('4 Sekunden','Weg von der Tür!',2)}}}return griff(j,i=>nimm(j,i))}};
const heck=(c,q=0,r=.9)=>{const S=Math.sin(c.h),K=Math.cos(c.h),l=c.L/2+r;return{x:c.x-S*l+K*q,z:c.z-K*l-S*q}};
const auf=j=>{j.ph=3;tresor(1);const t=O('tresor');G.ton?.tuer(t.x,t.z);G.hud.meldung('Der Tresor ist offen','Schnell, bevor sie draußen alles dichtmachen.',3)};
function schritt(j,dt){const m=G.me,T=O('tresor');
  if(j.c=='bank'){if(!j.w&&zu(T)<70)j.w=wachen([O('bankw0'),O('bankw1')],{hp:110});if(j.ph==0&&!m.car&&zu(T)<15)j.ph=1;if(j.ph==1&&(j.w||[]).some(p=>p.tot||p.boese>G.t)){j.ph=2;j.alT=G.t+6}
    if(j.alT&&G.t>j.alT)alarm(j,4,'Banküberfall');
    if(j.bohr!=null&&j.ph==2&&!j.klemmt){j.bohr+=dt/42;const t=O('tresorTuer');if(Math.random()<dt*14)funken(t.x,1.3,t.z,3);if(j.bohr>=1)auf(j);else if(j.bohr>j.kl&&j.bohr<.92){j.klemmt=1;j.kl=9;G.hud.meldung('Der Bohrer klemmt','',2)}}
    if(j.ph==3){if(!j.bag)ziel(O('fach2'),2);if(j.bag&&zu(T)>24)raus(j)}}
  else if(j.c=='hotel'){const o=O('dachsafe');if(!j.w&&zu(o)<190)j.w=wachen([[-9,-3.5,-1.6],[6,3.4,1.6],[14,-3,0]].map(([a,b,h])=>{const p=O('dach'),S=Math.sin(p.h),K=Math.cos(p.h);return{x:p.x+a*K+b*S,z:p.z-a*S+b*K,y:o.y,h:p.h+h}}));const oben=m.y>o.y-2&&zu(o)<34;if(j.ph==0&&oben&&!m.car&&!m.luft)j.ph=1;
    if(j.w&&!j.laut){let s=0;for(const p of j.w){if(p.tot||p.liegt>G.t)continue;p.ph+=Math.sin(G.t*.55+p.seed)*dt*.75;const d=dist(p,m),q=((m.x-p.x)*Math.sin(p.h)+(m.z-p.z)*Math.cos(p.h))/(d||1);if(p.boese>G.t)s=9;else if(oben&&m.car&&d<30)s=Math.max(s,.8);else if(oben&&!m.car&&d<15&&q>.45&&frei(p.x,p.y+1.6,p.z,m.x,m.y+1.2,m.z))s=Math.max(s,(m.v>3?1.6:.8)*(1.3-d/15))}j.auf=cl((j.auf||0)+(s?s:-.35)*dt,0,1);G.scan=Math.max(G.scan||0,j.auf);if(j.auf>=1||s>5){j.laut=1;j.alT=G.t+12;wut(j.w);G.hud.meldung('Entdeckt!','Eine Wache funkt um Hilfe.',2.5)}}
    if(j.alT&&G.t>j.alT)alarm(j,3,'Einbruch im Strandhotel');if(j.ph==3&&j.bag&&(m.y<o.y-3||zu(o)>30)){if(!j.al)alarm(j,2,'Einbruch im Strandhotel');raus(j)}}
  else{const c=j.car;if(j.ph==0){if(!G.cars.has(c.id)||c.hp<=0){G.hud.meldung(j.n,'Das Geld ist verbrannt.',3);weg(true);return}
      const n=zu(c);if(v('fahrplan')||n<120||G.t>j.seh){j.seh=G.t+15;ziel(c,6)}if(c.ai&&n<90&&c.hp<c.max*.97&&!j.warn){j.warn=1;c.ai.v=12;G.verbrechen(40,'Angriff auf Geldtransporter',2,{laut:1})}
      j.st=n<16&&Math.abs(vF(c))<.8?(j.st||0)+dt:0;if(c.hp<c.max*.5||j.st>5){j.ph=2;c.drv=null;c.ai=null;c.th=c.st=0;c.hb=1;c.vx*=.4;c.vz*=.4;c.hp=Math.max(c.hp,c.max*.4);for(let i=0;i<8;i++)rauch(c.x,c.y+1,c.z,.8,.4,1.6,.5);const S=Math.sin(c.h),K=Math.cos(c.h);j.w=wachen([1,-1].map(s=>({x:c.x+K*s*2.3+S,z:c.z-S*s*2.3+K,y:c.y,h:c.h+s})),{hp:110});wut(j.w);alarm(j,3,'Überfall auf Geldtransporter')}}
    else if(j.ph==2){c.hp=Math.max(c.hp,c.max*.35);ziel(heck(c),1.5);if(j.bombe&&G.t>j.bombe){const h=heck(c,0,.2);boomFX(h.x,c.y+1,h.z,5);G.netz?.ev({k:'boom',x:+h.x.toFixed(1),y:+(c.y+1).toFixed(1),z:+h.z.toFixed(1),r:5});if(zu(h)<5)G.ichSchaden(70*(1-zu(h)/6),'Sprengstoff');delete stand().spreng;for(let i=0;i<4;i++){const q=heck(c,(i-1.5)*.85,1.5+(i&1)*.7);j.L.push({...q,y:c.y,g:Math.round(rnd(1900,2700)/50)*50,halt:1.2})}j.ph=3}}
    else if(j.ph==3){c.hp=Math.max(c.hp,c.max*.3);if(j.bag&&(j.weg.size==j.L.length||zu(c)>30))raus(j)}}
  if(j.ph==9){j.bag&&ziel(j.vs,6);if(zu(j.vs)<7&&(!m.car||Math.abs(vF(m.car))<2)&&m.y<4){if(G.sterne){if(!(j.hinT>G.t)){j.hinT=G.t+6;G.hud.meldung('Nicht mit Polizei','Erst abhängen, dann ins Versteck.',2.5)}}else{fertig(j);return}}}
  // Stand an die Mitmacher
  j.nT=(j.nT||0)-dt;if(j.nT<0&&j.team.size){j.nT=.5;const st={k:'coup',a:'st',c:j.c,ph:j.ph,bag:j.bag,al:j.al||0,tx:TEXT(j),L:j.L.map(l=>[l.x,l.y||0,l.z,l.halt,l.safe||0].map(v=>+v.toFixed(1))),w:[...j.weg],z:G.ziel&&[+G.ziel.x.toFixed(1),+G.ziel.z.toFixed(1),G.ziel.r]};for(const id of j.team.keys())if(G.spieler.has(id))G.netz.ev({...st,to:id});else j.team.delete(id)}}
const raus=j=>{j.ph=9;j.vs=VERSTECK.map(O).filter(o=>zu(o)>250).sort((a,b)=>zu(a)-zu(b))[0]||O('hofladen');ziel(j.vs,6);G.hud.meldung('Weg hier!','Overall ausziehen, sobald dich keiner sieht.',3.5)};
function fertig(j){const n=1+j.team.size,g=Math.round(j.bag/n);j.gut=1;for(const id of j.team.keys())G.netz?.ev({k:'coup',a:'lohn',g,to:id});const s=stand();for(const x of[...COUPS[j.c].muss,...COUPS[j.c].kann])delete s[x];if(j.flucht)j.flucht.auftrag=0;pause[j.c]=G.t+600;j.team.clear();G.jobWeg(true);maske(0);const m=G.me;m.stat.jobs++;m.stat.coups=(m.stat.coups||0)+1;G.geld(g);G.ton?.jubel();G.hud.meldung('Überfall gelungen',n>1?`${eur(g)} für jeden von euch`:`+${eur(g)}`,5)}
// ---------- Angebote (E-Taste) ----------
const ruf={};
export function coupAngebot(){const m=G.me,j=G.job;if(j?.angebot){const a=j.angebot();if(a)return a}
  if(!m.car&&!j&&zu(O('plan'))<2.6)return{t:'Überfall planen',j:1,f:()=>G.hud.menue('Planungstisch','Große Dinger brauchen Vorbereitung.',wahl)};
  if(G.maske&&!G.maske.dienst&&!G.gesehen&&!(j?.c&&j.ph!=9)&&!(j?.host&&j.ph!=9)&&(!m.car||Math.abs(vF(m.car))<1)&&!(G.sterne&&G.unge<1.5))return{t:'Overall ausziehen',halt:1.5,f:()=>{maske(0);if(G.sterne)G.hud.meldung('Umgezogen','Deine Kleidung passt nicht mehr zur Beschreibung.',2.6)}};
  if(m.car)return null;
  if(!j)for(const id in ruf){const s=G.spieler.get(+id);if(!s||G.t>ruf[id].t){delete ruf[id];continue}if(hyp(s.x-m.x,s.z-m.z)<9)return{t:`Bei ${s.name} mitmachen: ${COUPS[ruf[id].c].n}`,j:1,f:()=>mitmachen(+id,ruf[id].c)}}
  if(!j?.c&&!j?.host&&!W.tresor.auf&&zu(O('tresor'))<2.2)return{t:'Tresor ansehen',f:()=>G.hud.meldung('Verschlossen','Am Planungstisch in der Hafengarage kannst du den Überfall vorbereiten.',3.5)};
  return null}
// ---------- Mitmachen ----------
function mitmachen(host,c){const j={n:COUPS[c].n,host,ck:c,ph:0,L:[],weg:new Set(),ich:0,bag:0,tx:'Bleib bei deiner Truppe',text:()=>j.ich>=TASCHE&&j.ph==3?'Deine Tasche ist voll. Raus hier!':j.tx,angebot:()=>G.me.car?null:griff(j,i=>G.netz?.ev({k:'coup',a:'nimm',i,to:host})),schritt:()=>{if(!G.spieler.has(host)){G.hud.meldung(j.n,'Dein Mitspieler ist weg.',2.5);G.jobWeg(true)}},ende:()=>{if(!j.aus)G.netz?.ev({k:'coup',a:'raus',to:host})}};neuJob(j);maske(1);G.netz?.ev({k:'coup',a:'mit',to:host})}
G.coupEv=e=>{const s=G.spieler.get(e.von),j=G.job;if(!s)return;
  if(e.a=='an'&&COUPS[e.c]){ruf[e.von]={c:e.c,t:G.t+600};G.hud?.meldung(`${s.name} plant: ${COUPS[e.c].n}`,'Geh hin und drück E, um mitzumachen.',4)}
  else if(e.a=='mit'&&j?.c&&j.ph<9&&j.team.size<3){j.team.set(e.von,1);j.nT=0;G.hud?.meldung(s.name,'ist dabei. Die Beute wird geteilt.',3)}
  else if(e.a=='mit')G.netz?.ev({k:'coup',a:'ende',to:e.von});
  else if(e.a=='raus'&&j?.c)j.team.delete(e.von);
  else if(e.a=='nimm'&&j?.c&&j.team.has(e.von)&&j.L[e.i]&&!j.weg.has(e.i)){j.weg.add(e.i);nimm(j,e.i)}
  else if(j?.host==e.von){if(e.a=='st'&&Array.isArray(e.L)&&Array.isArray(e.w)){j.ph=e.ph|0;j.bag=+e.bag||0;j.tx=String(e.tx||'').slice(0,90);j.L=e.L.slice(0,12).map(l=>({x:+l[0],y:+l[1],z:+l[2],halt:+l[3]||2,safe:l[4]}));for(const i of e.w)j.weg.add(i|0);if(Array.isArray(e.z))G.ziel={x:+e.z[0],z:+e.z[1],r:+e.z[2]||4};if(e.c=='bank')tresor(j.ph==3||j.ph==9);if(e.c=='hotel')W.dachsafe.auf=j.ph>2;if(e.al&&!j.al&&j.L[0]&&(zu(j.L[0])<90)){j.al=1;G.ton?.alarm();G.verbrechen(150,j.n,e.c=='bank'?4:3,{laut:1})}}
    else if(e.a=='lohn'){j.aus=1;G.jobWeg(true);maske(0);G.me.stat.jobs++;G.geld(cl(+e.g||0,0,60000));G.ton?.jubel();G.hud?.meldung('Überfall gelungen',`${eur(e.g)} für jeden von euch`,5)}
    else if(e.a=='ende'){j.aus=1;G.jobWeg(true);G.hud?.meldung(j.n,'Der Überfall ist vorbei.',3)}}};
// Die Bank räumt auf, wenn niemand mehr da ist
export function coupSchritt(){if(W.tresor.auf&&!(G.job?.c=='bank'||G.job?.ck=='bank')&&zu(O('tresor'))>90)tresor(0);if(G.maske&&!G.maske.dienst&&G.me.tot)maske(0)}
