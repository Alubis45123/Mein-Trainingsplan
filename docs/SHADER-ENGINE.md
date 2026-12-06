# Optik und Grafikbetrieb

> **Historisches Dokument.** Grafikbetrieb des Entwicklungsstands 2.1. Der [finale Entwicklungsbericht](FINAL.md) dokumentiert den veröffentlichten App-Stand und die zugehörigen Prüfungen.

## Wiedergabe in 2.1

Drei statische Ebenen sichern die erste Darstellung. Die SVG-Unterlage zeichnet synchron mit dem Dokument. Eine eingebettete 244-Pixel-Aufnahme aus der eigenen Shader-Pipeline folgt ohne separaten Download. Das hochauflösende WebP wird beim Öffnen des Timers angefordert und ersetzt anschließend die kleine Aufnahme. Das nächste vollständig gezeichnete WebGL-Bild wird erst nach Bestätigung durch einen WebGL2-Fence eingeblendet. Die Darstellung geht bei Auflösungswechsel oder Kontextverlust sofort auf die statischen Ebenen zurück.

Der laufende Kontext erhält seinen Framebuffer. Beim Pausieren und Fortsetzen bleiben Zeichenfläche und Shaderphase erhalten. Die Pipeline zeichnet nur bei laufender Zeit, für begrenzte optische Reaktionen oder bei konkreten Änderungen. Ein Kontakt verformt das Abtastfeld örtlich. Eine separate Abschlusswelle bleibt außerhalb der Maskierung. Radiusabhängige Strömung, optische Breiten der Vorder- und Rückseite, wärmerer Vorwärtsglanz und Koronapartikel ergänzen das Material. `tools/render-plate.mjs` erzeugt das WebP und das eingebettete Vorschaubild aus demselben Renderdurchlauf.


In 2.0 liegt ein abgetasteter kreisförmiger Photonenumlauf über der seitlich geneigten, physikalisch inspirierten Transferoptik. Die dunkle Apertur trägt den zugänglichen Countdown als HTML-Text. Die sichtbare Restzeit und das SVG-Messinstrument bleiben getrennt von der GPU-Logik. Die umgebende Planetenatmosphäre wird offline prozedural erzeugt.

Der Fragmentshader verformt das Abtastfeld örtlich um den Berührungspunkt. Ein kurzer zeitlicher Impuls verengt das Feld bei Start und Fortsetzen. Der Shader lässt die äußeren Lichtfelder organisch in den Hintergrund auslaufen. Der Ruhe- und Fehlerzustand verwendet ein quadratisches Referenzrendering derselben Pipeline. Für den optischen Aufbau wurde ein einzelner WebGL-Kontext beibehalten.

Die Satzpause verwendet eine feste Kamera vor einer geneigten Akkretionsscheibe. Ein dunkler Schatten, die helle Vorderkante der Scheibe und das nach oben und unten umgelenkte Licht entstehen aus derselben Geometrie. Das Bild ist eine physikalisch inspirierte Illustration. Die Lichtintensität folgt der Pausenzeit.

## Geometrie und Material

1. `src/graphics/bake-transfer.py` integriert gekrümmte Strahlen mit einem Runge-Kutta-Verfahren. Die erste strahlende Kreuzung mit der Scheibe liefert Radius und Winkel. Die vorab berechnete Textur enthält die Abbildung für 1152 × 576 Bildpunkte. Ein zweites Feld liefert weiches Streulicht.
2. `src/graphics/accretion.frag` liest die Abbildung in einem WebGL2-Durchlauf. Radiusabhängige Umlaufgeschwindigkeit, turbulente Filamente, gerichtete Helligkeit und ein warmer Farbverlauf erzeugen bewegtes Plasma. Neben der Scheibe steht ein kleiner prozeduraler Begleitstern mit Randabdunklung, Konvektion und Korona. Er ist bewusst klein und bewegt sich während des laufenden Timers.
3. `tools/render-plate.mjs` erzeugt mit Chromium die ruhige Ersatzaufnahme. Sie liegt beim ersten Bild bereits hinter der Zeichenfläche. Der Browser blendet die Echtzeitfläche ein, sobald die Pipeline verfügbar ist.

## Lebenszyklus

Die Timeransicht lädt die Engine dynamisch. Sichtbarkeit des Dokuments und IntersectionObserver begrenzen die Aktivität. Ein stehender Timer zeichnet bei relevanten Änderungen ein Einzelbild. Ein gezielter Touch- oder Abschlussimpuls zeichnet nur für seine kurze Dauer zusätzliche Frames. ResizeObserver passt die Auflösung an. Bei Kontextverlust erscheint die lokale Aufnahme. Bei Wiederherstellung baut die Engine die Pipeline neu auf. Beim Verlassen entfernt sie Beobachter und Listener, beendet den Frame-Aufruf und gibt Texturen, Programm und Shader frei. Kontextfreigabe nutzt die Browsererweiterung, falls vorhanden.

| Stufe | Obergrenze für DPR und Breite | Rendering |
| --- | --- | --- |
| High | 1,55 und 1290 px | Größte Detailtiefe |
| Balanced | 1 und 900 px | Mittlere Detailtiefe |
| Low | 0,64 und 560 px | Vereinfachtes Material, etwa 30 Zeichnungen pro Sekunde angestrebt |
| Fallback | Lokale WebP-Aufnahme | Bei reduzierter Bewegung, fehlender Fähigkeit oder Grafikfehler |

Die Auswahl prüft WebGL2, Texturgröße und echte Kompilierung. Nach mindestens 60 Frame-Intervallen und 3,5 Sekunden seit einem Stufenwechsel kann die Engine eine Stufe wechseln. Durchschnittlich über 27 ms senken die Qualität, unter 18,5 ms erlauben eine Erhöhung. Änderungen der Grafikqualität beeinflussen die Uhrzeitberechnung nicht.

## Reproduktion

Die fertigen Texturen und der Fallback gehören zur App. Für eine neue Kamerageometrie mit Python, NumPy und Pillow zuerst `python src/graphics/bake-transfer.py` ausführen. Mit der im Testbericht beschriebenen Playwright-Umgebung danach `node tools/render-plate.mjs` und `node tools/update-offline.mjs` ausführen. Die Browserprüfung kompiliert das tatsächlich ausgelieferte Shaderpaar und erzwingt Verlust und Wiederherstellung des Kontexts. [Messung](PERFORMANCE.md)
