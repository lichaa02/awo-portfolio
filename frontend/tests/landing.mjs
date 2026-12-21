import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Do not insert spaces at tag boundaries: the animated H1 must supply its own.
function textContent(markup) {
  return markup
    .replace(/<[^>]+>/g, "")
    .replaceAll("&amp;", "&")
    .replace(/\s+/g, " ")
    .trim();
}

function links(markup) {
  return [
    ...markup.matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g),
  ];
}

for (const lang of ["es", "en"]) {
  const html = readFileSync("dist/" + lang + "/index.html", "utf8");
  const data = JSON.parse(readFileSync("src/i18n/" + lang + ".json", "utf8"));
  const section = (id) =>
    html.split('id="' + id + '"')[1].split("</section>")[0];
  test(lang + " has one continuous, non-indexable document", () => {
    assert.equal(html.match(/<h1[ >]/g)?.length, 1);
    assert.match(html, /name="robots" content="noindex"/);
    assert.equal(
      textContent(html.match(/<title>(.*?)<\/title>/)[1]),
      data.meta[0],
    );
    assert.ok(
      html.includes('name="description" content="' + data.meta[1] + '"'),
    );
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(ids.length, new Set(ids).size);
    const order = [
      "inicio",
      "servicios",
      "metodo",
      "proyectos",
      "lab",
      "sobre-mi",
      "tecnologia",
      "contacto",
    ];
    assert.deepEqual(
      ids.filter((id) => order.includes(id)),
      order,
    );
    for (const [, target] of html.matchAll(/href="#([^"]+)"/g))
      assert.ok(ids.includes(target), target);
    assert.doesNotMatch(html, /href="[^"]*\/(lab|projects)\//);
  });
  test(
    lang + " renders the approved headline and gives the Lab priority",
    () => {
      const hero = section("inicio").split('class="wrap evidence"')[0];
      const h1 = hero.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)[1];
      const parts =
        lang === "es"
          ? [
              "Transformo tu empresa con",
              "tecnología e inteligencia artificial.",
            ]
          : ["I transform your business with", "technology and AI."];
      assert.equal(textContent(h1), parts.join(" "));
      assert.equal(
        textContent(h1.match(/<em\b[^>]*>([\s\S]*?)<\/em>/)[1]),
        parts[1],
      );
      assert.ok(textContent(hero).includes(data.identity));
      const actions = links(hero);
      assert.deepEqual(
        actions.map(([, href]) => href),
        ["#lab", "#proyectos"],
      );
      assert.match(actions[0][0], /class="[^"]*\bprimary\b/);
      for (const label of [data.actions[0], data.actions[2]])
        assert.ok(textContent(actions[0][2]).includes(label), label);
      assert.equal(textContent(actions[1][2]), data.actions[1]);
    },
  );
  test(
    lang + " links each service to the intended example after the metrics",
    () => {
      assert.ok(section("inicio").includes('class="wrap evidence"'));
      const services = section("servicios");
      assert.ok(textContent(services).includes(data.services.title));
      const rows = links(services);
      assert.deepEqual(
        rows.map(([, href]) => href),
        ["#lab", "#pricing", "#facturas", "#proyectos"],
      );
      rows.forEach(([, , inner], index) => {
        const { title, body } = data.services.items[index];
        const row = textContent(inner);
        for (const label of ["0" + (index + 1), title, body])
          assert.ok(row.includes(label), label);
      });
    },
  );
  test(
    lang + " preserves the original quote and separates inquiry from return",
    () => {
      const about = section("sobre-mi");
      const quote = textContent(
        about.match(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/)[1],
      );
      assert.ok(
        quote.startsWith(
          lang === "es" ? "Lo que más disfruto" : "What I enjoy most",
        ),
      );
      assert.equal(quote, data.about.at(-1));
      assert.ok(
        textContent(about.split("<blockquote")[0]).includes(data.about.at(-2)),
      );
      const contact = section("contacto");
      for (const label of data.contact)
        assert.ok(textContent(contact).includes(label), label);
      assert.ok(contact.includes(data.inquiry));
      assert.ok(
        textContent(
          contact.match(/<button\b[^>]*>([\s\S]*?)<\/button>/)[1],
        ).includes(data.contactActions[0]),
      );
      assert.deepEqual(
        links(contact).map(([, href, inner]) => [href, textContent(inner)]),
        [["#inicio", data.contactActions[1]]],
      );
    },
  );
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
      data.headline.join(" "),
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
