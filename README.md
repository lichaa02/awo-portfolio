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
- The Lab loads six simulations on demand. The public links in commercial/links.ts contain just the language and area. The calculator uses the same monthly estimate for the page, PDF, summary and optional inquiry. The two consent settings are independent. Custom numbers are excluded by default and edited messages always stay out of the PDF and summary.
- Lab edits stay in memory per area. A one-use handoff in session storage restores panels, fields and drafts on the requested language switch for up to 15 seconds. Reloads start with sample data. The PDF generator and fonts load on demand.
- The free consultation action opens an email request. Only set calendarBookingUrl in src/contact.ts after verifying a public Google Calendar booking page offers real 30-minute slots without access to the private calendar.

## Optional hero portrait

Both languages use a single local file at `frontend/src/assets/lisandro-islas.jpg`. Create `src/assets` inside `frontend` if needed. A square JPEG of 800 × 800 px or larger is recommended. Keep the face and hair inside the central circle, with space around the head. Remove private metadata before committing the original to this public repository.

Add or replace the JPEG and run `npm run build` in `frontend`. The build generates a 360 px WebP for the circular frame. To change the crop, adjust `--portrait-focus` in `src/components/HeroPortrait.astro`. The two percentages set horizontal and vertical position. Decrease the second value to show more of the top of a tall image. For a square image, adjust the source framing instead. Without the JPEG, the next build displays the LI monogram in the same space.

## Publication

Only the Pages build of main sets `PORTFOLIO_PRODUCTION=true` to allow indexing of the public pages. Local and preview builds retain `noindex`. GitHub Pages deploys `frontend/dist` from `main` via the manual `pages.yml` workflow. Keep the custom domain in Pages settings and Astro's base at `/`, including during rollbacks. Verify both language URLs, the root redirect and the redirect from `www` after deployment.

Keep the invoice approval step with the operator and avoid disclosing operational thresholds, customer data or original invoices.
