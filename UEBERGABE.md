# Übergabe: Hier weiterarbeiten (Stand 22.12.2026, 23:40)

`main` ist der spielbare Stand und läuft auch als Claude-Artifact (https://claude.ai/artifact/RV91xDCTpeQWv549GeDJ6V, slug c64917fc-045a-4f29-9532-c883c5e495b2, öffentlich; `public/` wird dort 1:1 veröffentlicht).

## Noch nicht in main: Zweige `werkstatt/*`
Alle zweigen von Commit 5f30874 ab (Vorgänger von main). Empfohlene Reihenfolge beim Zusammenführen, nach jedem Zweig testen:

| Zweig | Inhalt | Stand |
|---|---|---|
| `werkstatt/minimap` | Symbole statt Buchstaben, neue Minikarte und große Karte mit Legende | fertig, vom Agent solo getestet |
| `werkstatt/polizei` | Polizei fährt um Wände und Leitplanken, bremst aus, kesselt ein | Hauptstand abgegeben, danach angehalten |
| `werkstatt/freizeit` | Angeln, Bergrennen, Schanzen, Fallschirm, Schießstand, Abschleppdienst, Begegnungen | Hauptstand abgegeben, danach angehalten |
| `werkstatt/grafik` | Wasser, Himmel, Bäume, Gras, einzeln abschaltbare Bildeffekte | Hauptstand abgegeben, danach angehalten. Auf echtem Windows-PC vorsichtig prüfen |
| `werkstatt/westland` | Zweites Festland im Westen mit Hafenstadt, Canyon, zwei Brücken | Hauptstand abgegeben, danach angehalten |
| `werkstatt/waffen` | Neue, schwer zu bekommende Waffen | unfertig, angehalten |
| `werkstatt/boote` | Boote, Schwimmen, neue Fahrzeuge | unfertig, angehalten |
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
