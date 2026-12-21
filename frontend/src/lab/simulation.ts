import type { Area, Lang, Model } from "./types.ts";

export type Decision =
  | { kind: "open" | "omit" | "ask" | "exclude" | "hold" }
  | { kind: "confirm"; day: 14 | 21 }
  | { kind: "assign"; area: Area };
export interface Run {
  phase: "idle" | "running" | "ready";
  decision: Decision;
  approved: boolean;
  checked: boolean;
  handover: boolean;
}

export const emptyRun = (): Run => ({
  phase: "idle",
  decision: { kind: "open" },
  checked: false,
  approved: false,
  handover: false,
});
export const startRun = (): Run => ({ ...emptyRun(), phase: "running" });
export const isRunning = (run: Run) => run.phase === "running";

export const local = (lang: Lang) => (es: string, en: string) =>
  lang === "es" ? es : en;

export function canApprove(m: Model, r: Run) {
  if (
    r.phase !== "ready" ||
    r.approved ||
    m.missing ||
    (!m.c.strict && !r.checked)
  )
    return false;
  const d = r.decision;
  switch (m.c.task) {
    case "campaign":
      return d.kind === "confirm" || d.kind === "omit";
    case "report":
      return d.kind === "exclude";
    case "requests":
      return d.kind === "assign" && m.c.areas.includes(d.area);
  }
}

export function decide(m: Model, r: Run, d: Decision): Run {
  if (
    r.phase !== "ready" ||
    r.approved ||
    m.missing ||
    (!m.c.strict && !r.checked)
  )
    return r;
  if (d.kind === "open") return { ...r, decision: d };
  switch (m.c.task) {
    case "campaign":
      if (
        d.kind !== "omit" &&
        d.kind !== "ask" &&
        !(d.kind === "confirm" && r.decision.kind === "ask")
      )
        return r;
      break;
    case "report":
      if (d.kind !== "exclude" && d.kind !== "hold") return r;
      break;
    case "requests":
      if (d.kind !== "assign" || !m.c.areas.includes(d.area)) return r;
  }
  return { ...r, decision: d };
}

export function approve(m: Model, r: Run): Run {
  return canApprove(m, r) ? { ...r, approved: true } : r;
}

export function expiry(lang: Lang, day: 14 | 21) {
  return local(lang)(day + " ene 2027", "Jan " + day + ", 2027");
}

export function fixtures(m: Model, r: Run) {
  const t = local(m.lang),
    d = r.decision;
  const money = (n: number) =>
    "ARS " + n.toLocaleString(m.lang === "es" ? "es-AR" : "en-US");
  const date = expiry(m.lang, 21);
  const offers = [
    { name: t("Silla Alba", "Alba Chair"), price: money(85000), date },
    { name: t("Mesa Lino", "Lino Table"), price: money(120000), date },
    {
      name: t("Lámpara Nube", "Nube Lamp"),
      price: money(49000),
      date: d.kind === "confirm" ? expiry(m.lang, d.day) : "",
    },
  ];

  const sales = [320000, 180000, 100000];
  const channels = [
    t("Tienda online", "Online store"),
    t("Local", "Retail store"),
    t("Mayorista", "Wholesale"),
  ].map((name, i) => ({
    name,
    amount: money(sales[i]),
    share: sales[i] / Math.max(...sales),
  }));
  const cutoff = t("7 ene 2027", "Jan 7, 2027");
  const duplicate = "#V-102 · " + channels[1].name + " · " + channels[1].amount;
  const net = sales.reduce((a, b) => a + b, 0);
  const total = money(net),
    raw = money(net + sales[1]);
  const assigned = (role: Area, fallback: string) =>
    !m.solo && m.c.areas.includes(role) ? m.area(role) : fallback;
  const cases = [
    {
      name: t(
        "Actualizar la dirección de entrega",
        "Change a delivery address",
      ),
      area: assigned("ops", m.owner),
    },
    {
      name: t("Reenviar el comprobante de compra", "Resend a receipt"),
      area: assigned("support", m.reviewer),
    },
    {
      name: t(
        "Mi pedido figura cerrado y no llegó",
        "My order is closed but never arrived",
      ),
      area: d.kind === "assign" ? (m.solo ? m.owner : m.area(d.area)) : "",
    },
  ];
  const signer = m.c.task === "requests" ? cases[2].area : m.approver;
  const status =
    r.phase !== "ready"
      ? t("Sin simular", "Not simulated")
      : !m.c.strict && !r.checked
        ? t("Control manual pendiente", "Manual check pending")
        : r.approved
          ? t("Aprobado", "Approved")
          : d.kind === "hold"
            ? t("En pausa", "On hold")
            : d.kind === "ask"
              ? t("Revisión solicitada", "Review requested")
              : canApprove(m, r)
                ? t("Listo para aprobar", "Ready for approval")
                : t("Requiere una decisión", "Decision required");
  const version =
    d.kind === "confirm" || d.kind === "exclude" || d.kind === "assign"
      ? "v2"
      : "v1";
  let drafts: { title: string; text: string }[] = [];
  let result = "",
    decision = "",
    next = "",
    sources = "";

  switch (m.c.task) {
    case "campaign": {
      const [chair, table, lamp] = offers;
      const include = Boolean(lamp.date);
      const approved = include ? offers : offers.slice(0, 2);
      const line = (item: typeof chair) =>
        item.name +
        " · " +
        item.price +
        t(" hasta el ", " through ") +
        item.date +
        ".";
      drafts = [
        {
          title: t("Publicación 1", "Post 1"),
          text:
            t(
              "Tu rincón de lectura, más cómodo. ",
              "Give your reading nook a little extra comfort. ",
            ) + line(chair),
        },
        {
          title: t("Publicación 2", "Post 2"),
          text:
            t("Una mesa para compartir. ", "A table to gather around. ") +
            line(table) +
            (include ? " " + line(lamp) : ""),
        },
        {
          title: t("Correo · Nueva colección", "Email · New collection"),
          text:
            t(
              "Descubrí la colección de temporada. ",
              "Explore our seasonal collection. ",
            ) + approved.map(line).join(" "),
        },
      ];
      result = approved.length + t(" ofertas vigentes", " valid offers");
      sources =
        t(
          "Guía de marca y ofertas vigentes",
          "Brand guide and current offers",
        ) +
        " · " +
        m.repository +
        " / " +
        m.data;
      decision = include
        ? lamp.name +
          t(" incluida hasta el ", " included through ") +
          lamp.date +
          t(". Sin ofertas excluidas.", ". No offers excluded.")
        : lamp.name +
          t(
            " excluida por falta de fecha.",
            " excluded because the end date is missing.",
          ) +
          (d.kind === "ask"
            ? t(" Revisión solicitada.", " Review requested.")
            : "");
      next =
        d.kind === "ask"
          ? t(
              "Esperar la confirmación de vigencia de ",
              "Await date confirmation from ",
            ) +
            m.reviewer +
            "."
          : t(
              "Confirmar la fecha o continuar con dos ofertas.",
              "Confirm the end date or proceed with two offers.",
            );
      break;
    }
    case "report": {
      const clean = d.kind === "exclude";
      result = clean
        ? t("Total revisado", "Adjusted total") + " · " + total
        : t("1 duplicado", "1 duplicate");
      sources =
        t("Ventas e indicadores", "Sales and metric definitions") +
        " · " +
        m.data +
        " / " +
        m.repository;
      decision =
        duplicate +
        " · " +
        (clean
          ? t("duplicado excluido", "duplicate excluded")
          : t("duplicado pendiente", "unresolved duplicate")) +
        ". " +
        raw +
        " → " +
        total +
        ".";
      next = t(
        "Revisar el comprobante y excluir el duplicado.",
        "Check the receipt and remove the duplicate.",
      );
      drafts = [
        {
          title: t("Informe al ", "Report through ") + cutoff,
          text: clean
            ? t("Tres canales suman ", "Sales across three channels totaled ") +
              total +
              t(
                ". Tienda online lidera con ",
                ". The online store leads with ",
              ) +
              channels[0].amount +
              "."
            : t("El total bruto de ", "Gross sales of ") +
              raw +
              t(
                " incluye dos veces la venta #V-102. El total sin duplicar sería ",
                " include sale #V-102 twice. Excluding the duplicate would bring the total to ",
              ) +
              total +
              ".",
        },
      ];
      break;
    }
    case "requests": {
      result = signer
        ? t("3 de 3 asignadas", "3 of 3 assigned")
        : t("2 de 3 asignadas", "2 of 3 assigned");
      sources =
        t("Bandeja de entrada y registro de casos", "Inbox and case log") +
        " · " +
        (m.primary.chat
          ? m.name(m.primary.chat)
          : t("Bandeja de ejemplo", "Sample inbox")) +
        " / " +
        m.data;
      decision =
        "#03 · " +
        (signer
          ? t("Asignada a ", "Assigned to ") + signer
          : t("Pendiente de asignación", "Unassigned"));
      next = t(
        "Elegir quién revisa la entrega del pedido.",
        "Choose who will investigate the delivery.",
      );
      drafts = [
        {
          title: t("Respuesta #03", "Reply #03"),
          text: signer
            ? t(
                "Vamos a revisar el comprobante de entrega y confirmar el estado del pedido.",
                "We’ll check the delivery receipt and confirm the status of your order.",
              )
            : t(
                "Borrador en espera. Asigná el caso para preparar una respuesta.",
                "Draft on hold. Assign the case to prepare a reply.",
              ),
        },
      ];
      break;
    }
  }
  if (!m.c.strict && !r.checked)
    next = t("Revisar la fuente manualmente.", "Check the source manually.");
  if (canApprove(m, r))
    next = m.solo
      ? t("Revisá y aprobá el borrador.", "Review and approve the draft.")
      : t("Revisión y aprobación de ", "Review and approval by ") +
        signer +
        ".";
  if (r.approved)
    next =
      (m.solo
        ? t("Simulaste la aprobación", "You simulated approval")
        : t("Aprobación simulada de ", "Simulated approval by ") + signer) +
      t(
        ". Coordinar la entrega manual. Nada enviado.",
        ". Arrange manual delivery. Nothing sent.",
      );
  return {
    offers,
    channels,
    cases,
    cutoff,
    duplicate,
    total,
    raw,
    version,
    status,
    drafts,
    next,
    result,
    decision,
    sources,
    signer,
  };
}

export const outcome = (m: Model, r: Run) =>
  r.phase === "ready" ? fixtures(m, r).result : "";
export function summary(m: Model, r: Run): string[] {
  if (r.phase !== "ready" || m.missing) return [];
  const f = fixtures(m, r),
    t = local(m.lang);
  return [
    m.skill + " · " + f.version + " · " + f.status,
    f.result,
    f.sources,
    f.decision,
    f.next,
    ...(r.handover
      ? [
          m.solo
            ? t("Retomar la próxima semana", "Resume next week")
            : t("Relevo en ", "Handoff within ") + m.owner,
        ]
      : []),
  ];
}
