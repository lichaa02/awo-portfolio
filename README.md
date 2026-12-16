# AWO Portfolio

Bilingual static portfolio and interactive ecommerce examples. The Astro application lives in frontend. React islands handle chart controls and pricing. The preview has no backend, analytics or external data access.

## Local development

Use Node 24 and npm from the frontend directory.

```sh
npm ci
npm test
npm run check
npm run build
npm run preview
```

Open /awo-portfolio/es/ or /awo-portfolio/en/ on the printed origin. Use npm run dev for live editing.

## Design and scope

The home page pairs a first-person profile with interactive process diagrams illustrating three business decisions. A light canvas, violet highlights, Manrope headings and Inter labels separate actions from data. A shared layout and language-aware routes keep project briefs and lab pages independently accessible.

The chart in the Lab compares the selected period with the preceding equal period using fixed synthetic order volumes and average basket sizes. Contribution uses a fictional 14% rate and ARS 5,800 variable cost per order. Pricing models a separate single sale. Contribution equals price less product cost, shipping and commission on price. Margin divides contribution by price. No financing or tax is modeled.

All copy is provisional. Review case disclosures, language, contact channel and availability before release. Detailed case evidence, invoice demo and full dashboard are pending. Keep real workbooks, credentials and private information outside this repository.

## Release

The Pages workflow runs only on manual dispatch. After approval, select GitHub Actions as the Pages source and run the workflow on main. Only frontend/dist is uploaded. No personal access token is required. For a custom domain update site and base in astro.config.mjs, configure Pages DNS and retest both locales. Remove the preview noindex directive only when indexing is approved.
