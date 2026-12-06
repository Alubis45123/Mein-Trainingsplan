# ÜBERMENSCH 2.1

> Dieser Meilenstein gehört zur Entwicklungsgeschichte. Der [finale Entwicklungsbericht](FINAL.md) dokumentiert den veröffentlichten App-Stand.

[Lokale App](http://127.0.0.1:8765/) · [Timer](http://127.0.0.1:8765/#timer) · [Vier Ansichten vorher und nachher](screenshots/v21-vorher-nachher.jpg) · [Aufnahme bei 390 × 844](screenshots/motion-2.1-390.webm)

## Umsetzung

| Bereich | Ergebnis |
| --- | --- |
| Timer | Das Instrument enthält bereits im DOM eine Vektorzeichnung und eine eingebettete kleine Aufnahme desselben Shaders. Das hochauflösende Ersatzbild ergänzt sie. WebGL wird nach einem vom Grafiktreiber bestätigten ersten Bild eingeblendet. Der erhaltene Framebuffer verhindert einen neuen leeren Start beim Fortsetzen. Der visuelle Zustand folgt der unabhängigen Uhr. |
| Akkretion | Tiefschwarze Apertur, gebogene Lichtbahnen, nach Radius gestaffelte Strömung, gerichtetes Licht, feines Streulicht und Partikel. Die berechnete Transfergeometrie und die prozedurale Materialschichtung sind eine physikalisch inspirierte Geste des Lichts. |
| Anatomie | Organischer modellierte Konturen und weichere Materialübergänge in beiden Reliefprojektionen. Ein oberer Anker hält die Kopfposition bei Ausschnittswechseln weitgehend stabil. Der Scandurchlauf dauert 315 ms. Die originalen Zielregionen und ihre Texte bleiben zugeordnet. |
| Daten | Das gewählte topografische Profil lässt Zeit und Gewicht in der linearen Vorderfläche. Das blaue Relief ist eine räumliche Projektion derselben verbundenen Messwerte. Beim Speichern bleibt der Pfad erhalten. Nur die geänderte Stelle erhält Licht und einen kurzen Zielimpuls. |
| Instrumente | Gleichbreite metallische Ziffern mit fester Trennzeichenbreite. Pro Tick bewegt sich nur die geänderte Ziffer. Der sichtbare Messbereich folgt gespeicherten Werten und entfällt bei fehlender Spannweite. Die Eingabevalidierung bleibt bei 30–300 kg. |
| Navigation und Kontakt | Dock, Horizont, Sternenschicht und Ansicht antworten in einer gemeinsamen 196-ms-Bewegung. Schnelle Folgen brechen die jeweilige Vorgängerbewegung ab. Der Timer zeigt am echten Kontaktpunkt eine Ausbreitung und verformt dort sein Abtastfeld. |

## Optischer Vergleich

[Alte und neue Timer-Frames](screenshots/v21-framevergleich.jpg) · [Interaktionsübersicht](screenshots/v21-interaktionen.jpg) · [Synchronisierte Ereignisse](screenshots/motion-2.1-timeline.json)

Das alte lokale Video wurde an den gemeldeten Zeiten einzeln dekodiert. Die neue Aufnahme zeigt einen bewusst erschwerten Kaltstart mit zurückgehaltenem Netzposter und Shader. Sichtbare Marker und eingeblendete Zeiten beziehen sich auf die Uhr des Browserdokuments. Der anschließend gestartete 60-Sekunden-Timer läuft in Echtzeit. Gewichte stammen aus einem temporären Testprofil.

[Studie A mit topografischem Profil](screenshots/v21-data-a.png) · [Studie B mit orbitaler Bahn](screenshots/v21-data-b.png)

Beide Studien wurden mit denselben Testmessungen bei 390 × 844 im Browser gerendert. A wurde gewählt, weil die hellen Messwerte entlang der ruhigen Vorderfläche eindeutig bleiben. B stellt konkurrierende Ellipsen hinter dieselben Messpunkte. Nur A ist Teil der App. Die unabhängige Sichtprüfung führte zusätzlich zu einer kompakteren Dashboard-Optik, damit die Detailzeile bei 390 × 844 sichtbar bleibt.

## Prüfstatus und Grenzen

Die Regressionen decken Kaltstart mit künstlicher Verzögerung, Resume ohne Wechsel der Zeichenfläche, Abschluss im selben Frame wie die Statusmeldung, Reduced Motion, Navigation bei mehreren schnellen Klicks und die Erhaltung des Kurvenpfads beim Speichern und Ersetzen ab. [Testbericht](TEST-REPORT.md) · [Performance](PERFORMANCE.md) · [Frameprotokoll](FRAMEPROTOKOLL-2.1.md)

Die Körpervisualisierung bleibt ein stilisiertes Relief mit zwei Projektionen. Sehr kleine oder verdeckte Muskelregionen werden im Text präzisiert. Die grafische Abnahme erfolgte in Desktop-Browsern mit mobilen Viewports. Physische Android- und iPhone-Prüfungen stehen aus. Die gemessenen WebGL-Aufrufe sind Einreichungen an die GPU, keine Messung der tatsächlich präsentierten Display-Frames.

## Lokale Ablage

```text
Projekt     .
Screens     docs/screenshots
Video       docs/screenshots/motion-2.1-390.webm
Vergleich   docs/screenshots/v21-vorher-nachher.jpg
Protokoll   docs/FRAMEPROTOKOLL-2.1.md
Startdatei  Start-UEBERMENSCH.cmd
```

Der vollständige lokale Stand 2.0 umfasst 101 via SHA-256 abgeglichene Dateien. Der Test benutzte eigene Browserkontexte. Der lokale Branch lautet `dev/uebermensch`. Gesamtkosten 0 €. [Dateivergleich](DATEIVERGLEICH-2.1.md) · [Grafik und Shader](SHADER-ENGINE.md) · [Animation](MOTION-SYSTEM.md)
