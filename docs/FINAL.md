# ÜBERMENSCH · Lokale Entwicklungsfassung

[App öffnen](http://127.0.0.1:8765/) · [Vier Ansichten](../app-vorschau.png) · [Motion-Aufnahme, 390 × 844](screenshots/motion-final-390.webm)

## Umsetzung

- **Training.** Interaktives, beleuchtetes 3D-Muskelmodell mit 128.917 Dreiecken, Vorder- und Rückansicht, Ganzkörperansicht, gezielten Muskelmarkierungen und bewegtem Scan. Die Wochenplaneten reagieren bei Auswahl mit Eclipse, Rotation und Lichtwechsel. [Quelle und Lizenz des Modells](../assets/anatomy/atlas/ATTRIBUTION.md)
- **Timer.** Echtzeit-Shader mit getrennter naher Akkretionsscheibe und komprimiertem fernem Lichtbild, strömenden Partikeln, Touch-Verzerrung, orbitalem Startknopf und einmaliger Abschlusswelle. Die Laufzeitgrafik und das statische Ersatzbild wurden in der App geprüft.
- **Dashboard und Gewicht.** Individuelle Messinstrumente mit Nah- und Fernbahnen. Die goldenen Punkte bilden ausschließlich gespeicherte Messungen ab. Das separat beschriftete blaue Raster ist eine optische Referenz. Speichern erhält den bisherigen Linienzug und hebt nur den betroffenen Abschnitt und den Messpunkt hervor.
- **Navigation und Schrift.** Neu gezeichnete Wortmarke, lokale Instrumentenziffern, federgetriebene SVG-Formen und räumliche Ansichtswechsel mit kurzzeitig berechneter Lichtverzerrung. Tastaturfokus und reduzierte Bewegung sind im Browser geprüft.

## Eingesetzte Referenztechniken

| Referenz | Anwendung im Projekt |
| --- | --- |
| [Oil UI](https://github.com/oil-oil/oil-ui) und [Taste Skill](https://github.com/Leonxlnx/taste-skill) | Je Ansicht eine dominante Komposition, eigene Glas- und Titanmaterialien, gezeichnete Wortmarke und typografisch geführte Messinstrumente. |
| [Emil Kowalski Skills](https://github.com/emilkowalski/skills) und [LottieFiles Motion Design](https://github.com/LottieFiles/motion-design-skill) | Direkte Druckreaktion, unterbrechbare Übergänge sowie zeitlich gestaffelter Scan, Aktivierung und Abklingen. |
| [Shader Skills](https://github.com/gokayfem/shader-skills), [Canvas UI](https://github.com/DavidHDev/canvas-ui) und [ThreeUI](https://github.com/MengTo/threeui) | Prozedurale Turbulenz und Tonemapping, lokales Berührungsfeld und räumlich getrennte Licht- und Umlaufbahnen. |
| [Morphicons](https://github.com/guillermolg00/morphicons) und [Transitions.dev](https://github.com/Jakubantalik/transitions.dev) | Korrespondierende SVG-Pfade mit eigener Feder und abgestimmter Wechsel von Horizont, Vordergrund und Lichtfeld. |
| [Lokales Hallmark-Paket](https://github.com/skystarmedia/hallmark-skill) | Gezielte Sichtprüfung der Hierarchie, Fokusmarkierung, Lesbarkeit und Ansichtsgrenzen. |

Vanilla JavaScript, CSS, SVG, Canvas und WebGL2 bilden die Laufzeit. GSAP und OGL wurden anhand der lokalen Studio-Implementierungen als Referenz für Choreografie und GPU-Lifecycle gesichtet. Die App hat keine neuen Laufzeitabhängigkeiten. Die fünf lokalen Skill-Pakete und die Lizenzhinweise sind [hier dokumentiert](THIRD-PARTY-NOTICES.md).

## Geprüft

| Prüfung | Ergebnis |
| --- | --- |
| Chromium an einem lokalen Windows-Desktop | **26/26**. Originalplan und Übersetzungen, Timer-Zustände, Wiederherstellung, Signalton, Tab-Synchronisation, WebGL-Verlust und Ersatzgrafik, Gewichtseingabe, lokales Löschen, Offline-Upgrade, Messreihenstabilität sowie gültige Bildpixel von Vorder-, Rück- und Ganzkörperansicht. |
| Ergänzend Microsoft Edge | **3/3**. Mobile Layouts und Sprachwechsel, PWA-Manifest und Original-PWA-Update mit Offline-Kaltstart. |
| Responsive | Je Browser **56** Kombinationen aus vier Ansichten, zwei Sprachen und sieben Viewports. Darunter alle sechs angefragten Smartphonebreiten. |
| Offline | **62** Ressourcen unter `/Mein-Trainingsplan/` geprüft, darunter Fonts, Mesh und Ersatzbilder. |
| Bestand und Sicherung | Plan und Gewichtslogik stimmen bytegenau mit 2.1 überein. Vor dem Umbau wurden 119 Projektdateien inklusive ungetrackter Dateien kopiert und anhand ihrer Hashes geprüft. Branch `dev/uebermensch`, Ausgangscommit `85532fee4d3183f628577439adf072f626678290`. |

Bild und Video stammen aus der laufenden App mit separaten Browserprofilen und synthetischen Testgewichten. Die etwa 28 Sekunden lange Aufnahme zeigt Tagesauswahl, Scan, Drehung, Touch-Verzerrung, Timer-Start, Pause, Fortsetzen und Abschluss, Messpunktauswahl sowie Gewichtsspeicherung. Ein einmaliger Sprung der Testuhr kürzt den 60-Sekunden-Ablauf. Playwright zeichnet dabei das Bild ohne Audiospur auf. Der Signalton wurde separat im Browser geprüft.

Ein lokaler Chromium-Kaltstart beobachtete 1,34 MB Startressourcen inklusive des 1,04 MB großen komprimierten Meshs. Das erste sichtbare Rendering erfolgte im Einzellauf nach 92 ms. Im softwaregerenderten Timer-Einzellauf wurden 245 WebGL-Zeichenaufrufe in 8,03 Sekunden bei der adaptiven Stufe „low“ erfasst. Das entspricht 30,5 Zeichenaufrufen pro Sekunde. Die Messung erfasst Aufrufe der GPU-Schnittstelle.

Die Abnahme erfolgte mit Desktop-Browsern in Mobil-Emulation. Echte Android- und iPhone-Prüfungen sowie Bildausgabe, Akkuverbrauch und thermische Drosselung auf Smartphones stehen aus. Die Anatomie stellt den Trainingsplan dar. Für den im Plan als „kurzer Kopf“ bezeichneten Trizepsbereich verwendet die Atlaszuordnung die mediale Region zusammen mit der explizit genannten seitlichen Region. Kosten **0 €**.

## Dateien im Projekt

```text
Projekt     .
Starter     Start-UEBERMENSCH.cmd
Screenshot  app-vorschau.png
Video       docs/screenshots/motion-final-390.webm
```

Im Projektordner `Start-UEBERMENSCH.cmd` ausführen oder `python -m http.server 8765 --bind 127.0.0.1` starten. Die [lokale Vorschau](http://127.0.0.1:8765/) besitzt einen eigenen Browserspeicher.
