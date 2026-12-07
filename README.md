# ÜBERMENSCH

Ich habe ÜBERMENSCH für mein eigenes Krafttraining entwickelt. Die App zeigt mir am Handy die Muskelgruppen für den jeweiligen Trainingstag, misst die Pause zwischen zwei Sätzen und hält meinen Gewichtsverlauf fest. Sie läuft auf Deutsch und Englisch und lässt sich als Progressive Web App (PWA) installieren.

**[Öffentliche App ausprobieren](https://alubis45123.github.io/Mein-Trainingsplan/)** · [Vorschau auf 3.0](#übermensch-30--living-universe) · [Technischer Bericht zur Live-Version](docs/FINAL.md)

## ÜBERMENSCH 3.0 · Living Universe

**Entwicklungsstand vom 7. Dezember 2026.** Die Screenshots und das Video zeigen die lokal getestete Version 3.0. Der Link oben öffnet die aktuell veröffentlichte App.

![ÜBERMENSCH 3.0 mit Trainingsplan, Gewichtsverlauf, Satzpausentimer und Gewichtseingabe](docs/living-preview/ansichten.webp)

[46 Sekunden Motion-Demo ohne Ton](docs/living-preview/motion.webm) · [Screenshot der Ton- und Bewegungseinstellungen](docs/living-preview/einstellungen.webp)

- **Training.** Die sieben Wochentage lassen sich als Planeten auswählen. Ein interaktives 3D-Modell markiert die Muskelgruppen des gewählten Tages.
- **Satzpause.** Ein prozeduraler WebGL2-Shader zeichnet die Akkretionsscheibe um das schwarze Loch. Der Countdown verwendet eine gespeicherte Zielzeit und kann nach einem Ansichtswechsel oder Neuladen weiterlaufen.
- **Gewichtsverlauf.** Ein SVG-Diagramm bildet Kilogramm linear und Messzeitpunkte in echten Tagesabständen ab. Pro Kalendertag gibt es einen Gewichtseintrag.
- **Neu in 3.0.** Planeten, Galaxie und schwarzes Loch bewegen sich auch ohne Eingabe. Berührung und optional die Geräteneigung steuern die Perspektive. Die Neutralposition lässt sich kalibrieren. Für Klang, Bewegung und reduzierte Animationen gibt es eigene Einstellungen.

Die Aufnahme entstand in einem Desktop-Browser mit mobiler Bildschirmgröße, simulierten Sensorereignissen und Testgewichten. Die Testuhr wurde für das Video einmal vorgestellt.

## Technischer Aufbau

HTML, CSS, JavaScript-Module, SVG, WebGL2 und GLSL. Die statische App läuft auf GitHub Pages ohne Build-Schritt. Gewichtsverlauf, Sprache und Timerzustand liegen lokal im jeweiligen Browserprofil. Nach dem ersten Laden stellt ein Service Worker die zwischengespeicherten Ressourcen für die Offline-Nutzung bereit.

| Bereich | Einstieg in den Code der Live-Version |
| --- | --- |
| Navigation und Ansichten | [App-Shell](src/app.js) |
| Wochenplan und Anatomie | [Plan](src/plan.js) · [WebGL2-Rendering](src/graphics/anatomy-scene.js) |
| Countdown und Grafik | [Timerzustand](src/timer.js) · [GLSL-Shader](src/graphics/accretion.frag) |
| Gewichtsdaten und Diagramm | [Datenlogik](src/measurements/data.js) · [Diagramm](src/measurements/landscape.js) |
| Installation und Offline-Betrieb | [PWA-Manifest](manifest.webmanifest) · [Service Worker](sw.js) |

## Qualitätssicherung für 3.0

| Prüfung | Lokales Ergebnis |
| --- | --- |
| Testsuite mit Node.js und Chromium | **29/29 bestanden** |
| Zusätzliche Layout- und Offline-Tests in Microsoft Edge | **4/4 bestanden** |
| Mobiles Layout | **56 Kombinationen je Browser** aus Ansichten, Sprachen und Bildschirmgrößen |
| Offline-Betrieb | **72 Ressourcen** geprüft |
| Bewegungssensoren | Simulierte Freigabe, Kalibrierung und Zeigersteuerung geprüft |
| Versionswechsel | Gewichtseinträge, Sprache und Timerzustand im Testprofil erhalten |
| Trainingsplan | Tage, Muskelgruppen und Übersetzungen mit dem Original abgeglichen |

Die Tests liefen auf dem Desktop. Die Abnahme auf physischen Android- und iOS-Geräten steht aus. Dazu gehören die installierte PWA, Geräteneigung, Haptik und Klang am Smartphone.

## Lokal starten

Den veröffentlichten Quellcode klonen und über HTTP bereitstellen. Unter Windows startet alternativ [Start-UEBERMENSCH.cmd](Start-UEBERMENSCH.cmd) den lokalen Server.

```sh
git clone https://github.com/Alubis45123/Mein-Trainingsplan.git
cd Mein-Trainingsplan
python -m http.server 8765 --bind 127.0.0.1
```

Auf demselben Rechner anschließend `http://127.0.0.1:8765/` im Browser öffnen.

## Lizenzen und Quellen

Der Code steht unter der [MIT-Lizenz](LICENSE). Das bearbeitete Anatomiemodell und seine Darstellungen in Screenshots und Videos stehen unter [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Die [Anatomie-Quellen und Bearbeitungen](assets/anatomy/atlas/ATTRIBUTION.md) und die [Hinweise zu Drittmaterial und Schriftlizenzen](docs/THIRD-PARTY-NOTICES.md) sind im Repository dokumentiert.
