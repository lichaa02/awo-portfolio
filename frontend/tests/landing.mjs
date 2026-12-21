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
  test(lang + " has one guide, two briefs and compatible deep links", () => {
    assert.equal(html.match(/class="guide"/g)?.length, 1);
    assert.equal(html.match(/class="step"/g)?.length, 4);
    assert.equal(html.match(/class="brief"/g)?.length, 2);
    for (const { id } of data.evidence) {
      assert.ok(html.includes('href="#' + id + '"'), id);
    }
    assert.match(html, /id="metodo"[^>]*>\s*<span class="alias" id="pricing"/);
    for (const phase of ["negocio", "analisis", "diseno", "implementacion"]) {
      for (const id of ["metodo", "pricing", "facturas", "devoluciones"]) {
        const target = id + "-" + phase;
        assert.ok(html.includes('id="' + target + '"'), target);
        assert.equal(html.includes('href="#' + target + '"'), id === "metodo");
      }
      assert.equal(html.split('href="#metodo-' + phase + '"').length - 1, 1);
    }
  });
  test(lang + " includes full narrative paragraphs", () => {
    const body = html
      .replace(/<[^>]+>/g, " ")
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
      ...data.lab,
      ...data.result,
      ...data.labels,
      ...data.states,
      ...data.evidence.flatMap((x) => [x.value, x.label, x.detail]),
      ...data.phases.flatMap((x) => [x.name, x.question, ...x.body]),
      ...data.cases.flatMap((x) => [
        ...x.context.split(" · "),
        x.title,
        x.challenge,
        x.solution,
        x.outcome,
        x.indicator,
        ...x.tags,
      ]),
    ];
    for (const text of blocks) assert.ok(body.includes(text), text);
  });
}
