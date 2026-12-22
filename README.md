# Lisandro Islas · Portfolio

This static Astro site serves a continuous story in Spanish and English at https://lisandroislas.com/. It needs no backend, external fonts, analytics or live data.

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

Open `/es/` or `/en/` at the printed origin. The root redirects to Spanish. Use npm run dev for live editing.

## Structure

- src/i18n/es.json and en.json contain the paired editorial copy. Keep paragraph order and stable project IDs aligned. Shared product names and local image paths live in Technology.astro. See public/technology/credits.txt for the sources.
- Journey.astro tells the four phases through one pricing case. Projects.astro renders the invoice and returns briefs. The #pricing and #pricing-* aliases point to the method and its phases. Older links to invoice and returns phases point to their respective briefs. PricingGraphic.astro renders four static illustrations with entrance animations. The margin comparison is symbolic. Technology.astro adds six areas of expertise at #tecnologia with links to the relevant cases and the Lab. The earlier diagrams remain in Visual.astro and are excluded from the landing.
- navigation.ts progressively enhances native links with section highlighting, mobile navigation and language switching. A short-lived reading position in session storage helps restore context across languages. Fragment links still work without storage or JavaScript.
- The Lab loads six local simulations on demand and generates downloadable proposals in the browser. The PDF generator and its local fonts load on demand. Edited email drafts stay out of the proposals and summaries. Legacy catalog and demo routes redirect to the appropriate anchors.

## Publication

Only the Pages build of main sets `PORTFOLIO_PRODUCTION=true` to allow indexing of the public pages. Local and preview builds retain `noindex`. GitHub Pages deploys `frontend/dist` from `main` via the manual `pages.yml` workflow. Keep the custom domain in Pages settings and Astro's base at `/`, including during rollbacks. Verify both language URLs, the root redirect and the redirect from `www` after deployment.

Keep the invoice approval step with the operator and avoid disclosing operational thresholds, customer data or original invoices.
