// Einsätze für alle (auch im Kindermodus): Feuerwehr, Eiswagen, entlaufene Tiere, Sternenjagd. Startschilder in vielen Städten.
import {G,hyp,cl} from './state.js';
import {MB,M4,MAT as M} from './engine.js';
import {worte,CARS} from './models.js';
import {W,EXTRA,boden,hoehe,nah,aussen} from './world.js';
import {VORORTE,vmx,vmz,vkx,vkz,zelle} from './land.js';
import {LADENORTE} from './laeden.js';
import {LEBEN,ANGEBOTE} from './neuleben.js';
import {gehweg} from './westaktiv.js';
import {starte,pause,strasse} from './neuauftrag.js';
import {neuerPed} from './ki.js';
import {FREIZEIT} from './freizeitorte.js';
import {malTier,TIERE} from './tiere.js';
const zu=o=>hyp(o.x-G.me.x,o.z-G.me.z),sag=(a,b,s=3)=>G.hud.meldung(a,b,s),ziel=(p,r=4)=>{G.ziel={x:p.x,z:p.z,r}},wahl=(L,n)=>{const A=[...L],o=[];while(A.length&&o.length<n)o.push(A.splice(Math.random()*A.length|0,1)[0]);return o},ort=n=>VORORTE.find(v=>v.n==n);
const nahSt=n=>LADENORTE.filter(l=>l.ort==n).concat(LADENORTE.filter(l=>{const v=ort(n);return l.ort!=n&&hyp(l.x-v.x,l.z-v.z)<900}));
// ---------- Feuerwehr ----------
const brand=(l,i)=>({a:'eigen',p:l,f:1,t:`Brand ${i+1} von 3: ${l.n}`,info:s=>s.nass?`Wasser marsch! Noch ${Math.ceil(s.f*100)} %`:`${s.t}. Halt mit dem Löschzug davor`,
  tick(dt,s,j,weiter){const c=j.wg,d=hyp(c.x-l.x,c.z-l.z);if(G.me.car!=c){ziel(c,3);s.nass=0;return}ziel(l,16);if(!c.siren&&!s.an&&d>30){c.siren=1;s.an=1}s.nass=d<19&&hyp(c.vx,c.vz)<1.2;if(s.nass){s.f-=dt/6.5;if(s.f<=0){s.f=0;sag('Gelöscht!',l.n+' ist gerettet.',2.5);G.ton?.tor();weiter()}}}});
LEBEN.push({x:0,z:0,r:1e9,immer:()=>G.job?.S,zeichne(E){const j=G.job,s=j?.S?.[j.i];if(!s)return;
  if(s.f>0&&s.p){const l=s.p,S=Math.sin(l.h),K=Math.cos(l.h);if(hyp(l.x-G.cam.x,l.z-G.cam.z)<220){for(let i=0;i<7;i++){const a=(Math.random()-.5)*12,y=Math.random()*2.4+4,k=s.f*(.6+Math.random()*.7);E.part(l.x+K*a+S*.5,y,l.z-S*a+K*.5,1.5*k,1,.45+Math.random()*.3,.1,.85,1);E.part(l.x+K*a,y+2+Math.random()*4,l.z-S*a,2.2*k,.16,.15,.15,.4,0)}E.light(l.x+S*2,5.5,l.z+K*2,26,4*s.f,1.8*s.f,.4*s.f)}
    if(s.nass&&j.wg){const c=j.wg,y0=c.y+3,tx=l.x+Math.sin(G.t*2)*K*4,tz=l.z-Math.sin(G.t*2)*S*4;for(let i=0;i<26;i++){const t=(i+G.t*18%1)/26;E.part(c.x+(tx-c.x)*t,y0+(5-y0)*t+Math.sin(t*Math.PI)*2.6,c.z+(tz-c.z)*t,.35+t*.7,.7,.88,1,.6,0)}}}
  if(s.sterne){const n=netz(E);for(const q of s.sterne)if(!q.weg&&hyp(q.x-G.cam.x,q.z-G.cam.z)<260){M4.trs(m0,q.x,q.y+1.3+Math.sin(G.t*2+q.x)*.18,q.z,G.t*1.8,0,0,1.25);E.add(n,m0);if(Math.random()<.12)E.part(q.x+Math.random()-.5,q.y+1+Math.random(),q.z,.12,1,.9,.4,.9,2)}}
  if(s.tier)malTier(E,s.tier)}});
const m0=M4.id();let sn=null;const netz=E=>sn??=(()=>{const b=new MB();for(const z of[1,-1])for(let i=0;i<5;i++){const a=i*1.2566,P=(w,r)=>[Math.sin(w)*r,Math.cos(w)*r,z*.06];b.poly(z>0?[[0,0,.2],P(a+.628,.24),P(a,.58),P(a-.628,.24)]:[[0,0,-.2],P(a-.628,.24),P(a,.58),P(a+.628,.24)],'#ffd21a',M.LEUCHT)}return E.mesh(b)})();
// ---------- Eiswagen ----------
const halt=(p,i,n)=>({a:'eigen',p,t:`Halt ${i+1} von ${n}: Fahr zu den Kindern`,info:s=>s.P&&s.zeit>0?`Eis verteilen, noch ${s.P.filter(q=>!q.satt).length}`:s.t,weg(s){for(const q of s.P||[]){q.fest=0;q.st='geh'}},
  tick(dt,s,j,weiter){const c=j.wg;if(G.me.car!=c){ziel(c,3);return}ziel(p,8);const d=hyp(c.x-p.x,c.z-p.z);if(!s.P&&d<110)s.P=Array.from({length:3+i%3},(_,k)=>{const a=k*1.3+.4,g=platz(p.x+Math.sin(a)*4,p.z+Math.cos(a)*4),q=neuerPed({typ:'zivil',seed:(p.x*7+k*131|0)&9999,x:g.x,z:g.z,y:boden(g.x,g.z),h:a+Math.PI,extra:{fest:1,lokal:1,st:'wache',px:g.x,pz:g.z,ph:a+Math.PI}});return q});
    if(s.P&&d<13&&hyp(c.vx,c.vz)<1){s.zeit=(s.zeit??1.1);if((s.zeit-=dt)<=0){s.zeit=1.1;const q=s.P.find(q=>!q.satt);if(q){q.satt=1;q.pose='hand';const g=20+(Math.random()*3|0)*5;G.geld(g);s.kl=1;G.ton?.klingel(c.x,c.z);if(G.E?.part)for(let i=0;i<6;i++)G.E.part(q.x,q.y+1.9+i*.06,q.z,.14,1,.5+i*.08,.7,.9,2)}else{sag('Alle versorgt!','Weiter zum nächsten Halt.',2);weiter()}}}}});
const platz=(x,z)=>{for(let i=0;i<60;i++){const a=i*2.4,d=Math.sqrt(i)*.9,X=x+Math.sin(a)*d,Z=z+Math.cos(a)*d;if(!nah(X,Z).some(c=>X>c.x0-.6&&X<c.x1+.6&&Z>c.z0-.6&&Z<c.z1+.6&&c.y1>.4&&c.y0<2))return{x:X,z:Z}}return{x,z}};
// ---------- Entlaufene Tiere ----------
const such=(k,q,i)=>{const p=platz(q.x+Math.sin(q.h)*2.2+Math.cos(q.h)*(i-1)*6,q.z+Math.cos(q.h)*2.2-Math.sin(q.h)*(i-1)*6),t={k,x:p.x,z:p.z,y:.15,h:i*2,v:0,g:0};return{a:'eigen',p,tier:t,t:`${TIERE[k].n} Nummer ${i+1} von 3 suchen`,
  tick(dt,s){const d=zu(t);t.y=hoehe(t.x,t.z,boden(t.x,t.z)+.8);ziel(d>45?{x:p.x+Math.sin(i*5)*14,z:p.z+Math.cos(i*5)*14}:t,d>45?22:2);if(!s.lauf&&d<8&&!s.weg2&&Math.random()<dt*.6){s.lauf=1.1;s.weg2=1}if(s.lauf>0){s.lauf-=dt;const a=Math.atan2(t.x-G.me.x,t.z-G.me.z),X=t.x+Math.sin(a)*3.4*dt,Z=t.z+Math.cos(a)*3.4*dt;if(!nah(X,Z).some(c=>X>c.x0-.4&&X<c.x1+.4&&Z>c.z0-.4&&Z<c.z1+.4&&c.y1>.4)){t.x=X;t.z=Z}t.h=a;t.v=3.4;t.g+=dt*18}else t.v=0},
  ang(s,j,weiter){return!G.me.car&&zu(t)<1.9?{t:TIERE[k].n+' einfangen',halt:.7,kinder:true,f(){G.ton?.tor();sag('Hab dich!',TIERE[k].n+' ist in Sicherheit.',2);weiter()}}:null}}};
// ---------- Sternenjagd ----------
const jagd=n=>{const v=ort(n),L=[];for(let j=0;j<v.nj;j++)for(let i=0;i<v.ni;i++)if(zelle(v,i,j)){L.push({x:vkx(v,i),z:vmz(v,j)},{x:vmx(v,i),z:vkz(v,j)})}const S=wahl(L,12).map(q=>({...q,y:.1}));let r=100;return{a:'eigen',sterne:S,zeit:0,t:'Sammle alle Sterne',info:s=>`${S.filter(q=>q.weg).length} von ${S.length} Sternen, noch ${Math.max(0,Math.ceil(r))} s`,tick(dt,s,j,weiter,aus){if(s.bonus){r+=s.bonus;s.bonus=0}if((r-=dt)<=0){const n=S.filter(q=>q.weg).length;G.geld(n*20);aus(`${n} Sterne, dafür gibt es ${n*20} $.`);return}let b=null,bd=1e9;for(const q of S)if(!q.weg){const d=zu(q);if(d<(G.me.car?4.2:2)){q.weg=1;r+=5;G.ton?.tor();continue}if(d<bd){bd=d;b=q}}if(b)ziel(b,3);else{G.me.stat.jagd=(G.me.stat.jagd||0)+1;weiter()}}}};
// ---------- Startplätze ----------
const E1=(art,n,k,b,x)=>({o:'e'+art+n.replace(/\W/g,''),typ:art,ort:[n,k],kinder:true,b,...x});
export const EINSATZ=[];
for(const[n,k]of[['Marienthal',6],['Neustadt',8],['Kronhafen',12],['Falkenstadt',14],['Palmera',10],['Dorado',16],['San Isidro',3],['Steinach',4]])EINSATZ.push(E1('feuer',n,k,'Drei Brände in der Stadt. Fahr mit dem Löschzug hin und halt davor, der Rest geht von selbst.',{n:'Feuerwehr '+n,kind:'feuerwehr',geld:1400,art:'feuerwehr',S:()=>wahl(nahSt(n),3).map(brand),ende:'Die ganze Stadt sagt Danke.'}));
for(const[n,k]of[['Sonnenstrand',1],['Marienthal',10],['Neustadt',15],['Sandbucht',2],['Palmera',20],['Costa Brisa',2],['Dorado Sur',5],['Falkenau',6],['Punta Arena',3]])EINSATZ.push(E1('eis',n,k,'Fahr den Eiswagen zu den wartenden Kindern. Jedes Eis bringt Trinkgeld.',{n:'Eiswagen '+n,kind:'eiswagen',geld:500,art:'eisw',S:()=>[0,1,2,3].map(i=>halt(strasse(n),i,4)),ende:'Alles ausverkauft!'}));
for(const[n,k]of[['Marienthal',14],['Altenburg',2],['Kronhafen',22],['Falkenstadt',30],['Palmera',26],['Dorado',30],['Nordlicht',5],['San Isidro',9],['Birkensee',2],['Villa Verde',3]])EINSATZ.push(E1('tier',n,k,'Drei Tiere sind ausgebüxt. Such sie, schleich dich an und bring sie heim.',{n:'Tierrettung '+n,geld:900,art:'tierr',S:()=>{const v=ort(n),A=wahl(Object.keys(TIERE).filter(k=>k!='papagei'),3);return wahl(nahSt(n),3).map((q,i)=>such(A[i],q,i))},ende:'Alle wieder zu Hause.'}));
for(const[n,k]of[['Marienthal',18],['Neustadt',20],['Kronhafen',30],['Falkenstadt',44],['Palmera',34],['Dorado',44],['Dorado Norte',10],['Palmera Sur',8],['Falkenau',11],['San Isidro',13]])EINSATZ.push(E1('stern',n,k,'Zwölf Sterne schweben in den Straßen. Zu Fuß oder mit dem Auto, jeder Stern gibt fünf Sekunden dazu.',{n:'Sternenjagd '+n,geld:800,art:'sternj',S:()=>[jagd(n)],ende:'Alle Sterne eingesammelt!'}));
const FARBE={feuer:'#d8281e',eis:'#f08ab0',tier:'#3f9a5a',stern:'#e8b020'},KURZ={feuer:'FEUERWEHR',eis:'EISWAGEN',tier:'TIERRETTUNG',stern:'STERNENJAGD'};
for(const o of EINSATZ)FREIZEIT.push({q:o,o:o.o,n:o.n,art:o.art,d:o.b,kinder:true});
EXTRA.push(E=>{const B=new Map();for(const o of EINSATZ){const p=gehweg(o.ort[0],0,0,0),v=ort(o.ort[0]),L=[];for(let j=0;j<v.nj;j++)for(let i=0;i<v.ni;i++)if(zelle(v,i,j))L.push([i,j]);const[i,j]=L[o.ort[1]%L.length],q=gehweg(o.ort[0],i,j,1,8);W.orte[o.o]={x:q.x,z:q.z};let b=B.get(v.id);if(!b)B.set(v.id,b=new MB());
    b.at(q.x+1.2,0,q.z,Math.PI/2,()=>{b.box(0,.25,0,.6,.2,.6,'#5a5e64').cyl(0,1.4,0,.06,.06,2.4,'#e8e4da',M.METALL,8).box(0,2.45,0,1.9,.62,.12,FARBE[o.typ],0,{ch:.05});for(const s of[1,-1])worte(b,KURZ[o.typ],0,2.45,s*.075,.3,'#ffffff',{ry:s>0?0:Math.PI,licht:1,max:1.7});b.ball(0,2.95,0,.17,.17,.17,FARBE[o.typ],M.LEUCHT,10)})}for(const b of B.values())E.mesh(b,{stat:1})});
ANGEBOTE.push(()=>{const m=G.me,c=m.car;if(G.job||m.tot||m.fahrt||(c?hyp(c.vx,c.vz):m.v)>4)return null;for(const o of EINSATZ){const p=W.orte[o.o];if(p&&zu(p)<(c?5.5:2.4)){if(pause[o.o]>G.t)return{t:o.n+': gleich wieder',kinder:true,f(){}};return{t:o.n+' starten',kinder:true,j:c?1:0,f(){pause[o.o]=G.t+90;starte(o,p)}}}}return null});
