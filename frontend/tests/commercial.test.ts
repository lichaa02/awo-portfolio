import test from "node:test";
import assert from "node:assert/strict";
import { areas, scenes } from "../src/commercial/scenes.ts";
import { proposal, asHtml, copy } from "../src/commercial/plan.ts";

for (const lang of ["es", "en"] as const) {
  for (const id of areas) {
    test(lang + " " + id + " · consistent standalone plan and inquiry", () => {
      const scene = scenes[id][lang],
        labels = copy(lang);
      const { summary, ask, fields } = proposal(scene, lang);
      const html = asHtml(scene, lang);
      assert.equal(fields.length, 9);
      assert.ok(html.startsWith('<!doctype html><html lang="' + lang + '">'));
      assert.doesNotMatch(
        html,
        /<script|https?:|<iframe|<link|<form|<img|mailto:|AI Workspace Builder/i,
      );
      const text = html.replaceAll("&amp;", "&");
      for (const s of [
        scene.title,
        scene.area,
        scene.action,
        scene.sample,
        scene.human,
        labels.validation,
        labels.notice,
        ...fields.flat(),
      ]) {
        assert.ok(text.includes(s) && summary.includes(s), s);
      }
      assert.ok(ask.includes(scene.area) && ask.includes(scene.task));
      assert.ok(ask.includes("Lisandro"));
      assert.doesNotMatch(ask, /\[.*\]/);
      for (const other of areas.filter((a) => a !== id)) {
        const candidate = scenes[other][lang];
        for (const s of [text, summary, ask]) {
          assert.ok(!s.includes(candidate.title));
          assert.ok(!s.includes(candidate.sample));
        }
      }
    });
  }
}
test("the printable example escapes markup", () => {
  const m = scenes.marketing.es;
  const html = asHtml({ ...m, title: "<b>A & B</b>" }, "es");
  assert.ok(html.includes("&lt;b&gt;A &amp; B&lt;/b&gt;"));
});
