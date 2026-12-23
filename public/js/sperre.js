// Code-Sperre des Kindermodus. Der Kindermodus ist immer an, bis jemand einen gültigen Code eingibt.
// Der Code steht nirgends im Repo: Der Browser rechnet ihn in einen langen Schlüssel um, der Server (src/codes.js) vergleicht dessen Prüfsumme.
// Einmal freigeschaltet, bleibt das Gerät frei, bis jemand den Kindermodus wieder einschaltet. Gemerkt wird der Schlüssel in IndexedDB (nicht im
// localStorage: das wandert in Spielstand, Hub-Konto und Spielstand-Code und damit auf andere Geräte). Im Hub merkt ihn sich zusätzlich der Hub
// auf diesem Gerät ({lgh:'geraet'}), weil Safari den Speicher eingebetteter Seiten leert. Beim Start prüft der Server ihn nach: gelöschte Codes sperren wieder.
const hex=b=>[...new Uint8Array(b)].map(v=>v.toString(16).padStart(2,'0')).join('');
export const normal=t=>t.toLowerCase().normalize('NFC').replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9]/g,'');
export async function schluessel(code){const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(normal(code)),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode('heisser-asphalt/frei'),iterations:210000},k,256))}
let an='';const gut=k=>typeof k=='string'&&/^[0-9a-f]{64}$/.test(k),imHub=()=>parent!==window;
const db=(modus,f)=>new Promise(r=>{let t=setTimeout(()=>r(null),1500);const aus=v=>{clearTimeout(t);r(v??null)};try{const o=indexedDB.open('ha-geraet',1);o.onupgradeneeded=()=>o.result.createObjectStore('s');o.onerror=()=>aus();o.onsuccess=()=>{try{const x=o.result.transaction('s',modus),q=f(x.objectStore('s'));x.oncomplete=()=>{o.result.close();aus(q.result)};x.onerror=x.onabort=()=>aus()}catch{aus()}}}catch{aus()}});
const hub=w=>{if(imHub())try{parent.postMessage({lgh:'geraet',spiel:'heisserasphalt',...w},'*')}catch{}};
const hubFrage=()=>!imHub()?null:new Promise(r=>{const h=e=>{if(e.source===parent&&e.data?.lgh=='geraet'){ende(e.data.wert)}},ende=v=>{removeEventListener('message',h);clearTimeout(t);r(v)},t=setTimeout(()=>ende(null),1500);addEventListener('message',h);hub({aktion:'lies'})});
const frage=async k=>{const r=await fetch('/api/frei',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({k}),signal:AbortSignal.timeout?.(6000)});if(!r.ok&&r.status!=403)throw 0;return(await r.json()).ok===true};
export const frei=()=>!!an;
export async function merkeFrei(k){an=gut(k)?k:'';hub({aktion:'merke',wert:an});await db('readwrite',s=>an?s.put(an,'frei'):s.delete('frei'))}
// Beim Laden: gemerkte Freigabe holen. Offline gilt sie weiter, ein klares Nein vom Server löscht sie
export async function holeFrei(){let k=await db('readonly',s=>s.get('frei'));if(!gut(k))k=await hubFrage();if(!gut(k))return;try{if(!await frage(k)){merkeFrei('');return}}catch{}merkeFrei(k)}
let fehl=0,bis=0;
// Liefert '' bei Erfolg, sonst den Text für den Spieler
export async function pruefe(code){const w=Math.ceil((bis-Date.now())/1000);if(w>0)return`Warte noch ${w} Sekunden.`;if(!normal(code))return'Gib den Code ein.';
  let ok,k;try{ok=await frage(k=await schluessel(code))}catch{return'Der Code lässt sich gerade nicht prüfen. Bist du online?'}
  if(ok){fehl=0;await merkeFrei(k);return''}
  fehl++;const s=fehl<3?0:Math.min(300,10*2**(fehl-3));bis=Date.now()+s*1000;return s?`Das ist nicht der richtige Code. Warte ${s} Sekunden.`:'Das ist nicht der richtige Code.'}
