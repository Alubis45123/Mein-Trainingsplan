# ÜBERMENSCH 3.0 – Living Universe

Beim Krafttraining möchte ich auf einen Blick sehen, welche Muskelgruppen heute anstehen und wie lange meine Satzpause noch dauert. Dafür habe ich meinen Wochenplan zu einer mobilen Web-App ausgebaut. Sie zeigt außerdem, wie sich mein Körpergewicht über die Zeit verändert.

**[App direkt ausprobieren](https://alubis45123.github.io/Mein-Trainingsplan/)** · [Video ansehen · 46 Sekunden, ohne Ton](https://alubis45123.github.io/Mein-Trainingsplan/docs/living-preview/motion.webm) · [Technik und Tests](docs/living/README.md)

![Vier Ansichten der App mit markierten Muskelgruppen, Gewichtsverlauf, Pausentimer und Gewichtseingabe](docs/living-preview/ansichten.webp)

*Die Vorschau zeigt Beispieldaten. Beim ersten Start ist der Gewichtsverlauf leer.*

## In einer Minute ausprobieren

1. Im **Training** zwischen Montag und Mittwoch wechseln und die Rückansicht öffnen. Das Anatomiemodell markiert die Muskelgruppen des gewählten Tages. Der feste Wochenplan umfasst fünf Trainingstage und zwei Ruhetage.
2. Im **Timer** eine Pause starten, zum Dashboard wechseln und zurückkehren. Der Countdown läuft weiter. Auch nach dem Neuladen berechnet die App die Restzeit aus der gespeicherten Zielzeit.
3. Unter **Ton & Bewegung** die Animation reduzieren oder die optionalen Klänge ausprobieren. Die Perspektive reagiert auf Berührung und auf Wunsch auf die Neigung des Geräts. Der Countdown selbst bleibt stumm.

## Technische Entscheidungen

Die App besteht aus HTML, CSS und JavaScript-Modulen. GitHub Pages liefert sie ohne Build-Schritt aus. Für die Nutzung sind weder ein Konto noch ein eigener Anwendungsserver erforderlich. Die Oberfläche ist auf Deutsch und Englisch verfügbar.

| Aufgabe | Umsetzung und Einstieg in den Code |
| --- | --- |
| Unregelmäßige Messungen darstellen | Das [Datenmodell](src/measurements/data.js) hält einen Wert pro lokalem Kalendertag. Das [SVG-Diagramm](src/measurements/landscape.js) zeigt die tatsächlichen Zeitabstände. So bleiben längere Messpausen sichtbar. |
| Training auch ohne 3D-Grafik anzeigen | Die [Anatomieansicht](src/graphics/anatomy-scene.js) ordnet dem [Wochenplan](src/plan.js) Muskelregionen zu. Vorab gerenderte Ansichten stehen als Ersatz für WebGL2 bereit. |
| Zeitmessung von der Darstellung trennen | Der [Timer](src/timer.js) verwaltet die Zeit. Ein [GLSL-Shader](src/graphics/accretion.frag) zeichnet die Akkretionsscheibe um das schwarze Loch. |
| Bewegung und Klang steuern | Die [Szene](src/graphics/universe.js) verarbeitet Eingaben und die kalibrierbare Geräteneigung. [Web Audio](src/audio.js) erzeugt die Klänge im Browser. Ton und Neigung sind anfangs ausgeschaltet. |
| Updates offline nutzbar machen | Der [Service Worker](sw.js) hält die App lokal vor. Ein [Browsertest](tests/pwa.browser.mjs) aktualisiert eine ältere Installation und prüft den Neustart ohne Netz. |

Ich habe das Projekt mit KI-Unterstützung bei Umsetzung, Grafik, Tests und Dokumentation weiterentwickelt. Die [Tests zum Trainingsplan](tests/training.test.mjs) vergleichen beide Sprachfassungen direkt mit der ursprünglichen Version im Git-Verlauf.

## Nutzung und Daten

Die App lässt sich in unterstützten Browsern als Progressive Web App (PWA) installieren. Nach dem ersten vollständigen Laden und der Einrichtung des Offline-Speichers funktioniert sie auch ohne Netz. Für ein Update alle offenen App-Fenster und Tabs schließen und die App erneut öffnen.

Gewichte, Sprache, Timer und Einstellungen bleiben im jeweiligen Browserprofil. Es gibt keine Synchronisierung zwischen Geräten. Wer die Websitedaten löscht, kann den Gewichtsverlauf verlieren.

## Qualitätssicherung

Für die öffentliche Fassung bestanden **29 von 29 Tests** mit Node.js und Chromium sowie **4 von 4 ergänzenden Tests** in Microsoft Edge. Die Layoutprüfung umfasst je Browser sieben Bildschirmgrößen, vier Ansichten und zwei Sprachen. Die Tests liefen auf dem Desktop mit simulierten Sensorereignissen. Die Prüfung auf physischen Android-Geräten und iPhones steht noch aus.

[Prüfumfang, Grenzen und Befehle zum Nachtesten](docs/living/README.md)

## Lokal starten

Mit Git und Python 3 lässt sich die App direkt aus dem Repository starten.

```sh
git clone https://github.com/Alubis45123/Mein-Trainingsplan.git
cd Mein-Trainingsplan
python -m http.server 8765 --bind 127.0.0.1
```

Dann [die lokale App öffnen](http://127.0.0.1:8765/). Unter Windows kann auch [Start-UEBERMENSCH.cmd](Start-UEBERMENSCH.cmd) den Server starten. Mit Strg+C lässt er sich beenden.

## Lizenzen

Der Code steht unter der [MIT-Lizenz](LICENSE). Das bearbeitete Anatomiemodell, die daraus gerenderten Bilder und die Anatomie in den Vorschauen stehen unter [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Grundlage sind Fit Mit With, Z-Anatomy und BodyParts3D. Details enthalten die [Modellnachweise](assets/anatomy/atlas/ATTRIBUTION.md) und die [Quellen und Schriftlizenzen](docs/THIRD-PARTY-NOTICES.md).
