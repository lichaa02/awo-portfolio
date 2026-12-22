import { site } from "../contact";
import { indexable } from "../metadata";

export function GET() {
  const policy = indexable
    ? "Allow: /\nSitemap: " + site + "/sitemap.xml"
    : "Disallow: /";
  return new Response("User-agent: *\n" + policy + "\n");
}
