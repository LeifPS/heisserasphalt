// Orte am Straßenrand im neuen Land. TYP[name] = {b,t,w,f}: Breite an der Straße, Tiefe, Häufigkeit je Gegend, Bauplan
// Im Bauplan liegt die Straße bei z=0 (vorn, +Z), das Grundstück reicht von x=-b/2..b/2 und z=-t..0. Der Boden ist eben, y=.15
import {MB,MAT as M} from './engine.js';
import {W,Bau,rng,kol} from './world.js';
export const TYP={};
// Gegenden: N Nordland, P Schnee, S Südland, V Savanne, T Tropen/Strand, W Wüste, D Dschungel
export const typ=(name,b,t,w,f)=>{TYP[name]={b,t,w,f}};
// Bauhelfer für beliebige Drehung: gleiche Aufrufe wie Bau (at, fas, sattel, laden, kol, prop, baum …)
export class Schraeg extends Bau{
  constructor(mb,X,Z,w,r){super(mb,0,0,r);this.X=X;this.Z=Z;this.wi=w;this.si=Math.sin(w);this.co=Math.cos(w)}
  w(x,z){const[a,b]=super.w(x,z);return[this.X+a*this.co+b*this.si,this.Z-a*this.si+b*this.co]}
  // at() merkt sich die Lage ungedreht; die Drehung kommt erst in w() dazu
  at(x,z,k,fn){const o=this.t,[a,b]=Bau.prototype.w.call(this,x,z);this.t=[a,b,(o[2]+k)&3];this.b.at(x,0,z,k*Math.PI/2,()=>fn(this));this.t=o}
  // Schräge Wände bestehen aus kleinen Kästchen
  kol(x0,z0,x1,z1,y0,y1){const X0=Math.min(x0,x1),X1=Math.max(x0,x1),Z0=Math.min(z0,z1),Z1=Math.max(z0,z1),L=X1-X0,B=Z1-Z0,s=2.4,nx=Math.max(1,Math.ceil(L/s)),nz=Math.max(1,Math.ceil(B/s)),q=Math.abs(Math.sin(2*this.wi));if(q<.03){const a=this.w(X0,Z0),c=this.w(X1,Z1);kol(a[0],a[1],c[0],c[1],y0,y1);return}
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){if(i&&j&&i<nx-1&&j<nz-1)continue;const l=L/nx,b=B/nz,[a,c]=this.w(X0+(i+.5)*l,Z0+(j+.5)*b),h=Math.min(l,b)/2,H=Math.max(h,Math.min(1.2,Math.max(l,b)/2));kol(a-H,c-H,a+H,c+H,y0,y1)}}
  prop(k,x,z,ry=0,o={}){const[a,b]=this.w(x,z);W.props.push({k,x:a,z:b,y:.15,ry:ry+this.t[2]*Math.PI/2+this.wi,s:1,...o})}
  auto(x,z,ry=0,zo='R',o={}){const[a,b]=this.w(x,z);W.park.push({x:a,z:b,h:ry+this.t[2]*Math.PI/2+this.wi,zo,...o})}
  mensch(x,z,ry=0){const[a,b]=this.w(x,z);W.leute.push({typ:'steh',x:a,z:b,y:.15,h:ry+this.t[2]*Math.PI/2+this.wi})}
  licht(x,y,z,r=14,c=[1.2,.95,.6]){const[a,b]=this.w(x,z);W.lichter.push([a,y,b,r,...c])}
  // Bodenfläche: Farbe, 0 = fest wie Asphalt, 1 = Gras/Erde
  platz(x0,z0,x1,z1,c='#6c6d6f',erde=0,y=.17){this.b.poly([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],c,erde?M.GRAS:M.ASPHALT)}
}
export function baueRand(E,s){const T=TYP[s.typ];if(!T)return;const b=new MB(),k=new Schraeg(b,s.x,s.z,s.w,rng(s.seed));b.at(s.x,0,s.z,s.w,()=>T.f(k,s));if(b.i.length)E.mesh(b,{stat:1})}
