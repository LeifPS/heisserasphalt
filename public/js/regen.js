// Regen: alle Streifen und Aufschläge in EINEM Zeichenaufruf, ohne Eckpunktdaten (alles aus gl_InstanceID gewürfelt).
// Drei Tiefenschichten hängen an der Welt und laufen in Kästen um die Kamera um; eine kleine Höhenkarte hält Dächer und Brücken trocken.
import {hoehe} from './world.js';import {G} from './state.js';
const HN=48,S=[[7,1300,9.5],[18,5000,8.6],[42,9000,7.8]],NS=S.reduce((a,s)=>a+s[1],0),NP=2400; // Kasten m, Anzahl, Fallgeschwindigkeit
const VS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform mat4 uVP;uniform vec3 uEye,uVel,uFarbe;uniform vec4 uO[3],uK[3];uniform vec2 uPx;uniform float uT,uAn,uNah;uniform vec4 uZug;uniform float uZugY;uniform sampler2D uH;
uniform vec4 uLP[6],uLC[6],uLD[6];uniform int uLN;out vec2 q;out vec4 c;flat out float art;
uint mi(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;return x^(x>>16);}
vec3 w3(uint a,uint b){uint x=mi(a+mi(b+77u)),y=mi(x+1u),z=mi(y+2u);return vec3(x>>8,y>>8,z>>8)/16777216.;}
float dach(vec2 p){ivec2 i=ivec2(floor(p));return texelFetch(uH,ivec2(i.x&63,i.y&63),0).r;}
vec3 licht(vec3 p){vec3 s=uFarbe;for(int i=0;i<uLN;i++){vec3 d=p-uLP[i].xyz;float l=length(d),a=max(1.-l/uLP[i].w,0.);a*=a;if(uLD[i].w>-1.)a*=smoothstep(uLD[i].w,uLD[i].w+.12,dot(d/max(l,.01),uLD[i].xyz));s+=min(uLC[i].rgb,vec3(4.))*a*.22;}return s;}
void main(){vec2 v=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;q=v;c=vec4(0);art=0.;gl_Position=vec4(2,2,2,1);int id=gl_InstanceID;
 if(id<${NS}){int l=id<${S[0][1]}?0:id<${S[0][1]+S[1][1]}?1:2;float B=uK[l].x;
  // Höhe läuft durch; bei jedem Umlauf wird der Ort neu gewürfelt, darum wiederholt sich nichts
  float y=w3(uint(id),9u).x*B-uO[l].y,n=floor(y/B);y-=n*B;vec3 r=w3(uint(id),uint(int(n)+100000));if(r.z>uAn)return;
  vec2 xz=mod(r.xy*B-uO[l].xz,B);vec3 p=vec3(xz.x,y,xz.y)-B*.5;float e=length(p);vec3 g=vec3(uK[l].z,-uK[l].y,uK[l].w)-uVel;vec3 d=g*.017*(.7+.6*fract(r.z*37.));
  float a=smoothstep(B*.5,B*.36,e)*smoothstep(uNah,uNah+.9,e);vec3 w=p+uEye;if(a<=0.||w.y<dach(w.xz))return;if(uZugY>-90.){vec2 z=w.xz-uZug.xy;if(abs(z.x*uZug.w-z.y*uZug.z)<1.5&&abs(z.x*uZug.z+z.y*uZug.w)<38.&&w.y<uZugY)return;}
  vec4 A=uVP*vec4(w-d,1.),Z=uVP*vec4(w+d,1.);if(A.w<.25||Z.w<.25)return;vec2 s=(Z.xy/Z.w-A.xy/A.w)/uPx;float L=length(s);s=L>.01?s/L:vec2(0,1);
  vec4 P=v.y<0.?A:Z;float br=.0034*uVP[1][1]/uPx.y/P.w,b=clamp(br,.75,3.5);P.xy+=vec2(-s.y,s.x)*v.x*b*uPx*P.w;gl_Position=P;
  // schnelle Streifen verteilen ihr Licht auf mehr Länge
  a*=min(1.,br/b+.25)*mix(1.,.55,smoothstep(12.,45.,length(g)))*(.6+.8*fract(r.z*91.));c=vec4(licht(w),a*(l==0?.34:l==1?.36:.42));}
 else{float ph=w3(uint(id),5u).x,t=uT*2.7+ph,n=floor(t),k=t-n;vec3 r=w3(uint(id),uint(int(n)));if(r.z>uAn)return;float B=26.;
  vec2 x=mod(r.xy*B-uEye.xz,B)-B*.5+uEye.xz;float h=dach(x),e=length(vec3(x.x,h,x.y)-uEye);float h1=dach(x+vec2(.5,0)),h2=dach(x-vec2(.5,0)),h3=dach(x+vec2(0,.5)),h4=dach(x-vec2(0,.5));
  if(max(max(h1,h2),max(h3,h4))-min(min(h1,h2),min(h3,h4))>.1||e<uNah)return;float a=smoothstep(13.,7.,e)*(1.-k);vec3 p=vec3(x.x,h+.025,x.y);
  if((id&1)==0){art=1.;p.xz+=v*(.02+.075*sqrt(k))*(.5+.8*fract(r.z*53.));a*=.26;}
  else{art=2.;k=min(k*2.2,1.);a=smoothstep(13.,7.,e)*(1.-k)*.32;vec2 f=normalize(uEye.xz-x+.001);p.xz+=vec2(-f.y,f.x)*v.x*(.012+.028*k);p.y+=(v.y*.5+.5)*(.02+.05*sqrt(k));}
  c=vec4(licht(p),a);gl_Position=uVP*vec4(p,1.);}}`;
const FS=`#version 300 es
precision highp float;in vec2 q;in vec4 c;flat in float art;out vec4 o;
void main(){float a=c.a;if(art<.5)a*=(1.-q.x*q.x)*smoothstep(1.,.35,abs(q.y));
 else if(art<1.5){float r=length(q);a*=smoothstep(.55,.82,r)*smoothstep(1.,.86,r);}
 else{float u=abs(q.x),h=q.y*.5+.5;a*=smoothstep(.34,.0,abs(u-.25-h*.55))*smoothstep(1.,.5,h);}
 if(a<.003)discard;o=vec4(c.rgb*a,a);}`;
export class Regen{
  constructor(E){const gl=E.gl;this.E=E;this.p=E.prog(VS,FS);this.x=S.map(()=>[0,0]);this.D=S.map(()=>0);this.v=[0,0,0];this.h=new Float32Array(64*64);this.st=new Float64Array(64*64).fill(NaN);
    this.t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.R32F,64,64,0,gl.RED,gl.FLOAT,this.h);for(const k of['MIN_FILTER','MAG_FILTER'])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl.NEAREST);this.kx=NaN}
  // Höhenkarte 48 × 48 m, läuft um: nur neu dazugekommene Felder werden berechnet
  karte(e){const X=Math.floor(e[0]),Z=Math.floor(e[2]);if(X===this.kx&&Z===this.kz)return;this.kx=X;this.kz=Z;const gl=this.E.gl;let neu=0;
    for(let j=Z-HN/2;j<=Z+HN/2;j++)for(let i=X-HN/2;i<=X+HN/2;i++){const o=(j&63)*64+(i&63),k=i*1e5+j;if(this.st[o]===k)continue;this.st[o]=k;this.h[o]=hoehe(i+.5,j+.5,300);neu=1}
    if(neu){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,64,64,gl.RED,gl.FLOAT,this.h)}}
  // an = Stärke 0..1, wind = [x,z] m/s, nah = Freiraum um die Kamera (im Auto größer)
  zeichne(t,an,wind,nah){const E=this.E,gl=E.gl,e=E.eye,dt=Math.min(.1,Math.max(0,t-(this.lt??t)));this.lt=t;
    if(dt>0){const l=this.le||e,k=1-Math.exp(-dt*14);for(let i=0;i<3;i++){let v=(e[i]-l[i])/dt;if(Math.abs(v)>95)v=0;this.v[i]+=(v-this.v[i])*k}this.le=[...e]}
    S.forEach((s,i)=>{this.D[i]+=s[2]*dt;this.x[i][0]+=wind[0]*dt;this.x[i][1]+=wind[1]*dt});if(an<.02){this.D.fill(0);return}
    this.karte(e);const{p,u}=this.p,O=[],K=[],mo=(a,b)=>((a%b)+b)%b;S.forEach(([B,,f],i)=>{O.push(mo(e[0]-this.x[i][0]-B/2,B),e[1]+this.D[i]-B/2,mo(e[2]-this.x[i][1]-B/2,B),0);K.push(B,f,wind[0],wind[1])});
    gl.useProgram(p);gl.uniformMatrix4fv(u.uVP,false,E.VP);gl.uniform3fv(u.uEye,e);gl.uniform3fv(u.uVel,this.v);gl.uniform4fv(u.uO,O);gl.uniform4fv(u.uK,K);gl.uniform2f(u.uPx,2/E.w,2/E.h);gl.uniform1f(u.uT,t%3600);gl.uniform1f(u.uAn,an);gl.uniform1f(u.uNah,nah);{const F=G.me?.fahrt,w=F?.zug?.w[F.i];gl.uniform4f(u.uZug,w?.x||0,w?.z||0,w?Math.sin(w.h):0,w?Math.cos(w.h):1);gl.uniform1f(u.uZugY,w?w.y+3.75:-99)}
    const v=E.env,m=(v.hor[0]+v.hor[1]+v.hor[2])/3;gl.uniform3f(u.uFarbe,...v.hor.map(x=>(x*.4+m*.6)*1.1+.012));
    const L=E.lights,n=Math.min(6,L.length),A=[0,1,2].map(()=>new Float32Array(24));for(let i=0;i<n;i++){A[0].set(L[i].slice(0,4),i*4);A[1].set(L[i].slice(4,7),i*4);A[2].set(L[i].slice(7,11),i*4)}gl.uniform4fv(u.uLP,A[0]);gl.uniform4fv(u.uLC,A[1]);gl.uniform4fv(u.uLD,A[2]);gl.uniform1i(u.uLN,n);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.t);gl.uniform1i(u.uH,0);gl.bindVertexArray(E.eva);gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,NS+NP)}
}
