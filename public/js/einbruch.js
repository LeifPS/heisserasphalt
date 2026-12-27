// Einbruch in die Villen der Goldküste: Streifen, Kameras, Lichtschranken, Alarmanlage, Tresor. Die Spitzenwagen stehen in verschlossenen Garagen.
// Steht ein Spitzenwagen in der Garage (hart), ist alles schärfer: Panzertor, Code in zwei Hälften, mehr Wachen, Alarm verriegelt den Wagen.
// Wege hinein: Strom kappen (75 bzw. 45 s ohne Kameras, Schranken und Anlage), Schloss knacken und Anlage entschärfen, Garagencode im Büro holen oder das Tor mit Gewalt aufbrechen (Alarm).
import {MB,M4,MAT as M} from './engine.js';
import {CARS} from './models.js';
import {G,cl,hyp,wd,look} from './state.js';
import {G0,GL,frei} from './world.js';
import {neuerPed,geheZu} from './ki.js';
import {VILLEN,tag,topHeute} from './villen.js';
import {LEBEN,ANGEBOTE,IMMER} from './neuleben.js';
import {sagt} from './stadtleben.js';
const eur=n=>Math.round(n).toLocaleString('de-DE')+' $',sag=(a,b,s=3)=>G.hud.meldung(a,b,s),rot=1;
export const welt=(v,x,z)=>[v.x+v.k*x+v.s*z,v.z-v.s*x+v.k*z],lokal=(v,p)=>{const x=p.x-v.x,z=p.z-v.z;return[x*v.k-z*v.s,x*v.s+z*v.k]};
const hart=v=>topHeute().some(q=>q[0]==v.n),strom=v=>hart(v)?45:75,nacht=()=>{const h=G.stunde??12;return h>=20.5||h<6.5};
// Beute im Haus, Koordinaten relativ zur Raummitte (-3, v.mz)
export const LOOT=v=>[{id:'bild',n:'Gemälde abhängen',w:4500,x:-9,z:-v.Z+1.1,t:3},{id:'figur',n:'Goldene Skulptur einpacken',w:2800,x:-9,z:.4,t:1.6},{id:'schmuck',n:'Schmuckvitrine aufschneiden',w:3600,x:-7.4,z:v.Z-1.8,t:2.6},{id:'safe',n:'Tresor knacken',w:11000,x:11.6,z:-v.Z+1.7,t:8}];
// Kameras: Ort, Grundrichtung (0 = zur Straße), Schwenk, Reichweite; innen 1 = im Salon
const KAM=v=>[{x:-16.2,y:3.5,z:v.f+.3,a:-.15,q:.95,r:12},{x:11,y:3.2,z:-6.7,a:.1,q:1,r:12},{x:-1.4,y:2.7,z:23.7,a:Math.PI+.2,q:.8,r:12},{x:-3,y:3.4,z:v.mz-v.Z+.5,a:0,q:.75,r:9,innen:1}];
const WEGE=v=>[[[-6,17],[-6,10.5],[8,10.5],[8,1.5],[-8,1]],[[-20.5,-22.2],[21,-22.2],[-20.5,-22.2],[-19.5,1]],[[20.5,-3.5],[11.5,-4],[10,5],[18,10]],[[-3,v.mz+3],[-5.5,v.mz-3.4],[.2,v.mz-3.4]],...(hart(v)?[[[-19,14],[3,14]],[[23,-2.5],[12,-2.5]]]:[])];
const SCHR=[{x:5,p:0},{x:-4.5,z:1,p:1.9}];                                                            // Lichtschranken in den Durchgängen: 2,6 s an, 1,6 s aus
export const schrAn=i=>(G.t+SCHR[i].p)%4.2<2.6;
for(const v of VILLEN)v.st={auf:0,tor:0,torZu:0,code2:0,entd:0,alarm:0,uhr:0,strom:0,leer:new Set(),tag:-1,code:0,P:null,ta:0,tt:[0,0,0]};
let beute=0,woher=null;const mitStrom=v=>!(v.st.strom>G.t);
export const nahV=(r=60)=>{const m=G.me;let b=null,d=r;for(const v of VILLEN){const e=Math.max(Math.abs(v.x-m.x),Math.abs(v.z-m.z));if(v.fertig&&e<d){d=e;b=v}}return b};
const imHaus=(v,x,z)=>Math.abs(x+3)<13.4&&Math.abs(z-v.mz)<v.Z-.1,imHof=(x,z)=>Math.abs(x)<24.2&&Math.abs(z)<24.2,inGarage=(x,z)=>x>11.4&&x<23.4&&z>-21&&z<-7;
G.garageZu=c=>{const v=VILLEN[c.garage-1];if(!v?.fertig||v.st.tor>.6&&!(v.st.alarm&&hart(v)))return false;const[x,z]=lokal(v,c);return inGarage(x,z)};
// ---------- Alarm ----------
export function alarm(v,warum){const s=v.st;if(s.alarm)return;s.alarm=G.t;s.uhr=0;if(hart(v))s.code=s.code2=0;G.ton?.alarm();G.verbrechen(130,'Einbruch an der Goldküste',3,{laut:1});for(const p of s.P||[])if(!p.tot){p.boese=G.t+70;p.pose=0}sag('Alarm!',hart(v)?'Der Spitzenwagen ist verriegelt. Häng die Polizei ab und komm neu wieder.':warum||'Die Polizei ist unterwegs.',3.2)}
function wachen(v){const s=v.st;s.P=WEGE(v).map((L,i)=>{const[x,z]=welt(v,...L[0]),p=neuerPed({typ:'gang',seed:610+v.n*7+i,x,z,y:G0,h:i*1.7,hp:105,waffe:i==1?'mp':'pistole',extra:{fest:1,lokal:1,st:'wache',wer:'Wachdienst',px:x,pz:z,ph:i*1.7,runde:L,ri:0}});p.k={...look(i%4,'wache'),oben:'#1c2230',unten:'#14161c'};return p})}
function streife(v,dt){for(const p of v.st.P||[]){if(p.tot||p.boese>G.t||p.liegt>G.t)continue;if(G.kind){if(hyp(p.px-p.x,p.pz-p.z)>1)geheZu(p,p.px,p.pz,1.6,dt);else{p.v=0;p.h+=wd(p.h,p.ph)*Math.min(1,dt*2)}}if(p.pruef>G.t)continue;if(hyp(p.px-p.x,p.pz-p.z)<1.3||(p.haengt=(p.haengt||0)+dt)>22){p.haengt=0;p.pau=(p.pau??0)-dt;if(p.pau>0){p.ph+=Math.sin(G.t*.9+p.seed)*dt*.9;continue}p.pau=1.5+p.seed%3;p.ri=(p.ri+1)%p.runde.length;[p.px,p.pz]=welt(v,...p.runde[p.ri]);p.ph=Math.atan2(p.px-p.x,p.pz-p.z)}}}
// Wie stark sieht p (Ort, Blickrichtung) den Spieler? 0 = gar nicht
function sieht(x,y,z,h,weit,halb){const m=G.me,dx=m.x-x,dz=m.z-z,d=hyp(dx,dz);if(d>weit||m.tot)return 0;if(Math.abs(wd(h,Math.atan2(dx,dz)))>halb)return 0;return frei(x,y,z,m.x,m.y+1.3,m.z)?1/(.45+d*.085):0}
const kamH=c=>c.a+Math.sin(G.t*.55+c.x)*c.q;
// ---------- Ablauf ----------
const setz=(c,zu,y=3.1)=>{if(c){c.y0=zu?0:-50;c.y1=zu?y:-50}};let el=null;
function anzeige(v,drin){if(!el){el=document.createElement('div');el.id='einbr';el.style.cssText='position:absolute;left:50%;top:86px;transform:translateX(-50%);background:#10282ee0;color:#fff6e4;border-radius:14px;padding:9px 16px;font-weight:700;font-size:15px;text-align:center;transition:opacity .25s;opacity:0;pointer-events:none;min-width:190px';el.innerHTML='<span></span><div style="height:7px;border-radius:4px;background:#ffffff26;margin-top:6px;overflow:hidden"><i style="display:block;height:100%;width:0;border-radius:4px;transition:width .12s,background .2s"></i></div>';document.getElementById('hud').append(el)}
  const s=v?.st,T=[];if(s){if(s.alarm&&drin)T.push('Alarm! Raus hier');else if(s.uhr)T.push(`Alarmanlage: noch ${Math.max(0,Math.ceil(s.uhr-G.t))} s`);else if(drin&&!mitStrom(v))T.push(`Strom weg, noch ${Math.ceil(s.strom-G.t)} s`);else if(drin&&s.entd>.03)T.push(s.entd>.6?'Fast entdeckt!':'Jemand schaut her');if(!T.length&&drin&&(s.auf||s.code||s.code2))T.push(s.tor>=.5?'Unentdeckt':hart(v)&&s.code+s.code2==1?'Eine Code-Hälfte hast du':s.code&&(s.code2||!hart(v))?'Du kennst den Garagencode':'Unentdeckt')}
  if(beute)T.push(`Beute ${eur(beute)}${drin?'':G.sterne?', häng die Polizei ab':', bring sie weg'}`);el.style.opacity=T.length?1:0;if(!T.length)return;const t=T.join('  ·  ');if(el.firstChild.textContent!=t)el.firstChild.textContent=t;const b=el.lastChild,i=b.firstChild,e=s?.alarm?1:s?.uhr?cl((s.uhr-G.t)/(hart(v)?12:20),0,1):s?.entd||0;b.style.display=drin?'block':'none';i.style.width=e*100+'%';i.style.background=s?.alarm||e>.6?'#ff4a4a':'#ffc847'}
let sT=0;
IMMER.push(dt=>{const m=G.me;if(!m)return;const v=nahV(95);
  for(const q of VILLEN){const s=q.st;if(!q.fertig)continue;if(s.P&&q!=v&&hyp(q.x-m.x,q.z-m.z)>120){for(const p of s.P)G.peds.delete(p.id);s.P=null;if(!G.sterne){s.alarm=0;s.entd=0;s.auf=0;s.torZu=0;s.uhr=0;s.ent=0}}
    const offen=s.auf&&hyp(q.x-m.x,q.z-m.z)<60;s.ta=cl(s.ta+(offen?dt:-dt)*2,0,1);s.tor=cl(s.tor+(s.torZu>G.t?dt:-dt)*.9,0,1);setz(q.kh,!s.auf);for(const c of q.kt||[])setz(c,s.tor<.75,3)}
  if(v){const s=v.st,[x,z]=lokal(v,m),hof=imHof(x,z)&&m.y<6,haus=imHaus(v,x,z);if(s.tag!=tag()){s.tag=tag();s.leer=new Set();s.code=s.code2=0;if(s.P){for(const p of s.P)G.peds.delete(p.id);s.P=null}}if(!s.P&&hyp(v.x-m.x,v.z-m.z)<85)wachen(v);streife(v,dt);
    if(s.P?.some(p=>p.tot||p.boese>G.t))alarm(v,'Der Wachdienst hat dich bemerkt.');
    if(hof&&!s.alarm&&!m.tot){let e=0;const vw=(nacht()?9.5:13.5)+(hart(v)?2.5:0),scharf=hart(v)?1.6:1;for(const p of s.P||[]){if(p.tot||p.liegt>G.t)continue;let q=sieht(p.x,p.y+1.6,p.z,p.h,vw,.62);if(!q&&!m.car&&(m.v||0)>5&&hyp(p.x-m.x,p.z-m.z)<4.5)q=.9;if(q){e=Math.max(e,q);if(!(p.rief>G.t)){p.rief=G.t+6;sagt(p,['Hey! Wer ist da?','Das ist Privatgelände!','Moment mal …'][p.seed%3],2.4)}p.ph=Math.atan2(m.x-p.x,m.z-p.z)}}
      if(mitStrom(v))for(const c of KAM(v)){if(!!c.innen!=haus)continue;const[a,b]=welt(v,c.x,c.z);e=Math.max(e,sieht(a,c.y,b,kamH(c)+v.h,c.r,.44)*1.15)}
      s.entd=cl(s.entd+(e?e*scharf*dt:-dt*.28),0,1);if(s.entd>=1)alarm(v,'Du wurdest gesehen.');
      if(haus&&mitStrom(v)&&!m.tot){const rx=x+3,rz=z-v.mz;SCHR.forEach((q,i)=>{if(schrAn(i)&&Math.abs(rx-q.x)<.36&&Math.abs(rz-(q.z||0))<1.05)alarm(v,'Du bist in die Lichtschranke gelaufen.')})}
      if(haus&&s.auf&&!s.ent&&!s.uhr&&mitStrom(v)){s.uhr=G.t+(hart(v)?12:20);sag('Die Alarmanlage piept',`Du hast ${hart(v)?12:20} Sekunden. Das Bedienfeld hängt rechts neben der Tür.`,4)}if(s.uhr&&!mitStrom(v)){s.uhr=0;s.ent=1}if(s.uhr&&G.t>s.uhr)alarm(v,'Die Zeit an der Alarmanlage ist abgelaufen.');if(s.uhr&&Math.floor((s.uhr-G.t)*1.5)!=s.pi){s.pi=Math.floor((s.uhr-G.t)*1.5);G.ton?.zupf?.(null,null,1250,.05,.1,'square')}}
    if(s.alarm&&G.t-s.alarm<34&&(sT-=dt)<0){sT=4.2;G.ton?.alarm()}anzeige(v,hof)}else if(el)anzeige(null,0);
  // Beute zählt erst, wenn man weg und nicht mehr gesucht ist
  if(beute){if(m.tot||G.haft){beute=0;sag('Beute weg','Die Polizei bringt alles zurück.',3)}else if(!G.sterne&&woher&&hyp(woher.x-m.x,woher.z-m.z)>90){G.geld(beute);G.ton?.jubel();sag('Beute verkauft',`Der Hehler zahlt ${eur(beute)}.`,4.5);const L=G.me.stat;L.villen=(L.villen||0)+1;beute=0}}});
// ---------- Angebote ----------
const torAuf=(v,laut)=>{const s=v.st;s.torZu=G.t+(laut?600:240);G.ton?.tor?.();G.netz?.ev({k:'coup',a:'villator',n:v.n});if(laut)alarm(v,'Das Garagentor hat Alarm ausgelöst.')};
{const alt=G.coupEv;G.coupEv=m=>{if(m.a=='villator'){const v=VILLEN[m.n|0];if(v)v.st.torZu=G.t+240}else alt?.(m)}}
ANGEBOTE.unshift(()=>{const m=G.me;if(m.car||m.tot||m.fahrt||m.y>3)return null;const v=nahV(26);if(!v)return null;const s=v.st,[x,z]=lokal(v,m),nah=(a,b,r=1.6)=>hyp(x-a,z-b)<r,A=(t,halt,f,o)=>({t,halt,f,rot,kinder:true,...o}),amTor=x>11.6&&x<23.2&&z>-7&&z<-4.9;
  if(nah(-3,v.f+1.1,1.7)&&!s.auf)return A('Haustür knacken',4.5,()=>{s.auf=1;s.ent=mitStrom(v)?0:1;G.ton?.tuer(m.x,m.z)});
  if(amTor&&s.tor<.1&&hart(v))return s.code&&s.code2?A('Garagencode eingeben',1.2,()=>torAuf(v)):A('Panzertor: Dir fehlt der Code',.1,()=>sag('Panzertor','Hier steht heute etwas Besonderes. Der Code hat zwei Hälften: im Büro und hinter dem Gemälde.',5));
  if(amTor&&s.tor<.1)return s.code?A('Garagencode eingeben',1.2,()=>torAuf(v)):A('Garagentor aufbrechen (löst Alarm aus)',7,()=>torAuf(v,1),{start(){G.ton?.krach?.(m.x,m.z,.5)}});
  if(nah(-17.4,-12.5,1.7)&&mitStrom(v))return A('Strom abstellen',4,()=>{s.strom=G.t+strom(v);s.uhr=0;const p=s.P?.[1];if(p&&!p.tot&&!(p.boese>G.t)){[p.px,p.pz]=welt(v,-18.6,-12.5);p.pruef=G.t+26;sagt(p,'Schon wieder der Strom?',3)}sag('Strom weg',`Kameras und Schranken sind ${strom(v)} Sekunden aus. Eine Wache sieht gleich nach.`,4)});
  if(!imHaus(v,x,z))return null;const rx=x+3,rz=z-v.mz,bei=(a,b,r=1.5)=>hyp(rx-a,rz-b)<r;
  if(s.uhr&&bei(2.3,v.Z-.9))return A('Alarmanlage entschärfen',3.6,()=>{s.uhr=0;s.ent=1;G.ton?.tor?.();sag('Entschärft','Jetzt nur noch leise sein.',2.4)});
  if(!s.code&&bei(6.2,3.4))return A('Garagencode vom Schlüsselkasten abschreiben',1.8,()=>{s.code=1;G.ton?.klick();sag('Garagencode',hart(v)&&!s.code2?'Nur die erste Hälfte. Die zweite steckt hinter dem Gemälde.':'Damit geht das Tor ohne Alarm auf.',3)});
  if(hart(v)&&!s.code2&&bei(-9,-v.Z+1.1,1.7))return A('Hinter dem Gemälde nach dem Code suchen',5,()=>{s.code2=1;G.ton?.klick();sag('Code-Hälfte gefunden',s.code?'Jetzt hast du den ganzen Code.':'Die andere Hälfte hängt im Büro am Schlüsselkasten.',3.5)});
  for(const o of LOOT(v))if(!s.leer.has(o.id)&&bei(o.x,o.z,1.7))return A(`${o.n} (${eur(o.w*(1+.15*v.n))})`,o.t,()=>{s.leer.add(o.id);beute+=Math.round(o.w*(1+.15*v.n)/10)*10;woher=v;G.ton?.klick();if(s.leer.size==4)sag('Alles eingepackt','Jetzt ungesehen verschwinden.',2.6)});return null});
// ---------- Zeichnen ----------
const m0=M4.id(),N={},netz=(E,n,f)=>N[n]??=(()=>{const b=new MB();f(b);return E.mesh(b)})();
for(const v of VILLEN)Object.defineProperty(v,'l',{value:{get x(){return v.x},get z(){return v.z},r:150,zeichne(E){if(!v.fertig)return;const s=v.st,set=(m,x,y,z,ry=0,rx=0,...c)=>{const[a,b]=welt(v,x,z);M4.trs(m0,a,y,b,v.h+ry,rx);E.add(m,m0,...c)},cam=G.cam,d=hyp(v.x-cam.x,v.z-cam.z);
  for(const k of[1,-1])set(netz(E,'tuer'+k,b=>{b.box(-k*.65,1.5,0,1.27,2.95,.1,'#3a2114',0,{ch:.02});for(const y of[.8,2.1])b.box(-k*.65,y,0,.85,1,.13,'#4c2d1b',0,{ch:.03});b.box(-k*1.13,1.35,0,.05,.6,.24,'#d8b04a',M.METALL)}),-3+k*1.3,G0,v.f-.15,k*s.ta*1.45);
  for(let i=0;i<3;i++)set(netz(E,'tor',b=>{b.box(0,-.32,0,3.16,.62,.08,'#2b2f35').box(0,-1.86,0,3.16,1.86,.08,'#2b2f35');for(const x of[-1.5,-.5,.5,1.5])b.box(x,-.78,0,.12,.34,.08,'#2b2f35');for(let j=0;j<4;j++)b.box(0,-1.15-j*.45,.05,3.05,.025,.02,'#5a6068');b.box(0,-2.72,.05,3.1,.06,.03,'#d8b04a',M.METALL)}),13.6+i*3.8,G0+2.8,-7.12,0,s.tor*1.5);
  if(d>75)return;
  for(const o of LOOT(v)){if(s.leer.has(o.id))continue;const[x,z]=[o.x-3,o.z+v.mz];if(o.id=='bild')set(netz(E,'bild',b=>{b.box(0,0,0,2.4,1.7,.09,'#d8b04a',M.METALL).box(0,0,.05,2.1,1.4,.04,'#1f3a5a').cyl(.5,.3,.08,.26,.26,.02,'#ffd86a',0,16,'z').box(-.3,-.4,.08,1.5,.5,.02,'#d86a3a').box(.2,-.15,.085,.9,.2,.02,'#f0c8a0')}),x,2.1,z-.72);
    else if(o.id=='figur')set(netz(E,'figur',b=>b.cyl(0,.1,0,.2,.24,.2,'#d8b04a',M.METALL,14).ball(0,.55,0,.16,.36,.16,'#e8c050',M.METALL,12).ball(0,1.02,0,.13,.15,.13,'#e8c050',M.METALL,12).box(.2,.72,0,.4,.07,.07,'#e8c050',M.METALL,{rz:.7}).box(-.2,.72,0,.4,.07,.07,'#e8c050',M.METALL,{rz:-.7})),x,1.12,z,G.t*.3);
    else if(o.id=='schmuck')set(netz(E,'schmuck',b=>{for(let i=0;i<7;i++)b.ball(-.4+i*.13,.04+(i%2)*.03,(i%3-1)*.1,.05,.05,.05,['#e8f8ff','#ff4a7a','#5ae0a0','#ffd86a'][i%4],M.LEUCHT,7)}),x,1.12,z)}
  const an=mitStrom(v);set(netz(E,'led'+(an?s.uhr?2:s.ent?1:0:3),b=>b.box(0,0,0,.2,.1,.03,an?s.uhr?'#ffb02a':s.ent?'#4ae07a':'#ff3a3a':'#30343a',an?M.LEUCHT:0)),-3+2.3,1.72,v.mz+v.Z-.38,Math.PI);
  for(const c of KAM(v)){const h=kamH(c);set(netz(E,'kam',b=>b.box(0,0,.12,.16,.16,.42,'#e8e8e4',0,{ch:.03}).cyl(0,0,.36,.06,.06,.06,'#111418',M.LACK,10,'z').box(0,.14,-.02,.05,.2,.05,'#8a9096')),c.x,c.y,c.z,h);if(!an)continue;const[a,b]=welt(v,c.x,c.z);E.part(a+Math.sin(h+v.h)*.4,c.y+.05,b+Math.cos(h+v.h)*.4,.16,1,.15,.12,.9,1);
    if(imHaus(v,...lokal(v,G.me))!=!!c.innen)continue;const y=G0+.12;for(const q of[-.44,.44])for(let i=2;i<=8;i++){const w=h+v.h+q,r=c.r*i/8;E.part(a+Math.sin(w)*r,y,b+Math.cos(w)*r,.2,1,.22,.16,.5,1)}for(let i=-3;i<=3;i++){const w=h+v.h+i*.147;E.part(a+Math.sin(w)*c.r,y,b+Math.cos(w)*c.r,.2,1,.22,.16,.5,1)}}
  if(an)SCHR.forEach((q,i)=>{if(schrAn(i))set(netz(E,'schr',b=>{for(let j=0;j<5;j++)b.box(0,.35+j*.55,0,.025,.025,2.1,'#ff2a2a',M.LEUCHT)}),q.x-3,G0,(q.z||0)+v.mz)});
  for(const p of s.P||[])if(!p.tot&&!(p.boese>G.t)){const w=p.h;if(nacht())E.light(p.x+Math.sin(w)*4,.9,p.z+Math.cos(w)*4,6,1.5,1.4,1.1);for(const q of[-.5,.5])for(let i=2;i<6;i++)E.part(p.x+Math.sin(w+q)*i*1.5,p.y+.1,p.z+Math.cos(w+q)*i*1.5,.15,1,.8,.25,.32,1)}}}}),LEBEN.push(v.l);
export {KAM,WEGE,SCHR};
