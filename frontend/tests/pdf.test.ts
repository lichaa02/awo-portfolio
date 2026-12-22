import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { email, name, site } from "../src/contact.ts";
import { createProposalPdf } from "../src/commercial/pdf.ts";
import { areas, scenes } from "../src/commercial/scenes.ts";

for (const lang of ["es", "en"] as const) {
  for (const id of areas) {
    test(
      lang + " " + id + " · one A4 with embedded fonts and contact links",
      async (t) => {
        t.mock.method(globalThis, "fetch", async (url: URL) => {
          assert.equal(url.protocol, "file:");
          return new Response(new Uint8Array(await readFile(url)));
        });
        const file = await createProposalPdf(scenes[id][lang], lang);
        const pdf = Buffer.from(file).toString("latin1");
        assert.ok(pdf.startsWith("%PDF-") && pdf.endsWith("%%EOF"));
        assert.equal(pdf.match(/\/Type \/Page\b/g)?.length, 1);
        assert.ok(/\/MediaBox \[0 0 595\.\d+ 841\.\d+\]/.test(pdf));
        assert.equal(pdf.match(/\/ToUnicode\b/g)?.length, 2);
        assert.ok(
          pdf.includes("/Lang (" + (lang === "es" ? "es-AR" : "en-US") + ")"),
        );
        assert.ok(pdf.includes("/Author (" + name + ")"));
        assert.ok(pdf.includes("/URI (mailto:" + email + ")"));
        assert.ok(pdf.includes("/URI (" + site + "/" + lang + "/)"));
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
  await assert.rejects(
    createProposalPdf(scenes.sales.es, "es"),
    /proposal font/,
  );
});
