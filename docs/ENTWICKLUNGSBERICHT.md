# ÜBERMENSCH · Historische Übergabe 1.0

Diese Übergabe dokumentiert die frühere lokale Entwicklungsversion 1.0. Der [Entwicklungsbericht 2.0](UEBERMENSCH-2.0.md) beschreibt den nächsten Meilenstein. Zum veröffentlichten App-Stand siehe den [finalen Entwicklungsbericht](FINAL.md).

**6. Dezember 2026 · 0 € · dev/uebermensch**

Die lokale PWA ist lauffähig. 21 von 21 Haupttests und alle drei ergänzenden Edge-Prüfungen bestanden. Die öffentliche App wurde nicht aktualisiert. Die Arbeit liegt lokal und uncommittet vor.

## Öffnen

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Alternativ im Projektordner `Start-UEBERMENSCH.cmd` doppelklicken. [Training](http://127.0.0.1:8765/) · [Timer](http://127.0.0.1:8765/#timer) · [Portfolioübersicht](../app-vorschau.png)

## Implementiert und geprüft

- **Training** zeigt die originale Woche auf Deutsch und Englisch, sieben anwählbare Planeten, den aktuellen Tag, eine aufklappbare Übersicht und einen kurzen anatomischen Scan. Die beiden Körperansichten markieren den gewählten Schwerpunkt.
- **Timer** bietet alle vier Pausenzeiten, absolute Zielzeit, Pause und Fortsetzen, Reset, Wiederherstellung, Endsignal, letzte zehn Sekunden und Neustart. Das schwarze Loch kombiniert vorab berechnete Lichtbahnen mit prozeduralem Echtzeitplasma. Ein lokales Ersatzbild greift bei reduzierter Bewegung oder fehlendem WebGL.
- **Gewicht und Dashboard** teilen sich die interaktive Data Landscape. Die Zeitachse respektiert Messabstände. Lokale Tageswerte, Historie, Löschbestätigung, Veränderung und die ursprünglichen Ernährungsrichtwerte sind integriert.
- **PWA** verwendet die drei vorhandenen Speicherschlüssel, relative Pfade, eigene Icons und einen versionierten Cache. Das Upgrade vom ursprünglichen Stand erhielt die synthetischen Bestandsdaten. Die öffentliche und die lokale Adresse haben getrennte Browser-Speicher.

## Gestaltung und Technik

Schwarzblaues Titan, silberne Anatomie, warme Materie und ein gezeichnetes Ü prägen die vier Ansichten. Manrope und eigene gleichbreite Instrumentenziffern sind lokal eingebettet. Ein perspektivischer Wechsel, das Lichtfeld am Kontaktpunkt und die bewegliche Navigationsmarke verbinden die Ansichten. Auswahlbahn, Scan, Begleitstern, Akkretionsfluss, Abschlusswelle, Speicherimpuls und Kurvenaufbau reagieren auf Bedienung und Zustand. [Design](DESIGN.md) · [Alle zehn Bewegungsabläufe](MOTION-SYSTEM.md)

Die statische Anwendung verwendet Vanilla-JavaScript, CSS, SVG, WebGL2, Web Audio, Browser-Speicher und Service Worker. Sie benötigt keine externe Laufzeitbibliothek. Die lokalen Skills waren Oil UI, Emil Design Engineering, Shader Art Coding, LottieFiles Motion Design und Hallmark. Playwright dient den Browserprüfungen. Python, NumPy, Pillow und fontTools unterstützen die Asset-Erstellung. Das Projekt behält die MIT-Lizenz. Manrope steht unter SIL OFL 1.1. Die Herkunft des lokalen Hallmark-Pakets ist separat dokumentiert. [Architektur](ARCHITECTURE.md) · [Shader](SHADER-ENGINE.md) · [Lizenzen](THIRD-PARTY-NOTICES.md)

## Messung und Grenzen

- Der Hauptlauf prüfte Geschäftslogik und Browserintegration. Das Layout durchlief in Chromium und Edge jeweils 56 Kombinationen. Die unabhängige Prüfung vergab vor dem letzten Feinschliff 8/10. Die acht aktuellen Screenshots stammen aus der laufenden App. Für sie wurden Donnerstag und synthetische Messwerte gewählt.
- Das initiale JavaScript maß 20.930 Byte gzip. Auf dem Windows-Rechner erreichte der Timer bei High 61,08 WebGL-Zeichenaufrufe pro Sekunde. [Messverfahren](PERFORMANCE.md) · [Tests und Befehle](TEST-REPORT.md)
- **Auf echter Hardware offen** sind Android und iPhone, Installation und Standalone-Betrieb, Tastatur, Safe Areas, Screenreader, Sperrbildschirm, hörbares Signal, Akku und tatsächlich angezeigte Bildrate.
- **Vereinfachungen** betreffen die schematische Anatomie, die bei einzelnen Muskelköpfen größere Regionen markiert, und die feste Kameraperspektive. Der Begleitstern ist in das Timerbild integriert. Die exakte Unterteilung bleibt im Text erhalten.
- **Optionale Funktionen** wie freie Pausendauer, 30-Sekunden-Vorgabe, Vibration und Bildschirmvideo entfallen. Für das eigenständige Hallmark-Rendering und den zusätzlichen GLSL-Compiler fehlten lokale Werkzeuge. Browserprüfung und tatsächliche Shader-Kompilierung waren möglich.

## Arbeitsbaum und Ablage

Ausgangsstand und HEAD sind `85532fee4d3183f628577439adf072f626678290`. Der vorbereitete Checkout enthält eine verkürzte Historie. Auf `dev/uebermensch` sind sechs bestehende Dateien geändert. Hinzu kommen lokale, ungestagte Dateien. Die vorhandene MIT-Lizenz gilt fort. Es gab keinen Push, Merge, Pull Request oder Release.

| Bestand | Dateien |
| --- | --- |
| Geändert | `index.html`, `manifest.webmanifest`, `sw.js`, `icon.svg`, `README.md`, außerdem die aktualisierte Vorschaugrafik `app-vorschau.png` |
| Neu im Stamm | `.gitignore`, `Start-UEBERMENSCH.cmd` |
| App | `src/app.js`, `src/styles/shell.css`, Training mit Plan und Anatomie, Timer mit Grafikengine, Messansichten mit gemeinsamer Geometrie und Speicherlogik unter `src/` |
| Medien | `assets/anatomy/`, `assets/branding/`, `assets/cosmos/`, `assets/fonts/`, `src/measurements/limb.webp` |
| Qualität und Pflege | `tests/` mit Originalvergleich, Browserhilfen, Fachtests und Messung. `tools/` mit Generatoren für Assets, Offline-Inventar, Screenshots und Startmessung. |
| Dokumentation | README, dieser Bericht, sieben Fachberichte und acht Ansichtsaufnahmen |

```text
Projekt        .
Dokumentation  docs
Bericht        docs/ENTWICKLUNGSBERICHT.md
Tests          docs/TEST-REPORT.md
Messung        docs/PERFORMANCE.md
Screenshots    docs/screenshots
Startdatei     Start-UEBERMENSCH.cmd
```
