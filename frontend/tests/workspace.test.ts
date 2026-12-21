import { test } from "node:test";
import assert from "node:assert/strict";
import { initial, model, update } from "../src/lab/model.ts";
import { projectFiles } from "../src/lab/files.ts";
import {
  approve,
  canApprove,
  decide,
  fixtures,
  startRun,
  summary,
  type Run,
} from "../src/lab/simulation.ts";
import { asHtml, plan } from "../src/lab/plan.ts";
import { tasks } from "../src/lab/templates.ts";
import { tools } from "../src/lab/catalog.ts";
import { readFileSync } from "node:fs";
const ready: Run = { ...startRun(), phase: "ready" };
const campaign = initial("campaign", true);
test("selected tools have local assets and separate authorization", () => {
  for (const k of Object.keys(tools).filter(
    (k) => !["crm", "erp", "other"].includes(k),
  )) {
    const svg = readFileSync("public/workspace/" + k + ".svg", "utf8");
    assert.match(svg, /<svg /);
    assert.doesNotMatch(svg, /<script|href="http/);
  }
  const all = update(campaign, { tools: Object.keys(tools) });
  assert.ok(model(all, "es").available.includes("github"));
  const c = update(all, { primary: { data: "excel" }, blocked: ["canva"] });
  const m = model(c, "es");
  assert.equal(m.data, "Excel");
  assert.ok(!m.sources.includes("sheets") && !m.active.includes("canva"));
  assert.equal(
    model(update(c, { tools: campaign.tools }), "es").data,
    "Google Sheets",
  );
  const removed = update(campaign, { tools: [] });
  assert.equal(removed.destination, "");
  const neutral = model(removed, "en");
  assert.ok(neutral.missing && !neutral.primary.ai);
  assert.ok(!canApprove(neutral, { ...ready, decision: { kind: "omit" } }));
  assert.equal(model(update(removed, { manual: true }), "es").missing, false);
});
test("role changes and stale selections", () => {
  const c = update(campaign, { areas: ["admin", "ops"] });
  assert.equal(c.owner, "admin");
  assert.equal(c.reviewer, "ops");
  assert.equal(model(c, "es").approver, "Operaciones");
  const single = model(update(c, { size: "1" }), "en");
  assert.equal(single.reviewer, "You");
  assert.ok(
    summary(single, { ...ready, handover: true })
      .join(" ")
      .includes("Resume next week"),
  );
});
for (const lang of ["es", "en"] as const) {
  test(lang + " · project templates and plan stay isolated", () => {
    for (const task of tasks) {
      const m = model(update(initial(task), { manual: true }), lang);
      const files = projectFiles(m, ready);
      assert.equal(files.length, 6);
      assert.equal(files[5].files.length, 3);
      const html = asHtml(plan(m, ready), lang);
      assert.ok(html.includes(m.skill) && html.includes(m.title));
      assert.doesNotMatch(html, /https?:|<script/);
      if (task !== "campaign") assert.doesNotMatch(html, /Nube|Canva|Gmail/);
    }
  });
  test(lang + " · offer review changes all deliverables and handover", () => {
    const m = model(campaign, lang);
    assert.equal(projectFiles(m, ready)[2].files[1].context, undefined);
    assert.equal(decide(m, ready, { kind: "confirm", day: 14 }), ready);
    const skip = decide(m, ready, { kind: "omit" });
    assert.ok(approve(m, skip).approved);
    assert.doesNotMatch(JSON.stringify(fixtures(m, skip).drafts), /Nube/);
    const ask = decide(m, ready, { kind: "ask" });
    assert.equal(canApprove(m, ask), false);
    for (const day of [14, 21] as const) {
      const run = decide(m, ask, { kind: "confirm", day });
      const f = fixtures(m, run);
      assert.equal(f.drafts.length, 3);
      assert.match(f.drafts[2].text, /Nube/);
      assert.ok(
        summary(m, { ...run, handover: true })
          .join(" ")
          .includes(f.offers[2].date),
      );
      assert.equal(
        projectFiles(m, run)[2].files[0].table?.rows[2][2],
        f.offers[2].date,
      );
      assert.ok(asHtml(plan(m, run), lang).includes(f.offers[2].date));
    }
  });
  test(lang + " · duplicated sales and user-assigned cases", () => {
    const sales = model(update(initial("report"), { manual: true }), lang);
    assert.equal(
      canApprove(sales, decide(sales, ready, { kind: "hold" })),
      false,
    );
    const net = decide(sales, ready, { kind: "exclude" });
    const amounts = fixtures(sales, net);
    assert.equal(amounts.raw.replace(/\D/g, ""), "780000");
    assert.equal(amounts.total.replace(/\D/g, ""), "600000");
    assert.ok(approve(sales, net).approved);
    const requests = model(
      update(initial("requests"), { manual: true, strict: false }),
      lang,
    );
    const assignment = { kind: "assign", area: "ops" } as const;
    assert.equal(decide(requests, ready, assignment), ready);
    const assigned = decide(requests, { ...ready, checked: true }, assignment);
    assert.equal(fixtures(requests, assigned).signer, requests.area("ops"));
    assert.ok(approve(requests, assigned).approved);
  });
}
