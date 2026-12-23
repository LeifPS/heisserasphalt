// Große Übersichtskarte mit allen Orten als Bild: node test/skripte/kartenbild.mjs [Ziel.png]
import {auf} from '../spiel.mjs';import {writeFileSync} from 'fs';const A=await auf(8211,{w:900,h:600});const p=await A.neu('Leif',false);
const d=await p.evaluate(async()=>{const K=await import('/js/karte.js'),U=await import('/js/umland.js'),L=await import('/js/land.js'),{W}=await import('/js/world.js'),S=await import('/js/symbole.js');HA.schritt(.01);await document.fonts.ready;
  const f=.42,X0=-13000,Z0=-8350,B=13900,H=15550,cv=document.createElement('canvas');cv.width=B*f;cv.height=H*f;const g=cv.getContext('2d'),X=x=>(x-X0)*f,Y=z=>(z-Z0)*f,FO='"Barlow Semi Condensed","Arial Narrow",Arial,sans-serif';g.fillStyle='#235d73';g.fillRect(0,0,cv.width,cv.height);
  const q=CanvasRenderingContext2D.prototype,ft=q.fillText,st=q.strokeText;q.fillText=q.strokeText=()=>{};let GK;try{GK=U.karteGross(6400)}finally{q.fillText=ft;q.strokeText=st}
  g.imageSmoothingQuality='high';g.drawImage(GK.cv,X(GK.ox-GK.S),Y(GK.oz-GK.S),2*GK.S*f,2*GK.S*f);
  const weg=(P,w,c,da)=>{g.beginPath();for(const a of P)g.lineTo(X(a[0]),Y(a[1]));g.lineWidth=w;g.strokeStyle=c;g.setLineDash(da||[]);g.stroke();g.setLineDash([])};g.lineJoin=g.lineCap='round';
  for(const[w,i]of[[0,0],[1,1]])for(const t of['ort','land','rampe','renn','bahn'])for(const k of L.KA)if(k.typ==t)weg(k.p,({ort:3,land:4.4,rampe:3,renn:4,bahn:9})[t]+(i?0:3),i?({ort:'#e3e8e8',land:'#ffe08a',rampe:'#ffb765',renn:'#e2675c',bahn:'#ff9d3c'})[t]:'#22303a');
  for(let i=0;i<9;i++){const v=-288+i*72;weg([[v,-288],[v,288]],3,'#e3e8e8');weg([[-288,v],[288,v]],3,'#e3e8e8')}
  g.lineCap='butt';for(const l of L.LINIEN_B){weg(l.p,15,'#14181c');weg(l.p,10,l.farbe);weg(l.p,3,'#fff',[14,14])}g.lineCap='round';
  // Beschriftung zuerst reservieren
  const BX=[],frei=(x,y,w,h)=>!BX.some(b=>x<b[2]&&x+w>b[0]&&y<b[3]&&y+h>b[1]),T=[];
  const text=(t,x,y,s,c,ge)=>{g.font=`${ge||700} ${s}px ${FO}`;const w=g.measureText(t).width+8;for(const dy of[0,-s,s,-2*s,2*s,-3*s,3*s])for(const dx of[0,-w*.6,w*.6])if(frei(x+dx-w/2,y+dy-s*.55,w,s*1.1)){BX.push([x+dx-w/2,y+dy-s*.55,x+dx+w/2,y+dy+s*.55]);T.push([t,x+dx,y+dy,s,c,ge||700]);return}T.push([t,x,y,s,c,ge||700])};
  for(const[t,x,z]of[['NORDLAND',-3300,-6480],['WESTLAND',-5250,-2620],['SÜDLAND',-3700,4700],['FERNWEST',-9900,-820]])text(t,X(x),Y(z),86,'#ffffff',800);
  text('Asterburg',X(0),Y(-370),50,'#fff',800);for(const v of L.VORORTE){const gr=v.ni*v.nj>40;text(v.n,X(v.x),Y(v.z-v.nj*36)-(gr?30:20),gr?50:32,'#fff',800)}
  for(const[t,x,z]of[['A 1',-1500,-120],['A 1',-4600,-190],['A 2',-1950,640],['A 3',-900,-1300],['A 4',-1440,-4450],['A 4',-6850,-3400],['A 4',-8735,300],['A 5',-1810,3950],['A 6',-2400,-6150]])text(t,X(x),Y(z),30,'#ffd9a0',800);
  // Bahnhöfe beim Namen, der Hauptbahnhof groß
  {const da=new Set();for(const l of L.LINIEN_B)for(const q of l.st){if(da.has(q.n))continue;da.add(q.n);const p=L.gleisP(l,q.s);text(q.hbf?'Marienthal Hbf':q.n,X(p.x)+(q.hbf?0:70),Y(p.z)-(q.hbf?52:24),q.hbf?46:25,q.hbf?'#ffe26a':'#cfe4ff',800)}}
  // Orte: jedes Symbol bekommt einen freien Platz möglichst nah an der echten Stelle
  const alle=K.orte(1),raus=new Set(['blitzer']),klein=new Set(['halt','kasse','foto']),O=alle.filter(o=>!raus.has(o.art)).sort((a,b)=>a.p-b.p),Z={},P=[];
  for(const o of O){const r=klein.has(o.art)?11:o.g=='laden'||o.job||o.art=='bhf'?19:17,x=X(o.x),y=Y(o.z);let ok=0;for(let i=0;i<900;i++){const a=i*2.4,q=Math.sqrt(i)*7,u=x+Math.cos(a)*q,v=y+Math.sin(a)*q;if(u<r||v<r||u>cv.width-r||v>cv.height-r)continue;if(!P.some(b=>Math.hypot(b[0]-u,b[1]-v)<b[2]+r+1)&&frei(u-r,v-r,2*r,2*r)){P.push([u,v,r,o,x,y]);ok=1;break}}Z[o.art]=(Z[o.art]||0)+1}
  for(const[u,v,r,o,x,y]of P)if(Math.hypot(u-x,v-y)>r){g.strokeStyle='rgba(8,25,30,.75)';g.lineWidth=2;g.beginPath();g.moveTo(u,v);g.lineTo(x,y);g.stroke();g.fillStyle='#08191e';g.beginPath();g.arc(x,y,3,0,7);g.fill()}
  for(const[u,v,r,o]of P)g.drawImage(K.artBild(o.art),u-r,v-r,2*r,2*r);
  // Sehenswürdigkeiten beim Namen
  for(const o of alle)if(o.art=='ort'){const e=P.find(b=>b[3]==o);if(e)text(o.n,e[0],e[1]+30,21,'#e9dcff',700)}
  g.textAlign='center';g.textBaseline='middle';for(const[t,x,y,s,c,w]of T){g.font=`${w} ${s}px ${FO}`;g.lineWidth=s*.24;g.strokeStyle='#0b2329';g.lineJoin='round';g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)}
  // Legende in zwei Kästen im freien Meer
  const N={laden:'Läden und Service',auftrag:'Aufträge und Überfälle',haus:'Geschäfte zum Kaufen',verkehr:'Verkehr',frei:'Freizeit und Sehenswertes',gefahr:'Gefahr'},kasten=(x,y,w,GR,titel)=>{let h=titel?120:40;const L2=[];for(const k of GR){const A2=Object.keys(Z).filter(a=>K.ARTEN[a].g==k).sort((a,b)=>K.ARTEN[a].p-K.ARTEN[b].p);if(!A2.length)continue;L2.push([k,A2]);h+=66+Math.ceil(A2.length/2)*44+14}g.fillStyle='rgba(11,42,48,.92)';g.beginPath();g.roundRect(x,y,w,h,26);g.fill();g.textAlign='left';let q=y+30;if(titel){g.font=`800 66px ${FO}`;g.fillStyle='#fff1d6';g.fillText(titel,x+36,q+36);q+=92}for(const[k,A2]of L2){g.font=`800 34px ${FO}`;g.fillStyle=S.GRUPPEN[k]?.f||'#fff';g.fillText(N[k]||k,x+36,q+24);q+=58;A2.forEach((a,i)=>{const u=x+36+(i%2)*(w/2-20),v=q+(i/2|0)*44;g.drawImage(K.artBild(a),u,v,36,36);g.font=`600 27px ${FO}`;g.fillStyle='#e8eeee';let t=K.ARTEN[a].n;const n=Z[a]>1?`  ${Z[a]}x`:'';g.fillText(t+n,u+46,v+20,w/2-90)});q+=Math.ceil(A2.length/2)*44+22}return y+h};
  const y1=kasten(50,50,1400,['laden','auftrag'],'Heißer Asphalt');kasten(50,cv.height-1130,1800,['haus','verkehr','frei','gefahr']);
  {const w=900,x=1500,y=50;g.fillStyle='rgba(11,42,48,.92)';g.beginPath();g.roundRect(x,y,w,110+L.LINIEN_B.length*62,26);g.fill();g.textAlign='left';g.font=`800 40px ${FO}`;g.fillStyle='#fff1d6';g.fillText('Bahnlinien',x+36,y+50);L.LINIEN_B.forEach((l,i)=>{const v=y+118+i*62;g.fillStyle=l.farbe;g.beginPath();g.roundRect(x+36,v-22,100,44,8);g.fill();g.fillStyle='#fff';g.font=`800 30px ${FO}`;g.fillText(l.n,x+52,v+2);g.font=`600 30px ${FO}`;g.fillText(l.st[0].n+' – '+l.st.at(-1).n+', '+l.st.length+' Halte',x+160,v+2)})}
  g.strokeStyle='#fff';g.lineWidth=5;const mx=cv.width-960,my=cv.height-70;g.beginPath();g.moveTo(mx,my-14);g.lineTo(mx,my);g.lineTo(mx+2000*f,my);g.lineTo(mx+2000*f,my-14);g.stroke();g.textAlign='center';g.font=`700 34px ${FO}`;g.fillStyle='#fff';g.fillText('2 km',mx+1000*f,my-34);
  window.CV=cv;return[cv.toDataURL('image/jpeg',.9),cv.width+'x'+cv.height,P.length+' von '+O.length,JSON.stringify(Z)]});
writeFileSync(process.argv[2]||'/tmp/karte.jpg',Buffer.from(d[0].split(',')[1],'base64'));console.log(d.slice(1).join('\n'));await A.ende();
