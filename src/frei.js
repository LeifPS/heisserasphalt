// Prüft den Schlüssel zu einem Freigabe-Code (Kindermodus verlassen). Siehe public/js/sperre.js.
import {CODES} from './codes.js';
const hex=b=>[...new Uint8Array(b)].map(v=>v.toString(16).padStart(2,'0')).join('');
export async function freiAntwort(req,codes=CODES){const J=(o,s=200)=>Response.json(o,{status:s,headers:{'cache-control':'no-store'}});
  if(req.method!='POST')return J({ok:false},405);let k;try{k=(await req.json())?.k}catch{}
  if(typeof k!='string'||!/^[0-9a-f]{64}$/.test(k))return J({ok:false},400);
  const h=hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(k)));return codes.some(c=>c.h==h)?J({ok:true}):J({ok:false},403)}
