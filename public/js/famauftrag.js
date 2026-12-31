// Aufträge als Familie: Wer einen Auftrag startet, führt ihn. Die anderen im selben Raum bekommen denselben Auftrag aufs Bild (Ziel, Text, Aufgabe) und können jeden Schritt für alle erledigen.
// Der Führende rechnet (neuauftrag.js, westauftrag.js), hier steht nur, was die Helfer beitragen. Die Belohnung kommt einmal in die gemeinsame Kasse.
// Nachrichten (k:'fam'): job Stand vom Führenden · jobx Ende · mit/ohne Helfer macht mit oder nicht · tat Helfer hat die Aufgabe am Ziel erledigt
import {G,hyp} from './state.js';
import {CARS} from './models.js';
import {IMMER} from './neuleben.js';
import {TIERE} from './tiere.js';
import {platz} from './neuauftrag.js';
import {familieHier,rufFamilie as ruf,famHaken,MEHR} from './familie.js';
const sag=(a,b='',s=3.5)=>G.hud.meldung(a,b,s),eur=n=>Math.round(n).toLocaleString('de-DE')+' $',r1=v=>Math.round(v*10)/10,zahl=Number.isFinite,kinder=true;
// ---------- Führen ----------
let F=null,nr=0,T=0,geld0=0;                                                  // F={j Auftrag,id,jobs}
const teilbar=j=>!!j&&!j.hilf&&!j.mp&&!j.team&&!G.schicht&&!G.haft;
const helfer=()=>F&&G.job==F.j?familieHier().filter(s=>s.hilft==F.id&&G.t-s.hilfT<11&&s.da&&!s.tot):[];
const tempo=s=>{const c=s.car&&G.cars.get(s.car);return c?hyp(c.vx,c.vz):s.v||0};
// Steht jemand aus der Familie am Ziel? (v = höchstens so schnell)
G.famDa=(p,r,v=2.6)=>!!p&&helfer().some(s=>hyp(s.x-p.x,s.z-p.z)<r&&tempo(s)<v);
G.famHier=()=>familieHier().length>0;
// Wer von den anderen sitzt am Steuer dieses Wagens?
G.famIm=c=>c?helfer().find(s=>s.car===c.id)||null:null;
// Der Auftragswagen ist mit einem Helfer außer Sicht: nicht gleich verloren geben
G.famWg=(j,dt)=>helfer().length>0&&(j.wgF=(j.wgF||0)+dt)<240;
function stand(){const j=F.j,s=j.S?.[j.i],z=G.ziel,o={a:'job',id:F.id,n:String(j.n||'Auftrag').slice(0,48),tx:String(j.text?.()||'').slice(0,120),i:j.i|0};if(z&&zahl(z.x))o.z=[r1(z.x),r1(z.z),r1(z.r||5)];const w=j.wg||s?.c;if(w)o.w=w.id;
  if(s?.a=='tu'&&s.p&&s.e)o.e=[String(s.e).slice(0,40),s.h||1,r1(s.p.x),r1(s.p.z)];if(s?.sterne)o.st=s.sterne.filter(q=>!q.weg).slice(0,16).map(q=>[r1(q.x),r1(q.z)]);if(s?.f>0&&s.p&&zahl(s.p.h))o.f=[+s.f.toFixed(2),r1(s.p.x),r1(s.p.z),+s.p.h.toFixed(2),s.nass?1:0];if(s?.tier)o.ti=[s.tier.k,r1(s.tier.x),r1(s.tier.z),+(s.tier.h||0).toFixed(2)];return o}
function hilf(){const j=F.j,s=j.S?.[j.i],H=helfer();if(!s||!j.weiter||!H.length)return;
  if(s.a=='hin'&&!(s.ohne&&G.sterne)){const p=typeof s.p=='function'?s.p():s.p;if(H.some(h=>(!j.wg||h.car===j.wg.id)&&hyp(h.x-p.x,h.z-p.z)<8&&tempo(h)<2.6))j.weiter()}
  else if(s.a=='auto'&&s.c){const h=H.find(h=>h.car===s.c.id);if(h){j.wg=G.cars.get(s.c.id)||s.c;j.hp=Math.max(1,j.wg.hp);G.hud.nachricht(`${h.name} hat den Wagen`);j.weiter()}}
  else if(s.sterne)for(const q of s.sterne)if(!q.weg&&H.some(h=>hyp(h.x-q.x,h.z-q.z)<(h.car?4.4:2.2))){q.weg=1;s.bonus=(s.bonus||0)+5;G.ton?.tor()}}
IMMER.push(dt=>{const j=G.job,m=G.me;if(!m)return;
  if(F&&F.j!=j){const ok=(m.stat.jobs||0)>F.jobs;if(F.an)ruf({a:'jobx',id:F.id,ok:ok?1:0,g:ok?Math.max(0,m.geld-geld0):0});for(const s of G.spieler.values())s.hilft=0;F=null}
  if(!F&&teilbar(j)&&familieHier().length){F={j,id:G.pid+'-'+(++nr),jobs:m.stat.jobs||0,an:0};T=0}
  geld0=m.geld;if(!F)return;hilf();if((T-=dt)<0){T=.5;if(G.job==F.j&&familieHier().length){F.an=1;ruf(stand())}}});
famHaken.mit=(m,s)=>{if(!F||m.id!==F.id)return;if(s.hilft!=F.id)G.hud.nachricht(`${s.name} hilft mit`);s.hilft=F.id;s.hilfT=G.t};
famHaken.ohne=(m,s)=>{if(F&&m.id===F.id)s.hilft=0};
famHaken.tat=(m,s)=>{if(!F||m.id!==F.id||G.job!=F.j||m.i!==(F.j.i|0))return;const q=F.j.S?.[F.j.i];if(!q||!F.j.weiter||!(q.a=='tu'||q.tier))return;G.hud.nachricht(`${s.name} hat es erledigt`);q.f?.(q);F.j.weiter()};
// ---------- Helfen ----------
let H=null,nein='';                                                           // H={von,id,d letzter Stand,t}
const solo=()=>!!G.me.stat.fam?.solo;
function ende(x){const j=G.job;if(!H)return;H=null;if(j?.hilf){j.ende=null;G.jobWeg(true)}if(x)sag(...x)}
famHaken.job=(m,s)=>{if(!zahl(m.i)||typeof m.id!='string'||typeof m.n!='string'||typeof m.tx!='string')return;const neu=!H||H.id!==m.id;if(neu){if(H||G.job||G.schicht||G.haft||G.me.tot||solo()||nein===m.id)return}
  const paar=a=>Array.isArray(a)&&a.every(zahl),d={i:m.i,n:m.n.slice(0,48),tx:m.tx.slice(0,120),z:paar(m.z)&&m.z.length==3?m.z:null,w:m.w,e:Array.isArray(m.e)&&typeof m.e[0]=='string'&&m.e.slice(1).every(zahl)?m.e:null};
  if(neu){H={von:s.id,id:m.id,mT:0};const h=H,j={k:'frei',hilf:1,n:d.n,i:0,S:[],t:0,text:()=>`Mit ${s.name}: ${h.d.tx}`,schritt:dt=>schritt(h,dt),angebot:()=>angebot(h),ende(){if(H==h){H=null;nein=h.id;ruf({a:'ohne',id:h.id})}}};H.d=d;H.t=G.t;G.job=j;G.hud.job(j.n,j.text());G.ton?.start();sag(`${s.name}: ${d.n}`,'Ihr macht das zusammen. Wer zuerst da ist, erledigt es für alle.',5)}
  else if(d.i!=H.d.i)G.ton?.tor();
  H.d=d;H.t=G.t;const j=G.job;if(!j?.hilf)return;const w=d.w&&G.cars.get(d.w);if(w){w.meins=1;j.wg=w}
  // Sterne, Brände und Tiere zeichnet einsatz.js aus G.job.S
  const q={};if(Array.isArray(m.st))q.sterne=m.st.filter(paar).slice(0,16).map(a=>({x:a[0],z:a[1],y:.1}));if(paar(m.f)&&m.f.length==5){q.f=m.f[0];q.p={x:m.f[1],z:m.f[2],h:m.f[3]};q.nass=m.f[4]}if(Array.isArray(m.ti)&&Object.hasOwn(TIERE,m.ti[0])&&paar(m.ti.slice(1))){const a=j.S[0]?.tier;q.tier={k:m.ti[0],x:m.ti[1],z:m.ti[2],h:m.ti[3],y:G.me.y,v:a&&hyp(a.x-m.ti[1],a.z-m.ti[2])>.3?3:0,g:(a?.g||0)+1}}j.S=[q]};
famHaken.jobx=(m,s)=>{if(!H||H.id!==m.id)return;const n=H.d.n;if(m.ok){G.me.stat.jobs=(G.me.stat.jobs||0)+1;G.ton?.jubel();ende(['Zusammen geschafft',`${n}${m.g>0?`: +${eur(m.g)} für die Familienkasse`:''}`,4.5])}else ende([n,`${s.name} hat den Auftrag beendet.`,3])};
function schritt(h,dt){if(G.t-h.t>8||!G.famMit(h.von)){ende(['Auftrag beendet','Die Verbindung ist weg.',2.5]);return}if((h.mT-=dt)<0){h.mT=4;ruf({a:'mit',id:h.id})}const d=h.d,m=G.me;
  if(d.e){if(h.pi!=d.i){h.p={x:d.e[2],z:d.e[3]};h.pi=d.i;h.fest=0}if(!h.fest&&hyp(h.p.x-m.x,h.p.z-m.z)<130){h.fest=1;h.p=platz(h.p.x,h.p.z)}G.ziel={...h.p,r:2}}
  else if(G.job?.S[0]?.sterne?.length){let b=null,bd=1e9;for(const q of G.job.S[0].sterne){const e=hyp(q.x-m.x,q.z-m.z);if(e<bd){bd=e;b=q}}G.ziel={x:b.x,z:b.z,r:3}}
  else G.ziel=d.z?{x:d.z[0],z:d.z[1],r:d.z[2]}:null}
function angebot(h){const m=G.me,d=h.d,t=G.job?.S[0]?.tier;if(m.car)return null;const tat=()=>{ruf({a:'tat',id:h.id,i:d.i});G.ton?.tor()};
  if(d.e&&h.p&&hyp(h.p.x-m.x,h.p.z-m.z)<2.7)return{t:d.e[0],halt:d.e[1],f:tat};if(t&&hyp(t.x-m.x,t.z-m.z)<2.2)return{t:TIERE[t.k].n+' einfangen',halt:.7,kinder:true,f:tat};return null}
MEHR.push(()=>({id:'fam-mit',t:'Aufträge zusammen',s:solo()?'Aus: Du machst deine Aufträge allein.':'An: Startet jemand einen Auftrag, bekommt ihr ihn alle.',k:solo()?'Aus':'An',kinder,f(){const f=G.me.stat.fam;f.solo=f.solo?0:1;if(f.solo&&H)G.jobWeg(true);if(!f.solo)nein=''}}));
