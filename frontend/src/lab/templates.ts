import type { Task, Area, Lang } from "./types.ts";
export const tasks: Task[] = ["campaign", "report", "requests"];
export const areas: Area[] = [
  "marketing",
  "sales",
  "admin",
  "ops",
  "support",
  "lead",
];
export const areaLabels = {
  es: [
    "Marketing",
    "Ventas",
    "Administración",
    "Operaciones",
    "Atención al cliente",
    "Dirección",
  ],
  en: [
    "Marketing",
    "Sales",
    "Administration",
    "Operations",
    "Customer service",
    "Management",
  ],
};
export const presets: Record<Task, Area[]> = {
  campaign: ["marketing", "sales", "lead"],
  report: ["sales", "lead"],
  requests: ["support", "ops"],
};
type Template = {
  label: string;
  title: string;
  skill: string;
  check: string;
  brief: string;
  input: string;
  expected: string;
  exception: string;
  rule: string;
  relaxed: string;
  pilot: string[];
};
export const templates: Record<Lang, Record<Task, Template>> = {
  es: {
    campaign: {
      label: "Preparar una campaña",
      title: "Campaña de temporada",
      skill: "Preparar campaña semanal",
      check: "Verificar ofertas",
      brief:
        "Prepará dos publicaciones y un correo para la próxima campaña usando las ofertas aprobadas.",
      input: "Guía de marca y planilla de ofertas",
      expected: "Dos publicaciones y un correo para revisión",
      exception: "Una oferta no tiene fecha de vigencia.",
      rule: "Exigir una fecha de vigencia",
      relaxed: "Marcar ofertas sin fecha para revisión",
      pilot: [
        "Elegí una campaña de prueba y definí los canales.",
        "Designá a quien mantiene la planilla de ofertas.",
        "Compará la preparación manual y asistida. Medí minutos de trabajo, correcciones y piezas aprobadas.",
      ],
    },
    report: {
      label: "Preparar un informe comercial",
      title: "Reportes comerciales",
      skill: "Preparar resumen semanal",
      check: "Revisar duplicados",
      brief:
        "Resumí las ventas de tres canales, revisá los registros y prepará el informe para Dirección.",
      input: "Ventas por canal y definición de indicadores",
      expected: "Resumen con total, fecha de corte y revisión",
      exception: "Un registro podría estar duplicado.",
      rule: "Exigir control de duplicados",
      relaxed: "Aceptar un total preliminar sin depurar",
      pilot: [
        "Definí los tres canales y el período de análisis.",
        "Asigná a una persona la revisión de duplicados.",
        "Compará los totales y medí el tiempo de conciliación y las correcciones.",
      ],
    },
    requests: {
      label: "Gestionar solicitudes",
      title: "Solicitudes del equipo",
      skill: "Clasificar y derivar",
      check: "Identificar el área",
      brief:
        "Ordená las solicitudes, asigná un área a cada caso y prepará el próximo paso.",
      input: "Bandeja y registro de casos",
      expected: "Cola actualizada y borrador de respuesta",
      exception: "Una solicitud no identifica el área.",
      rule: "Exigir un área responsable",
      relaxed: "Permitir una cola pendiente de asignación",
      pilot: [
        "Elegí una bandeja y tres tipos de solicitud.",
        "Acordá quién recibe los casos ambiguos y quién aprueba las respuestas.",
        "Compará tiempos de derivación, reasignaciones y respuestas revisadas.",
      ],
    },
  },
  en: {
    campaign: {
      label: "Prepare a campaign",
      title: "Seasonal campaign",
      skill: "Prepare weekly campaign",
      check: "Verify offers",
      brief:
        "Prepare two posts and an email for the next campaign using approved offers.",
      input: "Brand guide and offers spreadsheet",
      expected: "Two posts and an email for review",
      exception: "One offer has no validity date.",
      rule: "Require a validity date",
      relaxed: "Flag undated offers for review",
      pilot: [
        "Choose a test campaign and its channels.",
        "Assign ownership of the offers spreadsheet.",
        "Compare manual and assisted preparation. Track time spent, revisions and approved assets.",
      ],
    },
    report: {
      label: "Prepare a sales report",
      title: "Sales reports",
      skill: "Prepare weekly summary",
      check: "Check for duplicates",
      brief:
        "Summarize sales across three channels, check the records and prepare a management report.",
      input: "Channel sales and metric definitions",
      expected: "Summary with total, cutoff date and review status",
      exception: "One record may be a duplicate.",
      rule: "Require a duplicate check",
      relaxed: "Allow an unadjusted preliminary total",
      pilot: [
        "Define the three channels and reporting period.",
        "Assign someone to review duplicates.",
        "Compare totals and track reconciliation time and revisions.",
      ],
    },
    requests: {
      label: "Manage requests",
      title: "Team requests",
      skill: "Classify and route",
      check: "Identify the department",
      brief:
        "Sort requests, assign each case to a department and prepare the next step.",
      input: "Inbox and case register",
      expected: "Updated queue and draft reply",
      exception: "One request has no clear department.",
      rule: "Require an assigned department",
      relaxed: "Allow a queue awaiting assignment",
      pilot: [
        "Choose one inbox and three types of requests.",
        "Agree who will handle unclear requests and approve replies.",
        "Compare routing times, reassignments and reviewed replies.",
      ],
    },
  },
};
