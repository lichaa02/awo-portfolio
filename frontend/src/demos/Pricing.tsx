import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import { calculate, defaults } from "./pricingModel.ts";

export default function Pricing({ en }: { en: boolean }) {
  const [values, set] = useState(defaults);
  const result = calculate(values)!;
  const format = (n: number) =>
    n.toLocaleString(en ? "en-US" : "es-AR", { maximumFractionDigits: 1 });
  const fields = [
    ["price", en ? "Sale price" : "Precio de venta", 40000, 200000],
    ["cost", en ? "Product cost" : "Costo del producto", 0, 140000],
    ["fee", en ? "Commission" : "Comisión", 0, 30],
    ["shipping", en ? "Shipping" : "Envío", 0, 20000],
  ] as const;
  return (
    <MotionConfig reducedMotion="user">
      <div className="calculator panel">
        <div>
          <div className="flex justify-between items-center">
            <h3>Mercado Libre</h3>
            <button className="reset" onClick={() => set(defaults)}>
              <RotateCcw size={15} />
              {en ? "Reset" : "Reiniciar"}
            </button>
          </div>
          {fields.map(([key, label, min, max]) => (
            <label key={key}>
              {label}
              <b>
                {key === "fee" ? values[key] + "%" : "$ " + format(values[key])}
              </b>
              <input
                type="range"
                aria-label={label}
                min={min}
                max={max}
                step={key === "fee" ? 1 : 1000}
                value={values[key]}
                onChange={(e) =>
                  set({ ...values, [key]: e.target.valueAsNumber })
                }
              />
            </label>
          ))}
        </div>
        <div className="output" aria-live="polite">
          <small>
            {en ? "Contribution per sale" : "Contribución por venta"}
          </small>
          <h2>$ {format(result.profit)}</h2>
          <strong>
            {en ? "Margin" : "Margen"} {format(result.margin)}%
          </strong>
          <div className="bar" aria-hidden>
            {[
              values.cost,
              result.charge,
              values.shipping,
              Math.max(0, result.profit),
            ].map((v, i) => (
              <motion.span
                key={i}
                initial={false}
                animate={{
                  width:
                    (v / Math.max(values.price, values.price - result.profit)) *
                      100 +
                    "%",
                }}
              />
            ))}
          </div>
          <div>
            {en ? "Cost" : "Costo"} + {en ? "shipping" : "envío"}{" "}
            <b>$ {format(values.cost + values.shipping)}</b>
          </div>
          <div>
            {en ? "Commission" : "Comisión"} <b>$ {format(result.charge)}</b>
          </div>
          <p>
            {en
              ? "Fictional ARS amounts and rate. Margin is contribution divided by price. Excludes taxes and financing."
              : "Importes en ARS y tasa ficticios. El margen es la contribución dividida por el precio. Se excluyen impuestos y financiación."}
          </p>
        </div>
      </div>
    </MotionConfig>
  );
}
