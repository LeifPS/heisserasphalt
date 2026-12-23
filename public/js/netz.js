// Multiplayer. Jedes Auto und jede Figur hat genau einen Besitzer, der sie simuliert und 10x pro Sekunde verschickt.
// Der Server (src/raum.js) verteilt nur, vergibt Nummern und entscheidet, wer ein fremdes Auto bekommt.
import {G,rnd,dist,look} from './state.js';
import {neuesAuto,KIND,schaden,boomFX,funken} from './physik.js';
import {neuerPed} from './ki.js';
import {WFOLGE,CARS} from './models.js';
import {delle,zerfetzt} from './schaeden.js';
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;
const TYP=['zivil','cop','swat','verk'],ST=['geh','flucht','hoch','kampf','cop','warten','tot','laden'],POSE=[0,'ziel','hand'];
export function verbinde(raum,name){return new Promise((ok,nein)=>{let ws,fertig=false;try{ws=new WebSocket(`${location.protocol=='https:'?'wss':'ws'}://${location.host}/ws/${encodeURIComponent(raum)}?name=${encodeURIComponent(name)}`)}catch(e){return nein(e)}
  const to=setTimeout(()=>{if(!fertig){try{ws.close()}catch{}nein(new Error('Zeit abgelaufen'))}},6000);
  const N={ws,ping:0,ev(o){if(ws.readyState==1&&(G.spieler.size||o.k=='spot')&&(o.to===undefined||o.to!=G.pid))ws.send(JSON.stringify({t:'e',...o}))},nimm(id){ws.send(JSON.stringify({t:'nimm',id}))},zu(){N.aus=true;ws.close()},raum};
  ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}
    if(m.t=='hallo'){fertig=true;clearTimeout(to);G.pid=m.id;G.uhrD=m.zeit-performance.now()/1000;G.solo=false;for(const s of m.weg||[])G.taken.set(s,G.t);for(const s of m.spieler)neuerMit(s);N.raum=m.raum;ok(N)}
    else if(m.t=='voll'){fertig=true;clearTimeout(to);nein(new Error('voll'))}else empfange(m,N)};
  ws.onerror=()=>{};ws.onclose=()=>{clearTimeout(to);if(!fertig)return nein(new Error('keine Verbindung'));if(!N.aus){G.netz=null;G.solo=true;for(const s of G.spieler.keys())weg(s);G.hud?.meldung('Verbindung getrennt','Du spielst allein weiter. Neu laden zum Verbinden.',6)}}})}
function neuerMit(s){if(s.id==G.pid)return;G.spieler.set(s.id,{id:s.id,name:s.name,x:0,y:0,z:0,h:0,v:0,gang:0,tot:0,fall:0,n:null,k:look(s.id*37+11),farbe:FARB[s.id%FARB.length],waffe:'faust',hp:100,sterne:0,car:null});G.hud?.liste()}
const FARB=['#45e0c0','#ff7ab0','#7ab8ff','#ffd24a','#b98aff','#8be05a','#ff9a4a','#ff5a5a'];
function weg(id){G.spieler.delete(id);for(const[k,c]of G.cars)if(!c.own&&!c.frei&&c.owner==id)G.cars.delete(k);for(const[k,p]of G.peds)if(!p.own&&p.owner==id)G.peds.delete(k);G.hud?.liste()}
function empfange(m,N){const me=G.me;
  if(m.t=='s'){const s=G.spieler.get(m.von);if(!s)return;const a=m.m;if(a){s.n={x:a[0],y:a[1],z:a[2],h:a[3],v:a[5]};if(!s.da){s.da=1;s.x=a[0];s.y=a[1];s.z=a[2]}s.nick=a[4];const f=a[6];const t=f&1;if(t&&!s.tot)s.tot=G.t;if(!t)s.tot=0;s.zielt=f&2;s.liegt=f&4;s.luft=f&8;if(f&16)s.schlagT=G.t;s.waffe=Number.isInteger(a[7])&&WFOLGE[a[7]]||'faust';s.car=a[8]||null;s.hp=a[9];if(s.sterne!=a[10]||s.geld!=a[11]){s.sterne=a[10];s.geld=a[11];G.hud?.liste()}s.t=G.t}
    for(const c of m.c||[]){let k=G.cars.get(c[0]);if(k&&k.own&&!k.frei){if(k.drv?.t=='me'||me?.steigt?.c==k||m.von>G.pid)continue;k.own=false;k.ai=null}const kind=KIND[c[1]];if(!kind)continue;if(!k||k.kind!=kind){if(k)G.cars.delete(c[0]);k=neuesAuto({id:c[0],kind,color:CARS[kind].f[c[2]]||CARS[kind].f[0],x:c[3],z:c[4],h:c[5],own:false,owner:m.von})}if(k.frei)k.frei=false;k.own=false;k.owner=m.von;k.nT=G.t;k.n={x:c[3],z:c[4],h:c[5],vx:c[6],vz:c[7],w:c[8],st:c[9],y:c[14]??0};const f=c[10];k.lights=f&1;k.brake=f&2;k.siren=f&4;k.blink=(f&96)==96?2:f&32?1:f&64?-1:0;if(f&8&&!k.wreck){k.wreck=1;k.wT=G.t;zerfetzt(k)}k.doorL=f&16?1.1:k.doorL;k.hp=c[11]/100*k.max;k.drv=c[12]?{t:['','npc','cop','rp'][c[12]],seed:c[13]}:null;if(c[15]!=null)k.aim=c[15]}
    for(const q of m.p||[]){let p=G.peds.get(q[0]);if(p?.own)continue;if(!p)p=neuerPed({id:q[0],seed:q[1],typ:TYP[q[2]],x:q[3],z:q[4],h:q[5],own:false,owner:m.von});p.owner=m.von;p.nT=G.t;p.n={x:q[3],z:q[4],h:q[5],v:q[6]};p.st=ST[q[7]];if(p.st=='tot'&&!p.tot){p.tot=G.t;if(G.t-(p.meinT??-99)<2)G.mord(p)}p.liegt=q[8]&4?G.t+.3:0;p.pose=POSE[q[8]&3];p.waffe=q[9]>0?WFOLGE[q[9]]:null}}
  else if(m.t=='e')ereignis(m);
  else if(m.t=='rein'){neuerMit(m);G.zeigLook?.();G.hud?.meldung(m.name,'ist jetzt in der Stadt',2.2)}
  else if(m.t=='raus'){const s=G.spieler.get(m.id);weg(m.id);if(s)G.hud?.meldung(s.name,'hat die Stadt verlassen',2.2)}
  else if(m.t=='gehoert'){const c=G.cars.get(m.id);if(m.wer==G.pid)G.nimmAntwort(m.id,true);else if(c){if(me.steigt?.c==c){me.steigt=null;me.sitz=0;c.gesperrt=0}const war=c.own&&!c.frei,ich=me.car==c;if(ich)G.rausgeworfen();if(war||c.frei){c.own=false;c.frei=false;c.ai=null;c.owner=m.wer;c.nT=G.t+1;c.n={x:c.x,z:c.z,h:c.h,vx:0,vz:0,w:0,st:0,y:c.y};if(c.drv?.t!='rp')c.drv=null}}}
  else if(m.t=='nein')G.nimmAntwort(m.id,false);
}
function ereignis(m){const s=G.spieler.get(m.von),me=G.me;if(document.hidden&&(m.k=='schuss'||m.k=='boom'))return;
  if(m.k=='schuss'){const a=m.a;if(!Array.isArray(a))return;G.spurSchuss(...a);if(m.v)G.wurfNetz?.(m);if(m.w)G.ton?.schuss(m.w,a[0],a[2]);if(s)s.schussT=G.t}
  else if(m.k=='boom'){boomFX(+m.x,+m.y,+m.z,Math.min(12,+m.r||6));G.wurfBoom?.(+m.x,+m.z)}
  else if(m.k=='hit'){if(me.tot)return;const d=Math.min(160,+m.d||0);G.schlaeger=m.von;G.ichSchaden(d*(me.car?.5:1),s?.name||'Mitspieler',m.von);if(!me.tot&&m.w=='boom')me.liegt=G.t+1;if(!me.tot&&m.w=='taeuber'&&!me.car)me.liegt=G.t+2.5}
  else if(m.k=='vhit'){const c=G.cars.get(m.id);if(c?.own){schaden(c,Math.min(400,+m.d||0),null);if(m.emp>0)G.lahm?.(c,Math.min(10,+m.emp))}}
  else if(m.k=='phit'){const p=G.peds.get(m.id);if(p?.own&&m.s>0)G.schlafe?.(p,Math.min(12,+m.s));else if(p?.own)G.pedSchaden(p,Math.min(400,+m.d||0),'mp'+m.von,+m.kx||0,+m.kz||0)}
  else if(m.k=='spot'){G.taken.set(m.s,G.t);const c=G.cars.get('k'+m.s);if(c?.own&&!c.frei&&m.von<G.pid&&!m.alt){if(me.car==c)G.rausgeworfen();if(me.steigt?.c==c){me.steigt=null;me.sitz=0}c.gesperrt=0;c.frei=true}if(c?.frei){c.frei=false;c.own=false;c.owner=m.von;c.nT=G.t+1;c.n={x:c.x,z:c.z,h:c.h,vx:0,vz:0,w:0,st:0,y:0}}}
  else if(m.k=='tot'){if(s){s.tot=G.t;if(m.by==G.pid&&m.by){G.geld(120);G.hud?.meldung(`${s.name} ausgeschaltet`,'+120 $',2.5);G.verbrechen(40,'Mord',2)}else G.hud?.meldung(s.name,`wurde ausgeschaltet (${String(m.von2||'')||'Straßenkampf'})`,1.8)}}
  else if(m.k=='look'){if(s&&m.l&&typeof m.l=='object'){const k={};for(const f of['haut','oben','unten'])k[f]=/^#[0-9a-f]{6}$/i.test(m.l[f])?m.l[f]:'#888888';k.kopf=Math.min(11,Math.max(0,m.l.kopf|0));k.rumpf=Math.min(6,Math.max(0,m.l.rumpf|0));s.k=k}}
  else if(m.k=='delle'){const c=G.cars.get(m.id),v=m.v;if(c&&!c.own&&Array.isArray(v)&&v.length==5&&v.every(Number.isFinite))delle(c,v[0],v[1],v[2],Math.min(.7,Math.max(0,v[3])),Math.min(1.7,Math.max(.2,v[4])),false)}
  else if(m.k=='coup')G.coupEv?.(m);
  else if(m.k=='tu')G.tuEv?.(m);
  else if(m.k=='hupe'){if(s)G.ton?.hupe(s.x,s.z)}
}
let sT=0,tick=0,schl=0,spT=0;
export function sende(dt){const N=G.netz;if(!N||N.ws.readyState!=1)return;spT-=dt;if(spT<0){spT=45;for(const c of G.cars.values())if(c.own&&!c.frei&&c.spot!=null){G.taken.set(c.spot,G.t);N.ev({k:'spot',s:c.spot,alt:1})}}sT-=dt;if(sT>0)return;const m=G.me;if(!G.spieler.size){sT=1;if(++tick%20==0)N.ws.send('{"t":"p"}');return}sT=.1;tick++;
  const nahe=(x,z,r)=>{for(const s of G.spieler.values())if(Math.abs(s.x-x)<r&&Math.abs(s.z-z)<r)return true;return false};
  const f=(m.tot?1:0)|(G.zielt?2:0)|(m.liegt>G.t?4:0)|(m.luft?8:0)|(m.schlagT&&m.schlagT!=schl?16:0);schl=m.schlagT;
  const o={t:'s',m:[r2(m.x),m.fahrt?-20:r2(m.y),r2(m.z),r2(m.h),r2(G.cam.pitch),r1(m.v),f,WFOLGE.indexOf(m.waffe),m.car?m.car.id:0,Math.round(m.hp),G.sterne,m.geld],c:[],p:[]};
  for(const c of G.cars.values()){if(!c.own||c.frei)continue;const ruh=Math.abs(c.vx)+Math.abs(c.vz)<.05&&c!=m.car;if(ruh&&(tick+(c.id.length*7))%8)continue;if(c!=m.car&&!nahe(c.x,c.z,230))continue;const d=c.drv,dt2=d?{npc:1,cop:2,me:3}[d.t]||0:0;const a=[c.id,KIND.indexOf(c.kind),Math.max(0,CARS[c.kind].f.indexOf(c.color)),r2(c.x),r2(c.z),r2(c.h),r1(c.vx),r1(c.vz),r2(c.w),r2(c.steer),(c.lights?1:0)|(c.brake?2:0)|(c.siren?4:0)|(c.wreck?8:0)|(c.doorL>.5?16:0)|(c.blink==1||c.blink==2?32:0)|(c.blink==-1||c.blink==2?64:0),Math.round(c.hp/c.max*100),dt2,d?.seed??0];if(CARS[c.kind].flug)a.push(r1(c.y));else if(c.kind=='panzer')a.push(0,r2(c.aim));o.c.push(a)}
  if(tick&1)for(const p of G.peds.values()){if(!p.own||p.lokal||!nahe(p.x,p.z,120))continue;o.p.push([p.id,p.seed,TYP.indexOf(p.typ),r1(p.x),r1(p.z),r1(p.h),r1(p.v),p.tot?6:Math.max(0,ST.indexOf(p.st)),(p.st=='hoch'?2:p.pose=='ziel'?1:0)|(p.liegt>G.t?4:0),p.waffe?WFOLGE.indexOf(p.waffe):0])}
  N.ws.send(JSON.stringify(o))}
export function mitspielerSchritt(dt){for(const s of G.spieler.values()){const n=s.n;if(!n)continue;const c=s.car&&G.cars.get(s.car);if(c&&!s.tot){s.x=c.x;s.y=c.y;s.z=c.z;s.h=c.h;continue}const k=Math.min(1,dt*10);n.x+=Math.sin(n.h)*0;s.x+=(n.x-s.x)*k;s.y+=(n.y-s.y)*k;s.z+=(n.z-s.z)*k;let d=(n.h-s.h)%6.2832;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;s.h+=d*k;s.v+=(n.v-s.v)*k;s.gang+=s.v*dt*2.75;s.fall+=((s.tot||s.liegt?1:0)-s.fall)*Math.min(1,dt*8)}}
