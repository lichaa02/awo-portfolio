import test from "node:test";
import assert from "node:assert/strict";
import { areaFor, demoUrl, fragments } from "../src/commercial/links.ts";
import { areas, scenes } from "../src/commercial/scenes.ts";
import {
  editInputs,
  initialScenario,
  readVisit,
  resetInputs,
} from "../src/commercial/visit.ts";
import { defaults, estimate } from "../src/commercial/estimate.ts";
import {
  copy,
  proposal,
  withEstimate,
  inquiryText,
} from "../src/commercial/plan.ts";

test("public demo links encode only the locale and an approved fragment", () => {
  assert.deepEqual(Object.values(fragments), [
    "#lab-marketing",
    "#lab-ventas",
    "#lab-administracion",
    "#lab-logistica",
    "#lab-atencion",
    "#lab-direccion",
  ]);
  for (const id of areas)
    for (const lang of ["es", "en"] as const) {
      const url = new URL(demoUrl(id, lang));
      assert.equal(url.origin, "https://lisandroislas.com");
      assert.equal(url.search, "");
      assert.equal(url.pathname, "/" + lang + "/");
      assert.equal(areaFor(url.hash), id);
    }
  for (const hash of [
    "#lab",
    "#lab-other",
    "#lab-ventas?volume=999",
    "#lab-__proto__",
  ])
    assert.equal(areaFor(hash), undefined);
});

const numbers = { volume: "120", today: "7", assisted: "3" };
test("editing the example clears permissions, resetting it keeps the draft and panels", () => {
  const start = initialScenario(defaults("finance"));
  assert.ok(start.includePlan && !start.includeInquiry && !start.adjust);
  const custom = editInputs(
    {
      ...start,
      adjust: true,
      writing: true,
      expanded: true,
      draft: "Private text",
      includeInquiry: true,
    },
    numbers,
  );
  assert.ok(!custom.includePlan && !custom.includeInquiry);
  const approved = editInputs(
    { ...custom, includePlan: true },
    { ...numbers, assisted: "4" },
  );
  assert.ok(approved.includePlan && !approved.includeInquiry);
  const reset = resetInputs(approved, defaults("finance"));
  assert.deepEqual(reset, {
    ...start,
    adjust: true,
    writing: true,
    expanded: true,
    draft: "Private text",
  });
});

test("temporary locale handoff rejects stale, wrong, malformed and reloaded visits", () => {
  const visit = {
    finance: editInputs(initialScenario(defaults("finance")), numbers),
    sales: { ...initialScenario(defaults("sales")), draft: "" },
  };
  const url = demoUrl("finance", "en");
  const raw = JSON.stringify({ url, visit, at: 1000, panel: "calculator" });
  assert.deepEqual(readVisit(raw, url, 1200, false), {
    visit,
    panel: "calculator",
  });
  for (const stamp of [0, 16000])
    assert.equal(readVisit(raw, url, stamp, false), undefined);
  assert.equal(readVisit(raw, url, 1200, true), undefined);
  assert.equal(
    readVisit(raw, demoUrl("finance", "es"), 1200, false),
    undefined,
  );
  for (const value of ["{", null, "null"])
    assert.equal(readVisit(value, url, 1200, false), undefined);
});

for (const lang of ["es", "en"] as const) {
  test(
    lang +
      " · export and editable inquiry use separate opt-ins and localized figures",
    () => {
      const { summary, ask } = proposal(scenes.finance[lang], lang);
      const result = estimate("finance", lang, numbers, true).result!;
      const c = copy(lang);
      assert.equal(
        c.discuss,
        lang === "es"
          ? "Quiero implementar esto en mi empresa"
          : "I’d like to implement this at my company",
      );
      const ready = withEstimate(summary, result);
      for (const line of [
        result.status,
        result.volume,
        result.before,
        result.after,
        result.today,
        result.assisted,
        result.label,
        result.difference,
        result.workdays,
        result.workdaysLabel,
        result.throughput!,
        result.throughputLabel,
        result.application,
        result.scope,
        result.note,
      ])
        assert.ok(ready.includes(line), line);
      assert.ok(
        ready.includes(
          lang === "es" ? "Automatización propuesta" : "Proposed automation",
        ),
      );
      assert.ok(!ready.includes(result.annex));
      assert.equal(withEstimate(summary, null), summary);
      assert.equal(inquiryText(ask, null), ask);
      assert.equal(
        inquiryText("Keep my words.", result),
        "Keep my words.\n\n" + result.annex,
      );
      assert.equal(inquiryText("Keep my words.", null), "Keep my words.");
    },
  );
}
