// Unveränderte alte Shader. Rückfall, falls die neue Fassung auf einer Grafikkarte scheitert (siehe effekte.js, Merker "haupt").
import {SKY} from './effekte.js';
export const VS0=`#version 300 es
precision highp float;precision highp int;
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aC;layout(location=3)in vec2 aU;
layout(location=4)in vec3 m0;layout(location=5)in vec3 m1;layout(location=6)in vec3 m2;layout(location=7)in vec3 m3;layout(location=8)in vec4 aT;
uniform mat4 uVP;out vec3 vW,vN;out vec4 vC;out vec2 vU;flat out int vM;flat out vec4 vT;
void main(){mat3 R=mat3(m0,m1,m2);vW=R*aP+m3;vN=R*aN;vC=vec4(pow(aC.rgb,vec3(2.2)),1.);vM=int(aC.a*255.+.5);vU=aU;vT=aT;gl_Position=uVP*vec4(vW,1.);}`;
export const FS0=`#version 300 es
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
 else if(vM==12||vM==16){vec4 t=texture(uAt,vU);if(t.a<.5)discard;c=pow(t.rgb,vec3(2.2))*vC.rgb;gl=.05;if(vM==16)em=c*(.25+uNight*1.8);}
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
export const CF0=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uT,uB,uB2;uniform float uBl;uniform vec3 uFx;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture(uT,u).rgb;if(uBl>.0)c+=texture(uB,u).rgb*.32+texture(uB2,u).rgb*.38;c=aces(c*.92);c=pow(c,vec3(1./2.2));
 float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);vec2 v=u-.5;float r=dot(v,v);c*=1.-r*.55;
 c=mix(c,vec3(.75,.04,.03),uFx.x*smoothstep(.06,.5,r));c=mix(c,vec3(l*.75),uFx.y);
 o=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5)-.5)/255.,1.);}`;
