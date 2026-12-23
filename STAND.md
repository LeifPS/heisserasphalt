# Aktueller Arbeitsstand (für jede KI, die weitermacht)
Zuerst `UEBERGABE.md` lesen (Aufbau, Regeln, Fallen), dann hier weitermachen. Diese Datei wird bei jeder Etappe aktualisiert.

**Auftrag von Leif (23.12.):** Karte mindestens 4-mal so groß, nicht uninteressanter; dazu Autobahnen, Bahn, Städte, Aufgaben, Aufträge, Überfälle, Geschäfte, Ausflüge.

## Fertig
- Nordland und Südland : 19 Orte, A 4/5/6, Bahn bis Kohlenbach, 21 Aufträge, 4 Überfälle, 12 Geschäfte, 14 Sehenswürdigkeiten.
- Fernwest (x < -6700): 8 Orte (Dorado, Rotklipp, Salzgrund, Kupferberg, Kap Horizont, Jadehain, San Telmo, Palmares), alles online; A 4 über die Nordwestbrücke verlängert, Südwestbrücke nach Laguna, 8 Sehenswürdigkeiten (`sehen_west1.js`, `sehen_west2.js`), `westauftrag.js` (12 Aufträge, 2 Überfälle, 8 Geschäfte), Buslinien 15 und 16.
- Bahn im Süden verlängert: Fischbach – Santa Rosa – Weizenfeld – Palmera (12 Bahnhöfe, 17,2 km, fährt unter A 1 und A 5 durch).

## Geprüft (lokal, Chromium, simuliert)
Alle 33 neuen Aufträge, 6 Überfälle und 20 Käufe bis zur Auszahlung; alle Mitfahrten (Gondel, Ski, Achterbahn, Riesenrad, Safari, Ballon, Aufzug, Stunt, Salzrekord, Casinospiele); Zug, Navi, Mehrspieler-Grundtest, Laden und Entladen der Kacheln.

## Offen
- [ ] Auf einem echten PC: Bildrate, Ruckler beim Nachladen (`stand.max` in neuland.js), Schwierigkeit und Zeitlimits der neuen Aufträge
- [ ] Ideen: eigenes Gebäude für die Zentralbank Falkenstadt, Bahn nach Fernwest, mehr feste Jobs im neuen Land

## Arbeitsweise
- Tests immer mit `flock /tmp/browser.lock timeout 280 node test/skripte/X.mjs`, nie im Browser des Nutzers.
- Commit-Anfang „Großes Update:“, „Kleines Update:“ oder „Patch:“, direkt auf main.
- Higgsfield nur nach Rückfrage, wenn es Credits kostet.
- Artifact: `c64917fc-045a-4f29-9532-c883c5e495b2` (öffentlich), nur geänderte Dateien aus `public/` veröffentlichen.
