# Herkunft und Lizenzen

Der Projektcode steht unter der vorhandenen MIT-Lizenz von Alubis45123. Die SVG-Wortmarke, das PWA-Zeichen und die Schrift **Orbital Numerals** wurden für dieses Projekt gezeichnet. Die Ziffernquelle steht in `tools/make-digits.py`. Sie benötigt zur erneuten Erzeugung fontTools. Die frühere Ziffernschrift bleibt im Archiv. Version 3.0 verwendet Manrope.

Die öffentliche Fassung erzeugt alle Klänge mit Web Audio. Sie enthält keine externen Tonaufnahmen. Die Texturen für Nebel und Planeten entstehen mit dem [Texturskript](../tools/living-textures.py).

## Bestandteile im Repository

| Bestandteil | Quelle und Nutzung | Lizenz |
| --- | --- | --- |
| Space Grotesk, archiviertes variables Latin-Subset | Unveränderte WOFF2-Datei aus Google Fonts. [Upstream](https://github.com/floriankarsten/space-grotesk) | SIL OFL 1.1. [Lizenz](../assets/fonts/SpaceGrotesk-OFL.txt) |
| Michroma, archiviertes Latin-Subset | Unveränderte WOFF2-Datei aus Google Fonts. [Upstream](https://github.com/googlefonts/Michroma-font) | SIL OFL 1.1. [Lizenz](../assets/fonts/Michroma-OFL.txt) |
| Manrope, aktive Schrift, variables Latin-Subset | Unveränderte Datei aus dem vorhandenen lokalen Paket `@fontsource-variable/manrope` 5.3.0. [Upstream](https://github.com/sharanda/manrope) | SIL Open Font License 1.1. Copyright 2019 The Manrope Project Authors. Volltext in [Manrope-OFL.txt](../assets/fonts/Manrope-OFL.txt) |
| Anatomiemodell und daraus gerenderte Ersatzbilder | Fit Mit With, Z-Anatomy, BodyParts3D. [Herkunft und Änderungen](../assets/anatomy/atlas/ATTRIBUTION.md) | CC BY-SA 4.0. [Lizenz](../assets/anatomy/atlas/MODEL-LICENSE.txt) |
| Trainingswoche, Übersetzungen und bestehende Geschäftsregeln | [Ursprünglicher Projektstand](https://github.com/Alubis45123/Mein-Trainingsplan/tree/85532fee4d3183f628577439adf072f626678290) | [MIT](../LICENSE) |

Die sieben Planeten, der Sternenhintergrund, die Messskala mit dem eigens berechneten Planetenrand und die Grafik der Akkretionsscheibe sind projektspezifische Arbeiten unter MIT. Die feste Kamera verwendet eine vorab berechnete Strahlentabelle. Der ruhige Fallback ist ein Rendering des eigenen Shaders. Für diese Grafiken kamen eigene Zeichnungen und prozedurale Verfahren zum Einsatz.

Das Modell, die abgeleiteten Atlasbilder und der Anatomieanteil in Projektvorschauen stehen unter CC BY-SA 4.0. Das gilt auch für den Anatomieanteil in den Screenshots und Videos. [Namensnennung und Änderungen](../assets/anatomy/atlas/ATTRIBUTION.md)

## App-Vorschau

Die beiden Titelbilder der Projektübersicht kombinieren die Originalansichten von Training und Satzpause mit dem App-Symbol und einem KI-generierten Planetenhorizont. Die Bildschirmaufnahmen wurden skaliert und in perspektivische Geräterahmen gesetzt. Die Anatomieanteile stehen weiterhin unter [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Die [Modellnachweise](../assets/anatomy/atlas/ATTRIBUTION.md) nennen Fit Mit With, Z-Anatomy und BodyParts3D © The Database Center for Life Science.

## Kurzfilm Enter Your Universe

Der [Kurzfilm](https://alubis45123.github.io/Mein-Trainingsplan/docs/living-preview/enter-your-universe.mp4) verbindet die Bildschirmaufnahme der App mit einer digital gestalteten Morgenszene und einem simulierten Raumflug. Die App selbst bleibt unverändert. Musik und Umgebungsgeräusche wurden für den Film synthetisch erzeugt. Die App-Klänge stammen aus der Handyaufnahme und dem Web-Audio-Code des Projekts.

- **Vorschaubilder** · Das Filmbanner in der README zeigt einen Ausschnitt der eigenen Schwarzlochsimulation bei 45,4 Sekunden. Das [Planetenmotiv](living-preview/enter-your-universe.webp) stammt aus dem Weltraumflug.
- **Planeten, Ringe und Milchstraße im Film und im Planetenmotiv** · [Solar Textures von Solar System Scope / INOVE](https://www.solarsystemscope.com/textures/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Die Karten wurden zugeschnitten, farblich angepasst, auf räumliche Modelle projiziert und mit Licht- und Partikeleffekten kombiniert.
- **Anatomie im Film** · Fit Mit With, Z-Anatomy und BodyParts3D © The Database Center for Life Science. Die [Modellnachweise](../assets/anatomy/atlas/ATTRIBUTION.md) dokumentieren Herkunft und frühere Änderungen. Für den Film wurden die App-Ansichten zugeschnitten, teilweise verlangsamt und auf ein virtuelles Display projiziert. Der bearbeitete Anatomieanteil steht unter [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- **Zimmer und Tisch** · [Hotel Room](https://polyhaven.com/a/hotel_room) von Greg Zaal und [Wood Table 001](https://polyhaven.com/a/wood_table_001) von Dimitrios Savva und Rico Cilliers, [Poly Haven, CC0](https://polyhaven.com/license).

## Lokale Arbeitsmittel

Die fünf Pakete dienten als lokale Fachreferenzen für die Entwicklung.

| Paket | Verwendete Methode | Bereitgestellter Stand |
| --- | --- | --- |
| Oil UI, MIT | Eine Hauptaufgabe je Ansicht, Layoutkontrolle anhand gerenderter Screenshots | [f0febce](https://github.com/oil-oil/oil-ui/tree/f0febcebb4cefc11069c53bc895c11cb75960f5d) |
| Emil Kowalski, MIT | Unmittelbares Press-Feedback, Layoutstabilität, Touchziele, reduzierte Bewegung | [f2a50de](https://github.com/emilkowalski/skills/tree/f2a50de0df80919bea4a498af1c7d2b38bce5ebf) |
| Shader Art Coding, MIT | Shaderaufbau und prozedurale Licht- und Materialdarstellung | [2e3d0b3](https://github.com/gokayfem/shader-skills/tree/2e3d0b30d9b588d727159cc7e21b4a0dce50bb3e) |
| LottieFiles Motion Design, MIT | Zeitliche Staffelung von Impuls, Antwort und Rückkehr zur Ruhe | [d77a9fc](https://github.com/LottieFiles/motion-design-skill/tree/d77a9fc8cb371cab1ba5420df5bfd232cd14c9bb) |
| Hallmark, MIT | Kontrolle von Fokus, Typenhierarchie, Inhalt, Überläufen und Kontrast im Browser | [7da0d4a](https://github.com/skystarmedia/hallmark-skill/tree/7da0d4a436552d38b9b5af9a69e2abb2f757b3d3) |

Die lokale Hallmark-Lizenz nennt „Copyright (c) 2026 Hallmark contributors“. Der Bereitstellungsbericht ordnet die lokal per Blob-Hash geprüften Dateien `skystarmedia/hallmark-skill` zu. Das öffentliche Repository bestätigt die MIT-Lizenz. Eine gemeinsame Commit-Historie mit dem ursprünglich recherchierten Repository ist nicht belegt. [Bereitgestellte Quelle](https://github.com/skystarmedia/hallmark-skill) · [Ursprüngliche Referenz](https://github.com/Nutlope/hallmark)

Playwright und Chromium dienen ausschließlich der Entwicklung und Prüfung. Die lokale WebGL-Referenz des Codex Web Studio wurde auf Aktivierung, Sichtbarkeit und Freigabe von Ressourcen gelesen. Die App lädt alle Laufzeitdateien vom eigenen Origin.
