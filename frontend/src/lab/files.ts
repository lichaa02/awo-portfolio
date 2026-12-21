import { emptyRun, fixtures, summary, type Run } from "./simulation.ts";
import type { Model } from "./types.ts";

type FileKind =
  | "text"
  | "data"
  | "skill"
  | "archive"
  | "mail"
  | "design"
  | "approval"
  | "calendar";
type Field = [string, string];
export type FileSpec = {
  title: string;
  kind: FileKind;
  status: string;
  editor: string;
  // Only documents explicitly included in the skill's context can be previewed as that role.
  context?: boolean;
  source?: string;
  lead?: string;
  fields?: Field[];
  table?: { columns: string[]; rows: string[][]; flag?: number };
  note?: string;
};
export type Directory = { title: string; files: FileSpec[] };

export function projectFiles(m: Model, run: Run | null): Directory[] {
  const t = (es: string, en: string) => (m.lang === "es" ? es : en);
  const campaign = m.c.task === "campaign",
    report = m.c.task === "report";
  const done = run?.phase === "ready" && !m.missing;
  const f = fixtures(m, run ?? emptyRun());
  const approved = t("Aprobado", "Approved");
  const current = t("Vigente", "Current");
  const sample = t("Ejemplo", "Example");
  const review = m.c.strict
    ? t("Excluida", "Excluded")
    : t("Revisión manual", "Manual review");
  const team = m.owner;
  const reviewer = m.reviewer;
  const approver =
    campaign || report
      ? m.approver
      : f.signer || t("Persona asignada", "Assigned person");
  const human = t("Requiere aprobación de", "Approval required from");
  const info = t("Instrucciones", "Instructions");
  const check = t("Comprobación", "Check");
  const next = t("Próximo paso", "Next step");
  const role = t("Responsable", "Owner");
  const sampleOutput = t("Ejemplo de salida", "Sample output");
  const pending = t("Sin ejecutar", "Not run yet");
  const input = campaign
    ? t("Ofertas", "Offers")
    : report
      ? t("Ventas", "Sales")
      : t("Solicitudes", "Requests");
  const guide = campaign
    ? t("Guía de voz", "Voice guide")
    : report
      ? t("Indicadores", "Metrics")
      : t("Criterios de atención", "Service guidelines");
  const brandSource = m.active.find((id) => ["canva", "figma"].includes(id));
  const refs = brandSource
    ? m.name(brandSource)
    : t("Archivo de referencia", "Reference file");
  const goal = campaign
    ? t(
        "Presentar la nueva colección con ofertas verificadas.",
        "Introduce the new collection using verified offers.",
      )
    : report
      ? t(
          "Comparar las ventas semanales de los tres canales.",
          "Compare weekly sales across three channels.",
        )
      : t(
          "Asignar cada caso a un área y dejar un próximo paso claro.",
          "Assign each case to a team and record a clear next step.",
        );
  const audience = campaign
    ? t(
        "Personas que buscan renovar su casa.",
        "People looking to refresh their homes.",
      )
    : report
      ? approver
      : t(
          "Clientes que enviaron una consulta.",
          "Customers who submitted a request.",
        );
  const tone = campaign
    ? t(
        "Cercano y concreto. Un beneficio por pieza.",
        "Warm and direct. One benefit per item.",
      )
    : report
      ? t(
          "Ejecutivo. Separar cifras y observaciones.",
          "Concise. Keep figures separate from commentary.",
        )
      : t(
          "Empático, claro y sin prometer plazos.",
          "Empathetic and clear. Avoid promising deadlines.",
        );
  const approval = campaign
    ? t("Publicar", "Publishing")
    : report
      ? t("Distribuir", "Distribution")
      : t("Responder", "Replying");
  const instructions: Directory = {
    title: info,
    files: [
      {
        title: t("Instrucciones del proyecto", "Project instructions"),
        kind: "text",
        status: current,
        editor: team,
        context: true,
        lead: goal,
        fields: [
          [t("Público", "Audience"), audience],
          [t("Tono", "Tone"), tone],
          [check, m.rule],
          [t("Revisión", "Review"), reviewer],
          [approval, approver],
        ],
        note: t(
          "La skill puede preparar borradores. La decisión final es humana.",
          "The skill may prepare drafts. A person makes the final decision.",
        ),
      },
    ],
  };
  const reference: Directory = {
    title: campaign
      ? t("Marca", "Brand")
      : report
        ? t("Definiciones", "Definitions")
        : t("Protocolo", "Protocol"),
    files: [
      {
        title: guide,
        kind: "text",
        editor: team,
        context: true,
        status: approved,
        lead: tone,
        fields: campaign
          ? [
              [
                t("Vocabulario", "Vocabulary"),
                t(
                  "Usá el nombre completo del producto y una frase corta.",
                  "Use the full product name and one short sentence.",
                ),
              ],
              [
                t("Ejemplo", "Example"),
                t(
                  "Renová tu rincón favorito con una pieza de la nueva colección.",
                  "Refresh your favorite corner with a piece from the new collection.",
                ),
              ],
              [
                t("Evitar", "Avoid"),
                t(
                  "Descuentos sin confirmar o urgencia artificial.",
                  "Unverified discounts or artificial urgency.",
                ),
              ],
            ]
          : report
            ? [
                [t("Corte", "Cutoff"), f.cutoff],
                [
                  t("Venta semanal", "Weekly sales"),
                  t(
                    "Sumar operaciones por canal hasta el cierre del período.",
                    "Sum transactions by channel through the end of the period.",
                  ),
                ],
                [
                  t("Control", "Control"),
                  t(
                    "Revisar si un identificador aparece dos veces antes de distribuir el total.",
                    "Check for repeated transaction IDs before distributing totals.",
                  ),
                ],
              ]
            : [
                [
                  t("Clasificación", "Triage"),
                  t(
                    "Vincular cada pedido con un área de la lista autorizada.",
                    "Match each request to an authorized team.",
                  ),
                ],
                [t("Excepciones", "Exceptions"), m.rule],
                [
                  t("Respuesta", "Response"),
                  t(
                    "La persona asignada revisa y aprueba el borrador.",
                    "The assigned person checks and approves the draft.",
                  ),
                ],
              ],
      },
    ],
  };
  if (campaign)
    reference.files.push({
      title: t("Referencias visuales", "Visual references"),
      kind: "design",
      editor: team,
      status: approved,
      context: true,
      source: refs,
      lead: t(
        "Una pieza por escena, luz natural y fondos neutros.",
        "One item per scene, natural light and neutral backgrounds.",
      ),
      fields: [
        [
          t("Composición", "Composition"),
          t(
            "Formato vertical 4:5. Reservar el tercio inferior para el nombre y el precio.",
            "Portrait 4:5. Reserve the bottom third for the item name and price.",
          ),
        ],
      ],
    });

  const source: FileSpec = {
    title: campaign
      ? t("Planilla maestra", "Master price list")
      : report
        ? t("Ventas por canal", "Sales by channel")
        : t("Registro de casos", "Case register"),
    kind: "data",
    editor: campaign ? reviewer : team,
    context: !m.missing,
    source: m.data,
    status: m.missing ? t("Falta la fuente", "Missing source") : current,
  };
  if (m.missing) {
    source.lead = m.input;
    source.note = t(
      "Elegí una fuente autorizada o cargá el ejemplo local desde la ficha de la skill.",
      "Choose an authorized source or use the local sample on the skill card.",
    );
  } else if (campaign) {
    const missing = f.offers.findIndex((x) => !x.date);
    source.table = {
      columns: [
        t("Artículo", "Item"),
        t("Precio", "Price"),
        t("Vigencia", "Valid until"),
        t("Estado", "Status"),
      ],
      rows: f.offers.map((x) => [
        x.name,
        x.price,
        x.date || t("Sin fecha", "No date"),
        x.date ? t("Aprobada", "Approved") : review,
      ]),
      flag: missing,
    };
    source.note =
      missing >= 0
        ? m.solo
          ? t(
              "Confirmá la vigencia de la oferta pendiente.",
              "Confirm the pending offer’s end date.",
            )
          : t(
              `${reviewer} debe confirmar la vigencia de ${f.offers[missing].name}.`,
              `${reviewer} must confirm the validity of the offer for ${f.offers[missing].name}.`,
            )
        : t(
            "Las tres ofertas tienen vigencia confirmada.",
            "All three offers have confirmed dates.",
          );
  } else if (report) {
    const entries = f.channels.map((x) => [x.name, x.amount]);
    source.table = {
      columns: [t("Canal", "Channel"), t("Ventas", "Sales")],
      rows: [...entries, entries[1]],
      flag: 3,
    };
    source.note = done
      ? f.decision
      : t(
          `Corte del informe · ${f.cutoff}. Posible duplicado · ${f.duplicate}.`,
          `Report cutoff · ${f.cutoff}. Possible duplicate · ${f.duplicate}.`,
        );
  } else {
    source.table = {
      columns: [t("Caso", "Case"), t("Asunto", "Subject"), t("Área", "Team")],
      rows: f.cases.map((x, i) => [
        `#0${i + 1}`,
        x.name,
        x.area || t("Sin asignar", "Unassigned"),
      ]),
      flag: f.cases.findIndex((x) => !x.area),
    };
  }
  const records: Directory = { title: input, files: [source] };
  if (campaign)
    records.files.push({
      title: t("Copia anterior", "Previous copy"),
      kind: "archive",
      status: t("Archivada", "Archived"),
      editor: reviewer,
    });
  if (!report && !campaign) {
    const email = m.primary.chat;
    records.files.push({
      title: t("Bandeja de entrada", "Inbox"),
      kind: "mail",
      status: sample,
      editor: team,
      source:
        email && m.sources.includes(email)
          ? m.name(email)
          : t("Bandeja local", "Local inbox"),
      context: true,
      fields: f.cases.map((x, i) => [`#0${i + 1}`, x.name]),
    });
  }

  const production: Directory = {
    title: campaign ? t("Producción", "Production") : t("Borradores", "Drafts"),
    files: [],
  };
  const draft = t("Borrador", "Draft");
  const runFirst = t(
    "Simulá la tarea para ver los materiales con los datos de este proyecto.",
    "Run the simulation to see materials based on this project.",
  );
  const draftFields = (start: number, end?: number): Field[] | undefined =>
    done ? f.drafts.slice(start, end).map((x) => [x.title, x.text]) : undefined;
  const materials: FileSpec = {
    kind: "text",
    editor: team,
    source: m.destination,
    status: done ? `${draft} · ${f.version}` : pending,
    title: campaign
      ? t("Textos para redes", "Social posts")
      : report
        ? t("Resumen semanal", "Weekly summary")
        : t("Respuesta al cliente", "Customer reply"),
    lead: done ? undefined : runFirst,
    fields: draftFields(0, campaign ? 2 : 1),
  };
  if (campaign) {
    production.files.push(
      {
        title: t("Calendario", "Calendar"),
        kind: "calendar",
        status: t("Propuesto", "Proposed"),
        editor: team,
        fields: [
          [
            t("Lunes", "Monday"),
            t(
              "Revisar vigencias y preparar las dos publicaciones.",
              "Check offer dates and prepare both posts.",
            ),
          ],
          [
            t("Martes", "Tuesday"),
            t(
              "Preparar el correo y revisar los materiales con el equipo.",
              "Prepare the email and review all materials with the team.",
            ),
          ],
          [
            t("Miércoles", "Wednesday"),
            t(
              "Solicitar aprobación antes de distribuir.",
              "Request approval before distribution.",
            ),
          ],
        ],
      },
      materials,
      {
        title: t("Indicaciones de diseño", "Design brief"),
        kind: "design",
        status: draft,
        editor: team,
        source: refs,
        lead: t(
          "Preparar dos piezas coordinadas. Mostrar los precios únicamente después de validar la vigencia.",
          "Prepare two coordinated pieces. Display prices only after confirming the offer dates.",
        ),
        fields: [
          [
            t("Formato", "Format"),
            t(
              "Dos imágenes verticales y una cabecera para correo.",
              "Two portrait images and one email header.",
            ),
          ],
        ],
      },
      {
        ...materials,
        title: t("Correo", "Email"),
        kind: "mail",
        fields: draftFields(2),
      },
    );
  } else production.files.push(materials);

  const approvals: Directory = {
    title: t("Aprobaciones", "Approvals"),
    files: [
      {
        title: t("Registro de revisión", "Review log"),
        kind: "approval",
        editor: approver,
        status: f.status,
        lead: done ? f.result : runFirst,
        fields: done
          ? [
              [
                run.approved
                  ? t("Versión aprobada", "Approved version")
                  : t("Versión en revisión", "Version under review"),
                f.version,
              ],
              [role, approver],
              [t("Observaciones", "Notes"), f.decision],
              [next, f.next],
            ]
          : [[human, approver]],
        note: t(
          "La aprobación queda registrada solo en este ejemplo. No se envía ni publica nada.",
          "Approval is recorded only in this example. Nothing is sent or published.",
        ),
      },
    ],
  };
  if (done && run.approved)
    approvals.files.push({
      title: t("Copia aprobada", "Approved copy"),
      kind: "approval",
      editor: approver,
      status: `${approved} · ${f.version}`,
      fields: draftFields(0),
    });
  const resume = m.solo
    ? t("Continuidad", "Next session")
    : t("Relevo", "Handoff");
  const details = done ? summary(m, run) : [];
  approvals.files.push({
    title: resume,
    kind: "text",
    editor: team,
    status: done
      ? run.handover
        ? t("Registrado", "Recorded")
        : draft
      : pending,
    lead: details[0] ?? runFirst,
    fields: done
      ? [
          [t("Resultado", "Result"), f.result],
          [t("Fuentes", "Sources"), f.sources],
          [t("Decisión", "Decision"), f.decision],
          [next, f.next],
        ]
      : undefined,
    note: details[5],
  });

  const skill = (
    title: string,
    purpose: string,
    inputs: string,
    rule: string,
    example: string,
    who: string,
  ): FileSpec => ({
    kind: "skill",
    title,
    status: t("Skill propuesta", "Proposed skill"),
    editor: team,
    lead: purpose,
    fields: [
      [t("Insumos", "Inputs"), inputs],
      [t("Regla", "Rule"), rule],
      [sampleOutput, example],
      [human, who],
    ],
  });
  const validation = campaign
    ? t(
        "Confirmar la vigencia antes de usar un precio.",
        "Check validity before using a price.",
      )
    : report
      ? t(
          "Evitar contar una venta dos veces.",
          "Prevent double counting a sale.",
        )
      : t(
          "Identificar quién puede resolver cada caso.",
          "Identify who can resolve each request.",
        );
  const output = done
    ? f.decision
    : campaign
      ? t(
          "Oferta pendiente por falta de fecha.",
          "Offer on hold because the end date is missing.",
        )
      : report
        ? t("Posible duplicado detectado.", "Potential duplicate found.")
        : t(
            "Solicitud ambigua en espera de asignación.",
            "Ambiguous request awaiting assignment.",
          );
  const skills: Directory = {
    title: t("Skills del equipo", "Team skills"),
    files: [
      skill(
        m.skill,
        m.brief,
        m.input,
        m.rule,
        done ? f.result : m.expected,
        approver,
      ),
      skill(m.skills[1], validation, m.data, m.rule, output, reviewer),
      skill(
        m.skills[2],
        t(
          "Guardar el contexto para continuar el trabajo.",
          "Keep the context needed to resume work.",
        ),
        t("Borrador y registro de revisión", "Draft and review log"),
        t(
          "Separar el material aprobado de los pendientes.",
          "Keep approved work separate from outstanding items.",
        ),
        done
          ? f.next
          : t(
              "La última versión todavía requiere aprobación.",
              "The latest version still needs approval.",
            ),
        team,
      ),
    ],
  };
  return [instructions, reference, records, production, approvals, skills];
}
