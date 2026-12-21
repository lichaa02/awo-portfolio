import type { Category, Lang } from "./types.ts";
export const categories: Category[] = [
  "ai",
  "docs",
  "data",
  "chat",
  "creative",
  "other",
];
export const categoryLabels = {
  es: [
    "Inteligencia artificial",
    "Documentos y conocimiento",
    "Datos",
    "Comunicación",
    "Creación y desarrollo",
    "Más opciones",
  ],
  en: [
    "Artificial intelligence",
    "Documents and knowledge",
    "Data",
    "Communication",
    "Creation and development",
    "More options",
  ],
};
type Tool = {
  name: string;
  category: Category;
  use: [string, string];
  review?: boolean;
};
export const tools: Record<string, Tool> = {
  chatgpt: {
    name: "ChatGPT",
    category: "ai",
    use: [
      "Preparar un borrador con el contexto autorizado.",
      "Draft from the approved context.",
    ],
  },
  claude: {
    name: "Claude",
    category: "ai",
    use: [
      "Sintetizar documentos y preparar materiales.",
      "Summarize documents and prepare materials.",
    ],
  },
  gemini: {
    name: "Gemini",
    category: "ai",
    use: [
      "Revisar fuentes y organizar los hallazgos.",
      "Review sources and organize findings.",
    ],
  },
  copilot: {
    name: "Microsoft Copilot",
    category: "ai",
    use: [
      "Preparar una primera versión para revisión.",
      "Prepare a first draft for review.",
    ],
  },
  drive: {
    name: "Google Drive",
    category: "docs",
    use: [
      "Compartir archivos vigentes y controlar versiones.",
      "Share current files and track versions.",
    ],
  },
  notion: {
    name: "Notion",
    category: "docs",
    use: [
      "Reunir las instrucciones y decisiones del equipo.",
      "Keep team instructions and decisions together.",
    ],
  },
  sharepoint: {
    name: "SharePoint",
    category: "docs",
    use: [
      "Organizar documentos y permisos por área.",
      "Organize documents and permissions by department.",
    ],
  },
  sheets: {
    name: "Google Sheets",
    category: "data",
    use: [
      "Consultar la planilla maestra del equipo.",
      "Read the team’s master spreadsheet.",
    ],
  },
  excel: {
    name: "Excel",
    category: "data",
    use: [
      "Revisar una copia autorizada de los datos.",
      "Review an approved copy of the data.",
    ],
  },
  crm: {
    name: "CRM",
    category: "data",
    review: true,
    use: [
      "Consultar el registro comercial autorizado.",
      "Review approved customer records.",
    ],
  },
  erp: {
    name: "ERP",
    category: "data",
    review: true,
    use: [
      "Consultar un extracto de la gestión interna.",
      "Review an extract from the business system.",
    ],
  },
  gmail: {
    name: "Gmail",
    category: "chat",
    use: [
      "Organizar mensajes y preparar borradores.",
      "Organize messages and draft emails.",
    ],
  },
  outlook: {
    name: "Outlook",
    category: "chat",
    use: [
      "Reunir correos y proponer respuestas.",
      "Collect emails and suggest replies.",
    ],
  },
  slack: {
    name: "Slack",
    category: "chat",
    use: [
      "Coordinar solicitudes y próximas acciones.",
      "Coordinate requests and next steps.",
    ],
  },
  teams: {
    name: "Teams",
    category: "chat",
    use: [
      "Compartir el seguimiento con el equipo.",
      "Share progress with the team.",
    ],
  },
  canva: {
    name: "Canva",
    category: "creative",
    use: [
      "Preparar piezas visuales para revisión.",
      "Prepare visual assets for review.",
    ],
  },
  figma: {
    name: "Figma",
    category: "creative",
    use: [
      "Organizar diseños y referencias visuales.",
      "Organize designs and visual references.",
    ],
  },
  github: {
    name: "GitHub",
    category: "creative",
    review: true,
    use: ["Controlar versiones de un desarrollo.", "Track software versions."],
  },
  codex: {
    name: "Codex",
    category: "creative",
    review: true,
    use: ["Asistir en tareas de desarrollo.", "Assist with development tasks."],
  },
  other: {
    name: "",
    category: "other",
    review: true,
    use: [
      "Definir el alcance y revisar la compatibilidad.",
      "Define scope and review compatibility.",
    ],
  },
};
export const label = (id: string, lang: Lang) =>
  tools[id]?.name || (lang === "es" ? "Otra herramienta" : "Other tool");
