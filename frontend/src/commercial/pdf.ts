import { jsPDF } from "jspdf";
import { name, email } from "../contact.ts";
import type { Estimate } from "./estimate.ts";
import { demoUrl } from "./links.ts";
import { copy, proposal } from "./plan.ts";
import { scenes, type Area, type Language } from "./scenes.ts";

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
  area: Area,
  lang: Language,
  estimate?: Estimate | null,
): Promise<Uint8Array<ArrayBuffer>> {
  const [inter, manrope] = await Promise.all([
    fontFile(new URL("./fonts/Inter-Regular.ttf", import.meta.url)),
    fontFile(new URL("./fonts/Manrope-ExtraBold.ttf", import.meta.url)),
  ]);
  const scene = scenes[area][lang];
  const url = demoUrl(area, lang);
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

  function header(status: string, heading: string) {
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
    font(10, violet, true).text(status, margin, 94);
    font(10, muted).text(date, right, 94, { align: "right" });

    font(26, ink, true);
    let title = wrap(heading, width);
    if (title.length === 2) {
      // Keep a long title balanced instead of leaving a single word on line two.
      const balanced = wrap(
        heading,
        Math.min(width, doc.getTextWidth(heading) * 0.58),
      );
      if (balanced.length === 2) title = balanced;
    }
    doc.text(title, margin, 127);
    return 127 + (title.length - 1) * 30 + 24;
  }

  function footer() {
    doc.setDrawColor(violet).setLineWidth(1.5).line(margin, 741, right, 741);
    font(15, ink, true).text(
      es ? "Hablemos de tu proceso" : "Let’s discuss your workflow",
      margin,
      770,
    );
    font(11, body).text(name, margin, 792);
    link(email, "mailto:" + email, 770);
    link(url.replace("https://", ""), url, 792);
  }

  let y = header(labels.status.toUpperCase(), scene.title);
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
  const table = [...fields.slice(0, 6), fields[8]];
  font(textSize, ink, true);
  const valueX =
    margin + 16 + Math.max(...table.map(([label]) => doc.getTextWidth(label)));
  font(textSize, body);
  const rows = table.map(([label, value]) => ({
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
  footer();

  if (estimate) {
    doc.addPage();
    y = header(estimate.status, estimate.question);
    const first = margin + width * (estimate.throughput ? 0.405 : 0.56);
    const second = estimate.throughput ? margin + width * 0.67 : right;
    doc.setFillColor(paper).roundedRect(margin, y, width, 106, 10, 10, "F");
    let secondarySize = 25;
    function metric(
      left: number,
      end: number,
      value: string,
      label: string,
      primary = false,
    ) {
      const x = left + inset;
      const room = end - left - 2 * inset;
      if (left !== margin)
        doc.setDrawColor("#D8D0FB").line(left, y + 19, left, y + 87);
      // Keep the full precision supplied by the simulator even for large teams.
      const size = primary ? 38 : secondarySize;
      font(size, primary ? violet : ink, true);
      const fitted = size * Math.min(1, room / doc.getTextWidth(value));
      if (primary) secondarySize = Math.min(secondarySize, fitted * 0.8);
      doc.setFontSize(fitted).text(value, x, y + 50);
      font(primary ? 12 : 11, ink, true);
      doc.text(wrap(label, room), x, y + 72, { lineHeightFactor: 1.25 });
    }
    metric(margin, first, estimate.difference, estimate.label, true);
    metric(first, second, estimate.workdays, estimate.workdaysLabel);
    if (estimate.throughput)
      metric(second, right, estimate.throughput, estimate.throughputLabel);
    y += 106;
    if (estimate.capacityDescription) {
      font(10.5, body);
      const capacity = wrap(estimate.capacityDescription, width);
      doc.text(capacity, margin, y + 18, { lineHeightFactor: 1.4 });
      y += capacity.length * 14.7 + 6;
    }
    y += 36;
    font(18, ink, true).text(
      es ? "Comparación mensual" : "Monthly comparison",
      margin,
      y,
    );
    font(11.5, body).text(estimate.volume, margin, y + 21);
    y += 54;
    function bar(
      label: string,
      total: string,
      rate: string,
      ratio: number,
      color: string,
    ) {
      font(13, ink, true).text(label, margin, y);
      font(15, color, true).text(total, right, y, { align: "right" });
      const track = (length: number, fill: string) => {
        const r = Math.min(length / 2, 5);
        doc
          .setFillColor(fill)
          .roundedRect(margin, y + 12, length, 10, r, r, "F");
      };
      track(width, "#ECECF5");
      if (ratio > 0) track(width * ratio, color);
      font(11, body).text(rate, margin, y + 39);
      y += 63;
    }
    bar(
      es ? "Hoy" : "Today",
      estimate.today,
      estimate.before,
      estimate.todayRatio,
      ink,
    );
    bar(
      es ? "Con IA y revisión" : "With AI and review",
      estimate.assisted,
      estimate.after,
      estimate.assistedRatio,
      violet,
    );
    line(y);
    font(18, ink, true).text(
      es ? "Alcance de la estimación" : "What the estimate covers",
      margin,
      y + 31,
    );
    y += 55;
    function description(
      text: string,
      size: number,
      color: string,
      bold = false,
    ) {
      font(size, color, bold);
      const lines = wrap(text, width);
      doc.text(lines, margin, y, { lineHeightFactor: 1.4 });
      y += lines.length * size * 1.4 + 9;
    }
    description(estimate.scope, 11.5, body);
    if (estimate.intervention)
      description(estimate.intervention, 11, ink, true);
    description(estimate.note, 10.5, muted);
    if (estimate.application)
      description(estimate.application, 11.5, violet, true);
    if (y - 9 > 741) throw new Error("Impact exceeds the A4 layout");
    footer();
  }
  return new Uint8Array(doc.output("arraybuffer"));
}
