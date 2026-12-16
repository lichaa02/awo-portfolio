import { useState } from "react";
import {
  ArrowUpRight,
  CheckCheck,
  FileText,
  Table2,
  Boxes,
  Store,
  Database,
  ScanLine,
  ClipboardCheck,
  PackageOpen,
  Workflow,
  UserRoundSearch,
  ChartNoAxesCombined,
  History,
  Truck,
  GitPullRequest,
} from "lucide-react";
import { motion, MotionConfig } from "motion/react";

export default function ProcessExplorer({
  en,
  root,
}: {
  en: boolean;
  root: string;
}) {
  const [index, setIndex] = useState(0);
  const examples = [
    {
      title: en ? "Automation" : "Automatización",
      slug: "facturas",
      question: en
        ? "Which invoices need a closer look?"
        : "¿Qué facturas necesitan revisión?",
      icons: [FileText, Table2, ScanLine, CheckCheck, UserRoundSearch],
      labels: en
        ? ["Invoice", "Line items", "Check totals", "Ready", "Review"]
        : ["Factura", "Artículos", "Validación", "Lista", "Revisar"],
      insight: en
        ? "I’d compare line amounts with the invoice total and flag discrepancies for the team before recording a purchase."
        : "Compararía la suma de los artículos con el total de la factura. Si hay una diferencia, el equipo la revisa antes de registrar la compra.",
    },
    {
      title: en ? "Integration" : "Integración",
      slug: "meli-pricing",
      question: en
        ? "Can we afford to match a price?"
        : "¿Conviene igualar un precio?",
      icons: [Store, Database, ChartNoAxesCombined, CheckCheck, ClipboardCheck],
      labels: en
        ? ["Market", "ERP cost", "Margin", "Viable", "Reassess"]
        : ["Mercado", "Costo ERP", "Margen", "Viable", "Reevaluar"],
      insight: en
        ? "I’d bring prices and costs together, then deduct fees and shipping to check whether an offer meets the target margin."
        : "Cruzaría el precio de mercado con el costo del ERP. Después de descontar cargos y envío, compararía el margen con el mínimo definido por el negocio.",
    },
    {
      title: en ? "Operations" : "Operaciones",
      slug: "logistica-inversa",
      question: en
        ? "Who takes the next step on a return?"
        : "¿Quién sigue con la devolución?",
      icons: [Boxes, Truck, GitPullRequest, PackageOpen, History],
      labels: en
        ? ["Order", "Shipping", "Status", "Warehouse", "Follow-up"]
        : ["Pedido", "Transporte", "Estado", "Depósito", "Seguimiento"],
      insight: en
        ? "I’d link the order to its shipping history. The warehouse checks items that arrive, while the support team follows up on overdue returns."
        : "Vincularía cada pedido con su envío. Si el producto llegó, depósito revisa su estado. Si venció el plazo, posventa consulta al transporte.",
    },
  ];
  const example = examples[index];
  return (
    <MotionConfig reducedMotion="user">
      <div className="process panel">
        <div className="processTitle">
          <Workflow size={19} />
          {en ? "Solution design" : "Diseño de soluciones"}
          <span>{en ? "Example" : "Ejemplo"}</span>
        </div>
        <div
          className="metrics"
          role="group"
          aria-label={en ? "Choose an example" : "Elegí un ejemplo"}
        >
          {examples.map((e, i) => (
            <button
              key={e.slug}
              aria-pressed={index === i}
              onClick={() => setIndex(i)}
            >
              {e.title}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          <h3>{example.question}</h3>
          <div className="diagram">
            <svg
              viewBox="0 0 400 166"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {[
                "M65 40H108Q124 40 124 56V67Q124 83 140 83H200",
                "M65 126H108Q124 126 124 110V99Q124 83 140 83H200",
                "M200 83H260Q276 83 276 67V56Q276 40 292 40H335",
                "M200 83H260Q276 83 276 99V110Q276 126 292 126H335",
              ].map((d, i) => (
                <motion.path
                  key={example.slug + i}
                  d={d}
                  fill="none"
                  stroke={i === 2 ? "#56b79a" : "#ab99ed"}
                  strokeWidth="1.8"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: i > 1 ? 0.24 : 0, duration: 0.32 }}
                />
              ))}
            </svg>
            {example.icons.map((Icon, i) => (
              <div className={"node n" + i} key={i}>
                <span>
                  <Icon size={i === 2 ? 28 : 19} />
                </span>
                {example.labels[i]}
              </div>
            ))}
          </div>
          <p>{example.insight}</p>
          <a href={root + "projects/" + example.slug + "/"} className="back">
            {en ? "See related project" : "Ver proyecto relacionado"}
            <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </MotionConfig>
  );
}
