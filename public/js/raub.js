// Weitere Überfälle: Tresor im Regionalexpress, Galerie mit Laserschranken, Autotransporter auf der Autobahn, Geldautomaten.
// Die drei großen laufen über die Ablaufsteuerung in neuauftrag.js (Schrittart „eigen“), Geldautomaten gehen nebenbei.
import {MB,M4,MAT as M} from './engine.js';
import {worte,CARS} from './models.js';
import {G,cl,hyp,look} from './state.js';
import {W,BLOCK,EXTRA,kol,G0} from './world.js';
import {VORORTE,vmx,vmz,zelle} from './land.js';
import {innen} from './orte.js';
import {HALTE} from './bahn.js';
import {punkt} from './zuginnen.js';
import {drawPed} from './draw.js';
import {neuerPed} from './ki.js';
import {neuesAuto,vF,rauch,funken} from './physik.js';
import {FREIZEIT} from './freizeitorte.js';
import {LEBEN,ANGEBOTE,IMMER} from './neuleben.js';
import {gehweg} from './westaktiv.js';
import {NEU_AUFTRAEGE,hin,frei,strasse,unterwegs} from './neuauftrag.js';
const zu=o=>o?hyp(o.x-G.me.x,o.z-G.me.z):1e9,sag=(a,b,s=3)=>G.hud.meldung(a,b,s),ziel=(p,r=3)=>{G.ziel={x:p.x,z:p.z,r}},eur=n=>Math.round(n).toLocaleString('de-DE')+' $';
const m1=M4.id();let me=null;
const schritt=()=>G.job?.S?.[G.job.i];                                // laufender Schritt des Überfalls
// ---------- 1. Zugraub: Tresor im letzten Wagen des RE 4 ----------
const SAFE={l:.75,q:-33},HEBEL={l:0,q:-8},POSTEN=-30.6;               // Zugkoordinaten, siehe zuginnen.js
const abQ=(F,o)=>Math.abs(F.q-o.q);
// Der Wachmann schaut abwechselnd auf den Tresor und aus dem Fenster; mit dem Notruf lockt man ihn nach vorn
const schaut=s=>!s.al&&!(s.fort>G.t)&&s.wq<POSTEN+1&&(G.t-s.t0)%11<4.5;
const zugraub=()=>({a:'eigen',zug:1,t:'Steig in einen Zug der Linie RE 4',riegel:0,wq:POSTEN,wg:0,t0:0,
  info(s){const F=G.me.fahrt;if(!F?.zug||F.zug.l.i!=3)return s.t;if(s.riegel>=3)return'Steig am nächsten Bahnhof aus, die Polizei wartet schon';
    if(F.i!=2)return s.fort>G.t?'Der Wachmann ist weg. Schnell in den letzten Wagen!':'Lauf nach hinten in den letzten Wagen. Der Notruf im mittleren lenkt den Wachmann ab';
    return`Riegel ${s.riegel} von 3. `+(F.zug.halt>=0?'Warte, bis der Zug fährt':s.al?'Er hat dich gesehen, mach schnell!':schaut(s)?'Er schaut her, Finger weg!':'Er schaut weg, jetzt knacken!')},
  tick(dt,s,j,weiter){const F=G.me.fahrt,da=F?.zug?.l.i==3;
    if(!da){if(s.riegel>=3){G.verbrechen(140,'Zugraub',s.al?4:3,{laut:1});sag('Raus hier!','Der ganze Bahnhof ist umstellt.',3);weiter();return}
      s.z=null;const h=HALTE.map((q,i)=>q.l.i==3&&W.orte['bhf'+i]).filter(Boolean).sort((a,b)=>zu(a)-zu(b))[0];if(h)ziel(h,4);return}
    if(s.z!=F.zug){s.z=F.zug;s.riegel=0;s.al=0;s.fort=0;s.wq=POSTEN;s.t0=G.t}G.ziel=null;
    const nach=s.fort>G.t?-4:POSTEN,d=nach-s.wq;s.wv=Math.abs(d)>.1?2.1:0;s.wd=Math.sign(d);s.wq+=cl(d,-2.1*dt,2.1*dt);s.wg+=s.wv*dt*2.75;
    // Beim Knacken gesehen: Alarm, aber der Raub geht weiter
    s.seh=G.haltT>0&&G.ang?.tresor&&schaut(s)?(s.seh||0)+dt:0;if(s.seh>.6){s.al=1;G.ton?.alarm();G.verbrechen(60,'Zugraub',2,{laut:1});sag('Erwischt!','Der Wachmann funkt die Polizei an.',2.6)}},
  ang(s){const F=G.me.fahrt;if(!s.z||F?.zug!=s.z||s.riegel>=3)return null;
    if(abQ(F,HEBEL)<1.6&&!(s.fort>G.t))return{t:'Falschen Notruf auslösen',rot:1,halt:1.5,f:()=>{s.fort=G.t+42;G.ton?.klick?.();sag('Notruf','Der Wachmann läuft nach vorn und sieht nach.',2.6)}};
    if(abQ(F,SAFE)<1.7&&s.z.halt<0)return{t:`Riegel ${s.riegel+1} von 3 knacken`,rot:1,halt:2.6,tresor:1,f:()=>{s.riegel++;G.ton?.klick?.();if(s.riegel>=3){G.ton?.kasse();sag('Der Tresor ist offen','Der Koffer gehört dir. Steig am nächsten Halt aus.',3.5)}}};return null}});
{const alt=G.fahrtRaus;G.fahrtRaus=F=>F.zug&&schritt()?.zug&&G.job.angebot()||alt(F)}
// ---------- 2. Galerie: am Tag offen und bewacht, nachts verschlossen mit wandernden Laserschranken ----------
const FA=VORORTE.find(v=>v.n=='Falkenstadt'),gj=FA.plan.findIndex(z=>z.includes('j')),gi=FA.plan[gj].indexOf('j'),GX=vmx(FA,gi),GZ=vmz(FA,gj)-4,BX=15,BZ=12;
const VI=[[-10,5,2400,'#e8c050'],[9,1.5,2800,'#57c8f0'],[-9,-2.5,3200,'#e05a7a'],[10,-6.5,3800,'#7ae08a'],[0,-9.5,5200,'#fff0c0']];
const REIHE=[7,3.2,-.6,-4.6,-8].map((z,i)=>({z,v:.42+i*.07,p:i*1.9})),BREIT=5.2;
const strahlX=r=>Math.sin(G.t*r.v+r.p)*(BX-BREIT-.6);
const nacht=()=>{const h=G.stunde??12;return h>=20.5||h<6.5};
let gk=null,offen=0;const imRaum=()=>Math.abs(G.me.x-GX)<BX&&Math.abs(G.me.z-GZ)<BZ&&G.me.y<4;
BLOCK.j=k=>{const{b}=k;b.poly([[-25,G0+.01,-25],[25,G0+.01,-25],[25,G0+.01,25],[-25,G0+.01,25]],'#b9b4a8',M.ASPHALT);
  innen(k,0,-4,BX*2,BZ*2,5.2,{wand:'#ece8de',boden:'#3a3c42',fliese:'#4a4d55',innen:'#f6f3ec',lampen:4,tuer:1.6,rahmen:'#1c1f24',dach:'#2c3036'},(k,X,Z)=>{
    b.box(0,4.1,Z+.12,15,1.3,.2,'#1c1f24');worte(b,'GALERIE FALKENSTADT',0,4.1,Z+.24,.8,'#f0d890',{licht:1,max:14});
    for(const s of[1,-1])for(const x of[6,11]){b.cyl(s*x,2.6,Z+1.6,.34,.4,5,'#ece8de',0,16);k.kol(s*x-.4,Z+1.2,s*x+.4,Z+2,0,5)}
    // Vitrinen mit Sockel und Glas, das Stück selbst zeichnet LEBEN
    for(const[x,z]of VI){b.box(x,.6,z,1.1,.95,1.1,'#26282e',0,{ch:.04}).box(x,1.1,z,1.14,.06,1.14,'#c9a24a',M.METALL);for(const a of[1,-1])for(const c of[1,-1])b.box(x+a*.52,1.55,z+c*.52,.04,.9,.04,'#c9a24a',M.METALL);b.box(x,2.02,z,1.14,.04,1.14,'#c9a24a',M.METALL);k.kol(x-.57,z-.57,x+.57,z+.57,0,2)}
    // Bilder an den Wänden und Schienen der Laserschranken unter der Decke
    ['#3f7fa8','#c8643a','#5a8a5a','#8a4a7a','#d8a83a'].forEach((c,i)=>{const x=-11+i*5.5;b.box(x,2.5,-Z+.38,2.6,1.9,.08,'#c9a24a',M.METALL).box(x,2.5,-Z+.43,2.3,1.6,.04,c).box(x-.4,2.2,-Z+.46,1.1,.7,.02,'#f4ecd8').cyl(x+.6,2.85,-Z+.46,.28,.28,.02,'#f4d06a',0,16,'z')});
    for(const r of REIHE)b.box(0,4.95,r.z,X*2-.8,.1,.16,'#26282e');gk=k.kol(-1.6,Z-.28,1.6,Z-.04,0,3.1)});
  for(const x of[-20,20]){k.baum(x,19,2);k.prop('bank',x*.6,20,Math.PI)}};
// Tor zu, wenn Nacht ist und niemand das Schloss geknackt hat; wer drin ist, kommt immer hinaus
const torZu=()=>nacht()&&!offen&&!imRaum();
IMMER.push(()=>{if(gk){const z=torZu();gk.y0=z?0:90;gk.y1=z?3.1:91}});
const galerie=()=>({a:'eigen',gal:1,t:'Geh in die Galerie Falkenstadt',weg0:new Set(),summe:0,
  info(s){const r=s.alT?Math.max(0,Math.ceil(s.alT-G.t)):0,B=s.summe?`Beute ${eur(s.summe)}. `:'';if(s.alT)return B+(r?`Alarm! Noch ${r} Sekunden, dann verriegeln die Vitrinen`:'Die Vitrinen sind verriegelt. Raus hier!');
    if(!s.drin)return nacht()?'Nachts ist zu: Knack das Schloss am Eingang':'Es ist offen. Geh hinein, zwei Wachen passen auf';return B+(nacht()?'Weich den Laserschranken aus und öffne die Vitrinen':'Sobald du eine Vitrine einschlägst, geht der Alarm los')},
  alarm(s,n){if(s.alT)return;s.alT=G.t+(nacht()?30:40);G.ton?.alarm();G.verbrechen(130,'Galerieraub',n,{laut:1});for(const p of s.w||[])if(!p.tot)p.boese=G.t+60;sag('Alarm!','Nimm mit, was noch geht, und dann raus.',2.6)},
  tick(dt,s,j,weiter,aus){const m=G.me,d=hyp(m.x-GX,m.z-GZ),r=imRaum();
    if(!s.w&&!nacht()&&d<60)s.w=[[-4,-1],[5,-4]].map(([x,z],i)=>neuerPed({typ:'gang',seed:940+i,x:GX+x,z:GZ+z,y:G0+.06,h:i*2,hp:100,waffe:i?'mp':'pistole',extra:{fest:1,lokal:1,st:'wache',wer:'Galeriewachen',px:GX+x,pz:GZ+z,ph:i*2,k:look(i,'wache')}}));
    if(r)s.drin=1;const offenV=VI.map((v,i)=>i).filter(i=>!s.weg0.has(i)),v=s.drin&&offenV.length&&!(s.alT<G.t)?VI[offenV[0]]:null;ziel(v?{x:GX+v[0],z:GZ+v[1]}:{x:GX,z:GZ+BZ+1.5},2);
    if(r&&nacht()&&!s.alT&&!m.tot)for(const q of REIHE)if(Math.abs(m.z-GZ-q.z)<.38&&Math.abs(m.x-GX-strahlX(q))<BREIT){s.alarm(s,3);break}
    if((s.w||[]).some(p=>p.tot||p.boese>G.t))s.alarm(s,3);
    if(s.drin&&d>BZ+9){if(s.summe){if(!s.alT)G.verbrechen(90,'Galerieraub',2,{laut:1});j.lohn=s.summe;weiter()}else if(s.alT)aus('Ohne Beute geflohen.')}},
  ang(s){const m=G.me;if(m.car)return null;
    if(torZu()&&hyp(m.x-GX,m.z-GZ-BZ)<2.6)return{t:'Schloss knacken',rot:1,halt:5,f:()=>{offen=1;G.ton?.tuer(m.x,m.z)}};if(s.alT<G.t)return null;
    for(let i=0;i<VI.length;i++){const v=VI[i];if(s.weg0.has(i)||hyp(m.x-GX-v[0],m.z-GZ-v[1])>1.75)continue;return{t:`${nacht()?'Vitrine aufschneiden':'Vitrine einschlagen'} (${eur(v[2])})`,rot:1,halt:nacht()&&!s.alT?3:1.4,f:()=>{s.weg0.add(i);s.summe+=v[2];G.ton?.kasse();funken(GX+v[0],1.6,GZ+v[1],8);if(!nacht())s.alarm(s,3)}}}return null},
  weg(s){offen=0;for(const p of s.w||[])if(!p.tot){p.boese=0;p.fest=0}}});
LEBEN.push({x:GX,z:GZ,r:120,zeichne(E){if(G.kind||!me)return;const s=schritt(),g=s?.gal?s:null;VI.forEach(([x,z],i)=>{if(g?.weg0.has(i))return;M4.trs(m1,GX+x,1.5+Math.sin(G.t+i)*.04,GZ+z,G.t*.6+i,0,0,1);E.add(me.stueck[i],m1)});
  if(torZu()){M4.trs(m1,GX,0,GZ+BZ-.15);E.add(me.tor,m1)}
  if(nacht()&&!g?.alT)for(const r of REIHE){const c=strahlX(r);for(let i=-3;i<=3;i++){M4.trs(m1,GX+c+i*BREIT/3,0,GZ+r.z);E.add(me.strahl,m1)}}}});
// ---------- 3. Autotransporter: hinter dem fahrenden Sattelzug bleiben, bis die Rampe aufgeht, dann mit dem Wagen fliehen ----------
const heck=(c,r=0)=>{const l=10.6+r;return{x:c.x-Math.sin(c.aim??c.h)*l,z:c.z-Math.cos(c.aim??c.h)*l}};
const rampe=()=>({a:'eigen',t:'Fahr auf die Autobahn und finde den Autotransporter',z:0,
  info(s){return s.beute?`Steig in den ${CARS[s.beute.kind].n} hinter dem Laster`:!s.c?s.t:!G.me.car?'Du brauchst ein schnelles Auto':`Bleib dicht hinter dem Laster, die Rampe öffnet sich: ${Math.min(100,s.z/8*100)|0} %`},
  tick(dt,s,j,weiter,aus){const m=G.me;let c=s.c;
    if(!c){s.sT=(s.sT||0)-dt;if(s.sT<0){s.sT=1;c=s.c=unterwegs(m.x,m.z,k=>k.typ=='bahn'&&k.p[0][1]>2500,150,650,'sattelzug');if(c){c.gesperrt=1;c.aim=c.h;c.ai.v=15}}if(!s.c)ziel(s.p,20);return}
    if(s.beute){const b=s.beute;ziel(b,3);if(b.hp<=0||!G.cars.has(b.id)&&m.car!=b){aus('Der Wagen ist verloren.');return}if(m.car==b){c.auftrag=0;j.wg=b;j.hp=Math.max(1,b.hp);G.verbrechen(130,'Autotransporter ausgeraubt',3,{laut:1});weiter()}return}
    if(c.hp<=0){aus('Der Transporter ist zerstört.');return}if(!G.cars.has(c.id)||zu(c)>1400){G.cars.delete(c.id);s.c=null;s.z=0;return}
    const h=heck(c,5);ziel(h,5);const nah=m.car&&zu(h)<9&&vF(c)>4;if(nah&&!s.warn){s.warn=1;if(c.ai)c.ai.v=19;sag('Dranbleiben!','Der Fahrer gibt Gas. Bleib dicht hinter der Rampe.',2.6)}
    s.z=cl(s.z+(nah?dt:-dt*.35),0,8);if(nah&&Math.random()<dt*12)funken(h.x,.4,h.z,2);
    if(s.z>=8){c.drv=c.ai=null;c.th=c.st=0;c.hb=1;c.vx*=.3;c.vz*=.3;const v=hyp(m.x-c.x,m.z-c.z)<22?-3.6:0,q=heck(c,4),S=Math.sin(c.aim),K=Math.cos(c.aim);s.beute=neuesAuto({kind:'keil',x:q.x+K*v,z:q.z-S*v,y:c.y,h:c.aim,extra:{auftrag:1,meins:1}});for(let i=0;i<8;i++)rauch(q.x,c.y+.6,q.z,.8,.5,1.6,.5);G.ton?.krach?.(q.x,q.z,.7);sag('Die Rampe ist unten','Ein Wagen ist herausgerollt. Steig ein und weg!',3.5)}},
  weg(s){if(s.beute)s.beute.auftrag=0}});
// ---------- Einträge: Schild, Karte, Angebot, Sperrzeit und Maske kommen aus neuauftrag.js ----------
const NEU=[
  {o:'rZug',n:'Regionalexpress RE 4',ort:['Dorado',12],art:'bande',coup:1,kinder:false,geld:12000,b:'Im letzten Wagen fährt ein Tresor mit. Knacke ihn während der Fahrt. 12.000 $.',S:()=>[zugraub(),frei,hin(strasse('Mirador',2),'Übergabe in Mirador',0,{ohne:1})],ende:'Die Bahn hatte ausnahmsweise keine Verspätung.'},
  {o:'rGalerie',n:'Galerie Falkenstadt',ort:['Falkenstadt',52],art:'bande',coup:1,kinder:false,geld:1,b:'Am Tag Wachen, nachts Laserschranken. Fünf Vitrinen, bis 17.400 $.',S:()=>[galerie(),frei,hin(strasse('Weidental',1),'Übergabe in Weidental',0,{ohne:1})],ende:'Kunst ist, wenn man nicht erwischt wird.'},
  {o:'rLaster',n:'Autotransporter',ort:['Palmera',20],art:'bande',coup:1,kinder:false,geld:14000,b:'Hol dir auf der Autobahn einen Sportwagen aus dem fahrenden Laster. Bis 14.000 $.',S:()=>[{...rampe(),p:{x:-1813,z:4070}},frei,hin(strasse('Rosental',1),'Bring den Wagen nach Rosental',0,{ohne:1})]}];
for(const o of NEU){NEU_AUFTRAEGE.push(o);FREIZEIT.push({q:o,o:o.o,n:o.n,art:o.art,d:'Großer Überfall. '+o.b})}
// ---------- 4. Geldautomaten ----------
const RUHE=480,AUTOMAT=[];export {AUTOMAT,GX,GZ,VI,NEU,HEBEL,SAFE,schaut,strahlX,REIHE,heck};
const ORT=[['Marienthal',2,0],['Marienthal',9,1],['Neustadt',4,0],['Neustadt',13,2],['Kronhafen',8,0],['Kronhafen',20,1],['Falkenstadt',12,0],['Falkenstadt',34,2],['Falkenstadt',60,0],['Palmera',8,0],['Palmera',27,1],['Dorado',15,0],['Dorado',38,2],['Dorado Norte',7,0],['Puerto Sol',5,0],['Steinach',4,0]];
EXTRA.push(E=>{for(const[n,k,s]of ORT){const v=VORORTE.find(v=>v.n==n),L=[];for(let j=0;j<v.nj;j++)for(let i=0;i<v.ni;i++)if(zelle(v,i,j))L.push([i,j]);const[i,j]=L[k%L.length],p=gehweg(n,i,j,s,9),h=s*Math.PI/2,a={x:p.x,z:p.z,h,t:-1e9,kol:kol(p.x-.5,p.z-.5,p.x+.5,p.z+.5,0,2.2)};AUTOMAT.push(a);
    (G.kartenOrte??=[]).push({x:a.x,z:a.z,n:'Geldautomat '+n,d:'Aufbrechen oder mit dem Auto rammen',art:'kasse',kinder:false});
    LEBEN.push({x:a.x,z:a.z,r:160,zeichne(E){if(G.kind)return;const kaputt=G.t<a.t+RUHE;M4.trs(m1,a.x,G0,a.z,a.h,a.um?-.16:0,a.um?.12:0);E.add(me.automat[kaputt?1:0],m1)}})}
  const mk=(f,o)=>{const b=new MB();f(b);return E.mesh(b,o)};
  me={automat:[0,1].map(k=>mk(b=>{b.box(0,1.05,0,.95,2.1,.7,'#1f5f8a',M.LACK,{ch:.05}).box(0,2.02,.02,1.05,.34,.8,'#e8b83a',M.LACK,{ch:.04}).box(0,1.42,.36,.6,.42,.03,k?'#0b0d10':'#7fe0f0',k?0:M.LAMPE).box(0,1.02,.4,.62,.05,.2,'#c9ced2',M.METALL).box(0,.72,.36,.5,k?.3:.07,.03,'#0b0d10').box(.36,1.42,.36,.06,.2,.03,'#2a2e33');worte(b,k?'DEFEKT':'GELD',0,2.02,.43,.2,'#1c1f24',{max:.95})})),
    stueck:VI.map((v,i)=>mk(b=>{if(i==4)b.cyl(0,0,0,.24,.3,.2,v[3],M.METALL,8);else if(i&1)b.ball(0,0,0,.2,.26,.2,v[3],M.METALL,6);else b.cyl(0,0,0,.08,.24,.34,v[3],M.METALL,6);b.cyl(0,-.3,0,.2,.24,.08,'#f4f1e8',0,14)})),
    strahl:mk(b=>b.cyl(0,2.5,0,.022,.022,4.8,'#ff2a1a',M.LEUCHT,5),{noShadow:1}),
    tor:mk(b=>{for(let i=0;i<12;i++)b.box(0,.3+i*.25,0,3.2,.2,.08,i&1?'#5a6068':'#6a7078',M.METALL)}),
    safe:mk(b=>{b.box(0,.5,0,.7,1,.7,'#3a4048',M.METALL,{ch:.04}).cyl(0,.55,.37,.14,.14,.06,'#c9a24a',M.METALL,16,'z').box(0,.85,.36,.4,.05,.02,'#c9a24a',M.METALL)})}});
const beute=(a,g,n)=>{a.t=G.t;G.geld(g);G.ton?.alarm();G.ton?.kasse();G.verbrechen(50,'Geldautomat geplündert',n,{laut:1});funken(a.x,1,a.z,12);sag('Geldautomat geplündert',`+${eur(g)}. Die Polizei ist unterwegs!`,2.8)};
const betrag=(lo,sp)=>Math.round((lo+Math.random()*sp)/10)*10;
ANGEBOTE.push(()=>{const m=G.me;if(G.kind||m.car||m.fahrt||G.job)return null;for(const a of AUTOMAT)if(zu(a)<1.9){if(G.t<a.t+RUHE)return{t:`Automat defekt, in ${Math.ceil((a.t+RUHE-G.t)/60)} Min. wieder voll`,f:()=>{}};return{t:'Geldautomat aufbrechen',rot:1,halt:6,kinder:false,f:()=>{a.um=0;beute(a,betrag(400,400),1)}}}return null});
// Rammen: schnell davor und im nächsten Augenblick ausgebremst
let vor=0,weg=0;IMMER.push(()=>{const c=G.me.car;if(G.kind){if(!weg){weg=1;for(const a of AUTOMAT)W.kolWeg(a.kol)}return}const v=c?hyp(c.vx,c.vz):0;if(c&&vor>9&&v<vor*.75)for(const a of AUTOMAT)if(zu(a)<c.L/2+2&&G.t>a.t+RUHE){a.um=1;beute(a,betrag(800,500),2);break}vor=v});
// Tresor und Wachmann im Zug
LEBEN.push({x:0,z:0,r:0,immer:()=>!!schritt()?.zug&&!!schritt().z,zeichne(E){const s=schritt(),z=s.z;if(G.cam.mode==2)return;let p=punkt(z,SAFE.l,SAFE.q-.5);M4.trs(m1,p[0],p[1],p[2],p[3]);E.add(me.safe,m1);
  p=punkt(z,s.wv||s.wq>POSTEN+.3?0:-.7,s.wq);drawPed({x:p[0],y:p[1],z:p[2],h:p[3]+(s.wv?s.wd>0?0:Math.PI:schaut(s)?Math.PI*.85:-Math.PI/2),k:look(77,'wache'),v:s.wv||0,gang:s.wg,pose:s.al?'ziel':0})}});
