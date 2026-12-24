// Neues Land: Bodenfarben und Felder. Reine Rechnung ohne Grafik, auch für Gras und Minikarte
import {rng} from './world.js';
import {vorort,kueste,SEEN,seeRand,seeTiefe,inBerg,aufStrasse,gleisD} from './land.js';
import {ORTE_SEHEN,VULKAN,WX,inNeu,grenzeAlt} from './neugeo.js';
export const T=240,H=.15;export const X0=-12720,Z0=-8160,NX=52,NZ=64,LADE=600,WEG=860;
export const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),gl=(a,b,v)=>{const t=v<=a?0:v>=b?1:(v-a)/(b-a);return t*t*(3-2*t)},rausch=(x,z)=>Math.sin(x*.021+z*.013)*Math.sin(z*.027-x*.009)+.5*Math.sin(x*.067-z*.051);
export const welle=(x,z)=>.5+.27*Math.sin(x*.0052+z*.0031+1)+.2*Math.sin(z*.0071-x*.0042+2.2)+.13*Math.sin(x*.013+z*.011)+.08*Math.sin(x*.027-z*.023);
// ---------- Bodenfarben ----------
export const GR=[111,154,74],SCHNEE=[232,238,243],HERBST=[142,146,74],WALD=[88,128,66],FELS=[136,128,116],SAND=[220,200,150],SAV=[190,168,96],SATT=[92,150,66],TROCKEN=[168,156,88],ASCHE=[70,66,66],SUMPF=[104,128,72],ROT=[176,116,74];
// Fernwest: rote Wüste im Norden, Salzebene im Osten, Dschungel im Südwesten
const WUESTE=[196,132,88],DUENE=[222,186,130],SALZ=[234,230,218],DSCHUNGEL=[66,122,58],GARRIGUE=[158,152,84],kreis=(x,z,a,b,q)=>Math.exp(-(((x-a)**2+(z-b)**2)/(q*q)));
export const istWest=(x,z)=>x<WX,dschungel=(x,z)=>Math.min(1,gl(.22,.78,.16*rausch(x*.22,z*.22)+.09*rausch(x*.7,z*.7)+kreis(x,z,-11300,1650,1500)+kreis(x,z,-10300,2100,900)*.8)),
  salzig=(x,z)=>gl(.42,.62,kreis(x,z,-7740,760,430)+rausch(x*.5,z*.5)*.13);
function bodenWest(x,z,r){let c=mix(WUESTE,DUENE,gl(.35,.7,welle(x,z)));c=mix(c,GARRIGUE,Math.min(.85,kreis(x,z,-8500,1900,900)));c=mix(c,DSCHUNGEL,dschungel(x,z));return mix(c,SALZ,salzig(x,z))}
export function bodenNeu(x,z){let c;const r=rausch(x,z);if(x<WX)c=bodenWest(x,z,r);else if(z<0){c=mix(GR,WALD,gl(.42,.62,welle(x,z)));c=mix(c,HERBST,gl(-5200,-6300,-z*-1)*.0+gl(.2,.8,Math.sin(x*.0021+z*.0013))*.35);const s=gl(6250,7150,-z+r*60+190*rausch(x*.18,z*.18)-gl(-2300,-900,x)*420);c=mix(c,SCHNEE,s)}
  else{const g=(a,b,q)=>Math.exp(-(((x-a)**2+(z-b)**2)/(q*q)));let s=g(-4700,3900,1050),t=g(-900,3300,900)+g(-1900,2700,700),u=g(-5500,3150,520),e=g(-3300,2900,900)+g(-3700,3500,700),o=g(-3600,5800,700);c=mix(GR,SAV,Math.min(1,s*1.25));c=mix(c,SATT,Math.min(1,t));c=mix(c,SUMPF,Math.min(1,u*1.2));c=mix(c,TROCKEN,Math.min(.8,e*.8));c=mix(c,ROT,Math.min(.6,o*.6));const v=Math.hypot(x-VULKAN.x,z-VULKAN.z);c=mix(c,ASCHE,1-gl(260,700,v+r*50))}
  if(x>=WX){const g=grenzeAlt(x,z);if(g<620)c=mix(GR,c,gl(0,620,g+r*40))}
  const q=1+r*.05;return[Math.min(250,c[0]*q),Math.min(250,c[1]*q),Math.min(250,c[2]*q)]}
// ---------- Felder: höchstens zwei je Kachel, aus dem Kachelzufall ----------
export const HOEFE=[];                                              // Einzelhöfe, füllt neuland.js
const FK=new Map(),FARBEN=['#c9b25a','#8fa94a','#a38a5c','#d8c26a','#7f9f44','#b7a058'],REBEN=['#a08a52','#978650','#9a7a62'],bauer=(x,z)=>{if(z<-6650)return 0;if(x<WX)return Math.hypot(x+8450,z-1500)<650?2:Math.hypot(x+10300,z-1750)<600?1:0;const m=(a,b,r)=>Math.hypot(x-a,z-b)<r;return m(-900,-3680,900)||m(-960,-5460,700)||m(-1640,-6500,600)||m(-2560,4260,950)?1:m(-1260,5420,700)||m(-3720,3440,560)||m(-1720,2760,420)?2:0};
// Stuntschanzen am Straßenrand (Straßenpunkt, Fahrtrichtung); der Korridor davor und dahinter bleibt frei
export const STUNT=[['Fichtensprung',-1932,-4845,-1.03],['Eiskante',-3625,-6563,2.63],['Bergblick',-5265,-4210,-.75],['Olivenhüpfer',-2013,4187,-1.59],['Savannenflug',-4772,3886,-.54],['Weinbergsatz',-2366,3408,-1.92],['Dschungelsprung',-9001,1703,-.68],['Kaktusflieger',-11723,-1448,.85],['Wüstenadler',-9175,-2088,-1.54]].map(([n,x,z,a])=>{const S=Math.sin(a),K=Math.cos(a);return{n,x:x+S*35-K*8.6,z:z+K*35+S*8.6,h:a+.11}});
const stuntNah=(x,z)=>STUNT.some(s=>{const X=x-s.x,Z=z-s.z;if(X*X+Z*Z>26000)return false;const S=Math.sin(s.h),K=Math.cos(s.h),a=X*S+Z*K,r=X*K-Z*S;return a>-55&&a<140&&Math.abs(r)<9+Math.max(0,a)*.05});
export const sperr=(x,z,m=0)=>stuntNah(x,z)||ORTE_SEHEN.some(o=>(o.x-x)**2+(o.z-z)**2<(o.r+m)**2)||randNah(x,z,Math.min(m,6)+2);
export function felderIn(i,j){const k=i*100+j;let L=FK.get(k);if(L)return L;L=[];FK.set(k,L);const r=rng(k*31+5),x0=X0+i*T,z0=Z0+j*T;for(let v=0;v<5&&L.length<2;v++){const w=80+(r()*5|0)*20,d=60+(r()*4|0)*20,x=x0+20+(r()*Math.max(1,(T-40-w)/20)|0)*20,z=z0+20+(r()*Math.max(1,(T-40-d)/20)|0)*20,a=bauer(x+w/2,z+d/2),f=r();if(!a||x+w>x0+T-10||z+d>z0+T-10||L.some(q=>x<q[2]+8&&x+w>q[0]-8&&z<q[3]+8&&z+d>q[1]-8))continue;let ok=!HOEFE.some(h=>h.x>x-34&&h.x<x+w+34&&h.z>z-34&&h.z<z+d+34);for(let p=x-6;ok&&p<=x+w+6;p+=12)for(let q=z-6;q<=z+d+6;q+=12)if(kueste(p,q)>-30||inBerg(p,q)||aufStrasse(p,q,8)||gleisD(p,q)<12||vorort(p,q,12)||seeTiefe(p,q)>-1&&SEEN.some(s=>s.neu&&Math.hypot(p-s.x,q-s.z)<s.r*1.3+60&&Math.hypot(p-s.x,q-s.z)<seeRand(s,Math.atan2(p-s.x,q-s.z))+12)||sperr(p,q,8)){ok=false;break}if(ok)L.push([x,z,x+w,z+d,a==2&&f<.75?REBEN[f*4|0]:FARBEN[f*FARBEN.length|0],a==2&&f<.75?1:0])}return L}
export const feldBei=(x,z)=>{const i=Math.floor((x-X0)/T),j=Math.floor((z-Z0)/T);if(i<0||j<0||i>=NX||j>=NZ||!inNeu(x,z))return null;for(const f of felderIn(i,j))if(x>f[0]&&x<f[2]&&z>f[1]&&z<f[3])return f;return null};
// ---------- Bauplätze am Straßenrand (füllt neuland.js): gedrehte Rechtecke, vorn zur Straße ----------
export const RAND=[];
// Suchgitter (64 m), wächst mit RAND mit; m höchstens 40
const RZ=new Map();let RN=0;
export const randNah=(x,z,m=0)=>{for(;RN<RAND.length;RN++){const o=RAND[RN],q=o.R+42;for(let i=Math.floor((o.cx-q)/64);i<=Math.floor((o.cx+q)/64);i++)for(let j=Math.floor((o.cz-q)/64);j<=Math.floor((o.cz+q)/64);j++){const a=i*4096+j;(RZ.get(a)||RZ.set(a,[]).get(a)).push(o)}}
  const L=RZ.get(Math.floor(x/64)*4096+Math.floor(z/64));if(!L)return false;for(const o of L){const a=x-o.x,b=z-o.z,c=Math.cos(o.w),s=Math.sin(o.w),u=a*c-b*s,v=a*s+b*c;if(Math.abs(u)<o.b/2+m&&v>-o.t-m&&v<m)return true}return false};
