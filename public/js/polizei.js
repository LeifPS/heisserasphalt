// Fahndung mit fünf Sternen: Streife, Verstärkung, Helikopter, SWAT, Panzer
import {G,cl,lerp,wd,rnd,hyp,pick,dist} from './state.js';
import {CARS,WAFFEN} from './models.js';
import {W,N,P,RAND,knoten,frei,boden,strahl,hoehe} from './world.js';
import {neuesAuto,vF,schaden,rauch} from './physik.js';
import {strassenStelle,einfaedeln,neuerPed,neueKi,drin,spurPkt,kiFahrer} from './ki.js';
import {verfolge,laufe,ichLage} from './verfolger.js';
import {draussen} from './land.js';
import {bekannt,gesichtet,steckWeg,erkennbar,fahndungSchritt} from './fahndung.js';
import {taktik,LAGE,SPERREN,vorbei,funk} from './taktik.js';
const STUFE=[0,10,45,115,220,360],R=[[0,1],[1,0],[0,-1],[-1,0]];
G.sterne=0;G.hitze=0;G.unge=0;
// Sieht oder hört es jemand? Schüsse sind weiter zu hören als ein aufgebrochenes Auto zu sehen
function zeuge(){const m=G.me,r=G.t-(G.schussT??-99)<2?75:G.wutR?14:32;if(G.sterne&&G.gesehen)return true;
  for(const q of G.peds.values())if(!q.tot&&!(G.wutR&&q.liegt>G.t)&&dist(q,m)<r&&(r>32||dist(q,m)<9||frei(q.x,q.y+1.6,q.z,m.x,m.y+1.4,m.z)))return true;
  for(const c of G.cars.values())if(c.drv&&c.drv.t!='me'&&c!=m.car&&dist(c,m)<(G.wutR?14:Math.max(38,r)))return true;return false}
// p = Schwere, was = Text, min = so viele Sterne gibt es mindestens, o.laut = fällt auch ohne Zeugen auf,
// o.funk = ohne Zeugen erst nach so vielen Sekunden, o.leiche = kann später entdeckt werden
const spaeter=[],leichen=[];let lT=0;
G.verbrechen=(p,was,min=0,o={})=>{const m=G.me;if(m.tot||G.sport||G.imKnast?.(was)||G.imDienst?.(p,was))return;if(!o.laut&&!zeuge()){if(o.funk)spaeter.push({t:G.t+o.funk,p,was,min});else if(o.leiche)leichen.push({q:o.leiche,t:G.t,was,min});return}
  G.hitze=Math.min(G.kind?219:480,Math.max(G.hitze+p,STUFE[G.kind?Math.min(min,3):min]));let s=0;while(s<5&&G.hitze>=STUFE[s+1])s++;if(!o.still)gesichtet();if(s>G.sterne){for(const c of G.cars.values())if(c.own&&c.ai?.streife&&c.drv&&dist(c,m)<150){Object.assign(c.ai,{streife:0,pol:1,crew:2,st:0});c.siren=1}G.sterne=s;G.hud?.stern(s,was);G.ton?.stern()}G.unge=0;G.abT=0;G.letzte={x:m.x,z:m.z}};
G.mord=q=>{const pol=q.typ=='cop'||q.typ=='swat';if(pol)G.verbrechen(60,'Polizist getötet',3,{funk:9});else if(q.typ=='gang')G.verbrechen(9,'Schießerei');else G.verbrechen(40,q.typ=='verk'?'Verkäufer getötet':'Mord',2,{leiche:q})};
G.diebstahl=k=>{if(k=='panzer')G.verbrechen(60,'Panzer gestohlen',5,{laut:1});else if(k=='heli')G.verbrechen(60,'Polizeihubschrauber gestohlen',4,{laut:1});else if(CARS[k].flug)G.verbrechen(50,'Hubschrauber gestohlen',3,{funk:25});else G.verbrechen(45,'Polizeifahrzeug gestohlen',3,{funk:12})};
// Eine Schusswaffe offen zu tragen ist verboten, fällt aber nur auf, wenn sie jemand sieht. Polizisten reagieren sofort,
// Passanten rufen erst an. Im Auto, weggesteckt, im Waffenladen und am Schießstand ist alles in Ordnung.
let wSeh=0,wRuf=null,wRuhe=0;
function waffeSichtbar(m){if(G.haft||G.schicht?.art=='polizei')return;if(wRuf){const p=wRuf.p;if(p.tot||!G.peds.has(p.id)){wRuf=null;wRuhe=G.t+4}else if(G.t>wRuf.t){const o=wRuf;wRuf=null;wRuhe=G.t+30;if(!m.tot&&!G.sterne&&dist(m,o)<120){G.verbrechen(10,'Waffe gemeldet',1,{laut:1,still:1});if(!G.gesehen)G.letzte={x:o.x,z:o.z}}}}
  if(m.tot||m.car||m.fahrt||m.steigt||G.sterne||WAFFEN[m.waffe].nah||[['laden',16],['schiess',45]].some(([n,r])=>W.orte[n]&&dist(W.orte[n],m)<r)){wSeh=0;return}
  const sieht=(q,r)=>{const d=dist(q,m);return d<r&&Math.abs((q.y||0)-m.y)<6&&(d<5||Math.sin(q.h)*(m.x-q.x)+Math.cos(q.h)*(m.z-q.z)>d*.2)&&frei(q.x,(q.y||0)+1.6,q.z,m.x,m.y+1.2,m.z)};
  let pol=0;for(const c of G.cars.values())if(c.drv?.t=='cop'&&!c.wreck&&sieht(c,38))pol=1;if(!pol)for(const p of G.peds.values())if((p.typ=='cop'||p.typ=='swat')&&!p.tot&&sieht(p,34))pol=1;
  wSeh=pol?wSeh+.4:0;if(wSeh>1){wSeh=0;wRuf=null;G.verbrechen(12,'Offen getragene Waffe',1,{laut:1});return}
  if(wRuf||G.t<wRuhe)return;for(const p of G.peds.values())if(!p.tot&&p.typ=='zivil'&&p.st!='flucht'&&!(p.liegt>G.t)&&sieht(p,15)){wRuf={p,t:G.t+7,x:m.x,z:m.z};p.st='flucht';p.vor={x:m.x,z:m.z};p.bis=G.t+9;G.hud?.meldung('Waffe gesehen','Jemand ruft die Polizei. Steck sie weg und verschwinde.',3.2);return}}
function entdecken(){for(let i=spaeter.length;i--;)if(G.t>spaeter[i].t){const e=spaeter.splice(i,1)[0];G.verbrechen(e.p,e.was,e.min,{laut:1,still:1})}
  if(G.t<lT)return;lT=G.t+.4;const m=G.me;waffeSichtbar(m);
  for(let i=leichen.length;i--;){const l=leichen[i],q=l.q;if(G.t-l.t>60||!G.peds.has(q.id)){leichen.splice(i,1);continue}
    if(l.finder){if(l.finder.tot||!G.peds.has(l.finder.id)){l.finder=null;continue}if(G.t<l.ruf)continue;leichen.splice(i,1);if(dist(m,q)<120&&!m.tot){G.verbrechen(40,'Leiche gemeldet',l.min,{laut:1,still:1});if(!G.gesehen){G.letzte={x:q.x,z:q.z};G.unge=3.1}}continue}
    if(G.t-l.t>2)for(const p of G.peds.values())if(!p.tot&&p.typ=='zivil'&&dist(p,q)<16&&frei(p.x,p.y+1.6,p.z,q.x,q.y+.6,q.z)){l.finder=p;l.ruf=G.t+5;p.st='flucht';p.vor={x:q.x,z:q.z};p.bis=G.t+9;if(dist(m,q)<120)G.hud?.meldung('Leiche entdeckt','Jemand ruft gerade die Polizei.',3);break}}}
export function fahndungWeg(){steckWeg();spaeter.length=0;G.sterne=0;G.hitze=0;G.unge=0;G.abT=0;suche=null;G.letzte=null;for(const c of G.cars.values())if(c.own&&c.ai?.pol)c.ai.pol=2;for(const p of[...G.peds.values()])if(p.own&&(p.typ=='cop'||p.typ=='swat')&&!p.tot)p.ab=G.t+4}
// Abhängen: So lange (Sekunden) darf dich je Stern niemand sehen. Im Suchgebiet um den letzten bekannten Ort läuft die Uhr nur mit einem Drittel.
export const SUCHZEIT=[0,20,35,55,70,90],SUCHKREIS=[0,60,90,130,170,210];G.abT=0;let suche=null,sucheT=0,tippT=0;
const SOLL=[[0,0,0,0,0],[1,0,0,0,0],[2,0,0,0,0],[3,1,0,1,0],[3,2,1,1,0],[2,2,2,2,1]]; // Streife, Polizei-SUV, SWAT, Heli, Panzer
const ART=['polizei','polizeisuv','swat','heli','panzer'];let sT=0;
// Flugabwehr: Wer länger in der Luft ist, bekommt es mit Maschinengewehren und ab 4 Sternen mit Raketen zu tun
const SOLL_K=[[0,0,0,0,0],[1,0,0,0,0],[2,1,0,0,0],[3,2,0,1,0]];                       // Kindermodus: höchstens 3 Sterne, niemand schießt
let luft=false,luftT=0,rakT=0;const obenM=()=>{const m=G.me;return!!m.car&&!!CARS[m.car.kind].flug&&!m.tot&&m.y>hoehe(m.x,m.z,m.y+.4)+6};
function rakete(p){const m=G.me,x=p.x,y=p.y+1.7,z=p.z,D=d3(p,m)||1,dx=(m.x-x)/D,dy=(m.y+1-y)/D,dz=(m.z-z)/D;G.proj.push({x:x+dx*1.4,y:y+dy*1.4,z:z+dz*1.4,dx,dy,dz,v:46,von:'pol',r:7,d:95,l:6,rak:1,such:1});for(let i=0;i<8;i++)rauch(x-dx*i*.2,y,z-dz*i*.2,.5,.6,1.2,.4);G.ton?.schuss('werfer',x,z);G.netz?.ev({k:'schuss',a:[x,y,z,x+dx*4,y+dy*4,z+dz*4].map(v=>+v.toFixed(1)),w:'werfer'});G.hud?.meldung('Rakete im Anflug!','Dreh scharf ab oder flieg hinter ein Haus.',2.2)}
export function polizeiSchritt(dt){entdecken();fahndungSchritt(dt);const m=G.me,s=G.sterne;luft=!G.kind&&obenM();const vor=luftT;luftT=s>=3&&luft?luftT+dt:Math.max(0,luftT-dt*.5);if(vor<5&&luftT>=5)G.hud?.meldung('Flugabwehr','Die Polizei holt Maschinengewehre aus den Wagen.',3);
  // gesehen?
  // Wer schon untergetaucht ist, fällt weniger auf: still stehen hilft am meisten
  // und ohne passende Merkmale (Kleidung, Auto, Waffe) gehen sie fast an dir vorbei
  const erk=G.erkannt=s?erkennbar():0;const auf=G.unge>3&&s?(.2+.8*erk)*(m.car?hyp(m.car.vx,m.car.vz)<2?.55:.85:m.v<.5?.4:m.v>4.5?.85:.65):1;
  let ges=false;if(s&&!m.tot){for(const p of G.peds.values())if(p.own&&!p.tot&&(p.typ=='cop'||p.typ=='swat')&&d3(p,m)<(p.mg?130:62)*auf&&frei(p.x,p.y+1.6,p.z,m.x,m.y+1.3,m.z)){ges=true;break}if(!ges)for(const c of G.cars.values())if(c.own&&c.ai?.pol==1&&c.drv&&d3(c,m)<(c.kind=='heli'?90:70)*auf&&frei(c.x,c.y+(c.kind=='heli'?0:1.4),c.z,m.x,m.y+1.3,m.z)){ges=true;break}
    if(ges){gesichtet();G.unge=0;G.abT=0;suche=null;G.letzte={x:m.x,z:m.z}}else{G.unge+=dt;G.letzte=G.letzte||{x:m.x,z:m.z};const raus=hyp(m.x-G.letzte.x,m.z-G.letzte.z)>SUCHKREIS[s];// Bis 2 Sterne hilft Warten, ab 3 Sternen geben sie erst auf, wenn kein Merkmal mehr passt
      if(s<=2||erk==0||!bekannt())G.abT+=dt*(raus?1:.35)*(erk==0?1.8:erk<.5?1.2:1);
      // Streifen fahren wechselnde Punkte im Suchgebiet ab, manchmal bekommen sie einen Hinweis auf die richtige Gegend
      if(G.unge>3&&(!suche||G.t>sucheT)){sucheT=G.t+rnd(9,14);const tipp=Math.random()<.05+s*.03,o=tipp?m:G.letzte,w=rnd(6.28),r=tipp?rnd(20,55):Math.sqrt(Math.random())*Math.min(SUCHKREIS[s],25+G.unge*4);suche={x:Math.min(o.x+Math.sin(w)*r,RAND),z:o.x>-RAND?cl(o.z+Math.cos(w)*r,-RAND,RAND):o.z+Math.cos(w)*r}}
      // Ab 3 Sternen kennt dich die ganze Stadt: Passanten melden dich
      if(s>=3&&erk>0&&G.unge>8&&G.t>tippT){tippT=G.t+1;for(const p of G.peds.values())if(p.typ=='zivil'&&!p.tot&&d3(p,m)<13&&Math.random()<(m.car?.05:.12)&&frei(p.x,p.y+1.6,p.z,m.x,m.y+1.4,m.z)){G.letzte={x:m.x,z:m.z};G.abT=Math.max(0,G.abT-20);G.unge=3.1;suche=null;tippT=G.t+12;G.hud?.meldung('Erkannt','Ein Passant hat dich der Polizei gemeldet.',2.4);break}}
      if(G.abT>SUCHZEIT[s]){G.abT=0;G.sterne--;G.hitze=STUFE[G.sterne]+.1;if(!G.sterne){fahndungWeg();G.hud?.meldung('Abgehängt!','Die Polizei hat dich verloren.')}}}}G.gesehen=ges;const Z=!ges&&G.unge>3?suche||G.letzte||m:m;
  taktik(dt,s,ges,luft);
  // Nachschub
  sT-=dt;if(s&&sT<0&&!m.tot){sT=1.4;const O=ges||G.unge<3||!G.letzte?m:G.letzte;const zahl=[0,0,0,0,0];for(const c of G.cars.values())if(c.own&&c.ai?.pol==1&&!c.wreck&&c.hp>0){if(dist(c,m)>(draussen(m.x,m.z)?300:m.car?165:230)&&(ges||hyp(c.x-O.x,c.z-O.z)>200)&&c.kind!='heli'&&!c.ai.halt||c.ai.n>3&&!c.ai.halt&&dist(c,m)>45&&!G.E.vis(c.x,1,c.z,4)){G.cars.delete(c.id);continue}if(c.ai.sperre)continue;zahl[c.kind=='polizeimotorrad'?0:c.kind=='polizeibus'||c.kind=='militaerjeep'?1:ART.indexOf(c.kind)]++}
    for(let a=4;a>=0;a--)if(zahl[a]<(G.kind?SOLL_K:SOLL)[s][a]+(a==0&&LAGE.druck>0||a==1&&LAGE.druck>1||a==(s>=4?2:0)&&LAGE.druck>2?1:0)){if(a==3){if(G.t-(G.heliT||-99)<14)continue;const w=rnd(6.28);neuesAuto({kind:'heli',x:O.x+Math.sin(w)*150,z:O.z+Math.cos(w)*150,y:46,h:w+Math.PI,drv:{t:'cop',seed:7},ai:{pol:1,w}}).siren=1;G.heliT=G.t;break}
      if(O.x<-190&&(O.x<-430||Math.random()<.5)){const A=m.car&&hyp(m.car.vx,m.car.vz)>8?ichLage():null;// am liebsten auf seiner Fahrbahn und hinter ihm
        const s0=strassenStelle(O.x,O.z,85,260,q=>{if(A&&Math.random()<.85){const w=(q.x-m.x)*A.dx+(q.z-m.z)*A.dz;if(q.dx*A.dx+q.dz*A.dz<.2&&w<60||Math.random()<.4&&w>0)return false}const em=hyp(q.x-m.x,q.z-m.z);if(em<80||em<170&&G.E.vis(q.x,1,q.z,4))return false;for(const c of G.cars.values())if(hyp(c.x-q.x,c.z-q.z)<12)return false;return true});if(s0)streife(a,s,s0.x,s0.z,s0.h,s0.ai,s0.v);break}
      for(let v=0;v<34;v++){const i=Math.random()*(N+1)|0,j=Math.random()*(N+1)|0,d=pick(R);if(!drin(i+d[0],j+d[1]))continue;const q=spurPkt(i,j,d,rnd(14,50)),e=hyp(q.x-O.x,q.z-O.z),em=hyp(q.x-m.x,q.z-m.z);if(em<62||e>150||em<120&&G.E.vis(q.x,1,q.z,4))continue;if(m.car&&v<10&&hyp(m.car.vx,m.car.vz)>8&&(q.x-m.x)*m.car.vx+(q.z-m.z)*m.car.vz<0)continue;let ok=true;for(const c of G.cars.values())if(hyp(c.x-q.x,c.z-q.z)<10){ok=false;break}if(!ok)continue;streife(a,s,q.x,q.z,Math.atan2(d[0],d[1]),neueKi(i+d[0],j+d[1],d));break}break}}
  for(const c of G.cars.values()){if(!c.own||!c.ai?.pol||c.wreck)continue;if(c.kind=='heli'){heli(c,dt,Z,s,ges);continue}if(c.hp<=0||!c.drv){c.th=0;continue}
    if(c.ai.pol==2||!s){c.siren=0;c.ai.sperre=null;if(!c.ai.pfad)Object.assign(c.ai,neueKi(3,3,[0,1]));c.ai.pol=2;if(!c.ai.ok){c.ai.ok=1;Object.assign(c.ai,naechster(c),{fest:0,neu:1})}kiFahrer(c,dt);if(s){c.ai.pol=1;c.ai.ok=0;c.siren=c.kind=='panzer'?0:1}continue}
    // Beim Suchen bekommt jeder Wagen seinen eigenen Sektor
    let Q=Z;if(!ges&&G.unge>3&&G.letzte&&c.ai.sektor!=null&&!c.ai.sperre){if(G.t>(c.ai.suT||0)||c.ai.suO!=G.letzte){c.ai.suT=G.t+rnd(11,17);c.ai.suO=G.letzte;const r=rnd(.25,.95)*Math.min(SUCHKREIS[s],30+G.unge*4),w=c.ai.sektor+rnd(-.5,.5);c.ai.su=c.ai.rolle=='dran'?null:{x:Math.min(RAND,G.letzte.x+Math.sin(w)*r),z:G.letzte.z+Math.cos(w)*r}}Q=c.ai.su||Z}
    jagd(c,dt,Q,s,ges)}
  for(const p of G.peds.values())if(p.own&&(p.typ=='cop'||p.typ=='swat')&&!p.tot&&!p.liegt)cop(p,dt,s,ges,Z);
}
function streife(a,s,x,z,h,ai,v=0){const k=a==0&&CARS.polizeimotorrad&&Math.random()<.22?'polizeimotorrad':a==1&&s>=4&&CARS.polizeibus&&Math.random()<.5?'polizeibus':a==1&&s==5&&CARS.militaerjeep?'militaerjeep':ART[a];const c=neuesAuto({kind:k,x,z,h,drv:{t:'cop',seed:Math.random()*99|0},ai:{...ai,pol:1,crew:k=='swat'?4:k=='polizeimotorrad'?1:k=='polizeibus'?4:k=='panzer'?0:2,st:0}});c.siren=CARS[k].si?1:0;c.lights=1;c.vx=Math.sin(h)*v*.7;c.vz=Math.cos(h)*v*.7;return c}
function naechster(c){if(draussen(c.x,c.z))return einfaedeln(c);const i=cl(Math.round((c.x+RAND)/P),0,N),j=cl(Math.round((c.z+RAND)/P),0,N);const f=[Math.sin(c.h),Math.cos(c.h)],d=R.filter(q=>drin(i+q[0],j+q[1])).reduce((a,q)=>q[0]*f[0]+q[1]*f[1]>a[0]?[q[0]*f[0]+q[1]*f[1],q]:a,[-9,[0,1]])[1];return{g:null,i:i+d[0],j:j+d[1],d,pfad:[spurPkt(i,j,d,12)]}}
function jagd(c,dt,Z,s,ges){const m=G.me,ai=c.ai,d=hyp(Z.x-c.x,Z.z-c.z),f=vF(c),pz=c.kind=='panzer',mv=m.car?hyp(m.car.vx,m.car.vz):0;
  if(pz){const a=Math.atan2(m.x-c.x,m.z-c.z);c.aim+=cl(wd(c.aim,a),-dt*1.1,dt*1.1);ai.lad=(ai.lad??3)-dt;if(ges&&ai.lad<0&&d<95&&d>9&&m.y-c.y<d*.3&&Math.abs(wd(c.aim,a))<.06&&frei(c.x,2.2,c.z,m.x,m.y+1,m.z)){ai.lad=4.6;panzerSchuss(c,'pol')}}
  if(ai.halt){ // Besatzung ist draußen
    c.th=0;c.hb=1;if(ai.sperre){if(!vorbei(ai.sperre))return;ai.sperre=null;ai.halt=G.t-9;for(const p of G.peds.values())if(p.auto==c.id)p.halte=null}let da=0,dr=0;for(const p of G.peds.values())if(p.auto==c.id&&!p.tot){da++;if(dist(p,c)<3.4)dr++}if((luft&&s>=3?d>85:d>48||mv>9&&d>24)&&G.t>ai.halt+4){ai.rein=ai.rein||G.t;if(dr==da||G.t-ai.rein>7){let n=0;for(const p of[...G.peds.values()])if(p.auto==c.id&&!p.tot&&dist(p,c)<5){G.peds.delete(p.id);n++}if(n||da==0){ai.crew=Math.max(1,n);ai.halt=0;ai.rein=0;Object.assign(ai,naechster(c),{fest:0,neu:1,kess:undefined})}if(!n&&!da)c.drv=null}}else ai.rein=0;return}
  if(luft&&s>=3&&ai.crew&&!pz&&d<45&&frei(c.x,c.y+1.3,c.z,Z.x,(Z==m?m.y:c.y)+1.3,Z.z)){if(Math.abs(f)>2.5){c.th=f>0?-1:1;c.st=0;return}aussteigen(c);return}
  if(verfolge(c,dt,Z,s,ges,luft,ai.rolle=='vorn'&&LAGE.vorn&&m.car&&mv>9&&d>26?LAGE.vorn:null)=='halt')aussteigen(c)}
// Besatzung steigt aus
G.polRaus=c=>aussteigen(c);
function aussteigen(c){const ai=c.ai;ai.halt=G.t;ai.kT=ai.naheT=ai.n=0;c.doorLT=c.doorRT=0;c.doorL=c.doorR=1.1;const S=Math.sin(c.h),K=Math.cos(c.h),sw=c.kind=='swat';for(let i=0;i<ai.crew;i++){const q=i&1?-1:1,b=sw?-c.L/2-1+(i>>1)*-.8:.3,l=sw?q*.7:q*(c.W/2+.7);neuerPed({y:c.y,typ:sw?'swat':'cop',x:c.x+S*b+K*l,z:c.z+K*b-S*l,h:c.h,hp:sw?130:75,waffe:sw?'gewehr':'pistole',extra:{auto:c.id,st:'cop',sT:rnd(.4,1.2)}})}}
export function panzerSchuss(c,von){if(G.kind)return;const S=Math.sin(c.aim),K=Math.cos(c.aim),x=c.x+S*5.6,z=c.z+K*5.6,y=c.y+1.8;let dy=0;if(von=='pol'){const m=G.me,d=hyp(m.x-x,m.z-z);dy=(m.y+.7-y)/d}else dy=cl(c.nick||0,-.2,.35);G.proj.push({x,y,z,dx:S,dy,dz:K,v:85,von,r:7,d:von=='pol'?70:230,l:3,ohne:c});for(let i=0;i<9;i++)rauch(x+S*i*.2,y,z+K*i*.2,.6,.5,1,.4);G.ton?.boom(x,z,.6);G.blitz={x,y,z,t:G.t};c.vx-=S*1.2;c.vz-=K*1.2}
function heli(c,dt,Z,s,ges){if(c.emp>G.t&&c.hp>0)return G.lahmFlug(c,dt);c.spin+=dt*28;const ai=c.ai,m=G.me;if(c.hp<=0){c.y-=dt*(6+(G.t-(ai.ab||(ai.ab=G.t)))*7);c.h+=dt*5;c.x+=c.vx*dt;c.z+=c.vz*dt;rauch(c.x,c.y+1,c.z,1,.06,1.6);c.boomT=0;if(c.y<=hoehe(c.x,c.z,c.y)+.6){c.boomT=.01}return}
  if(!s||ai.pol==2){c.y+=dt*6;c.x+=Math.sin(c.h)*20*dt;c.z+=Math.cos(c.h)*20*dt;if(c.y>90)G.cars.delete(c.id);return}
  // Nach gut 80 Sekunden muss er tanken, der nächste kommt erst später
  ai.tank=(ai.tank??rnd(75,95))-dt;if(ai.tank<0&&!luft){ai.pol=2;G.heliT=G.t+rnd(28,40);G.hud?.meldung('Der Helikopter dreht ab','Er muss tanken. Das ist deine Chance.',2.6);return}
  ai.w+=dt*.24;let zx=Z.x+Math.sin(ai.w)*20,zz=Z.z+Math.cos(ai.w)*20;const dx=zx-c.x,dz=zz-c.z,d=hyp(dx,dz)||1,v=Math.min(38,d*.9);c.vx=lerp(c.vx,dx/d*v,dt*1.6);c.vz=lerp(c.vz,dz/d*v,dt*1.6);c.x+=c.vx*dt;c.z+=c.vz*dt;let zy=22;for(const q of[0,8,16]){const X=c.x+c.vx*q*.12,Q=c.z+c.vz*q*.12;zy=Math.max(zy,hoehe(X,Q,200)+9)}if(m.car&&CARS[m.car.kind].flug&&(ges||G.unge<4))zy=Math.max(zy,Math.min(120,m.y+3));c.y+=cl((zy-c.y)*1.1,-9,9)*dt;c.h+=wd(c.h,Math.atan2(m.x-c.x,m.z-c.z))*dt*2;const l=c.vx*Math.cos(c.h)-c.vz*Math.sin(c.h),f=vF(c);c.pitch=lerp(c.pitch,f*.012,dt*3);c.roll=lerp(c.roll,-l*.014,dt*3);
  if((s>=4||s==3&&luft)&&ges&&d3(c,m)<90){ai.sch=(ai.sch??2)-dt;if(ai.sch<0){ai.sch=ai.sal>0?.07:rnd(1.7,2.5);ai.sal=ai.sal>0?ai.sal-1:luft?18:12;copSchuss({x:c.x+Math.sin(c.h)*2,y:c.y-.4,z:c.z+Math.cos(c.h)*2,typ:'heli'},luft?.5:.26,luft?5:3.5,'mg')}}}
// Echter Abstand mit Höhe
export const d3=(a,b)=>hyp(a.x-b.x,(a.y||0)-(b.y||0),a.z-b.z);
// Trefferchance: fällt mit der Entfernung auf null, bewegte und fliegende Ziele sind schwer zu treffen.
export const REICH={pistole:42,mp:46,flinte:26,gewehr:68,mg:140};
export function trefferChance(q,D,w,mv,luft){const k=1-D/(REICH[w]||60);return k<=0?0:cl(q*Math.pow(k,1.35)*(luft?.5:1)/(1+mv*.09),0,.6)}
export function copSchuss(p,q,d,w='gewehr',von='Polizei'){if(G.kind)return;const m=G.me;G.ton?.schuss(w,p.x,p.z);const y=p.typ=='heli'?p.y:p.y+1.42,mv=m.car?hyp(m.car.vx,m.car.vz):m.v,D=d3(p,m),luft=m.y-hoehe(m.x,m.z,m.y)>3,tr=Math.random()<trefferChance(q,D,w,mv,luft);
  const e=tr?.15:.8+D*.045,tx=m.x+rnd(-e,e),ty=m.y+1.1+rnd(-.3,.5)*(tr?.3:1+D*.03),tz=m.z+rnd(-e,e);G.spurSchuss(p.x+Math.sin(p.h||0)*.6,y,p.z+Math.cos(p.h||0)*.6,tx,ty,tz);G.netz?.ev({k:'schuss',a:[p.x,y,p.z,tx,ty,tz].map(v=>+v.toFixed(1)),w});if(tr){if(m.car){schaden(m.car,d*1.3,null);if(Math.random()<.3)G.ichSchaden(d*.7,von)}else G.ichSchaden(d,von)}}
function cop(p,dt,s,ges,Z){const m=G.me,d=dist(p,m),D=d3(p,m),swat=p.typ=='swat';if(!s||p.ab){p.pose=0;const c=G.cars.get(p.auto);if(c&&!c.wreck&&dist(p,c)>2.6)laufe(p,c.x,c.z,2.6,dt);else{if(c&&!c.drv)c.drv={t:'cop',seed:p.seed};if(c?.ai){c.ai.halt=0}G.peds.delete(p.id)}if(p.ab&&G.t>p.ab+15)G.peds.delete(p.id);return}
  if(m.tot){p.pose=0;p.v=lerp(p.v,0,dt*5);return}
  const c=G.cars.get(p.auto);if(c?.ai?.rein&&!c.wreck){p.pose=0;laufe(p,c.x,c.z,5.8,dt);return}
  // Maschinengewehr aus dem Kofferraum holen, sobald der Verdächtige in der Luft ist
  if(luft&&luftT>5&&!p.mg&&s>=3){if(c&&!c.wreck&&dist(p,c)>3.4&&dist(p,c)<40&&!p.mgT){p.pose=0;laufe(p,c.x,c.z,5.6,dt);return}p.mgT=p.mgT||G.t;p.v=lerp(p.v,0,dt*8);p.pose=0;if(G.t-p.mgT<1.4)return;p.mg=1;p.waffe='gewehr';p.sT=rnd(.3,1);p.sal=0}
  const mg=p.mg&&luft,sieht=D<(mg?130:65)&&frei(p.x,p.y+1.55,p.z,m.x,m.y+1.2,m.z),scharf=!G.kind&&(s>=3||s>=2&&(m.waffe!='faust'||m.car)||G.t-(G.schussT||-99)<6),ideal=scharf?(swat?13:9)+p.seed%4:1;
  if(p.halte){const e=hyp(p.halte.x-p.x,p.halte.z-p.z);if(e>.8){p.pose=0;laufe(p,p.halte.x,p.halte.z,3.5,dt)}else{p.v=lerp(p.v,0,dt*8);p.h+=wd(p.h,Math.atan2(m.x-p.x,m.z-p.z))*Math.min(1,dt*6)}}
  else if(scharf&&sieht&&!mg&&!m.car&&d<30&&(d>ideal||G.t>(p.wo||0))){ // fächern sich auf und wechseln zwischen den Salven die Stellung
    if(G.t>(p.wo||0)){p.wo=G.t+rnd(3.5,6);p.wz=G.t+rnd(1.1,2.2);p.wi=p.fw!=null?p.fw+rnd(-.15,.15):Math.atan2(p.x-m.x,p.z-m.z)+(p.seed%2?1:-1)*rnd(.35,.95)}
    const w=d>ideal||G.t<p.wz?p.wi:null;if(w!=null){if(d<=ideal&&G.t<p.wz)p.sT=Math.max(p.sT||0,.35);p.pose=0;laufe(p,m.x+Math.sin(w)*ideal*.85,m.z+Math.cos(w)*ideal*.85,swat?4.6:5.3,dt)}}
  else if(scharf&&sieht&&!mg&&!m.car&&d<30&&G.t<(p.wz||0)){p.pose=0;p.sT=Math.max(p.sT||0,.35);laufe(p,m.x+Math.sin(p.wi)*ideal*.85,m.z+Math.cos(p.wi)*ideal*.85,swat?4.6:5.3,dt)}
  else if(!sieht||d>(mg?28+p.seed%16:ideal)){p.pose=0;laufe(p,sieht?m.x:Z.x,sieht?m.z:Z.z,swat?4.6:5.3,dt)}else{p.v=lerp(p.v,0,dt*8);p.h+=wd(p.h,Math.atan2(m.x-p.x,m.z-p.z))*Math.min(1,dt*9)}
  if(mg&&sieht){p.pose='ziel';p.sT=(p.sT??.8)-dt;if(s>=4&&swat&&luftT>12&&G.t>rakT&&D>18&&!(p.sal>0)){rakT=G.t+rnd(8,11);p.sT=2;p.waffe='werfer';p.wT=G.t+1.5;rakete(p)}else if(p.waffe=='werfer'&&G.t>(p.wT||0))p.waffe='gewehr';if(p.sT<0){p.sal=p.sal>0?p.sal-1:8;p.sT=p.sal?.09:rnd(1.3,2.2);copSchuss(p,.5,5,'mg')}}
  else if(scharf&&sieht&&D<(swat?55:34)){p.pose='ziel';p.h+=wd(p.h,Math.atan2(m.x-p.x,m.z-p.z))*Math.min(1,dt*7);p.sT=(p.sT??.8)-dt;if(p.sT<0){if(swat){p.sal=p.sal>0?p.sal-1:4;p.sT=p.sal?.12:rnd(1.1,1.9)}else p.sT=rnd(.75,1.4);copSchuss(p,swat?.55:.5,swat?4.5:6,swat?'gewehr':'pistole',swat?'SWAT':'Polizei')}}
  // Festnahme
  if((s<=2||G.kind)&&!m.tot&&Math.abs(m.y-p.y)<1.5&&(m.car?d<3.1&&hyp(m.car.vx,m.car.vz)<1.6:d<1.75&&m.v<2.6)&&!m.steigt){G.fest=(G.fest||0)+dt*1.0;G.festT=G.t;if(G.fest>1.9)G.verhaftet()}}

// ---------- Unfall mit einem Polizeiauto ----------
// v = Aufprall in m/s, mein = Anteil, mit dem ich selbst darauf zugefahren bin
let remT=-99;G.rempler=(o,v,mein)=>{const m=G.me,pol=CARS[o.kind].pol||o.drv?.t=='cop';if(!pol||m.tot||!m.car||G.sport||o.wreck||v<3.2||G.t-remT<2.5||!o.drv)return;remT=G.t;const kmh=Math.round(v*3.6),dienst=G.schicht?.art=='polizei',schuld=mein>v*.45;
  if(G.sterne){if(schuld&&v>6)G.verbrechen(v>12?14:7,'Polizeiauto gerammt',0,{laut:1});return}
  if(dienst){G.hud?.meldung('Vorsicht, Kollege!','Das war ein Dienstwagen.',2.4);return}
  if(!schuld){G.hud?.meldung('Unfall mit der Polizei','Die Streife ist dir reingefahren. Du kannst weiterfahren.',3);return}
  if(v<6.5){const b=Math.min(m.geld??m.stat?.geld??0,120);G.geld(-b);G.ton?.funk();G.hud?.meldung('Polizeiauto angefahren',b?`Blechschaden bei ${kmh} km/h. ${b} $ Bußgeld.`:`Blechschaden bei ${kmh} km/h. Diesmal nur eine Verwarnung.`,3.4);return}
  G.verbrechen(v>13?50:26,v>13?'Polizeiauto gerammt':'Unfall mit der Polizei',v>13?2:1,{laut:1})};
// ---------- Ein fremdes Auto zerstört ----------
// Die Explosion hört jeder, einen Zeugen braucht es dafür nicht. Bei Zusammenstößen zählt es nur, wenn ich selbst gefahren bin
G.autoZerstoert=(c,von)=>{const m=G.me,mc=m.car;if(c.zerst||c==mc||c.meins||c.drv?.t=='gang'||m.tot)return;if(von!='ich'&&!(mc&&Math.hypot(mc.vx,mc.vz)>4))return;c.zerst=1;const d=CARS[c.kind],pol=d.pol||c.drv?.t=='cop'||c.ai?.pol;
  if(pol)G.verbrechen(60,'Polizeifahrzeug zerstört',3,{laut:1});else if(d.flug)G.verbrechen(55,'Luftfahrzeug zerstört',3,{laut:1});else if(c.drv)G.verbrechen(40,'Besetztes Auto zerstört',2,{laut:1});else G.verbrechen(26,'Auto zerstört',1,{laut:1})};
