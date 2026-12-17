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
    phases: [
      {
        title: en ? "Business analysis" : "Análisis de negocio",
        copy: en
          ? "I walk through a real case with the people involved. I look for bottlenecks, duplicate work and security risks, such as people having access to data they don’t need."
          : "Reconstruyo un caso real con las personas que intervienen. Identifico cuellos de botella, tareas repetitivas y riesgos de seguridad, como permisos de acceso más amplios de lo necesario.",
      },
      {
        title: en ? "Systems design" : "Diseño de sistemas",
        copy: en
          ? "I map business rules and exceptions. I define which systems exchange data, who owns each decision and how the next team knows it’s their turn to act."
          : "Modelo las reglas de negocio y sus excepciones. Defino qué datos intercambian los sistemas, quién toma cada decisión y cómo se avisa al siguiente equipo que debe intervenir.",
      },
      {
        title: en
          ? "Implementation and testing"
          : "Implementación y validación",
        copy: en
          ? "I choose tools based on the operating constraints. I use AI to compare approaches or investigate errors, then test the solution against expected outcomes and exceptions."
          : "Elijo las herramientas según las condiciones de la operación. Uso IA para comparar alternativas o analizar errores y pruebo la solución con casos habituales y excepciones para verificar que cumpla las reglas acordadas.",
      },
    ],
    choices: [
      {
        title: en
          ? "Shared tracking · Google Sheets"
          : "Seguimiento compartido · Google Sheets",
        example: en
          ? "For returns, the teams needed a common view of each case. I linked the sale, shipment and claim in a single record so they could track the item even after a claim closed."
          : "En logística inversa, las áreas necesitaban consultar el mismo caso. Vinculé venta, envío y reclamo en un registro compartido para seguir el producto incluso después de cerrar el reclamo.",
      },
      {
        title: en
          ? "Data integration · REST APIs"
          : "Integración de datos · APIs REST",
        example: en
          ? "A competitive price is only useful alongside the current cost. I connected Mercado Libre and the ERP through their APIs so the pricing tool could compare both figures when assessing an offer."
          : "Para evaluar una oferta necesitaba comparar el precio de mercado con el costo actualizado. Integré las API de Mercado Libre y del ERP para reunir ambos datos en la herramienta de pricing.",
      },
      {
        title: en ? "Repeatable rules · Python" : "Reglas de cálculo · Python",
        example: en
          ? "Produce prices had to follow specific rounding rules before import. I implemented those rules in Python to generate files the ERP could read."
          : "Los precios de verdulería debían cumplir reglas de redondeo antes de ingresar al ERP. Programé esas reglas en Python para generar los archivos de importación.",
      },
      {
        title: en ? "AI assistance · Codex" : "Asistencia de IA · Codex",
        example: en
          ? "For Job Radar, my personal job search tool, I defined which openings to look for and what to record in Google Sheets. I used Codex to build the search workflow and review its suggestions against my criteria."
          : "En Job Radar, mi herramienta personal de búsqueda laboral, definí qué oportunidades buscar y qué datos registrar en Google Sheets. Usé Codex para desarrollar el flujo de búsqueda. Reviso las propuestas según mis criterios antes de registrarlas.",
      },
    ],
  };
}
