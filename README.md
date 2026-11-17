# Shan Sindy — Portfolio

Personal portfolio site built with React, TypeScript, Vite and Tailwind CSS.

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
| `projects.ts`   | MediBridge case study and the hero sample message |
| `skills.ts`     | Skill groups by discipline                       |
| `experience.ts` | Work history, award and education                |
| `navigation.ts` | Header links                                     |

Keep every statement factual. The MediBridge case study describes what is in
the public repository, so update `projects.ts` when the project changes.

## Adding the resume

Put the PDF in `src/assets/resume/` (for example `Shan-Sindy-Resume.pdf`).
The Resume section then shows a download button. With no PDF there, it offers
the resume by email instead.

## Project structure

```
src/
  components/
    layout/     Header, mobile menu, theme toggle, footer
    sections/   One component per page section
    project/    Case study visuals (architecture diagram, message card)
    ui/         Shared building blocks (Section, ButtonLink, Tag, Icon, Reveal)
  data/         Site content
  hooks/        useTheme, useActiveSection
  index.css     Tailwind import and design tokens (light and dark)
```

Colours are defined once as CSS variables in `src/index.css` and exposed to
Tailwind as semantic names (`bg-canvas`, `text-ink`, `text-accent`, ...), so
the dark theme needs no per-component overrides.

## Deploying to Vercel

The repository is ready to import into Vercel. `vercel.json` sets the Vite
build, long-lived caching for hashed assets and basic security headers.

### Before going live

- Add the resume PDF (see above).
- Once the final domain is known, add to `index.html`:
  - `<link rel="canonical" href="https://YOUR-DOMAIN/" />`
  - `<meta property="og:url" content="https://YOUR-DOMAIN/" />`
  - an `og:image` (1200×630 PNG in `public/`) referenced by absolute URL
- Add a `Sitemap:` line to `public/robots.txt` if you add a sitemap.
