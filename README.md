# Heißer Asphalt

3D-Stadtspiel im Browser mit Online-Multiplayer auf Cloudflare Workers. Kein Build-Schritt, keine Bibliotheken: eigene kleine WebGL2-Engine, alle Töne entstehen live.

## Starten

```
npm install
npx wrangler dev      # lokal, http://localhost:8787
npx wrangler deploy   # online stellen
npm test              # Tests der Raum-Logik
```

Es gibt keine Secrets und keine Datenbank. Das Durable Object `Stadt` wird beim ersten Deploy durch die Migration `v1` angelegt.
Mit einem GitHub-Repo in Cloudflare verbunden, deployt jeder Push auf `main` automatisch.

## So funktioniert der Multiplayer

- Ein Raum = ein Durable Object = eine Stadt mit bis zu 8 Leuten (`src/raum.js`, Zahl `MAX`). Ohne Raumnamen füllt das Spiel `stadt-1` bis `stadt-4`. Mit Freunden: gleicher Raumname oder Link `…/#mein-raum`.
- Jedes Auto und jede Figur hat genau einen Besitzer. Er simuliert sie und schickt den Stand 10x pro Sekunde, der Server verteilt nur. Wer in ein fremdes Auto steigt, fragt den Server, der es dem Ersten gibt.
- Geparkte Autos sind bei allen gleich berechnet und kosten keine Nachrichten, bis sie jemand berührt.
- Allein in einem Raum wird nichts gesendet, verlassene Räume schlafen.
- Vertrauen: Treffer und Geld meldet der Browser selbst. Für Freunde passt das, gegen Schummler ist es nicht geschützt.

## Dateien

| Datei | Inhalt |
|---|---|
| `src/worker.js`, `src/raum.js` | Worker, Durable Object, Raum-Logik |
| `public/js/engine.js` | Grafik: Schatten, Spiegelungen, Bloom, Partikel, Mesh-Baukasten |
| `public/js/models.js` | Fahrzeuge (`SPEC`, Fahrwerte in `CARS`), Waffen (`WAFFEN`), Figuren, Straßenobjekte, Schilder |
| `public/js/cars-data.js` | Die drei Blender-Autos, erzeugt mit `tools/glb2js.py` |
| `public/js/world.js` | Stadtplan (`PLAN`, ein Buchstabe pro Block) und alle Gebäude (`BAU`, `BLOCK`) |
| `public/js/orte.js`, `haeuser.js` | Neue Blocktypen, Flughafen, Promenade, Hausvarianten |
| `public/js/fahrzeuge.js` | Motorräder, Zivilhelikopter, Limousine, Müllwagen, weitere Polizeifahrzeuge |
| `public/js/inhalt.js` | Fliegen, Gangs, Banküberfall, Geschäfte, Läden, Wetter, Riesenrad, Gras |
| `public/js/radio.js` | Vier Radiosender und Club-Musik, live erzeugt |
| `public/js/physik.js` | Fahren, Kollisionen, Explosionen |
| `public/js/land.js`, `umland.js`, `dorf.js` | Umland: Küste, Autobahnen, neun Orte, Rennstrecke, Straßennetz (Prüfung: `node test/land.mjs`) |
| `public/js/fahndung.js`, `taktik.js` | Kennzeichen, Steckbrief, Einsatzleitung, Sperren |
| `public/js/coup.js` | Große Überfälle: Planung, Vorbereitung, Ablauf, Mitmachen |
| `public/js/bahn.js` | Regionalbahn RE 1: Gleise, Bahnhöfe, Schranken, Züge nach Fahrplan |
| `public/js/bus.js` | Sechs Buslinien, Haltestellen, Mitfahren, Busfahrer-Dienst |
| `public/js/gebiet.js` | Fort Kessel und Hochkopf mit Sternwarte |
| `public/js/ki.js`, `polizei.js` | Verkehr, Passanten, Fahndung mit 5 Sternen |
| `public/js/spieler.js`, `jobs.js` | Laufen, Kamera, Waffen, Aufträge, Laden |
| `public/js/netz.js` | Multiplayer im Browser |
| `test/` | Raum-Tests, lokaler Testserver ohne Cloudflare, Testseiten |
