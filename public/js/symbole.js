// Kartensymbole: eigene Zeichnungen im 24er-Raster, einmal vorgerendert. Form und Farbe der Tafel zeigen die Gruppe.
export const GRUPPEN={
  laden:{n:'Läden und Service',f:'#57e0bd',s:'q'},
  auftrag:{n:'Aufträge und Überfälle',f:'#ffc847',s:'o'},
  haus:{n:'Geschäfte und Häuser',f:'#a9e26f',s:'q'},
  verkehr:{n:'Verkehr',f:'#8cc4ff',s:'q'},
  frei:{n:'Freizeit und Ausflüge',f:'#d3b0ff',s:'o'},
  gefahr:{n:'Gefahr',f:'#ff8068',s:'r'}};
const kreis=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0z`;
// Je Symbol: Paare [Art, Pfad]. f = Fläche, a = Ausschnitt in Tafelfarbe, l = Linie, w = Linie in Tafelfarbe
const S={
  waffen:['f','M2.5 7h18.5v4.6h-7.6l-1.2 3.6H9.8l-1.1 5.3H3.6l1.9-8.9h-3z','a','M5 8.6h13.8v1H5zM10.9 11.6h1.5l-.8 2.3h-1.2z'],
  kleid:['f','M8 3.8c1.2 2.4 6.8 2.4 8 0l5.4 3.4-2.3 4.4-2.3-1.1V20.5H7.2v-10l-2.3 1.1L2.6 7.2z'],
  lack:['f','M5.5 10h8.6v11H5.5zM7 6.2h5.6v2.9H7zM8.8 3.4h2v2.2h-2zM14 3.6h1.7v1.7H14zM17 2.2h1.7v1.7H17zM17 5h1.7v1.7H17zM20 3.6h1.7v1.7H20zM20 6.6h1.7v1.7H20z','a','M5.5 13h8.6v3.6H5.5z'],
  garage:['f','M2.6 10L12 3.4l9.4 6.6v11h-2.6v-8.6H5.2V21H2.6zM7.3 17l1.3-3.2h6.8l1.3 3.2v4h-2.2v-1.2h-5V21H7.3z'],
  klinik:['f','M9 3.2h6V9h5.8v6H15v5.8H9V15H3.2V9H9z'],
  autohaus:['f','M2 15.8v-3.9l3.3-1L8.5 6.6h6.6l3.6 4.2 3.3 1v4z','f',kreis(7,16,2.7)+kreis(17,16,2.7),'a','M7.8 10.6l1.6-2.4h2v2.4zM12.6 10.6V8.2h1.9l2 2.4z'+kreis(7,16,1.1)+kreis(17,16,1.1)],
  bank:['f','M12 2.8l9 5v2.4H3V7.8zM4.6 11.4h2.8v5.8H4.6zM10.6 11.4h2.8v5.8h-2.8zM16.6 11.4h2.8v5.8h-2.8zM3 18.4h18V21H3z'],
  kasse:['f','M2.6 6.5h18.8v11H2.6z','a',kreis(12,12,3.1)+'M4.4 8.3h2v2h-2zM17.6 13.7h2v2h-2z','f',kreis(12,12,1.4)],
  haus:['f','M4.6 3.6h14.8l2.2 6H2.4zM4 11h16v9.8H4z','a','M6 12.8h6.4v4.4H6zM14.4 12.8H18v8h-3.6zM8.4 3.6h2l-.5 6H7.6zM13.6 3.6h2l.8 6h-2.3z'],
  zuhause:['f','M12 2.6l10 8.6-1.6 1.9-1.4-1.2V21H5v-9.100l-1.400 1.200L2 11.200zM16 3.600h2.600v4.200L16 5.600z','a','M10 14h4v7h-4z'],
  plan:['f','M4.6 4.4h14.8V21H4.6zM9 2.6h6v3.6H9z','w','M7.6 17.6l3-4 2.4 1.8 3.4-5.6','a',kreis(16.4,9.6,1.5)],
  j_kurier:['f','M12 2.8l8.6 4.3v9.8L12 21.2l-8.6-4.3V7.1z','w','M3.8 7.4L12 11.5l8.2-4.1M12 11.5v9M8 5.2l8.2 4.2'],
  j_taxi:['f','M9 2.8h6v3H9zM6.6 6.6h10.8l2.2 5.2 1.2 1.3v7.4h-3.2v-1.8H6.4v1.8H3.2v-7.4l1.2-1.3z','a','M8 8.4h8l1.3 3.2H6.7zM5.4 14h2.8v2H5.4zM15.8 14h2.8v2h-2.8z'],
  j_dieb:['f',kreis(7.6,12,4.9)+'M11.6 10.6h9.8v5.2h-2.6v-2.4h-1.6v3.4h-2.6v-3.4h-3z','a',kreis(6.6,12,1.7)],
  j_rennen:['f','M3.6 2.8h2.2V21H3.6zM5.8 3.6h15v11.2h-15z','a','M9.5 3.6h3.8v3.7H9.5zM17 3.6h3.8v3.7H17zM5.8 7.3h3.7V11H5.8zM13.3 7.3H17V11h-3.7zM9.5 11h3.8v3.8H9.5zM17 11h3.8v3.8H17z'],
  j_kopf:['l',kreis(12,12,6.4)+'M12 2.4v6M12 15.6v6M2.4 12h6M15.6 12h6','f',kreis(12,12,1.6)],
  j_rettung:['f','M12 20.8C5.2 15.8 2.8 12.6 2.8 9a4.9 4.9 0 0 1 9.2-2.4A4.9 4.9 0 0 1 21.2 9c0 3.6-2.4 6.8-9.2 11.8z','w','M4.4 11.6h4.4l1.6-3.2 2.6 6.2 1.6-3h5'],
  j_flug:['f','M3 3.4h15.4v1.8H3zM9.8 4.6h1.9V8H9.8zM8.8 7.4h4c2.8 0 4.4 1.7 5 3.5l2.4-.3V8.4H22v6l-4.6.7c-1.2 1.8-3 2.7-5.4 2.7H8.2c-3.4 0-5.6-1.8-5.6-4.6 0-3.4 2.6-5.8 6.2-5.8zM5 19.4h11.6v1.8H5z','a','M8.4 9.3v3.9H4.6c.1-2.2 1.5-3.8 3.8-3.9z'],
  j_fracht:['f','M2.2 5.6h11.2v10.6H2.2zM14.4 8.8h3.8l3.6 3.7v3.7h-7.4z','f',kreis(6.6,17.2,2.7)+kreis(17.2,17.2,2.7),'a',kreis(6.6,17.2,1)+kreis(17.2,17.2,1)+'M16 10.2h1.7l2 2.2H16z'],
  j_ring:['f','M9.6 2.2h4.8v2.2H9.6zM18.2 5.2l1.8 1.8-1.6 1.6-1.8-1.8z','l',kreis(12,13.4,6.9),'l','M12 13.4V9.4M12 13.4l2.6 1.8'],
  j_duell:['f','M8.2 3h7.6l5.4 18H2.8z','a','M11.3 4.6h1.4v3h-1.4zM11.1 9.6h1.8v3.6h-1.8zM10.8 15.4h2.4v4.4h-2.4z'],
  j_bus:['l',kreis(12,12,8)+'M4.4 11h15.2M12 13v6.6','f',kreis(12,12,2.9)],
  j_schmuggel:['f','M2.8 7.6c3.2-1.6 6.4-1.4 9.2.4 2.8-1.8 6-2 9.2-.4.8 5.6-1.2 9.2-4.6 9.2-2.6 0-3-2.6-4.6-2.6s-2 2.6-4.6 2.6c-3.4 0-5.4-3.6-4.6-9.2z','a','M5.2 10.6c1.8-1 3.6-.6 4.6.8-1.4 1.2-3.8 1-4.6-.8zM18.8 10.6c-1.8-1-3.6-.6-4.6.8 1.4 1.2 3.8 1 4.6-.8z'],
  job:['f','M8.6 6V3.4h6.8V6h5.8v14H2.8V6zM10.6 6h2.8v-.8h-2.8z','a','M2.8 11.6h7.6v1.6H2.8zM13.6 11.6h7.6v1.6h-7.6z'],
  bhf:['f','M7.4 2.6h9.2a3.2 3.2 0 0 1 3.2 3.2v8.8a3.2 3.2 0 0 1-3.2 3.2H7.4a3.2 3.2 0 0 1-3.2-3.2V5.8a3.2 3.2 0 0 1 3.2-3.2z','a','M6.4 6h11.2v5H6.4z'+kreis(8,14.4,1.4)+kreis(16,14.4,1.4),'l','M8 18.6l-2.4 2.8M16 18.6l2.4 2.8'],
  halt:['f','M2.4 5h17.2l2 5.6v6.8H2.4z','f',kreis(7,17.6,2.5)+kreis(16.8,17.6,2.5),'a','M4.2 7h3.4v4H4.2zM9 7h3.4v4H9zM13.8 7h4.4l1.4 4h-5.8z'+kreis(7,17.6,.9)+kreis(16.8,17.6,.9)],
  flughafen:['f','M12 2.2c1.1 0 1.7 1.1 1.7 2.5v4.2l7.6 4.7v2.6l-7.6-2.4v3.9l2.4 1.8v2L12 20.4l-4.1 1.1v-2l2.4-1.8v-3.9l-7.6 2.4v-2.6l7.6-4.7V4.7c0-1.4.6-2.5 1.7-2.5z'],
  fort:['f','M2.4 13.4h19.2l-2.2 6H4.6zM6.6 8h8.2l1.6 4.4H5zM15.2 8.8H23v1.9h-7.2z','a',kreis(6.8,16.4,1.1)+kreis(10.3,16.4,1.1)+kreis(13.8,16.4,1.1)+kreis(17.3,16.4,1.1)],
  revier:['f','M12 2.4l8.4 2.8v6.2c0 5.2-3.4 8.6-8.4 10.4-5-1.8-8.4-5.2-8.4-10.4V5.2z','a','M12 6.4l1.6 3.5 3.8.4-2.8 2.6.8 3.7L12 14.7l-3.4 1.9.8-3.7-2.8-2.6 3.8-.4z'],
  gang:['f','M12 2.8a8.3 8.3 0 0 0-8.4 8.2c0 3 1.4 4.8 3.2 5.8v4.4h10.4v-4.4c1.8-1 3.2-2.8 3.2-5.8A8.3 8.3 0 0 0 12 2.8z','a',kreis(8.6,11.2,2.1)+kreis(15.4,11.2,2.1)+'M12 13.4l1.3 2.4h-2.6zM9.6 18h1.2v3.2H9.6zM13.2 18h1.2v3.2h-1.2z'],
  blitzer:['f','M2.6 7h4.6l1.6-2.8h6.4L16.8 7h4.6v12.4H2.6z','a',kreis(12,13,4),'f',kreis(12,13,2.1)],
  sperre:['f','M2 6.4h20v6.4H2zM4.4 12.8h2.2V20H4.4zM17.4 12.8h2.2V20h-2.2z','a','M6 6.4h3l-2.6 6.4h-3zM12.6 6.4h3L13 12.8h-3zM19.2 6.4h2.8l-2.4 6.4h-3z'],
  gipfel:['f','M4 13a8 8 0 0 1 16 0zM5 14.4h14V21H5z','w','M12 12.6l4.4-8','a','M10.4 17h3.2v4h-3.2z'],
  burg:['f','M4 3.4h3.4v2.4h2.9V3.4h3.4v2.4h2.9V3.4H20v7l-1.8 1.8V21H5.8v-8.8L4 10.4z','a','M10 21v-4.4a2 2 0 0 1 4 0V21z'],
  angel:['f','M2.4 12c3.4-5.4 9.8-6.4 14-2.2L21.6 6v12l-5.2-3.8C12.2 18.4 5.8 17.4 2.4 12z','a',kreis(7,11,1.3)],
  berg:['f','M1.8 20L9 5.6l4 7.4 2.2-3.2L22.2 20z','a','M9 5.6l2.4 4.6-1.6 1-1.2-1-1.6.8z'],
  schirm:['f','M2.6 11.4a9.4 8.4 0 0 1 18.8 0c-1.6-1.4-3.2-1.4-4.7 0-1.6-1.4-3.1-1.4-4.7 0-1.6-1.4-3.1-1.4-4.7 0-1.5-1.4-3.1-1.4-4.7 0zM10.2 18h3.6v3.6h-3.6z','l','M3.6 11.6l8.4 7 8.4-7M12 11.6v7'],
  schuss:['l',kreis(12,12,8.2)+kreis(12,12,4.2),'f',kreis(12,12,1.7)],
  schlepp:['l','M12 2.6v7M12 9.6c3.6.6 5.4 2.6 5.4 5.2a5.4 5.4 0 0 1-10.8 0','f','M4.4 15.6L6.6 11l3 4zM9.4 2.4h5.2v3.4H9.4z'],
  sprung:['f','M2.6 20.6h14.8V8.6c-3 5.6-7.6 8.4-14.8 9zM14.6 2.6h6.8v6.8l-2.3-2.3-2.6 2.6-2.2-2.2 2.6-2.6z'],
  stelle:['f','M8.4 4.6h7.2v2.8H21v12.2H3V7.4h5.4zM10.2 6.4v1h3.6v-1z','a','M3 12.4h18v1.6H3zM10.6 11.4h2.8v3.6h-2.8z'],
  tanke:['f','M4 3h9.4v18H4zM15 8.6l2.4-2.4 3 3v8.2a2.2 2.2 0 0 1-4.4 0v-3.6H15v-1.8h2.8v5.4a.4.4 0 0 0 .8 0V11z','a','M5.8 5h5.8v4.6H5.8z'],
  boxen:['f','M6 4.6h8a5 5 0 0 1 5 5v2.4a4.6 4.6 0 0 1-3 4.3V20H7v-4L4.4 12V7.6a3 3 0 0 1 1.6-3z','a','M7 17h9v1.2H7zM9 8.4h5.6v1.6H9z'],
  laster:['f','M1.8 6h12v10h-12zM15 9h4l3 3.4V16h-7z'+kreis(6,17.6,2.2)+kreis(17.6,17.6,2.2)],
  wein:['f','M6.4 2.8h11.2c.4 5-1 8.6-4.6 9.4v6.2h3.6V21H7.4v-2.6H11v-6.2C7.4 11.4 6 7.8 6.4 2.8z'],
  rallye:['f','M5 2.6h2V21H5zM8 3.4h11l-2.4 4.2L19 12H8z'],
  regatta:['f','M2.4 15h19.2L18.8 20.4H5.2zM11 2.8h1.8v10.8H11zM13.8 4.4l6 9.2h-6z'],
  gold:['f','M12 3l7 5-2.4 11H7.4L5 8z','a','M12 6l3.6 2.6-1.2 6H9.6l-1.2-6z'],
  bande:['f',kreis(12,8,4.6)+'M4 20.6c0-5 3.4-7 8-7s8 2 8 7z','a','M7.4 7.4h9.2v2H7.4z'],
  tacho:['f','M12 4a9.6 9.6 0 0 0-9.6 9.6c0 2 .6 3.8 1.6 5.4h16c1-1.6 1.6-3.4 1.6-5.4A9.6 9.6 0 0 0 12 4z','a','M11 14.4l5.4-6.6-3.4 7.8z'],
  luft:['f','M12 2.2l1.8 7 8 4v2.2l-8-1.6-.6 4.6 2.4 1.6v1.6L12 20.6l-3.6 1V20l2.4-1.6-.6-4.6-8 1.6v-2.2l8-4z'],
  post:['f','M2.6 5.4h18.8v13.2H2.6z','a','M4 7l8 6 8-6v1.8L12 15 4 8.8z'],
  tour:['f','M2.4 5h17.2l2 5.6v6.8H2.4z'+kreis(7,17.6,2.4)+kreis(16.8,17.6,2.4),'a','M4.2 7.2h4v3.4h-4zM9.6 7.2h4v3.4h-4zM15 7.2h3.4l1 3.4H15z'],
  panne:['f','M15.6 3a5.4 5.4 0 0 0-5 7.4L3 18l3 3 7.6-7.6a5.4 5.4 0 0 0 7.2-6.6l-3.4 3.2-3-3L17.8 3.6A5.4 5.4 0 0 0 15.6 3z'],
  foto:['f','M3 7h4l1.6-2.6h6.8L17 7h4v12.4H3z','a',kreis(12,13,3.8)],
  knast:['f','M3 3.4h18v3H3zM3 17.6h18v3H3zM4.6 6.4h2.2v11.2H4.6zM8.8 6.4H11v11.2H8.8zM13 6.4h2.2v11.2H13zM17.2 6.4h2.2v11.2h-2.2z'],
  boot:['f','M2.4 14.6h19.2L18.8 20H5.2zM11 2.8h1.8v10.6H11zM13.8 4.4l6 9h-6zM10 6.4v7H4.8z'],
  scheune:['f','M12 2.8l9.4 6.4-1.2 1.8-.8-.5V20.6H4.6V10.5l-.8.5-1.2-1.8z','a','M8 12h8v8.6H8z','l','M8.6 12.8l6.8 7M15.4 12.8l-6.8 7'],
  drift:['l','M4 20c0-7 9-5 9-10.5C13 6.500 10.500 5 8 5M10 20.500c0-5 9-5 9-11.500 0-2-.7-3.600-2-5'],
  tempofalle:['f','M12 4a9.6 9.6 0 0 0-9.6 9.6c0 2 .6 3.8 1.6 5.4h16c1-1.6 1.6-3.4 1.6-5.4A9.6 9.6 0 0 0 12 4z','a','M11 14.4l5.4-6.6-3.4 7.8z'],
  aussicht:['f','M3 8.500l12-4 1.800 5.200-12 4zM16 3.600l3-1 2.600 7.400-3 1zM10.600 12.600h2.400l4 8.400h-2.400l-2.800-6-2.800 6H6.600z'],
  stern:['f','M12 2.6l2.9 6.2 6.7.8-5 4.6 1.4 6.7L12 17.5l-6 3.4 1.4-6.7-5-4.6 6.7-.8z'],
  auto:['f','M6.4 5h11.2l2.2 5.8 1.4 1.4v7.4H18v-1.8H6v1.8H2.8v-7.4l1.4-1.4z','a','M7.8 7h8.4l1.3 3.6h-11zM5.2 13h3v2h-3zM15.8 13h3v2h-3z']};
const PX=80,B={},U={};
function tafel(g,s,r){g.beginPath();if(s=='o')g.arc(0,0,r,0,7);else if(s=='r'){const q=r*1.12;g.save();g.rotate(Math.PI/4);g.roundRect(-q*.8,-q*.8,q*1.6,q*1.6,r*.3);g.restore()}else g.roundRect(-r*.93,-r*.93,r*1.86,r*1.86,r*.42)}
// Fertiges Bild eines Symbols. eigen = gehört dir schon (grüner Haken)
export function symbol(art,f='#fff1d6',s='o',eigen){const k=art+f+s+(eigen?1:0);if(B[k])return B[k];const c=B[k]=document.createElement('canvas');c.width=c.height=PX;const g=c.getContext('2d'),t='#0b2329';g.translate(PX/2,PX/2);tafel(g,s,PX/2-2);g.fillStyle='#08191e';g.fill();tafel(g,s,PX/2-6.5);g.fillStyle=f;g.fill();
  const q=S[art]||(art.startsWith('j_')?S.job:S.stern),m=(s=='q'?56:s=='r'?46:50)/24;g.save();g.scale(m,m);g.translate(-12,-12);g.lineWidth=2.1;g.lineCap=g.lineJoin='round';for(let i=0;i<q.length;i+=2){const p=new Path2D(q[i+1]);if(q[i]=='f'||q[i]=='a'){g.fillStyle=q[i]=='f'?t:f;g.fill(p)}else{g.strokeStyle=q[i]=='l'?t:f;g.lineWidth=q[i]=='l'?2.2:1.6;g.stroke(p)}}g.restore();
  if(eigen){g.fillStyle='#08191e';g.beginPath();g.arc(24,-24,15,0,7);g.fill();g.fillStyle='#7ed957';g.beginPath();g.arc(24,-24,12,0,7);g.fill();g.strokeStyle='#08191e';g.lineWidth=4.5;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(18,-24);g.lineTo(22.5,-19);g.lineTo(30,-29);g.stroke()}return c}
export const symbolBild=(...a)=>{const c=symbol(...a);return c.url||(c.url=c.toDataURL())};
// Zielnadel mit der Spitze auf dem Punkt
export function nadel(g,x,y,h,f='#ff4fc3'){g.save();g.translate(x,y);g.scale(h/30,h/30);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-3,-8,-10,-12,-10,-19.5);g.arc(0,-19.5,10,Math.PI,0);g.bezierCurveTo(10,-12,3,-8,0,0);g.fillStyle=f;g.strokeStyle='#08191e';g.lineWidth=2.6;g.lineJoin='round';g.stroke();g.fill();g.fillStyle='#fff';g.beginPath();g.arc(0,-19.5,4,0,7);g.fill();g.restore()}
