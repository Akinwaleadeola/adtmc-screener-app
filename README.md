# ADTMC Screener

A fast sick-call screening and medication reference for Army combat medics, built on the
Acute Disease and Trauma Management Clinical (ADTMC) pamphlet, MEDCOM Pam 40-7-21.

- Walks a screener through the 65 minor-care protocols (series A to J) and gives a disposition:
  **Minor care**, **AEM Now**, or **Provider Now**.
- 44-drug medication reference (Appendix C), a daily "5 to know" assignment, and a quiz.
- EFMB prep and a Procedures section (the Procedures *data* is restricted, see below).
- **Stores no patient information.** Quiz scores use callsigns only. Everything runs in the browser.

> Reference aid only. Every protocol and drug entry must be reviewed by a supervising provider
> before real use, and local SOPs win over this tool.

## Quick start

```bash
npm install
npx playwright install chromium   # once, for the tests
npm run build                     # writes dist/index.html (one self-contained file)
npm test                          # builds, then runs the browser tests
```

Open `dist/index.html` in a browser. There is no server and no framework.

## Install as a standalone app (PWA)

`npm run build` also writes a web app manifest, a service worker and icons to `dist/`.
Host the `dist/` folder on any static HTTPS host (Cloudflare Pages, Netlify, GitHub Pages).
Then on a phone: open the link once, and choose **Add to Home Screen** (iPhone, in Safari) or
**Install app** (Android, in Chrome). After the first load it works with no signal.
Each new build gets a new cache version, so installed copies update on the next online visit.
`npm run test:offline` proves it loads with the network off. Service workers do not run from `file://`,
but the single `dist/index.html` also works by double-clicking it on a computer (no install, no offline cache).

## Layout

```
src/
  index.html            page shell
  styles.css            all CSS (dark mode and phone layout included)
  js/
    01-glossary.js      glossary terms (G) and the g() tooltip helper
    02-engine.js        app state (S), walk() decision engine, screening UI
    03-pages.js         quiz, EFMB, procedures, glossary page, router
  data/
    protocols/a.js..j.js   the 65 protocols, one file per series (P object)
    medications.js         the 44 drugs (MD array, turned into MEDS)
tests/app.test.js       browser tests (Playwright + node:test)
build.js                joins the files in order into dist/
docs/                   data format, open issues, learning path
```

Files are joined in a fixed order in `build.js`. Later files use globals from earlier ones,
so there are no imports yet. Moving to ES modules is a good first refactor (see docs/LEARNING-PATH.md).

## Ground rules for changing clinical content

1. Every protocol or drug change must cite the pamphlet page it comes from.
2. Flowcharts in the PDF are images and can disagree with the text pages. When they do, flag it
   in the app (a "Check with your provider" note) and in `docs/OPEN-ISSUES.md`. Do not pick silently.
3. Add or update a test for any change to decision logic.
4. A supervising provider reviews before anyone relies on a change.

## Restricted material

The Procedures section is based on STP 8-68W13-SM-TG, marked "Distribution authorized to US
Government agencies and their contractors only". **Do not commit that content to a public repo.**
The code reads it from `window.STP_DATA` when present and shows a notice when it is not.
`.gitignore` already excludes `restricted/`. Keep this repository private unless you are sure
about everything in it.
