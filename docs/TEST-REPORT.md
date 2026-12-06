# Testbericht für ÜBERMENSCH 2.1

> **Historisches Dokument.** Browserprüfungen des Entwicklungsstands 2.1. Der [finale Entwicklungsbericht](FINAL.md) dokumentiert den veröffentlichten App-Stand und die zugehörigen Prüfungen.

**25 von 25 Tests im Hauptlauf bestanden.** Die Suite kombiniert Node-Tests und Chromium-Integration. Der separate Edge-Lauf bestand seine drei Browserprüfungen. Alle Browserdaten entstanden in isolierten Kontexten. Stand der Offline-Dateien ist `2b70c66f80ab7833`.

## Training

Der Test extrahiert PLAN und Übersetzungstabelle direkt aus dem geprüften Git-Commit. Er vergleicht alle sieben Tage, Reihenfolgen, Bezeichnungen und Bereiche in Deutsch und Englisch. Der Browser prüft den heutigen Donnerstag mit fixierter Uhr, alle Tageswechsel, die markierten Regionskennungen, den Wechsel zwischen Vorder- und Rückansicht, Regeneration, Wochenübersicht, Tastatur, Zurücknavigation und Sprachwechsel. Der Titelvergleich liest den DOM-Text, damit CSS-Großbuchstaben den inhaltlichen Test nicht verändern. Die visuelle Zuordnung einzelner Muskelschichten bleibt schematisch.

## Timer und Grafik

Geprüft wurden 90 Sekunden als Standard, alle vier Vorgaben, Start, Pause mit Sekundenbruchteilen, Fortsetzen, Reset, Wiederanlauf, schnelle Wiederholung, Hintergrundsprung, Wechsel der Ansicht und Neuladen. Eine kontrollierte Testuhr deckt alte und aktuelle Zustände ab. Wiederholte Aufweckereignisse und konkurrierende Tabs ergeben einen Abschluss. Der Audiotest zählt die Signalerzeugung.

WebGL2 kompiliert und zeichnet in Chromium. Die Browserprüfung misst Zeichenaufrufe, Größenwechsel, Pause, simulierte Unsichtbarkeit, Reduced Motion, erzwungenen Kontextverlust samt Wiederherstellung und das Aufräumen beim Verlassen. Ein eigener Lauf deaktiviert WebGL. Die Anzeige bleibt bedienbar. Der zusätzliche lokale Compiler glslangValidator war nicht verfügbar.

## Gewicht und Dashboard

Geprüft wurden beide Dezimaltrennzeichen, die Grenzen 30 und 300 kg, ungültige Texte, Rundung, Speicherlesen, Ersetzen desselben lokalen Tages, Löschen und Abbrechen, konkurrierende Tabs, fehlerhafter Speicher und die ursprünglichen Protein- und Kreatinwerte. Die Messgrafik deckt leere, einzelne, gleiche und unregelmäßig verteilte Werte ab. Tests prüfen Kalenderabstände über die Sommerzeit, Auswahl, Datum, Änderung und Aktualisierung nach Eingriffen.

## PWA und Update

Chromium und Edge meldeten für den frischen, isolierten Standardkontext über das DevTools-Protokoll keine Installierbarkeitsfehler. Der private Testmodus hatte die Installation zunächst selbst gesperrt. Die Prüfung nutzt deshalb ein temporäres separates Profil.

Das Upgrade beginnt mit dem echten ursprünglichen Worker auf dem Pfad `/Mein-Trainingsplan/`. Im ersten Prüfaufbau konnte der Browser noch den alten Worker verwenden. Der Test beobachtet jetzt gezielt die neue Worker-Instanz bis zur Aktivierung. Vier zusätzliche Upgrade-Durchläufe in Folge bestanden. Geprüft wurden Offline-Kaltstart, vier Ansichten, beide Einstiegspfade, alle 42 Cache-Dateien, Manifest, PNG-Abmessungen, Sprache, alte Messungen, pausierter Timer und der Erhalt eines fremden Kontrollcaches.

## Oberflächen und unabhängige Prüfung

Je Browser wurden 56 Kombinationen aus vier Ansichten, zwei Sprachen und sieben Fenstergrößen geprüft. Die Größen waren 320 × 700, 360 × 800, 375 × 812, 390 × 844, 393 × 852, 430 × 932 und 1280 × 800. Die Prüfung umfasst Touch-Navigation, Fokus, seitliche Überläufe, Sprachpersistenz und Konsolenfehler. Die Portfolioaufnahmen zeigen alle Ansichten in 360 × 800, 390 × 844, 430 × 932 und 1440 × 1120.

Die unabhängige Sichtprüfung bei 390 × 844 bewertete die erste überarbeitete Fassung nach Oil UI und Hallmark. Die Analyse führte zu präziseren Muskelmarkierungen, einem tiefer liegenden Schalter, einem stärker abgesetzten runden Startknopf, mehr Diagrammtiefe und dunkleren Leseflächen für Timerhinweis und Gewichtseingabe. Zwei Iterationen wurden in Chromium gerendert. Playwright diente als gerenderte Kontrolle. [Vorher und nachher](screenshots/vorher-nachher.jpg) · [Interaktionsaufnahme](screenshots/motion-390.webm)

## Reproduktion in PowerShell

Im Projektordner ausführen. Node 26.13.1, Git mit dem Ausgangscommit, Playwright 1.64.1 und Chromium 156.0.8078.4 waren lokal verfügbar. Bei vorhandenem projektlokalem Playwright mit passendem Browser entfallen die beiden Installationsbefehle. Optional lassen sich ein abweichender Modulpfad über `PLAYWRIGHT_MODULE` und ein abweichender Browser über `BROWSER_PATH` angeben.

```powershell
npm install --no-save --no-package-lock playwright@1.64.1
npx playwright install chromium
node tests/baseline.mjs
node tools/update-offline.mjs --check
node --test --test-concurrency=2 "tests/*.test.mjs" "tests/*.browser.mjs"
node tools/measure-performance.mjs
node tests/timer-performance.mjs
node tools/portfolio.mjs
```

Für den ergänzenden Edge-Lauf `BROWSER_PATH` auf die installierte Edge-Programmdatei setzen. Bei einer abweichenden Installation den Pfad entsprechend anpassen.

```powershell
$env:BROWSER_PATH=(Join-Path ${env:ProgramFiles(x86)} 'Microsoft\Edge\Application\msedge.exe')
node --test tests/mobile.browser.mjs tests/pwa.browser.mjs
```

## Gezielte 2.1-Regressionen

- Kaltstart mit zurückgehaltenem Netzposter und Shader. Die Prüfung misst leuchtende Teile im tatsächlich aufgenommenen Screenshot der Optik und prüft das erste WebGL-Bild am erhaltenen Framebuffer.
- Pause und Fortsetzen. Die Prüfung verwendet dieselbe Zeichenfläche und misst mehrere sichtbare Frames nach dem Start. Bei anschließend aktivierter reduzierter Bewegung bleiben Bild und Text sichtbar, Kontaktimpuls und WebGL-Schleife enden.
- Abschluss. Eine Animation beginnt im selben beobachteten Frame wie `00:00` und „Pause beendet“. Sie liegt außerhalb der Maskierung und endet genau einmal.
- Schnelle Navigation. Fünf Klicks in unmittelbarer Folge lassen genau die letzte Ansicht und eine 196-ms-Animation je optischer Ebene übrig. Reduzierte Bewegung beendet diese Animationen.
- Speichern und Ersetzen. Derselbe SVG-Kurvenpfad bleibt verbunden und sichtbar. Nur die geänderte Geometrie erhält einen Impuls. Gewichtsbereich und Datumsachse wechseln korrekt mit den Messungen und der Sprache.

Der Test mit fehlendem WebGL prüft das decodierte Poster und die ausgeblendete Zeichenfläche. Der Offline-Test liest die Zeit weiterhin als zusammenhängenden sichtbaren Text. [Frameprotokoll](FRAMEPROTOKOLL-2.1.md)

## Offene Geräteabnahme

Auf Android Chrome und iOS Safari stehen Installation, Standalone- und Offline-Neustart, echte Notches, Tastatur und Adressleiste, Zoom, VoiceOver oder TalkBack sowie gesperrter Bildschirm aus. Ebenfalls offen sind Signalton auf dem Gerät, Temperatur, Energieverbrauch und längere GPU-Last. Eine vollständige WCAG-Prüfung und reale Display-FPS liegen aus diesem Auftrag nicht vor.
