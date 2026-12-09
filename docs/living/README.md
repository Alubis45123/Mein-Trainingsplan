# ÜBERMENSCH 3.0 – Technik und Tests

[Zur Projektübersicht](../../README.md) · [App öffnen](https://alubis45123.github.io/Mein-Trainingsplan/) · [Alle vier Ansichten in voller Auflösung](views.png)

## Was sich mit Living Universe ändert

Die sieben Planeten dienen als Tagesauswahl. Sterne, Nebel, Galaxie und der Ring um das schwarze Loch bewegen sich auch ohne Eingabe. Unter [Ton & Bewegung](settings.png) lassen sich Intensität, Umgebung und einzelne Klänge einstellen. Wer die Bewegung reduziert, kann weiterhin zwischen den Tagen wechseln und die Messwerte ablesen.

Die [Steuerung](../../src/graphics/universe.js) kann die Perspektive an der Geräteneigung ausrichten. Nach der Freigabe lässt sich die aktuelle Haltung als Neutralposition festlegen. Fehlen Sensordaten, bleibt die Bedienung per Finger oder Maus möglich.

Die öffentliche Version erzeugt ihre Umgebungsklänge und kurzen Rückmeldungen über [Web Audio](../../src/audio.js). Vier Aufnahmen aus der lokalen Entwicklung und die daraus entstandenen Tonbeispiele sind wegen ungeklärter Weitergaberechte ausgeschlossen. Die Klänge unterscheiden sich daher von der lokalen Fassung. Der Ton startet ausgeschaltet. Nach einem Wechsel in den Hintergrund kann ein erneutes Antippen von „Ton fortsetzen“ nötig sein. Der Timer gibt beim Ablauf kein Tonsignal aus.

## Ansichten und Aufnahme

[Training](training.png) · [Dashboard](dashboard.png) · [Satzpause](timer.png) · [Gewicht](weight.png) · [Videodemo (42 Sekunden mit Ton)](https://alubis45123.github.io/Mein-Trainingsplan/docs/living-preview/uebermensch-demo.mp4)

Die Videodemo ist eine Aufnahme direkt vom Smartphone. Die Screenshots stammen aus der lokalen Entwicklung von 3.0. Das [Aufnahmeskript für die Entwicklung](../../tools/living-preview.mjs) verwendet ein isoliertes Browserprofil mit Testgewichten, simuliert Neigung und stellt die Testuhr einmal vor, um das Ende der Satzpause zu zeigen. Für die Anatomiedarstellungen gelten die [Modellnachweise](../../assets/anatomy/atlas/ATTRIBUTION.md) und CC BY-SA 4.0.

## Prüfung der öffentlichen Fassung

Am 9. Dezember 2026 unter Windows mit Node.js 26.13.1 und Playwright 1.64.1 geprüft.

| Prüfung | Ergebnis |
| --- | --- |
| Vollständiger Lauf mit Node.js und Chromium | 29 von 29 bestanden |
| Ergänzende Layout- und PWA-Tests in Edge | 4 von 4 bestanden |
| [Layout](../../tests/mobile.browser.mjs) | Je Browser 56 Kombinationen aus sieben Fenstergrößen, zwei Sprachen und vier Ansichten |
| [Update und Offline-Start](../../tests/pwa.browser.mjs) | 68 Ressourcen unter dem Projektpfad. Gewichtsdaten, Sprache und pausierter Timer blieben beim Wechsel von [der Vorgängerversion](https://github.com/Alubis45123/Mein-Trainingsplan/commit/c60169dd4db6e740a006bc569040ec8269d0b138) erhalten. Auch offline lieferte die Tonerzeugung ein messbares Signal. |
| [Eingabe und Klang](../../tests/living.browser.mjs) | Simulierte Sensorfreigabe und Ablehnung, Kalibrierung, reduzierte Bewegung, Vorschau, Stummschalten und Hintergrundwechsel |
| [Wochenplan](../../tests/training.test.mjs) | Reihenfolge, Muskelgruppen und Übersetzungen mit dem ursprünglichen Plan verglichen |

Die frühere Angabe von 72 Offline-Dateien bezog sich auf die lokale Fassung mit vier MP3-Dateien. Der [frühere Abschlussbericht](../FINAL.md) dokumentiert den Stand vor Living Universe.

**Noch offen** sind Tests auf echten Android-Geräten und iPhones. Dazu gehören die Installation, der Neustart im Flugmodus, reale Sensorfreigaben, Haptik, Klang über den Telefonlautsprecher, Bildrate und Akkuverbrauch.

## Tests wiederholen

Im Projektordner mit vollständiger Git-Historie ausführen. Die Update-Tests lesen ältere Dateien direkt aus Git. Node.js und Playwright werden nur für die Entwicklung benötigt.

```sh
npm install --no-save --no-package-lock playwright@1.64.1
npx playwright install chromium
node tests/baseline.mjs
node tools/update-offline.mjs --check
node --test --test-concurrency=2 "tests/*.test.mjs" "tests/*.browser.mjs"
```

Für den zweiten Lauf die Umgebungsvariable `BROWSER_PATH` auf die installierte Edge-Programmdatei setzen und anschließend diesen Befehl ausführen.

```sh
node --test --test-concurrency=1 tests/mobile.browser.mjs tests/pwa.browser.mjs
```

Bei einer externen Playwright-Installation kann `PLAYWRIGHT_MODULE` auf das Modul verweisen. Nach Änderungen an ausgelieferten Dateien erzeugt `node tools/update-offline.mjs` die Dateiliste und die Versionskennung im Service Worker neu.
