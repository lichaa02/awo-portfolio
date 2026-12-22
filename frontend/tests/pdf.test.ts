import test, { type TestContext } from "node:test";
import { jsPDF } from "jspdf";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { email, name } from "../src/contact.ts";
import { defaults, estimate } from "../src/commercial/estimate.ts";
import { demoUrl } from "../src/commercial/links.ts";
import { createProposalPdf } from "../src/commercial/pdf.ts";
import { areas } from "../src/commercial/scenes.ts";

// Capture the typeset labels before jsPDF encodes the custom fonts.
function watchImpact(t: TestContext) {
  t.mock.method(globalThis, "fetch", async (url: URL) => {
    assert.equal(url.protocol, "file:");
    return new Response(new Uint8Array(await readFile(url)));
  });

  const labels: string[] = [];
  const capture = [
    "preProcessText",
    function (this: jsPDF, data: { text: string[] }) {
      if (this.getNumberOfPages() === 2) labels.push(data.text.join(" "));
    },
  ];
  jsPDF.API.events.push(capture);
  t.after(() => {
    jsPDF.API.events.splice(jsPDF.API.events.indexOf(capture), 1);
  });
  return labels;
}

for (const lang of ["es", "en"] as const) {
  for (const id of areas) {
    test(
      lang + " " + id + " · optional impact page and direct links on every A4",
      async (t) => {
        const impactText = watchImpact(t);
        const sample = estimate(id, lang, defaults(id), false).result;
        assert.ok(sample);
        for (const impact of [null, sample]) {
          impactText.length = 0;
          const file = await createProposalPdf(id, lang, impact);
          if (impact) {
            for (const label of [
              sample.question,
              sample.volume,
              sample.label,
              sample.difference,
              sample.workdaysLabel,
              sample.workdays,
              sample.throughputLabel,
              sample.throughput,
              sample.before,
              sample.after,
              sample.today,
              sample.assisted,
              sample.note,
              sample.scope,
              sample.application,
              sample.capacityDescription,
            ])
              assert.ok(
                label && impactText.includes(label),
                label ?? "throughput",
              );
            assert.ok(!impactText.includes(impact.annex));
          } else assert.deepEqual(impactText, []);
          const pdf = Buffer.from(file).toString("latin1");
          assert.ok(pdf.startsWith("%PDF-") && pdf.endsWith("%%EOF"));
          const pages = impact ? 2 : 1;
          assert.equal(pdf.match(/\/Type \/Page\b/g)?.length, pages);
          assert.equal(
            pdf.match(/\/MediaBox \[0 0 595\.\d+ 841\.\d+\]/g)?.length,
            pages,
          );
          assert.equal(pdf.match(/\/ToUnicode\b/g)?.length, 2);
          assert.ok(
            pdf.includes("/Lang (" + (lang === "es" ? "es-AR" : "en-US") + ")"),
          );
          assert.ok(pdf.includes("/Author (" + name + ")"));
          const links = [...pdf.matchAll(/\/URI \(([^)]+)\)/g)].map(
            (match) => match[1],
          );
          assert.deepEqual(
            links,
            Array(pages)
              .fill(["mailto:" + email, demoUrl(id, lang)])
              .flat(),
          );
        }
      },
    );
  }
}

test("Impact omits unavailable throughput and handles very small or additional workloads", async (t) => {
  const labels = watchImpact(t);
  for (const [today, assisted] of [
    ["5", "0"],
    ["0.01", "9999"],
    ["0.02", "0.01"],
    ["9999", "0.01"],
  ]) {
    const sample = estimate(
      "finance",
      "es",
      { volume: today === "0.02" ? "1" : "999999", today, assisted },
      true,
    ).result!;
    labels.length = 0;
    await createProposalPdf("finance", "es", sample);
    for (const value of [
      sample.difference,
      sample.workdays,
      sample.workdaysLabel,
      sample.throughput,
      sample.intervention,
    ])
      if (value) assert.ok(labels.includes(value), value);
    assert.equal(
      labels.includes(sample.throughputLabel),
      sample.throughput !== null,
    );
  }
});

test("A missing font stops the export rather than delivering a corrupt proposal", async (t) => {
  t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 404 }),
  );
  await assert.rejects(createProposalPdf("sales", "es"), /proposal font/);
});
