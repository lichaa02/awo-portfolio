import { fragments } from "./links.ts";
import type { Area } from "./scenes.ts";
import type { Inputs } from "./estimate.ts";

export interface Scenario {
  inputs: Inputs;
  custom: boolean;
  adjust: boolean;
  includePlan: boolean;
  includeInquiry: boolean;
  expanded: boolean;
  implementation: boolean;
  writing: boolean;
  draft?: string;
}

export type Visit = Partial<Record<Area, Scenario>>;

export function initialScenario(inputs: Inputs): Scenario {
  return {
    inputs,
    custom: false,
    adjust: false,
    includePlan: true,
    includeInquiry: false,
    expanded: false,
    implementation: false,
    writing: false,
  };
}

export function editInputs(current: Scenario, inputs: Inputs): Scenario {
  return {
    ...current,
    inputs,
    custom: true,
    includePlan: current.custom && current.includePlan,
    includeInquiry: current.custom && current.includeInquiry,
  };
}

export function resetInputs(current: Scenario, defaults: Inputs): Scenario {
  return {
    ...current,
    inputs: defaults,
    custom: false,
    includePlan: true,
    includeInquiry: false,
  };
}

// Only hand over a visit to the requested translation, once. Never restore a reload.
export function readVisit(
  raw: string | null,
  url: string,
  now: number,
  reload: boolean,
) {
  if (!raw || reload) return;
  try {
    const saved = JSON.parse(raw);
    if (
      saved?.url !== url ||
      !Number.isFinite(saved.at) ||
      now < saved.at ||
      now - saved.at >= 15000 ||
      !saved.visit
    )
      return;
    const visit: Visit = {};
    for (const [id, value] of Object.entries(saved.visit)) {
      if (!value || typeof value !== "object") continue;
      const v = value as Scenario;
      if (
        ![v.inputs?.volume, v.inputs?.today, v.inputs?.assisted].every(
          (x) => typeof x === "string",
        ) ||
        (v.draft !== undefined && typeof v.draft !== "string")
      )
        continue;
      if (
        ![
          v.custom,
          v.adjust,
          v.includePlan,
          v.includeInquiry,
          v.expanded,
          v.implementation,
          v.writing,
        ].every((x) => typeof x === "boolean")
      )
        continue;
      if (Object.hasOwn(fragments, id)) visit[id as Area] = v;
    }
    return {
      visit,
      panel:
        saved.panel === "calculator" ||
        saved.panel === "plan" ||
        saved.panel === "draft"
          ? (saved.panel as Panel)
          : undefined,
    };
  } catch {
    return;
  }
}

export type Panel = "calculator" | "plan" | "draft";
