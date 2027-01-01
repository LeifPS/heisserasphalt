// Multiplayer. Jedes Auto und jede Figur hat genau einen Besitzer, der sie simuliert und 10x pro Sekunde verschickt.
// Der Server (src/raum.js) verteilt nur, vergibt Nummern und entscheidet, wer ein fremdes Auto bekommt.
import {G,rnd,dist,look,hyp,wd,lerp} from './state.js';
import {neuesAuto,KIND,schaden,boomFX,funken} from './physik.js';
import {neuerPed} from './ki.js';
import {WFOLGE,CARS} from './models.js';
import {sauberZub} from './zubehoer.js';
import {delle,zerfetzt} from './schaeden.js';
// Absender stempeln jeden Stand mit ihrer Uhr. Der Empfänger zeigt alles ein kleines Stück in der Vergangenheit und fährt zwischen zwei
// echten Ständen, statt zu raten. Die Verzögerung richtet sich nach der Schwankung der Leitung (0,1 bis 0,35 s).
export const uhrN=()=>G.testStop&&!G.testNetz?G.t:performance.now()/1000;
export const merkeZeit=(s,z)=>{const d=uhrN()-z;if(s.off==null||Math.abs(d-s.off)>5){s.off=d;s.jit=.04}else if(d<s.off)s.off=d;else s.off+=(d-s.off)*.003;s.jit=Math.max((s.jit||0)*.985,Math.min(.3,d-s.off))};
export const rein1=(q,o)=>{const l=q[q.length-1];if(l&&o.t<=l.t)return;if(l&&o.t-l.t>1.2)q.length=0;q.push(o);if(q.length>14)q.shift()};
export function lage(q,rt){let i=q.length-1;const l=q[i];if(rt>=l.t){const e=Math.min(rt-l.t,.3);return{...l,x:l.x+(l.vx||0)*e,z:l.z+(l.vz||0)*e,h:l.h+(l.w||0)*e}}if(rt<=q[0].t)return q[0];while(i&&q[i].t>rt)i--;const a=q[i],b=q[i+1],T=b.t-a.t,u=(rt-a.t)/T,L=k=>a[k]+(b[k]-a[k])*u,u2=u*u,u3=u2*u,H=(p,v)=>T>.6?L(p):(2*u3-3*u2+1)*a[p]+(u3-2*u2+u)*T*(a[v]||0)+(3*u2-2*u3)*b[p]+(u3-u2)*T*(b[v]||0);
  return{x:H('x','vx'),z:H('z','vz'),y:L('y'),h:a.h+wd(a.h,b.h)*u,vx:L('vx'),vz:L('vz'),w:b.w||0,st:b.st||0,v:L('v')}}
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;
const TYP=['zivil','cop','swat','verk','gang'],ST=['geh','flucht','hoch','kampf','cop','warten','tot','laden'],POSE=[0,'ziel','hand'];
export function verbinde(raum,name){return new Promise((ok,nein)=>{let ws,fertig=false;try{ws=new WebSocket(`${location.protocol=='https:'?'wss':'ws'}://${location.host}/ws/${encodeURIComponent(raum)}?name=${encodeURIComponent(name)}`)}catch(e){return nein(e)}
  const to=setTimeout(()=>{if(!fertig){try{ws.close()}catch{}nein(new Error('Zeit abgelaufen'))}},6000);
  const N={ws,ping:0,ev(o){if('to'in o&&o.to==null)return;if(ws.readyState==1&&(G.spieler.size||o.k=='spot')&&(o.to===undefined||o.to!=G.pid))ws.send(JSON.stringify({t:'e',...o}))},nimm(id){ws.send(JSON.stringify({t:'nimm',id}))},zu(){N.aus=true;ws.close()},raum};
  ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}
    if(m.t=='hallo'){fertig=true;clearTimeout(to);G.pid=m.id;G.uhrD=m.zeit-performance.now()/1000;G.solo=false;for(const s of m.weg||[])G.taken.set(s,G.t);for(const s of m.spieler)neuerMit(s);N.raum=m.raum;ok(N)}
    else if(m.t=='voll'){fertig=true;clearTimeout(to);nein(new Error('voll'))}else empfange(m,N)};
  ws.onerror=()=>{};ws.onclose=()=>{clearTimeout(to);if(!fertig)return nein(new Error('keine Verbindung'));if(!N.aus){G.netz=null;G.solo=true;for(const s of G.spieler.keys())weg(s);G.hud?.meldung('Verbindung unterbrochen','Ich verbinde dich gleich wieder. Du kannst weiterfahren.',4);nochmal(N.raum,name,0)}}})}
// Nach einem Abbruch (z. B. Update auf dem Server) von selbst zurück in denselben Raum
function nochmal(raum,name,n){if(n>14)return G.hud?.meldung('Keine Verbindung','Du spielst allein weiter. Neu laden verbindet dich wieder.',6);setTimeout(async()=>{try{const N=await verbinde(raum,name);G.netz=N;for(const c of G.cars.values())if(c.own)c.owner=G.pid;for(const p of G.peds.values())if(p.own)p.owner=G.pid;G.zeigLook?.();G.hud?.meldung('Wieder verbunden',`Raum „${N.raum}“`,2.5)}catch{nochmal(raum,name,n+1)}},Math.min(8000,700*1.5**n)+rnd(600))}
function neuerMit(s){if(s.id==G.pid)return;G.spieler.set(s.id,{id:s.id,name:s.name,x:0,y:0,z:0,h:0,v:0,gang:0,tot:0,fall:0,n:null,k:look(s.id*37+11),farbe:FARB[s.id%FARB.length],waffe:'faust',hp:100,sterne:0,car:null});G.hud?.liste()}
const FARB=['#45e0c0','#ff7ab0','#7ab8ff','#ffd24a','#b98aff','#8be05a','#ff9a4a','#ff5a5a'];
function weg(id){G.spieler.delete(id);for(const[k,c]of G.cars)if(!c.own&&!c.frei&&c.owner==id)G.cars.delete(k);for(const[k,p]of G.peds)if(!p.own&&p.owner==id)G.peds.delete(k);G.hud?.liste()}
function empfange(m,N){const me=G.me;
  if(m.t=='s'){const s=G.spieler.get(m.von);if(!s)return;const a=m.m,zt=Number.isFinite(m.z)?m.z:uhrN();merkeZeit(s,zt);if(a){rein1(s.q??=[],{t:zt,x:a[0],y:a[1],z:a[2],h:a[3],v:a[5]});s.n=1;if(!s.da){s.da=1;s.x=a[0];s.y=a[1];s.z=a[2]}s.nick=a[4];const f=a[6];const t=f&1;if(t&&!s.tot)s.tot=G.t;if(!t)s.tot=0;s.zielt=f&2;s.liegt=f&4;s.luft=f&8;if(f&16)s.schlagT=G.t;s.waffe=Number.isInteger(a[7])&&WFOLGE[a[7]]||'faust';s.car=a[8]||null;s.zug=a[12]||0;if(!s.zug)s.zq=null;s.hp=a[9];if(s.sterne!=a[10]||s.geld!=a[11]){s.sterne=a[10];s.geld=a[11];G.hud?.liste()}s.t=G.t}
    for(const c of m.c||[]){let k=G.cars.get(c[0]);if(k&&k.own&&!k.frei){if(k.drv?.t=='me'||me?.steigt?.c==k||m.von>G.pid)continue;k.own=false;k.ai=null}const kind=KIND[c[1]];if(!kind)continue;if(!k||k.kind!=kind){if(k)G.cars.delete(c[0]);k=neuesAuto({id:c[0],kind,color:CARS[kind].f[c[2]]||CARS[kind].f[0],x:c[3],z:c[4],h:c[5],own:false,owner:m.von})}if(k.frei)k.frei=false;k.own=false;k.owner=m.von;k.nT=G.t;if(k.nVon!=m.von){k.nVon=m.von;k.q2=[]}rein1(k.q2??=[],{t:zt,x:c[3],z:c[4],h:c[5],vx:c[6],vz:c[7],w:c[8],st:c[9],y:c[14]??0,v:0});k.n=1;k.zuVon=c[10]&128?m.von:0;const f=c[10];k.lights=f&1;k.brake=f&2;k.siren=f&4;k.blink=(f&96)==96?2:f&32?1:f&64?-1:0;if(f&8&&!k.wreck){k.wreck=1;k.wT=G.t;zerfetzt(k)}k.doorL=f&16?1.1:k.doorL;k.hp=c[11]/100*k.max;k.drv=c[12]?{t:['','npc','cop','rp'][c[12]],seed:c[13]}:null;if(c[15]!=null)k.aim=c[15]}
    for(const q of m.p||[]){let p=G.peds.get(q[0]);if(p?.own){if(p.id[0]!='L'||m.von>G.pid)continue;p.own=false;p.lokal=0}if(!p)p=neuerPed({id:q[0],seed:q[1],typ:TYP[q[2]],x:q[3],z:q[4],h:q[5],own:false,owner:m.von});p.owner=m.von;p.nT=G.t;p.n={x:q[3],z:q[4],h:q[5],v:q[6]};p.st=ST[q[7]];if(p.st=='tot'&&!p.tot){p.tot=G.t;if(G.t-(p.meinT??-99)<2)G.mord(p)}p.liegt=q[8]&4?G.t+.3:0;p.pose=POSE[q[8]&3];p.waffe=q[9]>0?WFOLGE[q[9]]:null}}
  else if(m.t=='e')ereignis(m);
  else if(m.t=='rein'){neuerMit(m);G.zeigLook?.();G.hud?.nachricht(`${m.name} ist jetzt in der Stadt`)}
  else if(m.t=='raus'){const s=G.spieler.get(m.id);weg(m.id);if(s)G.hud?.nachricht(`${s.name} hat die Stadt verlassen`)}
  else if(m.t=='gehoert'){const c=G.cars.get(m.id);if(m.wer==G.pid)G.nimmAntwort(m.id,true);else if(c){if(me.steigt?.c==c){me.steigt=null;me.sitz=0;c.gesperrt=0}const war=c.own&&!c.frei,ich=me.car==c;if(ich)G.rausgeworfen();if(war||c.frei){c.own=false;c.frei=false;c.ai=null;c.owner=m.wer;c.nT=G.t+1;c.n=0;c.q2=[];if(c.drv?.t!='rp')c.drv=null}}}
  else if(m.t=='nein')G.nimmAntwort(m.id,false);
}
const NUR_ICH=new Set(['hit','vhit','phit']);
function ereignis(m){const s=G.spieler.get(m.von),me=G.me;if(!s||(m.to!=null||NUR_ICH.has(m.k))&&m.to!==G.pid)return;if(document.hidden&&(m.k=='schuss'||m.k=='boom'))return;
  if(m.k=='hit'&&G.famMit?.(m.von))return; // in der Familie tut man sich nichts
  if(m.k=='schuss'){const a=m.a;if(!Array.isArray(a))return;G.spurSchuss(...a);if(m.v)G.wurfNetz?.(m);if(m.w)G.ton?.schuss(m.w,a[0],a[2]);if(s)s.schussT=G.t}
  else if(m.k=='boom'){boomFX(+m.x,+m.y,+m.z,Math.min(12,+m.r||6));G.wurfBoom?.(+m.x,+m.z)}
  else if(m.k=='hit'){if(me.tot)return;const d=Math.min(160,+m.d||0);G.schlaeger=m.von;G.ichSchaden(d*(me.car?.5:1),s?.name||'Mitspieler',m.von);if(!me.tot&&m.w=='boom')me.liegt=G.t+1;if(!me.tot&&m.w=='taeuber'&&!me.car)me.liegt=G.t+2.5}
  else if(m.k=='vhit'){const c=G.cars.get(m.id);if(c?.own){schaden(c,Math.min(400,+m.d||0),null);if(m.emp>0)G.lahm?.(c,Math.min(10,+m.emp))}}
  else if(m.k=='phit'){const p=G.peds.get(m.id);if(p?.own&&m.s>0)G.schlafe?.(p,Math.min(12,+m.s));else if(p?.own)G.pedSchaden(p,Math.min(400,+m.d||0),'mp'+m.von,+m.kx||0,+m.kz||0)}
  else if(m.k=='spot'){G.taken.set(m.s,G.t);const c=G.cars.get('k'+m.s);if(c?.own&&!c.frei&&m.von<G.pid&&!m.alt){if(me.car==c)G.rausgeworfen();if(me.steigt?.c==c){me.steigt=null;me.sitz=0}c.gesperrt=0;c.frei=true}if(c?.frei){c.frei=false;c.own=false;c.owner=m.von;c.nT=G.t+1;c.n=0;c.q2=[]}}
  else if(m.k=='tot'){if(s){s.tot=G.t;if(m.by==G.pid&&m.by){G.geld(120);G.hud?.meldung(`${s.name} ausgeschaltet`,'+120 $',2.5);G.verbrechen(40,'Mord',2)}else G.hud?.nachricht(`${s.name} wurde ausgeknockt`)}}
  else if(m.k=='look'){if(s&&m.l&&typeof m.l=='object'){const k={};for(const f of['haut','oben','unten'])k[f]=/^#[0-9a-f]{6}$/i.test(m.l[f])?m.l[f]:'#888888';k.kopf=Math.min(11,Math.max(0,m.l.kopf|0));k.rumpf=Math.min(6,Math.max(0,m.l.rumpf|0));if(typeof m.l.tier=='string'&&/^[a-z0-9]{2,12}$/.test(m.l.tier))k.tier=m.l.tier;const z=sauberZub(m.l.zub);if(z)k.zub=z;s.k=k}}
  else if(m.k=='delle'){const c=G.cars.get(m.id),v=m.v;if(c&&!c.own&&Array.isArray(v)&&v.length==5&&v.every(Number.isFinite))delle(c,v[0],v[1],v[2],Math.min(.7,Math.max(0,v[3])),Math.min(1.7,Math.max(.2,v[4])),false)}
  else if(m.k=='coup')G.coupEv?.(m);
  else if(m.k=='tu')G.tuEv?.(m);
  else if(m.k=='mp')G.mpEv?.(m,s);
  else if(m.k=='mit')G.mitEv?.(m,s);
  else if(m.k=='haus')G.hausEv?.(m,s);
  else if(m.k=='fam')G.famEv?.(m,s);
  else if(m.k=='hupe'){if(s)G.ton?.hupe(s.x,s.z)}
}
let sT=0,tick=0,schl=0,spT=0;
// Eigenes Auto und eigene Figur 15x pro Sekunde, Verkehr halb so oft, Passanten noch seltener
export function sende(dt){const N=G.netz;if(!N||N.ws.readyState!=1)return;spT-=dt;if(spT<0){spT=45;for(const c of G.cars.values())if(c.own&&!c.frei&&c.spot!=null){G.taken.set(c.spot,G.t);N.ev({k:'spot',s:c.spot,alt:1})}}sT-=dt;if(sT>0)return;const m=G.me;if(!G.spieler.size){sT=1;if(++tick%20==0)N.ws.send('{"t":"p"}');return}sT=Math.max(-.03,sT)+.066;
  if(N.ws.bufferedAmount>6000)return; // Leitung staut sich: lieber einen Stand auslassen als immer weiter hinterherhinken
  tick++;const nah2=(x,z)=>{let d=1e9;for(const s of G.spieler.values())d=Math.min(d,hyp(s.x-x,s.z-z));return d};
  const f=(m.tot?1:0)|(G.zielt?2:0)|(m.liegt>G.t?4:0)|(m.luft?8:0)|(m.schlagT&&m.schlagT!=schl?16:0);schl=m.schlagT;
  const o={t:'s',z:+uhrN().toFixed(3),m:[r2(m.x),m.fahrt?-20:r2(m.y),r2(m.z),r2(m.h),r2(G.cam.pitch),r1(m.v||0),f,WFOLGE.indexOf(m.waffe),m.car?m.car.id:0,Math.round(m.hp),G.sterne,m.geld,m.zugCode||0],c:[],p:[]};
  const auto=c=>{const d=c.drv,dt2=d?{npc:1,cop:2,me:3}[d.t]||0:0;const a=[c.id,KIND.indexOf(c.kind),Math.max(0,CARS[c.kind].f.indexOf(c.color)),r2(c.x),r2(c.z),r2(c.h),r1(c.vx),r1(c.vz),r2(c.w),r2(c.steer),(c.lights?1:0)|(c.brake?2:0)|(c.siren?4:0)|(c.wreck?8:0)|(c.doorL>.5?16:0)|(c.blink==1||c.blink==2?32:0)|(c.blink==-1||c.blink==2?64:0)|(c.eigen?128:0),Math.round(c.hp/c.max*100),dt2,d?.seed??0];if(CARS[c.kind].flug)a.push(r1(c.y));else if(c.kind=='panzer')a.push(0,r2(c.aim));o.c.push(a)};
  if(m.car&&m.car.own)auto(m.car);
  if(!(tick&1)){const L=[];for(const c of G.cars.values()){if(!c.own||c.frei||c==m.car)continue;const ruh=Math.abs(c.vx)+Math.abs(c.vz)<.05;if(ruh&&((tick>>1)+(c.nr??=Math.random()*8|0))%6)continue;const d=nah2(c.x,c.z);if(d<230)L.push([d,c])}L.sort((a,b)=>a[0]-b[0]);for(const[,c]of L.slice(0,40))auto(c)}
  if(tick%3==1){const L=[];for(const p of G.peds.values()){if(!p.own||p.lokal)continue;const d=nah2(p.x,p.z);if(d<100)L.push([d,p])}L.sort((a,b)=>a[0]-b[0]);for(const[,p]of L.slice(0,36))o.p.push([p.id,p.seed,TYP.indexOf(p.typ),r1(p.x),r1(p.z),r1(p.h),r1(p.v||0),p.tot?6:Math.max(0,Math.max(0,ST.indexOf(p.st))),(p.st=='hoch'?2:p.pose=='ziel'?1:0)|(p.liegt>G.t?4:0),p.waffe?WFOLGE.indexOf(p.waffe):0])}
  N.ws.send(JSON.stringify(o))}
// Fremde Autos und Mitspieler einmal pro Bild an ihre Stelle setzen
export function mitspielerSchritt(dt){const jetzt=uhrN();for(const s of G.spieler.values())if(s.off!=null){const D=Math.min(.35,.09+(s.jit||0)*1.15);s.del=s.del==null?D:s.del+(D-s.del)*Math.min(1,dt*(D>s.del?3:.4));s.rt=jetzt-s.off-s.del}
  for(const c of G.cars.values()){if(c.own||c.frei||!c.n||!c.q2?.length)continue;const s=G.spieler.get(c.owner);if(!s?.rt)continue;const p=lage(c.q2,s.rt),k=Math.min(1,dt*16);c.x+=p.vx*dt;c.z+=p.vz*dt;const ex=p.x-c.x,ez=p.z-c.z;if(Math.abs(ex)+Math.abs(ez)>14){c.x=p.x;c.z=p.z;c.h=p.h}else{c.x+=ex*k;c.z+=ez*k;c.h+=wd(c.h,p.h)*k}c.vx=p.vx;c.vz=p.vz;c.w=p.w;c.ny=p.y;c.steer=lerp(c.steer,p.st,Math.min(1,dt*12))}
  for(const s of G.spieler.values()){if(!s.n||!s.q?.length||!s.rt)continue;const c=s.car&&G.cars.get(s.car);if(c&&!s.tot){s.x=c.x;s.y=c.y;s.z=c.z;s.h=c.h;continue}const p=lage(s.q,s.rt),k=Math.min(1,dt*16);if(hyp(p.x-s.x,p.z-s.z)>8){s.x=p.x;s.y=p.y;s.z=p.z}s.x+=(p.x-s.x)*k;s.y+=(p.y-s.y)*k;s.z+=(p.z-s.z)*k;s.h+=wd(s.h,p.h)*k;s.v+=((p.v||0)-s.v)*k;s.gang+=s.v*dt*2.75;s.fall+=((s.tot||s.liegt?1:0)-s.fall)*Math.min(1,dt*8)}}
