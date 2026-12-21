import type { Area, Config, Category, Lang, Model, Task } from "./types.ts";
import { categories, tools, label } from "./catalog.ts";
import { areas, areaLabels, templates, presets } from "./templates.ts";

export function initial(task: Task = "campaign", example = false): Config {
  const team = [...presets[task]];
  return {
    task,
    size: example ? "12" : "",
    areas: team,
    owner: team[0],
    reviewer: team[1],
    tools: example ? ["chatgpt", "drive", "sheets", "canva", "gmail"] : [],
    primary: {},
    blocked: [],
    destination: example ? "gmail" : "",
    manual: false,
    strict: true,
    other: "other",
  };
}
export const category = (c: Config, id: string) =>
  id === "other" ? c.other : tools[id].category;
export function relevant(c: Config, id: string) {
  const cat = category(c, id);
  if (cat === "other" || id === "github" || id === "codex") return false;
  if (cat === "creative") return c.task === "campaign";
  if (cat === "chat" && c.task === "campaign")
    return !["slack", "teams"].includes(id);
  return true;
}
export const choices = (c: Config, cat: Category) =>
  c.tools.filter(
    (id) =>
      relevant(c, id) && category(c, id) === cat && !c.blocked.includes(id),
  );
export const destinations = (c: Config) =>
  c.tools.filter(
    (id) =>
      relevant(c, id) &&
      !c.blocked.includes(id) &&
      ["docs", "chat"].includes(category(c, id)),
  );
export function update(c: Config, patch: Partial<Config>): Config {
  const next = { ...c, ...patch };
  if (patch.task && patch.task !== c.task) {
    const fresh = initial(patch.task);
    Object.assign(next, {
      areas: fresh.areas,
      owner: fresh.owner,
      reviewer: fresh.reviewer,
      strict: true,
      manual: false,
    });
  }
  if (!next.areas.length) next.areas = c.areas;
  if (!next.areas.includes(next.owner)) next.owner = next.areas[0];
  if (!next.areas.includes(next.reviewer))
    next.reviewer = next.areas.find((a) => a !== next.owner) || next.owner;
  next.blocked = next.blocked.filter(
    (id) => next.tools.includes(id) && relevant(next, id),
  );
  next.primary = { ...next.primary };
  for (const k of categories)
    if (!choices(next, k).includes(next.primary[k] || ""))
      delete next.primary[k];
  if (!destinations(next).includes(next.destination)) next.destination = "";
  if (choices(next, "data").length) next.manual = false;
  if (
    patch.tools &&
    !c.destination &&
    !choices(c, "chat").length &&
    choices(next, "chat").length &&
    c.task === "campaign"
  )
    next.destination = choices(next, "chat")[0];
  return next;
}
export function model(c: Config, lang: Lang): Model {
  const es = lang === "es",
    t = templates[lang][c.task],
    solo = c.size === "1";
  const area = (id: Area) => areaLabels[lang][areas.indexOf(id)];
  const name = (id: string) => label(id, lang);
  const primary: Model["primary"] = {};
  for (const cat of categories) {
    const id = c.primary[cat] || choices(c, cat)[0];
    if (id) primary[cat] = id;
  }
  const sources = [
    primary.docs,
    primary.data,
    c.task === "requests" ? primary.chat : undefined,
  ].filter((v): v is string => !!v);
  const active = [
    ...new Set(
      [...sources, primary.ai, primary.creative, c.destination].filter(
        (v): v is string => !!v,
      ),
    ),
  ];
  const available = c.tools.filter((id) => !active.includes(id));
  const missing = !primary.data && !c.manual;
  const data = primary.data
    ? name(primary.data)
    : c.manual
      ? es
        ? "Archivo manual de ejemplo"
        : "Manual sample file"
      : es
        ? "Falta una fuente de datos"
        : "Data source needed";
  const ai = primary.ai
    ? name(primary.ai)
    : es
      ? "IA por definir"
      : "AI provider to be chosen";
  const repository = primary.docs
    ? name(primary.docs)
    : es
      ? "Carpeta del proyecto"
      : "Project folder";
  const destination = c.destination ? name(c.destination) : repository;
  const owner = solo ? (es ? "Vos" : "You") : area(c.owner);
  const reviewer = solo ? owner : area(c.reviewer);
  const approver = solo
    ? owner
    : c.task === "campaign" && c.areas.includes("lead")
      ? area("lead")
      : reviewer;
  return {
    c,
    lang,
    area,
    name,
    solo,
    owner,
    reviewer,
    approver,
    primary,
    sources,
    available,
    active,
    ai,
    data,
    repository,
    destination,
    missing,
    title: t.title,
    skill: t.skill,
    skills: [t.skill, t.check, es ? "Preparar el relevo" : "Prepare handover"],
    brief: t.brief,
    input: t.input,
    expected: t.expected,
    rule: c.strict ? t.rule : t.relaxed,
    exception: t.exception,
    use: (id) => tools[id]?.use[es ? 0 : 1] || "",
    status: (id) =>
      tools[id]?.review
        ? es
          ? "Desarrollo a evaluar"
          : "Development to assess"
        : id === "excel" || id === "manual"
          ? es
            ? "Intercambio manual de archivos"
            : "Manual file exchange"
          : es
            ? "Acceso por validar"
            : "Access to validate",
  };
}
