// Autoradio und Clubmusik: alles live aus Oszillatoren und Rauschen, eigene Muster, keine Dateien
export const SENDER=['Radio Asphalt','Hafen FM','Funkhaus','Bergwerk 101'];
const VOR=.25,MAX=40,hz=m=>440*2**((m-69)/12);
const zufall=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// Akkorde als [Grundton, ...Töne] in MIDI, ein Eintrag je Takt
const M=(g)=>[g,0,3,7,12],D=(g)=>[g,0,4,7,12],M7=g=>[g,0,3,7,10],D7=g=>[g,0,4,7,11],N=(g,d=4)=>[g,0,d,7,10,14];
const PLAN=[
  {bpm:104,swing:0,pegel:.36,leiter:[57,59,60,62,64,65,67],folge:[M(45),M(45),D(41),D(41),D(48),D(43),M(40),M(40),M(38),M(38),D(41),D(43),M(45),D(48),D(41),D(43)]},
  {bpm:76,swing:.3,pegel:.42,leiter:[62,64,65,69,72],folge:[M7(38),M7(43),D7(48),D7(41),D7(46),M7(43),M7(45),M7(45)]},
  {bpm:122,swing:.12,pegel:.5,leiter:[60,63,65,67,70],folge:[N(36,3),N(36,3),N(41),N(41),N(36,3),N(39),N(44),N(43),N(36,3),N(36,3),N(41),N(46),N(44),N(44),N(43),N(43)]},
  {bpm:172,swing:0,pegel:.38,leiter:[64,66,67,69,71,74],folge:[M(40),M(40),D(36),D(36),D(43),D(43),D(38),D(38),M(45),M(45),D(36),D(36),M(40),M(40),D(38),D(38)]}];
export function macheRadio(ctx,ziel){
  const nb=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),nd=nb.getChannelData(0),nr=zufall(7);for(let i=0;i<nd.length;i++)nd[i]=nr()*2-1;
  const aus=ctx.createGain();aus.connect(ziel);
  const cf=ctx.createBiquadFilter(),cg=ctx.createGain();cf.type='lowpass';cf.frequency.value=170;cf.Q.value=.8;cg.gain.value=0;cf.connect(cg);cg.connect(ziel);
  let enden=[],spitze=0,alte=[],an=-1,bus=null,uhr=null,cuhr=null,nah=0,jetzt=0;
  const frei=(t,d)=>{if(enden.length>=MAX)enden=enden.filter(e=>e>t);let n=0;for(const e of enden)if(e>t)n++;if(n>=MAX)return false;enden.push(t+d);spitze=Math.max(spitze,n+1);return true};
  const huelle=(g,t,v,d,a)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d)};
  const ton=(z,t,f,d,v,typ='triangle',cut=0,f2=0,a=.005)=>{a=Math.min(a,d*.5);if(!frei(t,d+.02))return;const o=ctx.createOscillator(),g=ctx.createGain();let b=null;o.type=typ;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d*.6);huelle(g,t,v,d,a);if(cut){b=ctx.createBiquadFilter();b.type='lowpass';b.Q.value=2;b.frequency.setValueAtTime(cut,t);b.frequency.exponentialRampToValueAtTime(Math.max(120,cut*.35),t+d);o.connect(b);b.connect(g)}else o.connect(g);g.connect(z);o.onended=()=>g.disconnect();o.start(t);o.stop(t+d+.02)};
  const rau=(z,t,d,v,typ,f,q=.7,halt=0)=>{if(!frei(t,d+.02))return;const s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=nb;s.loop=true;b.type=typ;b.frequency.value=f;b.Q.value=q;if(halt){g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v*.7,t+d*.8);g.gain.linearRampToValueAtTime(.0001,t+d)}else huelle(g,t,v,d,.002);s.connect(b);b.connect(g);g.connect(z);s.onended=()=>g.disconnect();s.start(t,(t*7.31)%.9);s.stop(t+d+.02)};
  const kick=(z,t,v=.5)=>ton(z,t,150,.26,v,'sine',0,44,.002),snare=(z,t,v=.25)=>{rau(z,t,.16,v,'highpass',1500);ton(z,t,210,.1,v*.7,'triangle',0,140)},hat=(z,t,v=.07,d=.04)=>rau(z,t,d,v,'highpass',7500),clap=(z,t,v=.25)=>{rau(z,t,.02,v*.7,'bandpass',1500,1.2);rau(z,t+.022,.14,v,'bandpass',1500,1.2)};
  // Melodie: je 4-Takt-Abschnitt ein fester Startwert, daraus Rhythmus und Tonschritte
  const melodie=(u,p,dichte)=>{const ab=u.takt>>2;if(u.mAb!==ab){u.mAb=ab;const r=zufall(u.i*977+ab*131+5);let k=r()*p.leiter.length|0;u.mel=[];for(let i=0;i<32;i++){k=Math.max(0,Math.min(p.leiter.length+2,k+Math.round(r()*4-2)));u.mel.push(r()<dichte*(i%4==0?1.6:i%2?.55:1)?k:-1)}}const k=u.mel[(u.takt%2)*16+u.s];return k<0?0:hz(p.leiter[k%p.leiter.length]+12*(k/p.leiter.length|0))};
  const SPIEL=[
    (z,t,u,p,c,r,l)=>{const s=u.s,g=c[0];if(s%4==0&&!(u.fill&&s>=12))kick(z,t);if(s==4||s==12){rau(z,t,.2,.2,'bandpass',1900,.5,1);ton(z,t,190,.12,.14,'triangle',0,130)}if(u.fill&&s>=10)ton(z,t,220-(s-10)*22,.16,.26,'sine',0,80);if(s%2==0)hat(z,t,s%4==2?.07:.035,s==14?.12:.04);
      if(s%2==0)ton(z,t,hz(g-(g>43?12:0)),l*1.8,.2,'sawtooth',520);const a=[0,1,2,3,2,1,3,2][(s+(u.takt&1)*3)%8];ton(z,t,hz(g+12+c[1+a]+(s>7?12:0)),l*1.6,.055,'square',2200);
      if(s==0)for(let i=1;i<4;i++)ton(z,t,hz(g+12+c[i]),l*16,.035,'sawtooth',900,0,.2);if(u.takt%16>3&&s%2==0){const f=melodie(u,p,.45);if(f){ton(z,t,f*2,l*4,.07,'sawtooth',2600);ton(z,t+l*3,f*2,l*3,.025,'sawtooth',1600)}}},
    (z,t,u,p,c,r,l)=>{const s=u.s,g=c[0];if(s==0||s==10||(s==7&&u.takt%4==3))kick(z,t,.4);if(s==4||s==12||(u.fill&&s==15))rau(z,t,.18,.17,'bandpass',1200,.6);if(s%2==0&&r()>.12)hat(z,t,.03+r()*.02);
      if(r()<.4)rau(z,t+r()*l,.006+r()*.008,.03+r()*.07,'highpass',2500+r()*3000);if(s==0)rau(z,t,l*16,.008,'bandpass',3200,.4,1);
      if(s==0||(s==8&&u.takt&1)){for(let i=1;i<5;i++)ton(z,t+i*.012,hz(g+12+c[i]+(i==1?12:0)),l*(s?8:14),.075,'triangle',1100,0,.01)}
      if(s==0||s==6||s==10)ton(z,t,hz(g-(g>40?12:0)+(s==10?7:0)),l*4,.26,'sine');if(s%2==0){const f=melodie(u,p,.34);if(f){ton(z,t,f,l*4,.09,'sine');ton(z,t,f*2,l*2,.02,'sine')}}},
    (z,t,u,p,c,r,l)=>{const s=u.s,g=c[0];if(s%4==0&&!(u.fill&&s==12))kick(z,t,.45);if(s==4||s==12||(u.fill&&s>12))clap(z,t,.22);if(s%4==2)hat(z,t,.085,.09);else if(r()>.35)hat(z,t,.03);
      const b=[0,0,1,0,0,0,1,1,0,0,1,0,0,1,1,0][s];if(b)ton(z,t,hz(g+(s==7||s==13?12:s==14?7:0)),l*1.5,.24,'sawtooth',700);
      const st=u.takt&1?[2,5,10,13]:[3,6,10];if(st.includes(s))for(let i=1;i<6;i++){const f=hz((g>40?g-12:g)+24+c[i]);ton(z,t,f,l*1.5,.045,'square',1700)}
      if(u.takt%8>3){const f=melodie(u,p,.32);if(f)ton(z,t,f*2,l*1.6,.06,'square',2400)}},
    (z,t,u,p,c,r,l)=>{const s=u.s,g=c[0];if(s==0||s==10||(u.takt%4==3&&s==6))kick(z,t,.48);if(s==4||s==12||(u.fill&&s>11))snare(z,t,u.fill&&s>12?.15+(s-12)*.03:.24);else if((s==7||s==9||s==15)&&r()<.5)snare(z,t,.06);if(s%2==0)hat(z,t,.06);else if(r()<.3)hat(z,t,.03);if(s==0&&u.takt%8==0)rau(z,t,.9,.09,'highpass',5000);
      if([0,3,6,10,13].includes(s)){const f=hz(g-(s==13?0:12)+(s==6?7:0));ton(z,t,f,l*3,.15,'sawtooth',650+r()*700);ton(z,t,f*1.008,l*3,.11,'sawtooth',600);ton(z,t,f,l*3,.14,'sine')}
      if(s==0&&u.takt%2==0)for(let i=1;i<4;i++)ton(z,t,hz(g+12+c[i]),l*31,.04,'sawtooth',1000,0,.25);if(u.takt%16>7&&s%2==0){const f=melodie(u,p,.42);if(f)ton(z,t,f*2,l*3.5,.07,'square',2400)}}];
  const neu=(i,t)=>({i,t:t+.06,s:0,takt:0,fill:false,r:zufall(i*31+99)});
  const plane=(u,p,now,fn)=>{const l=60/p.bpm/4;if(u.t<now-.02)u.t=now+.05;let n=0;while(u.t<now+VOR&&n++<16){fn(u,p,l,u.t+(u.s&1?p.swing*l:0));u.t+=l;if(++u.s>15){u.s=0;u.takt++;u.fill=u.takt%8==7}}};
  const CLUB={bpm:124,swing:0};
  const S={
    setze(i,t=ctx.currentTime){i=PLAN[i]?i:-1;if(i===an)return;if(bus){bus.gain.cancelScheduledValues(t);bus.gain.setTargetAtTime(0,t,.12);alte.push([bus,t+2])}an=i;bus=null;uhr=null;if(i<0)return;bus=ctx.createGain();bus.gain.setValueAtTime(0,t);bus.gain.setTargetAtTime(PLAN[i].pegel,t,.18);bus.connect(aus);uhr=neu(i,t)},
    schritt(t=ctx.currentTime){ // t nur für Tests (OfflineAudioContext)
      jetzt=t;if(enden.length>120)enden=enden.filter(e=>e>t);
      while(alte.length&&alte[0][1]<t)alte.shift()[0].disconnect();
      if(uhr)plane(uhr,PLAN[an],t,(u,p,l,z)=>SPIEL[an](bus,z,u,p,p.folge[u.takt%p.folge.length],u.r,l));
      if(nah>0){cuhr||=neu(9,t);plane(cuhr,CLUB,t,(u,p,l,z)=>{const s=u.s,g=[33,33,36,31][(u.takt>>1)%4];if(s%4==0)kick(cf,z,.6);else if(s%4==2||(s==15&&u.takt&1))ton(cf,z,hz(g),l*1.8,.4,'sawtooth');if(s==4||s==12)clap(cf,z,.3)})}else cuhr=null},
    laut(v){aus.gain.setTargetAtTime(Math.max(0,Math.min(1,+v||0)),ctx.currentTime,.05)},
    clubNaehe(v){v=Math.max(0,Math.min(1,+v||0));if(v<.01)v=0;if(v===nah)return;nah=v;cg.gain.setTargetAtTime(v*.35,ctx.currentTime,.15);cf.frequency.setTargetAtTime(130+v*170,ctx.currentTime,.2)},
    get stimmen(){return spitze}};
  return S}
