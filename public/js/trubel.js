// Trubel auf der Straße: Leute rempeln, schimpfen, streiten nach Unfällen, rufen die Polizei, joggen, telefonieren. Dazu Zufallsereignisse, in die man eingreifen kann, und ein Ruf in der Stadt
import {G,cl,wd,rnd,hyp,pick,dist} from './state.js';
import {CARS} from './models.js';
import {frei,boden,hoehe} from './world.js';
import {neuerPed,flucht,geheZu,strassenStelle} from './ki.js';
import {neuesAuto,vF,rauch} from './physik.js';
import {LEBEN,ANGEBOTE,IMMER} from './neuleben.js';
import {sagt} from './stadtleben.js';
import {ereignis} from './freizeit.js';
import {welt} from './spieler.js';
const eur=n=>Math.round(n).toLocaleString('de-DE')+' $',sag=(a,b,s=3)=>G.hud.meldung(a,b,s),zu=o=>hyp(o.x-G.me.x,o.z-G.me.z);
// ---------- Ruf: -100 gefürchtet, +100 Held ----------
export const ruf=()=>G.me.stat.ruf||0,RUF=r=>r>60?'Stadtheld':r>25?'Beliebt':r>-15?'Unbekannt':r>-50?'Berüchtigt':'Gefürchtet';
export function rufPlus(n){const s=G.me.stat,a=RUF(ruf());s.ruf=cl(ruf()+n,-100,100);const b=RUF(s.ruf);if(a!=b)G.hud.nachricht(`Dein Ruf: ${b}`)}
{const alt=G.mord;G.mord=q=>{alt(q);if(q.typ!='gang')rufPlus(-4);else rufPlus(.5)}}
const ruhig=p=>p.own&&p.typ=='zivil'&&!p.tot&&!(p.liegt>G.t)&&(p.st=='geh'||p.st=='leben'&&!p.sitzt&&!p.kunde&&!p.spielt)&&!p.trub;
// Kurz stehen bleiben, etwas sagen, weitergehen
const halt=(p,t,s,h,pose)=>{sagt(p,t,s);if(p.st=='geh'||p.st=='leben'&&!p.fest){p.st='leben';p.pose=pose||0;p.weg=[{x:p.x,z:p.z,t:s,h}];p.fertig=p=>{p.pose=0;if(!p.fest){p.st='geh';p.zx=null}}}};
// ---------- Rempler, Beinahe-Unfälle ----------
let rT=0,nT=0;
function rempeln(){const m=G.me,c=m.car;if(m.tot||m.fahrt)return;const v=c?hyp(c.vx,c.vz):m.v||0;for(const p of G.peds.values()){if(!ruhig(p))continue;const dx=p.x-m.x,dz=p.z-m.z,d=hyp(dx,dz),h=Math.atan2(-dx,-dz);
    if(!c&&d<.75&&v>2.5&&G.t>rT){rT=G.t+2.5;p.x+=dx/(d||1)*.35;p.z+=dz/(d||1)*.35;if(v>5.5){p.liegt=G.t+1.1;p.fall=.35;p.kvx=dx*3;p.kvz=dz*3;sagt(p,pick(['Aua! Geht’s noch?','Sind Sie verrückt?','Mein Rücken!']),2.5);rufPlus(-.4)}else halt(p,pick(['Hey, Augen auf!','Entschuldigung gehört?','Pass doch auf!','Unverschämt!']),2,h);if(p.seed%7==0&&!G.kind&&v>5.5)setTimeout(()=>{if(!p.tot){p.st='kampf';sagt(p,'Das reicht!',2)}},1300);return}
    if(c&&v>9&&d<3.6&&d>c.W/2+.4&&G.t>nT){nT=G.t+4;halt(p,pick(['Führerschein gewonnen?!','Hier sind Kinder!','Raser!','Spinnst du?!']),2.4,h,'hand');return}}}
// ---------- Unfall: der andere Fahrer steigt aus ----------
{const alt=G.rempler;let uT=-9;G.rempler=(o,v,mein)=>{alt?.(o,v,mein);const m=G.me,d=o.drv;if(G.t-uT<6||v<4||!d||d.t!='npc'||o.ai?.linie!=null||o.auftrag||o.kind=='bus'||!o.own||o.wreck||!m.car)return;uT=G.t;const art=(d.seed|0)%10;
  if(art>7){if(o.ai)o.ai.panik=G.t+9;return}if(o.ai)o.ai.lass=G.t+14;setTimeout(()=>{if(!G.cars.has(o.id)||o.drv!=d||hyp(o.vx,o.vz)>6)return;const[x,z]=welt(o,o.W/2+.7,.2);const ai=o.ai;o.drv=null;o.ai=null;o.hb=1;o.th=0;o.gesperrt=G.t;o.doorL=1;o.trub=1;const p=neuerPed({x,z,y:o.y,h:o.h+1.57,seed:d.seed,extra:{fest:1,lokal:1,st:'leben',trub:1}});sagt(p,pick(['Mein schönes Auto!','Haben Sie keine Augen?','Das zahlen Sie!','Der war frisch gewaschen!']),3);
    let t0=G.t;p.unfall={o,ai,d,t:t0+16,gez:0};UNF.push(p)},900)}}
const UNF=[];function unfaelle(dt){for(let i=UNF.length;i--;){const p=UNF[i],u=p.unfall,o=u.o,m=G.me,weg=()=>{UNF.splice(i,1);o.gesperrt=0;p.trub=0;G.peds.delete(p.id)};if(!G.peds.has(p.id)||p.tot||!G.cars.has(o.id)){UNF.splice(i,1);o.gesperrt=0;continue}if(p.st=='flucht'||p.liegt>G.t)continue;const D=zu(p);
    if(!u.gez&&D<14&&G.t<u.t){const b=m.car?Math.max(2.2,m.car.W/2+1):1.5;p.st='leben';p.weg=null;if(D>b+.6)geheZu(p,m.x,m.z,2.2,dt);else{p.v=0;p.h+=wd(p.h,Math.atan2(m.x-p.x,m.z-p.z))*Math.min(1,dt*6);p.pose=Math.sin(G.t*3)>.4?'hand':0}if(G.t>(u.r||0)){u.r=G.t+4;sagt(p,pick(['Wer soll das bezahlen?','Die Versicherung wird sich freuen!','Ich rufe die Polizei!','Schauen Sie sich die Tür an!']),3)}continue}
    if(!u.gez&&G.t>=u.t&&!u.p){u.p=1;p.pose='telefon';sagt(p,'Hallo, Polizei? Ein Unfall!',3);u.t2=G.t+3;continue}if(u.t2&&G.t<u.t2)continue;if(u.t2&&!u.gez&&!u.v){u.v=1;if(D<60)G.verbrechen(14,'Unfallflucht',1,{laut:1})}
    p.pose=0;const[x,z]=welt(o,o.W/2+.5,.3);if(hyp(x-p.x,z-p.z)>1&&G.t<(u.ende??=G.t+9))geheZu(p,x,z,2,dt);else{o.drv=u.d;o.ai=u.ai;if(o.ai)o.ai.lass=0;o.hb=0;o.trub=0;weg()}}}
// ---------- Jogger, Telefonierer, Paare ----------
let aT=0;function alltag(){for(const p of G.peds.values()){if(p.all||p.typ!='zivil'||!p.own)continue;p.all=1;if(p.fest)continue;const s=(p.seed|0)%23;if(s==3||s==11){p.sp=rnd(3,3.7);p.jog=1;p.k={...p.k,rumpf:0,oben:pick(['#ff5a3a','#38d0b0','#f0e040','#4a8aff']),unten:'#1c1e24',kurz:1}}else if(s==5||s==17)p.tel=1}
  for(const p of G.peds.values())if(p.tel&&p.st=='geh'){p.pose='telefon';if(Math.random()<.012&&zu(p)<18)sagt(p,pick(['Nein, ich bin noch unterwegs.','Du glaubst nicht, was ich gerade gesehen habe.','Ja, Mama.','Bring bitte Milch mit.','Der hat echt den Wagen geklaut!','Bis gleich!']),3)}else if(p.tel&&p.pose=='telefon'&&p.st!='leben')p.pose=0}
// ---------- Zeugen ----------
let zeuge=null;{const alt=G.verbrechen;G.verbrechen=(q,was,min,o)=>{const v=G.sterne;alt(q,was,min,o);if(G.sterne&&!v&&G.sterne==1&&!zeuge){let b=null,bd=26;for(const p of G.peds.values())if(ruhig(p)&&zu(p)<bd&&zu(p)>3){bd=zu(p);b=p}if(b){zeuge={p:b,t:G.t+24};b.trub=1;halt(b,'Hallo? Polizei? Kommen Sie schnell!',9,Math.atan2(G.me.x-b.x,G.me.z-b.z),'telefon')}}}}
// ---------- Ereignisse ----------
let ev=null,eT=95;const weg=()=>{const e=ev;ev=null;eT=rnd(75,140);if(!e)return;G.hinweis=G.hinweis==e?null:G.hinweis;for(const p of e.P||[])if(G.peds.has(p.id)){p.trub=0;p.fest=0;p.pose=0;p.weg=null;if(p.typ!='zivil')G.peds.delete(p.id);else if(!p.tot){p.liegt=0;p.st='geh';p.zx=null}}for(const c of e.C||[]){c.auftrag=0;c.gesperrt=0;if(c.ai){c.ai.panik=0;c.ai.v=11}c.siren=0}};
const geschafft=(t,g,r)=>{G.me.stat.hilfe=(G.me.stat.hilfe||0)+1;G.geld(g);rufPlus(r);G.ton?.jubel();sag(t,`${eur(g)} und ein besserer Ruf.`,3.6);weg()};
const mach=(o,x,z,h)=>neuerPed({x,z,h,...o,extra:{fest:1,lokal:1,st:'leben',trub:1,blick:h,...o.extra}});
const ART={
  streit:{n:'Streit',t:'Zwei Leute geraten sich in die Haare. Geh dazwischen!',f(e){const h=rnd(6);e.P=[1,-1].map((s,i)=>mach({seed:i*3+(G.t|0)%900},e.x+Math.sin(h)*.6*s,e.z+Math.cos(h)*.6*s,h+(s>0?Math.PI:0)))},
    s(e){e.P.forEach((p,i)=>{if(p.st!='leben')return;p.pose=G.kind?(Math.sin(G.t*2+i*2)>0?'hand':0):'kampf';p.sl=((G.t*1.7+i*.6)%1.6);p.links=(G.t*.6+i|0)&1});if(G.t>(e.r||0)){e.r=G.t+3.5;e.q=!e.q;sagt(e.P[+e.q],pick(['Du hast angefangen!','Gib das zurück!','Das war mein Parkplatz!','Sag das nochmal!']),2.6)}},
    a:e=>zu(e)<2.6&&{t:'Schlichten',halt:1.6,f(){sagt(e.P[0],pick(['Na gut. Entschuldigung.','Hast ja recht …']),3);geschafft('Streit geschlichtet',80,6)}}},
  hilfe:{n:'Notfall',t:'Jemand ist zusammengebrochen. Leiste Erste Hilfe!',f(e){const p=mach({},e.x,e.z,rnd(6)),q=mach({},e.x+1.1,e.z+.4,-1.6);p.liegt=1e9;p.fall=1;q.pose='hand';e.P=[p,q];e.bis=G.t+70},s(e){if(G.t>(e.r||0)){e.r=G.t+5;sagt(e.P[1],pick(['Hilfe! Ist hier ein Arzt?','Bitte helfen Sie!','Er atmet noch!']),3)}},
    a:e=>zu(e)<2.2&&{t:'Erste Hilfe leisten',halt:3.2,f(){e.P[0].liegt=0;sagt(e.P[0],'Danke. Mir geht es besser.',3);geschafft('Leben gerettet',160,10)}}},
  jagd:{n:'Verfolgungsjagd',auto:1,t:'Die Polizei jagt einen Raser. Ramm ihn von der Straße!',f(e){const m=G.me,s=strassenStelle(m.x,m.z,60,150,q=>{for(const c of G.cars.values())if(hyp(c.x-q.x,c.z-q.z)<16)return false;return true},1);if(!s)return false;const S=Math.sin(s.h),K=Math.cos(s.h),mk=(k,ab,o)=>{const c=neuesAuto({kind:k,x:s.x-S*ab,z:s.z-K*ab,y:s.y,h:s.h,drv:{t:o?'cop':'npc',seed:77},ai:{...s.ai,pfad:s.ai.pfad.map(p=>({...p})),v:o?15:17},extra:{auftrag:1}});c.vx=S*12;c.vz=K*12;return c};const a=mk(pick(['muscle','coupe','sport']),0),b=mk('polizei',13,1);b.siren=1;b.ai.streife=0;e.C=[a,b];e.bis=G.t+110;return true},
    s(e,dt){const[a,b]=e.C;if(!G.cars.has(a.id))return weg();e.x=a.x;e.z=a.z;if(a.ai)a.ai.panik=G.t+3;if(b.ai&&G.cars.has(b.id)){b.ai.panik=G.t+3}const v=hyp(a.vx,a.vz);e.st=v<2&&zu(a)<35?(e.st||0)+dt:0;if(a.hp<a.max*.55||e.st>2.5||a.hp<=0){a.ai=null;a.th=0;a.hb=1;for(let i=0;i<6;i++)rauch(a.x,a.y+1,a.z,.7,.5,1.4,.4);geschafft('Raser gestoppt',450,9);if(b){b.siren=0}}}},
  ueberfall:{n:'Überfall',boes:1,t:'Zwei Räuber bedrohen einen Passanten. Misch dich ein!',f(e){const o=mach({},e.x,e.z,0);o.pose='hand';e.P=[o];for(const s of[1,-1]){const p=neuerPed({typ:'gang',seed:40+s,x:e.x+s*1.3,z:e.z+1.8,h:Math.PI,hp:70,waffe:s>0?'pistole':null,extra:{fest:1,lokal:1,st:'wache',wer:'Räuber',px:e.x+s*1.3,pz:e.z+1.8,ph:Math.atan2(-s*1.3,-1.8)}});e.P.push(p)}},
    s(e){if(G.t>(e.r||0)){e.r=G.t+4;sagt(e.P[0],pick(['Bitte, nehmen Sie alles!','Hilfe!','Ich habe doch nichts!']),3)}if(e.P.slice(1).every(p=>p.tot||p.liegt>G.t+5)){sagt(e.P[0],'Du hast mir das Leben gerettet!',3);geschafft('Überfall verhindert',380,12)}}},
  promi:{n:'Promi in der Stadt',t:'Eine Menschentraube, Blitzlichter: Da ist jemand Berühmtes!',f(e){const st=mach({seed:9},e.x,e.z,0);st.k={...st.k,oben:'#ffd24a',unten:'#15151a',rumpf:2};e.P=[st];for(let i=0;i<7;i++){const a=i*.8-2.4;const p=mach({},e.x+Math.sin(a)*2.4,e.z+Math.cos(a)*2.4,a+Math.PI);p.pose=i%3?'hand':0;e.P.push(p)}},
    s(e,dt){if(Math.random()<dt*3){const p=pick(e.P);G.fx.push({x:p.x,y:p.y+1.7,z:p.z,vx:0,vy:0,vz:0,g:0,l:.07,s:.32,c:[2.4,2.4,2.8],a:1,k:1})}if(G.t>(e.r||0)){e.r=G.t+3;sagt(pick(e.P.slice(1)),pick(['Ein Autogramm, bitte!','Ich liebe deine Lieder!','Hierher schauen!','Das glaubt mir keiner!']),2.6)}},
    a:e=>zu(e)<3.4&&{t:'Selfie machen',halt:1,f(){G.blitz={x:e.x,y:e.y+2,z:e.z,t:G.t};G.me.stat.selfies=(G.me.stat.selfies||0)+1;sagt(e.P[0],pick(['Schön, dich zu treffen!','Bitte lächeln!']),3);geschafft('Was für ein Foto!',60,4)}}}};
export function ereignisStart(k){const m=G.me;if(ev)weg();const A=k?[k]:Object.keys(ART).filter(k=>!(ART[k].boes&&G.kind)&&(ART[k].auto?!!m.car:!m.car||Math.random()<.4));const art=pick(A),d=ART[art],e={art,d,n:d.n,bis:G.t+80};if(!d.auto){const L=[...G.peds.values()].filter(p=>ruhig(p)&&!p.fest&&zu(p)>18&&zu(p)<70);const p=pick(L);if(!p)return null;Object.assign(e,{x:p.x,z:p.z,y:p.y});G.peds.delete(p.id)}if(d.f(e)===false)return null;ev=e;sag(d.n,d.t,3.6);return e}
function ereignisse(dt){const m=G.me;if(!ev){if(G.job||G.sterne||m.tot||m.fahrt||m.steigt||G.menu||m.y>25||G.haft||G.freizeitAus||ereignis())return;if((eT-=dt)<0){eT=12;ereignisStart()}return}const e=ev;if(G.job||m.tot||G.t>e.bis||zu(e)>230||G.sterne>1&&e.art!='ueberfall'||(e.P||[]).some(p=>!G.peds.has(p.id)||p.tot&&p.typ=='zivil')){weg();return}G.hinweis=e;e.d.s(e,dt)}
ANGEBOTE.push(()=>{const m=G.me;if(m.car||m.tot)return null;const a=ev?.d.a?.(ev);if(a)return{kinder:true,...a};
  for(const p of UNF)if(zu(p)<2.6&&!p.unfall.gez)return{t:'Schaden bezahlen (60 $)',kinder:true,f(){if(m.geld<60)return sag('Zu wenig Geld','',1.5);G.geld(-60);p.unfall.gez=1;p.unfall.t=0;sagt(p,'In Ordnung. Fahren Sie vorsichtig.',3);rufPlus(1)}};
  if(zeuge&&zu(zeuge.p)<2.2&&G.sterne==1&&!G.gesehen)return{t:'Zeugen beruhigen (40 $)',kinder:true,halt:1,f(){if(m.geld<40)return sag('Zu wenig Geld','',1.5);G.geld(-40);sagt(zeuge.p,'Äh, falscher Alarm!',3);zeuge.p.pose=0;zeuge=null;G.abT=1e3}};return null});
// ---------- Ruf wirkt auf Passanten ----------
let gT=6;function gruss(){const r=ruf(),m=G.me;if(m.car||G.sterne||Math.abs(r)<26)return;const L=[...G.peds.values()].filter(p=>ruhig(p)&&zu(p)<7&&frei(p.x,p.y+1.6,p.z,m.x,m.y+1.5,m.z));if(!L.length)return;const p=pick(L),h=Math.atan2(m.x-p.x,m.z-p.z);if(r>25)halt(p,pick(['Du bist doch der aus der Zeitung!','Danke für alles!','Weiter so!','Darf ich dir die Hand geben?']),2.6,h,Math.random()<.5?'hand':0);else if(r<-50){sagt(p,'Oh nein, der schon wieder!',2);flucht(p,m,5)}else halt(p,pick(['Mit dir will ich nichts zu tun haben.','Schau bloß weg …']),2,h)}
IMMER.push(dt=>{if(!G.me)return;rempeln();unfaelle(dt);ereignisse(dt);if((aT-=dt)<0){aT=.6;alltag()}if((gT-=dt)<0){gT=rnd(9,16);gruss()}if(zeuge&&(G.t>zeuge.t||!G.sterne||zeuge.p.tot)){zeuge.p.trub=0;zeuge=null}});
// ---------- Zeichnen: Lichtsäule über dem Ereignis ----------
LEBEN.push({x:0,z:0,r:1e9,zeichne(E){if(!ev)return;const c=G.cam,d=hyp(ev.x-c.x,ev.z-c.z);if(d>260)return;const y=boden(ev.x,ev.z)+2.6;if(d>9)for(let i=0;i<10;i++)E.part(ev.x,y+i*1.3,ev.z,1.1,.35,.8,1,.10*(1-i/10),1);E.part(ev.x,y+Math.sin(G.t*3)*.15,ev.z,.6,.4,.85,1,.9,2)}});
G.trubel={start:ereignisStart,stand:()=>ev,weg};
