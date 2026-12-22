# Digital Detective – Global Investigation

*Observe. Analyze. Connect the Evidence. Solve the Mystery.*

A single-player browser investigation game: digital forensics, OSINT, world exploration, mystery solving and final case reports. It runs on Windows desktops and laptops, Android phones and iPhones in Chrome, Edge, Firefox and Safari, and it can be installed as a Progressive Web App (PWA) that works offline.

It doesn't need a paid API or an account.

The game is bilingual: **Hebrew** (the default, right-to-left) and **English** (left-to-right). Switch with the עברית / English toggle on the title screen or in Settings; the choice is saved with your progress, and an open case carries over between languages. Technical evidence (EXIF fields, email headers, coordinates) keeps its original form in both. All case data is fictional and bundled with the game.

### Adding or editing text

- Interface strings are written inline as `L('עברית', 'English')` (from `src/i18n.ts`), which returns the string for the active language.
- Each case exists in two editions, `src/scenarios/he/` and `src/scenarios/en/`, with identical ids, tasks and answers. The World Explorer data is split the same way under `src/scenarios/explorer/`.
- A unit test checks that the two editions have the same structure and answers, so a change to one edition must be mirrored in the other.

## Features

- **Five complete investigations**, each with a story, objectives, 6–9 evidence items, interactive tasks, hints, a final report and scoring:
  1. **DD-2041 The Missing Photograph** (Tokyo): EXIF forensics, landmark identification, map pin and timestamp analysis.
  2. **DD-2042 The European Mystery** (Prague): photo-to-city matching, coordinates and route reconstruction.
  3. **DD-2043 The Lost Expedition** (southern Peru): corrupted GPS detection, timeline and last known position.
  4. **DD-2044 The Digital Identity** (international): email header analysis, SPF/DKIM, daylight saving time and spoof detection.
  5. **DD-2045 The World Heritage Mystery** (worldwide): six UNESCO sites, countries, historical periods and the world map.
- **Investigation workstation** with these modules: Case File, Evidence Center (zoom, read, inspect metadata, mark relevant, compare side by side), Analysis, World Map, Timeline, Deduction Board and Final Report.
- **Phaser 3 photo inspector**: pan and pinch-zoom, plus a scanner that reveals hidden details. **Phaser 3 deduction board**: drag evidence cards and pin strings between them.
- **Interactive world map** (d3-geo, Natural Earth data bundled offline): zoom, pan, select countries, drop pins, enter coordinates.
- **World Explorer**: randomised field missions on six continents.
- **Scoring**: identification 100, geography 50, evidence analysis 50, timeline 100, reasoning 100 and conclusion 200 points, plus an evidence-selection score and a time bonus. Penalties apply for wrong answers, hints and repeated failures. Each case earns a Bronze, Silver or Gold grade. Detective levels and a bureau ranking track overall progress.
- **14 achievements**, a statistics screen, replayable cases with best scores kept, and autosave to `localStorage`.
- **Sound and music**: synthesised with the Web Audio API (no audio files), with on/off toggles.
- **Accessibility**: reduced motion and large text options, keyboard shortcuts, and list-based alternatives to the canvas and map interactions.

## Requirements

- Node.js 20 or later (developed on Node 26)
- npm 10 or later

## Installation

```bash
npm install
```

## Local development

```bash
npm run dev          # Vite dev server at http://localhost:5173
```

## Tests

```bash
npm test             # unit tests (Vitest): scoring, saves, data checks for all scenarios
npx playwright install chromium webkit firefox   # once, to download the test browsers
npm run test:e2e     # end-to-end tests (Playwright)
```

The end-to-end suite builds the game and plays every scenario through the real UI to a Gold grade. It also covers penalties, saving, restoring and resetting, and the World Explorer. It checks for horizontal overflow on every screen at 1366×768 and 1920×1080 (Chromium and Firefox), on a Pixel 7 (Android Chromium) and on an iPhone 13 (WebKit).

## Production build

```bash
npm run build        # type-check + build into dist/
npm run preview      # preview the build at http://localhost:4173
npm start            # serve dist/ with the bundled Express server (PORT, default 3000)
```

`dist/` is a fully static site. Every asset uses a relative path, so the game also works from a subfolder.

## Deployment

You can deploy to any static host:

- **Netlify or Cloudflare Pages**: set the build command to `npm run build` and the output directory to `dist`.
- **Vercel**: choose the Vite framework preset (output `dist`).
- **GitHub Pages**: run `npm run build` and publish the contents of `dist/` (for example with the `actions/deploy-pages` workflow). No base-path change is needed.
- **Your own server**: copy the project, then run `npm ci && npm run build && npm start` (Express serves `dist/` with an SPA fallback). Put it behind HTTPS so the PWA can be installed.

Players install the PWA from the browser menu ("Install app" on desktop and Android, "Add to Home Screen" on iOS). After the first visit, the service worker caches the game for offline play.

## Project structure

```
src/
  audio/        Web Audio sound engine
  components/   Shared UI (shell, modal, toasts, toggles)
  evidence/     SVG "photographs", evidence viewers, Phaser photo inspector
  game/         Types, answer checking, game state / autosave context
  map/          World map (d3-geo) and country data helpers
  scenarios/    One file per investigation + World Explorer data (pure data)
  scoring/      Points, grades, achievements, ranks
  screens/      Title, dashboard, missions, workstation, results, settings…
  storage/      Versioned localStorage save/migration
  styles/       Global CSS (dark navy / cyan theme, responsive layout)
  tasks/        Generic task renderer + Phaser deduction board
  utils/        Geo maths, formatting, seeded shuffle
tests/unit      Vitest
tests/e2e       Playwright
public/         PWA manifest, service worker, icons
index.js        Express production server
```

### Adding a new investigation

1. Create `src/scenarios/my-case.ts` that exports a `Scenario` (see `src/game/types.ts`). It needs evidence, tasks (`choice`, `mapCountry`, `mapPin`, `match`, `timeline`, `flag`, `deduction`, `elimination`) and a final report.
2. Add it to the `SCENARIOS` array in `src/scenarios/index.ts`.
3. Run `npm test`. The data checks catch broken references, unsolvable tasks and map coordinates that fall in the wrong country.

The engine, workstation, scoring and saving pick up new cases automatically.

## Credits

- Country shapes: Natural Earth via [world-atlas](https://github.com/topojson/world-atlas) (public domain).
- Icons: [Lucide](https://lucide.dev) (ISC).
- Every illustration, story, person, organisation and document is original and fictional. Real places and historical facts are used for the geography.
# Detective
