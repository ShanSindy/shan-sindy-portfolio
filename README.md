# Shan Sindy — Portfolio

Personal portfolio site built with React, TypeScript, Vite, Tailwind CSS,
Motion for React and Lucide icons. Dark theme by default, with a light theme
toggle.

## Commands

| Command           | What it does                                   |
| ----------------- | ---------------------------------------------- |
| `npm install`     | Install dependencies                           |
| `npm run dev`     | Start the dev server with hot reload           |
| `npm run lint`    | Run ESLint                                     |
| `npm run build`   | Type-check and build for production to `dist/` |
| `npm run preview` | Serve the production build locally             |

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
3. Run `npm run lint` and `npm run build`.
4. Open a pull request describing the changes.
5. Review the changes before merging into `main`.

This workflow helps keep the main branch stable while allowing
new features and improvements to be developed independently.