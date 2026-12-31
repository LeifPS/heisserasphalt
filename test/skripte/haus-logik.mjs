// Logikprüfung ohne Browser: DOM und Grafik sind Attrappen
const nix=()=>{},el=()=>new Proxy(function(){},{get:(t,k)=>k in t?t[k]:k==Symbol.toPrimitive?()=>0:k=='width'?320:el(),set:(t,k,v)=>(t[k]=v,true),apply:()=>el(),construct:()=>el()});
globalThis.document=el();globalThis.window=globalThis;globalThis.addEventListener=nix;globalThis.matchMedia=()=>({matches:false,addEventListener:nix});globalThis.location={search:'',hash:'',host:'x',href:'http://x/'};globalThis.localStorage={getItem:()=>null,setItem:nix};globalThis.requestAnimationFrame=nix;globalThis.Path2D=class{};globalThis.devicePixelRatio=1;globalThis.Image=class{};
const P='/home/claude/heisserasphalt/public/js/',i=f=>import(P+f);
const {G}=await i('state.js'),O=await i('orte.js'),D=await i('dorf.js'),H=await i('haus.js'),V=await i('world.js'),MO=await i('models.js'),EN=await i('engine.js'),L=await i('neuleben.js'),K=await i('kinder.js'),PH=await i('physik.js'),SY=await i('symbole.js');
for(const h of H.HAEUSER)console.log(h.id,h.ort,h.x,h.z,JSON.stringify(H.heim(h)));
const kauf={};let L2=null,geld=[],msg='';
G.t=10;G.uhr=0;G.uhrV=0;G.me={x:0,z:0,y:.15,hp:100,geld:1e6,car:null,stat:{jobs:0,rennen:0}};G.cam={x:0,y:2,z:0};G.sterne=0;G.fx=G.fx||[];G.hud={menue(t,u,l){G.menu='laden';L2=l},zu(){G.menu=null},meldung(a,b){msg=a+' / '+b}};G.geld=g=>{G.me.geld+=g};
try{const e={};G.E={mesh:()=>({}),add:nix}}catch(e){}
Object.setPrototypeOf(MO.UV,new Proxy({},{get:()=>[0,0,1,1,5]}));(await i('draw.js')).initDraw({mesh:()=>({}),add:nix});MO.UV.zuverk??=[0,0,1,1,5];
const kind=process.argv[2]=='kinder';if(kind)try{K.aktiviere()}catch(e){console.log('aktiviere',e.message)}G.me.geld=1e6;
const klick=id=>{const a=L2().find(a=>a.id==id);if(!a)return console.log('  FEHLT',id,L2().map(a=>a.id).join());if(a.aus)return console.log('  AUS',id);G.me.geld-=a.p;a.f();return a};
const ang=()=>L.neuAngebot(),imm=s=>{for(let q=0;q<s*20;q++){G.t+=.05;for(const f of L.IMMER.slice(-1))f(.05)}};
for(const h of H.HAEUSER){const b=new EN.MB(),r=V.rng(5),k=new V.Bau(b,h.x,h.z,r);V.BLOCK[h.c](k);const s=h.rot?-1:1,m=G.me,hin=(x,z)=>{m.x=h.x+s*x;m.z=h.z+s*z;m.y=.15;imm(.1)},lok=()=>[(m.x-h.x)*s,(m.z-h.z)*s].map(v=>+v.toFixed(1));
 // Gehen mit echter Kollision (stoss) in kleinen Schritten
 const geh=(x,z)=>{for(let q=0;q<400;q++){const l=lok(),X=(m.x-h.x)*s,Z=(m.z-h.z)*s,d=Math.hypot(x-X,z-Z);if(d<.15)break;m.x+=s*(x-X)/d*.08;m.z+=s*(z-Z)/d*.08;V.stoss(m.x,m.z,.34,m.y,(a,c,t)=>{m.x+=a*t;m.z+=c*t})}imm(.05);return lok().join('/')};
 const o=[h.id];hin(h.hx,8);o.push('zu:'+geh(h.hx,3));let a=ang();o.push(a?.t);const g0=m.geld;a.f();klick('h-kauf');o.push('bezahlt '+(g0-m.geld),JSON.stringify(m.stat.haus));hin(h.hx,8);o.push('drin:'+geh(h.hx,4));const Z0=6-h.d/2;
 for(const n in h.o){if(!h.o[n])continue;hin(h.hx,4);const w=geh(h.hx+h.o[n][0],Z0+h.o[n][1]);o.push(n+'='+(ang()?.t||'KEIN')+' '+w)}
 hin(h.hx+h.o.bett[0],Z0+h.o.bett[1]);m.hp=40;const u0=G.uhrV;ang()?.f();klick('s-m');o.push('hp '+m.hp+' Uhr +'+(G.uhrV-u0|0));
 m.stat.autos=['limousine','coupe','sport','hyper','suv','kombi','muscle'];hin(h.gx,6.8);o.push(ang()?.t);
 ang().f();for(const q of m.stat.autos)if(!m.stat.haus.g.includes(q)&&m.stat.haus.g.length<h.pl)klick('g-'+q);o.push('Garage '+m.stat.haus.g);klick('g-'+m.stat.haus.g[0]);const c=[...G.cars.values()].find(c=>c.eigen);o.push('geholt '+c?.kind);c.hp=c.max*.4;m.car=c;c.drv={t:'me'};o.push(ang()?.t);ang()?.f();o.push('Menü '+L2().map(a=>a.id));klick('g-heil');o.push('heil '+(c.hp==c.max));klick('g-ab');o.push('weg '+!G.cars.has(c.id)+' '+m.stat.haus.g.length+' '+lok());for(const l of L.LEBEN)if(l.x==h.x&&l.z==h.z&&l.zeichne){h.tor=1;l.zeichne({mesh:()=>({}),add:nix},.01)}
 o.push(b.i?.length+' Ecken');console.log(o.join(' | '))}
G.sterne=2;G.unge=9;G.gesehen=false;G.abT=0;const v=H.HAEUSER.at(-1);G.me.x=v.x-10.5;G.me.z=v.z+2;imm(2);console.log('Versteck 2 s: +'+G.abT.toFixed(1),msg);G.gesehen=true;G.abT=0;imm(2);console.log('gesehen: +'+G.abT);
G.me.stat.haus=undefined;imm(1);console.log('ohne Haus ok',H.heim());process.exit(0)
