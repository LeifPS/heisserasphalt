// Autoradio und Clubmusik: eigene Lieder als fertige Aufnahmen (public/musik, gemacht mit werkstatt/musik/lieder.py)
export const SENDER=['Radio Asphalt','Hafen FM','Funkhaus','Bergwerk 101','Costa FM'];
export const TITEL=['Heißer Asphalt','Hafenlicht','Funkhaus','Bergwerk Blues','Costa Caliente'];
const DATEI=['heisser-asphalt','hafenlicht','funkhaus','bergwerk-blues','costa-caliente'],PEGEL=[.8,.98,.8,.86,.83],CLUB=4;
export function macheRadio(ctx,ziel){
  const aus=ctx.createGain();aus.connect(ziel);
  // Club: dieselbe Aufnahme, durch die Wand hört man vor allem den Bass
  const cf=ctx.createBiquadFilter(),cg=ctx.createGain();cf.type='lowpass';cf.frequency.value=170;cf.Q.value=.8;cg.gain.value=0;cf.connect(cg);cg.connect(ziel);
  const lager=new Map();let an=-1,sp=null,club=null,nah=0,nr=0,fehler='';
  // Nur gebrauchte Lieder im Speicher halten, ein entpacktes Lied ist groß
  const hole=i=>{let p=lager.get(i);if(!p){p=fetch(new URL(`../musik/${DATEI[i]}.mp3`,import.meta.url)).then(r=>{if(!r.ok)throw Error('Musik '+r.status);return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).catch(e=>{fehler=e.message;lager.delete(i);return null});lager.set(i,p)}return p};
  const raeume=()=>{for(const i of[...lager.keys()])if(i!==an&&!(nah>0&&i==CLUB))lager.delete(i)};
  // Der Sender läuft weiter, auch wenn keiner zuhört: Stelle aus der Uhrzeit, so hören alle dasselbe
  const spiele=async(i,z,v,noch)=>{const b=await hole(i);if(!b||!noch())return null;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.loop=true;g.gain.value=0;g.gain.setTargetAtTime(v,ctx.currentTime,.2);s.connect(g);g.connect(z);s.start(0,(Date.now()/1000+i*37)%b.duration);return{weg(){g.gain.setTargetAtTime(0,ctx.currentTime,.12);s.stop(ctx.currentTime+.8);s.onended=()=>g.disconnect()}}};
  return{
    async setze(i){i=DATEI[i]?i:-1;if(i===an)return;an=i;const mein=++nr;sp?.weg();sp=null;raeume();if(i<0)return;const n=await spiele(i,aus,PEGEL[i],()=>nr===mein);if(n)nr===mein?sp=n:n.weg()},
    schritt(){},
    laut(v){aus.gain.setTargetAtTime(Math.max(0,Math.min(1,+v||0)),ctx.currentTime,.05)},
    async clubNaehe(v){v=Math.max(0,Math.min(1,+v||0));if(v<.01)v=0;if(v===nah)return;nah=v;cg.gain.setTargetAtTime(v*.6,ctx.currentTime,.15);cf.frequency.setTargetAtTime(150+v*v*2600,ctx.currentTime,.2);if(v&&!club){club=1;club=await spiele(CLUB,cf,1,()=>nah>0)}else if(!v&&club&&club!==1){club.weg();club=null;raeume()}},
    get stand(){return{an,laeuft:!!sp,club:!!club,lager:lager.size,fehler}}}}
