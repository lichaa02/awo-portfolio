import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { email, name } from "../src/contact.ts";
import { defaults, estimate } from "../src/commercial/estimate.ts";
import { demoUrl } from "../src/commercial/links.ts";
import { createProposalPdf } from "../src/commercial/pdf.ts";
import { areas } from "../src/commercial/scenes.ts";

for (const lang of ["es", "en"] as const) {
  for (const id of areas) {
    test(
      lang + " " + id + " · optional impact page and direct links on every A4",
      async (t) => {
        t.mock.method(globalThis, "fetch", async (url: URL) => {
          assert.equal(url.protocol, "file:");
          return new Response(new Uint8Array(await readFile(url)));
        });
        const sample = estimate(id, lang, defaults(id), false).result;
        assert.ok(sample);
        for (const impact of [null, sample]) {
          const file = await createProposalPdf(id, lang, impact);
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

test("A missing font stops the export rather than delivering a corrupt proposal", async (t) => {
  t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 404 }),
  );
  await assert.rejects(createProposalPdf("sales", "es"), /proposal font/);
});
