// Geschäfte ausbauen: drei Stufen je Geschäft, Nachschubfahrten verdoppeln die Einnahmen für eine Weile
import {G,hyp,pick} from './state.js';
import {W} from './world.js';
import {VORORTE} from './land.js';
import {GESCH} from './inhalt.js';
import {starte,strasse,hin} from './neuauftrag.js';
import {ANGEBOTE} from './neuleben.js';
import {ruf} from './trubel.js';
const eur=n=>Math.round(n).toLocaleString('de-DE')+' $',st=()=>G.me.stat.firma||(G.me.stat.firma={}),sag=(a,b,s=3)=>G.hud.meldung(a,b,s);
GESCH.werkstattM={n:'Halbe Werkstatt',p:0,e:240,nieKauf:1};
export const stufe=k=>st()[k]?.s||0,schub=k=>(st()[k]?.b||0)>Date.now();
G.firmaE=k=>(GESCH[k]?.e||0)*(1+.6*stufe(k))*(schub(k)?2:1)*(ruf()>25?1.1:1);
const preis=k=>Math.round((GESCH[k].p||9000)*(.6+.5*stufe(k))/100)*100;
const icon=(c,t)=>cv=>{const g=cv.getContext('2d'),w=cv.width,h=cv.height;g.clearRect(0,0,w,h);for(let i=0;i<3;i++){g.fillStyle=i<t?'#ffc847':'#ffffff2a';const b=26+i*16;g.beginPath();g.roundRect(w/2-66+i*48,h*.82-b,38,b,6);g.fill();g.fillStyle='#10282e';for(let r=0;r<1+i;r++)g.fillRect(w/2-58+i*48,h*.82-b+8+r*14,8,7),g.fillRect(w/2-44+i*48,h*.82-b+8+r*14,8,7)}};
function menue(k){const g=GESCH[k];G.hud.menue(g.n,`Bringt jede Minute ${eur(G.firmaE(k))}.`,()=>{const s=stufe(k),L=[];L.push({id:'f-aus',kinder:true,n:s<3?`Ausbau Stufe ${s+1}`:'Voll ausgebaut',p:s<3?preis(k):0,gratis:s<3?'':'Fertig',aus:s>=3,i:s<3?`Einnahmen steigen auf ${eur(g.e*(1+.6*(s+1)))} pro Minute`:'Mehr geht nicht',mal:icon(0,s),f(){if(s>=3)return;(st()[k]??={}).s=s+1;G.ton?.jubel();sag(`${g.n}: Stufe ${s+1}`,`Jetzt ${eur(G.firmaE(k))} pro Minute.`,3)}});
    L.push({id:'f-nach',kinder:true,n:schub(k)?'Lager voll':'Nachschub holen',p:0,gratis:schub(k)?`Noch ${Math.ceil((st()[k].b-Date.now())/6e4)} Min.`:'Losfahren',aus:schub(k)||!!G.job,i:'Eine Fahrt, danach 20 Minuten lang doppelte Einnahmen',mal:icon(0,schub(k)?3:0),f(){G.hud.zu();nachschub(k)}});return L})}
function nachschub(k){const m=G.me,o=W.orte[k]||m,L=VORORTE.filter(v=>{const d=hyp(v.x-o.x,v.z-o.z);return d>400&&d<2600}),v=pick(L.length?L:VORORTE);starte({o:'nach'+k,n:'Nachschub für '+GESCH[k].n,b:`Hol Ware in ${v.n} und bring sie heil zurück.`,kind:'transporter',f:.7,S:()=>[hin(strasse(v.n),`Ware in ${v.n} abholen`,'Eingeladen'),hin({x:o.x,z:o.z},'Ware zum Geschäft bringen')],ende:'Doppelte Einnahmen für 20 Minuten.',nach(){(st()[k]??={}).b=Date.now()+12e5}},o)}
ANGEBOTE.push(()=>{const m=G.me;if(m.car||m.tot||G.job)return null;for(const k of m.stat.besitz||[]){const o=k=='werkstattM'?W.orte.lack:W.orte[k];if(o&&k!='wohnung'&&hyp(o.x-m.x,o.z-m.z)<(k=='werkstattM'?1.2:2.2))return{t:`${GESCH[k]?.n||'Geschäft'} verwalten`,kinder:true,f:()=>menue(k)}}return null});
