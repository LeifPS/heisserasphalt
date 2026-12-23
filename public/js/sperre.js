// Code-Sperre des Kindermodus. Der Kindermodus ist immer an, bis jemand einen gültigen Code eingibt.
// Der Code steht nirgends im Repo: Der Browser rechnet ihn in einen langen Schlüssel um, der Server (src/codes.js) vergleicht dessen Prüfsumme.
// Die Freigabe gilt nur für dieses Fenster (sessionStorage) und verfällt nach 30 Minuten ohne Spiel. Sie landet nie im Spielstand, im Hub oder im Spielstand-Code.
const K='ha-frei',DAUER=30*6e4;
const hex=b=>[...new Uint8Array(b)].map(v=>v.toString(16).padStart(2,'0')).join('');
export const normal=t=>t.toLowerCase().normalize('NFC').replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9]/g,'');
export async function schluessel(code){const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(normal(code)),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode('heisser-asphalt/frei'),iterations:210000},k,256))}
export const frei=()=>{try{const t=+sessionStorage.getItem(K);return t>0&&Date.now()-t<DAUER}catch{return false}};
export const merkeFrei=an=>{try{an?sessionStorage.setItem(K,Date.now()):sessionStorage.removeItem(K)}catch{}};
let fehl=0,bis=0;
// Liefert '' bei Erfolg, sonst den Text für den Spieler
export async function pruefe(code){const w=Math.ceil((bis-Date.now())/1000);if(w>0)return`Warte noch ${w} Sekunden.`;if(!normal(code))return'Gib den Code ein.';
  let ok;try{const r=await fetch('/api/frei',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({k:await schluessel(code)})});if(!r.ok&&r.status!=403)throw 0;ok=(await r.json()).ok===true}catch{return'Der Code lässt sich gerade nicht prüfen. Bist du online?'}
  if(ok){fehl=0;merkeFrei(true);return''}
  fehl++;const s=fehl<3?0:Math.min(300,10*2**(fehl-3));bis=Date.now()+s*1000;return s?`Das ist nicht der richtige Code. Warte ${s} Sekunden.`:'Das ist nicht der richtige Code.'}
