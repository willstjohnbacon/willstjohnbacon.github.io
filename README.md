# willstjohnbacon.github.io

Personal site and portfolio for William St John-Bacon — software engineer at
JPMorganChase.

Built with Angular 22 — standalone components, signals, and **zoneless**
change detection. No zone.js, no UI framework, no analytics, no cookies.
The whole page ships in about 54 kB over the wire.

## The generative score

The hero is not a decorative animation. It is a small synthesiser built on the
Web Audio API: a lookahead scheduler drives a four-chord progression in D
dorian, and a weighted random walk picks the melody from a pool that only ever
contains notes in the mode — so the randomness chooses between good options
rather than risking a wrong one. It never repeats, and it is muted until asked.

Three timbres are hand-built from oscillators and filters, one for each
instrument I hold ABRSM Grade 8 in:

| Voice | How it is made |
| --- | --- |
| Piano | Triangle and sine partials, instant attack, a lowpass closing as the note decays |
| Saxophone | Sawtooth through a bandpass body, delayed vibrato, a whisper of breath noise |
| Voice | Two formant bandpass filters shaping an /a/ vowel, with vibrato that arrives as the note settles |

The oscilloscope reads the real signal off an `AnalyserNode` when the score is
playing, and synthesises a stand-in trace when it is not, so the hero is never
a dead rectangle.

## Structure

```
src/app/
  app.config.ts              providers — deliberately almost empty
  core/                      motion primitives and the audio engine
    audio-engine.service.ts    Web Audio synthesis and scheduling
    reveal.directive.ts        scroll-triggered reveals
    magnetic.directive.ts      pointer-following hover
    count-up.directive.ts      animated figures
  portfolio/
    content.ts                 every word and number the site says
    hero/                      name, score, thesis
    oscilloscope.component.ts  canvas visualiser
    rail.component.ts          the scroll playhead
    apps-showcase.component.*  "Building now": the current apps and the Now / Next / Later strip
    portfolio.component.*      all remaining sections
e2e/                         Playwright tests, run against the built docs/
public/                      copied to the site root at build time
```

All copy and data lives in `src/app/portfolio/content.ts`. Edit there, not in
the templates.

### Why zoneless works here

Nothing in this app polls for changes. The audio engine, the scroll rail and
the accordion all push state through signals, so change detection runs only
when a value actually differs. The three animation loops — the canvas render,
the magnetic hover, and the audio scheduler — never touch a signal at all, so
they run at full frame rate without waking Angular once.

The step readout is the one place worth noting: it reads `AudioContext.
currentTime` on every frame rather than firing from the scheduler, so the pips
light up when a note is *heard* rather than when it was queued up to 160 ms
earlier.

## Running it

```bash
npm install
npm start          # http://localhost:4200
npm test           # vitest
npm run typecheck  # app and spec projects
npm run test:e2e   # builds, then runs Playwright against docs/
```

The first time, `npx playwright install chromium`.

Angular 22 wants Node `^22.22.3 || ^24.15.0 || >=26`.

## Deploying

The production build outputs to `docs/`, which is what GitHub Pages serves.

```bash
npm run build
```

Commit the `docs/` directory and push. Pages is configured to serve from the
`/docs` folder on the default branch.

### One file you need to add

The **Download CV** button points at `public/assets/william-st-john-bacon-cv.pdf`,
which is not in the repo. Drop the PDF there under that exact name and rebuild;
the link will start working. To change the path, edit `PROFILE.cv` in
`content.ts`.

## Design notes

The "Building now" section shows only the three apps chosen for public view.
Their repositories are private, so the window pictures are hand-drawn SVG
sketches, not screenshots, and the copy deliberately carries no links,
hostnames or figures. Statuses and the Now / Next / Later items live in
`content.ts` (`APPS`, `ROADMAP`) and are intentions, not promises. Nothing in
that section is measured, so it uses no aqua.

Warm is human, cool is machine. Brass (`#e8b04b`) marks anything to do with a
person — names, headings, the instruments. Aqua (`#5fe0ce`) is reserved for
things that were measured: throughput, subscriber counts, marks, scroll
position. Nothing unmeasured is ever rendered in it.

Motion respects `prefers-reduced-motion` throughout: the canvas draws a single
static frame, reveals resolve immediately, and the magnetic hover switches off.
