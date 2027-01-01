// Ein Raum = eine Stadt mit bis zu 8 Leuten. Diese Klasse kennt nur Verbindungen mit send()/close() und läuft
// deshalb unverändert im Durable Object (src/worker.js) und im lokalen Testserver (test/server.mjs).
export const MAX=8;
const ERLAUBT=new Set(['schuss','boom','hit','vhit','phit','spot','tot','hupe','look','coup','delle','tu','mp','haus','fam','mit']);
const ZIEL=new Set(['hit','vhit','phit']); // nur für genau einen Spieler gedacht
export class Raum{
  constructor(name){this.name=name;this.leute=new Map();this.weg=new Map();this.sperre=new Map()}
  get anzahl(){return this.leute.size}
  freieNr(){for(let i=1;i<=99;i++)if(!this.leute.has(i))return i}
  rein(v,name,nr){ // v: Verbindung, nr nur beim Aufwachen aus dem Schlaf
    if(!nr&&this.leute.size>=MAX){v.send(JSON.stringify({t:'voll'}));v.close(4001,'voll');return 0}
    const id=nr||this.freieNr();name=sauber(name)||'Gast '+id;const s={id,name,v,n:0,t:0};this.leute.set(id,s);
    if(!nr){const jetzt=Date.now();for(const[k,t]of this.weg)if(jetzt-t>24e4)this.weg.delete(k);
      v.send(JSON.stringify({t:'hallo',id,raum:this.name,zeit:jetzt/1000%86400,weg:[...this.weg.keys()],spieler:[...this.leute.values()].filter(o=>o!=s).map(o=>({id:o.id,name:o.name}))}));this.alle({t:'rein',id,name},id)}
    return id}
  raus(id,v){if(v&&this.leute.get(id)?.v!==v)return;if(!this.leute.delete(id))return;for(const[k,s]of this.sperre)if(s.id==id)this.sperre.delete(k);this.alle({t:'raus',id},id);if(!this.leute.size){this.weg.clear();this.sperre.clear()}}
  alle(o,ausser){const s=typeof o=='string'?o:JSON.stringify(o);for(const p of this.leute.values())if(p.id!=ausser)try{p.v.send(s)}catch{}}
  // Wer weit weg ist, bekommt nur jeden dritten Stand und darin nur den Spieler mit seinem Auto und Autos, die gerade beim Empfänger stehen (Auftragswagen einer Familie)
  stand(s,m){s.x=m.m[0];s.y=m.m[2];s.nr=(s.nr||0)+1;let voll,kurz;for(const p of this.leute.values()){if(p==s)continue;const fern=p.x!=null&&Math.hypot(p.x-s.x,p.y-s.y)>520;const bei=fern&&m.c.some(c=>c[0]!==m.m[8]&&Math.hypot(c[3]-p.x,c[4]-p.y)<230);if(fern&&!bei&&s.nr%3)continue;
      const t=bei?JSON.stringify({...m,c:m.c.filter(c=>c[0]===m.m[8]||Math.hypot(c[3]-p.x,c[4]-p.y)<230),p:[]}):fern?kurz??=JSON.stringify({...m,c:m.c.filter(c=>c[0]===m.m[8]),p:[]}):voll??=JSON.stringify(m);try{p.v.send(t)}catch{}}}
  nachricht(id,roh){const s=this.leute.get(id);if(!s||typeof roh!='string'||roh.length>24000)return;const jetzt=Date.now();if(jetzt-s.t>1000){s.t=jetzt;s.n=0}if(++s.n>120)return;
    let m;try{m=JSON.parse(roh)}catch{return}if(!m||typeof m!='object')return;
    if(m.t=='s'){m=sauberS(m);if(!m)return;m.von=id;this.stand(s,m)}
    else if(m.t=='e'&&ERLAUBT.has(m.k)){if(ZIEL.has(m.k)&&!this.leute.has(m.to))return;if(m.k=='tot')m.von2=String(m.von||'').slice(0,24);m.von=id;if(m.k=='spot'&&Number.isInteger(m.s)&&m.s>=0&&m.s<9000)this.weg.set(m.s,jetzt);if(m.to!==undefined){const z=this.leute.get(m.to);if(z)try{z.v.send(JSON.stringify(m))}catch{}}else this.alle(m,id)}
    else if(m.t=='nimm'&&typeof m.id=='string'&&m.id.length<24){const a=this.sperre.get(m.id);if(a&&a.id!=id&&jetzt-a.t<1500)s.v.send(JSON.stringify({t:'nein',id:m.id}));else{this.sperre.set(m.id,{id,t:jetzt});if(this.sperre.size>400)this.sperre.delete(this.sperre.keys().next().value);this.alle({t:'gehoert',id:m.id,wer:id})}}}
}
// Stand eines Spielers prüfen, bevor er an alle geht
const zahlen=(a,i,j)=>{for(;i<=j;i++)if(!Number.isFinite(a[i]))return false;return true};
const id24=a=>Array.isArray(a)&&typeof a[0]=='string'&&a[0].length<24;
// Kaputte Einträge fallen einzeln raus. Früher ging dadurch der ganze Stand verloren und der Spieler fror für alle ein
const sauberS=m=>Array.isArray(m.m)&&zahlen(m.m,0,7)&&Array.isArray(m.c)&&Array.isArray(m.p)?{t:'s',z:Number.isFinite(m.z)?m.z:undefined,m:m.m.slice(0,13).map((v,i)=>i==12&&!Number.isFinite(v)?0:v),c:m.c.slice(0,60).filter(c=>id24(c)&&zahlen(c,1,12)),p:m.p.slice(0,60).filter(p=>id24(p)&&zahlen(p,1,9))}:null;
export const sauber=n=>String(n||'').replace(/[^\p{L}\p{N} _.\-]/gu,'').trim().slice(0,16);
export const raumName=n=>/^[a-z0-9-]{3,24}$/.test(n)?n:null;
