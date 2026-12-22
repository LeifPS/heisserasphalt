// Zusätzliche Fahrzeuge: erweitert SPEC, CARS, ZIVIL, PARK beim Import.
import {MB,MAT as M} from './engine.js';
import {SPEC,CARS,ZIVIL,PARK,SCHRIFT,loft,truckBase,cab,blaulicht,wheel,SED,decal,polFarbe,polTuer,DK,GU,CH,IN} from './models.js';
SCHRIFT.push(['fzAbs','PANNENHILFE','#1b1d21'],['fzMuell','STADTREINIGUNG','#ffffff']);
const PI=Math.PI,LK=['#ffffff',M.LACK],ME=[CH,M.METALL],SW=[DK,0];
// Rohr von Punkt a nach c
const rohr=(b,a,c,r,col=ME,n=7,r2=r)=>{let d=c.map((v,i)=>v-a[i]);const l=Math.hypot(...d)||1;d=d.map(v=>v/l);const h=Math.abs(d[1])>.9?[1,0,0]:[0,1,0],cr=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]];let u=cr(d,h);const ul=Math.hypot(...u);u=u.map(v=>v/ul);const w=cr(d,u),
  P=(o,q,i)=>{const t=i/n*PI*2;return o.map((v,k)=>v+q*(Math.cos(t)*u[k]+Math.sin(t)*w[k]))};
  for(let i=0;i<n;i++)b.poly([P(a,r,i),P(a,r,i+1),P(c,r2,i+1),P(c,r2,i)],...col);const A=[],C=[];for(let i=0;i<n;i++){A.push(P(a,r,n-i));C.push(P(c,r2,i))}b.poly(A,...col);b.poly(C,...col);return b};
const spiegel=(f)=>{f(1);f(-1)};
const zwei=(b,R,z,H,o)=>({L:2*z+2*R,W:.7,H,R,body:b,glass:null,inner:null,doors:[],wheel:wheel(R,o.rw||.13,o.rad??2,o.felge||'#8b9097'),wheels:[[0,R,z,1],[0,R,-z,0]],steer:null,seat:[0,o.sitz,o.sz],cam:[0,1.45,o.sz+.3]});

const motorrad=(pol)=>{const b=new MB(),R=.32,z=.72;
  // Rahmen und Schwinge
  spiegel(x=>{rohr(b,[x*.09,R,-z],[x*.1,.42,-.18],.028,SW);rohr(b,[x*.09,R,z],[x*.09,.62,z-.13],.034,ME);rohr(b,[x*.09,.62,z-.13],[x*.08,.98,z-.27],.024,ME);rohr(b,[x*.1,.42,-.18],[x*.05,.86,.36],.024,SW);rohr(b,[x*.1,.42,-.15],[x*.09,.76,-.55],.02,SW);rohr(b,[x*.11,.4,-.5],[x*.1,.72,-.36],.025,['#c43a2a',0]);
    rohr(b,[x*.05,1.0,z-.28],[x*.33,1.05,z-.4],.016,ME);rohr(b,[x*.25,1.04,z-.37],[x*.37,1.055,z-.42],.022,SW);rohr(b,[x*.2,1.03,z-.34],[x*.27,1.2,z-.3],.008,SW);b.box(x*.29,1.23,z-.3,.13,.08,.02,DK,0,{ch:.008});
    b.box(x*.15,.38,-.12,.13,.03,.07,DK);b.box(x*.17,.86,z-.2,.05,.04,.04,'#e8801a',M.LAMPE);b.box(x*.13,.74,-.8,.05,.04,.04,'#e8801a',M.LAMPE)});
  // Motor
  b.box(0,.42,.06,.26,.24,.42,'#4a4e55',M.METALL,{ch:.04});for(let i=0;i<5;i++)b.box(0,.56+i*.035,.17,.24,.018,.2,'#8b9097',M.METALL);b.cyl(0,.42,-.04,.11,.11,.31,'#7b8088',M.METALL,12,'x');
  rohr(b,[-.1,.58,.27],[-.15,.3,.24],.024);rohr(b,[-.15,.3,.24],[-.17,.29,-.2],.026);rohr(b,[-.17,.29,-.2],[-.2,.44,-.92],.04,ME,9,.052);
  // Tank, Sitz, Heck
  b.box(0,.85,.2,.3,.24,.54,...LK,{ch:.07,top:.8});b.cyl(0,.98,.24,.035,.035,.02,...ME,8);b.box(0,.78,-.26,.27,.09,.5,'#23201f',0,{ch:.035});b.box(0,.83,-.58,.23,.09,.3,'#23201f',0,{ch:.035});b.box(0,.74,-.62,.2,.09,.42,...LK,{ch:.03,topz:.95});spiegel(x=>b.box(x*.12,.64,-.22,.05,.18,.28,...LK,{ch:.02}));
  b.box(0,.74,-.86,.16,.06,.05,'#fff',M.RUECK,{ch:.01});b.box(0,.57,-.92,.13,.2,.015,'#f0f0ea');rohr(b,[0,.74,-.8],[0,.5,-.92],.018,SW);
  // Scheinwerfer, Schutzblech
  b.cyl(0,.87,z-.1,.1,.115,.13,...(pol?LK:SW),14,'z');b.cyl(0,.87,z-.025,.095,.085,.03,'#fff',M.LICHT,14,'z');b.box(0,1.0,z-.2,.17,.07,.06,DK,0,{ch:.02});
  for(let i=0;i<5;i++){const f=t=>[R+Math.sin(t)*(R+.035),z+Math.cos(t)*(R+.035)],a=f(.55+i*.4),q=f(.95+i*.4);b.poly([[-.075,...a],[.075,...a],[.075,...q],[-.075,...q]],...LK);b.poly([[-.075,...q],[.075,...q],[.075,...a],[-.075,...a]],...SW)}
  if(pol){spiegel(x=>{b.box(x*.28,.62,-.68,.2,.34,.46,...LK,{ch:.04});b.box(x*.385,.62,-.68,.012,.12,.42,'#0d47b8');decal(b,'polizei',x*.394,.62,-.68,.38,{ry:x*PI/2});b.box(x*.2,.98,z-.12,.09,.08,.07,'#2a66ff',M.BLAU,{ch:.02})});rohr(b,[0,.8,-.82],[0,1.25,-.82],.014,ME);b.box(0,1.29,-.82,.1,.1,.1,'#2a66ff',M.BLAU,{ch:.025});b.box(0,1.1,z-.12,.36,.26,.03,'#a9c4d2',M.METALL,{rx:-.4,top:.7,ch:.01})}
  return zwei(b,R,z,1.25,{sitz:.82,sz:-.22,rw:.15,rad:pol?0:1})};
SPEC.motorrad=()=>motorrad(0);
SPEC.roller=()=>{const b=new MB(),R=.24,z=.6;
  b.box(0,.3,.08,.34,.07,.5,...SW,{ch:.02});b.box(0,.26,.08,.36,.05,.54,...LK,{ch:.015});b.box(0,.58,.36,.4,.62,.07,...LK,{rx:-.2,ch:.025,top:.8});
  b.box(0,.5,-.45,.38,.38,.72,...LK,{ch:.09,top:.85});b.box(0,.74,-.38,.31,.1,.66,'#6a4630',0,{ch:.04});
  rohr(b,[.08,R,z],[.03,.62,z-.12],.024);rohr(b,[-.08,R,z],[-.03,.62,z-.12],.024);rohr(b,[0,.55,z-.12],[0,1.0,z-.26],.03);b.box(0,.48,z,.16,.05,.4,...LK,{ch:.02});
  b.box(0,1.0,z-.25,.22,.13,.16,...LK,{ch:.04});b.cyl(0,1.0,z-.15,.075,.07,.05,'#fff',M.LICHT,12,'z');
  spiegel(x=>{rohr(b,[x*.08,1.02,z-.27],[x*.3,1.04,z-.36],.014);rohr(b,[x*.2,1.03,z-.32],[x*.33,1.045,z-.37],.021,SW);rohr(b,[x*.2,1.03,z-.31],[x*.26,1.2,z-.28],.008);b.cyl(x*.26,1.23,z-.28,.05,.05,.02,...SW,10,'z');rohr(b,[x*.08,R,-z],[x*.1,.42,-.4],.03,SW)});
  b.box(0,.6,-.82,.15,.07,.05,'#fff',M.RUECK,{ch:.01});b.box(0,.44,-.84,.13,.15,.015,'#f0f0ea');rohr(b,[-.17,.26,-.4],[-.18,.28,-.86],.045);rohr(b,[.12,.79,-.76],[-.12,.79,-.76],.014);b.box(0,.9,-.72,.3,.24,.26,...SW,{ch:.04});b.box(0,.74,-.72,.14,.12,.2,...SW);
  return zwei(b,R,z,1.2,{sitz:.78,sz:-.25,rw:.12,rad:0,felge:'#d8d8d2'})};
SPEC.helizivil=()=>{const b=new MB(),g=new MB(),r=new MB(),h=new MB();
  b.ball(0,1.5,-1.05,.9,.93,.95,...LK,16);b.box(0,.86,.55,1.3,.16,1.9,...LK,{ch:.06});g.ball(0,1.5,.55,.95,.93,1.35,'#fff',M.GLAS,18);
  rohr(b,[0,1.65,-1.5],[0,1.95,-5.3],.36,LK,12,.13);b.box(0,2.3,-5.3,.08,1.2,.5,...LK,{shz:-.35,top:.8});b.box(0,1.88,-4.5,1.7,.05,.36,...LK);spiegel(x=>{b.box(x*.85,1.95,-4.5,.05,.4,.42,'#e8e6dc');
    rohr(b,[x*.98,.12,1.5],[x*.98,.12,-1.7],.045,SW);rohr(b,[x*.98,.12,1.5],[x*.98,.3,1.85],.045,SW);for(const z of[.75,-.95])rohr(b,[x*.98,.12,z],[x*.4,.88,z],.035,SW);
    b.box(x*.36,1.08,.2,.5,.14,.5,'#5a4030',0,{ch:.04}).box(x*.36,1.45,-.05,.48,.7,.13,'#5a4030',0,{ch:.04});b.box(x*.87,1.45,-1.0,.08,.12,.7,'#e8e6dc')});
  b.box(0,1.2,1.15,.9,.36,.22,IN,0,{ch:.05});b.box(0,1.3,1.03,.7,.14,.01,'#58c8e8',M.LEUCHT);rohr(b,[.36,.95,.7],[.36,1.35,.62],.018,SW);
  b.box(0,2.45,-.6,.6,.35,1.3,...LK,{ch:.1,top:.7});rohr(b,[0,2.5,-.5],[0,2.95,-.5],.06);b.cyl(0,.82,1.2,.1,.1,.08,'#fff',M.LICHT,12);b.box(0,1.95,-5.45,.08,.08,.08,'#fff',M.RUECK);
  r.cyl(0,0,0,.14,.1,.16,...ME,10);for(let i=0;i<3;i++)r.at(0,0,0,i*PI*2/3,()=>r.box(0,.03,2.25,.2,.03,4.3,DK).box(0,.03,4.2,.205,.035,.35,'#f2c230'));
  h.cyl(0,0,0,.05,.05,.1,...ME,8,'x');for(let i=0;i<2;i++)h.box(0,0,0,.03,i?.1:1.1,i?1.1:.1,'#d8d8d2');
  return{L:7,W:2.1,H:3,R:.3,body:b,glass:g,inner:null,doors:[],wheel:null,wheels:[],steer:null,rotor:{p:[0,2.98,-.5],m:r},heck:{p:[.17,2.05,-5.3],m:h},seat:[.36,1.15,.2],cam:[.36,1.85,.45]}};
SPEC.buggy=()=>{const b=new MB(),R=.42,W=.95;
  b.box(0,.45,0,1.1,.14,2.5,...SW,{ch:.03});b.box(0,.68,1.0,.95,.34,1.0,...LK,{ch:.08,topz:.8,top:.75});spiegel(x=>{
    b.box(x*.6,.62,.0,.1,.32,1.3,...LK,{ch:.03});const c=['#2b2e34',M.METALL];rohr(b,[x*.6,.75,.62],[x*.55,1.65,.15],.035,c);rohr(b,[x*.55,1.65,.15],[x*.55,1.65,-.75],.035,c);rohr(b,[x*.55,1.65,-.75],[x*.5,.7,-1.45],.035,c);rohr(b,[x*.55,1.65,-.7],[x*.6,.6,-.6],.03,c);rohr(b,[x*.6,1.1,-.62],[x*.58,.95,.5],.025,c);
    for(const z of[1.2,-1.2]){rohr(b,[x*.35,.55,z+.12],[x*.85,R,z],.03);rohr(b,[x*.35,.55,z-.12],[x*.85,R,z],.03);rohr(b,[x*.45,.95,z*.85],[x*.78,.45,z],.045,['#f2c230',0])}
    b.box(x*.3,.68,-.12,.44,.14,.48,'#24262c',0,{ch:.04}).box(x*.3,1.02,-.38,.42,.65,.12,'#24262c',0,{ch:.04,rx:-.15});b.cyl(x*.33,.82,1.5,.11,.12,.09,...SW,12,'z');b.cyl(x*.33,.82,1.555,.1,.09,.03,'#fff',M.LICHT,12,'z');b.box(x*.4,.72,-1.62,.16,.1,.05,'#fff',M.RUECK);rohr(b,[x*.2,.6,-1.4],[x*.24,.95,-1.75],.04)});
  for(const[y,z]of[[1.65,.15],[1.65,-.75],[.98,-1.2]])rohr(b,[.55,y,z],[-.55,y,z],.032,SW);for(const x of[.36,.12,-.12,-.36])b.cyl(x,1.76,.18,.08,.08,.07,'#fff',M.LICHT,10,'z');
  b.box(0,.72,-1.2,.6,.35,.6,'#6a6f77',M.METALL,{ch:.05});rohr(b,[.5,.5,1.72],[-.5,.5,1.72],.04);rohr(b,[.45,.5,1.72],[.35,.5,1.2],.03);rohr(b,[-.45,.5,1.72],[-.35,.5,1.2],.03);b.box(0,.9,.52,1.1,.16,.14,DK);b.cyl(.3,1.0,.32,.16,.16,.03,...SW,12,'z');
  return{L:3.5,W:1.95,H:1.8,R,body:b,glass:null,inner:null,doors:[],wheel:wheel(R,.36,3,'#d9d9d4'),wheels:[[W-.1,R,1.2,1],[-W+.1,R,1.2,1],[W-.1,R,-1.2,0],[-W+.1,R,-1.2,0]],steer:null,seat:[.3,.76,-.1],cam:[.3,1.45,-.05]}};
SPEC.stretchlimo=()=>{const m=loft({...SED,L:7.4,zf:2.8,zr:-2.7,zA:2.25,zRf:1.55,zRr:-2.25,zC:-2.95,zB:1.15,rad:2,kz:0,griff:CH,li:{led:1,band:1},grill:{w:.8,h:.2,dy:.17,n:3,c:'#dfe3e8',chrom:1},extra:(b,q)=>{spiegel(x=>{b.box(x*(q.W+.006),.52,0,.02,.04,3.9,...ME);for(const z of[.2,-.85,-1.9])b.box(x*q.W*.86,1.17,z,.09,.42,.09,DK,0,{rz:x*.35})})}});for(const z of[0,-1,-1.9])m.inner.box(.5,.5,z,.5,.2,.8,'#7a1f2a',0,{ch:.05});return m};
SPEC.muellwagen=()=>{const t=truckBase({L:7.6,W:2.4,H:3.2,R:.48,ax:[2.6,-1.5,-2.65],rw:.34,sill:.5}),{b,W,H}=t;cab(t,1.9,H,.5,2.6,.25);b.box(0,1.95,-.7,W*2,2.3,4.7,'#e8e6de',0,{ch:.16});for(let i=0;i<6;i++)spiegel(x=>b.box(x*(W+.02),1.95,1.3-i*.8,.06,2.0,.09,'#c9c7bd'));
  b.box(0,1.75,-3.35,W*1.96,2.5,.9,...LK,{ch:.1});b.box(0,1.3,-3.82,W*1.6,1.0,.05,DK);b.box(0,.85,-3.85,W*1.8,.12,.3,'#f2c230');spiegel(x=>{b.box(x*.85,1.1,-3.95,.08,.5,.1,...ME);b.cyl(x*.8,2.9,-3.6,.09,.09,.16,'#ffa21a',M.LAMPE,10);b.box(x*(W+.03),.95,-.3,.03,.14,4,'#f2c230');decal(b,'fzMuell',x*(W+.075),2.2,-.7,3.4,{ry:x*PI/2,h:.7})});b.box(0,.98,-4.12,.6,.85,.5,'#4a4e55',0,{ch:.04,top:1.1});
  // Schrift braucht dunklen Grund
  spiegel(x=>b.box(x*(W+.04),2.2,-.7,.06,.8,3.7,...LK));for(const z of[2.6,-1.5,-2.65])t.rad(z);t.lamp(.95);b.box(0,.62,H+.05,2.3,.26,.16,DK,0,{ch:.04});b.box(0,2.68,2.9,.9,.12,.2,'#ffa21a',M.LAMPE,{ch:.03});return t.out({seat:[.6,1.3,2.5],cam:[.55,2.05,3.2]})};
SPEC.cabrio=()=>{const b=new MB(),g=new MB(),R=.33,W=.9;
  b.box(0,.62,1.32,1.66,.5,1.65,...LK,{ch:.12,top:.92});b.box(0,.62,-1.45,1.66,.5,1.25,...LK,{ch:.12,top:.9});b.box(0,.36,0,1.68,.14,3.9,...SW,{ch:.03});b.box(0,.42,-.15,1.5,.05,1.8,'#2a1c16');
  spiegel(x=>{b.box(x*.8,.63,-.15,.13,.48,1.65,...LK,{ch:.035});b.box(x*.875,.76,-.5,.03,.03,.16,...ME);b.box(x*.4,.56,-.3,.52,.16,.52,'#a8643a',0,{ch:.05}).box(x*.4,.88,-.6,.5,.58,.14,'#a8643a',0,{ch:.05,rx:-.15});b.cyl(x*.62,.68,2.1,.12,.125,.12,...ME,14,'z');b.cyl(x*.62,.68,2.17,.11,.1,.03,'#fff',M.LICHT,14,'z');b.box(x*.62,.66,-2.07,.26,.12,.05,'#fff',M.RUECK,{ch:.015});rohr(b,[x*.74,.85,.55],[x*.66,1.3,.2],.024);b.box(x*.98,.95,.4,.18,.11,.07,...LK,{ch:.025});rohr(b,[x*.4,.32,-1.9],[x*.4,.32,-2.2],.04);
    for(const z of[1.35,-1.3]){const f=(q,r)=>[R+Math.sin(q)*r,z+Math.cos(q)*r];for(let i=0;i<8;i++){const u=i/8*PI,v=(i+1)/8*PI;b.poly([[x*.842,...f(u,.4)],[x*.842,...f(v,.4)],[x*.842,R,z]],'#0d0d0f');b.poly([[x*.842,...f(v,.4)],[x*.842,...f(u,.4)],[x*.842,R,z]],'#0d0d0f');for(const Q of[[[.84,.4],[.93,.4],[.93,.45],[.84,.47]]]){const S=[[x*.84,...f(u,.46)],[x*.93,...f(u,.42)],[x*.93,...f(v,.42)],[x*.84,...f(v,.46)]];b.poly(S,...LK);b.poly([...S].reverse(),...LK)}}}});
  rohr(b,[.66,1.3,.2],[-.66,1.3,.2],.024);const G=[[.73,.86,.54],[-.73,.86,.54],[-.65,1.29,.2],[.65,1.29,.2]];g.poly(G,'#fff',M.GLAS);g.poly([...G].reverse(),'#fff',M.GLAS);
  b.box(0,.78,.42,1.5,.18,.28,IN,0,{ch:.04});b.cyl(.4,.86,.2,.17,.17,.03,...SW,14,'z');b.box(0,.89,-.98,1.45,.13,.32,'#2a2522',0,{ch:.05});b.box(0,.62,2.14,.75,.2,.05,...SW,{ch:.02});b.box(0,.43,2.18,1.6,.09,.09,...ME,{ch:.03});b.box(0,.43,-2.1,1.6,.09,.09,...ME,{ch:.03});decal(b,'kz4',0,.56,-2.1,.44,{ry:PI});
  return{L:4.3,W:1.86,H:1.32,R,body:b,glass:g,inner:null,doors:[],wheel:wheel(R,.22,2,'#d5d8dc'),wheels:[[.8,R,1.35,1],[-.8,R,1.35,1],[.8,R,-1.3,0],[-.8,R,-1.3,0]],steer:null,seat:[.4,.64,-.3],cam:[.4,1.22,-.25]}};
SPEC.polizeibus=()=>{const m=SPEC.transporter(),b=m.body;spiegel(x=>{b.box(x*1.012,1.0,-.95,.03,.42,3.25,'#0d47b8');b.box(x*1.012,.72,-.95,.03,.12,3.25,'#d7e021');decal(b,'polizei',x*1.032,1.02,-.95,1.5,{ry:x*PI/2})});blaulicht(b,2.03,1.35,1.4);blaulicht(b,2.36,-2.3,1.4);decal(b,'polizeiB',0,1.85,-2.67,1.1,{ry:PI});return m};
SPEC.polizeimotorrad=()=>motorrad(1);
SPEC.militaerjeep=()=>loft({L:4.4,W:2.0,R:.45,sill:.46,zf:1.36,zr:-1.28,zA:.62,zRf:.42,zRr:-1.75,zC:-1.92,zB:-.36,zP:-1.8,yN:1.14,yA:1.2,yD:1.22,yR:1.9,nW:.97,tW:.98,hk:2.4,crown:.02,wr:.86,rad:3,rw:.34,felge:'#3f452f',deg:24,kz:7,li:{rund:1,w:.24,h:.1,rw:.12,rh:.18,rdy:.3},grill:{w:.8,h:.26,dy:.2,n:0},spiegel:DK,extra:(b,q)=>{b.box(0,.6,q.nz+.12,1.7,.18,.12,DK,0,{ch:.03});for(let i=-3;i<4;i++)b.box(i*.1,.96,q.nz+.01,.03,.22,.03,'#2c3022');b.box(0,1.98,-.7,1.4,.05,1.8,DK);b.box(.3,2.1,-.5,.6,.24,.8,'#4c5236',0,{ch:.05}).box(-.35,2.08,-1.1,.6,.2,.5,'#6b6243',0,{ch:.05});spiegel(x=>{b.box(x*.55,.9,q.hz-.09,.3,.42,.16,'#4c5236',0,{ch:.03})});rohr(b,[.85,1.2,-1.95],[.85,2.9,-2.05],.012,SW)}});
SPEC.abschlepper=()=>{const t=truckBase({L:6.6,W:2.2,H:2.5,R:.44,ax:[2.15,-1.9],rw:.32,sill:.46}),{b,W,H}=t;cab(t,1.35,H,.46,2.3,.5);b.box(0,.95,-1.0,W*2,.22,4.5,...LK,{ch:.03});b.box(0,1.1,-1.0,W*1.8,.1,4.4,'#565b62',M.METALL);spiegel(x=>{b.box(x*(W-.05),1.2,-1.0,.1,.2,4.4,'#f2c230');b.box(x*(W-.3),1.35,.75,.5,.5,.8,...LK,{ch:.04});rohr(b,[x*.45,1.1,-.2],[x*.12,2.35,-2.6],.07,['#f2c230',0]);rohr(b,[x*.45,1.1,-1.6],[x*.24,1.9,-1.75],.05);decal(b,'fzAbs',x*(W+.004),1.2,-1.0,1.6,{ry:x*PI/2,h:.17})});
  b.cyl(0,2.35,-2.6,.12,.12,.34,...ME,12,'x');rohr(b,[0,2.3,-2.72],[0,1.5,-2.72],.015,SW);b.box(0,1.42,-2.72,.1,.18,.06,...ME,{ch:.02});b.cyl(0,1.3,.1,.2,.2,.6,'#8b9097',M.METALL,12,'x');rohr(b,[0,.7,-3.1],[0,.45,-3.75],.07,SW);b.box(0,.45,-3.75,1.5,.1,.14,'#f2c230');b.box(0,2.38,1.7,1.1,.13,.22,'#ffa21a',M.LAMPE,{ch:.03});
  t.rad(2.15);t.rad(-1.9);t.lamp(.9);b.box(0,.55,H+.04,2.1,.24,.14,DK,0,{ch:.04});return t.out({seat:[.55,1.15,2.05],cam:[.5,1.85,2.65]})};
SPEC.traktor=()=>{const b=new MB(),g=new MB(),R=.75,r=.45;b.box(0,1.1,1.0,.8,.62,1.7,...LK,{ch:.08});b.box(0,.7,.5,.55,.35,2.6,...SW,{ch:.04});b.box(0,1.05,1.87,.6,.42,.05,...SW);spiegel(x=>{b.box(x*.28,1.28,1.9,.18,.12,.05,'#fff',M.LICHT);b.box(x*.8,1.55,-.75,.45,.08,1.3,...LK,{ch:.03});b.box(x*.8,1.35,-1.4,.45,.42,.08,...LK,{ch:.03});b.box(x*.85,1.4,-1.46,.2,.1,.04,'#fff',M.RUECK);for(const z of[.1,-1.15])rohr(b,[x*.58,1.2,z],[x*.55,2.45,z],.035,SW);const G=[[x*.57,1.6,.1],[x*.57,1.6,-1.15],[x*.55,2.42,-1.15],[x*.55,2.42,.1]];g.poly(G,'#fff',M.GLAS);g.poly([...G].reverse(),'#fff',M.GLAS)});
  const G=[[.57,1.45,.1],[-.57,1.45,.1],[-.55,2.42,.1],[.55,2.42,.1]];g.poly(G,'#fff',M.GLAS);g.poly([...G].reverse(),'#fff',M.GLAS);b.box(0,2.5,-.52,1.35,.12,1.55,...LK,{ch:.04});b.box(0,1.0,-.5,1.1,.12,1.4,...SW);b.box(0,1.22,-.7,.5,.14,.5,'#24262c',0,{ch:.04}).box(0,1.52,-.95,.48,.5,.12,'#24262c',0,{ch:.04});rohr(b,[0,1.3,.1],[0,1.55,-.15],.025,SW);b.cyl(0,1.56,-.17,.19,.19,.03,...SW,14,'z');rohr(b,[-.28,1.35,1.2],[-.28,2.2,1.2],.04);rohr(b,[.7,.45,1.25],[-.7,.45,1.25],.06,SW);rohr(b,[.7,R,-.75],[-.7,R,-.75],.09,SW);b.cyl(.4,2.64,-.9,.07,.07,.16,'#ffa21a',M.LAMPE,10);
  const v=wheel(r,.28,5,'#e8c832'),h=wheel(R,.44,5,'#e8c832');return{L:3.8,W:2.0,H:2.6,R,body:b,glass:g,inner:null,doors:[],wheel:h,wheel4:[v,v,h,h],wheels:[[.75,r,1.25,1],[-.75,r,1.25,1],[.8,R,-.75,0],[-.8,R,-.75,0]],steer:null,seat:[0,1.3,-.7],cam:[0,2.0,-.55]}};

Object.assign(CARS,{
  motorrad:{n:'Hornisse 700',v:68,a:15,g:1.15,m:.24,hp:45,w:450,f:['#c8241c','#1f5fb8','#22242a','#e0a11a'],zwei:1},
  roller:{n:'Biene 50',v:26,a:6,g:1.1,m:.12,hp:35,w:120,f:['#7fc4b4','#e9dfc4','#d9573a','#6a8fc0'],zwei:1},
  helizivil:{n:'Libelle',v:42,a:8,g:1,m:1.6,hp:180,w:3000,f:['#d8442a','#2a6a9a','#e8b52a'],flug:1},
  buggy:{n:'Dünenfloh',v:46,a:10,g:1.1,m:.8,hp:90,w:380,f:['#e8801a','#3f9a5a','#d9307a','#2a7ac0']},
  stretchlimo:{n:'Meridian Lang',v:46,a:6,g:.9,m:2.6,hp:140,w:1100,f:['#17181c','#eeeeea','#3a1420']},
  muellwagen:{n:'Müllwagen',v:32,a:4.5,g:.8,m:9,hp:320,w:600,f:['#e8701a','#2f8a4a']},
  cabrio:{n:'Riviera',v:56,a:10,g:1.1,m:1.2,hp:90,w:750,f:['#b81f2d','#7fb8c4','#e9e2cc','#1f3a5a']},
  polizeibus:{n:'Mannschaftswagen',v:48,a:8,g:.95,m:2.8,hp:200,w:600,f:['#eef1f4'],si:1,pol:1},
  polizeimotorrad:{n:'Polizeimotorrad',v:70,a:15,g:1.2,m:.28,hp:55,w:500,f:['#eef1f4'],si:1,pol:1,zwei:1},
  militaerjeep:{n:'Militär-Wühler',v:46,a:8.5,g:1.05,m:2.6,hp:300,w:900,f:['#5b6146'],pol:1},
  abschlepper:{n:'Abschlepper',v:38,a:5.5,g:.85,m:5,hp:240,w:650,f:['#d9dcdf','#2a5fa8','#c8302a']},
  traktor:{n:'Ackerbär',v:14,a:4,g:.95,m:3.2,hp:260,w:400,f:['#3f8a3a','#b8302a','#2a5fa0']}});
ZIVIL.push('motorrad','roller','stretchlimo','muellwagen','buggy','abschlepper','feuerwehr');
PARK.push('motorrad','roller','buggy','cabrio');
