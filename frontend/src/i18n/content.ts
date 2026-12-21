import es from "./es.json";
import en from "./en.json";
export const languages = ["es", "en"] as const;
export type Language = (typeof languages)[number];
export const content = { es, en };
export const phases = ["negocio", "analisis", "diseno", "implementacion"];
export const sections = [
  "inicio",
  "lab",
  "servicios",
  "proyectos",
  "sobre-mi",
  "contacto",
];
