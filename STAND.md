# Aktueller Arbeitsstand (für jede KI, die weitermacht)
Zuerst `UEBERGABE.md` lesen (Aufbau, Regeln, Fallen), dann hier weitermachen. Diese Datei wird bei jeder Etappe aktualisiert.

**Auftrag von Leif (23.12.):** Karte mindestens 4-mal so groß, nicht uninteressanter; dazu Autobahnen, Bahn, Städte, Aufgaben, Aufträge, Überfälle, Geschäfte, Ausflüge.

## JETZT DRAN: Rückmeldung von Leif (23.12., 15:56)
Wörtlich sinngemäß: Die neuen Flächen sind riesig und leer, Städte zu weit auseinander, Straßen immer nur gerade, „viel gerade, ohne alles“. Eine einzige lange Zugstrecke ergibt keinen Sinn: lieber mehrere (eine von oben nach unten, eine von links nach rechts, eine quer) und ein kleiner Hauptbahnhof. Außerdem soll die Karte realistischer aussehen, die Form der Landmassen ergibt so keinen Sinn.

### Etappe A: Straßen und Landschaft (Umfang: nur Kanten mit `k.neu`)
- [x] **Kurven:** in `land.js` direkt nach `strassenNeu(...)` jede neue Landstraße (`typ=='land'`, nicht `see/berg/bruecke/privat`, länger als 260 m) seitlich schwingen lassen: zwei Sinuswellen (Länge etwa 600 m/46 m Ausschlag und 260 m/16 m), an beiden Enden über 120 m ausgeblendet. Jede Kante gegen Küste, Seen, Orte, `ORTE_SEHEN`, Gleis und andere Straßen prüfen, sonst Ausschlag verkleinern oder spiegeln. Danach `k.l` neu rechnen. `test/land.mjs` muss sauber bleiben.
- [x] **Hügelland:** `bergH` ist außerhalb der Höhenraster 0, deshalb ist alles flach. Je Land ein 15-m-Raster (am Kachelgitter ausgerichtet, X0=-12720, Z0=-8160) mit weichem Rauschen: Nord bis 26 m, Süd 14, Wüste 12, Dschungel 22, Savanne 5, Salzebene 0. Rund um Orte, Küste, Seen, Sehenswürdigkeiten, Gleise und die alten Raster auf 0 auslaufen lassen; Straßenpunkte in das Raster „stempeln“ (flach bis 20 m, voll ab 75 m), nicht je Rasterpunkt suchen (zu langsam). `inBerg` darf diese sanften Raster nicht melden. In `schrittBoden` 15-m-Netz und zusätzliche Schnitte an den Landgrenzen (z=-3300, 2440, 1300, x=-2640, -3400).
- [x] Landstraßen zwischen flachen Abschnitten über Kuppen führen (`k.h` und `k.berg=1`, höchstens 5 % Steigung).
- [x] **Orte am Straßenrand:** Schnittstelle steht in `wegrand.js` (`typ(...)`, `Schraeg`, `baueRand(E,{x,z,w,typ,seed,reg})`), Baupläne in `wegrand1.js` (Dörfer, Versorgung) und `wegrand2.js` (Land, Gewerbe, Freizeit). Noch zu tun: Plätze alle 250 bis 400 m an den neuen Landstraßen suchen, flach halten, in `neuland.js` als Bauschritt je Kachel aufrufen, Bäume/Felder/Höfe davon fernhalten. Dazu Straßendörfer: 8 bis 14 Häuser (`haus`, `hausg`, `gasthof`, `dorfladen`, `kapelle`, `dorfplatz`) beidseitig entlang von 150 bis 250 m. Ansehen mit `test/skripte/randtypen.mjs PORT PRAEFIX typ…`.
- [x] Wald in Straßennähe deutlich dichter, Alleen, Büsche. (172 Plätze; Schilder-Atlas jetzt zu 97 % voll, für neue Schilder `HO` in models.js erhöhen.)
- [x] **Landform realistischer:** (Abstandsfelder in `neugeo.js`, Erzeuger in `werkstatt/kueste`) Umrisse in `neugeo.js` (`NK`, `SK`, `WK`) sind fast rechteckig. Buchten, Halbinseln, Flussmündungen und vorgelagerte Inseln einarbeiten, Übergänge zum alten Land breiter und ohne Farbkante, Klima fließend (Schnee im Norden, Wüste im Westen, Tropen im Süden). Vorher prüfen: Orte und Straßen mindestens 45 m von der Küste.

### Züge von innen, neue Zugmodelle, Navi für Bus und Bahn (gebaut, 23.12. nachts)
- [x] `zuginnen.js`: alle Zugmodelle (nah mit Innenraum, fern dunkel), Mitfahrt in Zugkoordinaten l/q, Sitze, Fahrgäste, Kamera C (innen, Schulter, außen). Mitspieler im selben Zug über `m.zugCode`. Tests `zuginnen.mjs [bild|lauf]`, `zugbild.mjs`
- [x] `oepnv.js`: Verbindungssuche nach Fahrplan (`suche`), Begleitung (`begleite`), Wege an Bahnhöfen (`zugang`). Umschalter in der Karte, `ha-navi-art`. Test `oepnv.mjs [plan|reise|bild]`

### Häuser, Bahnverbund, Regen, Weiterspielen (gebaut, 23.12. abends)
- [x] `haus.js`: sechs Häuser (Wohnwagen Lindenau bis Villa Goldküste), immer nur eines, Umzug rechnet 70 % an, `stat.haus`. Test `haus.mjs [kinder|bilder]`, `haus-logik.mjs`. Ideen: Einrichtung nachkaufen, Spielkonsole
- [x] Bahnverbund: gemeinsame Stücke in `gleisdaten.js` (`VERBUND`), Fahrplan in `fahrplan.js` (Takt 180 s, Versatz in `PLAN`). Nach jeder Änderung an Trassen `strecke.mjs` (ohne Browser), Mitfahrt `fahrt.mjs [0-3]`. Straßen werden weiter aus den alten Trassen gerechnet
- [x] Fußgängerbrücke am Marienthal Hbf, Bohlenübergänge an den anderen Bahnhöfen: `steg.mjs` mit `NUR=lauf|bohle|bild`
- [x] `regen.js` (ein Drawcall), Regenton in `klang.js`; `weiter.js` stellt nach dem Neuladen Ort, Auto, Sterne und Uhr wieder her (`ha-weiter`, `ha-k-weiter`), Test `weiter.mjs 1|2`
- [ ] Nachts stehen bei Regen noch Sterne am Himmel; Neuladen im Hub-Rahmen ungetestet

### Villenviertel und Ladebildschirm (gebaut, 23.12.)
- [x] `villen.js`: Block `r` in Seebach, vier Anwesen. `topHeute()` wählt je Spieltag ein oder zwei Häuser mit einem Wagen der Spitzenklasse (nie Nova Eins). Klauen nur nach Knacken der Alarmanlage, drei Sterne, Wagen bleibt gestohlen. Test: `villen.mjs`
- [x] Ladebildschirm `#vor` in `index.html` (reines CSS, nur `transform`), Texte über `lade(p,text)`. Test: `laden.mjs`

### RE 4 und Buslinien 17–32 (gebaut, 23.12.)
- [x] **RE 4** Marienthal Hbf – Rebental – Klippenau – Rotklipp – Dorado Hbf – Mirador – Kap Horizont (11,9 km, 1,7 km über das Meer), Trasse mit `test/skripte/trasse4.mjs`; Halle am Hbf auf vier Gleispaare verbreitert, Brücke über die A 4 in Fernwest
- [x] 16 neue Buslinien, jeder Ort hat eine Haltestelle (`mitte('Ort')` in `bus.js` sucht sie selbst). Prüfen: `bahn4.mjs` (Bilder, Zugabstände, ganze Mitfahrt), `schiene4.mjs [16-32]` (Mitfahrt je Linie), `busstau.mjs <Index>` (wer hängt wovor)
- [x] Schild-Atlas lief über: Anzeigen der Linien kleiner, Füllstand jetzt 99 % (`UV._voll`). Neue Schilder nur noch, wenn andere schrumpfen
- [ ] Zwei Uferfelsen westlich von Klippenau (-5805,-1915 und -6024,-1713) streifen den Rand der RE-4-Gleise

### Etappe B: drei Bahnlinien mit Hauptbahnhof (gebaut)
- [x] `LINIEN_B` in `land.js` (Trassen in `gleisdaten.js`, gesucht mit `test/skripte/kolbild.mjs` + `trasse.mjs`): **RE 1 Nord–Süd** Palmera – … – Marienthal Hbf – Talheim – Nordholm Süd – Steinach – Nordlicht; **RE 2 West–Ost** Silberstein – Dürrbach – Kronhafen – Marienthal Hbf – Lindenau – Möwitz; **RE 3 quer** Marienthal Hbf – Asterburg – … – Kohlenbach.
- `gleisP(linie,s,o)` liefert auch die Höhe `y`; RE 2 fährt über das Wasser auf einer 6 m hohen Brücke. `KREUZ` = ebenerdige Kreuzungen zweier Linien, der Fahrplan (Takt 112 s) verschiebt die Linien so, dass dort nie zwei Züge zugleich sind.
- [ ] Noch ohne Bahn: Fernwest, Puerto Sol, Altenburg, Sonnenstrand, Möwenholm.

### Etappe C: kleine Fehler auf der Karte
- [x] Monte Fumo und der Berg bei Jadehain haben auf der Karte weiße Gipfel (Einfärbung nach Höhe in `gelaende.js` und `karteGross`), dort liegt kein Schnee.
- [x] Neue Aufträge teilen sich Symbol und Legendenname mit alten („Kopfgeld Westland 15x“): in `karte.js` `ARTEN` neutral benennen oder eigene Arten anlegen.
- [x] Harte Farbkante im Boden an der Landenge zum Südland (z um 1300 bis 2440).
- Übersichtskarte als Bild: `node test/skripte/kartenbild.mjs ziel.jpg`.

## Fertig
- **Spielstand zurücksetzen** (Pausenmenü, 30.12.): Abfrage mit drei Sekunden Sperre, setzt nur den laufenden Modus auf Anfangswerte (`#neuja` in `main.js`), Fotos und Einstellungen bleiben. Neue Speicher-Schlüssel dort mit eintragen. Test: `zuruecksetzen.mjs`.
- **Peilsender** (`peilsender.js`, 29.12.): Schmuggler Nino (Kindermodus: Tüftler Nino) auf dem Gehweg im Hafenviertel, einmalig 10.000 $, `stat.peil`. Danach zeigt `lebend()` in `karte.js` die Mitspieler aus `G.peil()`; Handy-App „Peilsender“ zum Folgen und Ausblenden. Ohne Gerät bleiben Mitspieler unsichtbar. Test: `peilsender.mjs [kinder]`.
- **Kindermodus** (`kinder.js`): ein Schalter `G.kind` über demselben Spiel (Startseite oder Adresse mit `?kinder`, dann nicht abschaltbar). Neue Aufträge, Angebote, Menüs und Kartenpunkte laufen automatisch durch `passt()` (Wortfilter und Prüfung der Schritte). Von Hand: `kinder:true` oder `kinder:false` am Auftrag. Eigener Spielstand (`ha-k-…`), eigene Online-Räume `kinder-…`. Regeln seit 23.12. abends: Klauen und Polizei ja, Gewalt und Waffen nein; höchstens 3 Sterne, Polizei schießt nie, Festnahme bei jeder Stufe, Gefängnis bleibt. Test: `kinder.mjs` zeigt, was bleibt und was wegfällt; nach neuen Inhalten einmal ansehen. Geplant: mehr Autos und Tuning, später eigenes Haus bauen.
- **iPad** (`touch.js`): Stab links, umsehen rechts, Knöpfe je nach Lage; sie lösen normale Tasten aus, neue Tastenfunktionen brauchen nur einen Eintrag in `KNOPF`/`LEISTE`. Schaltet sich bei Fingerberührung ein, bei echter Taste aus. Test: `touch.mjs [kind]`. Auf einem echten iPad noch nicht geprüft (Speicher, Bildrate).
- **Schäden** (`schaeden.js`): Karosserie verformt sich an der Aufprallstelle, Scheiben reißen und brechen, Lampen gehen aus, Leistung und Lenkung lassen nach. Zusammenstöße lassen kein Auto explodieren (`schaden(…,1)`), nur Beschuss und Explosionen. Test: `schaeden.mjs`.
- **Kollision:** `kolS` in world.js sind gedrehte Kästen (Leitplanken, Pfeiler). `spuren.mjs alles` fährt alle Fahrlinien ab und meldet unsichtbare Hindernisse.
- Nordland und Südland : 19 Orte, A 4/5/6, Bahn bis Kohlenbach, 21 Aufträge, 4 Überfälle, 12 Geschäfte, 14 Sehenswürdigkeiten.
- Fernwest (x < -6700): 8 Orte (Dorado, Rotklipp, Salzgrund, Kupferberg, Kap Horizont, Jadehain, San Telmo, Palmares), alles online; A 4 über die Nordwestbrücke verlängert, Südwestbrücke nach Laguna, 8 Sehenswürdigkeiten (`sehen_west1.js`, `sehen_west2.js`), `westauftrag.js` (12 Aufträge, 2 Überfälle, 8 Geschäfte), Buslinien 15 und 16.
- Bahn im Süden verlängert: Fischbach – Santa Rosa – Weizenfeld – Palmera (12 Bahnhöfe, 17,2 km, fährt unter A 1 und A 5 durch).

## Geprüft (lokal, Chromium, simuliert)
Alle 33 neuen Aufträge, 6 Überfälle und 20 Käufe bis zur Auszahlung; alle Mitfahrten (Gondel, Ski, Achterbahn, Riesenrad, Safari, Ballon, Aufzug, Stunt, Salzrekord, Casinospiele); Zug, Navi, Mehrspieler-Grundtest, Laden und Entladen der Kacheln.

## Offen
- [ ] Wasserbrücke der RE 2 bei Kronhafen im Bild ansehen und mit dem Boot durchfahren; RE 2/RE 3 mitfahren
- [ ] Das Claude-Artifact war am 23.12. abends mit dem angemeldeten Konto nicht auffindbar und ist deshalb auf altem Stand
- [ ] Auf einem echten PC: Bildrate, Ruckler beim Nachladen (`stand.max` in neuland.js), Schwierigkeit und Zeitlimits der neuen Aufträge
- [ ] Ideen: eigenes Gebäude für die Zentralbank Falkenstadt, Bahn nach Fernwest, mehr feste Jobs im neuen Land

## Arbeitsweise
- Tests immer mit `flock /tmp/browser.lock timeout 280 node test/skripte/X.mjs`, nie im Browser des Nutzers.
- Commit-Anfang „Großes Update:“, „Kleines Update:“ oder „Patch:“, direkt auf main.
- Higgsfield nur nach Rückfrage, wenn es Credits kostet.
- Artifact: `c64917fc-045a-4f29-9532-c883c5e495b2` (öffentlich), nur geänderte Dateien aus `public/` veröffentlichen.  (siehe Offen)

## Kindermodus-Sperre und Leif Game Hub (23.12.)
- Der Kindermodus ist immer an. Ausschalten geht nur mit einem Freigabe-Code (`public/js/sperre.js`, geprüft in `src/frei.js`). Im Repo stehen nur Prüfsummen (`src/codes.js`), nie die Codes. Neuer Code: `node werkstatt/code-neu.mjs Name`, sperren: `--weg Name`, danach pushen.
- Die Freigabe gilt nur für das offene Fenster und verfällt nach 30 Minuten ohne Spiel. Nie in localStorage legen: der wandert in den Hub und in den Spielstand-Code.
- Freigabe gilt je Gerät dauerhaft (IndexedDB `ha-geraet`, im Hub zusätzlich `lgh.geraet.heisserasphalt`), bis jemand den Kindermodus einschaltet oder der Code gelöscht wird. Tests im normalen Modus rufen `merkeFrei('a'.repeat(64))` auf; Prüfung der Sperre: `test/skripte/sperre.mjs`, `node --test test/frei.test.js`.
- Hub: ID `heisserasphalt`, `lgh-vorlade.js`/`lgh-modul.js` kommen aus dem Hub-Repo (`tools/lgh-einbauen.py … --eigener-knopf`). Bilder: `test/skripte/hubbilder.mjs`.
- **Autos und Tuning** (`flotte.js`, `tuning.js`): 14 neue Wagen. Spitzenklasse (Natter GT, Petrol R16, Sturm LM, Phantom X, Nova Eins) fährt nirgends herum und steht nur als Ausstellungsstück (`schau`) im Autohaus; Kauf mit `p`, `siege`, `jobs`, `alle` in `CARS`. `G.sieg()` zählt Rennsiege (Gold oder Platz 1). Eigene Wagen: `c.eigen`, Umbau je Typ in `stat.tuning[typ]`, Fahrwerte über `werte(c)`. Werkstatt = alle `lack`-Orte (sechs große Städte): Umbau im eigenen Wagen, zu Fuß eigene Autos holen. Nitro: Shift. `fl:1` = Wagen mit festem Flügel. Prüfung: `test/skripte/flotte.mjs`.
- **Mehrspieler** (`netz.js`, `src/raum.js`): Stände tragen die Uhr des Absenders (`z`), der Empfänger zeigt alles 0,1 bis 0,35 s später und fährt zwischen echten Ständen (`lage`). Fremde Autos setzt nur `mitspielerSchritt`. Eigenes Auto 15x/s, Verkehr halb so oft. Der Server wirft kaputte Einträge einzeln raus und kürzt Stände für weit Entfernte. Abbruch: `nochmal()` verbindet neu. Neuigkeiten anderer nur über `hud.nachricht` (Rand), nie `hud.meldung`. Prüfung: `node test/glatt.mjs`, `test/skripte/netz.mjs neu`.
- **Schaden und Fahren** (`schaeden.js`: `defekt`, `halt`, `bremse`, `stottert`, `zug`): je kaputter, desto langsamer, längerer Bremsweg, Lenkung zieht und flattert, Motor stottert.
- **Ausbau Fernwest, Südland, Nordland** (`neugeo.js` `ausbau()`, `AUSBAU=27`): 23 neue Orte ab diesem Index, 17 Aufträge `a…` in `neuauftrag.js`, `erlebnis.js` (Scheunenfunde, Driftzonen, Tempofallen, Aussichtspunkte). `spuren.mjs alles 0/6` bis `5/6` prüft alle Straßen in Teilen.
- Offen: echtes iPad und echter Mehrspieler über mehrere Geräte ungetestet; Driftpunkte nur mit geführtem Wagen geprüft.

## Einzigartige Städte, Läden, Überfälle, Kinderinhalte (23.12., spät)
- **`staedte.js`**: Profil je Ort (Spezialität, Andenken, Läden `Typ:Name`), `farben(v)` (Hausfarben; `W.stadtAn` stellt vor jedem Block `WAND`/`TURM` um), `stil(v)` (altstadt, sued, polar, hafen, wueste, strand, berg, dschungel).
- **`laeden.js`**: 285 begehbare Läden, 40 Arten (`TYP`), Plätze vorab in `LADENORTE` (S/W/N-Blöcke, sonst neben der Tankstelle T oder mittleres Haus in R; vier Orte freistehend, `FREI`). Einrichtung ist ein eigenes Netz mit `nah:55` (neu in `E.mesh`, wird nur aus der Nähe gezeichnet). `W.laeden` = geladene Theken.
- **`worte()`** in `models.js`: Schrift aus Einzelbuchstaben, braucht keinen Platz im vollen Schilder-Atlas. Für alles Neue benutzen. Schilder nehmen jetzt die Eckfarbe an.
- **`ladenspiel.js`**: Waren, Andenken (`stat.and`), Spezialitäten (`stat.spez`), Reisepass, Lieferfahrten, Schatzkarten, Kasse ausrauben (Beute je Art, 5 Min. zu). `m.schwung` = schneller laufen bis G.t.
- **`tiere.js`**: 16 Haustiere, `stat.tiere {hat,an}`, für Mitspieler über `look.tier`. **`spielhalle.js`**: zwei Automatenspiele.
- **`wahrzeichen.js`/`wahrzeichen2.js`**: 73 Wahrzeichen, `stat.wahr`, Prämien bei 10/25/50/alle.
- **`raub.js`**: Zugraub RE 4, Galerie Falkenstadt, Autotransporter, 16 Geldautomaten (Schrittart „eigen“ in `neuauftrag.js`).
- **`einsatz.js`**: Feuerwehr, Eiswagen, Tierrettung, Sternenjagd (37 Startschilder, auch Kindermodus).
- **`menschen.js`**: drei Entwürfe für neue Figuren (A natürlich, B Comic, C kantig), im Spiel noch NICHT eingeschaltet. Leif wählt; dann `figurSatz(ENTWURF.X())` in `initDraw` und `figurBild` in `hud.js` anpassen.
- Tests: `laeden.mjs pruef|bild`, `ladenspiel.mjs [kinder] laden|einsatz|bild`, `raub.mjs [b]`, `wahrbild.mjs Ort…`, `menschen.mjs`.
- Offen: nicht auf echtem iPad geprüft; Überfälle nur allein getestet; Sterne sind in Regennächten noch zu sehen.

## Stadtleben und mehr Jobs (24.12.)
- **`stadtleben.js`**: Figuren mit `st:'leben'` laufen `p.weg` ab (`G.leben`, aufgerufen in `pedSchritt`). `szene(x,z,f,{wann,r})` = Gruppe, die nur in der Nähe steht (Cafégäste, Parkbänke, Marktbummel, Straßenmusik, Fest). Einkaufen über `kunde(q,p)`. Sprechblasen `sagt(p,text,s)`, gezeichnet in `hud.js`. `G.ansprech` ist das allerletzte E-Angebot. Alle Figuren sind lokal, Musik und Feste laufen nach `G.uhr` und sind für alle gleich.
- Stadtfest: `FESTE` (drei Orte je Spieltag, 17 bis 24 Uhr, Feuerwerk ab 19:30), nur in Orten mit Block M.
- **`jobs2.js`**: sieben neue Stellen (Pizzabote, Stadtgärtner, Rettungsdienst, Zugbegleiter, Hundesitter, Verkäufer, Straßenmusiker), hängen sich in `STELLEN` und `ART` von `schicht.js` ein (`neu`, `text`, `schritt`, `angebot`, `ende`; `kind:null` = ohne Dienstwagen). Verkäufer startet auch direkt an jeder Theke.
- **`takt.js`**: Musikspiel auf drei Spuren. Ton: `G.ton.zupf(x,z,f,v,d,typ)`.
- Tests: `jobs2.mjs [kinder] [art …]`, `stadtleben.mjs` (Bilder /tmp/s_*.png).

## Villen-Einbruch und Obsidian (24.12.)
- `public/js/einbruch.js`: Einbruch in die vier Villen der Goldküste. Wachen auf Streife, Kameras mit Sichtkegel, Lichtschranken, Alarmanlage (20 s), Stromkasten (75 s aus), vier Beutestücke, Garagencode. Beute zählt erst über 90 m entfernt und ohne Sterne. Je Villa einmal pro Spieltag, Zustand lokal je Spieler (nur das Tor geht bei allen auf).
- Villa mit Spitzenwagen (`hart`): Panzertor, Code in zwei Hälften (Büro + Gemälde), 6 Wachen mit schärferem Blick, Anlage 12 s, Strom nur 45 s weg, Wagen knacken 12 s, Alarm verriegelt den Wagen.
- `villen.js`: Erdgeschoss begehbar (Salon, Kunstzimmer, Büro), Garage hohl mit drei Wagen; der Spitzenwagen des Tages steht immer in der Mitte. `VILLEN` hält die Plätze. Solange das Tor zu ist, ist kein Garagenwagen erreichbar (`G.garageZu`).
- Kindermodus (seit 27.12.): Einbruch und Beute wie sonst, aber Wachen ohne Waffen; höchstens 3 Sterne, die Polizei nimmt nur fest. Test: `einbruch.mjs kinder`.
- Obsidian W16 (`obsidian`, straffes Fahrwerk über `feder` in `CARS`, messen mit `test/skripte/federung.mjs`): `werkstatt/auto/obsidian.py` (Blender), danach `einbau.py` erzeugt `public/js/obsidian-data.js`.
- Test: `test/skripte/einbruch.mjs` mit `lauf`, `kinder`, `bild` oder `auto`.

## GTA-Ausbau (ab 24.12.), Schritte 2 bis 10 nacheinander, Figuren bleiben (Entwürfe D/E/F in `menschen2.js`, noch nicht eingeschaltet)
- [x] **Schritt 2** `kampf.js`: Deckung (G, `m.deck`), Kombo, Blocken (rechte Maustaste ohne Schusswaffe), „Lautlos ausschalten“, Reifenschüsse, Umziehen am eigenen Kofferraum, Zielhilfe für Finger. Fahrgefühl `gefuehl(CARS[k])`: nur der Wagen des Spielers rutscht wirklich (in `fahre` bleibt die Geschwindigkeit beim Drehen erhalten), Federung und Heckausbruch je Wagen. Test `kampf.mjs [bild]`.
- [x] **Schritt 3** Grafik (`effekte.js`): neuer Effekt `spiegel` (Spiegelbild im fertigen Bild, nur bei Nässe oder am Meer), weiche Schatten (gedrehte Scheibe), Laternen spiegeln sich, Putz/Ziegel mit Tiefe, Neon heller, Tempounschärfe (`E.tempo`), neuer Himmel bei Sonnenuntergang und blauer Stunde (`himmel()`), keine Sterne bei Regen. Test `grafik.mjs [namen]`. Uhrzeit in Tests erst nach einem `HA.schritt` stellen. `rauchtest.mjs` nach jeder Änderung (beide Modi). `kinder.mjs` braucht hier länger als 200 s.
- [x] **Schritt 4** `trubel.js`: Rempler, Beinahe-Unfälle, Unfallgegner steigt aus (`UNF`, zahlen oder Unfallflucht), Jogger/Telefonierer (`p.all/jog/tel`), Zeugen beruhigen bei einem Stern, Ruf `stat.ruf` (`rufPlus(n)`, `ruf()`), fünf Zufallsereignisse (`ereignisStart('streit'|'hilfe'|'jagd'|'ueberfall'|'promi')`). Mehr Leute und Verkehr am PC (`G.dichte`, `G.menge`). Test `trubel.mjs [kinder] [bild]`.
- [x] **Schritt 5** Geschichte: `szene.js` (`szene(L,{p,titel,kapitel,ende})`, `anruf(LEUTE.x,text)`, Kamera `G.szeneKam`, `G.menu='szene'`), `story.js` (`NORMAL` 10 Kapitel „Alte Schulden“, `KIND` 8 Kapitel „Team Asphalt“, Fortschritt `stat.story.k`), `firma.js` (Geschäfte ausbauen, Nachschub, `G.firmaE(k)`). `starte`/`rennen` kennen jetzt `o.nach`. Test `story.mjs [kinder] [bild]`; `spielauto.mjs` spielt beliebige Aufträge selbst durch.
- [x] **Schritt 6** `handy.js` (Taste T, `APPS.push({id,n,farbe,bild,seite(arg)})`, `zeige(id,arg)`), `banden.js`: vier Banden, zwölf Gebiete (`GEB`, `stat.bande`), Respekt, Aufträge, Übernahme, Gegenangriff (`gegenJetzt`), Begleiter (`rufe`). Kindermodus: Rennteams, `rennen` ruft `o.nach(Medaille)`. Test `banden.mjs [kinder] [bild]`.
- [x] **Schritt 7** `planung.js`: Handy-App „Coups“ (Kindermodus „Schatzsuche“), vier Ziele, Ausspähen, Fluchtwagen, Team (`TEAM`, Können `q`, Anteil `a`), leise (Schloss-Minispiel) oder laut, 15 Min. Pause je Ziel (`stat.plan`). Kindermodus: Kartenteile, Rätseltüren (`RAET`). Nur allein, nicht mit Freunden (das können die alten Überfälle aus `coup.js`). Test `planung.mjs [kinder] [bild]`.
- [x] **Schritt 8** `luftwasser.js` (Handy-App „Abenteuer“): Tauchen (`m.tauch`, Luft, 20 Wracks mit Kisten, `stat.lw`), fünf Ringflüge (`RINGE`), Luftfracht und Schmuggelflug (Radar über 80 m), vier Geländestrecken (`GELAENDE`), Wasserflugzeug „Seeadler“ (`CARS.wasserflieger.schwimmer`), neun Stuntschanzen (`STUNT` in `neuboden.js`, hält den Korridor baumfrei). Der Schilder-Atlas ist fast voll: keine langen neuen Schilder. Test `luftwasser.mjs [kinder] [bild]`.
- [x] **Schritt 9** `leben.js`: Fähigkeiten (`stat.koennen`, `G.boni` f/a/l/z, `uebe(k,n)`), Handy-Apps Kontakte (Auto, Reparatur, Taxi, Fahndung, Verstärkung), Nachrichten (`schreib(wer,text,{o})`), Aufträge, Kamera mit Selfie, Fotos (`localStorage ha-fotos`), Zuhause (`stat.haus.deko/hat`, Plätze aus Hindernissen berechnet). `zubehoer.js`: Frisuren, Hüte, Brillen, Bärte, Rücken, Tattoos in `look.zub`, zu kaufen bei Friseur und Hutladen. Die Figuren selbst sind unverändert. Test `leben.mjs [kinder] [bild]`.
- [x] **Schritt 10** `online.js` (Handy-App „Freunde“): Einladen und Mitmachen mit E (`G.mpAng`), Spielleiter zählt (`zaehle`), Ereignis `k:'mp'`. Fangen, Autojagd, Rennen mit Rangliste, Team-Coup (Kindermodus „Schatzkammer“). Crews (16 feste Namen, `stat.crew`), Wochenaufgaben (`stat.woche`). `src/rang.js`: Wochen-Rangliste über `/api/rang`, liegt im Durable Object „~rang“, alte Wochen werden gelöscht. Tests `test/rang.test.js`, `test/skripte/online.mjs [kinder] [bild]`.

## Familie, Nachbarn, Schrott (31.12.)
- **Familie** (`familie.js`, Handy-App): Kasse, Autos samt Umbau und Zustand, Haus, Geschäfte und Story-Kapitel gehören allen. Liegt auf dem Server (`src/familie.js`, ein Durable Object je Familie, „~fam-CODE“, `POST /api/familie`), gilt also auch allein oder in anderen Räumen. `famdaten.js` rechnet für Server und Spiel gleich: `diff` und `anwenden`. **Neue gemeinsame Werte** dort in `leer()` und `KARTEN`/`PR` eintragen, dazu in `lese()`/`setze()`. Der Rest des Spiels ändert einfach weiter `me.geld` und `stat`, der Unterschied wird erkannt. Pakete tragen `sid`+`nr` und zählen nur einmal; offene liegen in `stat.fam.off`.
- Beim Ausziehen bekommt man Mitgebrachtes zurück (Geld höchstens, was da ist), der Letzte bekommt alles. Kinder- und normaler Modus haben getrennte Familien. Persönlich bleiben Waffen, Aussehen, Fähigkeiten, Banden, Haustiere, Sterne. Einnahmen teilen sich durch `G.famTeil` (wer gerade spielt), damit nichts doppelt zählt.
- Abfragen für andere Dateien: `G.famMit(id)`, `G.famBelegt(auto)`, `G.famDraussen(auto)`, `G.famSumme('j'|'w')`. Nachrichten im Raum: `k:'fam'`, Feld `a`; Felder darin nie `k` nennen (überschreibt das Ereignis).
- **Aufträge zusammen** (`famauftrag.js`): Wer startet, rechnet; die anderen haben einen Spiegel (`G.job.hilf`). Helfer erledigen `hin`, `tu`, `auto`, Kämpfe, Kurierpakete, Sterne und Tiere für alle. Nur Zuschauen: Rennen, Beschatten, Konvois, Feste Jobs, Coups aus `coup.js`. Schalter „Aufträge zusammen“ in der App.
- **Häuser** (`haus.js`): jede Art steht an drei Orten (`nr` 0 bis 2, Buchstaben im Ortsplan). Ereignis `k:'haus'` meldet Haus, Garage und Möbel; wer später kommt und dasselbe Haus hat, wohnt für die Runde an einem anderen Ort (`ausw`). Klingeln: `a:'ding'`/`'rein'`. Bei mehr als drei Haushalten mit derselben Art teilen sie sich doch eins.
- **Schrott** (`tuning.js`): `stat.kap[typ]` = Zustand 0 bis 1, 0 = Schrott. Rufen und Abholen reparieren nichts mehr, `kosten(k)` = 8 % vom Preis (80 bis 4.000 $), der Meridian geht ohne Geld umsonst.
- Tests: `test/familie.test.js`, `test/skripte/familie.mjs [kinder] [bild]`, `famauftrag.mjs [kinder] [bild]`, `nachbarn.mjs [bild]`, `schrott.mjs [kinder]`; mehrere echte Spieler über `test/mehr.mjs`.
- Offen: nur auf einem Rechner mit simulierten Spielern geprüft, nicht auf echten Geräten und iPads.
