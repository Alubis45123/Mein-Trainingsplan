<a href="https://alubis45123.github.io/Mein-Trainingsplan/">
  <picture>
    <source media="(max-width: 600px)" srcset="docs/portfolio/mobile-preview.png">
    <img src="docs/portfolio/social-preview.png" width="100%" alt="ÜBERMENSCH – Living Universe öffnen. Der Dienstagsplan zeigt Rücken und Bizeps, der Satzpausentimer steht auf 90 Sekunden.">
  </picture>
</a>

**[App öffnen](https://alubis45123.github.io/Mein-Trainingsplan/)** · [Kurzfilm](https://alubis45123.github.io/Mein-Trainingsplan/docs/living-preview/enter-your-universe.mp4) · [Handy-Demo](https://alubis45123.github.io/Mein-Trainingsplan/docs/living-preview/uebermensch-demo.mp4) · [Installation](#installation) · [Technik und Tests](#technik-und-tests)

**ÜBERMENSCH – Living Universe** ist eine installierbare Web-App für Krafttraining. Jeder Planet steht für einen Wochentag. Tippst du auf Dienstag, zeigt dir das 3D-Modell die beanspruchten Rücken- und Armmuskeln. Zwischen den Sätzen zählt ein Ring um ein schwarzes Loch die Sekunden bis zum nächsten Satz.

Die App funktioniert ohne Konto und nach der ersten Einrichtung auch offline. Deine Gewichtsdaten bleiben im verwendeten Browserprofil.

[![Kurzfilm Enter Your Universe abspielen. Die leuchtende Scheibe eines schwarzen Lochs wird zum Pausentimer.](docs/portfolio/film-cover.webp)](https://alubis45123.github.io/Mein-Trainingsplan/docs/living-preview/enter-your-universe.mp4)

**[Enter Your Universe](https://alubis45123.github.io/Mein-Trainingsplan/docs/living-preview/enter-your-universe.mp4)** verbindet echte App-Aufnahmen mit einem inszenierten Raumflug (64 Sekunden, Full HD mit Ton). Die **[Handyaufnahme](https://alubis45123.github.io/Mein-Trainingsplan/docs/living-preview/uebermensch-demo.mp4)** zeigt die Bedienung direkt auf dem Smartphone (42 Sekunden).

## App-Vorschau

<p>
  <a href="docs/living/training.png"><img src="docs/living/training.png" width="32%" alt="Trainingsplan mit markierter Schulter und Brust"></a>
  <a href="docs/living/timer.png"><img src="docs/living/timer.png" width="32%" alt="Satzpause mit Countdown und vier Zeitvorgaben"></a>
  <a href="docs/living/dashboard.png"><img src="docs/living/dashboard.png" width="32%" alt="Dashboard mit aktuellem Gewicht und Verlauf aus sechs Beispielmessungen"></a>
</p>

- **[Training](docs/living/training.png)** · Fünf Trainingstage und zwei Ruhetage. Vorder- und Rückansicht zeigen, welche Muskelgruppen am gewählten Tag im Fokus stehen.
- **[Satzpause](docs/living/timer.png)** · Der Countdown läuft beim Wechsel der Ansicht weiter. Nach dem Neuladen berechnet die App die Restzeit aus der gespeicherten Zielzeit.
- **[Gewichtsverlauf](docs/living/weight.png)** · Pro Tag lässt sich ein Gewicht eintragen. Im [Dashboard](docs/living/dashboard.png) zeigen die Abstände der Messpunkte, wie viel Zeit zwischen zwei Einträgen liegt.

Die Abbildungen zeigen Beispieldaten. Beim ersten Start ist der Gewichtsverlauf leer. Unter [Ton und Bewegung](docs/living/settings.png) kannst du die Animationen reduzieren und die standardmäßig ausgeschalteten Klänge aktivieren.

## Installation

Öffne die [App](https://alubis45123.github.io/Mein-Trainingsplan/) einmal mit Internetverbindung und warte, bis sie vollständig geladen ist. Die Installation ist kostenlos und optional.

| Gerät | Im Browser installieren |
| --- | --- |
| iPhone · Safari | Teilen → Zum Home-Bildschirm → ggf. „Als Web-App öffnen“ aktivieren → Hinzufügen |
| Android · Chrome | Menü (⋮) → App installieren bzw. Zum Startbildschirm hinzufügen |
| Windows · Chrome oder Edge | Installationssymbol in der Adressleiste wählen oder die App über das Browsermenü installieren |

**Lokale Daten** · Die App speichert Gewichte, Sprache, Einstellungen und Timer im jeweiligen Browserprofil. Sie hat keinen eigenen Anwendungsserver. Wenn du die Websitedaten löschst, können deine Einträge verloren gehen.

## Technik und Tests

Die Oberfläche besteht aus HTML, CSS und JavaScript-Modulen. Die App unterstützt Deutsch und Englisch und lässt sich ohne Build-Schritt starten.

| Bereich | Umsetzung |
| --- | --- |
| [Wochenplan](src/plan.js) und [Navigation](src/graphics/universe.js) | Canvas 2D zeichnet Planeten und Sterne. Die Navigation funktioniert per Berührung oder Maus. Optional reagiert die Szene auf die Neigung des Geräts. |
| [3D-Anatomie](src/graphics/anatomy-scene.js) | WebGL2 hebt die Muskelregionen des Tages hervor. Ohne WebGL2 erscheinen vorab gerenderte Ansichten. |
| [Timer](src/timer.js) und [Grafik](src/graphics/accretion.frag) | Der Timer arbeitet mit einer Zielzeit. Ein GLSL-Shader zeichnet die Akkretionsscheibe. |
| [Messwerte](src/measurements/data.js) und [Diagramm](src/measurements/landscape.js) | Das Datenmodell ordnet die Werte nach lokalem Datum. SVG bildet die Zeitachse ab. |
| [Offline-Betrieb](sw.js) und [Installation](manifest.webmanifest) | Der Service Worker hält die App-Dateien in Cache Storage vor. GitHub Pages liefert die statischen Dateien aus. |
| [Klang](src/audio.js) | Web Audio erzeugt die Umgebungsgeräusche und kurzen Rückmeldungen direkt im Browser. |

**Dokumentierter Teststand vom 9. Dezember 2026** · 29 von 29 Tests mit Node.js und Chromium sowie 4 von 4 ergänzende Tests in Edge bestanden. Geprüft wurden unter anderem responsive Layouts, Offline-Start, Updates mit vorhandenen Daten und simulierte Sensorereignisse. Die [Tests zum Wochenplan](tests/training.test.mjs) vergleichen beide Sprachfassungen mit dem ursprünglichen Plan im Git-Verlauf.

Auf physischen iPhones und Android-Geräten stehen unter anderem Installation, Offline-Start, Sensorfreigaben, Haptik und Laufzeitverhalten noch aus.

[Technische Dokumentation](docs/living/README.md) · [Tests wiederholen](docs/living/README.md#tests-wiederholen)

### Lokal starten

```sh
git clone https://github.com/Alubis45123/Mein-Trainingsplan.git
cd Mein-Trainingsplan
python -m http.server 8765 --bind 127.0.0.1
```

[Lokale App öffnen](http://127.0.0.1:8765/). Unter Windows steht auch [Start-UEBERMENSCH.cmd](Start-UEBERMENSCH.cmd) zur Verfügung.

## Mitwirkung und Lizenzen

Ich habe die App mit KI-Unterstützung bei Umsetzung, Grafik, Tests und Dokumentation weiterentwickelt. Das Titelbild kombiniert echte App-Ansichten mit einem KI-generierten Hintergrund.

Der Code steht unter der [MIT-Lizenz](LICENSE). Das bearbeitete Modell und die Anatomieanteile in Bildern und Film stehen unter [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Die [Modellnachweise](assets/anatomy/atlas/ATTRIBUTION.md) nennen Fit Mit With, Z-Anatomy und BodyParts3D und dokumentieren die Bearbeitung.

[Filmquellen und Lizenzen](docs/THIRD-PARTY-NOTICES.md#kurzfilm-enter-your-universe) · [Schriften und weitere Quellen](docs/THIRD-PARTY-NOTICES.md)
