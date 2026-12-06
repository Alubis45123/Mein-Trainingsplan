# Bewegungsabläufe in ÜBERMENSCH 2.1

> **Historisches Dokument.** Entwicklungsstand 2.1. Der [finale Entwicklungsbericht](FINAL.md) dokumentiert den veröffentlichten App-Stand und die zugehörigen Prüfungen.

Die folgende Tabelle beschreibt die in der lokalen App vorhandenen Sequenzen. Die Aufnahme der laufenden App stammt aus Chromium bei 390 × 844. [Interaktionsaufnahme](screenshots/motion-2.1-390.webm)

| Ablauf | Bewegung und Zustand |
| --- | --- |
| Gravitational Warp | Sterne, Horizont, Inhalt und Lichtbogen bewegen sich abgestimmt in 196 ms. Bei schnellen Wechseln ersetzt die neue Bewegung die vorherige. |
| Living Star | Der Begleitstern im Timer hat einen prozeduralen Konvektionskern, eine Korona und eine helle Lichtkante. Im laufenden Timer teilt er die Zeitbasis der Materie. |
| Black Hole Engine | Vorberechnete gebogene Lichtbahnen führen durch ein zeitabhängiges Plasmamaterial. Radiale Geschwindigkeit, Turbulenz, Glanzspitzen und gerichtete Emission lassen die Vorderkante anders laufen als die hintere. |
| Anatomical Scan | Die Scanfläche läuft in 315 ms über das Metallrelief. Die Beleuchtung folgt dem Durchlauf. Der Ausschnitt wechselt um einen oberen Anker zwischen fokussiertem Oberkörper und Ganzkörper. |
| Touch Gravity | Im Timer verschiebt eine Berührung lokal die Abtastkoordinaten und startet einen 460 ms langen Lichtimpuls am Kontaktpunkt. In der Trainingsansicht kippt die Reliefebene leicht zum Kontaktpunkt. Beim Chart wählt die Berührung einen existierenden Messpunkt. |
| Orbital Mechanics | Ring und Licht zeigen die verbleibende Zeit. Die Dashboardellipse hat beim Öffnen einen kurzen Lauf der gestrichelten Vorderkante. |
| Quantum Shockwave | Start und Fortsetzen verdichten die Kosmoskoordinaten kurz. Abschluss erzeugt eine getrennte expandierende Welle. Die Gewichtsspeicherung löst einen kurzen elliptischen Impuls aus. |
| Data Awakening | Die Datenlinie bleibt beim Aktualisieren sichtbar. Nur benachbarte Segmente am tatsächlich geänderten Punkt und der Zielring leuchten kurz auf. |
| Planetary Week | Der ausgewählte Tag hebt sich durch einen silber-goldenen Terminator ab. Die Positionswahl erfolgt sofort, der Planet dreht bei der Auswahl kurz in die neue Beleuchtung. |
| Morphing Navigation | Eine Leuchtspur setzt sich unter dem aktiven Ziel ab. SVG-Motive öffnen ihre aktiven Teilformen mit einer kleinen Drehung oder Streckung. |

Der Countdown folgt der absoluten Zielzeit. Eine Pause hält den Materialfluss an. Bei verstecktem Dokument oder ausgeblendeter Zeichenfläche endet die WebGL-Schleife. Reduzierte Bewegung verwendet die statische Optik und schaltet Interaktionsanimationen aus. Bedienelemente, Status und Messwerte bleiben erreichbar.
