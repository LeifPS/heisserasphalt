// Wochen-Rangliste für alle: Bestzeiten je Strecke und Punkte je Crew. Liegt im Speicher eines eigenen Durable Object („~rang“), im Test in einer Map.
import {sauber} from './raum.js';
export const STRECKEN=12,CREWS=16;
export const woche=(t=Date.now())=>Math.floor((t/864e5+3)/7);        // zählt ab Montag, UTC
const leer=()=>({s:{},c:{}});
export async function rang(speicher,req,jetzt=Date.now()){const J=(o,s=200)=>Response.json(o,{status:s,headers:{'cache-control':'no-store'}}),w=woche(jetzt),K='w:'+w,D=await speicher.get(K)||leer();
  if(req.method=='GET')return J({w,...D});if(req.method!='POST')return J({ok:false},405);
  const roh=await req.text();if(roh.length>400)return J({ok:false},400);let m;try{m=JSON.parse(roh)}catch{}if(!m||typeof m!='object')return J({ok:false},400);
  const c=Number.isInteger(m.c)&&m.c>=0&&m.c<CREWS?m.c:-1;let gut=false;
  if(Number.isInteger(m.s)&&m.s>=0&&m.s<STRECKEN&&Number.isFinite(m.z)&&m.z>=20&&m.z<1800){const n=sauber(m.n)||'Gast',L=D.s[m.s]||(D.s[m.s]=[]),z=Math.round(m.z*10)/10,a=L.find(e=>e.n==n);if(a){if(z<a.z){a.z=z;a.c=c}}else L.push({n,z,c});L.sort((x,y)=>x.z-y.z);L.length=Math.min(L.length,10);gut=true}
  if(c>=0&&Number.isInteger(m.p)&&m.p>0&&m.p<=5){D.c[c]=(D.c[c]||0)+m.p;gut=true}
  if(!gut)return J({ok:false},400);await speicher.put(K,D);await speicher.delete('w:'+(w-3));return J({ok:true,w,...D})}
