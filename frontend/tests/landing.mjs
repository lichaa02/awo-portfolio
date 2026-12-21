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
      "tecnologia",
      "contacto",
    ])
      assert.ok(ids.includes(id), id);
    for (const [, target] of html.matchAll(/href="#([^"]+)"/g))
      assert.ok(ids.includes(target), target);
    assert.doesNotMatch(html, /href="[^"]*\/(lab|projects)\//);
  });
  test(lang + " offers six commercial demos directly in the landing", () => {
    assert.ok(html.includes('href="#lab">Lab</a>'));
    assert.deepEqual(
      [...html.matchAll(/data-area="([^"]+)"/g)].map((m) => m[1]),
      ["marketing", "sales", "finance", "logistics", "support", "management"],
    );
    const picker = html.split('id="lab"')[1].split("</section>")[0];
    assert.doesNotMatch(
      picker,
      /AI Workspace Builder|data-start|<input|<select|<dialog|<textarea|interview\//,
    );
    assert.equal(data.nav[4], lang === "es" ? "Sobre mí" : "About me");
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
      assert.equal(
        html.split('href="#metodo-' + phase + '"').length - 1,
        ["analisis", "implementacion"].includes(phase) ? 2 : 1,
      );
    }
  });
  test(
    lang + " has executive graphics, six categories and five supported links",
    () => {
      assert.equal(html.match(/<figure\b[^>]*data-graphic/g)?.length, 4);
      assert.ok(html.includes('aria-label="' + data.visual.comparison + '"'));
      assert.doesNotMatch(
        html.split("<main>")[1].split("</main>")[0],
        /<table|\$10[,.]000|15%|20% ≥/,
      );
      const cards = [
        ...html.matchAll(
          /<article class="capability"[^>]*>([\s\S]*?)<\/article>/g,
        ),
      ].map((m) => m[1]);
      assert.equal(cards.length, 6);
      assert.deepEqual(
        cards.map((card) => card.match(/href="#([^"]+)"/)?.[1]),
        [
          "metodo-analisis",
          "metodo-implementacion",
          "facturas",
          "facturas",
          undefined,
          "facturas",
        ],
      );
      assert.doesNotMatch(cards[4], /<a |<button/);
      const logos = [...html.matchAll(/src="[^"]*\/technology\/([^"]+)"/g)];
      assert.equal(logos.length, 7);
      assert.equal(new Set(logos.map((match) => match[1])).size, 6);
      for (const [, file] of logos) {
        assert.ok(readFileSync("dist/technology/" + file).length > 0);
      }
    },
  );
  test(lang + " separates project tools from functional copy", () => {
    const pillLists = [
      ...html.matchAll(/<ul class="tags">([\s\S]*?)<\/ul>/g),
    ].map(([, list]) => {
      assert.doesNotMatch(list, /<a |<button|tabindex/);
      return [...list.matchAll(/<li>([^<]+)<\/li>/g)].map((m) => m[1].trim());
    });
    assert.deepEqual(pillLists, [
      [
        "Google Sheets",
        "Google Apps Script",
        "JavaScript",
        "REST APIs",
        "Mercado Libre API",
        "ERP",
      ],
      [
        "Python",
        "Flask",
        "Google Cloud",
        "Cloud Run",
        "JavaScript",
        "Docker",
        "ERP",
      ],
      ["Google Sheets", "ERP", "Workflow Design", "Access Control"],
    ]);
    const copy = [
      data.phases[3].body,
      ...data.cases.flatMap((c) => [c.challenge, ...c.solution]),
      html.split('id="metodo-implementacion"')[1].split("</section>")[0],
    ].join(" ");
    assert.doesNotMatch(
      copy,
      /Google Sheets|Apps Script|Python|Flask|Cloud Run|Docker|\bERP\b|Power BI|JavaScript|\bAPIs?\b/,
    );
    const tools = html.split('<ul class="tools">')[1].split("</ul>")[0];
    assert.equal(
      tools
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim(),
      "Google Sheets SQL Power BI",
    );
    assert.match(tools, /<img [^>]*power-bi\.svg[^>]*alt=""/);
  });
  test(lang + " has accessible static project scenes and final metrics", () => {
    assert.equal(
      html.match(/class="illustration"[^>]*aria-hidden="true"/g)?.length,
      2,
    );
    assert.equal(html.match(/class="team"/g)?.length, 3);
    assert.equal(html.match(/class="sheet"/g)?.length, 3);
    assert.match(html, /class="count" aria-hidden="true"><\/span>/);
    for (const label of [
      ...data.returnStates,
      ...data.cases.map((item) => item.indicator),
    ]) {
      assert.equal(html.split(label).length - 1, 1, label);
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
      ...data.pricingTags,
      ...data.capabilities.flatMap((x) => [
        x.title,
        x.body,
        ...(x.link ? [x.link] : []),
      ]),
      ...Object.entries(data.visual)
        .filter(([k]) => k !== "comparison")
        .map(([, v]) => v),
      ...data.evidence.flatMap((x) => [x.value, x.label, x.detail]),
      ...data.phases.flatMap((x) => [x.name, ...x.body.split("\n\n")]),
      ...data.cases.flatMap((x) => [
        ...x.context.split(" · "),
        x.title,
        x.challenge,
        ...x.solution,
        x.indicator,
        ...x.tags,
      ]),
    ];
    for (const text of blocks) assert.ok(body.includes(text), text);
  });
}
