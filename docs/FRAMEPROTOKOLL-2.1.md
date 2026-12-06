# Frameprotokoll für ÜBERMENSCH 2.1

Chromium mit 390 × 844 CSS-Pixeln und DPR 1. Die alte Aufnahme stammt aus der Sicherung von 2.0. Die neue Aufnahme verwendet ein temporäres Browserprofil mit gekennzeichneten Kontakten und einer eingeblendeten Dokumentuhr. Die Zeiten der alten Datei beziehen sich auf ihren Videostart. Die Zeiten der neuen Aufnahme gehören zur eingeblendeten Browseruhr. Die Abläufe werden anhand gleicher Zustände verglichen.

[Framevergleich](screenshots/v21-framevergleich.jpg) · [Interaktionsübersicht](screenshots/v21-interaktionen.jpg) · [Vollständige Aufnahme](screenshots/motion-2.1-390.webm) · [Eingabezeitstempel](screenshots/motion-2.1-timeline.json)

| Ereignis | Beobachtung in 2.0 | Beobachtung in 2.1 |
| --- | --- | --- |
| Erstes sichtbares Timerbild | Bei 5,76 s stehen die Ziffern bereits über dem dunklen Instrument. Bei 6,44 s ist der Plasmaring sichtbar. | Bei 0,487 s meldet die Aufnahme bereit mit Ersatzoptik. Die Textur ist sichtbar, obwohl der Test Netzposter und Shader bewusst zurückhält. Bei 5,759 s wechselt die Anzeige zum bestätigten WebGL-Bild. Die Zeitspanne mit der Testverzögerung ist kein Startzeit-Benchmark. |
| Pause und Fortsetzen | Die Dekodierung bei 13,32 s, 13,36 s, 13,40 s und 13,44 s zeigt den kurzen Lichtausfall zwischen Pause und laufendem Bild. | Pausiert bei 7,694 s. Kontakt zum Fortsetzen bei 8,476 s und laufender Status ab 8,479 s. Der angehängte Resume-Frame zeigt einen vollständigen Ring. Die Regression prüft mehrere aufgenommene Resume-Frames und dieselbe Zeichenfläche. |
| Touch Gravity | Im alten Video geht die Berührung visuell weitgehend in der Plasmabewegung auf. | Separater Kontakt um 9,244 s bei ungefähr x 304 und y 283. Der Kontaktmarker und der radiale Lichtimpuls sind örtlich gebunden. Die Auslenkung läuft danach aus. |
| Abschluss | Bei 21,72 s tragen Ring und bestehende kurze Welle wenig zur Zustandsunterscheidung bei. | Letzte zehn Sekunden ab 57,469 s. Bei 67,472 s meldet der Timer `00:00` und „Pause beendet“. Die getrennte Welle setzt im selben beobachteten Frame ein. Sie läuft einmal aus. |
| Schnelle Navigation | Grafikmaterial erscheint beim Ansichtswechsel zeitlich getrennt von den Bedienelementen. | Die Aufnahme wechselt ab 68,845 s mehrfach zwischen den Ansichten. Ein separater Test löst fünf unmittelbare Klicks aus und misst genau eine 196-ms-Animation je optischer Ebene. |
| Training | Der ältere Ausschnitt springt deutlich zwischen kleinen und großen Figuren. | Donnerstag ab 71,502 s, Mittwoch ab 72,211 s, Sonntag ab 72,828 s und Rückansicht ab 73,516 s. Der Ausschnitt wechselt um einen Kopfanker. Die Scanfläche läuft in 315 ms. |
| Diagramm und Speichern | Der bestehende Linienaufbau startet beim Speichern sichtbar erneut. | Messpunktkontakt bei 74,616 s. Beim Speichern bei 75,496 s bleibt der vorhandene Kurvenknoten erhalten. Das Protokoll meldet bei 75,617 s `retained: true` und `changed: true`. |

Die Framebilder belegen Zustände und Einzelmomente. Die vollständige Aufnahme zeigt die Folge. Die Aussage zum ausbleibenden schwarzen Zwischenbild gilt für die beobachteten und automatisiert geprüften Frames. Browser, Hintergrundlast und Gerätebedingungen können die tatsächliche Latenz verändern.

## Reproduktion

Die Videos werden im lokalen Browser aufgenommen. FFmpeg muss im Suchpfad liegen oder über `REFINEMENT_FFMPEG` gesetzt werden. Die historischen Vergleichsskripte setzen zusätzlich den 2.0-Snapshot in `.work/` voraus. Die alte WebM-Datei wird mit dem vorhandenen Playwright-FFmpeg dekodiert. Python und Pillow setzen die Kontaktbögen zusammen. Die Aufnahme baut einen Testlauf von realen 60 Sekunden ein.

```powershell
node tools/record-refinement.mjs
node tools/read-v2-frames.mjs
node tools/portfolio.mjs
python tools/compose-refinement.py
```

[Playwright-Pfade und vollständige Testbefehle](TEST-REPORT.md)
