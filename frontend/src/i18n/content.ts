import es from "./es.json";
import en from "./en.json";
export const languages = ["es", "en"] as const;
export type Language = (typeof languages)[number];
export const content = { es, en };
export const phases = ["negocio", "analisis", "diseno", "implementacion"];
export const destinations = ["devoluciones", "pricing", "facturas", "pricing"];
export const sections = [
  "inicio",
  "metodo",
  "proyectos",
  "sobre-mi",
  "contacto",
];
