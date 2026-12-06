# ÜBERMENSCH | Human Performance System

A mobile-first fitness PWA for following a strength-training plan, timing rest between sets, and tracking body weight. Interactive 3D anatomy, a procedural WebGL2 timer, and motion tied to touch and navigation bring those four views together.

**[Open the live app](https://alubis45123.github.io/Mein-Trainingsplan/)** · **[Watch the motion demo](https://alubis45123.github.io/Mein-Trainingsplan/docs/screenshots/motion-final-390.webm)** · [Read the final engineering report](docs/FINAL.md)

![Four mobile views of the running ÜBERMENSCH app: 3D training anatomy, rest timer, weight dashboard, and weight entry](app-vorschau.png)

The screenshot and [motion recording](docs/screenshots/motion-final-390.webm) were captured from the running app in isolated desktop-browser profiles. The weights shown are synthetic. A fresh installation starts with an empty weight history. The 390 × 844 recording has no audio and uses one test-clock jump to show the end of a 60-second countdown. [Anatomy attribution](assets/anatomy/atlas/ATTRIBUTION.md)

## Vision

ÜBERMENSCH began as a personal tool for strength training. It puts the day's plan, the next rest interval, and recent measurements within easy reach on a phone. Each view has one primary task. Large numeric readouts, native controls, visible keyboard focus, and reduced-motion behavior keep that task accessible alongside the graphics.

## Four views

| View | What you can do |
| --- | --- |
| **Training** | Browse the seven-day plan and its target muscle groups. Inspect front, rear, and full-body anatomy with day-specific highlights. The plan covers chest and shoulders on Monday, back and biceps on Tuesday, legs on Wednesday, shoulders and chest on Thursday, legs and abs on Friday, and recovery on the weekend. |
| **Dashboard** | See your latest weight, change since your first entry, measurement count, and last entry date. Explore actual measurements by touch or with the step controls. |
| **Timer** | Choose 60, 90, 120, or 180 seconds. Start, pause, resume, or reset the countdown. A saved deadline keeps the countdown consistent across view changes and reloads. Background and lock-screen audio depend on the browser and device. |
| **Weight** | Enter 30–300 kg using a decimal point or comma. A second entry on the same local calendar day updates that day's value. Review or delete entries and see the original general nutrition reference values. |

## Motion and graphics

- **Anatomy.** The training view renders a lit, compressed mesh with **128,917 triangles** in WebGL2. The selected day changes the highlighted muscle regions and triggers a scan. The weekday planets respond with changes in rotation, light, and eclipse. Local renders cover the static anatomy path.
- **Timer.** A procedural GLSL shader draws the near and far sides of an accretion disk, with flowing particles and local touch distortion. The renderer adjusts quality, uses static fallback imagery when needed, and supports a calmer presentation with reduced motion. A separate pulse marks the timer's completion.
- **Navigation.** Spring-driven SVG paths, short refraction, and coordinated transitions across foreground and background layers respond to navigation and press input. Reduced motion limits those effects.
- **Measurements.** The gold SVG plot maps recorded weights to a linear kilogram scale and dates to calendar-day spacing. A separately labeled blue reference grid gives the scene depth. Saving a measurement preserves the visible series and highlights the affected section.

## Architecture and stack

Static HTML, CSS, vanilla JavaScript ES modules, SVG, Canvas, WebGL2, GLSL, Web Audio, and browser storage. GitHub Pages serves the files. The app uses locally hosted assets and runs without a framework, build step, backend, or external runtime libraries. GSAP and OGL served as development references. Node.js and Playwright support development and testing.

| Area | Source and responsibility |
| --- | --- |
| App shell | [`index.html`](index.html) and [`src/app.js`](src/app.js) provide the shared layout, hash navigation, language, and view lifecycle. |
| Training | [`src/plan.js`](src/plan.js), [`src/training.js`](src/training.js), and [`anatomy-scene.js`](src/graphics/anatomy-scene.js) connect plan data, controls, and the 3D renderer. |
| Rest clock | [`src/timer.js`](src/timer.js) owns countdown state and audio. [`engine.js`](src/graphics/engine.js) and [`accretion.frag`](src/graphics/accretion.frag) handle timer graphics. |
| Measurements | [`src/measurements.js`](src/measurements.js) manages the views. [`data.js`](src/measurements/data.js) handles entries and series geometry, and [`landscape.js`](src/measurements/landscape.js) renders the shared plot. |
| Install and offline | [`manifest.webmanifest`](manifest.webmanifest) defines the installable app. [`sw.js`](sw.js) manages the versioned offline cache. |

## Install, offline use, and local data

- **Android:** Open the live app in Chrome and use **Install app** or **Add to Home screen** from the browser menu, when offered.
- **iPhone:** Open it in Safari and use **Share → Add to Home Screen**.
- **Desktop:** Open the live app in a browser. Installation is optional.

Registration is unnecessary. German is the default, with English available in the header. Weight entries, timer state, and language stay in browser storage for the current origin and profile. There is no cross-device sync. Clearing site data can remove your history, and a localhost copy has its own separate data.

After the initial online load and service worker installation, the app can reopen offline with cached code, fonts, anatomy assets, and fallback graphics. After an update, close open app windows and reopen the app to let the new cache take over. Installation and service workers require a secure context such as the hosted HTTPS app or localhost.

## Run locally

Clone the repository and serve it over HTTP. On Windows, [`Start-UEBERMENSCH.cmd`](Start-UEBERMENSCH.cmd) also starts the local preview.

```sh
git clone https://github.com/Alubis45123/Mein-Trainingsplan.git
cd Mein-Trainingsplan
python -m http.server 8765 --bind 127.0.0.1
```

Open [http://127.0.0.1:8765/](http://127.0.0.1:8765/). Stop the server with Ctrl+C. For layout checks on a trusted local network, you can bind to a specific LAN address. Use HTTPS trusted by the phone to test installation and service workers from another device.

## Tests and verification

The [final engineering report](docs/FINAL.md) records these results from Windows desktop browsers with mobile emulation.

| Check | Reported result |
| --- | --- |
| Chromium suite | **26/26** passed, covering plan and language, timer state and audio, WebGL loss and fallbacks, anatomy rendering, measurement data, and PWA updates. |
| Microsoft Edge checks | **3/3** passed, covering mobile layouts, language switching, manifest, and offline cold start after updating the original PWA. |
| Responsive layout | **56 combinations per browser**, spanning four views, two languages, and seven viewports. |
| Offline inventory | **62 resources** verified under `/Mein-Trainingsplan/`. |

Physical Android and iPhone acceptance remains open, including installation, offline restart, lock-screen audio, display frame rate, battery use, and thermal behavior.

To run the checks locally, use Node.js and a local Playwright installation. Skip the first two commands if Playwright and its Chromium build are already available.

```sh
npm install --no-save --no-package-lock playwright@1.64.1
npx playwright install chromium
node tests/baseline.mjs
node tools/update-offline.mjs --check
node --test --test-concurrency=2 "tests/*.test.mjs" "tests/*.browser.mjs"
```

Set `PLAYWRIGHT_MODULE` for an existing Playwright module outside the checkout or `BROWSER_PATH` for an installed browser. The Edge check uses `node --test tests/mobile.browser.mjs tests/pwa.browser.mjs` with `BROWSER_PATH` pointed at Edge. After changes to shipped runtime files, regenerate the offline inventory with `node tools/update-offline.mjs`.

## Development process

The project evolved from the original training-plan PWA through AI-assisted design and implementation iterations. AI assistance included code, motion and shader experiments, browser test tooling, and documentation. The existing training plan and storage behavior guided the work. Screenshots, motion captures, and browser checks provide evidence of what the final iteration delivers. The [final report](docs/FINAL.md) records the references, results, and remaining device checks. Earlier design, [architecture](docs/ARCHITECTURE.md), [motion](docs/MOTION-SYSTEM.md), and [performance](docs/PERFORMANCE.md) notes document development milestones.

## Licenses and attribution

- **Code:** [MIT](LICENSE), copyright Alubis45123.
- **Anatomy:** The mesh, derived atlas images, and anatomy shown in the screenshots and motion recording are licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The model is adapted from [Fit Mit With](https://github.com/slfresh/fitmitwith-anatomy-atlas/tree/4120ee68b6604b8f2f69105d6de6166fad4734c4), with credits to Z-Anatomy and BodyParts3D. [Full credit, sources, and modifications](assets/anatomy/atlas/ATTRIBUTION.md)
- **Fonts:** Space Grotesk, Michroma, and the archived Manrope asset use the SIL Open Font License 1.1. Orbital Numerals were drawn for the project. [Third-party notices and font licenses](docs/THIRD-PARTY-NOTICES.md)
- **Social preview:** The banner arranges screenshots from the running app and includes adapted anatomy. It is shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). [Banner](docs/social-preview.png) · [Anatomy attribution](assets/anatomy/atlas/ATTRIBUTION.md)
