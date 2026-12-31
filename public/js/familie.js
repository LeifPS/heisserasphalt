// Familie: mehrere Spieler teilen sich Kasse, Autos (mit Umbau und Zustand), Haus, Geschäfte und Geschichte. Gespeichert wird auf dem Server (src/familie.js),
// deshalb gilt es auch, wenn gerade nur einer spielt. Ablauf: stat.fam.b ist der letzte Stand vom Server. Alles, was sich hier dagegen ändert (egal durch welchen Teil des Spiels),
// geht als Unterschied an den Server, der Stand der anderen kommt zurück. Andere Dateien fragen nur: G.famMit(id), G.famTeil, G.famBelegt(auto), G.famDraussen(auto), G.famSumme(k)
import {G,hyp} from './state.js';
import {CARS} from './models.js';
import {GESCH} from './inhalt.js';
import {HAEUSER} from './haus.js';
import {IMMER,ANGEBOTE} from './neuleben.js';
import {APPS,zeige,mal,handy} from './handy.js';
import {diff,anwenden,leer} from './famdaten.js';
import {ortName} from './karte.js';
const kinder=true,st=()=>G.me?.stat.fam||null,eur=n=>Math.round(n).toLocaleString('de-DE')+' $',sag=(a,b='',s=4)=>G.hud.meldung(a,b,s),leereD=d=>!Object.keys(d).length,meinName=()=>document.getElementById('name')?.value||'Gast';
const SID=Math.random().toString(36).slice(2,12),netzOk=()=>!/claudeusercontent|claude\.(ai|site)/.test(location.host);
let R=null,an=[],busy=false,nr=0,pollT=0,tickT=0,fehlT=0,gesehen=null,offline=false,schmutzT=0;
// ---------- Eigener Stand als reine Daten und zurück ----------
const karte=L=>Object.fromEntries((L||[]).map(k=>[k,1])),menge=(L,F)=>{const M=new Set(Object.keys(F));for(let i=L.length;i--;)if(!M.delete(L[i]))L.splice(i,1);L.push(...M);return L},gleich=(o,F)=>{for(const k in o)if(!(k in F))delete o[k];return Object.assign(o,F)};
export function lese(){const m=G.me,s=m.stat,h=s.haus,F=leer();F.geld=Math.round(m.geld);F.autos={limousine:1,...karte(s.autos)};for(const k in s.tuning||{})if(Object.keys(s.tuning[k]).length)F.tun[k]=s.tuning[k];F.kap={...s.kap};F.besitz=karte(s.besitz);F.firma={...s.firma};F.story=s.story?.k||0;
  if(h){F.haus={id:h.id,nr:h.nr||0};F.hg=[...h.g||[]];F.kasse=Math.round((h.kasse||0)*100)/100;F.hat=karte(h.hat);F.deko={...h.deko}}return structuredClone(F)}
function setze(F){F=structuredClone(F);const m=G.me,s=m.stat;G.geldFremd=(G.geldFremd||0)+F.geld-m.geld;m.geld=F.geld;menge(s.autos??=[],F.autos);s.tuning=F.tun;s.kap=F.kap;menge(s.besitz??=[],F.besitz);s.firma=F.firma;(s.story??={k:0}).k=Math.max(s.story.k||0,F.story);
  if(!F.haus)delete s.haus;else{const h=s.haus??={};h.id=F.haus.id;h.nr=F.haus.nr;h.g=F.hg;h.kasse=F.kasse;menge(h.hat??=[],F.hat);gleich(h.deko??={},F.deko)}}
// ---------- Abgleich ----------
async function post(o,weiter){try{const r=await fetch('/api/familie',{method:'POST',body:JSON.stringify(o),keepalive:!!weiter});return await r.json()}catch{return null}}
const nimm=r=>{R=r;const f=st();f.b=r.F;f.id=r.id;f.n=r.n};
async function schick(ende){const f=st();if(!f||busy||!netzOk())return;busy=true;
  // Ein Paket ohne Antwort wird unverändert noch einmal geschickt, der Server zählt es nur einmal (sid, nr)
  let o=f.off;if(!o){const d=diff(f.b,lese());if(!leereD(d))o=f.off={sid:SID,nr:++nr,d}}
  const s=G.me.stat,a=await post({a:'sync',c:f.c,m:f.m,s:f.s,v:R?.v,n:meinName(),j:s.jobs|0,w:s.siege|0,...(o||{})},ende);busy=false;if(st()!==f)return;
  if(!a){offline=true;fehlT=G.t+8;return}if(!a.ok){if(a.grund=='entfernt'||a.grund=='weg')ende_(a);else fehlT=G.t+30;return}
  offline=false;an=a.an||an;f.off=null;const neu=!!o;const snap=o?anwenden(f.b,o.d):f.b;
  if(a.R){const lokal=lese(),d=diff(snap,lokal),F=anwenden(a.R.F,d);nimm(a.R);if(!leereD(diff(lokal,F)))setze(F);meldeNeues();if(neu)ruf({a:'neu'});malFam()}else f.b=snap;pollT=0}
function ende_(a){delete G.me.stat.fam;R=null;if(a.mit)setze(a.mit);aussehen();G.zeigLook?.();sag(a.grund=='entfernt'?'Nicht mehr in der Familie':'Die Familie gibt es nicht mehr',a.mit?'Du hast zurück, was du mitgebracht hast.':'Du spielst mit deinem Besitz allein weiter.',6)}
IMMER.push(dt=>{const f=st();if(!f){if(G.famTeil!=1)aussehen();return}if(!f.b){delete G.me.stat.fam;return}if(!R&&!document.body.classList.contains('familie'))aussehen();
  if((tickT-=dt)<0){tickT=.5;G.famTeil=Math.max(1,an.length);if(!busy&&G.t>fehlT){pollT+=.5;const d=f.off?{x:1}:diff(f.b,lese()),k=Object.keys(d),klein=k.every(q=>q=='kasse'||q=='kap')&&!(Math.abs(d.kasse)>300);
      schmutzT=k.length&&!klein?schmutzT+.5:0;if(!R||f.off||schmutzT>=1.5||pollT>=(an.length>1||mitglieder().length?10:25))schick()}autosMelden()}});
// Beim Verlassen: das Paket steht im Spielstand, bevor es losgeht (main.js speichert direkt danach)
G.famEnde=()=>{const f=st();if(f&&!busy)schick(1)};
G.famWeg=()=>{const f=st();if(f)post({a:'raus',c:f.c,m:f.m,s:f.s},1)};
// ---------- Wer gehört dazu ----------
const mitglieder=()=>{const f=st();return f?[...G.spieler.values()].filter(s=>s.haus?.f&&s.haus.f==f.id):[]};
export const familieHier=mitglieder;
G.famId=()=>st()?.id||'';G.famName=()=>st()?.n||'';G.famMit=id=>{const f=st(),s=id&&G.spieler.get(id);return!!(f&&s&&s.haus?.f&&s.haus.f==f.id)};
G.famSumme=k=>{const f=st();if(!f||!R)return null;const ich=k=='w'?G.me.stat.siege|0:G.me.stat.jobs|0;return Object.entries(R.leute).reduce((a,[i,p])=>a+(+i==f.m?0:p[k]||0),ich)};
G.famTeil=1;
const ruf=o=>{for(const s of mitglieder())G.netz?.ev({k:'fam',to:s.id,...o})};export const rufFamilie=ruf;
const aussehen=()=>{const f=st();document.body.classList.toggle('familie',!!f);if(!f){an=[];G.famTeil=1}G.hud.liste()};
{const c=document.createElement('style');c.textContent='#geld::after{content:"";display:block;font:600 0/1.3 system-ui,sans-serif;color:#fff6e4;opacity:0;transition:font-size .3s,opacity .4s}body.familie #geld::after{content:"Familienkasse";font-size:14px;opacity:.8}';document.head.append(c)}
// ---------- Gemeinsame Autos: jedes gibt es in einer Stadt nur einmal (der alte Meridian ausgenommen, den hat jeder) ----------
let autoM='',autoT=0;const draussen=()=>[...G.cars.values()].filter(c=>c.own&&c.eigen&&c.kind!='limousine'&&!c.leih).map(c=>[c.kind,c==G.me.car?1:0]);
function autosMelden(){if(!mitglieder().length)return;const L=draussen(),q=JSON.stringify(L);if(q!=autoM||(autoT-=.5)<0){autoM=q;autoT=6;ruf({a:'dr',l:L})}}
G.famBelegt=k=>k=='limousine'?null:mitglieder().find(s=>s.famA?.some(a=>a[0]==k&&a[1]))?.name||null;
G.famDraussen=k=>k!='limousine'&&mitglieder().some(s=>s.famA?.some(a=>a[0]==k));
const raeume=k=>{for(const c of[...G.cars.values()])if(c.own&&c.eigen&&c.kind==k&&c!=G.me.car&&!c.drv&&G.me.steigt?.c!=c)G.cars.delete(c.id)};
G.famHol=k=>{if(!mitglieder().length)return;ruf({a:'hol',w:k});for(const s of mitglieder())if(s.famA)s.famA=s.famA.filter(a=>a[0]!=k)};
// ---------- Nachrichten im Raum ----------
let EIN=null;const HAKEN={};export const famHaken=HAKEN;                       // weitere Ereignisse: famHaken.name=(m,s)=>…  (famauftrag.js)
G.famEv=(m,s)=>{if(m.a=='ein'){if(st()||m.to!==G.pid||!/^[A-HJ-NP-Z2-9]{6}$/.test(m.c)||!netzOk())return;EIN={c:m.c,n:String(m.n||'').slice(0,20),von:s.id,bis:G.t+60};G.ton?.tor?.();G.hud.nachricht(`${s.name} lädt dich in die Familie „${EIN.n}“ ein`);return}
  if(!G.famMit(s.id)||m.to!==G.pid)return;
  if(m.a=='neu'){pollT=99;return}
  if(m.a=='hol'){if(typeof m.w=='string'&&m.w!='limousine')raeume(m.w);return}
  if(m.a=='dr'){s.famA=(Array.isArray(m.l)?m.l:[]).filter(a=>Array.isArray(a)&&Object.hasOwn(CARS,a[0])).slice(0,20);for(const[k,f]of s.famA)if(f||s.id<G.pid)raeume(k);return}
  HAKEN[m.a]?.(m,s)};
ANGEBOTE.unshift(()=>{if(!EIN)return null;if(G.t>EIN.bis||st()||!G.spieler.has(EIN.von)){EIN=null;return null}if(G.me.tot||G.haft)return null;return{t:`Zur Familie „${EIN.n}“ gehören`,kinder,j:1,f(){zu();handy('familie');zeige('familie','ja')}}});
const zu=()=>G.hud.zu();
// Was die anderen gemacht haben, steht klein am Rand
const TX={auto:x=>CARS[x]&&`hat ${CARS[x].n} gekauft`,besitz:x=>GESCH[x]&&`hat gekauft: ${GESCH[x].n}`,haus:x=>HAUS(x)&&`ist mit euch umgezogen: ${HAUS(x)}`,rein:x=>'gehört jetzt zur Familie'+(x?`, ${eur(x)} für die Kasse`:''),raus:()=>'ist ausgezogen',geld:x=>x>0?`hat ${eur(x)} verdient`:`hat ${eur(-x)} ausgegeben`},HAUS=id=>HAEUSER.find(h=>h.id==id)?.n;
function meldeNeues(){const f=st(),alt=gesehen;gesehen=new Map(R.log.map(l=>[l.i,l.x]));if(!alt)return;for(const l of R.log){if(l.m==f.m)continue;const war=alt.get(l.i);if(war===undefined||l.a=='geld'&&Math.abs(l.x-war)>=1000){const x=l.a=='geld'?l.x-(war||0):l.x;if(l.a=='geld'&&Math.abs(x)<1000)continue;const t=TX[l.a]?.(x);if(t)G.hud.nachricht(`${l.wer} ${t}`)}}}
// ---------- Gründen, beitreten, gehen ----------
const neuS=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(v=>v.toString(16).padStart(2,'0')).join('');
let arbeit=false,feld='',schluessel=null;
const GRUND={voll:'Die Familie ist schon voll.',kinder:'Diese Familie spielt im Kindermodus.',normal:'Diese Familie spielt nicht im Kindermodus.',weg:'Diesen Code gibt es nicht.'};
async function rein(o){if(arbeit||st())return;arbeit=true;malFam();const s=schluessel??=neuS(),ein=lese(),a=await post({...o,s,n:meinName(),kind:!!G.kind,ein});arbeit=false;if(!a?.ok){sag('Das hat nicht geklappt',GRUND[a?.grund]||'Der Server antwortet nicht. Versuch es gleich noch einmal.');if(a?.grund)schluessel=null;malFam();return}
  schluessel=null;const lokal=lese(),F=anwenden(a.R.F,diff(ein,lokal));G.me.stat.fam={c:a.R.c,m:a.m,s,b:a.R.F,off:null};nimm(a.R);an=Object.keys(a.R.leute).filter(k=>a.R.leute[k].da).map(Number);gesehen=null;meldeNeues();setze(F);EIN=null;aussehen();G.zeigLook?.();ruf({a:'neu'});G.ton?.jubel?.();zeige('familie');
  sag(o.a=='neu'?`Familie „${a.R.n}“ gegründet`:`Willkommen in der Familie „${a.R.n}“`,o.a=='neu'?'Lade jetzt jemanden ein, der im selben Raum ist, oder gib den Code weiter.':'Geld, Autos und Zuhause gehören jetzt euch allen.',6)}
export const gruende=n=>rein({a:'neu',name:n||'Familie'}),tritBei=c=>rein({a:'dabei',c:String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'')});
export async function verlasse(){const f=st();if(!f||arbeit)return;arbeit=true;malFam();for(let i=0;i<40&&busy;i++)await new Promise(r=>setTimeout(r,100));await schick();if(st()!==f){arbeit=false;return}
  if(f.off){arbeit=false;sag('Gerade keine Verbindung','Versuch es gleich noch einmal.');malFam();return}
  const basis=f.b;busy=true;const a=await post({a:'raus',c:f.c,m:f.m,s:f.s});busy=false;arbeit=false;if(!a?.ok&&a?.grund!='weg'&&a?.grund!='entfernt'){sag('Gerade keine Verbindung','Versuch es gleich noch einmal.');malFam();return}
  ruf({a:'neu'});const d=diff(basis,lese());delete G.me.stat.fam;R=null;if(a.mit)setze(anwenden(a.mit,{geld:Math.max(0,d.geld||0)}));raeumeFremde();aussehen();G.zeigLook?.();zeige('familie');sag('Du bist ausgezogen','Was du mitgebracht hast, hast du wieder.',5)}
// Familienautos, die einem nicht mehr gehören, bleiben nicht als eigene stehen
const raeumeFremde=()=>{for(const c of G.cars.values())if(c.eigen&&!(G.me.stat.autos||[]).includes(c.kind)&&c.kind!='limousine')c.eigen=0};
// ---------- App ----------
const malFam=()=>{if(G.menu=='handy'&&document.activeElement?.tagName!='INPUT'&&document.getElementById('handy')?.dataset.app=='familie')mal()};
const mitbringen=()=>{const F=lese(),n=Object.keys(F.autos).length-1;return[eur(F.geld),n?`${n} ${n==1?'Auto':'Autos'}`:'',F.haus?HAUS(F.haus.id):'',Object.keys(F.besitz).length?`${Object.keys(F.besitz).length} Geschäfte`:''].filter(Boolean).join(', ')};
const REGEL={t:'So funktioniert es',s:'Alles kommt zusammen: Geld, Autos, Zuhause, Geschäfte. Jeder kann es benutzen und ausgeben. Wer auszieht, bekommt seine mitgebrachten Autos und sein Haus zurück, und sein Geld, soweit es noch in der Kasse ist.',kinder};
const wann=t=>{const m=Math.round((Date.now()-t)/6e4);return m<1?'gerade eben':m<60?`vor ${m} Min.`:m<1440?`vor ${Math.round(m/60)} Std.`:`vor ${Math.round(m/1440)} ${m<2880?'Tag':'Tagen'}`};
function seiteOhne(x){if(!netzOk())return[{t:'Hier nicht verfügbar',s:'Familien gibt es im Spiel auf der eigenen Seite und im Leif Game Hub.',kinder}];if(arbeit)return[{t:'Einen Moment …',kinder}];
  if(x=='neu')return[{t:'Wie heißt eure Familie?',eingabe:{id:'fam-name',max:20,wert:feld,platz:'Zum Beispiel Die Turbos',f:v=>feld=v},kinder},{t:'Du bringst ein',s:mitbringen(),kinder},REGEL,{id:'fam-los',t:'Familie gründen',k:'Los',kinder,f:()=>gruende(feld.trim()||'Familie '+meinName())}];
  if(x=='code')return[{t:'Code eingeben',s:'Sechs Zeichen, steht in der Familien-App der anderen.',eingabe:{id:'fam-code',max:8,wert:feld,platz:'ABC234',f:v=>feld=v},kinder},{t:'Du bringst ein',s:mitbringen(),kinder},REGEL,{id:'fam-rein',t:'Beitreten',k:'Los',kinder,f:()=>tritBei(feld)}];
  if(x=='ja'&&EIN)return[{t:`Familie „${EIN.n}“`,s:`${G.spieler.get(EIN.von)?.name||'Jemand'} lädt dich ein.`,kinder},{t:'Du bringst ein',s:mitbringen(),kinder},REGEL,{id:'fam-ja',t:'Beitreten',k:'Ja',kinder,f:()=>tritBei(EIN?.c)},{t:'Lieber nicht',kinder,f(){EIN=null;zu()}}];
  return[{t:'Spielt zusammen als Familie',s:'Eine Kasse, gemeinsame Autos, ein Zuhause und dieselben Aufträge. Auch wenn mal nur einer von euch spielt.',kinder},EIN?{id:'fam-ein',t:`Einladung: „${EIN.n}“`,k:'Ansehen',kinder,f:()=>zeige('familie','ja')}:null,{id:'fam-neu',t:'Familie gründen',k:'Neu',kinder,f(){feld='';zeige('familie','neu')}},{id:'fam-mitcode',t:'Mit Code beitreten',k:'Code',kinder,f(){feld='';zeige('familie','code')}}]}
export const MEHR=[];                                                          // weitere Zeilen auf der Startseite der App
function seite(x){const f=st();if(!f)return seiteOhne(x);if(arbeit)return[{t:'Einen Moment …',kinder}];if(!R)return[{t:f.n||'Familie',s:offline?'Der Server antwortet gerade nicht. Du kannst weiterspielen, es wird nachgetragen.':'Wird geladen …',kinder}];const L=Object.entries(R.leute),chef=Math.min(...L.map(q=>+q[0]))==f.m;
  if(x=='log')return R.log.length?[...R.log].reverse().map(l=>({t:`${l.wer} ${TX[l.a]?.(l.x)||''}`,s:wann(l.t),k:l.a=='geld'?(l.x>0?'+':'−')+eur(Math.abs(l.x)):'',kinder})):[{t:'Noch nichts passiert',kinder}];
  if(x=='raus'){const e=R.leute[f.m].ein,allein=L.length<2;return[{t:'Wirklich ausziehen?',s:allein?'Du bist der Letzte. Alles, was der Familie gehört, gehört dann dir.':`Du nimmst mit: ${[eur(Math.min(e.geld,G.me.geld)),e.autos.filter(k=>CARS[k]).map(k=>CARS[k].n).join(', '),e.haus?HAUS(e.haus):''].filter(Boolean).join(', ')}. Alles andere bleibt bei der Familie.`,kinder},{id:'fam-raus-ja',t:'Ja, ausziehen',kinder,f:verlasse},{t:'Nein, ich bleibe',kinder,f:()=>zeige('familie')}]}
  if(x!=null&&R.leute[x]){const p=R.leute[x];return[{t:p.n,s:p.da?'Spielt gerade':'Gerade nicht da',kinder},{t:`${p.j} Aufträge, ${p.w} Rennsiege`,s:`Hat eingebracht: ${eur(p.ein.geld)}${p.ein.autos.length?`, ${p.ein.autos.length} Autos`:''}`,kinder},chef&&+x!=f.m?{id:'fam-weg',t:'Aus der Familie nehmen',s:p.da?'Geht nur, wenn er gerade nicht spielt.':'Mitgebrachtes wartet auf ihn, bis er wieder spielt.',aus:!!p.da,kinder,async f(){const a=await post({a:'weg',c:f.c,m:f.m,s:f.s,wen:+x});if(!a?.ok)return sag('Das ging nicht','Vielleicht spielt er gerade.');pollT=99;zeige('familie')}}:null]}
  const hier=mitglieder(),andere=[...G.spieler.values()].filter(s=>s.haus&&!s.haus.f);
  return[{t:f.n,s:`${eur(G.me.geld)} in der Kasse, ${G.me.stat.autos?.length||1} Autos${G.me.stat.haus?', '+HAUS(G.me.stat.haus.id):''}${offline?'. Gerade ohne Verbindung':''}`,kinder},
    ...andere.map(s=>({id:'fam-lade-'+s.id,t:`${s.name} einladen`,s:'Ist gerade im selben Raum',k:'Einladen',kinder,f(){G.netz?.ev({k:'fam',a:'ein',to:s.id,c:f.c,n:f.n});sag('Einladung ist raus',`${s.name} kann jetzt E drücken.`,3)}})),
    {id:'fam-c',t:'Code: '+f.c,s:'Damit kommt man von überall in eure Familie.',k:'Kopieren',kinder,async f(){try{await navigator.clipboard.writeText(f_c());sag('Code kopiert','',1.5)}catch{sag('Code: '+f_c(),'',5)}}},
    ...L.map(([k,p])=>{const s=hier.find(s=>s.name==p.n);return{id:'fam-m-'+k,t:p.n+(+k==f.m?' (du)':''),s:+k==f.m?'Du spielst gerade':p.da?s?.da?`In der Nähe von ${ortName(s.x,s.z)}, ${Math.round(hyp(s.x-G.me.x,s.z-G.me.z)/100)/10} km`.replace('.',','):'Spielt gerade in einem anderen Raum':'Gerade nicht da',k:p.da?'●':'',kinder,f:()=>zeige('familie',k)}}),
    ...MEHR.map(f=>f()),{id:'fam-log',t:'Was ist passiert?',s:'Einnahmen, Ausgaben und Käufe',k:'Zeigen',kinder,f:()=>zeige('familie','log')},{id:'fam-raus',t:'Ausziehen',kinder,f:()=>zeige('familie','raus')}]}
const f_c=()=>st()?.c||'';
APPS.push({id:'familie',n:'Familie',kinder,farbe:'linear-gradient(#ff8a5a,#c0304a)',bild:'M12 21s-8.500-5.300-8.500-11.300A4.700 4.700 0 0 1 12 6.900a4.700 4.700 0 0 1 8.500 2.800C20.500 15.700 12 21 12 21z',seite});
