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
  annex: string;
};

type Scenario = {
  question: string;
  plural: string;
  unit: string;
  example: string;
  scope: string;
  customScope?: string;
};

const samples: Record<Area, [number, number, number]> = {
  marketing: [4, 180, 75],
  sales: [60, 10, 4],
  finance: [21, 4, 1],
  logistics: [20, 45, 15],
  support: [240, 6, 2],
  management: [4, 120, 30],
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
      question: "¿Cuánto tiempo ahorrarías al preparar campañas?",
      plural: "Campañas",
      unit: "campaña",
      example:
        "Una campaña semanal durante cuatro semanas. Cada campaña reúne dos publicaciones, un correo y el calendario.",
      scope:
        "Cada campaña se cuenta una sola vez e incluye la revisión de las piezas y la validación de las ofertas.",
    },
    en: {
      question: "How much time could you save preparing campaigns?",
      plural: "Campaigns",
      unit: "campaign",
      example:
        "One campaign per week for four weeks. Each includes two posts, an email and the campaign calendar.",
      scope:
        "Each campaign counts once and includes reviewing the content and checking the offers.",
    },
  },
  sales: {
    es: {
      question: "¿Cuánto tiempo ahorrarías en el seguimiento comercial?",
      plural: "Seguimientos",
      unit: "seguimiento",
      example:
        "De 12 oportunidades abiertas, 3 requieren respuesta hoy. El ejemplo toma 3 seguimientos diarios durante 20 días.",
      scope:
        "Incluye la revisión de cada mensaje. Quedan fuera las reuniones y la espera de la respuesta.",
    },
    en: {
      question: "How much time could you save on sales follow-ups?",
      plural: "Sales follow-ups",
      unit: "sales follow-up",
      example:
        "Of 12 open opportunities, 3 need a response today. The example assumes 3 follow-ups a day for 20 days.",
      scope:
        "This includes reviewing each message and excludes meetings and time spent waiting for a reply.",
    },
  },
  finance: {
    es: {
      question: "¿Cuánto tiempo ahorrarías al conciliar gastos?",
      plural: "Movimientos conciliables",
      unit: "movimiento",
      example:
        "De 24 movimientos del cierre, 21 tienen un comprobante asociado.",
      scope: "Los 2 sin comprobante y el posible duplicado se revisan aparte.",
      customScope:
        "Solo se cuenta la conciliación de movimientos con sus comprobantes. Los casos sin respaldo y los posibles duplicados se revisan aparte.",
    },
    en: {
      question: "How much time could you save reconciling expenses?",
      plural: "Eligible transactions",
      unit: "transaction",
      example: "At month-end, 21 of 24 transactions match receipts.",
      scope:
        "The 2 missing receipts and 1 possible duplicate require separate review.",
      customScope:
        "Only transactions that can be matched to receipts count. Missing receipts and possible duplicates require separate review.",
    },
  },
  logistics: {
    es: {
      question: "¿Cuánto tiempo ahorrarías al revisar el plan de entregas?",
      plural: "Planes de entrega",
      unit: "plan de entregas",
      example:
        "Un plan diario durante 20 días. Cada plan reúne 18 entregas y la revisión de 2 alertas.",
      scope:
        "La planificación se cuenta una vez por jornada, incluida la revisión de alertas. Se excluye el tiempo de transporte.",
    },
    en: {
      question: "How much time could you save reviewing delivery plans?",
      plural: "Delivery plans",
      unit: "delivery plan",
      example:
        "One plan a day for 20 days. Each plan covers 18 deliveries and a review of 2 alerts.",
      scope:
        "Planning counts once per day and includes reviewing alerts. Travel time is excluded.",
    },
  },
  support: {
    es: {
      question: "¿Cuánto tiempo ahorrarías al responder consultas?",
      plural: "Respuestas",
      unit: "respuesta",
      example:
        "Durante 20 días, la IA prepara borradores para 12 de las 15 consultas diarias.",
      scope:
        "Se incluye la revisión antes del envío y se excluyen los 3 casos derivados, como la autorización de un reintegro.",
      customScope:
        "Incluye la revisión de los borradores antes del envío. Se excluyen las consultas derivadas, como la autorización de un reintegro.",
    },
    en: {
      question: "How much time could you save replying to customers?",
      plural: "Replies",
      unit: "reply",
      example: "Over 20 days, 12 of 15 daily inquiries get a draft reply.",
      scope:
        "The estimate includes review before sending and excludes the 3 escalations, such as refund approvals.",
      customScope:
        "This includes reviewing drafts before sending them. Escalated cases, such as refund approvals, are excluded.",
    },
  },
  management: {
    es: {
      question: "¿Cuánto tiempo ahorrarías al preparar el informe semanal?",
      plural: "Informes",
      unit: "informe",
      example: "Un informe semanal durante cuatro semanas.",
      scope:
        "Incluye recopilar, consolidar y validar los indicadores. Se excluyen la reunión y la toma de decisiones.",
    },
    en: {
      question: "How much time could you save preparing the weekly report?",
      plural: "Reports",
      unit: "report",
      example: "One report a week for four weeks.",
      scope:
        "This includes gathering, consolidating and validating metrics. Meetings and decision-making are excluded.",
    },
  },
};

export function calculatorCopy(area: Area, lang: Language, custom: boolean) {
  const es = lang === "es";
  const { plural, unit, question, example, scope, customScope } =
    scenarios[area][lang];
  return {
    question,
    scope: custom ? (customScope ?? scope) : example + " " + scope,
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
      ? "Esta estimación incluye el tiempo de revisión de tu equipo. Para saber cuánto podrías ahorrar en tu operación, podemos probar el proceso con una muestra de tu trabajo."
      : "This estimate includes your team’s review time. We can test the workflow on a sample of your work to see how much time your team could save.",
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
  const es = lang === "es";
  if (hundredths > 0 && hundredths < 100) {
    return {
      text: "< 1 min",
      words: es ? "menos de un minuto" : "less than a minute",
    };
  }
  const total = Math.round(hundredths / 100);
  const hours = Math.floor(total / 60);
  const h = formats[lang].format(hours);
  const minutes = total % 60;
  const text = [
    hours ? h + (es ? " h" : " hr") : "",
    !hours || minutes
      ? String(minutes).padStart(hours ? 2 : 1, "0") + " min"
      : "",
  ]
    .filter(Boolean)
    .join(" ");
  const words = [
    hours ? h + (es ? " hora" : " hour") + (hours === 1 ? "" : "s") : "",
    !hours || minutes
      ? minutes + (es ? " minuto" : " minute") + (minutes === 1 ? "" : "s")
      : "",
  ]
    .filter(Boolean)
    .join(es ? " y " : " and ");
  return { text, words };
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
  const { plural, unit } = scenarios[area][lang];
  const current = n * a;
  const reviewed = n * b;
  const change = current - reviewed;
  const largest = Math.max(current, reviewed);
  const difference = duration(Math.abs(change), lang);
  const kind = change === 0 ? "none" : change < 0 ? "additional" : "saving";
  const label = {
    none: es ? "Sin ahorro estimado" : "No estimated time savings",
    additional: es ? "Tiempo adicional estimado" : "Estimated additional time",
    saving: es ? "Ahorro mensual estimado" : "Estimated monthly time savings",
  }[kind];
  const number = formats[lang].format;
  const count = number(n);
  const units = n === 1 ? unit : plural.toLowerCase();
  const volume = count + " " + units + (es ? " al mes" : " per month");
  const before = number(a / 100);
  const after = number(b / 100);
  const per = (es ? " min por " : " min per ") + unit;
  const monthly = difference.words;
  const interval = monthly.endsWith("s") ? "mensuales" : "al mes";
  const unitCount =
    area === "finance" && n !== 1
      ? es
        ? "movimientos"
        : "transactions"
      : units;
  const annex = es
    ? [
        a === b
          ? `Para ${count} ${unitCount} al mes, estimamos el mismo tiempo con y sin IA, ${before} ${a === 100 ? "minuto" : "minutos"} por ${unit}, incluida la revisión.`
          : `Para ${count} ${unitCount} al mes, estimamos pasar de ${before} a ${after} ${b === 100 ? "minuto" : "minutos"} por ${unit}, incluida la revisión.`,
        kind === "saving"
          ? `El ahorro potencial sería de ${monthly} ${interval}.`
          : kind === "additional"
            ? `Esto supondría ${monthly} de trabajo adicional al mes.`
            : "Con estos datos no habría ahorro de tiempo.",
        "Me gustaría validar estos supuestos con vos.",
      ].join(" ")
    : [
        a === b
          ? `For ${count} ${unitCount} a month, we estimate the same workload with and without AI at ${before} ${a === 100 ? "minute" : "minutes"} per ${unit}, including review.`
          : `For ${count} ${unitCount} a month, we estimate ${a > b ? "a drop" : "an increase"} from ${before} to ${after} ${b === 100 ? "minute" : "minutes"} per ${unit}, including review.`,
        kind === "saving"
          ? `That could save us ${monthly} a month.`
          : kind === "additional"
            ? `That could mean ${monthly} of additional work a month.`
            : "We estimate no time savings at this volume.",
        "I’d like to review these assumptions with you.",
      ].join(" ");
  return {
    errors,
    result: {
      status,
      question,
      volume,
      note,
      label,
      kind,
      today: duration(current, lang).text,
      assisted: duration(reviewed, lang).text,
      todayRatio: largest ? current / largest : 0,
      assistedRatio: largest ? reviewed / largest : 0,
      difference: difference.text,
      before: before + per,
      after: after + per,
      scope,
      annex,
    },
  };
}
