# Übergabe: Hier weiterarbeiten (Stand 22.12.2026, 23:40)

`main` ist der spielbare Stand und läuft auch als Claude-Artifact (https://claude.ai/artifact/RV91xDCTpeQWv549GeDJ6V, slug c64917fc-045a-4f29-9532-c883c5e495b2, öffentlich; `public/` wird dort 1:1 veröffentlicht).

## Noch nicht in main: Zweige `werkstatt/*`
Alle zweigen von Commit 5f30874 ab (Vorgänger von main). `werkstatt/minimap`, `polizei`, `freizeit`, `westland`, `waffen`, `grafik` und `boote` sind schon in main. Für den Rest empfohlene Reihenfolge beim Zusammenführen, nach jedem Zweig testen:

| Zweig | Inhalt | Stand |
|---|---|---|
| `werkstatt/story` | Story mit Missionen und Dialogleiste | unfertig, angehalten |

Keiner dieser Zweige wurde zusammen mit den anderen getestet.

Hinweise zum Zusammenführen: Die Zeilen sind sehr lang, deshalb meldet git auch bei kleinen Änderungen Konflikte (vor allem main.js, spieler.js, ki.js, models.js). `git merge -Xpatience` hilft wenig; besser `git diff --word-diff` ansehen und von Hand verbinden. Neue Einträge in CARS und WFOLGE immer hinten anhängen (Index geht übers Netz). Für die Freizeit-Orte auf der neuen Karte `G.freizeit=FREIZEIT` setzen.

## Regeln
- Direkt auf main pushen, Commit-Nachricht beginnt mit „Großes Update:“, „Kleines Update:“ oder „Patch:“.
- Standard ist der sichere, kleine Shadersatz (`hoch=false`). Ein zu großer Pixel-Shader hat auf Windows (ANGLE/D3D11) WebGL im ganzen Browser gesperrt. Nicht wieder aufblähen.
- Straßennetz prüfen: `node test/land.mjs bild` (drei Hinweise „Bahn eng“ sind bekannt).
- Spiel testen: Skripte in `test/skripte` (Muster: `test/spiel.mjs`; brauchen Playwright, Pfad in `test/browser.mjs`). zug = Bahn, bu = Bus, rg = Berge/Insel/Fort, co* = Überfälle, t8 = Aufträge, t3/co4 = zwei Spieler, ka2 = Ansichten.

## Offen
- Neue Karte, Bahn und Busse sind solo getestet; zu zweit nur die alten Funktionen und der Bankraub.
- Mitspieler sehen Wachleute bei Überfällen wahrscheinlich nicht.
- Noch nichts auf dem echten PC geprüft (Leistung mit der größeren Karte!).

## Nachtrag 23.12.
- Neu: `gefaengnis.js` (Insel Felsgrund, Haft, Ausbruch), `boote.js`, `gelaende.js` (Kartenbild in Kacheln und Formen), `westaktiv.js` (Aufträge im Westland), `tafeln.js` (Abfahrtstafeln).
- `EXTRA` baut Orte, `SPAET` läuft danach, wenn alle Orte feststehen (neue Aktivitäten dort eintragen).
- Schilder-Atlas ist 2048 x 7168. Meldet der Browser „Atlas voll“, in `models.js` HO erhöhen (höchstens 8192).
- Tests: `test/skripte/gefaengnis.mjs`, `westaktiv.mjs`, `karte.mjs`, `boote.mjs`.
- `signale.js` (Ampelpfeile, Blinker), `benzin.js` (Tank, Zapfsäulen), `schicht.js` (feste Jobs: Bus, Taxi, Polizei, Müll, Paket; Lohn zum Feierabend), `klang.js` (berechnete Klänge, reine Funktionen), `ton.js` (Abspielen im Raum).
- Figuren: Leif wollte die alten eckigen zurück (23.12.). Die runden stehen nur noch in Commit 6bc9a77 bis aa01bf3.
- Tests dazu: `schicht.mjs`, `ton.mjs` (misst Pegel, Aufnahme nach /tmp/ton.wav).
- Musik: fünf eigene Lieder als MP3 in `public/musik`, erzeugt mit `python3 werkstatt/musik/lieder.py [1..5]` (`band.py` = Studio: Saitenmodell, Verstärker, Mischung). Instrumentenaufnahmen aus dem SoundFont TimGM6mb (GPL-2, liegt nicht im Repo). `radio.js` spielt sie nur noch ab. Test: `radio.mjs`.
- Navi: `navi.js` plant einmal (Dijkstra über Umland und Stadtraster) und bleibt bei der Route, bis man sie verlässt. Anzeige `#navi`, Stimme über speechSynthesis (Schalter im Pausenmenü), Pfeile in `naviZeichne`. Namen und Schilder: `strassen.js`. Autobahnen heißen A 1 (war A 99), A 2 (A 7), A 3 (A 5). Test: `navi.mjs`.
- Unfall mit Polizeiautos: `G.rempler` in `polizei.js`.
- Fahrweise: `draengler.js` (`ai.wild` 0/1/2, Überholen mit Seitenversatz), eingebunden in `kiFahrer`. Unfälle und Staus messen: `unfaelle.mjs [Sekunden] [Orte]`.
- Offen: `werkstatt/story`.

## Nachtrag 23.12. nachmittags: Nordland und Südland
- `neugeo.js` (nur Daten): Küsten, 19 Orte, 11 Seen, Straßen A 4/A 5/A 6, Höhenraster, `ORTE_SEHEN`; `inNeu(x,z)` sagt, ob ein Punkt im neuen Land liegt. `land.js` hängt alles an (`k.neu`, `v.neu`); alte Bauer (umland, westland) überspringen das **vor** jedem Zufallswert.
- `neuland.js`: lädt in Kacheln (240 m) in kleinen Schritten bis 600 m, entlädt ab 860 m. `merken()` merkt sich alles, was ein Schritt in `E.stat` und die Listen von `W` schreibt, `loesche()` nimmt es wieder weg. Grobe Fernfassung je Kachel und Straße. Weite Sprünge bauen sofort (`neuSofort`). Neue Bauten: `SCHRITTE.push({x,z,f(E,k)})`.
- `neuboden.js`: Bodenfarben, Felder, Einzelhöfe (`HOEFE`). `neuleben.js`: Haken `LEBEN` (Bewegtes), `ANGEBOTE` (Taste E), `IMMER`.
- `neudaten.js` ist erzeugt: feste Läden und Hausumrisse für Karte und Navi. Nach Änderungen an Orten/Sehenswürdigkeiten `node test/skripte/neudaten.mjs` laufen lassen.
- `sehen_nord.js`, `sehen_sued.js` (Sehenswürdigkeiten, Mitfahrten), `neuauftrag.js` (21 Aufträge, 4 Überfälle, 12 Geschäfte, Fotosafari).
- Bahn verlängert bis Kohlenbach (NZ=9 Züge), Buslinien 9–14.
- Tests: `neuland` (Bilder: "x,z,yaw,pitch,höhe"), `karteneu`, `fahrtneu` (Laden beim Fahren, restloses Entladen), `ausflug`, `neuauftrag`, `sehnord`, `sehsued`.
- Atlas fast voll (`UV._voll` = belegter Anteil).

### Fernwest und Südbahn
- `WX=-6700` in neugeo.js: westlich davon liegt Fernwest (eigene Küste `kuesteWest`, `istWest`, `dschungel`, `salzig` in neuboden.js). Straßen im Abschnitt „Fernwest“ von `strassenNeu`.
- Straßen werden in Stücken (etwa 50 Punkte) geladen: `baueStrasse(k,i0,i1)`.
- Die Bahn hat drei Linien (`LINIEN_B`, siehe STAND.md, Etappe B). Wo sie unter einer Autobahn durchfährt, ist die Autobahn per `hoehen`/`brueckeH` angehoben; ab 5 m Höhe entsteht kein Bahnübergang.
- `STAND.md` enthält den aktuellen Arbeitsstand.
