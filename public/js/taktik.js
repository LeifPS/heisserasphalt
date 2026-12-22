// Einsatzleitung der Polizei: Rollen, Funk, Verstärkung, Suchsektoren, Straßen- und Autobahnsperren mit Nagelband
import {G,cl,rnd,hyp,pick,dist} from './state.js';
import {CARS,PROPS} from './models.js';
import {N,P,RAND,HB,knoten,mitte,boden,frei} from './world.js';
import {neuesAuto} from './physik.js';
import {neuerPed} from './ki.js';
import {MAT as M} from './engine.js';
import {LG} from './verfolger.js';
import {KN,KA,WEITER,zst,BREIT,strasse,draussen,vorort,andere} from './land.js';
PROPS.nagelband=b=>{b.box(0,.03,0,4.6,.04,.5,'#1b1d21');for(let i=0;i<19;i++)for(const s of[-.13,.13])b.cyl(-2.2+i*.245,.1,s,.035,.004,.13,'#c9ced2',M.METALL,5)};
export const LAGE={vorn:null,druck:0};export const SPERREN=[];G.nagel=[];
let druckT=0,rolT=0,sperrT=0,funkT=0,funkL='';
// ---------- Funk (kleine Zeile über der Minikarte) ----------
export function funk(t,wichtig){if(!wichtig&&G.t<funkT||t==funkL&&G.t<funkT+20)return;funkT=G.t+6;funkL=t;G.hud?.funk?.(t)}
export const ort=(x,z)=>{if(draussen(x,z)){const v=vorort(x,z);if(v)return'in '+v.n;const s=strasse(x,z);return s&&KA[s.k].typ=='bahn'?'auf der '+KA[s.k].nr:s?'auf der Landstraße':'im Gelände'}return z<-150?'im Norden':z>150?'im Süden':x<-120?'in der Weststadt':x>150?'am Strand':'in der Innenstadt'};
// ---------- Wo ist der Verdächtige in ab Metern? Punkt auf der Straße mit Fahrtrichtung ----------
export function voraus(ab,alle){const m=G.me,c=m.car;if(!c)return null;const v=hyp(c.vx,c.vz);if(v<5)return null;const dx=c.vx/v,dz=c.vz/v;
  if(draussen(m.x,m.z)){const s=strasse(m.x,m.z);if(!s||s.d>BREIT[KA[s.k].typ]+6)return null;let k=KA[s.k],i=s.i,p=k.p,a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],r=(b[0]-a[0])*dx+(b[1]-a[1])*dz>=0?1:-1,rest=ab,g=0;
    while(g++<400){const n=i+r;if(n<0||n>=p.length){const e=r>0?k.b:k.a,O=WEITER[zst(k.id,r)];if(!O.length||KN[e].tor!=null)return null;const q=O.find(q=>KA[q>>1].typ==k.typ)??O[0];k=KA[q>>1];r=q&1?-1:1;p=k.p;i=r>0?0:p.length-1;continue}rest-=hyp(p[n][0]-p[i][0],p[n][1]-p[i][1]);const X=p[n][0]-p[i][0],Z=p[n][1]-p[i][1],l=hyp(X,Z)||1;i=n;if(rest<=0)return(k.h||k.typ=='rampe')&&!alle?null:{x:p[i][0],z:p[i][1],dx:X/l,dz:Z/l,typ:k.typ}}return null}
  const lx=Math.abs(dx)>Math.abs(dz),q=lx?m.z:m.x,n=cl(Math.round((q+RAND)/P),0,N);if(Math.abs(knoten(n)-q)>9)return null;const s=Math.sign(lx?dx:dz),w=(lx?m.x:m.z)+s*ab,j=Math.floor((w+RAND)/P);if(j<0||j>=N)return null;const t=mitte(j);return lx?{x:t,z:knoten(n),dx:s,dz:0,typ:'stadt'}:{x:knoten(n),z:t,dx:0,dz:s,typ:'stadt'}}
// ---------- Sperre ----------
function baueSperre(q,s){const S=[],rx=-q.dz,rz=q.dx,bahn=q.typ=='bahn',land=q.typ=='land',w=Math.atan2(q.dx,q.dz),pos=(quer,vor)=>({x:q.x+rx*quer+q.dx*vor,z:q.z+rz*quer+q.dz*vor}),sw=s>=4;
  // Lücke auf einer zufälligen Seite, dort liegt das Nagelband
  const seite=Math.random()<.5?1:-1,W=bahn?[4.9,9.7]:land?[-2.6,2.5]:seite>0?[-4.3,.7]:[4.3,-.7],nag=bahn?[[4.9,-24],[9.7,-24]]:land?[[2.5,-20]]:[[seite*4.8,-3]];
  for(const c of[...G.cars.values()])if(c.own&&c!=G.me.car&&!c.ai?.pol&&hyp(c.x-q.x,c.z-q.z)<30&&c.y<2)G.cars.delete(c.id);
  const sp={...q,t:G.t,autos:[],nagel:[],rx,rz};
  W.forEach((o,i)=>{const p=pos(o,i*(land?2.6:.9)),k=i&&sw?(CARS.polizeibus&&s==4?'polizeibus':'swat'):i&&s>=3?'polizeisuv':'polizei',c=neuesAuto({kind:k,x:p.x,z:p.z,h:w+Math.PI/2*(i?-1:1)+rnd(-.16,.16),drv:{t:'cop',seed:Math.random()*99|0},ai:{pol:1,crew:0,halt:G.t,sperre:sp,pfad:null,st:0,g:null}});c.siren=1;c.lights=1;c.hb=1;c.doorL=c.doorR=.9;sp.autos.push(c.id);
    for(let n=0;n<2;n++){const e=pos(o+(n?1.3:-1.3),3.4+rnd(0,.8)+i);const g=sw&&i;neuerPed({typ:g?'swat':'cop',x:e.x,z:e.z,h:w+Math.PI,hp:g?130:75,waffe:g||s>=3&&n?'gewehr':'pistole',extra:{auto:c.id,st:'cop',halte:e,sT:rnd(.3,1)}})}});
  for(const[o,v]of nag){const p=pos(o,v);const e={x:p.x,z:p.z,y:boden(p.x,p.z),h:w,t:G.t,rx,rz,dx:q.dx,dz:q.dz};sp.nagel.push(e);G.nagel.push(e)}
  sp.huetchen=[-1,1].map(i=>pos(i*(bahn?0:land?4.6:6.6)+(bahn?i>0?12.6:2.6:0),-7));SPERREN.push(sp);
  funk(bahn?'Sperre steht: Autobahn, volle Breite, Nagelband liegt.':land?'Sperre auf der Landstraße steht.':`Straßensperre ${ort(q.x,q.z)} steht.`,1);return sp}
export const vorbei=sp=>{const m=G.me,q=(m.x-sp.x)*sp.dx+(m.z-sp.z)*sp.dz;return!G.sterne||m.tot||q>16||G.t-sp.t>70||hyp(m.x-sp.x,m.z-sp.z)>380||G.t-sp.t>12&&!m.car&&hyp(m.x-sp.x,m.z-sp.z)>60};
// ---------- Takt ----------
export function taktik(dt,s,ges,luft){const m=G.me,v=m.car?hyp(m.car.vx,m.car.vz):0;
  for(let i=SPERREN.length;i--;){const sp=SPERREN[i];if(!sp.weg&&vorbei(sp)){sp.weg=G.t;if(s&&!m.tot&&(m.x-sp.x)*sp.dx+(m.z-sp.z)*sp.dz>16&&hyp(m.x-sp.x,m.z-sp.z)<90)funk('Er ist durch! Alle Wagen hinterher!',1)}if(sp.weg&&G.t-sp.weg>14){SPERREN.splice(i,1);G.nagel=G.nagel.filter(n=>!sp.nagel.includes(n))}}
  if(!s){druckT=0;LAGE.druck=0;LAGE.vorn=null;return}
  // Je länger sie dich sehen, desto mehr Verstärkung rufen sie
  const alt=LAGE.druck;druckT=cl(druckT+(ges?dt:-dt*.6),0,100);LAGE.druck=s<2?0:Math.min(3,druckT/26|0);if(LAGE.druck>alt)funk(['','Zentrale, wir brauchen Verstärkung!','Zentrale: Weitere Wagen sind unterwegs.','Zentrale: Alle verfügbaren Einheiten zum Einsatzort!'][LAGE.druck],1);
  // Rollen: einer bleibt dran, einer schneidet den Weg ab, die übrigen kommen von den Seiten
  rolT-=dt;if(rolT<0){rolT=.8;LAGE.vorn=v>9&&(ges||G.unge<5)&&!luft?voraus(cl(v*5,70,150)):null;const L=[...G.cars.values()].filter(c=>c.own&&c.ai?.pol==1&&!c.ai.halt&&c.hp>0&&c.kind!='heli'&&c.kind!='panzer').sort((a,b)=>dist(a,m)-dist(b,m));let vorn=null;if(LAGE.vorn&&L.length>1)vorn=L.slice(1).reduce((a,c)=>{const q=dist(c,LAGE.vorn);return q<a[0]?[q,c]:a},[1e9,null])[1];
    L.forEach((c,i)=>{c.ai.rang=i;c.ai.nr??=Math.random()*90|0;const r=c==vorn?'vorn':i?i&1?'links':'rechts':'dran';if(r=='vorn'&&c.ai.rolle!='vorn'&&ges)funk(pick([`Wagen ${1+c.ai.nr%9}: Ich schneide ihm ${ort(LAGE.vorn.x,LAGE.vorn.z)} den Weg ab.`,`Wagen ${1+c.ai.nr%9}: Ich komme ihm von vorn entgegen.`]));c.ai.rolle=r;c.ai.sektor=i/L.length*6.283});
    // Wer vor ihm fährt, übernimmt eine Spur: der Nächste seine, die Übrigen die Nachbarspuren
    LG.n=L.length;L.filter(c=>c.ai.vo).sort((a,b)=>a.ai.vo.q-b.ai.vo.q).forEach((c,i)=>c.ai.block=i);
    // Zu Fuß: im Halbkreis um dich verteilen, statt auf einem Haufen zu stehen
    if(!m.car){const C=[...G.peds.values()].filter(p=>p.own&&!p.tot&&!p.halte&&(p.typ=='cop'||p.typ=='swat')&&dist(p,m)<32);if(C.length>1){let x=0,z=0;for(const p of C){const l=dist(p,m)||1;x+=(p.x-m.x)/l;z+=(p.z-m.z)/l}const b=Math.atan2(x,z),A=p=>{let a=Math.atan2(p.x-m.x,p.z-m.z)-b;while(a>Math.PI)a-=6.2832;while(a<-Math.PI)a+=6.2832;return a};C.sort((p,q)=>A(p)-A(q)).forEach((p,i)=>p.fw=b+(i-(C.length-1)/2)*Math.min(.9,4.4/C.length));if(C.length>2&&ges)funk(pick(['Umstellt ihn von beiden Seiten!','Links herum, ich gebe Deckung!']))}else if(C[0])C[0].fw=null}
    if(!ges&&G.unge>4&&G.unge<6)funk(`Sichtkontakt verloren, zuletzt ${ort(m.x,m.z)}. Sektoren absuchen!`)}
  // Sperren: nur wenn der Verdächtige schnell fährt und die Leitstelle seine Richtung kennt
  if(s>=2&&!luft&&v>11&&m.car&&!CARS[m.car.kind].flug&&(ges||G.unge<6)&&G.t>sperrT&&druckT>7&&SPERREN.filter(q=>!q.weg).length<(s>=4?2:1)){const q=voraus(draussen(m.x,m.z)?cl(v*8,210,300):rnd(150,230));if(q&&q.typ!='ort'&&q.typ!='renn'&&hyp(q.x-m.x,q.z-m.z)>120&&!(hyp(q.x-m.x,q.z-m.z)<200&&G.E.vis(q.x,1,q.z,3)&&frei(m.x,1.6,m.z,q.x,1.6,q.z)&&q.typ=='stadt'&&hyp(q.x-m.x,q.z-m.z)<140)){baueSperre(q,s);sperrT=G.t+rnd(26,40)/(s>=4?1.5:1)}else sperrT=G.t+1.5}
  // Nagelband
  const c=m.car;if(c&&!CARS[c.kind].flug&&c.kind!='panzer'&&!c.platt)for(const n of G.nagel){const X=c.x-n.x,Z=c.z-n.z;if(Math.abs(X*n.dx+Z*n.dz)<c.L*.5&&Math.abs(X*n.rx+Z*n.rz)<2.3+c.W*.4&&v>2){c.platt=1;c.w+=rnd(-.9,.9);G.ton?.krach(c.x,c.z,.7);G.hud?.meldung('Reifen platt','Das Nagelband hat dich erwischt. Hol dir ein anderes Auto oder fahr zur Lackiererei.',3.4);funk('Treffer, seine Reifen sind platt!',1);break}}
}
