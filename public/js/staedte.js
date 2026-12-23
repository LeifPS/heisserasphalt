// Was jeden Ort eigen macht: Spezialität, Andenken und Läden (Typ:Name). Die ersten Läden sind die begehbaren, kleine Orte haben nur einen.
const T=`Asterburg|Asterburger Doppelwurst|Schneekugel mit Skyline|baecker:Backhaus Krume;spielzeug:Bauklotz & Co.;buch:Lesewurm;friseur:Schnittstelle;eis:Eis-Zeit Asterburg;zoo:Pfote & Feder;musik:Saitensprung;elektro:Kabelsalat;spielhalle:Pixelkeller;mode:Knopf und Kragen;blumen:Blütenpalast;sport:Sprint 24;pizza:Pizza Turbo;kunst:Galerie Nord-Süd;bonbon:Zuckerschock;apotheke:Löwen-Apotheke;fahrrad:Speiche & Kette;foto:Blitzlicht;cafe:Café Luise;antik:Omas Dachboden;schuhe:Schuhkarton;juwelier:Funkelstein;souvenir:Asterburg-Laden;imbiss:Curry Krause;optiker:Durchblick;tee:Teekesselchen;post:Postamt Mitte;werkzeug:Hammer & Nagel;hut:Hut ab!;karten:Comic-Ecke
Marienthal|Marienthaler Butterkuchen|Modell-Regionalexpress|baecker:Bäckerei Goldkorn;spielzeug:Gleis und Lok;zoo:Tierwelt Marienthal;buch:Buchhandlung am Hbf;eis:Eiscafé Dolce;mode:Marien-Moden;friseur:Haar-Bahnhof;blumen:Blumen Lotte;elektro:Radio Riemann;cafe:Café Gleis 9;apotheke:Marien-Apotheke;schuhe:Schuh Peters;imbiss:Zum heißen Rost;post:Post am Ring;sport:Sport Marien
Lindenau|Lindenblütenhonig|Bemalte Futterkrippe|super:Tante Emmas Eck;baecker:Backstube Linde
Seebach|Erdbeertörtchen Goldküste|Porzellan-Schwan|juwelier:Juwelen am See;konditor:Pâtisserie Goldküste
Fischbach|Räucherforelle|Flaschenschiff|fisch:Fisch-Fiete;angel:Haken & Wurm;souvenir:Möwenschiss
Grubenfeld|Kieselbrot|Mini-Bagger|werkzeug:Schrauben-Schulze
Waldheim|Pilzpfanne Waldheim|Holz-Eule|super:Waldlädchen
Sonnenstrand|Melonen-Slush|Muschelkette|surf:Welle 7;eis:Strandeis Sonni
Altenburg|Ritterspieß|Zinnritter|antik:Burgkrempel;baecker:Bäckerei Zinne;buch:Zauberbuchladen;kerzen:Kerzenzieherei Docht;cafe:Café Zugbrücke
Möwitz|Möwitzer Krabbenbrot|Holzmöwe|fisch:Krabben-Kruse
Neustadt|Neustädter Regenbogen-Donut|Neonschild im Kleinformat|spielhalle:Level Up;elektro:Technik-Tempel;konditor:Donut-Labor;mode:Neon-Kids;musik:Bassbox;sport:Skate-Werk;eis:Stickstoff-Eis;karten:Comic-Planet;friseur:Bunte Mähne;foto:Selfie-Studio;pizza:Pizza Portal;schuhe:Sneaker-Stall
Kiefernau|Kiefernadel-Limo|Zapfenmännchen|super:Kiefer-Kiosk
Nordholm|Nordholmer Labskaus|Kapitänsmütze|hut:Käpt’n Kopfbedeckung;fisch:Kutter-Kontor;angel:Netz und Boje
Talheim|Bergkäse vom Talhof|Kuhglocke|metzger:Käse-Alm;antik:Kuckucksuhren Uhl;ski:Bergsport Gipfel
Möwenholm|Inselwaffel|Mini-Leuchtturm|souvenir:Inselkrämer
Kronhafen|Hafenburger XXL|Kompass aus Messing|fisch:Fischhalle Kron;elektro:Funk & Radar;spielzeug:Schiffchen ahoi;hut:Seemanns-Tuch;kunst:Speicher-Galerie;baecker:Kai-Bäcker;zoo:Aquarien-Welt;werkzeug:Anker-Eisen;buch:Logbuch;imbiss:Container-Küche;musik:Shanty-Shop;eis:Eisbrecher;mode:Tau & Tuch;sport:Ruderstube;gewuerz:Pfeffersack
Sandbucht|Sandbuchter Fischtaco|Sandburg-Förmchen|surf:Brett & Brandung;bonbon:Zuckerwelle
Dürrbach|Bohnen-Eintopf Cowboy|Sheriffstern|hut:Zehn Gallonen;werkzeug:Hufeisen-Hank
Silberstein|Geisterkekse|Silbernugget|antik:Geisterkrämer
Rebental|Traubensaft Rebental|Kleines Holzfass|obst:Traubenkörbchen;kerzen:Wachs & Rebe
Klippenau|Klippen-Scholle|Windrad fürs Fenster|foto:Weitblick-Fotos
Falkenstadt|Falkenstädter Maultasche|Falke aus Bronze|kunst:Kunsthalle Falke;spielzeug:Spielzeugschloss;buch:Universitätsbuchhandlung;zoo:Falknerei-Laden;juwelier:Kronjuwelen;elektro:Elektro-Etage;spielhalle:Automaten-Arkaden;konditor:Hofkonditorei;musik:Klavierhaus Moll;mode:Haus Hermelin;friseur:Salon Federleicht;sport:Falken-Fanshop;antik:Uhrwerk;cafe:Café Horst;optiker:Falkenauge;eis:Nordpol-Eis;schuhe:Stiefelknecht;tee:Samowar;blumen:Rosenkavalier;hut:Zylinder & Co.;apotheke:Falken-Apotheke;gewuerz:Safran & Salz;post:Hauptpost Nord;karten:Landkarten-Lager
Hochtal|Kaiserschmarrn|Mini-Ski|ski:Ski-Service Schuss;souvenir:Alpenglück
Birkensee|Birkenwasser|Ruderboot aus Rinde|angel:Hecht & Co.
Holzhausen|Baumkuchen|Holzfäller-Figur|werkzeug:Säge-Sepp;spielzeug:Holzspielzeug Astrid
Kohlenbach|Kumpel-Eintopf|Grubenlampe|imbiss:Zur letzten Schicht;werkzeug:Eisen-Erna;antik:Zechen-Trödel
Eiderfjord|Stockfisch-Chips|Wikingerhelm|fisch:Fjordfang;antik:Wikinger-Kram
Nordlicht|Polarbeeren-Pudding|Leuchtende Schneeflocke|mode:Dicke Socke;foto:Nordlicht-Studio;tee:Heiße Tasse;ski:Husky & Schlitten;kerzen:Lichterhaus;eis:Eis bei minus 20
Weidental|Schafskäse-Röllchen|Wollschaf|mode:Strickliesel
Tannrode|Tannenhonig|Räuchermännchen|kerzen:Räucherstube
Steinach|Steinpilz-Suppe|Glatter Glücksstein|antik:Steinreich;buch:Runen-Bücher;baecker:Steinofen-Bäcker;musik:Lautenbauer Lenz;tee:Kräuterhexe
Palmera|Palmera-Mangoeis|Flamingo mit Sonnenbrille|eis:Gelateria Flamingo;surf:Hang Zehn;zoo:Papagei & Palme;mode:Bunt & Barfuß;musik:Bongo Beat;juwelier:Perlentaucher;spielhalle:Neon-Palme;souvenir:Alles Flamingo;pizza:Pizza Sole;blumen:Hibiskus;optiker:Sonnenbrillen-Ines;friseur:Strandlocke;cafe:Café Tropical;foto:Sonnenuntergang & Co.;bonbon:Kokosnuss-Bonbons;hut:Sombrero-Sofia
Santa Rosa|Rosen-Churros|Rosenkranz aus Papier|blumen:Tausend Rosen;konditor:Churros Rosita;kunst:Atelier Rosa;musik:Gitarren Ramos
Lodge Savanna|Straußenei-Omelett|Geschnitzte Giraffe|foto:Safari-Shop
Weizenfeld|Riesenbrezel|Strohpuppe|baecker:Mühlenbäcker;obst:Hofkiste
Aschbach|Aschebrot|Lavastein|souvenir:Vulkan-Lädchen
Puerto Sol|Paella Puerto Sol|Fächer mit Sonne|kunst:Kachelwerkstatt;fisch:Pescadería Luna;hut:Strohhut-Pepe;eis:Helados Sol;gewuerz:Mercado Azafrán;surf:Segel-Spezi
Laguna|Algen-Limonade|Mini-Kanu|angel:Laguna-Köder;surf:Paddel-Paradies
Rosental|Rosenmarmelade|Duftkissen|blumen:Rosengarten Resi
Olivera|Oliventapenade|Olivenholz-Löffel|obst:Olivenpresse
Dorado|Goldener Milchshake|Goldbarren aus Schokolade|juwelier:El Dorado Gold;spielhalle:Jackpot-Automaten;bonbon:Goldtaler-Bonbons;mode:Glitzer & Glanz;zoo:Reptilien-Rosa;elektro:Leuchtreklame Lux;kunst:Galerie Oro;musik:Bühne Frei;spielzeug:Zauberkiste;konditor:Torten-Tower;friseur:Star-Salon;optiker:Diamant-Blick;pizza:Pizza Oro;schuhe:Glitzer-Sohle;souvenir:Dorado Gifts;cafe:Café Milchbar 66;hut:Zauberhut;foto:Star-Fotos;karten:Autogramm-Laden;eis:Goldkugel;sport:Champion-Shop
Rotklipp|Rote Chili-Suppe|Roter Fels im Glas|souvenir:Felsbogen-Shop
Salzgrund|Salzkaramell|Salzkristall-Lampe|bonbon:Salz & Karamell
Kupferberg|Kupferkessel-Gulasch|Kupferkanne|werkzeug:Kupferschmied Kurt;antik:Alte Mine
Kap Horizont|Horizont-Krabben|Fernrohr|angel:Letzter Köder;souvenir:Ende der Welt;fisch:Kap-Krabben;foto:Horizont-Bilder
Jadehain|Bambusreis|Jade-Drache|tee:Drachentee;kunst:Jade-Schnitzerei
San Telmo|Telmo-Fischsuppe|Bemaltes Fischerboot|fisch:Markthalle Telmo;musik:Tango-Laden;kunst:Fliesen-Felipe;eis:Eis San Telmo
Palmares|Kokos-Pancake|Kokosnuss-Affe|surf:Aloha-Bretter;obst:Kokosnuss-Karl
Dorado Norte|Wüsten-Wrap|Kaktus im Topf|sport:Wüstensport;blumen:Kaktus-Kiste;imbiss:Wrap-Rakete;elektro:Handy-Doktor;spielzeug:Drachen-Depot;friseur:Haarscharf;schuhe:Stiefel-Stadel;buch:Sandbücher
Dorado Sur|Tamarinden-Eis|Blechauto|fahrrad:Lowrider-Räder;eis:Tamarinde;musik:Mariachi-Markt;werkzeug:Chrom & Co.
Mesa Verde|Mais-Pfannkuchen|Traumfänger|kunst:Traumfänger-Werkstatt
Mirador|Mirador-Empanada|Sternkarte|optiker:Sternwarten-Shop;antik:Alte Karten;baecker:Empanadas Elena;kunst:Keramik-Carlos
Selva Alta|Bananenblatt-Reis|Holzmaske|blumen:Orchideen-Oase
Costa Brisa|Limetten-Törtchen|Windspiel aus Muscheln|surf:Kitesurf-Kiosk;konditor:Key-Lime-Küche;mode:Flip & Flop;zoo:Meeresfreunde
Bahía Azul|Blaue Muscheln|Blaue Glaskugel|fisch:Blaue Bucht;kunst:Glasbläser
Oase Serena|Dattelshake|Mini-Kamel|gewuerz:Karawanen-Gewürze
Dos Palmas|Feigenkaktus-Saft|Zwei Palmen im Glas|super:Letzter Laden vor der Wüste
Puerto Oro|Goldmakrele|Piratenmünze|antik:Piratenschatz;angel:Goldhaken;souvenir:Papageien-Pier
Palmera Sur|Ananas-Burger|Ananas-Lampe|imbiss:Burger Ananas;spielzeug:Drachen & Drohnen;spielhalle:Südpol-Spiele;bonbon:Lakritz-Lounge;fahrrad:Strandräder;karten:Sammelkarten-Sven
Villa Verde|Orangenkuchen|Orangenseife|obst:Orangenhain;kerzen:Seifensiederei;cafe:Café Verde;buch:Grüne Seiten
Monte Claro|Ziegenfrischkäse|Tontopf|kunst:Töpferei Claro;metzger:Käserei Clara;musik:Kastagnetten-Karla
San Isidro|Isidro-Tortilla|Tanzende Puppe|musik:Bandprobe;schuhe:Tanzschuh-Tina;pizza:Pizza Isidro;mode:Fiesta-Moden;spielzeug:Piñata-Palast;zoo:Pferd & Reiter;cafe:Café Plaza;friseur:Señor Schere
Punta Arena|Gegrillte Languste|Sanduhr|sport:Beach-Arena;eis:Punta-Eis;souvenir:Sand & Uhr
Las Flores|Blütenhonig-Eis|Blumenpresse|blumen:Blumenkorso-Shop
Falkenau|Falkenauer Pausenbrot|Schulglocke|buch:Schulbuch-Schmidt;spielzeug:Kreisel & Co.;fahrrad:Radschlag;bonbon:Bonbonglas;karten:Sticker-Stübchen;sport:Bolzplatz-Bedarf
Silbertal|Silberling (Heringsbrötchen)|Silberglöckchen|juwelier:Silberschmied Sieg;baecker:Bäckerei Silberling;kerzen:Glockengießer
Eisbucht|Eisbär-Tatzen (Gebäck)|Eisbär aus Speckstein|angel:Eisloch-Angeln
Moosbach|Moosbacher Kräuterbutter|Moosmännchen|tee:Kräuter-Käthe;super:Dorfladen Moos
Grenzwald|Grenzgänger-Stulle|Stempel vom Grenzhäuschen|post:Grenzpost
Tannberg|Tannberger Speckknödel|Wanderstock-Schild|ski:Wander-Willi;souvenir:Berghütten-Lädchen
Seeblick|Zander Seeblick|Mini-Steg|foto:Seeblick-Postkarten`;
export const STADT=new Map(T.split('\n').map(z=>{const[n,spez,andenken,l]=z.split('|');return[n,{n,spez,andenken,laeden:l.split(';').map(q=>{const i=q.indexOf(':');return{typ:q.slice(0,i),n:q.slice(i+1),ort:n}})}]}));
// ---------- Farben der Häuser ----------
const P={nord:['#8fa0a8','#a9b4b0','#7f8f8a','#c9c4b4','#9aa39a','#b8a890','#6f8088','#d0ccc0','#8a7a6a','#a0a8b4'],hafen:['#a8503c','#8f4434','#f0ebe0','#b8644a','#3f6a86','#d8d2c4','#7a3a30','#e8e2d4','#5a7f94','#c27a5a'],altstadt:['#e8cf9a','#d9a08a','#b8c4a0','#f0e4cc','#c9947a','#a8b8c0','#e0b888','#d8c8b0','#c0a0a0','#efe0b8'],wueste:['#d9a878','#c98f62','#e4c49a','#b87850','#e8d4b0','#c8805a','#d8b48c','#a86a48','#e0b890','#cf9a70'],dschungel:['#3f8a7a','#d8c890','#5a9a5a','#c86a4a','#7ab0a0','#e0d0a0','#2f7a6a','#e09a4a','#8ab06a','#c8b080'],polar:['#c23a32','#e0a82a','#2f5f94','#d85a3a','#3a7f8a','#f0ece4','#8a2f3a','#d8b84a','#4a6fa0','#b84a3a'],sued:['#f4ecdc','#f0d8a8','#e8b890','#fbf6ea','#e09a78','#f0e0c0','#d8c0a0','#f4d0a0','#e8a888','#fff8ec'],strand:['#a8dcd0','#f4b8b0','#f8e4a0','#b8d4f0','#fbf6ea','#f0a898','#c8e8b8','#f4d0e0','#90c8d8','#fce8c8'],industrie:['#7a4a3c','#8a5a48','#6a5a50','#a0685a','#5a5450','#94786a','#7f6f64','#b08070','#6f4438','#8a8078'],berg:['#efe6d2','#c9a878','#e8dcc8','#a88058','#f4eee0','#b89068','#d8c4a0','#9a6f48','#e0d4bc','#c0986a']};
const ART={dorf:'altstadt',wald:'berg',berg:'berg',ski:'berg',villen:'sued',strand:'strand',lagune:'strand',hafen:'hafen',industrie:'industrie',wueste:'wueste',geist:'wueste',dschungel:'dschungel',polar:'polar',savanne:'wueste',wein:'sued',altstadt:'altstadt'};
// Große Städte bekommen je eine eigene Mischung aus zwei Paletten und einem Farbton für die Türme
const GROSS={Asterburg:null,Marienthal:['altstadt','hafen','#b8a088'],Neustadt:['strand','polar','#7a9ac0'],Kronhafen:['hafen','industrie','#7f98a8'],Falkenstadt:['nord','altstadt','#8f9ca4'],Palmera:['strand','sued','#a8d0d0'],Dorado:['wueste','sued','#d8b878'],'Dorado Norte':['wueste','altstadt','#c8a080'],'Dorado Sur':['wueste','strand','#d09870'],'Palmera Sur':['sued','strand','#c8d8c0'],'San Isidro':['sued','dschungel','#e0b088'],Falkenau:['nord','berg','#9aa8a0']};
const misch=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
export function farben(v){if(!v)return null;const g=GROSS[v.n];let w;if(g)w=[...P[g[0]].slice(0,6),...P[g[1]].slice(0,4)];else{const art=v.sued&&(v.art=='altstadt'||v.art=='dorf')?'sued':v.z<-3300&&v.art=='altstadt'?'nord':v.x<-6700&&v.art=='altstadt'?'wueste':v.z<-3300&&v.art=='hafen'?'polar':ART[v.art]||'altstadt',p=P[art],s=v.id*3%10;w=p.map((_,i)=>p[(i+s)%10]);const t=['#ffffff','#ffd0a0','#a0c8ff','#ffb0b0','#b0e0b0'][v.id%5];w=w.map((c,i)=>i%3==v.id%3?misch(c,t,.22):c)}
  const T0=g?.[2]||'#a8a8a0';return{wand:w,turm:['#ffffff','#c8d0d8','#606870','#e8d8c0','#405060','#f0f0f0'].map((c,i)=>misch(T0,c,.12+i%3*.14))}}
// Baustil der kleinen Ladenhäuser
export const stil=v=>!v?'altstadt':v.x<-6700?v.art=='dschungel'?'dschungel':v.art=='strand'||v.art=='hafen'?'strand':'wueste':v.z<-6400||v.art=='polar'?'polar':v.sued?v.art=='savanne'?'dschungel':'sued':v.art=='hafen'?'hafen':v.art=='wueste'||v.art=='geist'?'wueste':v.art=='strand'?'strand':v.art=='wald'||v.art=='berg'||v.art=='ski'?'berg':'altstadt';
