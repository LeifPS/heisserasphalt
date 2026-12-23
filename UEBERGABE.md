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
