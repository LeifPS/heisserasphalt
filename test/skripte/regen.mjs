// Regen: Bilder zu Fuß bei Tag, in schneller Fahrt, nachts und unter einem Dach (/tmp/regen_*.png), GL-Fehler, Rechenzeit
import {auf} from '../spiel.mjs';const A=await auf(8197,{w:900,h:506}),p=await A.neu('Leif',false),e=(f,a)=>p.evaluate(f,a),nur=process.argv[2];
await e(async()=>{window.S=(await import('/js/state.js')).G;window.PH=await import('/js/physik.js');window.V=await import('/js/world.js');S.me.schutz=1e9;
  // Uhr auf Regen stellen, nacht: Durchgang mit der gewünschten Helligkeit suchen
  window.regne=nacht=>{const u=S.uhr-(S.uhrV||0);let b,bw=9;for(let k=0;k<60;k++)for(const o of[900,1000,1100]){const z=k*1300+o-240,h=((z/1500*24)+15.5)%24,w=Math.abs(((h-(nacht?0:12)+36)%24)-12);if(z>u&&w<bw){bw=w;b=z}}S.uhrV=b-u;lauf(.1)};
  window.foto=()=>{for(let i=0;i<4;i++){HA.schritt(.033);HA.bild?HA.bild(.033):zeig()}return'regen '+S.regen.toFixed(2)+' nacht '+S.E.env.night.toFixed(2)+' GL '+S.E.gl.getError()}});
const bild=async(n,f)=>{if(nur&&!nur.includes(n))return;console.log(n,await e(f),await e(()=>{document.getElementById('hud').style.visibility='hidden';return foto()}));await p.screenshot({path:`/tmp/regen_${n}.png`,timeout:60000})};
if(nur!="zeit")await bild('fuss',()=>{regne(0)});
if(nur!="zeit")await bild('nacht',()=>{regne(1)});
// Unter dem breitesten Dach der Nähe: dort darf kein Tropfen fallen, draußen schon
if(nur!="zeit")await bild('dach',()=>{regne(0);const m=S.me,L=V.W.col.filter(c=>!c.o&&c.y0>2.4&&c.y0<7&&c.x1-c.x0>7&&c.z1-c.z0>5&&V.imNetz(c.x0,c.z0)&&V.frei(c.x0+2,1,(c.z0+c.z1)/2,c.x1-2,1,(c.z0+c.z1)/2)&&V.frei(c.x0+2,1,(c.z0+c.z1)/2,c.x0-14,1,(c.z0+c.z1)/2)),c=L[0];if(!c)return'kein Dach';m.x=(c.x0+c.x1)/2;m.z=(c.z0+c.z1)/2;m.y=.15;S.cam.yaw=-Math.PI/2;lauf(.1);return L.length+' Dächer'});
const auto=()=>{const m=S.me,c=PH.neuesAuto({kind:'sport',x:m.x,z:m.z,h:0,drv:{t:'me'}});m.car=c;const P=V.P||60;c.x=V.knoten(4);c.z=V.knoten(3);c.h=0;c.vz=38;c.vx=0};
await e(auto);await bild('fahrt',()=>{regne(0);const c=S.me.car;c.x=V.knoten(4);c.z=V.knoten(3);c.h=0;c.vx=0;c.vz=38;c.th=1});
if(nur!="zeit")await bild('cockpit',()=>{regne(0);S.cam.mode=2;const c=S.me.car;c.x=V.knoten(4);c.z=V.knoten(3);c.h=0;c.vx=0;c.vz=25;c.th=1});
console.log(await e(()=>{const g=S.E.gl,r=S.E.regen,z=f=>{const a=performance.now();for(let i=0;i<3;i++){f();S.E.render(S.t,[0,0,0])}g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));return(performance.now()-a)/3};S.E.regen=null;const o=z(()=>{});S.E.regen=r;return'ms je Bild (ohne GPU) ohne Regen '+o.toFixed(0)+', mit '+z(()=>{}).toFixed(0)}));
await A.ende();
