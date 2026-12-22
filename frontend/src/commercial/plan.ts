import type { Estimate } from "./estimate.ts";
import type { Language, Scene } from "./scenes.ts";
const implementation = {
  es: [
    [
      "Relevamiento.",
      "Revisamos la tarea con quienes la hacen y acordamos qué mejorar.",
    ],
    [
      "Configuración.",
      "Definimos las fuentes de información, los accesos y los permisos.",
    ],
    [
      "Desarrollo.",
      "Adapto el asistente o la automatización a las reglas del equipo.",
    ],
    [
      "Validación.",
      "Probamos casos reales autorizados y definimos qué requiere revisión humana.",
    ],
    [
      "Entrega.",
      "Dejo una guía de uso y capacito al equipo que va a operar la solución.",
    ],
  ],
  en: [
    [
      "Discovery.",
      "We review the task with the people who do it and agree on what to improve.",
    ],
    [
      "Setup.",
      "We define the data sources, who needs access and what they can do.",
    ],
    [
      "Development.",
      "I tailor the assistant or automation to your team’s rules.",
    ],
    [
      "Validation.",
      "We test approved real-world examples and decide what needs human review.",
    ],
    [
      "Handover.",
      "I provide a user guide and train the team that will use the solution.",
    ],
  ],
};

export function copy(lang: Language) {
  const es = lang === "es";
  return {
    share: es ? "Compartir ejemplo" : "Share example",
    linkCopied: es ? "Enlace del ejemplo copiado" : "Example link copied",
    linkLabel: es
      ? "Enlace para compartir el ejemplo"
      : "Shareable example link",
    includePlan: es
      ? "Incluir la estimación en el PDF y el resumen"
      : "Include the estimate in the PDF and summary",
    includeInquiry: es
      ? "Incluir esta estimación en mi consulta"
      : "Include this estimate in my inquiry",
    unavailable: es
      ? "Corregí los datos para incluir la estimación."
      : "Correct the inputs to include the estimate.",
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
    implementation: es
      ? "¿Qué incluye la implementación?"
      : "What’s included in the implementation?",
    steps: implementation[lang],
    status: es ? "Propuesta preliminar" : "Preliminary proposal",
    discuss: es
      ? "Quiero implementar esto en mi empresa"
      : "I’d like to implement this at my company",
    openEmail: es ? "Abrir en mi correo" : "Open in my email app",
    download: es ? "Descargar propuesta en PDF" : "Download PDF proposal",
    generating: es ? "Preparando PDF…" : "Preparing PDF…",
    openPdf: es ? "Abrir PDF" : "Open PDF",
    failed: es
      ? "No se pudo crear el PDF. Volvé a intentarlo o copiá el resumen."
      : "We couldn’t create the PDF. Try again or copy the summary.",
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
  const subject = es ? "Consulta sobre IA en " + area : "AI inquiry — " + area;
  const fields: [string, string][] = [
    [es ? "Tarea" : "Task", task.charAt(0).toUpperCase() + task.slice(1)],
    [es ? "Equipo sugerido" : "Suggested team", team],
    [es ? "Fuentes" : "Sources", sources],
    [es ? "Herramientas posibles" : "Suggested tools", tools],
    [es ? "Automatización propuesta" : "Proposed automation", skill],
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
  return { ask, subject, fields, summary };
}

export function pdfFilename(scene: Scene, lang: Language) {
  const topic = scene.area
    .split(/ y | & /)[0]
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-zA-Z0-9]+/g, "-");
  return (
    "Lisandro-Islas-" +
    (lang === "es" ? "Propuesta-IA-" : "AI-Proposal-") +
    topic +
    ".pdf"
  );
}

export function withEstimate(
  summary: string,
  result: Estimate | null,
  lang: Language,
) {
  if (!result) return summary;
  const es = lang === "es";
  return [
    summary,
    result.status,
    result.volume,
    (es ? "Hoy" : "Today") + " · " + result.before + " · " + result.today,
    (es ? "Con IA y revisión" : "With AI and review") +
      " · " +
      result.after +
      " · " +
      result.assisted,
    result.label + " · " + result.difference,
    result.scope,
    result.note,
  ].join("\n\n");
}

export function inquiryText(draft: string, result: Estimate | null) {
  return result ? [draft, result.annex].filter(Boolean).join("\n\n") : draft;
}
