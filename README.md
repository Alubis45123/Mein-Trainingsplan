# ÜBERMENSCH

**Trainingssystem · Human Performance System**

Eine lokale, zweisprachige Trainings-PWA für den Einsatz zwischen zwei Sätzen. Die Wochenansicht beleuchtet die vorgesehenen Muskelgruppen auf einem interaktiven 3D-Muskelmodell. Der Countdown sitzt im Zentrum eines prozeduralen Gravitationsinstruments. Dashboard und Gewichtserfassung teilen sich eine maßstabstreue Messreihe vor einem räumlichen Referenzraster.

![Vier mobile Ansichten der laufenden PWA](app-vorschau.png)

Die Portfolio-Aufnahmen stammen aus einem isolierten Desktop-Browser. Die sichtbaren Gewichte sind synthetische Testeinträge. Eine frische Installation startet mit einer leeren Gewichtshistorie. [Einzelaufnahmen](docs/screenshots/) · [Motion-Aufnahme bei 390 × 844](docs/screenshots/motion-final-390.webm) · [Entwicklungsbericht](docs/FINAL.md)

## Lokal starten

Unter Windows im Projektordner **Start-UEBERMENSCH.cmd** ausführen. Alternativ in PowerShell starten.

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

[Lokale Vorschau öffnen](http://127.0.0.1:8765/). Mit Strg+C endet ein manuell gestarteter Server. Die statischen Dateien sind direkt lauffähig. ES-Module und Service Worker benötigen einen HTTP-Origin. Die App verwendet relative Pfade und funktioniert auch unter `/Mein-Trainingsplan/`.

## Vier Ansichten

| Ansicht | Aufgabe |
| --- | --- |
| Training | Den heutigen Schwerpunkt finden, zwischen den sieben Tagen wechseln und die hinterlegten Gruppen und Bereiche mit der anatomischen Darstellung vergleichen. Samstag und Sonntag sind Regenerationstage. |
| Dashboard | Letztes Gewicht, Differenz zum ersten Eintrag, Anzahl und Datum der letzten Messung ablesen. Eine Berührung oder die Schaltflächen wählen historische Messpunkte. |
| Timer | 60, 90, 120 oder 180 Sekunden wählen, starten, pausieren, fortsetzen und zurücksetzen. Die Restzeit folgt der gespeicherten Zielzeit, auch nach einem Wechsel der Ansicht. |
| Gewicht | 30 bis 300 kg mit Punkt oder Komma eingeben. Ein erneuter Eintrag am selben lokalen Kalendertag aktualisiert die Tagesmessung. Historie, Löschung und die bisherigen Ernährungsrichtwerte bleiben erreichbar. |

## Daten und Offline-Betrieb

Die bestehenden Schlüssel `gym-gewicht-v1`, `gym-timer-v1` und `gym-language-v1` bleiben gültig. Die App startet ohne Anmeldung. Gewichte und Timerzustand liegen im Browserprofil des jeweiligen Origins. Eine lokale Vorschau hat ihren eigenen Speicher. Browserdaten zu löschen kann die Historie entfernen.

Nach dem ersten vollständigen Laden speichert der Service Worker auch die Fonts, Anatomiegrafik und Timer-Grafik für weitere Offline-Starts. Bei einem Update können geöffnete Ansichten ihre Cache-Version beibehalten, bis alle zugehörigen Fenster geschlossen sind. Auf dem Smartphone erfolgt die Installation über das Browsermenü bzw. unter iOS über das Teilen-Menü. Installation und Service Worker auf einem anderen Gerät erfordern einen sicheren Ursprung.

### Prüfung auf einem eigenen Smartphone

Die Standardvorschau ist an Loopback gebunden. Für einen reinen Layouttest im eigenen vertrauenswürdigen WLAN kann der Betreiber den Server selbst mit `python -m http.server 8766 --bind <eigene-LAN-IP>` starten und die LAN-IP mit Port 8766 auf dem Gerät aufrufen. Normales LAN-HTTP reicht für die Abnahme von Service Worker und Installation nicht aus. Dafür eine selbst eingerichtete und vom Gerät als vertrauenswürdig erkannte HTTPS-Testadresse verwenden. Nach dem Test den Server beenden. Im Entwicklungsauftrag wurde kein Netzwerkzugang nach außen eingerichtet.

## Gestaltung und Technik

Vanilla-ES-Module, CSS, SVG, WebGL und ein Service Worker. Die Lokalversion verwendet eine gezeichnete Wortmarke, eigene gleichbreite Instrumentenziffern und lokal eingebundenes Space Grotesk und Michroma. Das Rendering des Timers folgt der Sichtbarkeit und der verfügbaren Grafikleistung. Für reduzierte Bewegung und fehlendes WebGL ist eine ruhige Darstellung vorgesehen. Berechnungen, Eingaben, Navigation und Countdown sind von der Grafik getrennt.

Die App nutzt native Bedienelemente, lesbare Zahlen als Text, sichtbaren Tastaturfokus und zweisprachige Statusmeldungen. Signalton und Hintergrundausführung hängen vom Browser und vom Zustand des Geräts ab. [Design](docs/DESIGN.md) · [Bewegung](docs/MOTION-SYSTEM.md) · [Shader](docs/SHADER-ENGINE.md) · [Architektur](docs/ARCHITECTURE.md)

## Entwicklung und Qualität

Die bestehende lokale Testumgebung nutzt Node und Playwright. Die genauen reproduzierbaren Testbefehle und die Grenzen der Geräteprüfung stehen im [Entwicklungsbericht](docs/FINAL.md). Nach jeder Änderung an Laufzeitdateien das Cache-Inventar aktualisieren.

```powershell
node tools/update-offline.mjs
node tools/update-offline.mjs --check
```

[Performance-Messung](docs/PERFORMANCE.md) · [Lizenzen und verwendete Skills](docs/THIRD-PARTY-NOTICES.md) · [MIT-Lizenz](LICENSE)
