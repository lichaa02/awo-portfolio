export const languages = ["es", "en"] as const;
export type Language = (typeof languages)[number];
export function content(en: boolean) {
  return {
    nav: en
      ? [
          "Home",
          "Solutions",
          "Projects",
          "Interactive Lab",
          "About me",
          "Contact",
        ]
      : [
          "Inicio",
          "Soluciones",
          "Proyectos",
          "Interactive Lab",
          "Sobre mí",
          "Contacto",
        ],
    projects: [
      {
        slug: "meli-pricing",
        name: "Mercado Libre Pricing System",
        tag: en ? "Pricing & profitability" : "Pricing y rentabilidad",
        question: en
          ? "Can I match the catalog price and still make a profit?"
          : "¿Puedo igualar el precio del catálogo sin perder margen?",
        story: en
          ? "I connected Google Sheets to Mercado Libre and ERP APIs to compare competitive prices with updated costs. I modeled commissions, fixed charges, shipping and taxes to evaluate offers against a minimum margin."
          : "Conecté Google Sheets con las API de Mercado Libre y del ERP para comparar precios competitivos con costos actualizados. Incorporé comisiones, cargos fijos, envíos e impuestos para evaluar cada oferta frente a un margen mínimo.",
      },
      {
        slug: "facturas",
        name: en ? "Invoice processing" : "Automatización de facturas",
        tag: en ? "Functional prototype" : "Prototipo funcional",
        question: en
          ? "How can a retailer reduce manual work when reviewing supplier invoices?"
          : "¿Cómo reducir la carga manual al revisar facturas de proveedores?",
        story: en
          ? "I designed a functional prototype to automate invoice processing. The work grew out of reviewing supplier documents. Operational adoption and time savings remain unconfirmed."
          : "Diseñé un prototipo funcional para automatizar el procesamiento de facturas. El punto de partida fue mi experiencia revisando comprobantes de proveedores. Queda por confirmar su uso operativo y el ahorro de tiempo.",
      },
      {
        slug: "logistica-inversa",
        name: en ? "Reverse logistics" : "Logística inversa",
        tag: en ? "After-sales operations" : "Operaciones de posventa",
        question: en
          ? "Who handles a return next and what is still recoverable?"
          : "¿Quién sigue con la devolución y qué se puede recuperar?",
        story: en
          ? "I built a Google Sheets tracker linking each sale to its return, receipt, repairs and claims. This gave the teams a shared record for coordinating the next step and tracking financial recovery."
          : "Armé un seguimiento en Google Sheets que vincula cada venta con el retorno, la recepción, las reparaciones y los reclamos. Así las áreas podían coordinar el próximo paso y seguir la recuperación económica del producto.",
      },
    ],
    steps: en
      ? ["Understand", "Diagnose", "Design", "Build", "Validate"]
      : ["Comprender", "Diagnosticar", "Diseñar", "Construir", "Validar"],
    tools: en
      ? ["Analysis and reporting", "Data integration", "Process automation"]
      : [
          "Análisis y reportes",
          "Integración de datos",
          "Automatización de procesos",
        ],
  };
}
