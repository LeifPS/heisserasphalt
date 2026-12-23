// Nordland und Südland: Küsten, Orte, Seen, Straßen und Höhen. Nur Daten; land.js hängt sie an das alte Netz an
export const NZ=-2790,SZ=1290;                                    // ab hier beginnt das neue Land (Norden kleiner, Süden größer)
const NK=[[-3180,-2640],[-3420,-3010],[-3900,-3190],[-4500,-3300],[-5200,-3180],[-5900,-3360],[-6330,-3860],[-6460,-4600],[-6260,-5250],[-6420,-5950],[-6180,-6350],[-5900,-6240],[-5760,-6420],[-5960,-6720],[-6080,-7040],[-5650,-7420],[-4900,-7620],[-4350,-7480],[-3900,-7620],[-3100,-7820],[-2200,-7660],[-1500,-7380],[-1180,-7020],[-760,-6830],[-480,-6250],[-620,-5650],[-430,-5000],[-560,-4350],[-420,-3750],[-540,-3250],[-760,-2640]];
const SK=[[-3170,1080],[-3230,1500],[-3300,1900],[-3620,2240],[-4300,2420],[-4900,2300],[-5350,2420],[-5900,2640],[-6280,3050],[-6400,3600],[-6120,4200],[-6350,4900],[-6260,5600],[-5800,6100],[-5150,6480],[-4400,6620],[-3700,6480],[-3200,6640],[-2500,6700],[-1800,6500],[-1300,6260],[-820,5860],[-560,5200],[-640,4500],[-470,3950],[-560,3300],[-520,2800],[-900,2440],[-1500,2380],[-2000,2500],[-2420,2360],[-2640,1900],[-2640,1500],[-2720,1080]];
const WK=[[-7450,-2650],[-8100,-2560],[-8800,-2760],[-9600,-2620],[-10400,-2800],[-11200,-2560],[-11900,-2200],[-12350,-1500],[-12180,-800],[-12420,-100],[-12250,700],[-12450,1400],[-12050,2100],[-11300,2500],[-10500,2420],[-9800,2720],[-9000,2580],[-8300,2380],[-7650,2480],[-7250,2000],[-7420,1300],[-7180,600],[-7320,-100],[-7120,-800],[-7300,-1500],[-7100,-2150]];
const feld=(K,x0,z0,x1,z1,m=30)=>{const nx=Math.ceil((x1-x0)/m)+1,nz=Math.ceil((z1-z0)/m)+1,A=new Float32Array(nx*nz);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+i*m,z=z0+j*m;let d=1e12,c=false;for(let a=0,b=K.length-1;a<K.length;b=a++){const[ax,az]=K[a],[bx,bz]=K[b],ux=bx-ax,uz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ux+(z-az)*uz)/(ux*ux+uz*uz))),q=(ax+ux*t-x)**2+(az+uz*t-z)**2;if(q<d)d=q;if((az>z)!=(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)c=!c}A[j*nx+i]=(c?-1:1)*Math.sqrt(d)}
  return(x,z)=>{const X=Math.max(0,Math.min(nx-1.001,(x-x0)/m)),Y=Math.max(0,Math.min(nz-1.001,(z-z0)/m)),i=X|0,j=Y|0,a=X-i,b=Y-j,k=j*nx+i,h=(A[k]*(1-a)+A[k+1]*a)*(1-b)+(A[k+nx]*(1-a)+A[k+nx+1]*a)*b;return h+Math.max(0,Math.abs(x-Math.max(x0,Math.min(x1,x))),Math.abs(z-Math.max(z0,Math.min(z1,z))))}};
const FN=feld(NK,-6900,-8260,60,-2400),FS=feld(SK,-6900,900,60,7140),FW=feld(WK,-13000,-3400,-6600,3300),rau=(x,z)=>22*Math.sin(x*.0113+z*.0171)+13*Math.sin(x*.031-z*.027)+6*Math.sin(x*.07+z*.061);
export const kuesteNeu=(x,z)=>z<-2420?FN(x,z)+rau(x,z):z>1000?FS(x,z)+rau(x,z):900;
export const WX=-6700;                                            // westlich davon liegt Fernwest
export const kuesteWest=(x,z)=>x<-6540?FW(x,z)+rau(x,z):900;
export const inNeu=(x,z)=>x<WX||x<-298&&(z<-3300||z>2440||z>1300&&x<-2640&&x>-3400);
// ---------- Orte ----------
export const ORTE_NEU=[
  {n:'Falkenstadt',x:-2196,z:-4284,art:'stadt',plan:['..hRaPaRh..','.hSaDSDaSh.','RaDzDZDDSaR','hSDDWPHDDSh','PDZDyPzDZDP','aSCDDSDDESa','RaSKDADOSaR','.hTSFSNSJI.','..IGeTII...']},
  {n:'Hochtal',x:-4680,z:-5290,art:'ski',plan:['.tR','tMU','Rto']},
  {n:'Birkensee',x:-960,z:-5460,art:'dorf',plan:['ic.','RMi','.Tf']},
  {n:'Holzhausen',x:-3330,z:-3560,art:'wald',plan:['cbI','RMT']},
  {n:'Kohlenbach',x:-5560,z:-3940,art:'industrie',plan:['IIgI','haSI','.RUT']},
  {n:'Eiderfjord',x:-5510,z:-6620,art:'hafen',plan:['.fkf','RtMi','.RUT']},
  {n:'Nordlicht',x:-3240,z:-7230,art:'polar',plan:['fkai','RSMa','TIUR']},
  {n:'Weidental',x:-900,z:-3680,art:'dorf',plan:['bR','Ut','Tb']},
  {n:'Tannrode',x:-3180,z:-6090,art:'wald',plan:['Rtc','bUR']},
  {n:'Steinach',x:-1640,z:-6560,art:'altstadt',plan:['.tR','tMU','RtS','.Th']},
  {n:'Palmera',x:-880,z:3560,art:'stadt',sued:1,plan:['.RVhoo','RhSDoo','aSDZDo','TSWDzD','ePDDPD','hSCDDN','RaSKDO','RhHSEV','.IJGTV']},
  {n:'Santa Rosa',x:-3080,z:2860,art:'altstadt',sued:1,plan:['RltR','lMUl','tlSe','.RTh']},
  {n:'Lodge Savanna',x:-4560,z:3720,art:'savanne',sued:1,plan:['cml','Tlb']},
  {n:'Weizenfeld',x:-2560,z:4260,art:'dorf',sued:1,plan:['bRb','TMR','.Ub']},
  {n:'Aschbach',x:-4380,z:5560,art:'dorf',sued:1,plan:['lRT','UMl']},
  {n:'Puerto Sol',x:-2620,z:6170,art:'hafen',sued:1,plan:['RhSaR','TMDSU','.fkfo']},
  {n:'Laguna',x:-5640,z:3230,art:'lagune',sued:1,plan:['ifi.','RMSi','.TUR']},
  {n:'Rosental',x:-1260,z:5420,art:'wein',sued:1,plan:['uR.','qMV','.Tu']},
  {n:'Olivera',x:-3720,z:3440,art:'wein',sued:1,plan:['uqR','lUT']},
  {n:'Dorado',x:-9740,z:-100,art:'stadt',plan:['.hRoooRh..','hSDoDzSaR.','RDzDODzDSh','SoDVPoDzDa','aDzoODSDCS','RSDzDDaSKR','.TeSDoDTI.','..GTVuJT..']},
  {n:'Rotklipp',x:-7950,z:-1150,art:'wueste',plan:['lTl','mMc','.Ul']},
  {n:'Salzgrund',x:-8100,z:180,art:'wueste',plan:['cml','lUT']},
  {n:'Kupferberg',x:-10700,z:-1500,art:'industrie',plan:['Igl','TMI','lUR']},
  {n:'Kap Horizont',x:-11850,z:-250,art:'hafen',plan:['fRt','kMT','fUS','.oR']},
  {n:'Jadehain',x:-11000,z:1350,art:'dschungel',plan:['Vic','TUR','oR.']},
  {n:'San Telmo',x:-8250,z:1720,art:'altstadt',plan:['tRl','SMt','fkU']},
  {n:'Palmares',x:-9850,z:2150,art:'hafen',plan:['VoTo','oUMR','.ff.']}];
export const SEEN_NEU=[{x:-1420,z:-5750,r:190,n:'Birkensee'},{x:-1000,z:-6060,r:120,n:'Schilfsee'},{x:-1060,z:-4860,r:130,n:'Falkensee'},{x:-3760,z:-3880,r:95,n:'Köhlersee'},{x:-3900,z:-6700,r:165,n:'Eissee'},{x:-5880,z:-4640,r:85,n:'Blausee'},{x:-5160,z:3010,r:180,n:'Große Lagune'},{x:-5720,z:3850,r:120,n:'Flamingosee'},{x:-3300,z:4320,r:115,n:'Wasserloch'},{x:-1960,z:5620,r:125,n:'Rosensee'},{x:-4060,z:4060,r:60,n:'Elefantenteich'},{x:-10560,z:1900,r:130,n:'Jadesee'},{x:-9080,z:640,r:70,n:'Spiegelsee'},{x:-11500,z:-1480,r:110,n:'Kupfersee'}];
// Sehenswürdigkeiten: Name, Mitte, Halbmesser (bleibt frei von Wald und Feldern)
export const ORTE_SEHEN=[{k:'park',n:'Freizeitpark Fantasia',x:-1330,z:4640,r:150},{k:'safari',n:'Safaripark',x:-5080,z:4180,r:130},{k:'vulkan',n:'Monte Fumo',x:-5420,z:5190,r:90},{k:'ski',n:'Skigebiet Kaiserspitze',x:-4560,z:-5620,r:70},{k:'saegewerk',n:'Sägewerk Holzhausen',x:-3560,z:-3330,r:62},{k:'mine',n:'Tagebau Kohlenbach',x:-5930,z:-4180,r:105},{k:'eis',n:'Eishotel Nordlicht',x:-3620,z:-7190,r:55},{k:'schloss',n:'Schloss Falkenstein',x:-2750,z:-3560,r:85},{k:'tempel',n:'Sonnentempel',x:-3560,z:5760,r:80},{k:'oper',n:'Naturbühne Steinach',x:-1930,z:-6260,r:50},{k:'flug',n:'Flughafen Falkenstadt',x:-2640,z:-4960,r:240},{k:'raumhafen',n:'Raketenbasis Kap Süd',x:-900,z:5950,r:110},{k:'plantage',n:'Bananenplantage',x:-1720,z:2760,r:80},{k:'kloster',n:'Bergkloster',x:-5200,z:-5560,r:42},
  {k:'casino',n:'Grand Casino Dorado',x:-9180,z:-150,r:85},{k:'boegen',n:'Felsbögen Rotklipp',x:-7520,z:-1750,r:110},{k:'salz',n:'Salzebene',x:-7740,z:760,r:240},{k:'ufo',n:'Absturzstelle Zone 7',x:-11250,z:-900,r:90},{k:'ruinen',n:'Versunkene Stadt',x:-11750,z:1950,r:110},{k:'ballon',n:'Ballonhafen Dorado',x:-10350,z:560,r:85},{k:'film',n:'Filmstudios Dorado',x:-8800,z:2130,r:110},{k:'solar',n:'Sonnenkraftwerk',x:-8230,z:-2260,r:130}];
const S=n=>ORTE_SEHEN.find(o=>o.k==n);
// ---------- Straßen: T = Werkzeug aus land.js ----------
export function strassenNeu(T){const{kn,weg,bau,fertig,dreieck,anschluss,berg,at,O,NO,AL,RAMPEN,IN}=T,{brueckeH}=T,o=n=>O.find(v=>v.n==n),FA=o('Falkenstadt'),HT=o('Hochtal'),BI=o('Birkensee'),HO=o('Holzhausen'),KO=o('Kohlenbach'),EI=o('Eiderfjord'),NL=o('Nordlicht'),WE=o('Weidental'),TN=o('Tannrode'),ST=o('Steinach'),PA=o('Palmera'),SR=o('Santa Rosa'),SA=o('Lodge Savanna'),WZ=o('Weizenfeld'),AS=o('Aschbach'),PS=o('Puerto Sol'),LG=o('Laguna'),RO=o('Rosental'),OL=o('Olivera');
  RAMPEN.length=0;const E=T.OT;
  // ----- Norden -----
  const N0=E.NN0=kn(-1300,-3010),N9=E.NN9=kn(-10250,1640),NE9=E.NN6=kn(-2780,-6900);
  const A4=bau('A 4',[at(N0),[-1290,-3200],[-1330,-3500],[-1420,-3850],[-1460,-4250],[-1490,-4650],[-1620,-4990],[-1900,-5270],[-2300,-5400],[-2720,-5390],[-3100,-5210],[-3420,-4920],[-3760,-4600],[-4120,-4370],[-4520,-4260],[-4900,-4260],[-5300,-4350],[-5700,-4430],[-6050,-4390],[-6330,-4180],[-6600,-3820],[-6850,-3400],[-7100,-2980],[-7380,-2600],[-7720,-2240],[-8080,-1900],[-8420,-1480],[-8660,-980],[-8740,-440],[-8730,120],[-8800,640],[-9030,1060],[-9390,1360],[-9800,1540],at(N9)]);
  const s6=A4.nah(-2330,-5402),R6=T.rahmen(A4,s6,[0,-1]),J6=kn(...R6(0,190),{glatt:1});
  const A6=bau('A 6',[at(J6),R6(0,240),R6(0,300),[-2330,-5850],[-2380,-6150],[-2520,-6450],[-2680,-6700],at(NE9)]);dreieck(A4,s6,[0,-1],A6,()=>J6,['a6']);
  const a1=anschluss(A4,A4.nah(-1370,-3640),[1,0],'Weidental'),a2=anschluss(A4,A4.nah(-1460,-4280),[-1,0],'Falkenstadt'),a3=anschluss(A4,A4.nah(-1700,-5095),[1,.4],'Birkensee'),a4=anschluss(A4,A4.nah(-3300,-5030),[-.6,-1],'Tannrode'),a5=anschluss(A4,A4.nah(-4180,-4345),[.2,-1],'Hochtal'),a7=anschluss(A4,A4.nah(-5230,-4335),[.1,1],'Kohlenbach'),w1=anschluss(A4,A4.nah(-8250,-1700),[1,.8],'Rotklipp'),w2=anschluss(A4,A4.nah(-8740,-300),[-1,0],'Dorado'),w3=anschluss(A4,A4.nah(-9200,1210),[-.6,-1],'San Telmo'),a6=anschluss(A6,A6.nah(-2430,-6270),[1,-.3],'Steinach');
  fertig(A4,N0,N9);fertig(A6,J6,NE9);
  weg('land',[NO.K(1,0),[-1530,-2800],[-1420,-2900],N0]);
  weg('land',[a1.P1,a1.F(0,175),[-1100,-3690],WE.K(0,1)]);weg('land',[a1.P2,a1.F(0,-180),[-1650,-3760],[-1850,-3830],[-2040,-3880],FA.K(7,9)]);
  weg('land',[a2.P1,FA.K(11,5)]);
  weg('land',[a2.P2,a2.F(0,-170),[-1190,-4180],[-1060,-4060],[-930,-3930],WE.K(1,0)]);
  const JB=kn(-1180,-5230);weg('land',[a3.P1,a3.F(0,170),[-1330,-5180],JB]);weg('land',[JB,[-1080,-5280],BI.K(1,3)]);
  weg('land',[JB,[-1230,-5080],[-1240,-4760],[-1180,-4560],[-960,-4400],[-800,-4180],[-800,-3920],WE.K(2,0)]);
  weg('land',[a3.P2,a3.F(0,-170),[-1930,-4860],[-2140,-4760],FA.K(5,0)]);
  weg('land',[BI.K(2,0),[-900,-5700],[-840,-5830],[-820,-6060],[-900,-6240],[-1120,-6360],[-1380,-6440],ST.K(3,3)]);
  weg('land',[a6.P1,a6.F(0,170),[-2100,-6420],[-1960,-6480],ST.K(0,2)]);
  weg('land',[ST.K(1,0),[-1720,-6850],[-1900,-7060],[-2200,-7180],[-2560,-7120],NE9]);weg('land',[NE9,[-2900,-7060],[-3010,-7140],NL.K(4,1)]);
  weg('land',[a4.P1,a4.F(0,170),[-3420,-5400],[-3380,-5620],[-3240,-5870],TN.K(1,2)]);weg('land',[TN.K(3,1),[-2930,-6090],[-2780,-6180],a6.F(0,-175),a6.P2]);
  weg('land',[a4.P2,a4.F(0,-170),[-3080,-4760],[-2920,-4560],[-2760,-4470],FA.K(0,3)]);
  const EK=kn(-3700,-6420);weg('land',[TN.K(0,1),[-3420,-6170],[-3560,-6320],EK]);weg('land',[EK,[-3600,-6600],[-3580,-6850],[-3450,-7020],NL.K(0,3)]);
  weg('land',[EK,[-3860,-6440],[-4100,-6480],[-4350,-6640],[-4700,-6760],[-5050,-6700],[-5250,-6640],EI.K(4,1)]);
  weg('land',[FA.K(4,9),[-2320,-3800],[-2420,-3640],kn(-2560,-3490)]);const SL=T.KN.length-1;weg('land',[SL,[-2740,-3400],[-3000,-3420],[-3140,-3500],HO.K(3,1)]);
  weg('land',[SL,[-2480,-3340],[-2300,-3170],[-2080,-3010],[-1880,-2860],[-1740,-2780],NO.K(0,0)]);
  weg('land',[HO.K(0,1),[-3560,-3600],[-3800,-3710],[-4120,-3700],[-4500,-3750],[-4900,-3830],[-5250,-3900],KO.K(4,1)]);
  weg('land',[a7.P1,KO.K(4,0)]);weg('land',[a7.P2,a7.F(0,-165),[-5440,-4600],kn(-5700,-4640)],{privat:1});
  // ----- Fernwest -----
  {const DO=o('Dorado'),RK=o('Rotklipp'),SZ=o('Salzgrund'),KU=o('Kupferberg'),KH=o('Kap Horizont'),JA=o('Jadehain'),TM=o('San Telmo'),PM=o('Palmares'),LG=o('Laguna');
    brueckeH(T.KA.find(k=>k.typ=='bahn'&&k.p.some(p=>Math.hypot(p[0]+6850,p[1]+3400)<30)),[[-6300,0],[-6620,17],[-7130,17],[-7480,0]],{name:'Nordwestbrücke',pyl:[-7000,-6730]});
    weg('land',[w1.P1,w1.F(0,170),[-8030,-1390],RK.K(1,0)]);
    const SO=kn(-8520,-2010);weg('land',[w1.P2,w1.F(0,-165),SO]);weg('land',[SO,[-8400,-2110],kn(-8300,-2130)],{privat:1});
    weg('land',[SO,[-8800,-2100],[-9200,-2080],[-9650,-1950],[-10100,-1750],[-10400,-1600],KU.K(3,1)]);
    weg('land',[w2.P1,w2.F(0,165),DO.K(10,4)]);const CA=kn(-9190,-345);weg('land',[DO.K(9,1),[-9300,-300],CA]);weg('land',[CA,kn(-9185,-250)],{privat:1});
    weg('land',[w2.P2,w2.F(0,-165),[-8400,-60],SZ.K(0,0)]);
    weg('land',[RK.K(2,3),[-7850,-900],[-7820,-600],[-7900,-250],SZ.K(2,0)]);
    const RB2=kn(-7640,-1420);weg('land',[RK.K(3,0),[-7760,-1310],RB2]);weg('land',[RB2,[-7600,-1500],kn(-7560,-1620)],{privat:1});
    weg('land',[SZ.K(3,2),[-7940,330],kn(-7850,480)],{privat:1});
    weg('land',[SZ.K(1,2),[-8190,480],[-8250,800],[-8280,1150],[-8290,1450],TM.K(1,0)]);
    weg('land',[w3.P1,w3.F(0,165),[-9400,900],[-9560,560],[-9600,330],DO.K(6,8)]);
    const WJ=kn(-8950,1640);weg('land',[w3.P2,w3.F(0,-165),WJ]);weg('land',[WJ,[-8700,1700],TM.K(0,1)]);
    const FJ=kn(-9150,1960);weg('land',[WJ,[-9060,1780],FJ]);weg('land',[FJ,[-9060,2030],kn(-8935,2100)],{privat:1});weg('land',[FJ,[-9400,2080],[-9580,2130],PM.K(4,1)]);
    weg('land',[TM.K(3,2),[-8000,1810],[-7750,1980],[-7480,2170],[-7150,2430],[-6800,2720],[-6450,2990],[-6200,3130],[-5950,3180],LG.K(0,1)]);brueckeH(T.KA[T.KA.length-1],[[-6270,0],[-6600,15],[-7050,15],[-7360,0]],{name:'Südwestbrücke',pyl:[-6960,-6690]});
    weg('land',[N9,[-10180,1800],[-10050,1960],PM.K(1,0)]);weg('land',[N9,[-10420,1560],[-10620,1430],JA.K(3,1)]);
    const BJ=kn(-10440,330);weg('land',[DO.K(1,6),[-10200,190],BJ]);weg('land',[BJ,[-10420,400],kn(-10390,470)],{privat:1});
    weg('land',[BJ,[-10650,500],[-10780,760],[-10850,1000],JA.K(2,0)]);
    weg('land',[DO.K(0,3),[-10300,-200],[-10700,-300],[-11100,-420],[-11400,-420],KH.K(3,1)]);
    weg('land',[DO.K(2,0),[-9980,-560],[-10150,-900],[-10380,-1200],[-10520,-1310],KU.K(3,3)]);
    const UF=kn(-11180,-1180);weg('land',[KU.K(0,2),[-10920,-1420],[-11060,-1300],UF]);weg('land',[UF,[-11220,-1090],kn(-11240,-1000)],{privat:1});weg('land',[UF,[-11480,-1100],[-11700,-880],[-11830,-640],KH.K(1,0)]);
    weg('land',[KH.K(2,4),[-11850,60],[-11950,360],[-12030,700],[-12000,1100],[-11800,1400],[-11450,1480],JA.K(0,2)]);
    weg('land',[JA.K(1,3),[-11080,1620],[-11250,1800],kn(-11610,1880)],{privat:1});weg('land',[JA.K(2,3),[-10900,1700],[-10860,1950],[-10700,2130],[-10350,2150],[-10150,2180],PM.K(0,1)])}
  weg('land',[a5.P2,a5.F(0,-170),[-4080,-4030],[-3900,-3990],[-3650,-3990],[-3480,-3860],[-3390,-3740],HO.K(1,0)]);
  // Gebirgsstraßen
  berg([[a5.P1,0],[-4215,-4560,2],[-4290,-4690,12],[-4420,-4750,25],[-4560,-4730,38],[-4660,-4780,47],[-4640,-4880,40],[-4540,-4950,26],[-4520,-5050,12],[-4590,-5130,1],[HT.K(2,3),0]]);
  const PS1=kn(-5200,-5420);berg([[HT.K(0,2),0],[-4890,-5250,5],[-4990,-5180,20],[-5100,-5180,35],[-5170,-5250,49],[-5130,-5330,60],[PS1,72]]);
  berg([[PS1,72],[-5320,-5380,86],[-5440,-5440,92],[-5500,-5560,84],[-5440,-5680,70],[-5330,-5760,58],[-5340,-5880,44],[-5450,-5960,30],[-5530,-6080,16],[-5560,-6220,4],[-5530,-6360,0],[EI.K(2,3),0]]);
  berg([[PS1,72],[-5180,-5500,80],[kn(-5190,-5545),84]],{privat:1});
  berg([[HT.K(2,0),0],[-4600,-5480,8],[-4510,-5540,18],[kn(-4540,-5610),26]],{privat:1});
  weg('land',[KO.K(0,1),[-5780,-4000],[-5850,-4050],kn(-5880,-4110)],{privat:1});weg('land',[HO.K(0,2),[-3500,-3450],kn(-3548,-3400)],{privat:1});
  const FH=kn(-2470,-4800);weg('land',[FA.K(4,0),[-2310,-4690],[-2380,-4760],FH]);weg('land',[FH,[-2560,-4800],[-2800,-4760],[-3000,-4660],kn(-3010,-4640)].slice(0,1).concat([[-2520,-4830],kn(-2560,-4850)]),{privat:1});
  weg('land',[NL.K(0,2),[-3480,-7200],kn(-3560,-7190)],{privat:1});weg('land',[ST.K(0,3),[-1800,-6480],kn(-1880,-6300)],{privat:1});
  for(const f of RAMPEN)f();RAMPEN.length=0;
  // ----- Süden -----
  const S0=E.SS0=kn(-2930,1680),S9=E.SS9=kn(-4760,4960);
  const A5=bau('A 5',[at(S0),[-2925,1850],[-2890,2100],[-2740,2360],[-2500,2580],[-2230,2850],[-1980,3180],[-1830,3560],[-1800,3950],[-1880,4340],[-2060,4680],[-2330,4990],[-2700,5200],[-3130,5260],[-3560,5190],[-3960,5060],[-4380,4960],at(S9)]);
  const b1=anschluss(A5,A5.nah(-2600,2495),[-1,.6],'Santa Rosa'),b2=anschluss(A5,A5.nah(-1850,3490),[1,0],'Palmera'),b3=anschluss(A5,A5.nah(-1850,4230),[-1,0],'Weizenfeld'),b4=anschluss(A5,A5.nah(-2130,4775),[1,.6],'Rosental'),b5=anschluss(A5,A5.nah(-2820,5230),[0,1],'Puerto Sol'),b6=anschluss(A5,A5.nah(-4060,5030),[0,1],'Aschbach');fertig(A5,S0,S9);
  // Die Bahn nach Palmera fährt unter der A 5 durch
  {const k=T.KA.find(k=>k.typ=='bahn'&&k.p.some(p=>Math.hypot(p[0]+1802,p[1]-3862)<12));Object.assign(k,{hoch:1,pyl:[0,0]});let l=0,d=1e9,m=0;k.p.forEach((p,i)=>{if(i)l+=Math.hypot(p[0]-k.p[i-1][0],p[1]-k.p[i-1][1]);const e=Math.hypot(p[0]+1802,p[1]-3862);if(e<d){d=e;m=l}});const q=v=>Math.max(0,Math.min(1,(m+v)/l));T.hoehen(k,[[0,0],[q(-215),0],[q(-25),8],[q(25),8],[q(215),0],[1,0]])}
  weg('land',[AL.K(1,4),[-2880,860],[-2960,1020],[-2970,1250],[-2940,1480],S0]);
  // Über die Insel Möwenholm nach Süden
  weg('land',[IN.K(1,2),[-2230,2010],[-2225,2120],[-2200,2300],[-2160,2480],[-2110,2640],kn(-2060,2760)],{bruecke:1,see:1});{const k=T.KA[T.KA.length-1];T.hoehen(k,[[0,0],[60/k.l,0],[230/k.l,8],[430/k.l,8],[620/k.l,0],[1,0]])}const MU=T.KN.length-1;
  const PL=kn(-1690,2880);weg('land',[MU,[-1940,2790],[-1800,2855],PL]);weg('land',[PL,kn(-1684,2836)],{privat:1});weg('land',[PL,[-1560,2902],[-1330,3010],[-1180,3180],PA.K(0,2)]);
  weg('land',[b1.P1,b1.F(0,165),[-2830,2650],SR.K(4,1)]);weg('land',[b1.P2,b1.F(0,-165),[-2390,2540],[-2250,2680],[-2150,2760],MU]);
  weg('land',[b2.P1,b2.F(0,165),[-1420,3480],[-1250,3560],PA.K(0,5)]);weg('land',[b2.P2,b2.F(0,-165),[-2130,3480],[-2360,3420],[-2650,3260],[-2830,3110],SR.K(3,4)]);
  weg('land',[b3.P1,b3.F(0,165),[-2280,4250],WZ.K(3,1)]);weg('land',[b3.P2,b3.F(0,-165),[-1560,4180],[-1330,4050],[-1200,3930],PA.K(1,9)]);
  const FP=kn(-1530,4660);weg('land',[b4.P1,b4.F(0,165),[-1830,4980],[-1700,4860],FP]);weg('land',[FP,[-1505,4735],[-1430,4803],kn(-1335,4810)],{privat:1});weg('land',[FP,[-1600,4820],[-1560,5060],[-1470,5260],RO.K(0,1)]);weg('land',[b4.P2,b4.F(0,-165),[-2340,4560],[-2440,4460],WZ.K(2,3)]);
  weg('land',[RO.K(3,2),[-1060,5380],[-930,5200],[-860,4960],[-900,4600],[-930,4300],[-900,4060],PA.K(3,9)]);
  const RB=kn(-1060,5760);weg('land',[RO.K(2,3),[-1160,5620],RB]);weg('land',[RB,[-990,5850],kn(-960,5900)],{privat:1});
  weg('land',[RO.K(1,3),[-1370,5640],[-1550,5800],[-1850,5900],[-2150,5960],[-2330,6040],PS.K(5,1)]);
  weg('land',[b5.P1,b5.F(0,165),[-2800,5500],[-2720,5750],[-2660,5930],PS.K(2,0)]);weg('land',[b5.P2,b5.F(0,-165),[-2860,4900],[-2800,4640],[-2720,4480],WZ.K(1,3)]);
  weg('land',[PS.K(0,1),[-2950,6130],[-3200,6060],[-3420,5950],kn(-3480,5880)]);const TE=T.KN.length-1;weg('land',[TE,[-3535,5862],kn(-3558,5832)],{privat:1});weg('land',[TE,[-3700,6000],[-3960,5900],[-4160,5700],AS.K(3,1)]);
  weg('land',[b6.P1,b6.F(0,165),[-4120,5330],[-4240,5430],AS.K(2,0)]);weg('land',[b6.P2,b6.F(0,-165),[-4100,4720],[-4240,4500],[-4400,4150],[-4500,3920],SA.K(2,2)]);
  weg('land',[SA.K(3,1),[-4300,3700],[-4080,3620],[-3900,3520],OL.K(0,1)]);weg('land',[OL.K(3,0),[-3520,3300],[-3400,3060],[-3300,2950],SR.K(0,2)]);
  weg('land',[SA.K(0,0),[-4750,3560],[-4900,3440],[-5130,3370],[-5330,3330],LG.K(4,2)]);
  weg('land',[WZ.K(0,1),[-2850,4130],[-3100,4060],[-3360,3900],[-3560,3680],OL.K(2,2)]);
  const SF=kn(-4880,4080);weg('land',[SA.K(0,2),[-4720,3860],[-4800,3980],SF]);
  weg('land',[LG.K(1,3),[-5640,3420],[-5560,3620],[-5500,3860],[-5420,4100],[-5330,4340],kn(-5255,4455)]);const SG=T.KN.length-1;weg('land',[SG,[-5120,4600],[-4960,4800],S9]);weg('land',[SG,[-5190,4425],[-5110,4390],kn(-5082,4336)],{privat:1});
  weg('land',[LG.K(3,0),[-5520,3020],[-5380,2800],[-5100,2720],[-4700,2720],[-4300,2760],[-3900,2780],[-3500,2760],SR.K(0,1)]);
  berg([[S9,0],[-4850,5030,0],[-4930,5120,8],[-4960,5260,22],[-5050,5380,36],[-5190,5440,50],[-5340,5450,64],[-5480,5420,78],[-5570,5320,90],[-5590,5190,102],[-5540,5080,112],[kn(-5470,5060),118]],{privat:1});
  for(const f of RAMPEN)f();RAMPEN.length=0}
// ---------- Höhen ----------
export const GIPFEL_N=[[-4900,-5760,250,430],[-5130,-4980,170,300],[-4300,-5620,190,330],[-4150,-5150,130,260],[-5500,-5150,160,260],[-5650,-5640,150,240],[-4720,-6120,160,260],[-3850,-5450,110,230],[-4950,-4660,95,190],[-5250,-6120,90,200]];
export const TAFELBERGE=[[-9000,-2380,95,150],[-9350,-2330,70,110],[-9480,-1720,120,190],[-8960,-1760,84,130],[-9130,-1480,48,80],[-9800,-2230,88,140],[-9750,-1500,60,90]];
export const VULKAN={x:-5420,z:5190,h:165,r:430,kr:74};
export const RASTER_NEU=[
  {x0:-6000,z0:-6460,x1:-3560,z1:-4400,m:10,o:{rand:150},f:(x,z)=>{let h=0;for(const[a,b,H,r]of GIPFEL_N){const d=((x-a)**2+(z-b)**2)/(r*r),q=H*Math.exp(-d*1.15);h=Math.max(h,q)+Math.min(h,q)*.3}h+=(Math.abs(Math.sin(x*.019+z*.008))*12+Math.abs(Math.sin(z*.025-x*.011+1))*10+Math.sin(x*.057)*Math.sin(z*.052)*4)*Math.min(1,h/45);const t=Math.hypot(x+4680,(z+5290)*1.05);const g=v=>v<=0?0:v>=1?1:v*v*(3-2*v);return h*g((t-170)/170)}},
  {x0:-5980,z0:4720,x1:-4860,z1:5840,m:10,o:{rand:120},f:(x,z)=>{const V=VULKAN,w=Math.atan2(x-V.x,z-V.z),d=Math.hypot(x-V.x,z-V.z)*(1+.05*Math.sin(w*5)+.03*Math.sin(w*9+1)),k=V.kr;return d<k?V.h-46*Math.min(1,(k-d)/34):V.h*Math.exp(-(((d-k)/V.r)**1.25)*2.1)+Math.sin(w*14)*3*Math.min(1,(d-k)/90)}},
  {x0:-10080,z0:-2700,x1:-8600,z1:-1340,m:10,o:{rand:90},f:(x,z)=>{const g=v=>v<=0?0:v>=1?1:v*v*(3-2*v);let h=0;for(const[a,b,H,r]of TAFELBERGE){const d=Math.hypot(x-a,(z-b)*1.1)*(1+.13*Math.sin(Math.atan2(x-a,z-b)*4+a)+.05*Math.sin(Math.atan2(x-a,z-b)*11+b));h=Math.max(h,H*(g((r-d)/(r*.16))*.62+g((r*1.35-d)/(r*.5))*.38))}return h}},
  {x0:-12260,z0:420,x1:-11180,z1:1420,m:10,o:{rand:130},f:(x,z)=>{let h=0;for(const[a,b,H,r]of[[-11600,880,190,300],[-11400,1080,120,200],[-11750,700,110,210]]){const d=((x-a)**2+(z-b)**2)/(r*r),q=H*Math.exp(-d*1.2);h=Math.max(h,q)+Math.min(h,q)*.3}return h+(Math.abs(Math.sin(x*.023+z*.011))*10+Math.abs(Math.sin(z*.027-x*.013))*9)*Math.min(1,h/40)}},
  {x0:-3140,z0:-3860,x1:-2520,z1:-3280,m:10,o:{rand:90},f:(x,z)=>34*Math.exp(-(((x+2760)/170)**2+((z+3565)/150)**2)*1.1)},
  {x0:-2100,z0:-6400,x1:-1780,z1:-6120,m:10,o:{rand:60},f:(x,z)=>22*Math.exp(-(((x+1960)/90)**2+((z+6250)/70)**2))},
  {x0:-4900,z0:4240,x1:-4320,z1:4700,m:10,o:{rand:90},f:(x,z)=>24*Math.exp(-(((x+4640)/120)**2+((z-4470)/90)**2))+15*Math.exp(-(((x+4470)/70)**2+((z-4560)/60)**2))}];
