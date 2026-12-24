// Sichere Shader (klein, ohne Schleifen mit offener Länge) und einzeln zuschaltbare Bildeffekte.
// Jeder Effekt ist ein eigener Mini-Shader. Scheitert er, läuft das Spiel ohne ihn weiter; geht dabei die Grafik verloren, bleibt er beim nächsten Start aus.
const lese=k=>{try{return JSON.parse(localStorage.getItem('ha-grafik-'+k))}catch{return null}},setze=(k,v)=>{try{v==null?localStorage.removeItem('ha-grafik-'+k):localStorage.setItem('ha-grafik-'+k,JSON.stringify(v))}catch{}};
// Merker: vor jedem Versuch wird der Name abgelegt, nach einer Weile ohne Absturz wieder gelöscht. Sperren laufen nach 14 Tagen ab.
export const versuch={aus:lese('aus')||{},jetzt:null,
  start(n){if(Date.now()-(this.aus[n]||0)<12096e5)return false;this.jetzt=n;setze('probe',n);return true},
  gut(){this.jetzt=null;setze('probe',null)},
  schlecht(n){this.aus[n]=Date.now();setze('aus',this.aus);this.gut()}};
{const p=lese('probe');if(p)versuch.schlecht(p)}
let verloren=false;globalThis.addEventListener?.('pagehide',()=>{if(!verloren)versuch.gut()});

export const SKY=`
uniform vec3 uSun,uSunCol,uZen,uHor;uniform float uNight,uTime;
vec3 skyCol(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uZen,pow(h,.52));float s=max(dot(d,uSun),0.);
 c+=uSunCol*(pow(s,6.)*.09+pow(s,48.)*.22);return c;}`;
export const VS1=`#version 300 es
precision highp float;precision highp int;
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aC;layout(location=3)in vec2 aU;
layout(location=4)in vec3 m0;layout(location=5)in vec3 m1;layout(location=6)in vec3 m2;layout(location=7)in vec3 m3;layout(location=8)in vec4 aT;
uniform mat4 uVP;uniform float uTime,uWind;out vec3 vW,vN;out vec4 vC;out vec2 vU;flat out int vM;flat out vec4 vT;
void main(){mat3 R=mat3(m0,m1,m2);vW=R*aP+m3;vN=R*aN;vM=int(aC.a*255.+.5);
 float h=vM==17?clamp(aP.y*.13,0.,1.):aT.a>15.?aP.y*1.6:0.;vW.xz+=vec2(sin(uTime*1.7+m3.x*.4+vW.x*.3+vW.z*.2),cos(uTime*1.3+vW.z*.4))*h*.08*uWind;
 vC=vec4(pow(aC.rgb,vec3(2.2)),1.);vU=aU;vT=aT;gl_Position=uVP*vec4(vW,1.);}`;
// uN: Rauschtextur (R Körnung, G Wolken, B Risse, A Ziegel) ersetzt gerechnetes Rauschen
export const FS1=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;
in vec3 vW,vN;in vec4 vC;in vec2 vU;flat in int vM;flat in vec4 vT;out vec4 o;
uniform vec3 uEye,uFog;uniform sampler2DShadow uS0,uS1;uniform mat4 uL0,uL1;uniform sampler2D uAt,uN;uniform float uNass;
uniform vec4 uLP[10];uniform vec4 uLC[10];uniform vec4 uLD[10];uniform int uLN;`+SKY+`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float shadow(vec3 w,vec3 n){
 vec4 p=uL0*vec4(w+n*.05,1.);vec3 q=p.xyz*.5+.5;float e=max(abs(p.x),abs(p.y));float s=1.;
 if(e<.98&&q.z<1.){s=0.;float t=1./2048.;float w=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,R=mix(1.5,3.1,smoothstep(8.,60.,length(uEye-vW)));for(int i=0;i<10;i++){w+=2.4;s+=texture(uS0,vec3(q.xy+vec2(cos(w),sin(w))*sqrt((float(i)+.5)*.1)*t*R,q.z-.0007));}s*=.1;if(e<.88)return s;}
 vec4 r=uL1*vec4(w+n*.4,1.);q=r.xyz*.5+.5;float s2=1.;if(max(abs(r.x),abs(r.y))<1.&&q.z<1.)s2=texture(uS1,vec3(q.xy,q.z-.0012));
 return e<.98?mix(s,s2,smoothstep(.88,.98,e)):s2;}
vec3 env(vec3 r){vec3 c=skyCol(vec3(r.x,abs(r.y),r.z));float b=smoothstep(.02,-.10,r.y-.10*step(.1,sin(r.x*9.)*sin(r.z*7.)));
 return mix(c,uHor*.30+vec3(.012),b);}
void main(){
 vec3 N=normalize(vN),V=normalize(uEye-vW);if(dot(N,V)<0.&&vM!=13&&vM!=17)N=-N;if(vM==13&&N.y<0.)N=-N;int f=int(vT.a+.5);
 vec2 P=abs(N.y)>.4?vW.xz:vec2(vW.x+vW.z,vW.y);vec4 d=texture(uN,P*.23),e=texture(uN,P*.031);float m=texture(uN,vW.xz*.0021).g,wo=texture(uN,vW.xz*.0009+uTime*.0011).g;
 vec3 c=vC.rgb,em=vec3(0);float gl=.0,sp=.06,mt=0.,al=1.,nah=exp(-length(uEye-vW)*.045);
 if((vM==1||vM==18||vM==0)&&nah>.08&&abs(N.y)<.4){bool z=vM==18||vM==1&&c.r>c.b*1.75&&c.r>c.g*1.35;vec4 k=texture(uN,P*.23+vec2(.0035,0.)),l=texture(uN,P*.23+vec2(0.,.0035));vec2 g=z?vec2(d.a-k.a,d.a-l.a)*.9:vec2(d.r-k.r,d.r-l.r)*.35;vec3 T=normalize(vec3(N.z,0.,-N.x));N=normalize(N+(T*g.x+vec3(0.,1.,0.)*g.y)*nah);}
 if(vM==1){ // Fassade mit Fenstern: vU = Fensterspalte / Stockwerk
  vec2 q=fract(vU),i=floor(vU);vec2 w=fwidth(vU)+1e-4;float far=smoothstep(.35,.9,max(w.x,w.y));
  vec2 a=smoothstep(vec2(.17,.24)-w,vec2(.17,.24)+w,q)*(1.-smoothstep(vec2(.83,.82)-w,vec2(.83,.82)+w,q));float g=mix(a.x*a.y,.38,far);
  vec2 b=smoothstep(vec2(.11,.17)-w,vec2(.11,.17)+w,q)*(1.-smoothstep(vec2(.89,.88)-w,vec2(.89,.88)+w,q));
  c*=c.r>c.b*1.75&&c.r>c.g*1.35?.5+.7*d.a:.72+.36*e.g+.2*d.r;
  if(abs(vN.y)>.5)g=0.;else c*=mix(1.,.62,(b.x*b.y-a.x*a.y)*(1.-far))*(1.-.2*smoothstep(.95,1.,q.y)*(1.-far));
  float r=h21(i+7.3),s=h21(i*1.7+3.1);vec3 room=mix(vec3(.035,.05,.065),mix(vec3(.30,.28,.24),vec3(.17,.10,.08),step(.93,r)),step(.62,r)*step(1.25-r,q.y));
  float lit=step(mix(1.1,.52,uNight),s);c=mix(c,room,g);gl=g*.9;sp=mix(.04,.5,g);N=normalize(N+(vec3(r,s,fract(r*7.))-.5)*g*.07);
  em+=g*lit*1.18*mix(vec3(1.,.62,.28),vec3(.75,.85,1.),step(.8,h21(i+1.9)))*(.22+.9*r*r)*(.45+.8*q.y)*1.6*uNight;
  c*=mix(.66,1.,smoothstep(0.,5.,vW.y));}
 else if(vM==2){c*=pow(vT.rgb,vec3(2.2));gl=.5;sp=.9;}
 else if(vM==3){gl=.55;sp=.8;mt=1.;}
 else if(vM==4)em=c*1.35*pow(vT.rgb,vec3(2.2));
 else if(vM==5){vec2 w=texture(uN,vW.xz*.05+uTime*.01).gr-texture(uN,vW.xz*.05-uTime*.013).rg;N=normalize(vec3(w.x,5.,w.y));gl=.75;sp=1.;}
 else if(vM==6){al=.42;gl=.85;sp=1.;c=vec3(.02,.035,.045);}
 else if(vM==7){gl=.3;em=(f&1)!=0?vec3(2.6,2.5,2.2)*(.6+uNight*1.6):vec3(.05);}
 else if(vM==8){c=vec3(.45,.01,.01);gl=.25;em=vec3(1.,.03,.02)*((f&2)!=0?3.2:((f&1)!=0?.9:.08));}
 else if(vM==9){vec2 z=abs(fract(vW.xz*.8)-.5);float he=step(.17,c.g),nd=exp(-length(uEye-vW)*.03),t=abs(abs(fract(vU.x)-.5)-.21);
  c*=(.52+.5*d.r+.55*e.g)*(1.-.22*he)*(1.-.32*(1.-he)*smoothstep(.72,.95,e.b)*smoothstep(.45,.6,m+e.r*.2))*(1.-.3*he*nd*smoothstep(.478,.49,max(z.x,z.y)));
  if(vU.x>0.)c*=1.-.22*smoothstep(.11,.02,t);
  float pf=smoothstep(.56,.66,e.g*.72+d.g*.28)*uNass;c*=1.-.45*uNass;gl=uNass*.12+pf*.7;sp=.12+uNass*.6;}
 else if(vM==10)c*=pow(vT.rgb,vec3(2.2));
 else if(vM==11||vM==15){bool on=(f&4)!=0;float ph=fract(uTime*1.9+(vM==15?.5:0.));float k=on?step(ph,.5)*(.5+.5*step(.5,fract(ph*8.))):.0;vec3 q=vM==11?vec3(.04,.22,1.):vec3(1.,.05,.03);c=q*.4;gl=.3;em=q*k*7.;}
 else if(vM==12||vM==16){vec4 t=texture(uAt,vU);if(t.a<.5)discard;c=pow(t.rgb,vec3(2.2))*vC.rgb;gl=.05;if(vM==16)em=c*(.3+uNight*3.4);}
 else if(vM==13){float g=smoothstep(.02,.12,c.g-max(c.r,c.b)),k=clamp(m*1.5-.45+(e.g-.5)*1.1,0.,1.);
  c=mix(c*.8,mix(vec3(.058,.102,.027),vec3(.148,.142,.055),k)*(.35+2.*c.g),g*.88)*vT.rgb*(.42+.62*d.r+.5*e.r)*mix(.6,1.,smoothstep(-.8,-.35,vW.y));}
 else if(vM==17){c*=(.62+.75*d.r)*vT.rgb;sp=.1;}
 else if(vM==18){c*=.5+.7*d.a;sp=.1;}
 else if(vM==19)em=c*(.10+.25*uNight);
 else if(vM==20){vec2 z=vec2(vW.x+vW.z,vW.y-.2)*vec2(1.2,1.5),i=floor(z),q=fract(z);float k=h21(i),s=step(.08,q.x)*step(q.x,.5+.45*k)*step(.12,q.y)*step(q.y,.45+.45*k)*step(.25,fract(k*7.));
  c=mix(vec3(.21,.16,.11)*(.8+.4*step(.12,q.y)),mix(vec3(.42),.40+.3*cos(6.3*(k+vec3(0.,.33,.67))),.45)*(.4+.6*fract(k*13.)),s)*(.35+.25*vW.y);em=c*mix(.10,1.2,uNight);gl=.6;sp=1.;}
 else if(vM==14){em=c*(.15+uNight*5.);}
 if((f&8)!=0){c*=.22;gl*=.1;em*=.0;}
 float nl=max(dot(N,uSun),0.);float sh=nl>0.?shadow(vW,normalize(vN)*sign(dot(vN,uSun)))*mix(1.,.45,smoothstep(.52,.66,wo)):0.;
 vec3 H=normalize(V+uSun);float up=N.y*.5+.5;
 vec3 amb=mix(uHor*vec3(.27,.245,.21)+uSunCol*.045,uZen*.72+uHor*.27,up)+vec3(.012,.014,.022);
 if(vM==17||vM==13)em+=c*uSunCol*sh*pow(max(dot(-V,uSun),0.),4.)*.5;
 vec3 L=c*(uSunCol*nl*sh+amb)*(1.-mt*.55);
 float fr=pow(1.-max(dot(N,V),0.),4.);
 if(gl>0.){vec3 r=reflect(-V,N);vec3 q=env(r);float k=mt>0.?gl:gl*mix(.2,1.,fr)*1.25;L=mt>0.?mix(L,q*c*1.5,k):L+q*k*mix(1.,.55,al<1.?0.:1.);}
 L+=uSunCol*sh*sp*pow(max(dot(N,H),0.),mix(22.,240.,clamp(gl*1.4,0.,1.)))*(gl>.2?2.2:.35);
 if(vM==2)L+=c*uSunCol*sh*pow(max(dot(N,H),0.),14.)*.28;
 for(int i=0;i<uLN;i++){vec3 d=uLP[i].xyz-vW;float r=uLP[i].w,q=length(d);if(q<r){d/=q;float a=1.-q/r;a*=a;float cn=uLD[i].w>-1.?smoothstep(uLD[i].w,uLD[i].w+.12,dot(-d,uLD[i].xyz)):1.;L+=c*uLC[i].rgb*a*cn*(max(dot(N,d),0.)*.85+.15);if(gl>.08){vec3 h2=normalize(d+V);h2.y*=1.+2.*uNass;L+=uLC[i].rgb*sqrt(a)*cn*gl*pow(max(dot(N,normalize(h2)),0.),vM==9?40.:90.)*.9;}}}
 L+=em;
 float D=length(uEye-vW);float fg=1.-exp(-pow(D*uFog.x,1.6));vec3 fc=skyCol(normalize(vec3(-V.x,max(-V.y,.0)+.02,-V.z)));L=mix(L,fc,fg);
 if(al<1.)al=clamp(al+fr*.5+(gl*.1),0.,.92);else al=D;
 o=vec4(L,al);}`;
// Himmel: Wolken aus der Rauschtextur, von der Sonne beleuchtet, Sonnenscheibe, Mond und Sterne
export const SKYF=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform mat4 uIV;uniform vec3 uEye;uniform sampler2D uN;`+SKY+`
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float fb(vec2 p){return textureLod(uN,p*.055,0.).g*.60+textureLod(uN,p*.17+.3,0.).g*.27+textureLod(uN,p*.55,0.).g*.13;}
void main(){vec4 a=uIV*vec4(u*2.-1.,1.,1.);vec3 d=normalize(a.xyz/a.w-uEye);vec3 c=skyCol(d);
 float s=dot(d,uSun),k=0.;
 if(d.y>.005){vec2 p=d.xz/(d.y+.16)*1.5+uTime*.004;float w=fb(p),l=fb(p+uSun.xz*.30/(.4+uSun.y));k=smoothstep(.50,.62,w)*smoothstep(.005,.12,d.y);
  float t=clamp(.62+(w-l)*3.4-(w-.55)*1.1,0.,1.);vec3 hell=uHor*.62+uSunCol*(.26+.35*pow(max(s,0.),5.)),dk=uZen*.42+uHor*.42;
  k*=.92;if(uNight>.2){vec2 q=d.xz/(d.y+.3)*90.;vec2 g=fract(q)-.5;float r=h(floor(q));c+=step(.98,r)*smoothstep(.16,.0,length(g))*uNight*(.4+40.*(r-.98))*smoothstep(.09,.2,uSunCol.b)*vec3(.9,.95,1.);}
  c=mix(c,mix(dk,hell,t),k);}
 vec3 m=normalize(uSun+vec3(.012,.009,0.));float n=uNight*step(uSunCol.r,.5);
 c+=uSunCol*(1.-k*.9)*mix(smoothstep(.9993,.9997,s)*9.+pow(max(s,0.),900.)*1.5,smoothstep(.99955,.9997,s)*(6.-4.*smoothstep(.9996,.9998,dot(d,m))),n);
 o=vec4(c,2000.);}`;
export const CF1=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uT,uB,uB2,uA,uR,uSp;uniform float uBl,uSt,uV;uniform vec2 uAp;uniform vec3 uFx;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture(uT,u).rgb;if(uV>.01){vec2 z=(vec2(.5,.52)-u);float k=smoothstep(.12,.62,length(z))*uV*.05;c=c*.34+texture(uT,u+z*k).rgb*.27+texture(uT,u+z*k*2.).rgb*.22+texture(uT,u+z*k*3.).rgb*.17;}vec4 q=texture(uSp,u);c=c*(1.-q.a)+q.rgb;float a=(texture(uA,u+uAp*vec2(1.,.4)).r+texture(uA,u+uAp*vec2(-.4,1.)).r+texture(uA,u+uAp*vec2(-1.,-.4)).r+texture(uA,u+uAp*vec2(.4,-1.)).r)*.25;
 c*=mix(a,1.,smoothstep(1.2,3.,max(c.r,max(c.g,c.b))));c+=(texture(uB,u).rgb*.30+texture(uB2,u).rgb*.36)*uBl+texture(uR,u).rgb*uSt;
 c=pow(aces(c*1.02),vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.07);c=mix(c,c*c*(3.-2.*c),.24);c*=mix(vec3(.95,.99,1.06),vec3(1.02,1.,.975),smoothstep(.1,.8,l));
 vec2 v=u-.5;float r=dot(v,v);c*=1.-r*.34;c=mix(c,vec3(.75,.04,.03),uFx.x*smoothstep(.06,.5,r));c=mix(c,vec3(l*.75),uFx.y);
 o=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5)-.5)/255.,1.);}`;
// ---------- Einzelne Effekte ----------
// Umgebungsverdeckung in halber Auflösung aus der Entfernung im Alphakanal
const AOF=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uT;uniform vec2 uPr,uPx;
vec3 vp(vec2 q){return normalize(vec3((q*2.-1.)*uPr,-1.))*min(textureLod(uT,q,0.).a,900.);}
void main(){vec3 p=vp(u),a=vp(u+vec2(uPx.x,0.))-p,a2=p-vp(u-vec2(uPx.x,0.)),b=vp(u+vec2(0.,uPx.y))-p,b2=p-vp(u-vec2(0.,uPx.y));
 vec3 n=normalize(cross(abs(a2.z)<abs(a.z)?a2:a,abs(b2.z)<abs(b.z)?b2:b));float R=mix(.6,2.2,smoothstep(4.,50.,-p.z)),s=0.,w=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283;
 for(int i=0;i<10;i++){w+=2.4;vec3 d=vp(u+vec2(cos(w),sin(w))*(float(i)+.6)*.1*R/(-p.z)/uPr*.5)-p;float l=length(d)+1e-3;s+=max(dot(n,d)/l-.1,0.)*smoothstep(R*2.2,0.,l);}
 o=vec4(vec3(mix(max(1.-s*.30,.15),1.,smoothstep(90.,170.,-p.z))),1.);}`;
// Sonnenstrahlen: helle Himmelsstellen zur Sonne hin verwischt, Viertelauflösung
const STF=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uT;uniform vec2 uS;
void main(){vec2 d=(uS-u)*.075,q=u+d*fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5);vec3 s=vec3(0.);
 for(int i=0;i<12;i++){vec4 c=textureLod(uT,q,0.);s+=min(c.rgb,vec3(3.))*step(1500.,c.a)*(1.-float(i)*.06);q+=d;}
 o=vec4(s/12.*smoothstep(1.1,.1,length((u-uS)*vec2(1.5,1.))),1.);}`;
// Spiegelbild der Umgebung auf nassen Straßen und dem Meer: Strahl im fertigen Bild verfolgt, halbe Auflösung
const SPF=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uT,uN;uniform vec2 uPr,uPx;uniform mat3 uC;uniform vec3 uEye;uniform float uNass,uTime;
vec3 vp(vec2 q){return normalize(vec3((q*2.-1.)*uPr,-1.))*min(textureLod(uT,q,0.).a,900.);}
void main(){o=vec4(0.);vec4 c=textureLod(uT,u,0.);if(c.a>170.)return;vec3 p=vp(u),w=uC*p+uEye;bool meer=w.y<-.35;if(!meer&&(uNass<.03||c.g>max(c.r,c.b)*1.13))return;
 vec3 a=vp(u+vec2(uPx.x,0.))-p,a2=p-vp(u-vec2(uPx.x,0.)),b=vp(u+vec2(0.,uPx.y))-p,b2=p-vp(u-vec2(0.,uPx.y));vec3 n=uC*normalize(cross(abs(a2.z)<abs(a.z)?a2:a,abs(b2.z)<abs(b.z)?b2:b));if(n.y<.93)return;
 vec3 v=normalize(w-uEye);float k;vec3 m=vec3(0.,1.,0.);
 if(meer){vec2 s=texture(uN,w.xz*.045+uTime*.012).rg-texture(uN,w.xz*.045-uTime*.01).gr;m=normalize(vec3(s.x*.10,1.,s.y*.10));k=.62;}
 else{float f=smoothstep(.52,.66,texture(uN,w.xz*.031).g*.72+texture(uN,w.xz*.23).g*.28),g=texture(uN,w.xz*.23).r-.5;m=normalize(vec3(g*.05*(1.-f),1.,g*.05*(1.-f)));k=uNass*mix(.34,.95,f);}
 vec3 r=reflect(v,m);if(r.y<.004)return;float fr=.10+.9*pow(1.-max(dot(-v,m),0.),3.),t=.35,h=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));
 for(int i=0;i<22;i++){float dt=t*(.30+.08*h);t+=dt;vec3 q=(w+r*t-uEye)*uC;if(q.z>-.2)return;vec2 z=q.xy/-q.z/uPr*.5+.5;if(z.x<0.||z.x>1.||z.y<0.||z.y>1.)return;vec4 e=textureLod(uT,z,0.);float l=length(q);
  if(e.a<l-.02&&e.a>l-dt*1.6-.5){float ra=smoothstep(0.,.09,min(min(z.x,1.-z.x),min(z.y,1.-z.y)))*smoothstep(170.,90.,c.a);o=vec4(min(e.rgb,vec3(5.)),1.)*k*fr*ra;return;}}}`;
// Wasser: Wellen, Tiefenfarbe und Brandung aus der Uferkarte
const WVS=`#version 300 es
precision highp float;layout(location=0)in vec3 aP;uniform mat4 uVP;out vec3 vW;void main(){vW=aP;gl_Position=uVP*vec4(aP,1.);}`;
const WFS=`#version 300 es
precision highp float;in vec3 vW;out vec4 o;uniform vec3 uEye;uniform float uFog,uWind;uniform sampler2D uW,uK;uniform vec4 uKR;`+SKY+`
void main(){vec2 p=vW.xz;float t=uTime,D=length(uEye-vW);vec3 V=(uEye-vW)/D;
 vec4 a=texture(uW,p*.021+t*vec2(.011,.007)),b=texture(uW,p*.057-t*vec2(.013,-.017)),e=texture(uW,p*.0043+t*.0016);
 float d=texture(uK,(p-uKR.xy)*uKR.zw).r*90.-10.,ru=smoothstep(2.,30.,d)*.6+.4;
 vec2 s=((a.rg-.5)*1.1+(b.rg-.5)*.8+(e.rg-.5)*1.3)*ru*(.6+.25*uWind)/(1.+D*.004);vec3 N=normalize(vec3(s.x,1.,s.y));
 float w=sin(d*.52+t*.9+e.b*10.),fr=.02+.98*pow(1.-max(dot(N,V),0.),5.);
 vec3 c=mix(vec3(.10,.34,.30),vec3(.012,.085,.125),smoothstep(0.,34.,d));c=mix(c,vec3(.34,.33,.22),smoothstep(5.,0.,d)*.7);c*=.75+.5*a.b;
 float f=smoothstep(.55,1.,w)*smoothstep(24.,3.,d)*smoothstep(.25,.7,b.b)+smoothstep(2.6,.4,d+w*1.1)*.9+smoothstep(.70,.80,a.b*.6+e.b*.5)*smoothstep(30.,60.,d)*.5*uWind;f=clamp(f*(.35+b.a),0.,1.);
 vec3 li=uSunCol*max(uSun.y,0.)*.9+uHor*.45+uZen*.4,r=reflect(-V,N);r.y=abs(r.y)+.02;
 vec3 L=mix(c*li,skyCol(normalize(r)),clamp(fr,0.,.85));L+=uSunCol*pow(max(dot(N,normalize(V+uSun)),0.),260.)*4.*(1.-f);L=mix(L,li*.62,f*.85);
 L=mix(L,skyCol(normalize(vec3(-V.x,max(-V.y,0.)+.02,-V.z))),1.-exp(-pow(D*uFog,1.6)));o=vec4(L,D);}`;
const LEER=[255,255,255,255];
// Welche Effekte es gibt, in der Reihenfolge des Zuschaltens
const FOLGE=['bloom','wasser','ao','spiegel','strahl'];
export class Effekte{
  constructor(E,fsq){this.E=E;this.fsq=fsq;this.z={};this.p={};this.n=0;this.stK=0;this.gras=this.fein=true;this.warte=40;const gl=E.gl;this.weiss=this.punkt(gl,LEER);this.kein=this.punkt(gl,[0,0,0,255]);this.par=gl.getExtension('KHR_parallel_shader_compile');this.zf={ao:[1],strahl:[2],spiegel:[1]};this.spK=0;this.meer=0;
    this.quell={wasser:[WVS,WFS],ao:[fsq,AOF],strahl:[fsq,STF],spiegel:[fsq,SPF]};for(const k of FOLGE)this.z[k]='warte';if(E.alt||E.hoch)for(const k of['wasser','ao','strahl','spiegel'])this.z[k]='aus';if(!E.hdr)this.z.ao=this.z.strahl=this.z.spiegel='aus'}
  punkt(gl,c){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(c));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);return t}
  an(k){return this.z[k]=='an'&&(k!='wasser'||!!this.ufer)}
  // nach jedem Bild: prüft den laufenden Versuch und schaltet den nächsten Effekt zu
  schritt(){const gl=this.E.gl;this.n++;if(this.fertig||gl.isContextLost())return;const v=versuch.jetzt;
    if(v&&this.z[v]=='an'&&this.n<this.bis&&this.n%4==1){const e=gl.getError();if(e){this.weg(v,'GL '+e);return}}
    if(this.n<this.warte)return;if(v){versuch.gut();this.warte=this.n+8;return}
    const k=FOLGE.find(k=>this.z[k]=='warte'||this.z[k]=='baut');if(!k){this.fertig=true;return}
    try{if(this.z[k]=='warte'){if(!versuch.start(k)){this.z[k]='aus';return}versuch.jetzt=null;while(gl.getError());this.z[k]='baut';if(this.quell[k])this.bau(k);this.warte=this.n+10;return}
      if(this.quell[k]&&this.par&&!gl.getProgramParameter(this.p[k].p,this.par.COMPLETION_STATUS_KHR)){this.warte=this.n+5;return}
      this.pruefe(k);versuch.jetzt=k;this.z[k]='an';this.bis=this.warte=this.n+50}catch(e){this.weg(k,e.message)}}
  // alles sofort (für Prüfbilder)
  sofort(){for(const k of FOLGE)if(this.z[k]=='warte')try{if(this.quell[k]){this.bau(k);this.pruefe(k)}this.z[k]='an'}catch(e){this.weg(k,e.message)}this.fertig=true}
  weg(k,t){console.warn('Bildeffekt '+k+' bleibt aus:',t);this.z[k]='aus';versuch.schlecht(k);this.warte=this.n+8;while(this.E.gl.getError()&&!this.E.gl.isContextLost());if(this.zi?.[k])this.zi[k]=null}
  bau(k){const gl=this.E.gl,p=gl.createProgram(),L=this.quell[k].map((s,i)=>{const h=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(h,this.stoer==k&&i?s+'x':s);gl.compileShader(h);gl.attachShader(p,h);return h});gl.linkProgram(p);this.p[k]={p,L}}
  pruefe(k){if(!this.quell[k])return;const gl=this.E.gl,q=this.p[k];if(!gl.getProgramParameter(q.p,gl.LINK_STATUS))throw new Error(q.L.map(h=>gl.getShaderInfoLog(h)).join(' ')+gl.getProgramInfoLog(q.p));q.u=new Proxy({},{get:(o,n)=>o[n]===undefined?(o[n]=gl.getUniformLocation(q.p,n)):o[n]});if(this.zf[k]&&!this.ziel(k,this.E.w,this.E.h))throw new Error('Framebuffer')}
  // eigenes Zielbild eines Effekts
  ziel(k,w,h){const gl=this.E.gl,Z=this.zi||(this.zi={}),n=this.zf[k][0],W=Math.max(1,w>>n),H=Math.max(1,h>>n),a=Z[k];if(a){gl.deleteFramebuffer(a.f);gl.deleteTexture(a.t)}const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,k=='ao'?gl.RGBA8:gl.RGBA16F,W,H);for(const[q,v]of[['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR'],['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE']])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+q],gl[v]);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
    const ok=this.stoer!=k+':ziel'&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)==gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);Z[k]=ok?{f,t,w:W,h:H}:null;return ok}
  groesse(w,h){for(const k in this.zf)if(this.z[k]=='an'&&!this.ziel(k,w,h))this.weg(k,'Framebuffer')}
  // Wird es ruckelig: teuerste Effekte zuerst aus. Gibt false zurück, wenn nichts mehr abzuschalten ist.
  weniger(){this.fertig=true;for(const k of['strahl','spiegel','ao'])if(this.z[k]=='an'){this.z[k]='aus';return true}for(const k of['fein','gras'])if(this[k]){this[k]=false;return true}return false}
  verloren(){verloren=true;const v=versuch.jetzt||FOLGE.find(k=>this.z[k]=='baut');if(v)return versuch.schlecht(v);const L=['wasser','ao','strahl','spiegel'].filter(k=>this.z[k]=='an');for(const k of L.length?L:['haupt'])versuch.schlecht(k)}
  aoT(){return this.an('ao')&&this.zi.ao?this.zi.ao.t:this.weiss}stT(){return this.stK>0?this.zi.strahl.t:this.kein}
  voll(k){const gl=this.E.gl,z=this.zi[k],q=this.p[k];gl.bindFramebuffer(gl.FRAMEBUFFER,z.f);gl.viewport(0,0,z.w,z.h);gl.useProgram(q.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.E.rs.t);gl.uniform1i(q.u.uT,0);return q.u}
  ao(){if(!this.an('ao')||!this.zi.ao)return;const gl=this.E.gl,P=this.E.P,u=this.voll('ao');gl.uniform2f(u.uPr,1/P[0],1/P[5]);gl.uniform2f(u.uPx,1/this.zi.ao.w,1/this.zi.ao.h);gl.drawArrays(gl.TRIANGLES,0,3)}
  spT(){return this.spK?this.zi.spiegel.t:this.leer??=this.punkt(this.E.gl,[0,0,0,0])}
  spiegel(t){this.spK=0;const E=this.E;if(!this.an('spiegel')||!this.zi.spiegel||!(E.nass>.03||this.meer))return;const gl=E.gl,V=E.V,P=E.P,u=this.voll('spiegel');gl.uniform2f(u.uPr,1/P[0],1/P[5]);gl.uniform2f(u.uPx,1/this.zi.spiegel.w,1/this.zi.spiegel.h);gl.uniformMatrix3fv(u.uC,false,[V[0],V[4],V[8],V[1],V[5],V[9],V[2],V[6],V[10]]);gl.uniform3fv(u.uEye,E.eye);gl.uniform1f(u.uNass,E.nass);gl.uniform1f(u.uTime,t);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,E.rausch);gl.uniform1i(u.uN,1);gl.activeTexture(gl.TEXTURE0);gl.drawArrays(gl.TRIANGLES,0,3);this.spK=1}
  strahl(){this.stK=0;if(!this.an('strahl')||!this.zi.strahl)return;const E=this.E,s=E.env.sun,e=E.eye,q=E.project(e[0]+s[0]*500,e[1]+s[1]*500,e[2]+s[2]*500);if(!q||q[2]<150)return;const x=q[0],y=1-q[1],r=Math.max(0,1-Math.max(0,Math.hypot(x-.5,y-.5)-.45)/.6),k=.3*r*(1-E.env.night);if(k<.01)return;this.stK=k;const u=this.voll('strahl');E.gl.uniform2f(u.uS,x,y);E.gl.drawArrays(E.gl.TRIANGLES,0,3)}
  // d: Entfernung ins Wasser hinein je Kartenpunkt (0..255 = -10..80 m), r: [x0,z0,breite,tiefe]
  uferkarte(d,n,r){const gl=this.E.gl,t=this.ufer=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,n,n,0,gl.RED,gl.UNSIGNED_BYTE,d);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);for(const[q,v]of[['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR'],['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE']])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+q],gl[v]);this.uR=[r[0],r[1],1/r[2],1/r[3]];this.wellen=wellenTextur(gl)}
  wasser(t){const E=this.E,gl=E.gl,q=this.p.wasser,u=q.u;let n=0;gl.useProgram(q.p);gl.uniformMatrix4fv(u.uVP,false,E.VP);gl.uniform3fv(u.uEye,E.eye);gl.uniform1f(u.uFog,E.env.fog);gl.uniform1f(u.uWind,E.wind);gl.uniform4fv(u.uKR,this.uR);E.skyU(u,t);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,this.wellen);gl.uniform1i(u.uW,4);gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,this.ufer);gl.uniform1i(u.uK,5);
    for(const m of E.stat)if(m.wasser&&E.vis(m.cen[0],m.cen[1],m.cen[2],m.rad)){gl.bindVertexArray(m.va);gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0,1);n++}gl.activeTexture(gl.TEXTURE0);return n}
}
// ---------- Texturen aus Rauschen (kachelbar) ----------
const zuf=(x,y,s)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
// Wertrauschen mit f Zellen je Kachel, als Feld n*n
function feld(n,f,s){const o=new Float32Array(n*n),g=new Float32Array(f*f);for(let i=0;i<f*f;i++)g[i]=zuf(i%f,i/f|0,s);const I=new Int32Array(n),T=new Float32Array(n);for(let i=0;i<n;i++){const u=i/n*f,k=Math.floor(u),t=u-k;I[i]=k;T[i]=t*t*(3-2*t)}
  for(let y=0;y<n;y++){const a=I[y]*f,b=(I[y]+1)%f*f,t=T[y];for(let x=0;x<n;x++){const k=I[x],l=(k+1)%f,q=T[x],p=g[a+k]+(g[a+l]-g[a+k])*q,r=g[b+k]+(g[b+l]-g[b+k])*q;o[y*n+x]=p+(r-p)*t}}return o}
const summe=(n,L)=>{const o=new Float32Array(n*n);for(const[f,s,g]of L){const q=feld(n,f,s);for(let i=0;i<o.length;i++)o[i]+=q[i]*g}return o};
// auf 0..1 strecken, Mittelwert .5
const strecke=(o,k)=>{let m=0,v=0;for(const x of o)m+=x;m/=o.length;for(const x of o)v+=(x-m)**2;v=Math.sqrt(v/o.length);for(let i=0;i<o.length;i++)o[i]=Math.max(0,Math.min(1,.5+(o[i]-m)/v*k));return o};
function textur(gl,n,d){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4);return t}
export function rauschTextur(gl){const n=512,d=new Uint8Array(n*n*4),R=strecke(summe(n,[[256,1,.8],[128,2,.7],[64,3,.4],[24,4,.3]]),.2),G=strecke(summe(n,[[4,5,.5],[8,6,.3],[17,7,.17],[37,8,.09],[83,9,.05]]),.17),r1=summe(n,[[5,10,1],[21,11,.32],[60,12,.12]]),B=new Float32Array(n*n);strecke(r1,.2);for(let i=0;i<B.length;i++)B[i]=Math.max(0,1-Math.abs(r1[i]-.5)*22);
  // Ziegel: 16 x 48 je Kachel
  for(let y=0;y<n;y++){const v=y/n*48,j=Math.floor(v),fy=v-j;for(let x=0;x<n;x++){const u=x/n*16+(j&1)*.5,i=Math.floor(u)%16,fx=u-Math.floor(u),k=y*n+x;const st=fx>.05&&fy>.14?.45+.5*zuf(i,j,20)+.1*(R[k]-.5):1;d[k*4]=R[k]*255;d[k*4+1]=G[k]*255;d[k*4+2]=B[k]*255;d[k*4+3]=Math.min(1,st)*255}}
  return textur(gl,n,d)}
// RG = Neigung, B = Wellenhöhe, A = Schaumflocken
function wellenTextur(gl){const n=256,h=strecke(summe(n,[[5,31,.5],[11,32,.36],[23,33,.22],[47,34,.12],[90,35,.05]]),.2),s=strecke(summe(n,[[30,36,.6],[70,37,.5]]),.25),d=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,k=v=>Math.max(0,Math.min(255,127.5+v*620));d[i*4]=k(h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n]);d[i*4+1]=k(h[(y+1)%n*n+x]-h[(y+n-1)%n*n+x]);d[i*4+2]=h[i]*255;d[i*4+3]=s[i]*255}return textur(gl,n,d)}
