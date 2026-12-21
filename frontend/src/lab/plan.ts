import { projectFiles } from "./files.ts";
import { templates } from "./templates.ts";
import { summary, fixtures, local, type Run } from "./simulation.ts";
import type { Model, Lang } from "./types.ts";
export const disclaimer = (lang: Lang) =>
  local(lang)(
    "Simulación con datos de ejemplo. No conectamos tus cuentas. Las integraciones dependen de los planes, permisos y sistemas de tu empresa.",
    "This simulation uses sample data and does not connect to your accounts. Integrations depend on your organization’s plans, permissions and systems.",
  );
export function plan(m: Model, r: Run) {
  const { lang, c } = m,
    t = local(lang),
    f = fixtures(m, r),
    task = templates[lang][c.task];
  const title = t("Tu propuesta de trabajo con IA", "Your AI workspace plan");
  const intro = t(
    "Este es un punto de partida para tu equipo. Podés cambiar las herramientas, revisar los permisos y elegir con qué tarea empezar.",
    "Here’s a starting point for your team. Adjust the tools, review access and choose which task to pilot first.",
  );
  const status = t("Propuesta preliminar", "Preliminary plan");
  const sign =
    c.task === "requests"
      ? f.signer || t("Persona asignada", "Assigned person")
      : m.approver;
  const ask =
    t("Quiero organizar el trabajo de ", "I’d like to organize work across ") +
    c.areas.map(m.area).join(", ") +
    t(" para ", " to ") +
    task.label.toLowerCase() +
    t(". Me interesa probar la skill «", ". I’d like to pilot the “") +
    m.skill +
    t(
      "» y definir los permisos de acceso a ",
      "” skill and define access to ",
    ) +
    (m.missing ? m.input : m.data) +
    t(
      ". ¿Podemos revisar el circuito de aprobación con ",
      ". Could we review the approval process with ",
    ) +
    (m.solo ? t("mi participación", "me") : sign) +
    "?";
  const recommendations = [
    ...(m.missing
      ? [
          t(
            "Definí quién mantiene los datos antes de automatizar.",
            "Name a data owner before automating.",
          ),
        ]
      : []),
    ...(!m.primary.ai
      ? [
          t(
            "Compará asistentes con el mismo ejemplo antes de elegir proveedor.",
            "Try the same sample with different assistants before choosing a provider.",
          ),
        ]
      : []),
    ...(!m.primary.docs
      ? [
          t(
            "Acordá una carpeta compartida y una convención de versiones.",
            "Agree on a shared folder and a versioning convention.",
          ),
        ]
      : []),
    ...(c.task === "campaign"
      ? [
          m.primary.creative
            ? t(
                "Prepará las referencias de diseño en ",
                "Prepare design references in ",
              ) +
              m.name(m.primary.creative) +
              "."
            : t(
                "Incluí las indicaciones de diseño en la carpeta de producción.",
                "Keep the design brief in the production folder.",
              ),
        ]
      : []),
    ...(c.task === "requests"
      ? [
          m.primary.chat
            ? t(
                "Revisá los permisos de la bandeja en ",
                "Check inbox permissions in ",
              ) +
              m.name(m.primary.chat) +
              "."
            : t(
                "Empezá por un registro manual de mensajes.",
                "Start with a manual message log.",
              ),
        ]
      : []),
    ...(m.solo
      ? [
          t(
            "Guardá una nota para la próxima sesión.",
            "Leave yourself a note for the next session.",
          ),
        ]
      : ["21–50", "51+"].includes(c.size)
        ? [
            t(
              "Nombrá un responsable de permisos en cada área.",
              "Name an access owner for each department.",
            ),
          ]
        : []),
  ];
  const groups: [string, string[]][] = [
    [
      t("Tu equipo", "Your team"),
      [
        c.areas.map(m.area).join(" · "),
        ...(c.size ? [t("Personas", "People") + " · " + c.size] : []),
        t("Prepara", "Prepared by") + " · " + m.owner,
        t("Revisa", "Reviewed by") + " · " + m.reviewer,
        t(
          "Aprobación humana antes de distribuir",
          "Human approval before distribution",
        ) +
          " · " +
          sign,
      ],
    ],
    [
      t("Herramientas elegidas", "Selected tools") + " · " + c.tools.length,
      [
        c.tools.map(m.name).join(", ") || t("Por definir", "To be selected"),
        ...(m.available.length
          ? [
              t("Fuera del flujo", "Outside this workflow") +
                " · " +
                m.available.map(m.name).join(", "),
            ]
          : []),
        ...(c.blocked.length
          ? [
              t("Sin permiso", "No permission") +
                " · " +
                c.blocked.map(m.name).join(", "),
            ]
          : []),
      ],
    ],
    [
      t("Mapa propuesto", "Proposed map"),
      [
        m.data +
          " → " +
          m.title +
          " / " +
          m.ai +
          " → " +
          m.skill +
          " → " +
          m.destination +
          " → " +
          sign,
        t("Repositorio", "Repository") + " · " + m.repository,
        ...(m.primary.creative
          ? [t("Diseño", "Design") + " · " + m.name(m.primary.creative)]
          : []),
      ],
    ],
    [
      t("Proyecto y conocimiento", "Project and knowledge"),
      [
        m.title,
        projectFiles(m, r)
          .map((d) => d.title)
          .join(" / "),
        t(
          "Acceso por rol y contexto compartido. Conservar una versión vigente y separar borradores de aprobaciones.",
          "Role-based access and shared context. Keep one current version and separate drafts from approvals.",
        ),
      ],
    ],
    [
      t("Conexiones por validar", "Connections to validate"),
      [
        ...m.active.map(
          (id) => m.name(id) + " · " + m.status(id) + " · " + m.use(id),
        ),
        ...(c.manual ? [m.status("manual")] : []),
        ...(m.missing ? [m.data + " · " + m.input] : []),
        ...(!m.primary.ai ? [m.ai] : []),
      ],
    ],
    [
      t("Skills recomendadas", "Recommended skills"),
      [
        m.skills.join(" / "),
        m.brief,
        m.input + " → " + m.expected,
        m.rule + " · " + m.exception,
      ],
    ],
    [
      t("Posible automatización", "Automation opportunity"),
      [
        ...recommendations,
        t(
          "Hoy, el equipo reúne los insumos. Con asistencia, revisa el borrador antes de distribuirlo.",
          "Today, the team gathers the inputs. With assistance, they review drafts before distribution.",
        ),
        t("Evaluar una ejecución programada de «", "Assess scheduling “") +
          m.skill +
          t(
            "» que se detenga ante excepciones.",
            "” with a pause for exceptions.",
          ),
      ],
    ],
    ...(r.phase === "ready" && !m.missing
      ? [
          [
            t("Simulación y continuidad", "Simulation and continuity"),
            summary(m, r),
          ] as [string, string[]],
        ]
      : []),
    [
      t("Tres pasos para el piloto", "Three steps for a pilot"),
      task.pilot.map((v, i) => i + 1 + ". " + v),
    ],
  ];
  return { title, intro, status, ask, groups, notice: disclaimer(lang) };
}
type Plan = ReturnType<typeof plan>;
export function asText(p: Plan) {
  return [
    p.title,
    p.status,
    p.intro,
    ...p.groups.map(([k, v]) => k + "\n" + v.join("\n")),
    p.notice,
  ].join("\n\n");
}
export function asHtml(p: Plan, lang: Lang) {
  const escape = (s: string) =>
    s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return `<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${p.title}</title><style>body{font:16px/1.5 system-ui;margin:6vw auto;padding:0 5%;max-width:760px;color:#1a1832}h1,h2{line-height:1.15}h2,small{color:#5434c5}h2{font-size:19px}section{border-top:1px solid #ddd;margin:24px 0;padding-top:8px;break-inside:avoid}p{margin:5px 0}footer{font-size:13px}@media print{body{font-size:11pt;margin:0}}</style><body><small>A WAY OUT / AI WORKSPACE BUILDER · ${p.status}</small><h1>${p.title}</h1><p>${p.intro}</p>${p.groups.map(([k, v]) => "<section><h2>" + escape(k) + "</h2>" + v.map((s) => "<p>" + escape(s) + "</p>").join("") + "</section>").join("")}<footer>${p.notice}</footer></body></html>`;
}
