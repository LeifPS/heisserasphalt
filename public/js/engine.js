// Kleine WebGL2-Engine: instanziertes Zeichnen, zwei Schattenkarten, Spiegelungen, Bloom, Partikel, Tag/Nacht.
// Koordinaten: Y oben, Fahrzeuge schauen nach +Z, links ist +X. Winkel h dreht um Y: vorne = (sin h, 0, cos h).
export const MAT={MATT:0,FASSADE:1,LACK:2,METALL:3,LEUCHT:4,WASSER:5,GLAS:6,LICHT:7,RUECK:8,ASPHALT:9,STOFF:10,BLAU:11,SCHILD:12,GRAS:13,LAMPE:14,ROT:15,SCHILDLEUCHT:16,LAUB:17,ZIEGEL:18,ZELT:19,SCHAU:20};

export const M4={
  id(){return new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])},
  mul(o,a,b){for(let c=0;c<4;c++){const x=b[c*4],y=b[c*4+1],z=b[c*4+2],w=b[c*4+3];for(let r=0;r<4;r++)T[c*4+r]=a[r]*x+a[4+r]*y+a[8+r]*z+a[12+r]*w}o.set(T);return o},
  // Verschiebung, dann Drehung Y, X, Z, dann Skalierung
  trs(o,x,y,z,ry=0,rx=0,rz=0,sx=1,sy=sx,sz=sx){
    const cy=Math.cos(ry),s1=Math.sin(ry),cx=Math.cos(rx),s2=Math.sin(rx),cz=Math.cos(rz),s3=Math.sin(rz);
    o[0]=(cy*cz+s1*s2*s3)*sx;o[1]=cx*s3*sx;o[2]=(-s1*cz+cy*s2*s3)*sx;o[3]=0;
    o[4]=(-cy*s3+s1*s2*cz)*sy;o[5]=cx*cz*sy;o[6]=(s1*s3+cy*s2*cz)*sy;o[7]=0;
    o[8]=s1*cx*sz;o[9]=-s2*sz;o[10]=cy*cx*sz;o[11]=0;o[12]=x;o[13]=y;o[14]=z;o[15]=1;return o},
  persp(o,f,a,n,r){const t=1/Math.tan(f/2);o.fill(0);o[0]=t/a;o[5]=t;o[10]=(r+n)/(n-r);o[11]=-1;o[14]=2*r*n/(n-r);return o},
  ortho(o,s,n,f){o.fill(0);o[0]=1/s;o[5]=1/s;o[10]=-2/(f-n);o[14]=-(f+n)/(f-n);o[15]=1;return o},
  look(o,e,t,u=[0,1,0]){let zx=e[0]-t[0],zy=e[1]-t[1],zz=e[2]-t[2],l=Math.hypot(zx,zy,zz)||1;zx/=l;zy/=l;zz/=l;
    let xx=u[1]*zz-u[2]*zy,xy=u[2]*zx-u[0]*zz,xz=u[0]*zy-u[1]*zx;l=Math.hypot(xx,xy,xz)||1;xx/=l;xy/=l;xz/=l;
    const yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx;
    o.set([xx,yx,zx,0,xy,yy,zy,0,xz,yz,zz,0,-(xx*e[0]+xy*e[1]+xz*e[2]),-(yx*e[0]+yy*e[1]+yz*e[2]),-(zx*e[0]+zy*e[1]+zz*e[2]),1]);return o},
};
const T=new Float32Array(16);

const SKY=`
uniform vec3 uSun,uSunCol,uZen,uHor;uniform float uNight,uTime;
vec3 skyCol(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uZen,pow(h,.52));float s=max(dot(d,uSun),0.);
 c+=uSunCol*(pow(s,6.)*.10+pow(s,48.)*.22);return c;}`;
const VS=`#version 300 es
precision highp float;precision highp int;
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aC;layout(location=3)in vec2 aU;
layout(location=4)in vec3 m0;layout(location=5)in vec3 m1;layout(location=6)in vec3 m2;layout(location=7)in vec3 m3;layout(location=8)in vec4 aT;
uniform mat4 uVP;uniform float uTime,uWind;out vec3 vW,vN;out vec4 vC;out vec2 vU;flat out int vM;flat out vec4 vT;
void main(){mat3 R=mat3(m0,m1,m2);vW=R*aP+m3;vN=R*aN;if(int(aC.a*255.+.5)==17){float h=clamp(vW.y*.16,0.,1.);vW.xz+=vec2(sin(uTime*1.7+vW.x*.35+vW.z*.2),cos(uTime*1.3+vW.z*.4))*h*.075*uWind;vW.y+=sin(uTime*2.6+vW.x*1.7)*h*.02*uWind;}vC=vec4(pow(aC.rgb,vec3(2.2)),1.);vM=int(aC.a*255.+.5);vU=aU;vT=aT;gl_Position=uVP*vec4(vW,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;
in vec3 vW,vN;in vec4 vC;in vec2 vU;flat in int vM;flat in vec4 vT;out vec4 o;
uniform vec3 uEye,uFog;uniform sampler2DShadow uS0,uS1;uniform mat4 uL0,uL1;uniform sampler2D uAt;uniform float uPass;
uniform float uNass;uniform vec4 uLand;uniform vec4 uLP[10];uniform vec4 uLC[10];uniform vec4 uLD[10];uniform int uLN;`+SKY+`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float shadow(vec3 w,vec3 n,float nl){
 vec4 p=uL0*vec4(w+n*.05,1.);vec3 q=p.xyz*.5+.5;float e=max(abs(p.x),abs(p.y));float s=1.;
 if(e<.98&&q.z<1.){s=0.;float t=1./2048.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)s+=texture(uS0,vec3(q.xy+vec2(x,y)*t*1.2,q.z-.0006));s/=9.;if(e<.88)return s;}
 vec4 r=uL1*vec4(w+n*.4,1.);q=r.xyz*.5+.5;float s2=1.;if(max(abs(r.x),abs(r.y))<1.&&q.z<1.)s2=texture(uS1,vec3(q.xy,q.z-.0012));
 return e<.98?mix(s,s2,smoothstep(.88,.98,e)):s2;}
vec3 env(vec3 r){vec3 c=skyCol(vec3(r.x,abs(r.y),r.z));float b=smoothstep(.02,-.10,r.y-.10*step(.45,ns(vec2(atan(r.x,r.z)*7.,1.))));
 return mix(c,uHor*.30+vec3(.012),b);}
void main(){
 vec3 N=normalize(vN),V=normalize(uEye-vW);if(dot(N,V)<0.)N=-N;int f=int(vT.a+.5);
 vec3 c=vC.rgb,em=vec3(0);float gl=.0,sp=.06,mt=0.,al=1.;
 if(vM==1){ // Fassade: vU = Fensterspalte / Stockwerk, dahinter gerechnete Räume
  vec3 T=abs(vN.x)>abs(vN.z)?vec3(0,0,-sign(N.x)):vec3(sign(N.z),0,0);
  vec2 q=fract(vU),i=floor(vU);vec2 w=fwidth(vU)+1e-4;float far=smoothstep(.35,.9,max(w.x,w.y));
  float du=sign(dFdx(vU.x)*dFdx(dot(vW,T))+dFdy(vU.x)*dFdy(dot(vW,T)));
  vec2 lo=vec2(.17,.22),hi=vec2(.83,.82);vec2 a=smoothstep(lo-w,lo+w,q)*(1.-smoothstep(hi-w,hi+w,q));float in1=a.x*a.y;
  float mx=1.-smoothstep(.012,.012+w.x*1.5,abs(q.x-.5)),my=1.-smoothstep(.014,.014+w.y*1.5,abs(q.y-.62));float sprosse=max(mx,my)*step(.35,h21(floor(vU/64.)+3.))*(1.-far);
  float g=mix(in1*(1.-sprosse),.38,far);
  vec2 b=smoothstep(vec2(.11,.15)-w,vec2(.11,.15)+w,q)*(1.-smoothstep(vec2(.89,.88)-w,vec2(.89,.88)+w,q));float rahmen=(b.x*b.y-in1)*(1.-far);
  if(abs(vN.y)>.5){g=0.;rahmen=0.;}
  // Wandstruktur
  vec2 m=vec2(dot(vW,T),vW.y);float nahD=1.-smoothstep(18.,55.,length(uEye-vW));bool ziegel=c.r>c.b*1.75&&c.r>c.g*1.35;
  if(ziegel){vec2 z=m*vec2(4.,9.);z.x+=step(1.,mod(z.y,2.))*.5;vec2 f2=fract(z);float fu=step(.07,f2.x)*step(.13,f2.y);c*=mix(1.,mix(1.35,.82+.36*h21(floor(z)),fu),nahD);}
  else c*=1.+(ns(m*5.)-.5)*.13*nahD+(ns(m*.35)-.5)*.16;
  c*=1.-.16*smoothstep(.93,1.,q.y)*(1.-far);                                   // Geschosskante
  c*=mix(1.,.82,smoothstep(.75,.2,ns(vec2(m.x*1.7,m.y*.16)))*.6);             // Regenspuren
  if(rahmen>0.)c=mix(c,mix(c*.62,vec3(.74,.73,.70),step(.5,h21(floor(vU/64.)))),rahmen);if(sprosse*in1>0.)c=mix(c,vec3(.62,.61,.58),sprosse*in1);
  float r=h21(i+7.3),lit=step(mix(1.1,.50,uNight),h21(i*1.7+3.1));vec3 room;
  if(far<.9){vec3 d=vec3(-dot(V,T)*du,-V.y,-0.);d.z=dot(V,N);d/=vec3(3.,3.2,3.4);vec3 p0=vec3(q,0.);vec3 t=vec3(d.x>0.?(1.-p0.x)/d.x:-p0.x/min(d.x,-1e-4),d.y>0.?(1.-p0.y)/d.y:-p0.y/min(d.y,-1e-4),1./max(d.z,1e-3));
   float tm=min(t.x,min(t.y,t.z));vec3 h=p0+d*tm;vec3 wa=mix(vec3(.50,.42,.33),vec3(.34,.42,.47),r);wa=mix(wa,vec3(.55,.34,.28),step(.8,h21(i+4.4)));
   if(tm==t.y)room=d.y>0.?vec3(.62):vec3(.26,.17,.10)*(.8+.4*step(.5,fract(h.z*5.)));
   else if(tm==t.z){room=wa;if(h.y<.34&&abs(h.x-.3-r*.4)<.2)room=vec3(.16,.13,.18)+r*.12;if(abs(h.x-.72+r*.4)<.11&&abs(h.y-.56)<.1)room=vec3(.7,.62,.4)*h21(i+9.);}
   else room=wa*.8;room*=mix(1.,.35,h.z*.8);
   float vo=step(.52,h21(i+2.2));float vb=.17+.15*h21(i+5.5);if(vo>.5&&(q.x<lo.x+vb||q.x>hi.x-vb))room=mix(vec3(.66,.60,.50),vec3(.42,.16,.14),step(.6,r))*(.72+.28*sin(q.x*95.));
   if(h21(i+6.1)>.82&&q.y>.45)room=vec3(.6,.58,.52)*(.8+.2*step(.4,fract(q.y*26.)));}
  else room=mix(vec3(.05,.07,.09),vec3(.16),r);
  vec3 lampe=mix(vec3(1.,.66,.32),vec3(.72,.84,1.),step(.82,h21(i+1.9)));
  c=mix(c,room*mix(.30,.06,uNight),g);gl=g*.72;sp=mix(.04,.6,g);em+=g*lit*uNight*lampe*(room*2.1+.10);
  c*=mix(.72,1.,smoothstep(0.,5.,vW.y));}
 else if(vM==2){c*=pow(vT.rgb,vec3(2.2));gl=.42;sp=.9;}
 else if(vM==3){gl=.55;sp=.8;mt=1.;}
 else if(vM==4)em=c*1.35*pow(vT.rgb,vec3(2.2));
 else if(vM==5){vec2 p=vW.xz*.16;float t=uTime*.35;N=normalize(vec3(ns(p+t)-ns(p+vec2(.7,.2)+t)+.5*(ns(p*3.1-t)-ns(p*3.1+vec2(.6,.1)-t)),4.6,ns(p-t)-ns(p+vec2(.1,.8)-t)+.5*(ns(p*3.3+t)-ns(p*3.3+vec2(.1,.7)+t))));gl=.75;sp=1.;
  if(vW.y<-.5){float o=max(max(abs(vW.x)-uLand.x,vW.z-uLand.x),-vW.z-uLand.y);float f1=1.-smoothstep(0.,46.,o-58.);c=mix(c,vec3(.10,.42,.44),f1*.8);float we=sin(o*.42+uTime*.9+ns(vW.xz*.09)*7.);float schaum=smoothstep(.62,1.,we)*(1.-smoothstep(56.,84.,o))*smoothstep(.35,.6,ns(vW.xz*.7+t));c=mix(c,vec3(.85),schaum*.8);gl*=1.-schaum*.7;}}
 else if(vM==6){al=.42;gl=.85;sp=1.;c=vec3(.02,.035,.045);}
 else if(vM==7){gl=.3;em=(f&1)!=0?vec3(2.6,2.5,2.2)*(.6+uNight*1.6):vec3(.05);}
 else if(vM==8){c=vec3(.45,.01,.01);gl=.25;em=vec3(1.,.03,.02)*((f&2)!=0?3.2:((f&1)!=0?.9:.08));}
 else if(vM==9){float n=ns(vW.xz*3.)*.5+ns(vW.xz*.22)*.5;float hell=step(.17,c.g);c*=.80+.38*n;float nd=1.-smoothstep(14.,48.,length(uEye-vW));
  if(hell<.5){float ri=abs(ns(vW.xz*1.1+ns(vW.xz*3.)*.6)-.5);c*=mix(1.,.62,(1.-smoothstep(.0,.02,ri))*nd*smoothstep(.62,.7,ns(vW.xz*.16+5.)));c*=1.+.16*(h21(floor(vW.xz*26.))-.5)*nd;float fl=smoothstep(.74,.78,ns(floor(vW.xz*.14)*1.7));c*=1.-.14*fl;}
  else{vec2 z=vW.xz/1.25,fz=fract(z);float fu=max(step(fz.x,.035),step(fz.y,.035));c*=1.-.30*fu*nd;c*=1.+.13*(h21(floor(z))-.5)*nd;}
  sp=.12;float pf=smoothstep(.56,.72,ns(vW.xz*.19+3.))*uNass;c*=1.-.42*uNass;gl=uNass*mix(.20,.85,pf);sp=mix(.12,1.,uNass);if(pf>.05){vec2 q=vW.xz*2.2;float k=h21(floor(q)+floor(uTime*2.3));float e=length(fract(q)-.5);N=normalize(N+vec3((fract(q)-.5)*sin(e*42.-uTime*16.)*.35*step(.72,k)*pf,0.).xzy);}}
 else if(vM==10)c*=pow(vT.rgb,vec3(2.2));
 else if(vM==11||vM==15){bool on=(f&4)!=0;float ph=fract(uTime*1.9+(vM==15?.5:0.));float k=on?step(ph,.5)*(.5+.5*step(.5,fract(ph*8.))):.0;vec3 q=vM==11?vec3(.04,.22,1.):vec3(1.,.05,.03);c=q*.4;gl=.3;em=q*k*7.;}
 else if(vM==12||vM==16){vec4 t=texture(uAt,vU);if(t.a<.5)discard;c=pow(t.rgb,vec3(2.2));gl=.05;if(vM==16)em=c*(.25+uNight*1.8);}
 else if(vM==13){float n=ns(vW.xz*.35)*.55+ns(vW.xz*2.7)*.25+ns(vW.xz*11.)*.2;c*=.66+.66*n;c=mix(c,c*vec3(1.25,1.05,.6),smoothstep(.55,.8,ns(vW.xz*.09+9.))*.5);}
 else if(vM==17){c*=.80+.42*ns(vW.xz*2.3+vW.y*3.);c+=c*uSunCol*pow(max(dot(-V,uSun),0.),3.)*.35;}
 else if(vM==18){vec2 z=vec2((abs(vN.x)>abs(vN.z)?vW.z:vW.x)*3.2,vW.y*4.6);z.x+=step(1.,mod(z.y,2.))*.5;vec2 f2=fract(z);c*=(.72+.38*h21(floor(z)))*mix(.62,1.,smoothstep(0.,.25,f2.y));sp=.2;gl=uNass*.25;}
 else if(vM==19)em=c*.10;
 else if(vM==20){vec3 T=abs(vN.x)>abs(vN.z)?vec3(0,0,-sign(N.x)):vec3(sign(N.z),0,0);vec2 m=vec2(dot(vW,T)/3.1,(vW.y-.15)/2.7);vec2 i=floor(m);vec3 p0=vec3(fract(m.x),clamp(m.y,0.,1.),0.),d=vec3(-dot(V,T)/3.1,-V.y/2.7,dot(V,N)/3.6);vec3 t=vec3(d.x>0.?(1.-p0.x)/d.x:-p0.x/min(d.x,-1e-4),d.y>0.?(1.-p0.y)/d.y:-p0.y/min(d.y,-1e-4),1./max(d.z,1e-3));float tm=min(t.x,min(t.y,t.z));vec3 h=p0+d*tm;float s0=h21(floor(vW.xz/17.)+2.);vec3 wa=mix(vec3(.62,.50,.36),vec3(.42,.50,.52),s0);vec3 room=wa;
  if(tm==t.y)room=d.y>0.?vec3(.95,.88,.72)*(1.+step(abs(h.x-.5),.06)*2.):vec3(.34,.25,.18);else{vec2 q=tm==t.z?h.xy:h.zy;vec2 g=q*vec2(7.,5.);vec2 gi=floor(g),gf=fract(g);float k=h21(gi+i.x*13.+7.);float w2=step(.12,gf.x)*step(gf.x,.55+.33*k)*step(.14,gf.y)*step(gf.y,.45+.4*h21(gi+3.3))*step(.3,s0)*step(.18,h21(gi+1.7));vec3 wk=mix(vec3(.55),.5+.45*cos(6.28*(k+vec3(0.,.33,.67))),.55)*(.55+.6*h21(gi+8.));if(gf.y<.12)room=vec3(.22,.15,.10);else if(q.y>.18&&q.y<.86&&w2>0.)room=wk;}
  room*=mix(1.,.55,h.z);c=room*.42;em=room*mix(.10,.85,uNight);gl=.5;sp=1.;}
 else if(vM==14){em=c*(.15+uNight*4.);}
 if((f&8)!=0){c*=.22;gl*=.1;em*=.0;}
 float nl=max(dot(N,uSun),0.);if(uNass>0.&&vM!=9&&vM!=1&&vM!=5&&vM!=6&&vN.y>.3){c*=1.-.25*uNass;gl=max(gl,uNass*.16);}float wo=mix(1.,.52,smoothstep(.46,.68,ns(vW.xz*.0075+uTime*vec2(.012,.007))));float sh=nl>0.?wo*shadow(vW,normalize(vN)*sign(dot(vN,uSun)),nl):0.;
 vec3 H=normalize(V+uSun);float up=N.y*.5+.5;
 vec3 amb=mix(uHor*vec3(.40,.37,.36),uZen*.62+uHor*.30,up)*(.74+.26*up)+vec3(.012,.014,.022);
 vec3 L=c*(uSunCol*nl*sh+amb)*(1.-mt*.55);
 float fr=pow(1.-max(dot(N,V),0.),4.);
 if(gl>0.){vec3 r=reflect(-V,N);vec3 e=env(r);float k=mt>0.?gl:gl*mix(.16,1.,fr)*1.25;L=mt>0.?mix(L,e*c*1.5,k):L+e*k*mix(1.,.55,al<1.?0.:1.);}
 L+=uSunCol*sh*sp*pow(max(dot(N,H),0.),mix(22.,240.,clamp(gl*1.4,0.,1.)))*(gl>.2?2.2:.35);
 if(vM==2)L+=c*uSunCol*sh*pow(max(dot(N,H),0.),14.)*.28;
 for(int i=0;i<uLN;i++){vec3 d=uLP[i].xyz-vW;float r=uLP[i].w,q=length(d);if(q<r){d/=q;float a=1.-q/r;a*=a;float cn=uLD[i].w>-1.?smoothstep(uLD[i].w,uLD[i].w+.12,dot(-d,uLD[i].xyz)):1.;L+=c*uLC[i].rgb*a*cn*(max(dot(N,d),0.)*.85+.15);if(uNass>0.&&gl>.1)L+=uLC[i].rgb*a*cn*pow(max(dot(N,normalize(d+V)),0.),70.)*gl*1.6;}}
 L+=em;
 float D=length(uEye-vW);float fg=1.-exp(-pow(D*uFog.x,1.6));vec3 dv=-V;vec3 fc=skyCol(normalize(vec3(dv.x,max(dv.y,.0)+.02,dv.z)));L=mix(L,fc,fg);
 if(al<1.){al=clamp(al+fr*.5+(gl*.1),0.,.92);}
 o=vec4(L,vM==6?al:D);}`;
const SVS=`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=2)in vec4 aC;layout(location=4)in vec3 m0;layout(location=5)in vec3 m1;layout(location=6)in vec3 m2;layout(location=7)in vec3 m3;uniform mat4 uVP;
void main(){gl_Position=uVP*vec4(mat3(m0,m1,m2)*aP+m3,1.);}`;
const SFS=`#version 300 es
void main(){}`;
const FSQ=`#version 300 es
out vec2 u;void main(){u=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(u*2.-1.,.99999,1.);}`;
const SKYF=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform mat4 uIV;uniform vec3 uEye;`+SKY+`
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return n(p)*.5+n(p*2.1)*.27+n(p*4.3)*.15+n(p*8.7)*.08;}
void main(){vec4 a=uIV*vec4(u*2.-1.,1.,1.);vec3 d=normalize(a.xyz/a.w-uEye);vec3 c=skyCol(d);
 float s=dot(d,uSun);c+=uSunCol*smoothstep(.9993,.9997,s)*mix(9.,1.6,uNight);
 if(d.y>.01){vec2 p=d.xz/(d.y+.12)*1.25+uTime*.004;float k=smoothstep(.50,.80,fb(p))*smoothstep(.01,.16,d.y);float l=fb(p+uSun.xz*.12);
  c=mix(c,mix(uHor*1.02+uSunCol*.20,uZen*.7+uHor*.35,smoothstep(.42,.75,l)),k*.78);
  if(uNight>.2){vec2 q=d.xz/(d.y+.3)*90.;float t=h(floor(q));vec2 g=fract(q)-.5;c+=step(.985,t)*smoothstep(.16,.0,length(g))*uNight*(1.-k)*vec3(.9,.95,1.);}}
 o=vec4(c,2000.);}`;
const PVS=`#version 300 es
precision highp float;layout(location=0)in vec4 aA;layout(location=1)in vec4 aB;layout(location=2)in vec2 aD;uniform mat4 uVP;uniform vec3 uR,uU;out vec2 q;out vec4 c;flat out float k;
void main(){vec2 v=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;q=v;float s=sin(aD.x),t=cos(aD.x);vec2 w=vec2(v.x*t-v.y*s,v.x*s+v.y*t)*aA.w;c=aB;k=aD.y;gl_Position=uVP*vec4(aA.xyz+uR*w.x+uU*w.y,1.);}`;
const PFS=`#version 300 es
precision highp float;in vec2 q;in vec4 c;flat in float k;out vec4 o;
void main(){float r=length(q);if(k<.5){float a=smoothstep(1.,.25,r)*c.a;if(a<.004)discard;o=vec4(c.rgb*a,a);}
 else if(k<1.5){float a=pow(max(1.-r,0.),2.)*c.a;o=vec4(c.rgb*a,0.);}
 else{float g=atan(q.y,q.x);float s=.55+.45*cos(g*5.);if(r>s)discard;o=vec4(c.rgb*c.a,c.a);}}`;
const DVS=`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in float aA;uniform mat4 uVP;out float a;void main(){a=aA;gl_Position=uVP*vec4(aP,1.);}`;
const DFS=`#version 300 es
precision highp float;in float a;out vec4 o;void main(){o=vec4(vec3(.01)*a,a);}`;
const BF=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uT;uniform vec2 uD;uniform float uK;
void main(){if(uK>.5){vec3 c=vec3(0);for(int i=0;i<4;i++)c+=min(texture(uT,u+uD*(vec2(i&1,i>>1)-.5)).rgb,vec3(12.));c*=.25;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(1.25,2.6,l),1.);return;}
 vec3 c=texture(uT,u).rgb*.227;c+=(texture(uT,u+uD*1.385).rgb+texture(uT,u-uD*1.385).rgb)*.316;c+=(texture(uT,u+uD*3.231).rgb+texture(uT,u-uD*3.231).rgb)*.0702;o=vec4(c,1.);}`;
const CF=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uT,uB,uB2,uA;uniform vec2 uAp;uniform float uBl;uniform vec3 uFx;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture(uT,u).rgb;if(uAp.x>0.){float a=0.;for(int i=0;i<16;i++)a+=texture(uA,u+(vec2(i&3,i>>2)-1.5)*uAp).r;a/=16.;float hl=max(c.r,max(c.g,c.b));c*=mix(a,1.,smoothstep(1.2,3.,hl));}if(uBl>.0)c+=texture(uB,u).rgb*.32+texture(uB2,u).rgb*.38;c=aces(c*.92);c=pow(c,vec3(1./2.2));
 float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.13);c=mix(c,c*c*(3.-2.*c),.22);c*=mix(vec3(.97,.99,1.05),vec3(1.03,1.,.96),smoothstep(.1,.8,l));vec2 v=u-.5;float r=dot(v,v);c*=1.-r*.55;
 c=mix(c,vec3(.75,.04,.03),uFx.x*smoothstep(.06,.5,r));c=mix(c,vec3(l*.75),uFx.y);
 o=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5)-.5)/255.,1.);}`;

const AOF=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 u;out vec4 o;uniform sampler2D uT;uniform vec4 uPr;uniform vec2 uPx;
vec3 vp(vec2 q){float l=textureLod(uT,q,0.).a;vec3 d=normalize(vec3((q*2.-1.)*uPr.xy,-1.));return d*l;}
void main(){vec3 p=vp(u);if(-p.z>150.){o=vec4(1);return;}vec3 a=vp(u+vec2(uPx.x,0))-p,a2=p-vp(u-vec2(uPx.x,0)),b=vp(u+vec2(0,uPx.y))-p,b2=p-vp(u-vec2(0,uPx.y));if(abs(a2.z)<abs(a.z))a=a2;if(abs(b2.z)<abs(b.z))b=b2;vec3 n=normalize(cross(a,b));
 float an=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283,s=0.;float R=mix(.55,1.6,smoothstep(4.,40.,-p.z));
 for(int i=0;i<12;i++){float t=(float(i)+.5)/12.;float w=an+float(i)*2.4;vec2 q=u+vec2(cos(w),sin(w))*t*R/(-p.z)/uPr.xy*.5;vec3 d=vp(q)-p;float l=length(d);s+=max(dot(n,d)/(l+1e-3)-.12,0.)*smoothstep(R*2.2,0.,l);}
 o=vec4(vec3(mix(clamp(1.-s*.24,0.,1.),1.,smoothstep(80.,150.,-p.z))),1.);}`;
// Sichere Fassung: kleine Shader ohne aufwendige Rechenwege. Windows (Direct3D) scheitert an der großen Fassung.
const VS1=`#version 300 es
precision highp float;precision highp int;
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aC;layout(location=3)in vec2 aU;
layout(location=4)in vec3 m0;layout(location=5)in vec3 m1;layout(location=6)in vec3 m2;layout(location=7)in vec3 m3;layout(location=8)in vec4 aT;
uniform mat4 uVP;out vec3 vW,vN;out vec4 vC;out vec2 vU;flat out int vM;flat out vec4 vT;
void main(){mat3 R=mat3(m0,m1,m2);vW=R*aP+m3;vN=R*aN;vC=vec4(pow(aC.rgb,vec3(2.2)),1.);vM=int(aC.a*255.+.5);vU=aU;vT=aT;gl_Position=uVP*vec4(vW,1.);}`;
const FS1=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;
in vec3 vW,vN;in vec4 vC;in vec2 vU;flat in int vM;flat in vec4 vT;out vec4 o;
uniform vec3 uEye,uFog;uniform sampler2DShadow uS0,uS1;uniform mat4 uL0,uL1;uniform sampler2D uAt;uniform float uPass;
uniform vec4 uLP[10];uniform vec4 uLC[10];uniform vec4 uLD[10];uniform int uLN;`+SKY+`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float shadow(vec3 w,vec3 n,float nl){
 vec4 p=uL0*vec4(w+n*.05,1.);vec3 q=p.xyz*.5+.5;float e=max(abs(p.x),abs(p.y));float s=1.;
 if(e<.98&&q.z<1.){s=0.;float t=1./2048.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)s+=texture(uS0,vec3(q.xy+vec2(x,y)*t*1.2,q.z-.0006));s/=9.;if(e<.88)return s;}
 vec4 r=uL1*vec4(w+n*.4,1.);q=r.xyz*.5+.5;float s2=1.;if(max(abs(r.x),abs(r.y))<1.&&q.z<1.)s2=texture(uS1,vec3(q.xy,q.z-.0012));
 return e<.98?mix(s,s2,smoothstep(.88,.98,e)):s2;}
vec3 env(vec3 r){vec3 c=skyCol(vec3(r.x,abs(r.y),r.z));float b=smoothstep(.02,-.10,r.y-.10*step(.45,ns(vec2(atan(r.x,r.z)*7.,1.))));
 return mix(c,uHor*.30+vec3(.012),b);}
void main(){
 vec3 N=normalize(vN),V=normalize(uEye-vW);if(dot(N,V)<0.)N=-N;int f=int(vT.a+.5);
 vec3 c=vC.rgb,em=vec3(0);float gl=.0,sp=.06,mt=0.,al=1.;
 if(vM==1){ // Fassade mit Fenstern: vU = Fensterspalte / Stockwerk
  vec2 q=fract(vU),i=floor(vU);vec2 w=fwidth(vU)+1e-4;float far=smoothstep(.35,.9,max(w.x,w.y));
  vec2 a=smoothstep(vec2(.17,.24)-w,vec2(.17,.24)+w,q)*(1.-smoothstep(vec2(.83,.82)-w,vec2(.83,.82)+w,q));float g=mix(a.x*a.y,.38,far);
  vec2 b=smoothstep(vec2(.11,.17)-w,vec2(.11,.17)+w,q)*(1.-smoothstep(vec2(.89,.88)-w,vec2(.89,.88)+w,q));
  if(abs(vN.y)>.5)g=0.;else c*=mix(1.,.72,(b.x*b.y-a.x*a.y)*(1.-far));
  float r=h21(i+7.3);vec3 room=mix(vec3(.05,.07,.09),vec3(.16,.17,.17),step(.7,r)*step(.45,q.y));
  float lit=step(mix(1.1,.52,uNight),h21(i*1.7+3.1));c=mix(c,room,g);gl=g*.75;sp=mix(.04,.5,g);
  em+=g*lit*mix(vec3(1.,.62,.28),vec3(.75,.85,1.),step(.8,h21(i+1.9)))*(.55+.45*r)*1.5*uNight;
  c*=mix(.72,1.,smoothstep(0.,5.,vW.y));}
 else if(vM==2){c*=pow(vT.rgb,vec3(2.2));gl=.42;sp=.9;}
 else if(vM==3){gl=.55;sp=.8;mt=1.;}
 else if(vM==4)em=c*1.35*pow(vT.rgb,vec3(2.2));
 else if(vM==5){vec2 p=vW.xz*.16;float t=uTime*.35;N=normalize(vec3(ns(p+t)-ns(p+vec2(.7,.2)+t),6.,ns(p-t)-ns(p+vec2(.1,.8)-t)));gl=.75;sp=1.;}
 else if(vM==6){al=.42;gl=.85;sp=1.;c=vec3(.02,.035,.045);}
 else if(vM==7){gl=.3;em=(f&1)!=0?vec3(2.6,2.5,2.2)*(.6+uNight*1.6):vec3(.05);}
 else if(vM==8){c=vec3(.45,.01,.01);gl=.25;em=vec3(1.,.03,.02)*((f&2)!=0?3.2:((f&1)!=0?.9:.08));}
 else if(vM==9){float n=ns(vW.xz*3.)*.5+ns(vW.xz*.22)*.5;c*=.82+.36*n;sp=.12;gl=.0;}
 else if(vM==10)c*=pow(vT.rgb,vec3(2.2));
 else if(vM==11||vM==15){bool on=(f&4)!=0;float ph=fract(uTime*1.9+(vM==15?.5:0.));float k=on?step(ph,.5)*(.5+.5*step(.5,fract(ph*8.))):.0;vec3 q=vM==11?vec3(.04,.22,1.):vec3(1.,.05,.03);c=q*.4;gl=.3;em=q*k*7.;}
 else if(vM==12||vM==16){vec4 t=texture(uAt,vU);if(t.a<.5)discard;c=pow(t.rgb,vec3(2.2));gl=.05;if(vM==16)em=c*(.25+uNight*1.8);}
 else if(vM==13){float n=ns(vW.xz*.35)*.6+ns(vW.xz*2.7)*.4;c*=.72+.55*n;}
 else if(vM==17)c*=.80+.42*ns(vW.xz*2.3+vW.y*3.);
 else if(vM==18){sp=.1;}
 else if(vM==19)em=c*.10;
 else if(vM==20){c=vec3(.30,.24,.17);em=c*mix(.10,1.1,uNight);gl=.5;sp=1.;}
 else if(vM==14){em=c*(.15+uNight*4.);}
 if((f&8)!=0){c*=.22;gl*=.1;em*=.0;}
 float nl=max(dot(N,uSun),0.);float sh=nl>0.?shadow(vW,normalize(vN)*sign(dot(vN,uSun)),nl):0.;
 vec3 H=normalize(V+uSun);float up=N.y*.5+.5;
 vec3 amb=mix(uHor*vec3(.40,.37,.36),uZen*.62+uHor*.30,up)*(.74+.26*up)+vec3(.012,.014,.022);
 vec3 L=c*(uSunCol*nl*sh+amb)*(1.-mt*.55);
 float fr=pow(1.-max(dot(N,V),0.),4.);
 if(gl>0.){vec3 r=reflect(-V,N);vec3 e=env(r);float k=mt>0.?gl:gl*mix(.16,1.,fr)*1.25;L=mt>0.?mix(L,e*c*1.5,k):L+e*k*mix(1.,.55,al<1.?0.:1.);}
 L+=uSunCol*sh*sp*pow(max(dot(N,H),0.),mix(22.,240.,clamp(gl*1.4,0.,1.)))*(gl>.2?2.2:.35);
 if(vM==2)L+=c*uSunCol*sh*pow(max(dot(N,H),0.),14.)*.28;
 for(int i=0;i<uLN;i++){vec3 d=uLP[i].xyz-vW;float r=uLP[i].w,q=length(d);if(q<r){d/=q;float a=1.-q/r;a*=a;float cn=uLD[i].w>-1.?smoothstep(uLD[i].w,uLD[i].w+.12,dot(-d,uLD[i].xyz)):1.;L+=c*uLC[i].rgb*a*cn*(max(dot(N,d),0.)*.85+.15);}}
 L+=em;
 float D=length(uEye-vW);float fg=1.-exp(-pow(D*uFog.x,1.6));vec3 dv=-V;vec3 fc=skyCol(normalize(vec3(dv.x,max(dv.y,.0)+.02,dv.z)));L=mix(L,fc,fg);
 if(al<1.){al=clamp(al+fr*.5+(gl*.1),0.,.92);}
 o=vec4(L,al);}`;
const CF1=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uT,uB,uB2;uniform float uBl;uniform vec3 uFx;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture(uT,u).rgb;if(uBl>.0)c+=texture(uB,u).rgb*.32+texture(uB2,u).rgb*.38;c=aces(c*.92);c=pow(c,vec3(1./2.2));
 float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);vec2 v=u-.5;float r=dot(v,v);c*=1.-r*.55;
 c=mix(c,vec3(.75,.04,.03),uFx.x*smoothstep(.06,.5,r));c=mix(c,vec3(l*.75),uFx.y);
 o=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5)-.5)/255.,1.);}`;
export class Engine{
  constructor(cv,hoch=false){
    this.hoch=hoch;    this.cv=cv;const gl=this.gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
    if(!gl)throw new Error('WebGL2 fehlt');
    this.hdr=!!gl.getExtension('EXT_color_buffer_float');
    this.nass=0;this.wind=1;this.ao=hoch;this.land=[260,260];this.p={ao:hoch?this.prog(FSQ,AOF):null,main:hoch?this.prog(VS,FS):this.prog(VS1,FS1),sh:this.prog(SVS,SFS),sky:this.prog(FSQ,SKYF),pt:this.prog(PVS,PFS),dc:this.prog(DVS,DFS),bl:this.prog(FSQ,BF),cp:this.prog(FSQ,hoch?CF:CF1)};
    this.meshes=[];this.stat=[];this.eva=gl.createVertexArray();
    this.sh=[this.depth(2048),this.depth(2048)];this.L0=M4.id();this.L1=M4.id();this.farT=-99;
    this.idI=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.idI);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([1,0,0,0,1,0,0,0,1,0,0,0,1,1,1,0]),gl.STATIC_DRAW);
    // Partikel
    this.pa=new Float32Array(3000*10);this.pn=0;this.pb=gl.createBuffer();this.pv=gl.createVertexArray();gl.bindVertexArray(this.pv);gl.bindBuffer(gl.ARRAY_BUFFER,this.pb);gl.bufferData(gl.ARRAY_BUFFER,this.pa.byteLength,gl.DYNAMIC_DRAW);
    [[0,4,0],[1,4,16],[2,2,32]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,40,o);gl.vertexAttribDivisor(l,1)});
    // Reifenspuren (Ringpuffer)
    this.dN=1600;this.dI=0;this.dA=new Float32Array(this.dN*24);this.dDirty=false;this.db=gl.createBuffer();this.dv=gl.createVertexArray();gl.bindVertexArray(this.dv);gl.bindBuffer(gl.ARRAY_BUFFER,this.db);gl.bufferData(gl.ARRAY_BUFFER,this.dA.byteLength,gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,16,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,1,gl.FLOAT,false,16,12);gl.bindVertexArray(null);
    this.atlas=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.atlas);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
    this.lights=[];this.env={sun:[.5,.6,.3],sunCol:[1,1,1],zen:[.1,.2,.5],hor:[.6,.7,.8],night:0,fog:.0022};
    this.fx=[0,0,0];this.scale=1;this.bloom=true;this.V=M4.id();this.P=M4.id();this.VP=M4.id();this.IV=M4.id();this.eye=[0,5,0];this.pl=[];this.w=0;
  }
  prog(v,f){const gl=this.gl,p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name.replace('[0]','');u[a]=gl.getUniformLocation(p,a)}return{p,u:new Proxy(u,{get:(o,k)=>o[k]??null})}}
  depth(n){const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,n,n,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
    for(const[k,v]of[['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR'],['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE'],['COMPARE_MODE','COMPARE_REF_TO_TEXTURE'],['COMPARE_FUNC','LEQUAL']])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl[v.startsWith('COMP')||v=='LEQUAL'?v:v]);
    const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);return{t,f,n}}
  setAtlas(cv){const gl=this.gl;gl.bindTexture(gl.TEXTURE_2D,this.atlas);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8)}
  // MeshBuilder oder {vb:ArrayBuffer(28 Byte/Ecke), ib:Uint32Array}
  mesh(mb,o={}){const gl=this.gl,d=mb.vb?mb:mb.data();if(!d.ib.length)return null;const va=gl.createVertexArray();gl.bindVertexArray(va);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d.vb,gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.BYTE,true,28,12);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,28,16);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,gl.FLOAT,false,28,20);
    const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,d.ib,gl.STATIC_DRAW);
    const ib=o.stat?this.idI:gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ib);for(let i=0;i<5;i++){gl.enableVertexAttribArray(4+i);gl.vertexAttribPointer(4+i,i<4?3:4,gl.FLOAT,false,64,i*12);gl.vertexAttribDivisor(4+i,1)}gl.bindVertexArray(null);
    const f=new Float32Array(d.vb);let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;for(let i=0;i<f.length;i+=7){x0=Math.min(x0,f[i]);x1=Math.max(x1,f[i]);y0=Math.min(y0,f[i+1]);y1=Math.max(y1,f[i+1]);z0=Math.min(z0,f[i+2]);z1=Math.max(z1,f[i+2])}
    const m={va,ib,n:d.ib.length,c:0,cap:0,a:new Float32Array(16*8),glass:!!o.glass,noShadow:!!o.noShadow,box:[x0,y0,z0,x1,y1,z1],cen:[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],rad:Math.hypot(x1-x0,y1-y0,z1-z0)/2,stat:!!o.stat};(o.stat?this.stat:this.meshes).push(m);return m}
  add(m,t,r=1,g=1,b=1,f=0){if(!m)return;let o=m.c*16;if(o+16>m.a.length){const n=new Float32Array(m.a.length*2);n.set(m.a);m.a=n}const a=m.a;a[o]=t[0];a[o+1]=t[1];a[o+2]=t[2];a[o+3]=t[4];a[o+4]=t[5];a[o+5]=t[6];a[o+6]=t[8];a[o+7]=t[9];a[o+8]=t[10];a[o+9]=t[12];a[o+10]=t[13];a[o+11]=t[14];a[o+12]=r;a[o+13]=g;a[o+14]=b;a[o+15]=f;m.c++}
  // Art 0 = weich, 1 = leuchtend, 2 = Stern
  part(x,y,z,s,r,g,b,a,k=0,rot=0){if(this.pn>=3000)return;const o=this.pn++*10,p=this.pa;p[o]=x;p[o+1]=y;p[o+2]=z;p[o+3]=s;p[o+4]=r;p[o+5]=g;p[o+6]=b;p[o+7]=a;p[o+8]=rot;p[o+9]=k}
  light(x,y,z,r,cr,cg,cb,d,cone){this.lights.push([x,y,z,r,cr,cg,cb,d?d[0]:0,d?d[1]:0,d?d[2]:0,d?cone:-2])}
  skid(ax,az,bx,bz,w,a,y=.03){const dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz)||1,nx=-dz/l*w,nz=dx/l*w,o=this.dI*24;this.dA.set([ax+nx,y,az+nz,a,ax-nx,y,az-nz,a,bx+nx,y,bz+nz,a,bx+nx,y,bz+nz,a,ax-nx,y,az-nz,a,bx-nx,y,bz-nz,a],o);this.dI=(this.dI+1)%this.dN;this.dDirty=true}
  setCam(eye,at,fov,near=.2){const a=this.cv.width/this.cv.height;this.eye=eye;this.near=near;M4.persp(this.P,fov,a,near,3400);M4.look(this.V,eye,at);M4.mul(this.VP,this.P,this.V);
    const m=this.VP,p=this.pl;for(let i=0;i<6;i++){const s=i&1?-1:1,k=i>>1;const q=p[i]||(p[i]=[0,0,0,0]);q[0]=m[3]+s*m[k];q[1]=m[7]+s*m[4+k];q[2]=m[11]+s*m[8+k];q[3]=m[15]+s*m[12+k];const l=Math.hypot(q[0],q[1],q[2]);q[0]/=l;q[1]/=l;q[2]/=l;q[3]/=l}inv(this.IV,m)}
  vis(x,y,z,r){for(const q of this.pl)if(q[0]*x+q[1]*y+q[2]*z+q[3]<-r)return false;return true}
  project(x,y,z){const m=this.VP,w=m[3]*x+m[7]*y+m[11]*z+m[15];return w<=0?null:[(m[0]*x+m[4]*y+m[8]*z+m[12])/w*.5+.5,.5-(m[1]*x+m[5]*y+m[9]*z+m[13])/w*.5,w]}
  resize(){const gl=this.gl,cv=this.cv,w=Math.max(2,Math.round(cv.clientWidth*this.scale)),h=Math.max(2,Math.round(cv.clientHeight*this.scale));if(w==this.w&&h==this.h)return;this.w=cv.width=w;this.h=cv.height=h;
    for(const k of['ms','rs','ao1','b1','b2','b3','b4'])if(this[k]){gl.deleteFramebuffer(this[k].f);this[k].t&&gl.deleteTexture(this[k].t);this[k].r&&this[k].r.forEach(r=>gl.deleteRenderbuffer(r))}
    const F=this.hdr?gl.RGBA16F:gl.RGBA8,sm=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));
    const rb=(f)=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,sm,f,w,h);return r};
    const fb=gl.createFramebuffer(),c=rb(F),d=rb(gl.DEPTH_COMPONENT24);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);this.ms={f:fb,r:[c,d]};
    const tx=(W,H)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,F,W,H);for(const[k,v]of[['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR'],['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE']])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl[v]);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w:W,h:H}};
    const q=n=>[Math.max(1,w>>n),Math.max(1,h>>n)];this.rs=tx(w,h);this.ao1=tx(...q(1));this.b1=tx(...q(2));this.b2=tx(...q(2));this.b3=tx(...q(4));this.b4=tx(...q(4))}
  shadowPass(S,VP,far){const gl=this.gl;gl.bindFramebuffer(gl.FRAMEBUFFER,S.f);gl.viewport(0,0,S.n,S.n);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(this.p.sh.p);gl.uniformMatrix4fv(this.p.sh.u.uVP,false,VP);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,3);
    for(const m of this.stat){if(m.noShadow||m.glass)continue;{const c=m.cen,x=VP[0]*c[0]+VP[4]*c[1]+VP[8]*c[2]+VP[12],y=VP[1]*c[0]+VP[5]*c[1]+VP[9]*c[2]+VP[13],r=m.rad*(far?1/500:this.sK);if(Math.abs(x)>1+r||Math.abs(y)>1+r)continue}gl.bindVertexArray(m.va);gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0,1)}
    if(!far)for(const m of this.meshes)if(m.c&&!m.glass&&!m.noShadow){gl.bindVertexArray(m.va);gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0,m.c)}
    gl.disable(gl.POLYGON_OFFSET_FILL)}
  skyU(u,t){const gl=this.gl,e=this.env;gl.uniform3fv(u.uSun,e.sun);gl.uniform3fv(u.uSunCol,e.sunCol);gl.uniform3fv(u.uZen,e.zen);gl.uniform3fv(u.uHor,e.hor);gl.uniform1f(u.uNight,e.night);u.uTime&&gl.uniform1f(u.uTime,t)}
  render(t,focus){const gl=this.gl,e=this.env;
    for(const m of this.meshes)if(m.c){gl.bindBuffer(gl.ARRAY_BUFFER,m.ib);if(m.cap<m.a.length){m.cap=m.a.length;gl.bufferData(gl.ARRAY_BUFFER,m.a,gl.DYNAMIC_DRAW)}else gl.bufferSubData(gl.ARRAY_BUFFER,0,m.a,0,m.c*16)}
    gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
    const s=e.sun,mk=(o,c,r,d)=>{const V=M4.look(M4.id(),[c[0]+s[0]*d,c[1]+s[1]*d,c[2]+s[2]*d],c,Math.abs(s[1])>.98?[0,0,1]:[0,1,0]),P=M4.ortho(M4.id(),r,1,d*2);M4.mul(o,P,V);const q=1/1024;o[12]=Math.round(o[12]/q)*q;o[13]=Math.round(o[13]/q)*q};
    this.sK=1/62;mk(this.L0,[focus[0],0,focus[2]],62,190);this.shadowPass(this.sh[0],this.L0,false);
    if(Math.abs(t-this.farT)>2.5){this.farT=t;mk(this.L1,focus[0]<-330?[Math.round(focus[0]/80)*80,0,Math.round(focus[2]/80)*80]:[0,0,-70],500,700);this.shadowPass(this.sh[1],this.L1,true)}
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.ms.f);gl.viewport(0,0,this.w,this.h);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
    const p=this.p.main,u=p.u;gl.useProgram(p.p);gl.uniformMatrix4fv(u.uVP,false,this.VP);gl.uniform3fv(u.uEye,this.eye);gl.uniform3f(u.uFog,e.fog,0,0);gl.uniform1f(u.uNass,this.nass);gl.uniform1f(u.uWind,this.wind);gl.uniform4f(u.uLand,this.land[0],this.land[1],0,0);this.skyU(u,t);
    [[this.sh[0].t,'uS0'],[this.sh[1].t,'uS1'],[this.atlas,'uAt']].forEach(([x,n],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);gl.uniform1i(u[n],i)});gl.uniformMatrix4fv(u.uL0,false,this.L0);gl.uniformMatrix4fv(u.uL1,false,this.L1);
    const E=this.eye;this.lights.sort((a,b)=>Math.hypot(a[0]-E[0],a[2]-E[2])-a[3]-Math.hypot(b[0]-E[0],b[2]-E[2])+b[3]);const n=Math.min(10,this.lights.length),A=new Float32Array(40),B=new Float32Array(40),C=new Float32Array(40);for(let i=0;i<n;i++){const l=this.lights[i];A.set(l.slice(0,4),i*4);B.set(l.slice(4,7),i*4);C.set(l.slice(7,11),i*4)}gl.uniform4fv(u.uLP,A);gl.uniform4fv(u.uLC,B);gl.uniform4fv(u.uLD,C);gl.uniform1i(u.uLN,n);
    let dc=0;const DM=2.4/e.fog,draw=(gs)=>{for(const m of this.stat)if(m.glass==gs&&Math.hypot(m.cen[0]-E[0],m.cen[2]-E[2])-m.rad<DM&&this.vis(m.cen[0],m.cen[1],m.cen[2],m.rad)){gl.bindVertexArray(m.va);gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0,1);dc++}for(const m of this.meshes)if(m.c&&m.glass==gs){gl.bindVertexArray(m.va);gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0,m.c);dc++}};
    draw(false);
    const k=this.p.sky;gl.useProgram(k.p);gl.depthFunc(gl.LEQUAL);gl.bindVertexArray(this.eva);gl.uniformMatrix4fv(k.u.uIV,false,this.IV);gl.uniform3fv(k.u.uEye,this.eye);this.skyU(k.u,t);gl.drawArrays(gl.TRIANGLES,0,3);
    gl.enable(gl.BLEND);gl.colorMask(true,true,true,false);gl.depthMask(false);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    if(this.dDirty){gl.bindBuffer(gl.ARRAY_BUFFER,this.db);gl.bufferSubData(gl.ARRAY_BUFFER,0,this.dA);this.dDirty=false}
    gl.useProgram(this.p.dc.p);gl.uniformMatrix4fv(this.p.dc.u.uVP,false,this.VP);gl.bindVertexArray(this.dv);gl.drawArrays(gl.TRIANGLES,0,this.dN*6);
    gl.useProgram(p.p);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);draw(true);
    if(this.pn){const q=this.p.pt;gl.useProgram(q.p);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.uniformMatrix4fv(q.u.uVP,false,this.VP);const v=this.V;gl.uniform3f(q.u.uR,v[0],v[4],v[8]);gl.uniform3f(q.u.uU,v[1],v[5],v[9]);gl.bindVertexArray(this.pv);gl.bindBuffer(gl.ARRAY_BUFFER,this.pb);gl.bufferSubData(gl.ARRAY_BUFFER,0,this.pa,0,this.pn*10);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,this.pn)}
    gl.colorMask(true,true,true,true);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,this.ms.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,this.rs.f);gl.blitFramebuffer(0,0,this.w,this.h,0,0,this.w,this.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
    gl.bindVertexArray(this.eva);gl.activeTexture(gl.TEXTURE0);
    if(this.ao&&this.hdr){const a=this.p.ao,P=this.P;gl.useProgram(a.p);gl.bindFramebuffer(gl.FRAMEBUFFER,this.ao1.f);gl.viewport(0,0,this.ao1.w,this.ao1.h);gl.bindTexture(gl.TEXTURE_2D,this.rs.t);gl.uniform1i(a.u.uT,0);gl.uniform4f(a.u.uPr,1/P[0],1/P[5],P[10],P[14]);gl.uniform2f(a.u.uPx,1/this.ao1.w,1/this.ao1.h);gl.drawArrays(gl.TRIANGLES,0,3)}
    if(this.bloom){const b=this.p.bl;gl.useProgram(b.p);gl.uniform1i(b.u.uT,0);const ps=(s,d,x,y,K)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,d.f);gl.viewport(0,0,d.w,d.h);gl.bindTexture(gl.TEXTURE_2D,s.t);gl.uniform2f(b.u.uD,x/s.w,y/s.h);gl.uniform1f(b.u.uK,K);gl.drawArrays(gl.TRIANGLES,0,3)};
      ps(this.rs,this.b1,2,2,1);ps(this.b1,this.b2,1,0,0);ps(this.b2,this.b1,0,1,0);ps(this.b1,this.b3,1,1,0);ps(this.b3,this.b4,1,0,0);ps(this.b4,this.b3,0,1,0);ps(this.b3,this.b4,1.6,0,0);ps(this.b4,this.b3,0,1.6,0)}
    const c=this.p.cp;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,this.w,this.h);gl.useProgram(c.p);[this.rs,this.b1,this.b3,this.ao1].forEach((x,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x.t)});gl.uniform1i(c.u.uT,0);gl.uniform1i(c.u.uB,1);gl.uniform1i(c.u.uB2,2);gl.uniform1i(c.u.uA,3);gl.uniform2f(c.u.uAp,this.ao&&this.hdr?1/this.ao1.w:0,1/this.ao1.h);gl.uniform1f(c.u.uBl,this.bloom?1:0);gl.uniform3fv(c.u.uFx,this.fx);gl.drawArrays(gl.TRIANGLES,0,3);
    for(const m of this.meshes)m.c=0;this.pn=0;this.lights.length=0;this.dc=dc}
}
function inv(o,m){const a=m,b=[];const s0=a[0]*a[5]-a[1]*a[4],s1=a[0]*a[6]-a[2]*a[4],s2=a[0]*a[7]-a[3]*a[4],s3=a[1]*a[6]-a[2]*a[5],s4=a[1]*a[7]-a[3]*a[5],s5=a[2]*a[7]-a[3]*a[6],c5=a[10]*a[15]-a[11]*a[14],c4=a[9]*a[15]-a[11]*a[13],c3=a[9]*a[14]-a[10]*a[13],c2=a[8]*a[15]-a[11]*a[12],c1=a[8]*a[14]-a[10]*a[12],c0=a[8]*a[13]-a[9]*a[12];const d=1/(s0*c5-s1*c4+s2*c3+s3*c2-s4*c1+s5*c0);
  b[0]=(a[5]*c5-a[6]*c4+a[7]*c3)*d;b[1]=(-a[1]*c5+a[2]*c4-a[3]*c3)*d;b[2]=(a[13]*s5-a[14]*s4+a[15]*s3)*d;b[3]=(-a[9]*s5+a[10]*s4-a[11]*s3)*d;b[4]=(-a[4]*c5+a[6]*c2-a[7]*c1)*d;b[5]=(a[0]*c5-a[2]*c2+a[3]*c1)*d;b[6]=(-a[12]*s5+a[14]*s2-a[15]*s1)*d;b[7]=(a[8]*s5-a[10]*s2+a[11]*s1)*d;b[8]=(a[4]*c4-a[5]*c2+a[7]*c0)*d;b[9]=(-a[0]*c4+a[1]*c2-a[3]*c0)*d;b[10]=(a[12]*s4-a[13]*s2+a[15]*s0)*d;b[11]=(-a[8]*s4+a[9]*s2-a[11]*s0)*d;b[12]=(-a[4]*c3+a[5]*c1-a[6]*c0)*d;b[13]=(a[0]*c3-a[1]*c1+a[2]*c0)*d;b[14]=(-a[12]*s3+a[13]*s1-a[14]*s0)*d;b[15]=(a[8]*s3-a[9]*s1+a[10]*s0)*d;o.set(b);return o}

// ---------- Mesh-Baukasten ----------
const hex=c=>typeof c=='string'?c.length==4?[1,2,3].map(i=>parseInt(c[i]+c[i],16)):[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]:c;
export const rgb=c=>hex(c).map(v=>v/255);
export class MB{
  constructor(){this.f=[];this.c=[];this.i=[];this.n=0;this.x=null}
  // Transformations-Klammer: alles innerhalb von fn wird mit der Matrix versetzt
  at(x,y,z,ry,fn,rx=0,rz=0,s=1){const o=this.x,m=M4.trs(M4.id(),x,y,z,ry,rx,rz,s);this.x=o?M4.mul(M4.id(),o,m):m;fn(this);this.x=o;return this}
  v(p,n,c,m,u=0,w=0){let[a,b,d]=p,[k,l,q]=n;const x=this.x;if(x){const A=x[0]*a+x[4]*b+x[8]*d+x[12],B=x[1]*a+x[5]*b+x[9]*d+x[13],C=x[2]*a+x[6]*b+x[10]*d+x[14];a=A;b=B;d=C;const K=x[0]*k+x[4]*l+x[8]*q,L=x[1]*k+x[5]*l+x[9]*q,Q=x[2]*k+x[6]*l+x[10]*q;k=K;l=L;q=Q}const s=Math.hypot(k,l,q)||1;this.f.push(a,b,d,u,w);this.c.push(k/s*127,l/s*127,q/s*127,c[0],c[1],c[2],m);return this.n++}
  // Vieleck mit ebener Normale; uv optional
  poly(P,c,m=0,uv){c=hex(c);const a=P[0];let nx=0,ny=0,nz=0;for(let i=1;i<P.length-1;i++){const b=P[i],d=P[i+1],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=d[0]-a[0],v=d[1]-a[1],w=d[2]-a[2];nx+=y*w-z*v;ny+=z*u-x*w;nz+=x*v-y*u}const s=this.n;P.forEach((p,i)=>this.v(p,[nx,ny,nz],c,m,uv?uv[i][0]:0,uv?uv[i][1]:0));for(let i=1;i<P.length-1;i++)this.i.push(s,s+i,s+i+1);return this}
  // Quader mit Fase: x,y,z = Mitte
  box(x,y,z,w,h,d,c,m=0,o={}){if(o.ry||o.rx||o.rz){const{ry=0,rx=0,rz=0,...r}=o;return this.at(x,y,z,ry,()=>this.box(0,0,0,w,h,d,c,m,r),rx,rz)}
    const a=w/2,b=h/2,e=d/2,k=o.ch||0,tx=o.top??1,tz=o.topz??tx,ox=o.shx||0,oz=o.shz||0,C=[];
    for(let i=0;i<8;i++){const X=i&1?1:-1,Y=i&2?1:-1,Z=i&4?1:-1,sx=Y>0?tx:1,sz=Y>0?tz:1,dx=Y>0?ox:0,dz=Y>0?oz:0;const q=(p,r,s)=>[x+X*(a*sx-p)+dx,y+Y*(b-r),z+Z*(e*sz-s)+dz];C.push(k?[q(0,k,k),q(k,0,k),q(k,k,0)]:[q(0,0,0),q(0,0,0),q(0,0,0)])}
    const F=[[0,[0,2,6,4]],[0,[1,5,7,3]],[1,[0,4,5,1]],[1,[2,3,7,6]],[2,[0,1,3,2]],[2,[4,6,7,5]]];
    for(const[ax,q]of F){if(o.noBottom&&ax==1&&q[0]==0)continue;this.poly(q.map(i=>C[i][ax]),c,m)}
    if(k){for(let i=0;i<8;i++){this.poly(C[i],c,m);for(const[b2,A,B]of[[1,1,2],[2,0,2],[4,0,1]])if(!(i&b2)){const j=i|b2;this.poly([C[i][A],C[i][B],C[j][B],C[j][A]],c,m)}}}return this}
  // Zylinder/Kegel, ax = 'x'|'y'|'z'
  cyl(x,y,z,r,r2,h,c,m=0,n=12,ax='y',cap=3){c=hex(c);const P=(a,q,t)=>{const u=q*Math.cos(a),v=q*Math.sin(a);return ax=='y'?[x+u,y+t,z+v]:ax=='x'?[x+t,y+u,z+v]:[x+u,y+v,z+t]},N=(a)=>{const u=Math.cos(a),v=Math.sin(a),s=(r-r2)/h;return ax=='y'?[u,s,v]:ax=='x'?[s,u,v]:[u,v,s]};const s=this.n;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;this.v(P(a,r,-h/2),N(a),c,m);this.v(P(a,r2,h/2),N(a),c,m)}for(let i=0;i<n;i++){const k=s+i*2;this.i.push(k,k+1,k+3,k,k+3,k+2)}
    const C=(q,t)=>{const A=[];for(let i=0;i<n;i++)A.push(P(i/n*Math.PI*2,q,t));this.poly(A,c,m)};if(cap&1&&r>.001)C(r,-h/2);if(cap&2&&r2>.001)C(r2,h/2);return this}
  // Kugel / Blob, eckig wenn flat
  ball(x,y,z,rx,ry,rz,c,m=0,n=10,o={}){c=hex(c);const k=Math.max(3,n>>1),J=o.jit||0,R=o.rnd||Math.random,G=[];for(let i=0;i<=k;i++){const a=i/k*Math.PI,row=[];for(let j=0;j<n;j++){const b=(j+(i&1)*.5)/n*Math.PI*2,q=1+(i&&i<k?(R()-.5)*J:0);row.push([Math.sin(a)*Math.cos(b)*q,Math.cos(a)*q,Math.sin(a)*Math.sin(b)*q])}G.push(row)}
    const W=p=>[x+p[0]*rx,y+p[1]*ry,z+p[2]*rz];if(J||o.flat){for(let i=0;i<k;i++)for(let j=0;j<n;j++){const l=(j+1)%n,A=G[i][j],B=G[i][l],C=G[i+1][j],D=G[i+1][l];this.poly([W(A),W(B),W(D),W(C)],c,m)}return this}
    const s=this.n;for(const r of G)for(const p of r)this.v(W(p),[p[0]/rx,p[1]/ry,p[2]/rz],c,m);for(let i=0;i<k;i++)for(let j=0;j<n;j++){const l=(j+1)%n;const a=s+i*n+j,b=s+i*n+l,d=s+(i+1)*n+j,e=s+(i+1)*n+l;this.i.push(a,b,e,a,e,d)}return this}
  // Fläche aus gemeinsamen Ecken, weiche Normalen unterhalb des Grenzwinkels. faces: [[i,j,k,l], farbe, mat]
  surf(V,F,deg=34){const cs=Math.cos(deg*Math.PI/180),N=[],adj=V.map(()=>[]);F.forEach((f,k)=>{const q=f[0],a=V[q[0]];let n=[0,0,0];for(let i=1;i<q.length-1;i++){const b=V[q[i]],d=V[q[i+1]],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=d[0]-a[0],v=d[1]-a[1],w=d[2]-a[2];n[0]+=y*w-z*v;n[1]+=z*u-x*w;n[2]+=x*v-y*u}const l=Math.hypot(...n)||1;N.push([n[0]/l,n[1]/l,n[2]/l,l]);q.forEach(i=>adj[i].push(k))});
    F.forEach((f,k)=>{if(N[k][3]<1e-7)return;const c=hex(f[1]),s=this.n;f[0].forEach(i=>{const n=[0,0,0];for(const j of adj[i]){const d=N[j][0]*N[k][0]+N[j][1]*N[k][1]+N[j][2]*N[k][2];if(d>=cs)for(let e=0;e<3;e++)n[e]+=N[j][e]*N[j][3]}this.v(V[i],n,c,f[2]||0)});for(let i=1;i<f[0].length-1;i++)this.i.push(s,s+i,s+i+1)});return this}
  data(){const vb=new ArrayBuffer(this.n*28),f=new Float32Array(vb),b=new Int8Array(vb),u=new Uint8Array(vb);for(let i=0;i<this.n;i++){const p=i*5,q=i*7;f[q]=this.f[p];f[q+1]=this.f[p+1];f[q+2]=this.f[p+2];f[q+5]=this.f[p+3];f[q+6]=this.f[p+4];const o=i*28,c=i*7;b[o+12]=this.c[c];b[o+13]=this.c[c+1];b[o+14]=this.c[c+2];u[o+16]=this.c[c+3];u[o+17]=this.c[c+4];u[o+18]=this.c[c+5];u[o+19]=this.c[c+6]}return{vb,ib:new Uint32Array(this.i)}}
}
