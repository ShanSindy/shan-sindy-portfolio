# Shan Sindy — Portfolio

Personal portfolio site built with React, TypeScript, Vite, Tailwind CSS,
Motion for React and Lucide icons. Dark theme by default, with a light theme
toggle.

## Requirements

Node.js 24.15 or later in the 24 LTS line (see `.nvmrc`), the line CI uses.
Node 26 or later also works. Node 25 is not supported by Vitest, and jsdom
(used by the component tests) needs at least 24.15.

## Commands

| Command                 | What it does                                              |
| ----------------------- | --------------------------------------------------------- |
| `npm install`           | Install dependencies                                      |
| `npm run dev`           | Start the dev server with hot reload                      |
| `npm run lint`          | Run ESLint                                                |
| `npm test`              | Run the unit tests once                                   |
| `npm run test:watch`    | Re-run the unit tests on every change                     |
| `npm run test:coverage` | Run the unit tests and report coverage to `coverage/`     |
| `npm run test:tz`       | Run the unit tests in UTC, Chicago and Auckland time      |
| `npm run test:e2e`      | Run the browser and accessibility tests (Playwright)      |
| `npm run build`         | Type-check and build for production to `dist/`            |
| `npm run preview`       | Serve the production build locally                        |

On Windows PowerShell, use `npm.cmd` in place of `npm` (for example,
`npm.cmd test`) if script execution is restricted.

## Testing

Tests use [Vitest](https://vitest.dev/) and live next to the code they test,
in two Vitest projects:

- `lib` (`src/lib/*.test.ts`) runs in Node. It covers the GitHub Activity
  logic: contribution streaks, the current-year total, parsing and checking
  the contribution and repository data, and the data loaders.
- `dom` (`src/components/**` and `src/hooks/**`) runs in jsdom with
  [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
  and user-event. It covers the header and mobile menu, active-section
  tracking, the theme, remote data loading, error boundaries, the GitHub
  Activity section and the contribution calendar. jsdom has no layout engine,
  so scroll positions, `IntersectionObserver`, `matchMedia` and animation
  frames are replaced with explicit test doubles (`src/test/dom.ts`).
  Asynchronous requests are settled by hand, so their order never depends on
  timing. Layout, scrolling and responsive behaviour need a real browser and
  are not covered here.

- Tests never use the network. `fetch` is replaced with a mock in every test,
  and any request a test has not mocked fails it, even if the code under test
  catches the error.
- Dates are fixed in each test, so results do not depend on when the tests run.
- GitHub's contribution calendar uses UTC dates. `npm run test:tz` runs the
  whole suite in separate processes in UTC, `America/Chicago` and
  `Pacific/Auckland`, and each run checks that it really used that zone.
  CI runs this command.
- Coverage is measured for `src/lib/` only (the data and calculation modules),
  not for the React components and hooks, even though they are tested. A
  coverage run fails below 90%. The UTC run
  of `npm run test:tz` measures coverage too, so CI enforces this.
- A known gap that hasn't been fixed yet can be recorded as a skipped test
  labelled `PENDING` that describes the desired behaviour; remove `.skip`
  when fixing it. The time-zone check is skipped in a plain `npm test`; it
  runs only under `npm run test:tz`.
- The test scripts start Vitest through `scripts/vitest.mjs`, which uses an
  uppercase drive letter on Windows. Vitest fails ("failed to find the
  runner") if its paths start with a lowercase `c:\`, which some terminals use.

### Browser tests

Browser and accessibility tests use [Playwright](https://playwright.dev/) and
[axe-core](https://github.com/dequelabs/axe-core), live in `e2e/`, and are
separate from the Vitest suite.

- `npm run test:e2e` builds the site and serves the production build on
  `127.0.0.1:4317`; Playwright starts and stops that server itself.
- Run `npx playwright install chromium firefox webkit` once to download the
  browsers.
- GitHub data is answered from synthetic fixtures (`e2e/fixtures.ts`), the
  clock is fixed, and any other external request is blocked and fails the test.
- Chromium runs every test; Firefox and WebKit run the tests tagged `@smoke`.
- CI runs this suite in its own job and keeps the report for 7 days if it
  fails.

## Editing content

All copy lives in `src/data/`, separate from the components:

| File            | Content                                          |
| --------------- | ------------------------------------------------ |
| `profile.ts`    | Name, hero text, About paragraphs, contact links |
| `focus.ts`      | Areas of work listed in the About section        |
| `projects.ts`   | MediBridge showcase, case study, dashboard preview |
| `skills.ts`     | Skill groups by discipline                       |
| `experience.ts` | Work history, award and education                |
| `navigation.ts` | Header links                                     |

Keep every statement factual. The MediBridge case study describes what is in
the public repository, so update `projects.ts` when the project changes.

## Adding the resume

The resume is served from `public/Shan_Sindy_Resume.pdf` at
`/Shan_Sindy_Resume.pdf`. The header and hero buttons open it in a new tab;
the Contact section offers both download and view. To update it, replace the
file and keep the same name. The path is set in `src/data/resume.ts`.

## Portrait

`src/assets/images/portrait.webp` (720px) and `portrait-360.webp` are cropped
from the supplied portrait so the site can draw its own animated ring. Replace
both files to change the photo.

## Project structure

```
src/
  components/
    hero/       Portrait with glowing ring, orbiting arc, float and pointer parallax
    layout/     Header, mobile menu, theme toggle, footer
    project/    MediBridge dashboard preview, architecture diagram, case study
    sections/   One component per page section
    ui/         Shared building blocks (Section, Reveal, ButtonLink, Tag, IconTile)
  data/         Site content
  hooks/        useTheme, useActiveSection
  index.css     Tailwind import, design tokens, glass/glow utilities, keyframes
```

Colours are defined once as CSS variables in `src/index.css` and exposed to
Tailwind as semantic names (`bg-canvas`, `text-ink`, `text-accent`, ...), so
the light theme needs no per-component overrides.

## Motion and accessibility

- Animations use Motion for React through `LazyMotion` (smaller bundle).
- `MotionConfig reducedMotion="user"` and a CSS media query turn off movement,
  the orbiting ring and the pulsing glows when the visitor's OS asks for
  reduced motion. Content still appears.
- The dashboard preview is a drawing, not a screenshot, and is labelled as
  illustrative. Screen readers get its caption; the case study states the same
  facts in text.

## Deploying to Vercel

The repository is ready to import into Vercel. `vercel.json` sets the Vite
build, long-lived caching for hashed assets and basic security headers.

### Before going live

- Once the final domain is known, add to `index.html`:
  - `<link rel="canonical" href="https://YOUR-DOMAIN/" />`
  - `<meta property="og:url" content="https://YOUR-DOMAIN/" />`
  - an `og:image` (1200×630 PNG in `public/`) referenced by absolute URL
- Add a `Sitemap:` line to `public/robots.txt` if you add a sitemap.

## Contributing

This repository is maintained as a personal portfolio project.

For changes or improvements:

1. Create a descriptive feature branch from `main`.
2. Make and test your changes locally.
3. Run `npm run lint`, `npm test` and `npm run build`.
4. Open a pull request describing the changes.
5. Review the changes before merging into `main`.

This workflow helps keep the main branch stable while allowing
new features and improvements to be developed independently.