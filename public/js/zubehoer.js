// Zubehör für Figuren: Frisuren, Hüte, Brillen, Bärte, Rücken, Tattoos. Steht im Aussehen unter zub:{haar,hf,hut,br,bart,ru,ta}, auch Mitspieler sehen es
import {MB,M4,rgb,MAT as M} from './engine.js';
const S=M.STOFF,W='#ffffff';
// Alles im Kopfraum: Kopf reicht von y .025 bis .275, Gesicht bei z .11. Weiß wird mit der Haarfarbe eingefärbt
const T={haar:{
  locken:b=>{b.ball(0,.255,-.03,.155,.115,.15,W,S,9);for(let i=0;i<15;i++){const a=i*2.4,q=i%3;b.ball(Math.sin(a)*(.1+q*.02),.33-q*.075,Math.cos(a)*.1-.045,.062,.06,.062,W,S,7)}},
  iro:b=>{for(let i=0;i<7;i++)b.box(0,.3+Math.sin(i/6*3.14)*.035,.085-i*.037,.036,.13,.05,W,S,{ch:.01,rx:-.12*(i-2)})},
  zopf:b=>{b.box(0,.268,-.01,.225,.05,.235,W,S,{ch:.02}).box(0,.17,-.11,.225,.2,.03,W,S).ball(0,.25,-.14,.045,.045,.045,'#ff5a6a',0,8).box(0,.15,-.185,.065,.2,.06,W,S,{ch:.02,rx:-.3}).box(0,-.01,-.2,.05,.17,.05,W,S,{ch:.02,rx:.06})},
  bob:b=>{b.box(0,.272,-.005,.24,.055,.25,W,S,{ch:.02}).box(0,.15,-.115,.24,.27,.045,W,S,{ch:.015}).box(0,.243,.113,.22,.05,.022,W,S);for(const s of[1,-1])b.box(s*.12,.15,-.03,.03,.25,.17,W,S,{ch:.012})},
  dreads:b=>{b.box(0,.272,-.01,.235,.05,.24,W,S,{ch:.02});for(let i=0;i<13;i++){const a=1.15+i*.33;b.box(Math.sin(a)*.123,.12-(i%2)*.02,Math.cos(a)*.125,.03,.3,.03,W,S,{ch:.01})}}},
 hut:{
  cowboy:b=>{b.cyl(0,.285,-.005,.2,.19,.02,'#8a5a32',S,16).box(0,.35,-.005,.2,.13,.23,'#8a5a32',S,{ch:.045,top:.8}).box(0,.302,-.005,.215,.025,.245,'#3a2414',S);for(const s of[1,-1])b.box(s*.19,.302,0,.05,.018,.26,'#8a5a32',S,{rz:s*.7})},
  stroh:b=>{b.cyl(0,.285,-.005,.24,.23,.018,'#e8cc82',S,18).cyl(0,.34,-.005,.13,.115,.11,'#e8cc82',S,14).cyl(0,.302,-.005,.134,.134,.03,'#c8403a',S,14)},
  krone:b=>{b.cyl(0,.3,-.005,.128,.132,.06,'#ffd24a',M.METALL,14);for(let i=0;i<7;i++){const a=i/7*6.283;b.box(Math.sin(a)*.125,.355,Math.cos(a)*.125-.005,.034,.06,.014,'#ffd24a',M.METALL,{ry:a}).ball(Math.sin(a)*.126,.392,Math.cos(a)*.126-.005,.014,.014,.014,i&1?'#e8404a':'#4ab8f0',0,6)}},
  zipfel:b=>{b.cyl(0,.285,-.005,.135,.135,.055,'#fbfbf6',S,14).cyl(0,.35,-.015,.12,.08,.09,'#c8242c',S,12).cyl(.02,.42,-.05,.08,.03,.08,'#c8242c',S,10).box(.075,.42,-.09,.12,.035,.04,'#c8242c',S,{rz:-.5}).ball(.13,.385,-.09,.034,.034,.034,'#fbfbf6',S,8)},
  zylinder:b=>b.cyl(0,.285,-.005,.185,.185,.016,'#17181c',S,18).cyl(0,.39,-.005,.118,.126,.2,'#17181c',S,16).cyl(0,.315,-.005,.122,.122,.035,'#a02430',S,16),
  kopfh:b=>{b.box(0,.288,0,.2,.022,.045,'#22252b');for(const s of[1,-1])b.box(s*.112,.24,0,.022,.11,.04,'#22252b').cyl(s*.125,.165,-.005,.05,.05,.035,'#e8463a',0,12,'x')}},
 br:{
  sonne:b=>{for(const s of[1,-1])b.box(s*.052,.175,.121,.074,.046,.014,'#101216',M.METALL,{ch:.006}).box(s*.108,.182,.06,.008,.012,.12,'#101216');b.box(0,.186,.12,.03,.01,.01,'#101216')},
  rund:b=>{for(const s of[1,-1]){for(let i=0;i<10;i++){const a=i*.6283;b.box(s*.052+Math.cos(a)*.031,.175+Math.sin(a)*.031,.121,.02,.007,.008,'#c89a3a',M.METALL,{rz:a+1.571})}b.box(s*.108,.182,.06,.006,.008,.12,'#c89a3a')}b.box(0,.182,.12,.034,.007,.008,'#c89a3a')},
  stern:b=>{for(const s of[1,-1]){for(let i=0;i<5;i++){const a=i*1.2566+1.571;b.box(s*.054+Math.cos(a)*.024,.175+Math.sin(a)*.024,.121,.034,.02,.01,'#ff5aa0',0,{rz:a})}b.box(s*.054,.175,.123,.034,.034,.01,'#7a1a4a',M.METALL).box(s*.108,.182,.06,.008,.01,.12,'#ff5aa0')}b.box(0,.18,.12,.03,.01,.01,'#ff5aa0')}},
 bart:{
  voll:b=>b.box(0,.052,.095,.17,.075,.05,W,S,{ch:.02}).box(0,.1,.114,.1,.022,.014,W,S).box(.098,.09,.055,.02,.12,.08,W,S).box(-.098,.09,.055,.02,.12,.08,W,S),
  schnauz:b=>b.box(.026,.1,.119,.05,.02,.016,W,S,{rz:-.22}).box(-.026,.1,.119,.05,.02,.016,W,S,{rz:.22}),
  spitz:b=>b.box(0,.035,.108,.055,.06,.03,W,S,{ch:.01,top:1.3}).box(0,.1,.118,.07,.014,.012,W,S)},
 // Rücken: im Rumpfraum, Rücken bei z -.12
 ru:{
  rucksack:b=>{b.box(0,.3,-.2,.3,.4,.16,'#2f6fb8',S,{ch:.05}).box(0,.2,-.29,.22,.17,.05,'#24558e',S,{ch:.02}).box(0,.5,-.19,.12,.03,.03,'#1a2a3a');for(const s of[1,-1])b.box(s*.12,.36,.125,.045,.3,.012,'#24558e',S)},
  gitarre:b=>{b.ball(.02,.16,-.17,.15,.17,.05,'#b8642a',M.LACK,10).ball(.06,.34,-.17,.11,.12,.048,'#b8642a',M.LACK,10).cyl(.03,.22,-.218,.045,.045,.01,'#2a1408',0,12,'z').box(.16,.66,-.17,.045,.56,.03,'#4a2a14',0,{rz:-.27}).box(.245,.96,-.17,.075,.11,.03,'#2a1408',0,{rz:-.27})},
  fluegel:b=>{for(const s of[1,-1])for(let i=0;i<5;i++)b.box(s*(.13+i*.075),.44-i*.05,-.17-i*.012,.085,.42-i*.055,.02,i&1?'#cfe8ff':'#fbfdff',S,{rz:-s*(.35+i*.1),ch:.008})}},
 // Tattoos: im Raum des Unterarms, nur bei nackten Armen
 ta:{
  tribal:b=>{for(const[y,r]of[[-.05,.3],[-.1,-.3],[-.16,.3]])b.box(0,y,0,.089,.022,.099,'#1a2430',S,{rz:r});b.box(0,-.215,0,.088,.012,.098,'#1a2430',S)},
  flammen:b=>{for(let i=0;i<4;i++)for(const s of[1,-1])b.box(s*.043,-.23+i*.05,(i%2-.5)*.04,.004,.07,.026,i<2?'#e8641c':'#f2b21c',S,{rx:.3*s}).box((i%2-.5)*.04,-.23+i*.05,s*.048,.026,.07,.004,i<2?'#d8342a':'#f2a01c',S,{rz:.3*s})},
  sterne:b=>{for(let i=0;i<5;i++)for(const s of[1,-1])for(const r of[0,.785])b.box(s*.043,-.03-i*.05,(i%2-.5)*.04,.004,.022,.022,i&1?'#e8b020':'#2f6fd8',S,{rx:r}).box((i%2-.5)*.036,-.05-i*.045,s*.048,.022,.022,.004,i&1?'#2f6fd8':'#e8b020',S,{rz:r})}}};
export const ZUB=T;export const HF=['#17151a','#4a2c18','#8a5a2a','#e8c87a','#a3452a','#c8c8cc','#e84a8a','#2fa0d8','#4ab85a','#8a4ad8'];
const ME={},J=M4.id(),f3={};
const me=(E,s,k)=>{const n=s+k;if(!(n in ME)){const f=T[s]?.[k];if(!f)return ME[n]=null;const b=new MB();f(b);ME[n]=E.mesh(b)}return ME[n]};
export function kopfZub(E,H,z){const c=f3[z.hf]||(f3[z.hf]=rgb(HF[z.hf]||HF[0]));for(const s of['haar','bart','hut','br'])if(z[s]&&!(s=='haar'&&z.hut&&z.hut!='kopfh'&&z.hut!='krone'&&z.haar!='zopf'&&z.haar!='bob'&&z.haar!='dreads')){const m=me(E,s,z[s]);if(m)s=='haar'||s=='bart'?E.add(m,H,...c):E.add(m,H)}}
export const rumpfZub=(E,Q,z)=>{const m=z.ru&&me(E,'ru',z.ru);if(m)E.add(m,Q)};
export const armZub=(E,A,z)=>{const m=z.ta&&me(E,'ta',z.ta);if(m)E.add(m,A)};
// Geprüftes Zubehör eines Mitspielers
export function sauberZub(z){if(!z||typeof z!='object')return null;const o={};for(const s in T)if(typeof z[s]=='string'&&Object.hasOwn(T[s],z[s]))o[s]=z[s];o.hf=Math.min(HF.length-1,Math.max(0,z.hf|0));return Object.keys(o).length>1?o:null}
