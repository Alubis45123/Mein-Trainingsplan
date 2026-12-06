# Performance von ÜBERMENSCH 2.1

> **Historisches Dokument.** Lokale Einzelmessungen des Entwicklungsstands 2.1. Der [finale Entwicklungsbericht](FINAL.md) dokumentiert den veröffentlichten App-Stand und die zugehörigen Prüfungen.

Chromium 156.0.8078.4 ohne sichtbares Browserfenster auf Windows, 390 × 844 CSS-Pixel, DPR 1, ANGLE auf AMD Radeon über D3D11. Jede Zeile stammt aus einer lokalen Einzelmessung.

| Messgröße | Ergebnis |
| --- | ---: |
| Initial geladene JavaScript-Module | 9 |
| JavaScript unkomprimiert | 75.509 Byte |
| JavaScript gzip, je Datei auf Stufe 9 | 30.457 Byte |
| Summe der beobachteten lokalen Startressourcen vor Transportkompression | 337.905 Byte |
| Erstes sichtbares Rendering | 744 ms |
| Beobachtete Layoutverschiebung im Startfenster | 0,00008 |

In 2.0 lagen die gemessenen Startressourcen bei 323.577 Byte und das JavaScript bei 22.675 Byte gzip. Das integrierte optische Vorschaubild sorgt für etwa 8 KB zusätzlichen JavaScript-Quelltext. Das hochauflösende Timerposter wird seit der letzten Optimierung erst für den Timer angefordert. Der Service Worker hält beide Darstellungen für den Offline-Betrieb bereit. Der Startwert stammt vom Loopback-Server in einem frischen Kontext mit blockiertem Service Worker.

## Laufender Timer

Nach 4,5 Sekunden Aufwärmen auf High wurden **489 WebGL-Zeichenaufrufe in 8,017 s** erfasst, entsprechend **60,99 eingereichten Aufrufen pro Sekunde**. Der Median des Abstands betrug 16,7 ms, das 95. Perzentil 17,2 ms. Für 2.0 waren im vergleichbaren Einzeltest 61,02 Einreichungen pro Sekunde dokumentiert. Die Messung zählt Aufrufe von `drawArrays`. Tatsächlich auf dem Bildschirm präsentierte Frames, anhaltende Drosselung und Energieverbrauch auf Telefonen wurden nicht gemessen.

```powershell
node tools/measure-performance.mjs
node tests/timer-performance.mjs
```

[Grafikbetrieb](SHADER-ENGINE.md) · [Testumgebung](TEST-REPORT.md)
