# Architektur und Zustände

> **Historisches Dokument.** Entwicklungsstand vor der finalen WebGL2-Anatomie. Der [finale Entwicklungsbericht](FINAL.md) dokumentiert den veröffentlichten App-Stand und die zugehörigen Prüfungen.

Die App wird direkt aus statischen Dateien ausgeliefert. Der bestehende Startpfad und die lokalen Schlüssel bleiben kompatibel. Es gibt keinen Server für Trainingsdaten.

| Bereich | Verantwortung |
| --- | --- |
| `index.html`, `src/app.js`, `src/styles/shell.css` | Rahmen, Datum, Sprache, vier Hash-Ziele, Zurücknavigation und gemeinsame Bewegung. Der Wechsel räumt die alte Ansicht auf. |
| `src/plan.js`, `src/training.js`, `src/anatomy.js` | Zweisprachige Woche, lokaler Tageswechsel, Vorder- und Rückprojektion. Die Reliefbilder sind aus Höhenfeldern der Anatomiekonturen und mehreren gerichteten Lichtern abgeleitet. Sichtbare Zielregionen sitzen als SVG-Markierungen darüber. Bei verdeckten oder sehr kleinen Regionen bleibt die Textbeschreibung maßgeblich. Der Text behält die genaue Unterteilung bei. |
| `src/timer.js` | Uhr, Terminplanung, Wiederherstellung, Web Audio, Status und Bedienelemente. Der Uhrdienst lebt über den Ansichtswechsel hinaus. |
| `src/graphics/` | Lazy geladenes WebGL2, Material, Größenanpassung und Rückfallbild. |
| `src/measurements.js` und `src/measurements/` | Eingabe, Verlauf, Bestätigung, Auswertung, Datenzugriff, Geometrie und wiederverwendete SVG-Zeichnung. |
| `sw.js`, `manifest.webmanifest` | Installation, Start unter relativen Pfaden, Offline-Bestand und Versionswechsel. |

## Lokale Verträge

- `gym-language-v1` enthält `de` oder `en`. Deutsch ist die Ausgangssprache. Die Ansichten wählen ihre Texte direkt aus den jeweiligen Sprachdaten.
- `gym-gewicht-v1` ist ein JSON-Array aus `{d,w}`. Das Datum bezeichnet den lokalen Kalendertag im Format YYYY-MM-DD. Nur eine bewusste Speicherung ersetzt den Eintrag desselben Tages. Andere Tage bleiben erhalten. Zur Anzeige werden gültige Einträge chronologisch sortiert. Vor einer Änderung wird der aktuelle Speicher erneut gelesen. Browser mit Web Locks serialisieren konkurrierende Änderungen. Ein unlesbares Array blockiert das Schreiben.
- `gym-timer-v1` behält `duration`, `remaining`, `end` und `running`. Das optionale `pausedMs` erhält Sekundenbruchteile einer neuen Pause. Frühere Pausen mit ganzzahligen Sekunden bleiben lesbar. Der aktive Countdown verwendet die absolute Zielzeit in Millisekunden und rundet die sichtbare Restzeit auf. Bei Rückkehr wird die Differenz zur Systemzeit neu bestimmt. Änderungen der Systemuhr wirken sich entsprechend aus.
- Den Abschluss beansprucht der Uhrdienst nach erneutem Lesen des gespeicherten Zustands. Web Locks koordinieren konkurrierende Fenster, sofern verfügbar. Ohne Web Locks ist die Absicherung bei exakt zeitgleichen Schreibvorgängen schwächer. Der Ton hängt von freigegebenem Audio und einem aktiven Dokument ab.

## Messgrafik

Die horizontale Position basiert auf Kalendertagen mit einheitlichem UTC-Bezug für die Abstände. Dadurch bleiben auch Tage über einen Sommerzeitwechsel gleich breit. Die Vertikale ist linear in Kilogramm. Die Tiefenlinien liegen unter der Messebene. Ein einzelner Eintrag ergibt einen Punkt, mehrere Einträge verbinden sich in Zeitfolge. Berühren, Ziehen und Schrittbuttons wählen vorhandene Messungen aus. Die Ernährungsangaben übernehmen die ursprüngliche Berechnung mit dem auf ganze Gramm gerundeten Produkt aus Gewicht und 1,8 für Protein und 3 bis 5 g Kreatin täglich als allgemeine Richtwerte.

## Pflege

Nach Änderungen an ausgelieferten Dateien aktualisiert `node tools/update-offline.mjs` das Inventar und dessen Inhaltskennung. Der Schalter `--check` prüft auf Abweichungen. Der Worker installiert eine eigene Version pro Scope. Er wartet auf das Schließen alter Clients, bevor er frühere eigene Versionen aufräumt. Beim Übergang aus der ursprünglichen App wird deren Cache nur bei passendem URL-Bestand entfernt. Der Test verwendet dafür die echte frühere HTML- und Worker-Version aus Git.

Der Sternenhintergrund und die statische Planetenatmosphäre benötigen keinen WebGL-Kontext. Den einzelnen WebGL-Kontext erhält der laufende Timer. Die Quellen für Wortmarke und Icon sind SVG. `tools/make-icons.mjs` rastert das Icon, `tools/make-digits.py` baut mit fontTools die Instrumentenziffern und `tools/make-sky.py` berechnet mit NumPy und Pillow die Woche und die Sternentafel. Die statischen Ausgaben liegen dem Projekt bei.
