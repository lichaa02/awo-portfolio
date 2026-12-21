# Lisandro Islas · Portfolio · Handoff 05

This static Astro site serves a continuous story in Spanish and English. It uses the existing base path and needs no backend, external fonts, analytics or live data.

## Run locally

Use Node 24 and npm in frontend.

```sh
npm ci
npm test
npm run check
npm run build
node --test tests/landing.mjs
npm run preview -- --host 127.0.0.1
```

Open /awo-portfolio/es/ or /awo-portfolio/en/ at the printed origin. Use npm run dev for live editing.

## Structure

- src/i18n/es.json and en.json contain the paired editorial copy. Keep paragraph order and stable project IDs aligned. Labels and examples for diagrams are separate in diagrams.ts.
- Journey.astro tells the four phases through one pricing case. Projects.astro renders the invoice and returns briefs. The #pricing and #pricing-* aliases point to the method and its phases. Older links to invoice and returns phases point to their respective briefs. Visual.astro renders HTML and SVG at build time. Illustration data is synthetic and does not represent results or current marketplace rates.
- navigation.ts progressively enhances native links with section highlighting, mobile navigation and language switching. A short-lived reading position in session storage helps restore context across languages. Fragment links still work without storage or JavaScript.
- The Lab is a short placeholder. Prior React samples, pricing calculations and tests remain in src/demos and tests. Legacy catalog and demo routes redirect to the appropriate anchors. The previous layout and styles are preserved at 1b6dc30.

## Review before release

Keep noindex during review. Confirm the listing count, automatic pricing behavior, availability, public contact address and case permissions before publishing. Keep proposed invoice batch approval distinct from the implemented change file. No production services or deployment configuration are needed for local review.
