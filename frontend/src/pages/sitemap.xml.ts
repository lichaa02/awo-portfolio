import { site } from "../contact";
import { languages } from "../i18n/content";

export function GET() {
  const urls = languages.map(
    (lang) => "<url><loc>" + site + "/" + lang + "/</loc></url>",
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${urls.join("\n  ")}
</urlset>
`,
    { headers: { "Content-Type": "application/xml" } },
  );
}
