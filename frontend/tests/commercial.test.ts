import test from "node:test";
import assert from "node:assert/strict";
import { areas, scenes } from "../src/commercial/scenes.ts";
import { proposal, copy, pdfFilename } from "../src/commercial/plan.ts";
import { email, mailto } from "../src/contact.ts";

for (const lang of ["es", "en"] as const) {
  for (const id of areas) {
    test(lang + " " + id + " · consistent standalone plan and inquiry", () => {
      const scene = scenes[id][lang],
        labels = copy(lang);
      const { summary, ask, fields, subject } = proposal(scene, lang);
      assert.equal(fields.length, 9);
      assert.equal(labels.steps.length, 5);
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
        assert.ok(summary.includes(s), s);
      }
      assert.equal(
        ask,
        lang === "es"
          ? `Hola, Lisandro. Vi el ejemplo de ${scene.area} y me interesa evaluar cómo podríamos ${scene.task} con las herramientas que usamos hoy. ¿Podemos revisar el proceso juntos?`
          : `Hi Lisandro, I tried the ${scene.area} demo and would like to explore how we could ${scene.task} with the tools we already use. Could we review the process together?`,
      );
      assert.equal(
        subject,
        lang === "es"
          ? "Consulta sobre IA en " + scene.area
          : "AI inquiry — " + scene.area,
      );
      const edited = ask + "\n¿Coste & alcance? Ventas = 10% + IVA #1";
      const draft = new URL(mailto(subject, edited));
      assert.equal(draft.protocol, "mailto:");
      assert.equal(draft.pathname, email);
      assert.equal(email, "lisandro@lisandroislas.com");
      assert.equal(draft.searchParams.get("subject"), subject);
      assert.equal(draft.searchParams.get("body"), edited);
      assert.doesNotMatch(
        summary + ask,
        /\bAWO\b|A Way Out|AI Workspace Builder/i,
      );
      for (const other of areas.filter((a) => a !== id)) {
        const candidate = scenes[other][lang];
        for (const s of [summary, ask]) {
          assert.ok(!s.includes(candidate.title));
          assert.ok(!s.includes(candidate.sample));
        }
      }
    });
  }

  test(lang + " · unique, descriptive PDF filenames", () => {
    const names = areas.map((id) => pdfFilename(scenes[id][lang], lang));
    assert.equal(new Set(names).size, areas.length);
    for (const name of names) {
      assert.match(
        name,
        /^Lisandro-Islas-(?:Propuesta-IA|AI-Proposal)-[A-Za-z-]+\.pdf$/,
      );
    }
    assert.ok(
      names.includes(
        lang === "es"
          ? "Lisandro-Islas-Propuesta-IA-Administracion.pdf"
          : "Lisandro-Islas-AI-Proposal-Finance.pdf",
      ),
    );
  });
}
