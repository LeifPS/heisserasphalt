// Familie: gemeinsame Kasse, Autos, Haus und Geschäfte. Jede Familie liegt in einem eigenen Durable Object („~fam-CODE“), im Test in einer Map.
// R={c Code,id öffentliche Kennung,n Name,kind,v Stand,F Besitz,leute:{nr:{n,s Schlüssel,ein:{geld,autos,besitz,haus},j,w,l}},va/vb wer brachte Auto/Geschäft mit,hv wer brachte das Haus mit,log,mit}
import {HP,ANTEIL,MAXL,leer,anwenden,sauberD,sauberF} from '../public/js/famdaten.js';
const ZEICHEN='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const zufall=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(v=>ZEICHEN[v%32]).join('');
export const codeOk=c=>typeof c=='string'&&/^[A-HJ-NP-Z2-9]{6}$/.test(c);
const name=(n,l)=>String(n||'').replace(/[^\p{L}\p{N} _.\-]/gu,'').trim().slice(0,l),AN=25e3;
const J=(o,s=200)=>Response.json(o,{status:s,headers:{'cache-control':'no-store'}});
const notiz=(R,m,a,x,jetzt)=>{const L=R.log,l=L[L.length-1];if(a=='geld'&&l&&l.a=='geld'&&l.m==m&&Math.sign(l.x)==Math.sign(x)&&jetzt-l.t<6e5){l.x+=x;l.t=jetzt;return}L.push({i:R.li=(R.li||0)+1,m,wer:R.leute[m]?.n||'',a,x,t:jetzt});if(L.length>40)L.splice(0,L.length-40)};
function einziehen(R,m,ein,jetzt){const F=R.F,P=R.leute[m];P.ein={geld:ein.geld,autos:Object.keys(ein.autos).filter(k=>k!='limousine'),besitz:Object.keys(ein.besitz),haus:ein.haus?{haus:ein.haus,hat:ein.hat,deko:ein.deko,hg:ein.hg}:null};
  F.geld+=ein.geld;F.kasse+=ein.kasse;F.story=Math.max(F.story,ein.story);Object.assign(F.hat,ein.hat);
  for(const k in ein.autos){const da=F.autos[k];F.autos[k]=1;if(k!='limousine')(R.va[k]??=[]).push(m);if(!da&&k in ein.kap)F.kap[k]=ein.kap[k];const a=F.tun[k],b=ein.tun[k];if(b){const t=F.tun[k]={...b,...a};for(const q of['m','r','p','n'])if(a?.[q]||b[q])t[q]=Math.max(a?.[q]||0,b[q]||0)}}
  for(const k in ein.besitz){F.besitz[k]=1;(R.vb[k]??=[]).push(m);const a=F.firma[k],b=ein.firma[k];if(b)F.firma[k]={s:Math.max(a?.s||0,b.s||0),b:Math.max(a?.b||0,b.b||0)||1}}
  // Das beste Haus wird das Familienhaus, die anderen bleiben für ihre Besitzer aufgehoben. Ein von der Kasse gekauftes wird angerechnet
  if(ein.haus&&(!F.haus||HP[ein.haus.id]>HP[F.haus.id])){if(F.haus&&!R.hv)F.geld+=Math.round(HP[F.haus.id]*ANTEIL);zieheEin(R,m)}notiz(R,m,'rein',ein.geld,jetzt)}
function zieheEin(R,m){const h=R.leute[m].ein.haus,F=R.F;F.haus=h.haus;F.deko={...h.deko};F.hg=h.hg.filter(k=>F.autos[k]);R.hv=m}
// Wer geht, bekommt zurück, was er mitgebracht hat (Geld höchstens, was noch da ist). Der Letzte nimmt alles mit
function ausziehen(R,m,jetzt){const F=R.F,P=R.leute[m],e=P.ein,rest=Object.keys(R.leute).filter(k=>k!=m);if(!rest.length)return F;const mit=leer();mit.story=F.story;mit.autos.limousine=1;if(F.tun.limousine)mit.tun.limousine={...F.tun.limousine};
  mit.geld=Math.min(e.geld,F.geld);F.geld-=mit.geld;
  const nimm=(L,V,was,zu)=>{for(const k of L){if(!F[was][k])continue;mit[was][k]=1;for(const z of zu)if(k in F[z])mit[z][k]=F[z][k];V[k]=(V[k]||[]).filter(q=>q!=m);if(!V[k].length){delete V[k];delete F[was][k];for(const z of zu)delete F[z][k];F.hg=F.hg.filter(q=>q!=k)}}};
  nimm(e.autos,R.va,'autos',['tun','kap']);nimm(e.besitz,R.vb,'besitz',['firma']);
  if(R.hv==m){mit.haus=F.haus;mit.hat={...e.haus?.hat,...F.hat};mit.deko=F.deko;F.haus=null;F.deko={};F.hg=[];R.hv=0;const L=rest.filter(k=>R.leute[k].ein.haus).sort((a,b)=>HP[R.leute[b].ein.haus.haus.id]-HP[R.leute[a].ein.haus.haus.id]);if(L[0])zieheEin(R,+L[0])}
  else if(e.haus){mit.haus=e.haus.haus;mit.hat=e.haus.hat;mit.deko=e.haus.deko}
  if(mit.haus)mit.hg=(R.hv==m?F.hg:e.haus?.hg||[]).filter(k=>mit.autos[k]);notiz(R,m,'raus',mit.geld,jetzt);delete R.leute[m];R.v++;return mit}
const zeig=(R,da,jetzt)=>({c:R.c,id:R.id,n:R.n,v:R.v,F:R.F,log:R.log,hv:R.hv,leute:Object.fromEntries(Object.entries(R.leute).map(([k,p])=>[k,{n:p.n,j:p.j||0,w:p.w||0,da:jetzt-(da[k]||0)<AN?1:0,ein:{geld:p.ein.geld,autos:p.ein.autos,haus:p.ein.haus?.haus.id||''}}]))});
// speicher: get/put/delete · da: wer zuletzt wann da war, nur im Arbeitsspeicher
export async function familie(speicher,m,da={},jetzt=Date.now()){let R=await speicher.get('f');const s=typeof m.s=='string'&&/^[0-9a-f]{16,40}$/.test(m.s)?m.s:null;if(!s||!codeOk(m.c))return J({ok:false},400);
  if(m.a=='neu'){if(R)return J({ok:false,grund:'belegt'},409);R={c:m.c,id:zufall(8),n:name(m.name,20)||'Familie',kind:!!m.kind,v:1,F:leer(),leute:{1:{n:name(m.n,16)||'Gast',s}},va:{},vb:{},hv:0,log:[],li:0,nr:1};einziehen(R,1,sauberF(m.ein),jetzt);da[1]=jetzt;await speicher.put('f',R);return J({ok:true,m:1,R:zeig(R,da,jetzt)})}
  if(!R)return J({ok:false,grund:'weg'},404);
  if(m.a=='dabei'){let nr=+Object.keys(R.leute).find(k=>R.leute[k].s==s)||0; // Antwort ging verloren: nicht zweimal einzahlen
    if(!nr){if(R.kind!=!!m.kind)return J({ok:false,grund:R.kind?'kinder':'normal'},409);if(Object.keys(R.leute).length>=MAXL)return J({ok:false,grund:'voll'},409);nr=++R.nr;R.leute[nr]={n:name(m.n,16)||'Gast',s};einziehen(R,nr,sauberF(m.ein),jetzt);R.v++;await speicher.put('f',R)}da[nr]=jetzt;return J({ok:true,m:nr,R:zeig(R,da,jetzt)})}
  const P=R.leute[m.m];if(!P||P.s!==s){const x=R.mit?.[m.m];if(x&&x.s===s){return J({ok:false,grund:'entfernt',mit:x.mit})}return J({ok:false,grund:'weg'},404)}
  da[m.m]=jetzt;
  if(m.a=='sync'){let neu=false;const l=P.l??={};if(m.d&&Number.isInteger(m.nr)&&m.nr>0&&typeof m.sid=='string'&&m.sid.length<14&&!(m.nr<=l[m.sid])){const d=sauberD(m.d),alt=R.F;l[m.sid]=m.nr;const S=Object.keys(l);if(S.length>5)delete l[S[0]];
      if('haus'in d&&JSON.stringify(d.haus)!=JSON.stringify(alt.haus)){if(R.hv){const e=R.leute[R.hv].ein;e.geld+=Math.round(HP[alt.haus.id]*ANTEIL);e.haus=null;R.hv=0}notiz(R,m.m,'haus',d.haus?.id||'',jetzt)}
      R.F=anwenden(alt,d);if(Math.abs(d.geld||0)>=100)notiz(R,m.m,'geld',R.F.geld-alt.geld,jetzt);for(const k in d.autos)if(d.autos[k]&&!alt.autos[k]&&k!='limousine'){R.va[k]=[0];notiz(R,m.m,'auto',k,jetzt)}for(const k in d.besitz)if(d.besitz[k]&&!alt.besitz[k]){R.vb[k]=[0];notiz(R,m.m,'besitz',k,jetzt)}neu=true}
    const n=name(m.n,16);if(n&&n!=P.n){P.n=n;neu=true}for(const k of['j','w'])if(Number.isInteger(m[k])&&m[k]>=0&&m[k]<1e6&&m[k]!=(P[k]||0)){P[k]=m[k];neu=true}
    if(neu){R.v++;await speicher.put('f',R)}const an=Object.keys(R.leute).filter(k=>jetzt-(da[k]||0)<AN).map(Number);return J(m.v===R.v?{ok:true,v:R.v,an}:{ok:true,v:R.v,an,R:zeig(R,da,jetzt)})}
  if(m.a=='raus'){const mit=ausziehen(R,m.m,jetzt);if(mit===R.F)await speicher.delete('f');else{(R.mit??={})[m.m]={s,mit};await speicher.put('f',R)}return J({ok:true,mit})}
  // Gründer (kleinste Nummer) entfernt jemanden, der gerade nicht spielt. Dessen Sachen warten auf ihn
  if(m.a=='weg'){const chef=Math.min(...Object.keys(R.leute));if(m.m!=chef||!R.leute[m.wen]||m.wen==m.m||jetzt-(da[m.wen]||0)<AN)return J({ok:false,grund:'darf nicht'},403);const x=R.leute[m.wen].s;(R.mit??={})[m.wen]={s:x,mit:ausziehen(R,+m.wen,jetzt)};await speicher.put('f',R);return J({ok:true,v:R.v,R:zeig(R,da,jetzt)})}
  return J({ok:false},400)}
// Eingang im Worker und im Testserver: hole(code) liefert die Stelle, an der die Familie liegt
export async function eingang(req,hole){if(req.method!='POST')return J({ok:false},405);const roh=await req.text();if(roh.length>40000)return J({ok:false},413);let m;try{m=JSON.parse(roh)}catch{}if(!m||typeof m!='object')return J({ok:false},400);
  if(m.a!='neu')return codeOk(m.c)?hole(m.c,m):J({ok:false,grund:'weg'},404);for(let i=0;i<6;i++){m.c=zufall(6);const r=await hole(m.c,m);if(r.status!=409)return r}return J({ok:false},503)}
