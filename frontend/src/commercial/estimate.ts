import type { Area, Language } from "./scenes.ts";

export type Inputs = { volume: string; today: string; assisted: string };

export type Estimate = {
  status: string;
  question: string;
  volume: string;
  before: string;
  after: string;
  today: string;
  assisted: string;
  todayRatio: number;
  assistedRatio: number;
  label: string;
  kind: "saving" | "additional" | "none";
  difference: string;
  scope: string;
  note: string;
  workdays: string;
  workdaysLabel: string;
  throughput: string | null;
  throughputLabel: string;
  capacityDescription: string;
  application: string;
  intervention: string;
  report: string;
  annex: string;
};

type Scenario = {
  question: string;
  plural: string;
  unit: string;
  example: string;
  scope: string;
  application: string;
};

const samples: Record<Area, [number, number, number]> = {
  marketing: [16, 240, 60],
  sales: [600, 10, 2],
  finance: [2000, 5, 0.5],
  logistics: [60, 90, 15],
  support: [1500, 6, 1],
  management: [16, 180, 30],
};

export function defaults(area: Area): Inputs {
  const [volume, today, assisted] = samples[area];
  return {
    volume: String(volume),
    today: String(today),
    assisted: String(assisted),
  };
}

const scenarios: Record<Area, Record<Language, Scenario>> = {
  marketing: {
    es: {
      plural: "Campañas",
      unit: "campaña",
      question: "¿Qué impacto tendría agilizar la preparación de campañas?",
      example:
        "Cuatro campañas por semana durante cuatro semanas. Cada campaña incluye dos publicaciones, un correo y el calendario. El equipo revisa las piezas y confirma las ofertas.",
      scope:
        "Cada campaña incluye dos publicaciones, un correo y el calendario. El equipo revisa las piezas y confirma las ofertas.",
      application:
        "Tu equipo podría probar nuevas ideas y analizar qué campañas generan más consultas.",
    },
    en: {
      plural: "Campaigns",
      unit: "campaign",
      question:
        "How much time could your team free up when planning campaigns?",
      example:
        "Four campaigns a week for four weeks. Each includes two posts, an email and a schedule. The team reviews the drafts and checks each offer.",
      scope:
        "Each campaign includes two posts, an email and a schedule. The team reviews the drafts and checks each offer.",
      application:
        "Your team could test new ideas and see which campaigns generate more inquiries.",
    },
  },
  sales: {
    es: {
      plural: "Seguimientos",
      unit: "seguimiento",
      question: "¿Qué impacto tendría agilizar el seguimiento de clientes?",
      example:
        "El equipo prepara 30 seguimientos por día durante 20 días. Cada mensaje pasa por una revisión comercial. El cálculo excluye reuniones y tiempos de espera.",
      scope:
        "Cada mensaje pasa por una revisión comercial. El cálculo excluye reuniones y tiempos de espera.",
      application:
        "Tu equipo podría retomar oportunidades que hoy quedan sin respuesta y dedicar más tiempo a negociar.",
    },
    en: {
      plural: "Sales follow-ups",
      unit: "sales follow-up",
      question: "How much time could your team free up on sales follow-ups?",
      example:
        "The team prepares 30 follow-ups a day over 20 working days. A sales rep reviews each message. Meetings and time spent waiting for replies are excluded.",
      scope:
        "A sales rep reviews each message. Meetings and time spent waiting for replies are excluded.",
      application:
        "Your team could reconnect with prospects who are still waiting and spend more time negotiating.",
    },
  },
  finance: {
    es: {
      plural: "Movimientos conciliables",
      unit: "movimiento",
      question: "¿Qué impacto tendría automatizar la conciliación de gastos?",
      example:
        "El equipo coteja 2.000 movimientos con sus comprobantes. Los casos sin respaldo y los posibles duplicados se investigan aparte.",
      scope:
        "Se cotejan los movimientos con sus comprobantes. Los casos sin respaldo y los posibles duplicados se investigan aparte.",
      application:
        "Tu equipo podría dedicar más tiempo a investigar diferencias y controlar gastos antes del cierre.",
    },
    en: {
      plural: "Eligible transactions",
      unit: "transaction",
      question:
        "What impact could automating expense reconciliation have on your team?",
      example:
        "The team matches 2,000 transactions to receipts. Missing receipts and potential duplicates require a separate review.",
      scope:
        "The team matches transactions to receipts. Missing receipts and potential duplicates require a separate review.",
      application:
        "Your team could spend more time investigating discrepancies and reviewing expenses before month-end close.",
    },
  },
  logistics: {
    es: {
      plural: "Planes de entrega",
      unit: "plan de entregas",
      question: "¿Qué impacto tendría anticipar conflictos en las entregas?",
      example:
        "El equipo revisa tres planes de entrega por día durante 20 días. Cada plan incluye la revisión de sus alertas. Se cuenta una vez, independientemente de la cantidad de entregas. Se excluye el tiempo de transporte.",
      scope:
        "Cada plan incluye la revisión de sus alertas. Se cuenta una vez, independientemente de la cantidad de entregas. Se excluye el tiempo de transporte.",
      application:
        "Tu equipo podría coordinar cambios de horario antes de que el vehículo salga a reparto.",
    },
    en: {
      plural: "Delivery plans",
      unit: "delivery plan",
      question:
        "How much time could your team free up by spotting delivery conflicts early?",
      example:
        "The team reviews three delivery plans a day over 20 working days. Each plan includes checking alerts and counts once, regardless of the number of deliveries. Travel time is excluded.",
      scope:
        "Each plan includes checking alerts and counts once, regardless of the number of deliveries. Travel time is excluded.",
      application:
        "Your team could resolve scheduling conflicts before drivers leave for their routes.",
    },
  },
  support: {
    es: {
      plural: "Respuestas",
      unit: "respuesta",
      question: "¿Qué impacto tendría preparar respuestas con IA?",
      example:
        "El equipo revisa 75 borradores diarios durante 20 días. Las consultas que requieren una gestión especial, como autorizar un reintegro, quedan fuera del cálculo.",
      scope:
        "El equipo revisa los borradores antes del envío. Las consultas que requieren una gestión especial, como autorizar un reintegro, quedan fuera del cálculo.",
      application:
        "Tu equipo podría dedicar más tiempo a resolver casos complejos y acompañar a cada cliente.",
    },
    en: {
      plural: "Replies",
      unit: "reply",
      question:
        "How much time could your team free up with AI-drafted replies?",
      example:
        "The team reviews 75 drafts a day over 20 working days. Requests that require special handling, such as refund approvals, are excluded.",
      scope:
        "The team reviews drafts before sending them. Requests that require special handling, such as refund approvals, are excluded.",
      application:
        "Your team could spend more time resolving complex cases and following up with customers.",
    },
  },
  management: {
    es: {
      plural: "Informes",
      unit: "informe",
      question: "¿Qué impacto tendría agilizar los informes de gestión?",
      example:
        "Cuatro áreas preparan un informe semanal cada una durante cuatro semanas. Se incluye recopilar, consolidar y validar los indicadores. Se excluyen las reuniones y la toma de decisiones.",
      scope:
        "Se incluye recopilar, consolidar y validar los indicadores. Se excluyen las reuniones y la toma de decisiones.",
      application:
        "El equipo directivo podría investigar por qué cambió el margen y decidir dónde intervenir.",
    },
    en: {
      plural: "Reports",
      unit: "report",
      question:
        "How much time could your team free up on management reporting?",
      example:
        "Four teams each prepare one weekly report over four weeks. The estimate includes collecting, consolidating and validating metrics. Meetings and decision-making are excluded.",
      scope:
        "The estimate includes collecting, consolidating and validating metrics. Meetings and decision-making are excluded.",
      application:
        "Leadership could investigate why margins changed and decide where to take action.",
    },
  },
};

export function calculatorCopy(area: Area, lang: Language, custom: boolean) {
  const es = lang === "es";
  const { plural, unit, question, example, scope } = scenarios[area][lang];
  return {
    question,
    scope: custom ? scope : example,
    status: es
      ? custom
        ? "Simulación · Escenario personalizado"
        : "Simulación · Datos de ejemplo"
      : custom
        ? "Simulation · Custom scenario"
        : "Simulation · Sample data",
    labels: {
      volume: plural + (es ? " por mes" : " per month"),
      today: es
        ? "Minutos actuales por " + unit
        : "Minutes per " + unit + " today",
      assisted: es
        ? "Minutos con IA y revisión por " + unit
        : "Minutes per " + unit + " with AI and review",
    },
    note: es
      ? "Comparamos el mismo volumen con y sin IA, incluida la revisión. Si hoy cubrís solo una parte, la estimación también incluye tareas que podrías empezar a hacer."
      : "We compare the same workload with and without AI, including review. If you only handle part of this volume today, the difference includes work you could now take on as well as time you could save on current tasks.",
  };
}

// Keep hundredths of a minute as integers until each total is formatted.
function parseMinutes(raw: string) {
  const value = raw.trim();
  if (!/^(?:\d+|\d*[.,]\d{1,2})$/.test(value)) return NaN;
  const [whole, fraction = ""] = value.split(/[.,]/);
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}

const formats = {
  es: new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 }),
  en: new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }),
};

function duration(hundredths: number, lang: Language) {
  if (hundredths === 0) return lang === "es" ? "0 h" : "0 hr";
  if (hundredths < 100) return "< 1 min";
  const total = Math.round(hundredths / 100);
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return [
    hours ? formats[lang].format(hours) + (lang === "es" ? " h" : " hr") : "",
    minutes ? String(minutes).padStart(hours ? 2 : 1, "0") + " min" : "",
  ]
    .filter(Boolean)
    .join(" ");
}

// Non-negative integer ratios. Keep ties exact (including 9.375 and 15.625)
// and flag any positive amount below the displayed hundredth.
function ratio(value: number, divisor: number, lang: Language) {
  const scaled = value * 100;
  if (scaled > 0 && scaled < divisor)
    return lang === "es" ? "< 0,01" : "< 0.01";
  const rounded = Math.floor((scaled + divisor / 2) / divisor);
  return formats[lang].format(rounded / 100);
}

function perUnit(hundredths: number, unit: string, lang: Language) {
  const es = lang === "es";
  const seconds = hundredths > 0 && hundredths < 100;
  const value = formats[lang].format((hundredths * (seconds ? 60 : 1)) / 100);
  return (
    value +
    (seconds ? (es ? " s" : " sec") : " min") +
    (es ? " por " : " per ") +
    unit
  );
}

export function estimate(
  area: Area,
  lang: Language,
  inputs: Inputs,
  custom: boolean,
): { errors: Partial<Record<keyof Inputs, string>>; result: Estimate | null } {
  const es = lang === "es";
  const errors: Partial<Record<keyof Inputs, string>> = {};
  const n = /^\d+$/.test(inputs.volume.trim()) ? Number(inputs.volume) : NaN;
  const a = parseMinutes(inputs.today);
  const b = parseMinutes(inputs.assisted);
  if (!(n <= 999999))
    errors.volume = es
      ? "Ingresá un entero entre 0 y 999.999."
      : "Enter a whole number from 0 to 999,999.";
  const invalidMinutes = es
    ? "Ingresá de 0 a 9.999 minutos, con hasta dos decimales."
    : "Enter 0 to 9,999 minutes with up to two decimal places.";
  if (!(a <= 999900)) errors.today = invalidMinutes;
  if (!(b <= 999900)) errors.assisted = invalidMinutes;
  if (Object.keys(errors).length) return { errors, result: null };

  const { status, question, note, scope } = calculatorCopy(area, lang, custom);
  const { plural, unit, application: use } = scenarios[area][lang];
  const current = n * a;
  const reviewed = n * b;
  const change = current - reviewed;
  const largest = Math.max(current, reviewed);
  const kind = change === 0 ? "none" : change < 0 ? "additional" : "saving";
  const label = {
    none: es ? "Sin ahorro estimado" : "No estimated time savings",
    additional: es ? "Tiempo adicional estimado" : "Estimated additional time",
    saving: es ? "Ahorro mensual potencial" : "Potential monthly time savings",
  }[kind];
  const number = formats[lang].format;
  const units = n === 1 ? unit : plural.toLowerCase();
  const volume = number(n) + " " + units + (es ? " al mes" : " per month");
  const before = perUnit(a, unit, lang);
  const after = perUnit(b, unit, lang);
  const today = duration(current, lang);
  const assisted = duration(reviewed, lang);
  const difference = duration(Math.abs(change), lang);
  const workdays = ratio(Math.abs(change), 480 * 100, lang);
  const workdaysLabel =
    kind === "additional"
      ? es
        ? "Jornadas adicionales de 8 h"
        : "Additional 8-hour workdays"
      : es
        ? "Jornadas de 8 h"
        : "8-hour workdays";
  const throughputLabel = es
    ? "Capacidad por hora de trabajo"
    : "Throughput per labor hour";
  const factor = n && a && b ? ratio(a, b, lang) : null;
  const throughput = factor ? factor + "×" : null;
  let capacityDescription = "";
  if (factor) {
    if (a === b) {
      capacityDescription = es
        ? "La capacidad por hora para esta tarea se mantiene."
        : "Hourly throughput for this task stays the same.";
    } else if (6000 % a === 0 && 6000 % b === 0) {
      const output = b === 6000 ? unit : plural.toLowerCase();
      capacityDescription = es
        ? `En una hora de trabajo, el equipo pasaría de procesar ${number(6000 / a)} a ${number(6000 / b)} ${output}.`
        : `In one labor hour, the team would go from processing ${number(6000 / a)} to ${number(6000 / b)} ${output}.`;
    } else {
      const multiple = factor.replace("< ", es ? "menos de " : "less than ");
      capacityDescription = es
        ? `En el mismo tiempo de trabajo, el equipo podría procesar ${multiple} veces el volumen actual de ${plural.toLowerCase()}.`
        : `In the same amount of time, the team could process ${multiple} times the current volume of ${plural.toLowerCase()}.`;
    }
  }
  const intervention =
    b === 0
      ? es
        ? "Este escenario supone cero minutos de intervención humana con IA."
        : "This scenario assumes zero minutes of human involvement with AI."
      : "";
  const application = kind === "saving" ? use : "";
  const report = [
    status,
    volume,
    (es ? "Hoy" : "Today") + " · " + before + " · " + today,
    (es ? "Con IA y revisión" : "With AI and review") +
      " · " +
      after +
      " · " +
      assisted,
    label + " · " + difference,
    workdaysLabel + " · " + workdays,
    throughput && throughputLabel + " · " + throughput,
    intervention,
  ]
    .filter(Boolean)
    .join("\n");
  const annex = [
    report,
    note,
    es
      ? "Me gustaría validar estos supuestos con vos."
      : "I’d like to review these assumptions with you.",
  ].join("\n\n");
  return {
    errors,
    result: {
      status,
      question,
      volume,
      note,
      label,
      kind,
      today,
      assisted,
      todayRatio: largest ? current / largest : 0,
      assistedRatio: largest ? reviewed / largest : 0,
      difference,
      before,
      after,
      scope,
      workdays,
      workdaysLabel,
      throughput,
      throughputLabel,
      capacityDescription,
      application,
      intervention,
      report,
      annex,
    },
  };
}
