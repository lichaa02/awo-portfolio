import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { calendarBookingUrl, mailto } from "../src/contact.ts";

const origin = "https://lisandroislas.com";

const production = process.env.PORTFOLIO_PRODUCTION === "true";
test("robots and sitemap expose only the public language pages for indexing", () => {
  const policy = readFileSync("dist/robots.txt", "utf8");
  assert.equal(
    policy,
    "User-agent: *\n" +
      (production
        ? "Allow: /\nSitemap: " + origin + "/sitemap.xml\n"
        : "Disallow: /\n"),
  );
  const sitemap = readFileSync("dist/sitemap.xml", "utf8");
  assert.deepEqual(
    [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]),
    [origin + "/es/", origin + "/en/"],
  );
});

function checkRedirect(path, target) {
  const html = readFileSync("dist" + path + "index.html", "utf8");
  assert.equal(
    html.includes('name="robots" content="noindex"'),
    path !== "/" || !production,
    path,
  );
  assert.ok(
    html.includes('http-equiv="refresh" content="0;url=' + target + '"'),
    path,
  );
  assert.ok(html.includes('<a href="' + target + '"'), path);
  assert.ok(
    html.includes(
      'rel="canonical" href="' + origin + target.split("#")[0] + '"',
    ),
    path,
  );
  assert.ok(html.includes('rel="icon" href="/li.svg"'), path);
}

test("the domain root redirects to Spanish", () => checkRedirect("/", "/es/"));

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
  test(
    lang + " serves resources and language links from the domain root",
    () => {
      const canonical = origin + "/" + lang + "/";
      assert.ok(html.includes('rel="canonical" href="' + canonical + '"'));
      assert.ok(html.includes('property="og:url" content="' + canonical + '"'));
      assert.ok(html.includes('rel="icon" href="/li.svg"'));
      const other = lang === "es" ? "en" : "es";
      assert.ok(html.includes('id="locale" href="/' + other + '/"'));
      assert.ok(!/lichaa02\.github\.io|\/awo-portfolio\//i.test(html));
      for (const [, url] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
        if (
          url.startsWith("#") ||
          url.startsWith("mailto:") ||
          url === calendarBookingUrl ||
          url.startsWith(origin + "/")
        )
          continue;
        assert.match(url, /^\/(?!\/)/);
        const file = "dist" + (url.endsWith("/") ? url + "index.html" : url);
        assert.ok(existsSync(file), file);
      }
    },
  );
  test(lang + " keeps the original project and Lab deep links", () => {
    const routes = {
      projects: "proyectos",
      "projects/meli-pricing": "pricing",
      "projects/facturas": "facturas",
      "projects/logistica-inversa": "devoluciones",
      lab: "lab",
      "lab/pricing": "lab",
      "lab/dashboard": "lab",
    };
    for (const [route, id] of Object.entries(routes)) {
      checkRedirect("/" + lang + "/" + route + "/", "/" + lang + "/#" + id);
      assert.ok(html.includes('id="' + id + '"'), id);
    }
  });
  test(
    lang + " exposes the localized social preview, Person and alternate URLs",
    () => {
      for (const [code, path] of [
        ["es", "/es/"],
        ["en", "/en/"],
        ["x-default", "/"],
      ])
        assert.ok(
          html.includes(
            'rel="alternate" hreflang="' +
              code +
              '" href="' +
              origin +
              path +
              '"',
          ),
        );
      const image = "/social/" + lang + ".png";
      for (const tag of ['property="og:image"', 'name="twitter:image"']) {
        assert.ok(html.includes(tag + ' content="' + origin + image + '"'));
      }
      assert.ok(
        html.includes('name="twitter:card" content="summary_large_image"'),
      );
      assert.ok(
        html.includes(
          'property="og:image:alt" content="Lisandro Islas · ' +
            data.headline.join(" "),
        ),
      );
      const bytes = readFileSync("dist" + image);
      assert.equal(bytes.readUInt32BE(16), 1200);
      assert.equal(bytes.readUInt32BE(20), 630);
      const person = JSON.parse(
        html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1],
      );
      assert.equal(person["@type"], "Person");
      assert.equal(person.name, "Lisandro Islas");
      assert.equal(person.jobTitle, data.identity.split(" · ")[1]);
      assert.equal(person.url, origin + "/");
      assert.ok(!/\bAWO\b|A Way Out/i.test(html));
    },
  );
  // Pricing contains nested sections. Read through its closing action as well.
  const sections = [...html.matchAll(/<section\b[^>]*\bdata-main\b[^>]*>/g)];
  const order = sections.map(([tag]) => tag.match(/\bid="([^"]+)"/)[1]);
  const section = (id) => {
    const index = order.indexOf(id);
    assert.notEqual(index, -1, id);
    return html.slice(sections[index].index, sections[index + 1]?.index);
  };
  test(
    lang + " has one continuous document with environment-specific indexing",
    () => {
      assert.equal(html.match(/<h1[ >]/g)?.length, 1);
      assert.equal(
        html.includes('name="robots" content="noindex"'),
        !production,
      );
      assert.equal(
        textContent(html.match(/<title>(.*?)<\/title>/)[1]),
        data.meta[0],
      );
      assert.ok(
        html.includes('name="description" content="' + data.meta[1] + '"'),
      );
      const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
      assert.equal(ids.length, new Set(ids).size);
      assert.deepEqual(order, [
        "inicio",
        "lab",
        "servicios",
        "proyectos",
        "metodo",
        "proyectos-seleccionados",
        "sobre-mi",
        "tecnologia",
        "contacto",
      ]);
      for (const [, target] of html.matchAll(/href="#([^"]+)"/g))
        assert.ok(ids.includes(target), target);
      assert.doesNotMatch(html, /href="[^"]*\/(lab|projects)\//);
    },
  );
  test(
    lang + " follows the same six destinations in the main and mobile menu",
    () => {
      const menu = html.split('id="mainnav"')[1].split("</nav>")[0];
      const items = links(menu);
      assert.deepEqual(
        items.map(([, href]) => href),
        [
          "#inicio",
          "#lab",
          "#servicios",
          "#proyectos",
          "#sobre-mi",
          "#contacto",
        ],
      );
      assert.deepEqual(
        items.map(([, , inner]) => textContent(inner)),
        lang === "es"
          ? [
              "Inicio",
              "IA Lab",
              "Servicios",
              "Proyectos",
              "Sobre mí",
              "Contacto",
            ]
          : ["Home", "AI Lab", "Services", "Projects", "About me", "Contact"],
      );
      assert.match(html, /<button\b[^>]*aria-controls="mainnav"/);
    },
  );
  test(
    lang + " renders the approved headline and gives the Lab priority",
    () => {
      const hero = section("inicio");
      const h1 = hero.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)[1];
      const parts =
        lang === "es"
          ? [
              "Automatizá tu empresa con",
              "tecnología e Inteligencia Artificial.",
            ]
          : [
              "Automate your business with",
              "technology and artificial intelligence.",
            ];
      assert.deepEqual(data.headline, parts);
      assert.equal(textContent(h1), parts.join(" "));
      assert.equal(
        textContent(h1.match(/<em\b[^>]*>([\s\S]*?)<\/em>/)[1]),
        parts[1],
      );
      assert.ok(textContent(hero).includes(data.status));
      const actions = links(hero);
      assert.deepEqual(
        actions.map(([, href]) => href),
        ["#lab", "#proyectos", "#sobre-mi"],
      );
      assert.match(actions[0][0], /class="[^"]*\bprimary\b/);
      assert.equal(data.actions[0], data.actions[2]);
      for (const label of [data.actions[0], data.actions[2]])
        assert.ok(textContent(actions[0][2]).includes(label), label);
      assert.equal(textContent(actions[1][2]), data.actions[1]);
    },
  );
  test(
    lang + " introduces the professional once after the main actions",
    () => {
      const hero = section("inicio");
      const [, projects, about] = links(hero);
      const profile = hero.slice(
        projects.index + projects[0].length,
        about.index,
      );
      assert.equal(textContent(hero).split("Lisandro Islas").length - 1, 1);
      assert.ok(textContent(profile).includes(data.identity));
      const summary =
        lang === "es"
          ? [
              "Empecé a desarrollar herramientas para resolver problemas que yo mismo enfrentaba en mi trabajo, desde gestionar miles de publicaciones hasta coordinar procesos entre distintas áreas de una empresa.",
              "Hoy combino esa experiencia operativa con el desarrollo tecnológico y la inteligencia artificial para construir soluciones adaptadas a la realidad de cada negocio.",
            ]
          : [
              "I started building tools to solve problems I faced firsthand, from managing thousands of listings to coordinating work across departments.",
              "Today, I combine that experience in operations with software development and AI to build solutions that fit the way each business works.",
            ];
      const paragraphs = [...profile.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)];
      assert.deepEqual(data.hero.summary, summary);
      assert.deepEqual(
        paragraphs.slice(-2).map(([, inner]) => textContent(inner)),
        summary,
      );
      const label = lang === "es" ? "Conocé más sobre mí" : "More about me";
      assert.equal(data.hero.aboutLink, label);
      assert.equal(textContent(about[2]), label);
    },
  );
  test(lang + " links each service to the intended example", () => {
    const services = section("servicios");
    assert.ok(textContent(services).includes(data.services.title));
    const rows = links(services);
    for (const tag of data.services.items[0].tags)
      assert.ok(textContent(rows[0][2]).includes(tag));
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
  });
  test(
    lang + " introduces the projects with all three metrics exactly once",
    () => {
      const experience = section("proyectos");
      const heading = experience.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/)[1];
      const parts =
        lang === "es"
          ? ["¿Qué pasa cuando", "hacerlo a mano deja de ser viable?"]
          : ["What happens when", "manual work can’t keep up?"];
      assert.equal(textContent(heading), parts.join(" "));
      assert.equal(
        textContent(heading.match(/<em\b[^>]*>([\s\S]*?)<\/em>/)[1]),
        parts[1],
      );
      assert.deepEqual(
        data.evidence.map((x) => x.value),
        [lang === "es" ? "8.000+" : "8,000+", "20+", "3"],
      );
      const metrics = links(experience);
      assert.deepEqual(
        metrics.map(([, href]) => href),
        ["#pricing", "#facturas", "#devoluciones"],
      );
      for (const { id, value, label, detail } of data.evidence) {
        const metric = metrics.find(([, href]) => href === "#" + id);
        assert.ok(metric, id);
        for (const text of [value, label, detail])
          assert.ok(textContent(metric[2]).includes(text), text);
        assert.equal(textContent(html).split(detail).length - 1, 1, detail);
      }
    },
  );
  test(
    lang +
      " preserves the original quote and gives consultation requests priority",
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
      const email = "lisandro@lisandroislas.com";
      const { compose, copy, subject, back } = data.contactActions;
      const meeting = data.consultation;
      assert.ok(textContent(contact).includes(meeting.details));
      assert.ok(contact.includes('aria-describedby="consultation-details"'));
      if (calendarBookingUrl) {
        assert.match(
          calendarBookingUrl,
          /^https:\/\/(?:calendar\.app\.google\/|calendar\.google\.com\/calendar\/appointments\/schedules\/)\S+$/,
        );
      } else {
        assert.equal(
          meeting.subject,
          lang === "es"
            ? "Solicitud de reunión inicial"
            : "Free consultation request",
        );
        assert.match(meeting.message, /30 (?:minutos)|30-minute/);
        assert.ok(!textContent(contact).includes(meeting.book));
      }
      assert.equal(
        subject,
        lang === "es" ? "Consulta sobre un proyecto" : "Project inquiry",
      );
      assert.ok(textContent(contact).includes(email));
      assert.ok(contact.includes('id="copy-email"'));
      assert.ok(textContent(contact).includes(copy));
      assert.deepEqual(
        links(contact).map(([, href, inner]) => [
          href.replaceAll("&amp;", "&"),
          textContent(inner),
        ]),
        [
          [
            calendarBookingUrl || mailto(meeting.subject, meeting.message),
            calendarBookingUrl ? meeting.book : meeting.request,
          ],
          [
            "mailto:" + email + "?subject=" + encodeURIComponent(subject),
            compose,
          ],
          ["#inicio", back],
        ],
      );
    },
  );
  test(lang + " offers six commercial demos directly in the landing", () => {
    const picker = section("lab");
    assert.deepEqual(
      [...picker.matchAll(/data-area="([^"]+)"/g)].map((m) => m[1]),
      ["marketing", "sales", "finance", "logistics", "support", "management"],
    );
    assert.doesNotMatch(
      picker,
      /AI Workspace Builder|data-start|<input|<select|<dialog|<textarea|interview\//,
    );
  });
  test(lang + " has one guide, two briefs and compatible deep links", () => {
    const pricing = section("metodo");
    const selected = section("proyectos-seleccionados");
    const phases = ["negocio", "analisis", "diseno", "implementacion"];
    const guides = pricing.match(/<nav\b[^>]*>[\s\S]*?<\/nav>/g);
    assert.equal(guides?.length, 1);
    const label = lang === "es" ? "Cómo trabajo" : "How I work";
    assert.ok(guides[0].includes('aria-label="' + label + '"'));
    assert.ok(textContent(guides[0]).includes(label));
    assert.deepEqual(
      links(guides[0]).map(([, href]) => href),
      phases.map((phase) => "#metodo-" + phase),
    );
    assert.deepEqual(
      links(pricing)
        .filter(([, url]) => url === "#proyectos-seleccionados")
        .map(([, , inner]) => textContent(inner)),
      [data.moreProjects, data.result.at(-1)],
    );
    assert.ok(pricing.includes('id="pricing"'));
    assert.ok(
      links(pricing).some(
        ([, href, inner]) =>
          href === "#proyectos-seleccionados" &&
          textContent(inner) === data.result.at(-1),
      ),
    );
    assert.doesNotMatch(selected, /href="#(?:metodo|pricing)"/);
    assert.deepEqual(
      [...selected.matchAll(/<article\b[^>]*\bid="([^"]+)"/g)].map(
        ([, id]) => id,
      ),
      ["facturas", "devoluciones"],
    );
    for (const phase of phases) {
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
    lang + " has executive graphics, six categories and six supported links",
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
          "lab",
          "facturas",
        ],
      );
      for (const tag of [
        "ChatGPT",
        "Codex",
        "Skills",
        lang === "es" ? "Conectores" : "Connectors",
      ])
        assert.ok(textContent(cards[4]).includes(tag));
      const logos = [...html.matchAll(/src="[^"]*\/technology\/([^"]+)"/g)];
      assert.equal(logos.length, 7);
      assert.equal(new Set(logos.map((match) => match[1])).size, 6);
      for (const [, file] of logos) {
        assert.ok(readFileSync("dist/technology/" + file).length > 0);
      }
    },
  );
  test(lang + " explains when pricing applied a change in phase 04", () => {
    const expected =
      lang === "es"
        ? "El sistema comparaba nuestras ofertas con las de la competencia y determinaba el precio necesario para competir por la posición destacada en el catálogo de Mercado Libre. Cuando ese precio respetaba las reglas comerciales y la rentabilidad mínima definida por el equipo, lo aplicaba automáticamente."
        : "The system compared our offers against competitors’ and identified the price needed to compete for the featured spot in Mercado Libre’s catalog. When that price met the team’s business rules and minimum margin requirements, the system applied it automatically.";
    const implementation = section("metodo")
      .split('id="metodo-implementacion"')[1]
      .split("</section>")[0];
    assert.equal(data.phases[3].body, expected);
    assert.equal(
      textContent(implementation.match(/<p\b[^>]*>([\s\S]*?)<\/p>/)[1]),
      expected,
    );
  });
  test(
    lang + " distinguishes daily listing checks from automatic price changes",
    () => {
      const pricing = section("metodo");
      const closing = pricing.split('<div class="closing">')[1];
      const metrics = closing.match(
        /<dl class="pricing-metrics">([\s\S]*?)<\/dl>/,
      );
      assert.ok(metrics);
      assert.ok(metrics.index < closing.indexOf('<ul class="tags">'));
      const rows = [
        ...metrics[1].matchAll(/<dt>([^<]+)<\/dt>\s*<dd>([^<]+)<\/dd>/g),
      ];
      assert.deepEqual(
        rows.map(([, label, value]) => [value, label]),
        lang === "es"
          ? [
              ["8.000+", "Publicaciones gestionadas"],
              ["16.000+", "Evaluaciones diarias"],
              ["≈10 min", "Por ejecución"],
              ["0", "Intervenciones manuales en una ejecución normal"],
            ]
          : [
              ["8,000+", "Listings managed"],
              ["16,000+", "Listing checks per day"],
              ["~10 min", "Per run"],
              ["0", "Manual interventions during a standard run"],
            ],
      );
      const outcome =
        lang === "es"
          ? "dos veces al día, todos los días"
          : "twice a day, every day";
      assert.ok(textContent(closing).includes(outcome));
      assert.doesNotMatch(textContent(pricing), /\b(?:IA|AI)\b/);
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
      /Google Sheets|Apps Script|Python|Flask|Cloud Run|Docker|Power BI|JavaScript|\bAPIs?\b/,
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
