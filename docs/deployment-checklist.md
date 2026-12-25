# Deployment and acceptance checklist

Nothing here has been run against a hosted copy: the site is not deployed.

## Before deploying
- [ ] The résumé PDF in `public/` is the version you want public (it is downloadable by anyone).
- [ ] You are happy with every project name and description.
- [ ] CI is green on `main`.

## Vercel (free Hobby plan, non-commercial use)
- [ ] Sign in with GitHub and import `shan-sindy-portfolio`.
- [ ] Framework Vite, build `npm run build`, output `dist` (all set in `vercel.json`).
- [ ] No environment variables needed. Set `SITE_URL` only if you later use your own domain.
- [ ] Do not enable paid features or add a payment method.

## After the first deployment
Replace `SITE` with the address Vercel gives you.

- [ ] Build log shows no errors.
- [ ] Open each directly: `SITE/`, `SITE/projects/pharmacortex/`, `.../music-city-jersey/`, `.../medibridge/`, `.../dataflowfoundry/`. An address without the final slash redirects to it.
- [ ] `SITE/nothing-here` shows the "Page not found" page with status 404.
- [ ] `SITE/sitemap.xml` lists five pages under the real address; `SITE/robots.txt` names it.
- [ ] Page source has the canonical link, `og:url` and `og:image`.
- [ ] A share preview (paste the link into a message) shows the header image.
- [ ] "View Resume" opens the PDF in Chrome, Firefox and Safari; "Download resume" saves it.
- [ ] Response headers include `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` and `Permissions-Policy`. The browser console shows no blocked resources, in both themes, after scrolling the whole home page.
- [ ] GitHub activity and the globe load.

## By hand, on real devices
- [ ] An iPhone and an Android phone: menu, theme switch, globe drag and zoom, screenshots open full size, no sideways scrolling.
- [ ] A screen reader (VoiceOver or NVDA): skip link, headings list, menu, project cards, the calendar, the globe's place buttons.
- [ ] Keyboard only: reach and operate every control.
- [ ] Mobile data or a throttled connection: the first screen is usable within a few seconds.

Local reference (emulated 1.6 Mbit/s, 150 ms, 4× slower CPU, median of 3, local server): home largest paint 2.2 s, case study 1.6 s.

## Branch protection (recommended, not applied)
GitHub offers rulesets free on public repositories. For `main`: require a pull request, require the checks "Lint and build" and "Browser tests", block force pushes and deletion.
