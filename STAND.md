# Aktueller Arbeitsstand (für jede KI, die weitermacht)
Zuerst `UEBERGABE.md` lesen (Aufbau, Regeln, Fallen), dann hier weitermachen. Diese Datei wird bei jeder Etappe aktualisiert.

**Auftrag von Leif (23.12.):** Karte mindestens 4-mal so groß, nicht uninteressanter; dazu Autobahnen, Bahn, Städte, Aufgaben, Aufträge, Überfälle, Geschäfte, Ausflüge.

## Fertig
- Nordland und Südland (online): 19 Orte, A 4/5/6, Bahn bis Kohlenbach, 21 Aufträge, 4 Überfälle, 12 Geschäfte, 14 Sehenswürdigkeiten.
- Fernwest (x < -6700): 8 Orte (Dorado, Rotklipp, Salzgrund, Kupferberg, Kap Horizont, Jadehain, San Telmo, Palmares), A 4 über die Nordwestbrücke verlängert, Südwestbrücke nach Laguna, 8 Sehenswürdigkeiten (`sehen_west1.js`, `sehen_west2.js`), `westauftrag.js` (12 Aufträge, 2 Überfälle, 8 Geschäfte), Buslinien 15 und 16.
- Bahn im Süden verlängert: Fischbach – Santa Rosa – Weizenfeld – Palmera (12 Bahnhöfe, 17,2 km, fährt unter A 1 und A 5 durch).

## Offen
- [ ] `node test/skripte/westauftrag.mjs`, `sehwest1.mjs`, `sehwest2.mjs` durchlaufen lassen, Fehler beheben
- [ ] `zug.mjs`, `navi.mjs`, `t3.mjs`, `fahrtneu.mjs`, `node test/land.mjs` nach der Erweiterung wiederholen
- [ ] danach `node test/skripte/neudaten.mjs` (feste Läden und Hausumrisse), Artifact aktualisieren
- [ ] Ideen: eigenes Gebäude für die Zentralbank Falkenstadt, Bahn nach Fernwest

## Arbeitsweise
- Tests immer mit `flock /tmp/browser.lock timeout 280 node test/skripte/X.mjs`, nie im Browser des Nutzers.
- Commit-Anfang „Großes Update:“, „Kleines Update:“ oder „Patch:“, direkt auf main.
- Higgsfield nur nach Rückfrage, wenn es Credits kostet.
- Artifact: `c64917fc-045a-4f29-9532-c883c5e495b2` (öffentlich), nur geänderte Dateien aus `public/` veröffentlichen.
