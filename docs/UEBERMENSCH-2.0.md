# ÜBERMENSCH 2.0 · Historischer Stand

> Dieser Meilenstein gehört zur Entwicklungsgeschichte. Der [finale Entwicklungsbericht](FINAL.md) dokumentiert den veröffentlichten App-Stand.

Die aktuelle Überarbeitung steht im [Entwicklungsbericht 2.1](UEBERMENSCH-2.1.md).

## Lokale Vorschau und Bildnachweise

[ÜBERMENSCH öffnen](http://127.0.0.1:8765/) · [Timer](http://127.0.0.1:8765/#timer) · [Vorher und nachher](screenshots/vorher-nachher.jpg) · [Vier Ansichten](../app-vorschau.png) · [Interaktionsaufnahme](screenshots/motion-390.webm)

Die App startet unter Windows über `Start-UEBERMENSCH.cmd` im Projektordner. Der Vorschau-Server bindet an `127.0.0.1:8765`. Der bestehende relative Startpfad der PWA und die drei ursprünglichen Speicherschlüssel bleiben in Gebrauch.

## Entscheidungen anhand der Vorlage

Die angehängte Vier-Screen-Komposition war der Maßstab für die visuelle Anordnung. Drei lauffähige Browserstudien verglichen Apertur, eine seitlich versetzte Optik und eine ruhigere Spektralanzeige. Gewählt wurde die Apertur mit zentral lesbarer Zeit und vollständiger Bedienung im ersten Mobilfenster. Seitliche Tiefenachsen aus der zweiten Variante ergänzen die Optik der Messansichten. Space Grotesk übernimmt die Bedienungstexte, Michroma die technische Hierarchie. Die eigens gezeichneten Orbital Numerals haben schlankere Rundungen, höhere Innenräume und gleich breite Ziffern. [Kompositionsstudien](screenshots/kompositionsstudien.png)

| Ansicht | Neuer Aufbau |
| --- | --- |
| Training | Großes silbernes Relief mit gerichteter Beleuchtung, gezielten Linien zum Muskel, Perspektivwahl und Planetary Week am Fuß der Anatomie. Für Beintage zeigt der Ausschnitt den ganzen Körper. Der Text behält den genauen Trainingsplan. |
| Timer | Ein optisches Instrument um die zugängliche Zeitangabe. Vorab berechnete Lichtbahnen, turbulenter Photonenumlauf, optische Tiefenebenen, ringförmiger Zeitfortschritt und runder Startknopf. |
| Dashboard | Das aktuelle Gewicht sitzt im Zentrum des Planeteninstruments. Dauerhaft verfügbare Kennzahlen und Datenaufnahme liegen darunter. Die Messkurve folgt echten Kalenderdaten und Gewichten. |
| Gewicht | Direkte Eingabe innerhalb geneigter Umlaufbahnen, klares Speichern mit Impuls, gemeinsame Data Landscape und chronologische Messzeilen mit Löschfunktion. |

Die Bilder wurden in echten lokalen Browser-Viewports bei 360 × 800, 390 × 844, 430 × 932 und 1440 × 1120 gerendert. Das Video zeigt eine Tagesauswahl, einen echten vorab für die Aufnahme gesetzten Timerzustand, die Berührung der Optik, den Abschluss, die Messpunktauswahl und das Speichern. Gewichtsmessungen im Beleg stammen aus einem temporären Testprofil.

Die unabhängige Sichtprüfung benannte vier Korrekturen. Die Linien enden jetzt direkt auf den zugeordneten Regionen. Der Schalter liegt tiefer, und die Figur hat eine stärkere silberne Kante. Das Raster reicht weiter nach hinten. Gewichtseingabe und Timerhinweis erhielten dunklere Leseflächen. Der zweite gerenderte Stand verwendet den runden Startknopf und lässt mehr Platz für das Messprotokoll. Die Stichprobe prüft die tatsächliche Darstellung. Die ästhetische Abnahme bleibt eine Designentscheidung.

## Arbeitsstand und Dateien

| Bereich | Geändert oder hinzugefügt |
| --- | --- |
| Seitenrahmen | `index.html`, `manifest.webmanifest`, `sw.js`, `src/app.js`, `src/styles/shell.css` |
| Trainingsansicht | `src/training.js`, `src/training.css`, `src/anatomy.js`, neue Reliefs unter `assets/anatomy/` |
| Timer | `src/timer.js`, `src/timer.css`, `src/graphics/engine.js`, `src/graphics/accretion.frag`, `assets/cosmos/plate.webp`, `assets/cosmos/horizon.webp` |
| Messansichten | `src/measurements.js`, `src/measurements.css`, `src/measurements/landscape.js` |
| Typografie | `assets/branding/wordmark.svg`, Orbital Numerals, Space Grotesk und Michroma mit OFL-Lizenzen unter `assets/fonts/` |
| Tests und Reproduktion | Aktualisierter Trainingstest, Generatoren und Prüfwerkzeuge unter `tools/` |
| Dokumentation | README, Design-, Bewegungs-, Shader-, Test-, Performance- und Lizenzdokumentation, Browseraufnahmen unter `docs/screenshots/`, `app-vorschau.png` |

```text
Projekt     .
Screens     docs/screenshots
Video       docs/screenshots/motion-390.webm
Vergleich   docs/screenshots/vorher-nachher.jpg
Start       Start-UEBERMENSCH.cmd
```

Der lokale Stand liegt auf `dev/uebermensch`. Die Sicherung enthält 77 per SHA-256 verglichene Dateien, darunter die vorherigen ungetrackten Quellen und grafischen Assets. Gesamtkosten 0 €. [Tests](TEST-REPORT.md) · [Leistung](PERFORMANCE.md) · [Animation](MOTION-SYSTEM.md) · [Lizenzen](THIRD-PARTY-NOTICES.md)

## Grenzen der Abnahme

Das anatomische Relief ist eine prozedural beleuchtete Oberflächenprojektion mit zwei Ansichten. Die Markierungen beziehen sich auf dafür modellierte Regionen. Zeit, Training und Gewichte wurden in Desktop-Browsern mit mobiler Emulation geprüft. Installation, Bedienung und Bildrate auf echten Smartphones stehen zur Geräteabnahme aus.
