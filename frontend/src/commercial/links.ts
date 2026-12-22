import { site } from "../contact.ts";
import type { Area, Language } from "./scenes.ts";

// Public fragments are stable across languages. Never encode a visit here.
export const fragments: Record<Area, string> = {
  marketing: "#lab-marketing",
  sales: "#lab-ventas",
  finance: "#lab-administracion",
  logistics: "#lab-logistica",
  support: "#lab-atencion",
  management: "#lab-direccion",
};

export function areaFor(hash: string) {
  return (Object.keys(fragments) as Area[]).find(
    (id) => fragments[id] === hash,
  );
}

export function demoUrl(area: Area, lang: Language) {
  return site + "/" + lang + "/" + fragments[area];
}
