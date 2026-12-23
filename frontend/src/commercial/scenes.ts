export type Language = "es" | "en";
export interface Scene {
  area: string;
  title: string;
  action: string;
  sample: string;
  human: string;
  task: string;
  team: string;
  sources: string;
  tools: string;
  skill: string;
  flow: string;
}
export const salesDraft = {
  es: "Hola, Ana. ¿Querés que incluya el envío en el presupuesto de las 20 sillas?",
  en: "Hi Ana, would you like me to include delivery in the quote for the 20 chairs?",
};

export const scenes = {
  marketing: {
    es: {
      area: "Marketing y comunicación",
      title: "Una campaña lista para revisar",
      action:
        "La campaña sale el lunes y falta confirmar una oferta. La IA prepara las piezas con las promociones vigentes y deja esa oferta pendiente para que la revises.",
      sample:
        "Lunes, presentación de la colección. Miércoles, selección de productos. Viernes, correo «Últimos días de la colección de temporada». Una oferta sin fecha de vigencia quedó fuera de los borradores.",
      human:
        "Marketing revisa las piezas y Ventas confirma la oferta pendiente.",
      task: "preparar campañas con ofertas vigentes",
      team: "Marketing y Ventas",
      sources: "Guía de marca y ofertas con fecha de vigencia",
      tools: "Drive, Sheets, ChatGPT y Canva",
      skill: "Preparar una campaña de temporada",
      flow: "Verificar las fechas, separar las ofertas pendientes y preparar los borradores para revisión.",
    },
    en: {
      area: "Marketing & Communications",
      title: "A campaign ready for review",
      action:
        "Your campaign launches Monday, but one offer still needs confirmation. AI drafts the campaign using current offers and holds that one for your review.",
      sample:
        "Monday, collection launch. Wednesday, product highlights. Friday, email titled “Last days of the seasonal collection.” One offer had no end date and was left out.",
      human:
        "Marketing reviews the drafts and Sales checks the outstanding offer.",
      task: "prepare campaigns using current offers",
      team: "Marketing and Sales",
      sources: "Brand guidelines and dated offers",
      tools: "Drive, Sheets, ChatGPT and Canva",
      skill: "Prepare a seasonal campaign",
      flow: "Check end dates, set aside pending offers and prepare drafts for review.",
    },
  },
  sales: {
    es: {
      area: "Ventas y comercial",
      title: "Seguimientos comerciales priorizados",
      action:
        "Ayer te pidieron un presupuesto. ¿Llegaste a responder? La IA ordena las oportunidades que requieren atención hoy y te propone un mensaje para cada cliente.",
      sample: `De 12 oportunidades abiertas, 3 requieren atención hoy. Ana pidió ayer un presupuesto para 20 sillas y todavía espera respuesta. Borrador «${salesDraft.es}».`,
      human: "El vendedor decide si corresponde enviarlo.",
      task: "priorizar los seguimientos comerciales",
      team: "Ventas",
      sources: "Oportunidades abiertas y últimos contactos",
      tools: "CRM, Gmail y asistente de IA",
      skill: "Ordenar los próximos contactos",
      flow: "Detectar consultas sin responder, ordenarlas por prioridad y proponer un mensaje para cada cliente.",
    },
    en: {
      area: "Sales",
      title: "Prioritized sales follow-ups",
      action:
        "A customer asked for a quote yesterday. Did you get back to them? AI prioritizes the opportunities that need attention today and drafts a message for each customer.",
      sample: `Of 12 open opportunities, 3 need attention today. Ana requested a quote for 20 chairs yesterday and is still waiting for a reply. Draft “${salesDraft.en}”`,
      human: "The sales rep decides whether to send it.",
      task: "prioritize sales follow-ups",
      team: "Sales",
      sources: "Open opportunities and recent interactions",
      tools: "CRM, Gmail and an AI assistant",
      skill: "Prioritize follow-ups",
      flow: "Find unanswered inquiries, prioritize them and suggest a message for each customer.",
    },
  },
  finance: {
    es: {
      area: "Administración y finanzas",
      title: "Un cierre de gastos con las diferencias a la vista",
      action:
        "Estás por cerrar el mes y te faltan comprobantes. La IA compara los movimientos con los respaldos disponibles y te muestra cuáles conviene revisar primero.",
      sample:
        "24 movimientos, 21 conciliados, 2 sin comprobante y 1 posible duplicado.",
      human: "Administración decide qué corregir antes del cierre.",
      task: "detectar diferencias antes del cierre de gastos",
      team: "Administración y Finanzas",
      sources: "Movimientos mensuales y comprobantes",
      tools: "Excel o Sheets, repositorio de comprobantes y asistente de IA",
      skill: "Revisar gastos del mes",
      flow: "Comparar registros, vincular comprobantes y separar faltantes y posibles duplicados sin modificar asientos.",
    },
    en: {
      area: "Finance & Administration",
      title: "A month-end expense review with exceptions highlighted",
      action:
        "It’s time to close the books and some receipts are missing. AI matches transactions to the receipts you have and shows you what to check first.",
      sample:
        "24 transactions, 21 matched, 2 missing receipts and 1 possible duplicate.",
      human: "Finance decides what to correct before closing the month.",
      task: "flag discrepancies before month-end close",
      team: "Finance and Administration",
      sources: "Monthly transactions and receipts",
      tools: "Excel or Sheets, a receipt repository and an AI assistant",
      skill: "Review monthly expenses",
      flow: "Match transactions to receipts and flag missing documents and possible duplicates without changing ledger entries.",
    },
  },
  logistics: {
    es: {
      area: "Operaciones y logística",
      title: "Un plan de entregas con alertas",
      action:
        "El camión está por salir. La IA cruza el plan de entregas con los horarios de recepción y te avisa qué paradas conviene reprogramar.",
      sample:
        "18 entregas programadas. 16 dentro del horario y 2 en riesgo. Una entrega prevista a las 14.30 tiene recepción hasta las 14.",
      human:
        "El coordinador decide si reasigna la parada o acuerda otro horario.",
      task: "anticipar problemas con los horarios de entrega",
      team: "Coordinación logística",
      sources: "Pedidos, horarios previstos y ventanas de recepción",
      tools: "Registro de pedidos, calendario y asistente de IA",
      skill: "Detectar entregas en riesgo",
      flow: "Comparar horarios, marcar las paradas en riesgo y dejar la reprogramación en manos del coordinador.",
    },
    en: {
      area: "Operations & Logistics",
      title: "A delivery plan with early warnings",
      action:
        "The truck is about to leave. AI checks the route against receiving hours and flags stops you may need to reschedule before dispatch.",
      sample:
        "18 planned deliveries. 16 on schedule and 2 at risk. One arrival is expected at 2:30 p.m., but the receiving window ends at 2 p.m.",
      human:
        "The coordinator decides whether to reassign the stop or agree on a new time.",
      task: "identify delivery conflicts early",
      team: "Logistics coordination",
      sources: "Orders, scheduled arrivals and receiving windows",
      tools: "Order log, calendar and an AI assistant",
      skill: "Flag at-risk deliveries",
      flow: "Compare times, flag stops at risk and leave rescheduling to the coordinator.",
    },
  },
  support: {
    es: {
      area: "Atención al cliente",
      title: "Una bandeja de consultas organizada",
      action:
        "Entre las consultas de hoy hay un pedido de reintegro. La IA prepara respuestas con los criterios de tu empresa y separa los casos que necesitan autorización.",
      sample:
        "15 consultas. 12 borradores listos y 3 casos que requieren revisión. Un pedido de reintegro queda asignado al responsable.",
      human: "El equipo valida la respuesta antes de enviarla.",
      task: "organizar consultas y preparar respuestas",
      team: "Atención al cliente y supervisión",
      sources: "Mensajes entrantes y procedimientos aprobados",
      tools: "Bandeja compartida, base de conocimiento y asistente de IA",
      skill: "Clasificar consultas y proponer respuestas",
      flow: "Agrupar mensajes por motivo, consultar el procedimiento y derivar las excepciones a supervisión.",
    },
    en: {
      area: "Customer Support",
      title: "An organized support inbox",
      action:
        "There’s a refund request in today’s inbox. AI drafts replies using your team’s policies and sets aside cases that need approval.",
      sample:
        "15 requests. 12 drafts ready and 3 cases requiring review. A refund request is assigned to a supervisor.",
      human: "The team reviews each reply before sending it.",
      task: "organize requests and draft replies",
      team: "Customer support and supervisors",
      sources: "Incoming messages and approved procedures",
      tools: "Shared inbox, knowledge base and an AI assistant",
      skill: "Classify requests and draft replies",
      flow: "Group messages by topic, check the relevant procedure and route exceptions to a supervisor.",
    },
  },
  management: {
    es: {
      area: "Dirección y estrategia",
      title: "Un informe ejecutivo para la reunión semanal",
      action:
        "Vendiste más, pero bajó el margen. Antes de la reunión, la IA reúne los indicadores y te ayuda a identificar qué preguntas llevar a la mesa.",
      sample: "Las ventas crecieron un 12 % y el margen pasó del 24 % al 21 %.",
      human:
        "¿Qué canal explica la caída de 3 puntos porcentuales? Dirección decide dónde profundizar antes de cambiar la estrategia.",
      task: "preparar el informe de la reunión semanal",
      team: "Dirección y responsables de área",
      sources: "Indicadores de ventas y margen de períodos comparables",
      tools: "Sheets, Power BI y asistente de IA",
      skill: "Preparar el informe ejecutivo semanal",
      flow: "Reunir indicadores, comparar períodos y plantear preguntas sobre las variaciones sin atribuir causas sin evidencia.",
    },
    en: {
      area: "Management & Strategy",
      title: "An executive brief for the weekly meeting",
      action:
        "Sales grew, but margins fell. Before the meeting, AI brings the numbers together and helps you decide which questions to ask.",
      sample: "Sales rose 12% while margin fell from 24% to 21%.",
      human:
        "Which channel accounts for the 3 percentage point decline? Management decides what to investigate before changing strategy.",
      task: "prepare our weekly executive brief",
      team: "Management and department leads",
      sources: "Sales and margin metrics for comparable periods",
      tools: "Sheets, Power BI and an AI assistant",
      skill: "Prepare a weekly executive brief",
      flow: "Combine metrics, compare periods and raise questions about changes without assuming a cause.",
    },
  },
} satisfies Record<string, Record<Language, Scene>>;
export type Area = keyof typeof scenes;
export const areas = Object.keys(scenes) as Area[];
