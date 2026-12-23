// Temperament der Autofahrer und Überholen. ai.wild: 0 normal, 1 Drängler, 2 Raser (fährt auch bei frischem Rot noch durch)
import {G,cl,rnd,hyp} from './state.js';
import {CARS} from './models.js';
const FLOTT=new Set(['muscle','sport','keil','hyper','coupe','cabrio','motorrad','rennmaschine']);
export function temperament(c,ai){ai.wild=0;if(c.L>7&&ai.linie==null&&!ai.pol&&!c.auftrag)ai.v=rnd(8.6,9.8);if(c.L>7||ai.linie!=null||ai.pol||ai.streife||c.auftrag||c.drv?.t!='npc'||['rettung','feuerwehr','leichenwagen','eiswagen','traktor','muellwagen'].includes(c.kind))return;
  if(Math.random()<(FLOTT.has(c.kind)?.5:.15)*(G.draengler??1)){ai.wild=Math.random()<.35?2:1;ai.v=rnd(14,16.5)+ai.wild*.8}else if(Math.random()<.11)ai.v=rnd(7.4,8.8)}                  // Sonntagsfahrer
// Seitenversatz zur Gegen- oder Nachbarspur, nach links positiv
const breite=(t,ai)=>t=='bahn'?(ai.spur?-4:4):t=='land'?5:6.4;
// Fährt c gerade an jemandem vorbei, kommt {pf: Weg, v: Tempo, max: Obergrenze, bl: Blinker} zurück, sonst null
export function ueberholen(c,ai,p,v,dt,f0){
  const u=p.dx!=null&&!p.kurve?[p.dx,p.dz]:p.kr?p.kr.v:null,ende=()=>{ai.ue=null;ai.ver=0;ai.ueT=G.t+rnd(1.5,4);return null};
  if(!u||p.bus!=null||c.L>7||ai.linie!=null||ai.pol)return ai.ue?ende():null;
  const f=Math.max(0,f0),t=p.t||'stadt',X=u[1],Z=-u[0],lat=(c.x-p.x)*X+(c.z-p.z)*Z;
  // Wie weit geht es ohne Kreuzung und ohne Kurve geradeaus?
  const weit=()=>{let w=0,a=c,fx=0;for(const q of ai.pfad){const d=hyp(q.x-a.x,q.z-a.z);if(q.kurve||q.bus!=null||q!=p&&(q.t||'stadt')!=t||q.dx!=null&&q.dx*u[0]+q.dz*u[1]<(t=='bahn'?.965:.985))break;w+=d;fx=w;a=q;if(q.kr||q.halt||w>300)break}return fx};
  // Verkehr in einer Spur (Versatz s): nächster Gegenverkehr und ob daneben oder knapp dahinter jemand fährt
  const spur=(s,o,vorn,hinten)=>{let gegen=1e9,zu=false;for(const w of G.cars.values()){if(w==c||w==o||CARS[w.kind].flug||Math.abs((w.y||0)-(c.y||0))>3)continue;const dx=w.x-c.x,dz=w.z-c.z,l=dx*u[0]+dz*u[1];if(l<-hinten-40||l>320)continue;if(Math.abs((w.x-p.x)*X+(w.z-p.z)*Z-s)>2.5)continue;const vw=w.vx*u[0]+w.vz*u[1];if(Math.sin(w.h)*u[0]+Math.cos(w.h)*u[1]<-.3){if(l>-4)gegen=Math.min(gegen,Math.max(0,l-6)/(Math.max(f,8)+Math.max(8,-vw)))}else if(l<vorn&&l>-hinten-Math.max(0,Math.min(18,(vw-f)*1.6)))zu=true}return{gegen,zu}};
  if(!ai.ue){const o=ai.vor;if(!o||!o.kind||G.t<(ai.ueT||0)||f<3&&!o.wreck&&o.drv||Math.abs(lat)>1.6)return null;ai.ueT=G.t+.3;
    const vo=o.vx*u[0]+o.vz*u[1],tot=o.wreck||!o.drv&&hyp(o.vx,o.vz)<.5,l=(o.x-c.x)*u[0]+(o.z-c.z)*u[1];if(!tot&&Math.sin(o.h)*u[0]+Math.cos(o.h)*u[1]<.8||l<0)return null;
    const bahn=t=='bahn',s=breite(t,ai);if(!ai.wild&&(bahn?ai.spur:!tot&&t!='land'))return null;
    if(!tot&&o.ai&&(G.t-(o.ai.wT||-9)<1.5||o.ai.ue))return null;                                    // wartet nur an der Ampel
    const vz=Math.max(v*(ai.wild?1.3:1.14),vo+3),rel=vz-Math.max(0,vo);if(rel<(ai.wild?3:bahn?2.5:4.5)||v-vo<(ai.wild?1:bahn?1:3))return null;
    const T=(l+o.L/2+c.L/2+5)/rel+(tot?1.5:.6),D=vz*T;if(T>(bahn?14:ai.wild?9:7)||weit()<(bahn?Math.min(D,150):D)+(t=='land'?24:t=='bahn'?8:6))return null;
    const S=spur(s,o,l+8,bahn?6:6);if(S.zu||!bahn&&S.gegen<T+(ai.wild?.5:2.2))return null;
    if(!bahn&&spur(0,o,l+o.L/2+c.L+13,-1).zu)return null;                                          // vorn muss Platz zum Einscheren sein
    if(!bahn)for(const w of G.cars.values()){if(w==c||w==o)continue;const dx=w.x-c.x,dz=w.z-c.z,k=dx*u[0]+dz*u[1];if(k>l&&k<D+22&&Math.abs((w.x-p.x)*X+(w.z-p.z)*Z)<2.5&&w.vx*u[0]+w.vz*u[1]<Math.min(vo-1,k<l+45?99:5))return null}
    ai.ue={o,s,vz,t:G.t,t0:t,bl:ai.wild&&Math.random()<.55?0:1};ai.ver=cl(lat,-1,1);G.ueberholt=(G.ueberholt||0)+1;if(ai.wild&&Math.random()<.3)G.ton?.hupe(c.x,c.z)}
  const U=ai.ue,o=U.o;if(U.t0!=t)return ende();const da=G.cars.has(o.id),l=da?(o.x-c.x)*u[0]+(o.z-c.z)*u[1]:-99,vo=da?o.vx*u[0]+o.vz*u[1]:0,lg=(o.L+c.L)/2,bahn=t=='bahn';let vz=U.vz,max=null;
  if(!U.rein){const rest=l>-lg-2.5?(l+lg+2.5)/Math.max(1,f-vo):0,gef=!bahn&&spur(U.s,o,0,0).gegen<rest+.7||weit()<(t=='land'?16+f*.7:t=='bahn'?14+f*.4:8+f*.45);
    if(l<-lg-(ai.wild?1.6:3)&&!spur(0,o,c.L+4,0).zu)U.rein=1;
    else if((gef||G.t-U.t>(bahn?18:13))&&l>lg*.2){U.ab=1}                                                      // reicht nicht mehr: bremsen und wieder dahinter
    if(U.ab&&!U.rein){max=Math.max(0,vo-3.5);if(l>lg+1.2)U.rein=1}
    if(!bahn&&!U.rein){const w=weit();if(w<12+f*.9){max=Math.min(max??99,Math.max(0,(w-5)*.7));for(const k of G.cars.values()){if(k==c||!k.ai||k.ai.ue)continue;const dx=k.x-c.x,dz=k.z-c.z,q=dx*u[0]+dz*u[1];if(q<1&&q>-9&&Math.abs((k.x-p.x)*X+(k.z-p.z)*Z)<2)k.ai.lass=G.t+.6}if(!spur(0,null,c.L/2+3.2,c.L/2+1).zu)U.rein=1}}}
  U.fest=f<.6?(U.fest||0)+dt:0;if(U.fest>7&&!c.auftrag){const m=G.me;if(hyp(c.x-m.x,c.z-m.z)>45||!G.E.vis(c.x,1,c.z,3)||U.fest>16){G.cars.delete(c.id);return null}}
  const soll=U.rein?0:U.s,q=(ai.wild?4.4:3)*dt;ai.ver+=cl(soll-ai.ver,-q,q);if(U.rein){if(Math.abs(ai.ver)<.05&&Math.abs(lat)<.7||G.t-U.t>26)return ende();if(U.ab)max=Math.max(0,vo-1)}
  // Zielpunkt auf der versetzten Linie, dahinter geradeaus weiter
  const n=cl(f*.75,7,16),fx=c.x-X*lat,fz=c.z-Z*lat,a={x:fx+u[0]*n+X*ai.ver,z:fz+u[1]*n+Z*ai.ver},e=U.rein?0:U.s;
  return{pf:[a,{x:a.x+u[0]*14+X*(e-ai.ver),z:a.z+u[1]*14+Z*(e-ai.ver)},{x:a.x+u[0]*80+X*(e-ai.ver),z:a.z+u[1]*80+Z*(e-ai.ver)}],v:U.rein&&!U.ab?v:Math.max(v,vz),max,bl:U.bl?(U.rein?-1:1)*Math.sign(U.s):0}}
