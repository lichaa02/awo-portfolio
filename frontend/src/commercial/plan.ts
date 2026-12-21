import type { Language, Scene } from "./scenes.ts";
export function copy(lang: Language) {
  const es = lang === "es";
  return {
    change: es ? "Cambiar área" : "Change team",
    replay: es ? "Repetir demo" : "Replay demo",
    notice: es
      ? "Simulación con datos ficticios. No conectamos tus cuentas."
      : "Simulation with sample data. Your accounts are not connected.",
    decision: es ? "La decisión de tu equipo" : "Your team’s decision",
    heading: es
      ? "Así podría llevarlo a tu empresa"
      : "How I could bring this to your business",
    intro: es
      ? "Trabajo con tu equipo para adaptar este proceso a las herramientas que ya usan, definir qué información necesita la IA y acordar qué decisiones quedan en sus manos."
      : "I work with your team to adapt the process to your existing tools, define what information the AI needs and agree on which decisions stay with your team.",
    expand: es ? "Ver propuesta completa" : "View full plan",
    collapse: es ? "Ocultar propuesta" : "Hide plan",
    status: es ? "Propuesta preliminar" : "Preliminary plan",
    discuss: es
      ? "Quiero algo así para mi empresa"
      : "I’d like this for my business",
    download: es ? "Descargar propuesta" : "Download plan",
    summary: es ? "Copiar resumen" : "Copy summary",
    inquiry: es ? "Copiar consulta" : "Copy inquiry",
    label: es
      ? "Consulta editable. Solo vos decidís cuándo enviarla."
      : "Editable inquiry. You decide when to send it.",
    copied: es ? "Copiado al portapapeles" : "Copied to clipboard",
    fallback: es
      ? "Seleccioná el texto para copiarlo."
      : "Select the text to copy it.",
    validation: es
      ? "Las herramientas son orientativas. Su integración requiere validación técnica."
      : "These tools are suggestions. Integration requires technical validation.",
  };
}
export function proposal(scene: Scene, lang: Language) {
  const es = lang === "es",
    c = copy(lang);
  const {
    area,
    title,
    task,
    team,
    sources,
    tools,
    skill,
    flow,
    human,
    action,
    sample,
  } = scene;
  const ask = es
    ? "Hola, Lisandro. Vi el ejemplo de " +
      area +
      " y me interesa evaluar cómo podríamos " +
      task +
      " con las herramientas que usamos hoy. ¿Podemos revisar el proceso juntos?"
    : "Hi Lisandro, I tried the " +
      area +
      " demo and would like to explore how we could " +
      task +
      " with the tools we already use. Could we review the process together?";
  const fields: [string, string][] = [
    [es ? "Tarea" : "Task", task.charAt(0).toUpperCase() + task.slice(1)],
    [es ? "Equipo sugerido" : "Suggested team", team],
    [es ? "Fuentes" : "Sources", sources],
    [es ? "Herramientas posibles" : "Suggested tools", tools],
    [es ? "Skill propuesta" : "Suggested skill", skill],
    [es ? "Flujo propuesto" : "Proposed workflow", flow],
    [es ? "Entregable" : "Deliverable", title],
    [es ? "Revisión humana" : "Human review", human],
    [
      es ? "Primer piloto" : "First pilot",
      es
        ? "Ejecutar la tarea con una muestra autorizada, comparar el tiempo de preparación y contar las correcciones antes de ampliarla."
        : "Run the task on an approved sample, compare preparation time and count revisions before expanding the pilot.",
    ],
  ];
  const summary = [
    c.status + " · " + area,
    action,
    sample,
    c.notice,
    ...fields.map(([k, v]) => k + " — " + v),
    c.validation,
  ].join("\n\n");
  return { ask, fields, summary };
}
// Self-contained printable document, independent of the portfolio and of user edits.
export function asHtml(scene: Scene, lang: Language) {
  const { fields } = proposal(scene, lang),
    c = copy(lang);
  const escape = (s: string) =>
    s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return `<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${c.status} · ${escape(scene.area)}</title><style>body{font:16px/1.5 system-ui;margin:6vw auto;padding:0 6%;max-width:750px;color:#18192e}h1,h2{line-height:1.18}small,dt{color:#5534c4;font-weight:650}h2{font-size:20px}article{border-left:4px solid #613ddb;background:#f4f2ff;padding:1px 20px 16px}dl>div{display:grid;grid-template-columns:30% 1fr;gap:12px;border-top:1px solid #e4e4ec;padding:10px 0;break-inside:avoid}dd{margin:0}footer{font-size:.88em}@media(max-width:540px){dl>div{display:block}}@media print{body{font-size:10pt;margin:0;padding:0}}</style><body><small>A WAY OUT / INTERACTIVE LAB · ${c.status}</small><h1>${escape(scene.area)}</h1><article><h2>${escape(scene.title)}</h2><p>${escape(scene.action)}</p><p>${escape(scene.sample)}</p><small>${c.notice}</small></article><h2>${c.heading}</h2><p>${c.intro}</p><dl>${fields.map(([k, v]) => "<div><dt>" + escape(k) + "</dt><dd>" + escape(v) + "</dd></div>").join("")}</dl><footer>${c.validation}<br>Lisandro Islas · A Way Out</footer></body></html>`;
}
