// Haustiere: laufen dem Spieler hinterher, sitzen im Auto mit, buddeln ab und zu etwas aus. Auch andere Spieler sehen sie (steht im Aussehen, look.tier).
import {MB,M4,MAT as M} from './engine.js';
import {G,cl,hyp,wd,lerp} from './state.js';
import {boden,hoehe} from './world.js';
import {LEBEN,IMMER,ANGEBOTE} from './neuleben.js';
const S=M.MATT,PI=Math.PI;
const vier=(c,c2,o={})=>({koerper(b){const L=o.l||.62,H=o.h||.34,D=o.d||.13;b.ball(0,H,0,D,D*1.05,L/2,c,S,12).ball(0,H-.02,L*.3,D*.98,D,D*1.2,o.brust||c,S,10);if(o.fleck)b.ball(.03,H+.05,-.08,D*.95,D*.8,.12,o.fleck,S,9);
    const k=[0,H+(o.hals??.17),L*.52];if(o.hals>.12)b.cyl(0,H+o.hals/2,L*.42,D*.55,D*.5,o.hals+.08,c,S,8);b.ball(...k,o.k||.105,o.k||.1,o.k||.11,c,S,12).ball(0,k[1]-.03,k[2]+.1,.05,.042,o.sch||.07,c2,S,8).ball(0,k[1]-.015,k[2]+.1+(o.sch||.07),.02,.016,.014,o.nase||'#1c1614',S,6);
    for(const s of[1,-1]){b.ball(s*.045,k[1]+.03,k[2]+.088,.016,.019,.01,'#14110f',S,6).ball(s*.041,k[1]+.036,k[2]+.097,.005,.006,.003,'#fff',M.LEUCHT,5);const e=o.ohr||[.03,.06,.02,.07,.09];b.ball(s*e[3],k[1]+e[4],k[2]-.01,e[0],e[1],e[2],o.ohrc||c2,S,7)}
    if(o.extra)o.extra(b,k,H,L);b.ball(0,H+(o.sh||.06),-L*.5-(o.sl||.1)*.7,o.sr||.025,o.sr2||o.sr||.025,o.sl||.1,o.sc||c,S,7)},bein(b){const H=o.h||.34;b.cyl(0,-(H-.06)/2,0,(o.b||.036)*.85,o.b||.036,H-.04,o.bc||c,S,7).ball(0,-(H-.09),.015,.042,.026,.052,c2,S,7)},H:o.h||.34,L:o.l||.62,D:o.d||.13,f:o.f||1});
const zwei=(bau,o={})=>({koerper:bau,bein(b){b.cyl(0,-.06,0,.014,.014,.12,o.bc||'#e89a2a',S,6).ball(0,-.12,.03,.035,.012,.05,o.bc||'#e89a2a',S,7)},H:.13,zwei:1,D:.06,L:0,f:1.5,fliegt:o.fliegt});
export const TIERE={
  dackel:{n:'Dackel',p:300,e:'🐕',...vier('#8a4a22','#5a2c14',{l:.8,h:.22,d:.11,hals:.13,ohr:[.025,.075,.045,.1,-.01],sch:.09,sr:.018,sl:.13,f:1.6})},
  hund:{n:'Golden Retriever',p:450,e:'🐶',...vier('#d8a45a','#c08a42',{l:.78,h:.46,d:.16,hals:.22,k:.12,sch:.09,ohr:[.028,.08,.05,.12,0],sr:.05,sl:.17,brust:'#ecc890'})},
  husky:{n:'Husky',p:600,e:'🐺',...vier('#6a747e','#f4f4f0',{l:.78,h:.46,d:.16,hals:.2,k:.12,sch:.08,brust:'#f4f4f0',ohr:[.035,.07,.025,.07,.12],ohrc:'#4a525a',sr:.05,sl:.15,sh:.2,bc:'#e8ecee'})},
  katze:{n:'Katze',p:250,e:'🐈',...vier('#e08a3a','#f6e2c8',{l:.52,h:.28,d:.095,hals:.15,k:.09,sch:.03,ohr:[.028,.05,.016,.055,.09],ohrc:'#c87428',sr:.02,sl:.18,sh:.16,nase:'#d86a7a',f:1.3})},
  katze2:{n:'Schwarze Katze',p:320,e:'🐈‍⬛',...vier('#24242a','#3a3a42',{l:.52,h:.28,d:.095,hals:.15,k:.09,sch:.03,ohr:[.028,.05,.016,.055,.09],sr:.02,sl:.18,sh:.18,nase:'#d86a7a',f:1.3})},
  hase:{n:'Kaninchen',p:180,e:'🐇',...vier('#f0ece4','#e0d8cc',{l:.36,h:.16,d:.11,hals:.09,k:.08,sch:.03,ohr:[.022,.13,.018,.035,.17],sr:.05,sl:.04,nase:'#e88a9a',f:2.2}),huepf:1},
  schwein:{n:'Minischwein',p:380,e:'🐖',...vier('#f0a8a8','#e08a92',{l:.62,h:.26,d:.17,hals:.06,k:.13,sch:.07,ohr:[.04,.05,.02,.08,.11],sr:.018,sl:.06,nase:'#b85a68',f:1.6})},
  ziege:{n:'Ziege',p:420,e:'🐐',...vier('#f2ece0','#d8ccb8',{l:.66,h:.42,d:.14,hals:.24,k:.1,sch:.09,ohr:[.07,.025,.02,.12,.03],sr:.03,sl:.05,sh:.12,fleck:'#7a5236',extra(b,k){for(const s of[1,-1])b.cyl(s*.04,k[1]+.15,k[2]-.03,.02,.006,.16,'#8a7a62',S,6);b.ball(0,k[1]-.15,k[2]+.1,.02,.07,.02,'#e8e0d0',S,6)}})},
  waschbaer:{n:'Waschbär',p:700,e:'🦝',...vier('#7a7a7e','#e8e4dc',{l:.5,h:.24,d:.13,hals:.12,k:.1,sch:.05,ohr:[.03,.04,.018,.07,.09],sr:.055,sl:.17,sh:.05,extra(b,k){for(const s of[1,-1])b.ball(s*.05,k[1]+.025,k[2]+.075,.036,.024,.022,'#26262a',S,8)},f:1.5})},
  loewe:{n:'Löwenbaby',p:2500,e:'🦁',...vier('#e0b060','#f4dca8',{l:.66,h:.34,d:.14,hals:.17,k:.12,sch:.05,ohr:[.035,.035,.02,.09,.1],sr:.018,sl:.17,sc:'#c08a3a',f:1.2,extra(b,k){for(let i=0;i<9;i++){const a=i/9*6.283;b.ball(Math.sin(a)*.12,k[1]+Math.cos(a)*.12,k[2]-.04,.05,.05,.05,'#a8642a',S,7)}}})},
  leguan:{n:'Leguan',p:520,e:'🦎',...vier('#5aa04a','#8ac06a',{l:.6,h:.13,d:.075,hals:.05,k:.07,sch:.07,ohr:[.01,.01,.01,.05,.01],sr:.03,sl:.32,sh:-.02,f:2,extra(b,k,H,L){for(let i=0;i<8;i++)b.ball(0,H+.075,L*.35-i*.08,.008,.035,.022,'#e8b03a',S,5)}})},
  kroete:{n:'Schildkröte',p:350,e:'🐢',...vier('#7a9a4a','#8aaa5a',{l:.42,h:.13,d:.1,hals:.06,k:.06,sch:.03,ohr:[.004,.004,.004,.03,0],sr:.015,sl:.03,f:1.1,extra(b,k,H){b.ball(0,H+.03,-.02,.19,.13,.22,'#6a4a2a',S,8,{flat:1})}})},
  pinguin:{n:'Pinguin',p:900,e:'🐧',...zwei(b=>{b.ball(0,.36,0,.15,.25,.14,'#1c2430',S,14).ball(0,.33,.045,.115,.21,.11,'#f6f6f2',S,12).ball(0,.63,.01,.1,.1,.1,'#1c2430',S,12).ball(0,.6,.055,.065,.05,.055,'#f6f6f2',S,8).cyl(0,.61,.13,.028,.006,.09,'#f0a02a',S,7,'z');for(const s of[1,-1])b.ball(s*.155,.36,0,.025,.15,.06,'#141a24',S,8).ball(s*.04,.655,.088,.014,.016,.008,'#0c0c10',S,6)})},
  huhn:{n:'Huhn',p:150,e:'🐔',...zwei(b=>{b.ball(0,.24,-.01,.12,.12,.17,'#f8f4ea',S,12).ball(0,.3,-.17,.05,.12,.06,'#e8e0d0',S,8).ball(0,.42,.11,.06,.08,.06,'#f8f4ea',S,10).cyl(0,.42,.19,.02,.004,.06,'#f0a02a',S,6,'z');for(let i=0;i<3;i++)b.ball(0,.51,.14-i*.035,.012,.03,.022,'#e0302a',S,6);b.ball(0,.37,.165,.014,.03,.012,'#e0302a',S,6);for(const s of[1,-1])b.ball(s*.045,.44,.145,.01,.012,.008,'#111',S,5).ball(s*.115,.25,-.02,.025,.08,.12,'#ece4d4',S,8)})},
  flamingo:{n:'Flamingo',p:1100,e:'🦩',...zwei(b=>{b.ball(0,.75,-.02,.13,.13,.2,'#f58aa8',S,12).ball(0,.78,-.2,.05,.06,.1,'#e8648a',S,8);for(let i=0;i<8;i++){const t=i/7;b.ball(0,.8+t*.5,.15+Math.sin(t*5)*.07,.035,.055,.035,'#f79ab4',S,7)}b.ball(0,1.33,.12,.055,.055,.07,'#f58aa8',S,9).ball(0,1.31,.2,.022,.022,.05,'#f8e8d8',S,7).ball(0,1.285,.245,.02,.028,.02,'#1c1a1c',S,6);for(const s of[1,-1])b.ball(s*.045,1.345,.15,.01,.012,.008,'#111',S,5).cyl(s*.05,.4,0,.014,.014,.6,'#e8648a',S,6)},{bc:'#e8648a'})},
  papagei:{n:'Papagei',p:800,e:'🦜',...zwei(b=>{b.ball(0,.16,0,.07,.11,.07,'#e0302a',S,10).ball(0,.3,.01,.06,.06,.06,'#e0302a',S,10).ball(0,.29,.06,.022,.035,.03,'#f4ecd8',S,7).ball(0,.02,-.07,.025,.12,.04,'#2f6fd8',S,7);for(const s of[1,-1])b.ball(s*.035,.315,.045,.014,.016,.01,'#fff',S,6).ball(s*.038,.315,.052,.006,.008,.005,'#111',S,5)},{fliegt:1})}};
// Was es in welcher Gegend zu kaufen gibt
export const auswahl=v=>!v?['hund','katze','hase','dackel']:v.z<-6400?['pinguin','husky','katze','waschbaer']:v.x<-6700?['leguan','kroete','papagei','loewe']:v.sued?['flamingo','papagei','schwein','ziege']:v.x<-4000?['katze2','hund','papagei','schwein']:v.z<-3300?['waschbaer','huhn','husky','hase']:['dackel','katze2','kroete','huhn'];
const NAMEN=['Bello','Krümel','Socke','Flocke','Pepper','Keks','Momo','Rudi','Nala','Pixel','Balu','Mango','Waffel','Zorro','Lotte','Gurke'];
const N={},m0=M4.id(),m1=M4.id(),m2=M4.id(),m3=M4.id();
const netz=(E,k,t)=>N[k+t]??=(()=>{const b=new MB();TIERE[k][t](b);return E.mesh(b)})();
// t: {k,x,y,z,h,v,g(ang),sitzt}
export function malTier(E,t){const T=TIERE[t.k];if(!T)return;const v=Math.min(1,(t.v||0)/2),g=(t.g||0)*T.f;let y=t.y+(T.huepf?Math.abs(Math.sin(g*.5))*.16*v:Math.abs(Math.sin(g))*.025*v);
  if(T.fliegt)y+=1.55+Math.sin(G.t*2.2)*.1;const nick=t.sitzt&&!T.zwei?-.38:0;M4.trs(m0,t.x,y-(nick?T.H*.22:0),t.z,t.h,nick,T.zwei?Math.sin(g)*.09*v:0);E.add(netz(E,t.k,'koerper'),m0);
  if(T.fliegt){const w=netz(E,t.k,'fluegel');for(const s of[1,-1]){M4.trs(m1,s*.06,.2,0,0,0,s*Math.sin(G.t*17)*.8);M4.mul(m2,m0,m1);if(s<0){M4.trs(m1,0,0,0,PI);M4.mul(m3,m2,m1);E.add(w,m3)}else E.add(w,m2)}return}
  const B=netz(E,t.k,'bein');if(T.zwei){if(t.k=='flamingo'){for(const s of[1,-1]){M4.trs(m1,s*.05,.12,Math.sin(g+(s>0?0:PI))*.1*v,0);M4.mul(m2,m0,m1);E.add(B,m2)}}else for(const s of[1,-1]){M4.trs(m1,s*T.D,.13,0,0,Math.sin(g+(s>0?0:PI))*.6*v);M4.mul(m2,m0,m1);E.add(B,m2)}return}
  for(const s of[1,-1])for(const q of[1,-1]){M4.trs(m1,s*T.D*.62,T.H-.05,q*T.L*.32,0,(nick&&q<0?-1.1:-nick*.9)+Math.sin(g+(s*q>0?0:PI))*.7*v);M4.mul(m2,m0,m1);E.add(B,m2)}}
TIERE.papagei.fluegel=b=>b.ball(.12,0,0,.14,.015,.07,'#f0c02a',S,8).ball(.22,0,-.01,.1,.012,.06,'#2f6fd8',S,8);
// ---------- Begleiter ----------
const akte=()=>G.me.stat.tiere||(G.me.stat.tiere={hat:{},an:null}),L=new Map();
export const meins=()=>akte();
export function nimm(k){const a=akte();a.an=k;melde()}
export function kaufe(k){const a=akte();a.hat[k]=NAMEN[Math.random()*NAMEN.length|0];nimm(k);return a.hat[k]}
function melde(){const l=G.me.stat.look;G.netz?.ev({k:'look',l:{...G.meinLook(),tier:akte().an}})}
const look0=()=>{const f=G.zeigLook;G.zeigLook=()=>{f?.();if(akte().an)melde()}};let init=0,fund=70;
function folge(q,z,dt,k,imAuto){let t=L.get(q);if(!t||t.k!=k||hyp(t.x-z.x,t.z-z.z)>28)L.set(q,t={k,x:z.x-Math.sin(z.h)*1.4,z:z.z-Math.cos(z.h)*1.4,y:z.y,h:z.h,v:0,g:0,st:0});t.weg=imAuto;if(imAuto){t.x=z.x;t.z=z.z;return}
  const S1=Math.sin(z.h),K=Math.cos(z.h),tx=z.x-S1*1.1+K*.8,tz=z.z-K*1.1-S1*.8,dx=tx-t.x,dz=tz-t.z,d=hyp(dx,dz),lauf=d>(t.v>.2?.35:1.1)?Math.min(9,d*2.4+.6):0;t.v=lerp(t.v,lauf,Math.min(1,dt*7));if(t.v>.1&&d>.05){const w=Math.min(d,t.v*dt);t.x+=dx/d*w;t.z+=dz/d*w;t.h+=wd(t.h,Math.atan2(dx,dz))*Math.min(1,dt*9);t.st=0}else{t.st+=dt;if(t.st>1)t.h+=wd(t.h,Math.atan2(z.x-t.x,z.z-t.z))*Math.min(1,dt*3)}t.g+=t.v*dt*6;t.sitzt=t.st>2.5;const y=hoehe(t.x,t.z,z.y+.6);t.y=lerp(t.y,Math.abs(y-z.y)<1.4?y:z.y,Math.min(1,dt*12))}
IMMER.push(dt=>{const m=G.me;if(!m)return;if(!init){init=1;look0()}const a=m.stat.tiere;if(a?.an&&TIERE[a.an]){folge('ich',m,dt,a.an,!!m.car||!!m.fahrt||m.tot);
    if(!m.car&&!G.job&&!G.menu&&(fund-=dt)<0){fund=150+Math.random()*120;const g=20+(Math.random()*9|0)*10;G.geld(g);G.ton?.kasse();G.hud.meldung(a.hat[a.an]+' hat etwas gefunden!',`+${g} $`,3)}}else L.delete('ich');
  for(const s of G.spieler.values())if(s.k?.tier&&TIERE[s.k.tier]&&s.da)folge(s.id,s,dt,s.k.tier,!!s.car||!!s.zug);else L.delete(s.id);for(const q of L.keys())if(q!='ich'&&!String(q).startsWith('_')&&!G.spieler.has(q))L.delete(q)});
export const begleite=(q,k,z,dt)=>folge(q,z,dt,k,false),entlasse=q=>L.delete(q);
LEBEN.push({x:0,z:0,r:1e9,zeichne(E){for(const t of L.values())if(!t.weg&&hyp(t.x-G.cam.x,t.z-G.cam.z)<70)malTier(E,t)}});
ANGEBOTE.push(()=>{const m=G.me,t=L.get('ich');if(!t||t.weg||m.car||G.job||m.v>.3||t.st<1||hyp(t.x-m.x,t.z-m.z)>1.9||(t.lieb||0)>G.t)return null;const n=akte().hat[t.k];return{t:n+' streicheln',kinder:true,f(){t.lieb=G.t+25;G.ton?.klingel?.(t.x,t.z);for(let i=0;i<9;i++)setTimeout(()=>G.E?.part?.(t.x,t.y+.5+i*.05,t.z,.12,1,.35,.5,.9,1),i*40);G.hud.meldung(n+' freut sich',['Wedelt wie verrückt.','Schmiegt sich an dich.','Will noch mehr.','Bester Tag überhaupt.'][Math.random()*4|0],2)}}});
