import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

for (const lang of ["es", "en"]) {
  const html = readFileSync("dist/" + lang + "/index.html", "utf8");
  const data = JSON.parse(readFileSync("src/i18n/" + lang + ".json", "utf8"));
  test(lang + " has one continuous, non-indexable document", () => {
    assert.equal(html.match(/<h1[ >]/g)?.length, 1);
    assert.match(html, /name="robots" content="noindex"/);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(ids.length, new Set(ids).size);
    for (const id of [
      "inicio",
      "metodo",
      "proyectos",
      "lab",
      "sobre-mi",
      "contacto",
    ])
      assert.ok(ids.includes(id), id);
    for (const [, target] of html.matchAll(/href="#([^"]+)"/g))
      assert.ok(ids.includes(target), target);
    assert.doesNotMatch(html, /href="[^"]*\/(lab|projects)\//);
  });
  test(lang + " has four complete journeys and paired phase links", () => {
    for (const phase of ["negocio", "analisis", "diseno", "implementacion"]) {
      for (const id of ["metodo", "pricing", "facturas", "devoluciones"]) {
        const target = id + "-" + phase;
        assert.ok(html.includes('id="' + target + '"'), target);
        assert.ok(html.includes('href="#' + target + '"'), target);
      }
      assert.equal(html.split('href="#metodo-' + phase + '"').length - 1, 4);
    }
  });
  test(lang + " includes full narrative paragraphs", () => {
    const body = html
      .replace(/<[^>]+>/g, "")
      .replaceAll("&amp;", "&")
      .replace(/\s+/g, " ");
    const blocks = [
      data.headline,
      ...data.intro,
      ...data.method,
      ...data.projects,
      ...data.about,
      ...data.tech,
      ...data.contact,
      ...data.phases.flatMap((x) => [x.question, x.body, x.link]),
      ...data.cases.flatMap((x) => [x.question, ...x.paragraphs, x.closing]),
    ];
    for (const text of blocks) assert.ok(body.includes(text), text);
  });
}
