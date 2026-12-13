# ÜBERMENSCH – Living Universe 🌌

Eine mobile Progressive Web App für Krafttraining. Interaktive 3D-Anatomie zeigt die Muskelgruppen des Tagesplans. Ein Satzpausentimer und ein lokaler Gewichtsverlauf ergänzen den Wochenplan.

**[Live-Demo öffnen](https://alubis45123.github.io/Mein-Trainingsplan/)** · [Technik und Tests](docs/living/README.md)

## Enter Your Universe · Kurzfilm

Sieben Planeten, eine Trainingswoche. Die Kamera taucht durch das Smartphone-Display in den Wochenplan ein. Am Ende des Flugs verwandelt sich ein schwarzes Loch in den Satzpausentimer der App.

**[▶ Film abspielen · 64 Sekunden · Full HD mit Ton](https://alubis45123.github.io/Mein-Trainingsplan/docs/living-preview/enter-your-universe.mp4)**

[![Kurzfilm abspielen. Sieben Planeten vor dem Band der Milchstraße.](docs/living-preview/enter-your-universe.webp)](https://alubis45123.github.io/Mein-Trainingsplan/docs/living-preview/enter-your-universe.mp4)

Der Film verbindet echte App-Aufnahmen mit digital inszenierten Szenen. Der Gewichtsverlauf zeigt Beispieldaten. [Filmquellen und Lizenzen](docs/THIRD-PARTY-NOTICES.md#kurzfilm-enter-your-universe)

**[App in Aktion · 42 Sekunden Handyaufnahme mit Ton](https://alubis45123.github.io/Mein-Trainingsplan/docs/living-preview/uebermensch-demo.mp4)** · Interaktive Anatomie, Gewichtsverlauf und Satzpausentimer.

## App installieren

ÜBERMENSCH lässt sich kostenlos direkt aus dem Browser installieren. Kein App Store, kein Download des Quellcodes und kein Benutzerkonto erforderlich.

**[App öffnen und installieren](https://alubis45123.github.io/Mein-Trainingsplan/)**

| Gerät | Installation |
| --- | --- |
| iPhone · Safari | Teilen → Zum Home-Bildschirm → ggf. „Als Web-App öffnen“ aktivieren → Hinzufügen. |
| Android · Chrome | Menü (⋮) → App installieren bzw. Installieren und Verknüpfung erstellen → Installieren. |
| Windows · Chrome / Edge | Installationssymbol in der Adressleiste wählen oder im Browsermenü die Website als App installieren. |

Anschließend lässt sich ÜBERMENSCH über das App-Symbol starten. Nach dem ersten vollständigen Laden und Einrichten des Offline-Caches funktioniert die App auch ohne Internet. Die Menübezeichnungen können je nach Browser und Version abweichen.

## App-Vorschau

![Drei Ansichten von ÜBERMENSCH 3.0 auf hellem Hintergrund: Trainingsplan mit markierten Muskeln, Satzpausentimer und Dashboard mit Gewichtsverlauf](docs/portfolio/social-preview.png)

[Training](docs/living/training.png) · [Dashboard](docs/living/dashboard.png) · [Satzpausentimer](docs/living/timer.png) · [Gewichtsverlauf](docs/living/weight.png) · [Ton und Bewegung](docs/living/settings.png)

Die Screenshots zeigen die echte App mit Beispieldaten. Beim ersten Start ist der Gewichtsverlauf leer.

- **Trainingswoche.** Sieben Planeten öffnen den jeweiligen Tag. Das Anatomiemodell markiert die beanspruchten Muskelgruppen in Vorder- und Rückansicht.
- **Satzpause.** Der Countdown läuft beim Wechsel der Ansicht weiter. Nach dem Neuladen berechnet die App die Restzeit aus der gespeicherten Zielzeit.
- **Gewichtsverlauf.** Ein SVG-Diagramm bildet die tatsächlichen Zeitabstände zwischen Messungen ab. Pro lokalem Kalendertag speichert die App einen Wert.

## Tech-Stack

| Bereich | Umsetzung |
| --- | --- |
| Oberfläche | HTML, CSS, JavaScript-Module und SVG. Die App ist für Mobilgeräte ausgelegt und auf Deutsch und Englisch verfügbar. |
| Grafik und Klang | Canvas 2D für Planetenszene und Sternenhintergrund. WebGL2 und GLSL für Anatomie und animierten Timer. Web Audio erzeugt optionale Klänge im Browser. |
| Progressive Web App | Web App Manifest, Service Worker und Cache Storage. GitHub Pages liefert die App direkt aus dem Repository aus. |
| Qualitätssicherung | Node.js-Test-Runner und Playwright mit Chromium und Microsoft Edge. |

## Architektur

| Baustein | Technische Entscheidung |
| --- | --- |
| [Oberfläche](src/app.js) und [Wochenplan](src/plan.js) | Die Oberfläche verwaltet Navigation und Sprache. Der Wochenplan liefert die Daten für beide Sprachfassungen. |
| [Anatomie](src/graphics/anatomy-scene.js) und [Planetenszene](src/graphics/universe.js) | Die Anatomie ordnet dem Trainingsplan renderbare Muskelregionen zu. Bei fehlendem WebGL2 stehen vorab gerenderte Anatomieansichten zur Verfügung. Die Planetenszene unterstützt Berührung, optionale Geräteneigung und reduzierte Bewegung. |
| [Timer](src/timer.js) und [GLSL-Shader](src/graphics/accretion.frag) | Der Timer berechnet die Restzeit aus einer Zielzeit. Ein separater Shader rendert die Akkretionsscheibe. |
| [Gewichtsdaten](src/measurements/data.js) und [Diagramm](src/measurements/landscape.js) | Das Datenmodell organisiert Messwerte nach lokalem Datum. Das SVG-Diagramm positioniert die Werte auf einer Zeitachse. |
| [Service Worker](sw.js) und [Manifest](manifest.webmanifest) | Der Service Worker hält Laufzeitdateien lokal vor. Das Manifest ermöglicht die Installation in unterstützten Browsern. |

Ich habe das Projekt mit KI-Unterstützung bei Umsetzung, Grafik, Tests und Dokumentation weiterentwickelt. Die [Tests zum Trainingsplan](tests/training.test.mjs) vergleichen beide Sprachfassungen mit dem ursprünglichen Plan im Git-Verlauf.

## Qualitätssicherung

Für die öffentliche Fassung wurden **29 von 29 Tests mit Node.js und Chromium** sowie **4 von 4 ergänzende Tests in Microsoft Edge** dokumentiert. Die Desktop-Tests prüfen unter anderem responsive Layouts, Offline-Start, Updates mit vorhandenen Daten und simulierte Sensorereignisse.

**Geräteprüfung offen.** Installation, Offline-Start, reale Sensorfreigaben, Haptik und Laufzeitverhalten auf physischen Android-Geräten und iPhones stehen noch aus.

[Prüfumfang und Befehle zum Nachtesten](docs/living/README.md#tests-wiederholen)

## Lokal starten

Mit Git und Python 3 lässt sich die App ohne Build-Schritt starten.

```sh
git clone https://github.com/Alubis45123/Mein-Trainingsplan.git
cd Mein-Trainingsplan
python -m http.server 8765 --bind 127.0.0.1
```

[Lokale App öffnen](http://127.0.0.1:8765/). Unter Windows steht auch [Start-UEBERMENSCH.cmd](Start-UEBERMENSCH.cmd) zur Verfügung.

## Datenschutz und Offline-Nutzung

Gewichte, Sprache, Pausentimer und Einstellungen bleiben im jeweiligen Browserprofil. Die App verwendet keinen eigenen Anwendungsserver und benötigt kein Konto. GitHub Pages liefert die Dateien aus. Wer die Websitedaten löscht, kann den Gewichtsverlauf verlieren.

Nach dem ersten vollständigen Laden und dem Einrichten des Offline-Caches lässt sich die App auch ohne Internetverbindung starten. Ton und Geräteneigung sind beim ersten Start ausgeschaltet. Die öffentliche App erzeugt ihre Klänge synthetisch über [Web Audio](src/audio.js).

## Lizenzen

Der Code steht unter der [MIT-Lizenz](LICENSE). Das bearbeitete Anatomiemodell, seine gerenderten Ansichten und der Anatomieanteil in den Projektvorschauen stehen unter [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Die [Modellnachweise](assets/anatomy/atlas/ATTRIBUTION.md) nennen Fit Mit With, Z-Anatomy und BodyParts3D und dokumentieren die Bearbeitung. Die [Drittanbieterhinweise](docs/THIRD-PARTY-NOTICES.md) enthalten die Schriftlizenzen und weitere Quellen.
