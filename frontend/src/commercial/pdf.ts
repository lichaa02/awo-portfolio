import { jsPDF } from "jspdf";
import { name, site, email } from "../contact.ts";
import { copy, proposal } from "./plan.ts";
import type { Language, Scene } from "./scenes.ts";

const ink = "#17182C",
  violet = "#613DDB",
  body = "#39425C",
  muted = "#505A72";
const paper = "#F4F1FF",
  rule = "#DEDEED";

// Static Latin cuts of the same OFL families used on the site. The browser
// loads them only when this module is requested by the download action.
async function fontFile(url: URL) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Unable to load proposal font");
  const bytes = new Uint8Array(await response.arrayBuffer());
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export async function createProposalPdf(
  scene: Scene,
  lang: Language,
): Promise<Uint8Array<ArrayBuffer>> {
  const [inter, manrope] = await Promise.all([
    fontFile(new URL("./fonts/Inter-Regular.ttf", import.meta.url)),
    fontFile(new URL("./fonts/Manrope-ExtraBold.ttf", import.meta.url)),
  ]);
  const es = lang === "es";
  const locale = es ? "es-AR" : "en-US";
  const date = new Date().toLocaleDateString(locale, { dateStyle: "long" });
  const { fields } = proposal(scene, lang);
  const labels = copy(lang);
  const doc = new jsPDF({
    unit: "pt",
    format: "a4",
    compress: true,
    putOnlyUsedFonts: true,
  });
  doc.setLanguage(locale);
  doc.setProperties({
    title: labels.status + " · " + scene.area,
    author: name,
    creator: name,
    subject: scene.title,
  });
  doc.addFileToVFS("Inter.ttf", inter);
  doc.addFont("Inter.ttf", "Inter", "normal");
  doc.addFileToVFS("Manrope.ttf", manrope);
  doc.addFont("Manrope.ttf", "Manrope", "normal");

  const margin = 40;
  const right = doc.internal.pageSize.getWidth() - margin;
  const width = right - margin;
  const font = (size: number, color: string, bold = false) =>
    doc
      .setFont(bold ? "Manrope" : "Inter", "normal")
      .setFontSize(size)
      .setTextColor(color);
  const line = (y: number) =>
    doc.setDrawColor(rule).setLineWidth(0.7).line(margin, y, right, y);
  const wrap = (text: string, limit: number): string[] =>
    doc.splitTextToSize(text, limit);
  const link = (text: string, url: string, y: number) => {
    font(11, violet, true);
    const x = right - doc.getTextWidth(text);
    doc.textWithLink(text, x, y, { url });
  };

  // The two vector paths match public/li.svg.
  doc.setFillColor(ink).lines(
    [
      [8, 0],
      [-8, 22],
      [12, 0],
      [-3, 7],
      [-18, 0],
    ],
    margin + 6.3,
    33,
    [0.7, 0.7],
    "F",
    true,
  );
  doc.setFillColor(violet).lines(
    [
      [8, 0],
      [-10, 29],
      [-8, 0],
    ],
    margin + 19.6,
    33,
    [0.7, 0.7],
    "F",
    true,
  );
  font(15, ink, true).text(name, margin + 34, 48);
  font(11, violet, true).text(scene.area, right, 47, { align: "right" });
  line(68);
  font(10, violet, true).text(labels.status.toUpperCase(), margin, 94);
  font(10, muted).text(date, right, 94, { align: "right" });

  font(26, ink, true);
  let title = wrap(scene.title, width);
  if (title.length === 2) {
    // Keep a long title balanced instead of leaving a single word on line two.
    const balanced = wrap(scene.title, doc.getTextWidth(scene.title) * 0.58);
    if (balanced.length === 2) title = balanced;
  }
  doc.text(title, margin, 127);
  let y = 127 + (title.length - 1) * 30 + 24;
  font(11.5, body);
  const action = wrap(scene.action, width);
  doc.text(action, margin, y, { lineHeightFactor: 1.4 });
  y += (action.length - 1) * 16.1 + 19;

  const inset = 15;
  const split =
    margin + width * (scene.sample.length >= scene.human.length ? 0.59 : 0.41);
  const textSize = 10.5,
    leading = 14.5;
  const paragraph = { lineHeightFactor: leading / textSize };
  font(textSize, ink);
  const sample = wrap(scene.sample, split - margin - 2 * inset);
  const decision = wrap(scene.human, right - split - 2 * inset);
  const cardHeight = 46 + leading * Math.max(sample.length, decision.length);
  doc
    .setFillColor(paper)
    .roundedRect(margin, y, width, cardHeight, 10, 10, "F");
  doc
    .setDrawColor("#D8D0FB")
    .line(split, y + inset, split, y + cardHeight - inset);
  font(10.5, violet, true)
    .text(
      es ? "Ejemplo de resultado" : "Example output",
      margin + inset,
      y + 22,
    )
    .text(labels.decision, split + inset, y + 22);
  font(textSize, ink)
    .text(sample, margin + inset, y + 41, paragraph)
    .text(decision, split + inset, y + 41, paragraph);
  y += cardHeight + 34;
  font(18, ink, true).text(es ? "Cómo empezar" : "Getting started", margin, y);
  y += 14;

  // The title and decision are already featured above. Use the same task,
  // resources, workflow and pilot as the on-screen plan and the text summary.
  const valueX = margin + 140;
  font(textSize, body);
  const rows = [...fields.slice(0, 6), fields[8]].map(([label, value]) => ({
    label,
    lines: wrap(value, right - valueX),
  }));
  const tableEnd = 671;
  const textHeight = rows.reduce(
    (height, row) => height + row.lines.length * leading,
    0,
  );
  const padding = (tableEnd - y - textHeight) / (2 * rows.length);
  if (padding < 2) throw new Error("Proposal exceeds the A4 layout");
  for (const { label, lines } of rows) {
    line(y);
    const baseline = y + padding + textSize;
    font(10.5, ink, true).text(label, margin, baseline);
    font(textSize, body).text(lines, valueX, baseline, paragraph);
    y += padding * 2 + lines.length * leading;
  }
  line(tableEnd);
  const note = es
    ? "Ejemplo con datos ficticios. Las herramientas y los permisos necesarios se validan con tu equipo antes de implementar la solución."
    : "This example uses sample data. We’ll confirm the tools and permissions with your team before implementation.";
  font(9.8, muted).text(note, margin, 693, {
    maxWidth: width,
    lineHeightFactor: 1.4,
  });
  doc.setDrawColor(violet).setLineWidth(1.5).line(margin, 741, right, 741);
  font(15, ink, true).text(
    es ? "Hablemos de tu proceso" : "Let’s discuss your workflow",
    margin,
    770,
  );
  font(11, body).text(name, margin, 792);
  link(email, "mailto:" + email, 770);
  const portfolio = site + "/" + lang + "/";
  link(portfolio.replace("https://", ""), portfolio, 792);
  return new Uint8Array(doc.output("arraybuffer"));
}
