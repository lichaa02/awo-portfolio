import assert from "node:assert/strict";
import test from "node:test";
import {
  defaults,
  estimate,
  calculatorCopy,
  type Inputs,
} from "../src/commercial/estimate.ts";
import { areas, type Area } from "../src/commercial/scenes.ts";

const scenarios: Record<Area, [string, string, string]> = {
  marketing: ["12 h", "5 h", "7 h"],
  sales: ["10 h", "4 h", "6 h"],
  finance: ["1 h 24 min", "21 min", "1 h 03 min"],
  logistics: ["15 h", "5 h", "10 h"],
  support: ["24 h", "8 h", "16 h"],
  management: ["8 h", "2 h", "6 h"],
};
const custom = { volume: "120", today: "7", assisted: "3" };

for (const lang of ["es", "en"] as const) {
  const es = lang === "es";
  for (const area of areas) {
    test(
      lang + " " + area + " · initial monthly totals, review and savings",
      () => {
        const { errors, result } = estimate(area, lang, defaults(area), false);
        assert.deepEqual(errors, {});
        assert.ok(result);
        assert.equal(
          result.status,
          es ? "Simulación · Datos de ejemplo" : "Simulation · Sample data",
        );
        assert.equal(result.kind, "saving");
        assert.equal(result.todayRatio, 1);
        assert.ok(result.assistedRatio > 0 && result.assistedRatio < 1);
        assert.deepEqual(
          [result.today, result.assisted, result.difference],
          scenarios[area].map((t) => (es ? t : t.replace(" h", " hr"))),
        );
        assert.match(result.note, es ? /revisión/ : /review/);
        assert.ok(result.scope.length > 30);
      },
    );
  }

  test(
    lang +
      " · edited finance inputs match the inquiry and omit example numbers",
    () => {
      const edited = estimate("finance", lang, custom, true).result!;
      assert.equal(
        edited.status,
        es
          ? "Simulación · Escenario personalizado"
          : "Simulation · Custom scenario",
      );
      assert.deepEqual(
        [edited.today, edited.assisted, edited.difference],
        es ? ["14 h", "6 h", "8 h"] : ["14 hr", "6 hr", "8 hr"],
      );
      assert.equal(
        edited.annex,
        es
          ? "Para 120 movimientos al mes, estimamos pasar de 7 a 3 minutos por movimiento, incluida la revisión. El ahorro potencial sería de 8 horas mensuales. Me gustaría validar estos supuestos con vos."
          : "For 120 transactions a month, we estimate a drop from 7 to 3 minutes per transaction, including review. That could save us 8 hours a month. I’d like to review these assumptions with you.",
      );
      assert.doesNotMatch(edited.scope, /21|24/);
      const other = defaults("finance");
      other.volume = "120";
      assert.equal(defaults("finance").volume, "21");
      assert.equal(
        calculatorCopy("finance", lang, true).labels.volume,
        es
          ? "Movimientos conciliables por mes"
          : "Eligible transactions per month",
      );
      const support = estimate(
        "support",
        lang,
        { ...defaults("support"), assisted: "4" },
        true,
      ).result!;
      assert.equal(support.difference, edited.difference);
      assert.doesNotMatch(support.scope, /15|12|20/);
    },
  );

  test(lang + " · zero total, equal time and additional review", () => {
    const zero = estimate(
      "support",
      lang,
      { volume: "0", today: "3", assisted: "15" },
      true,
    ).result!;
    assert.equal(
      zero.label,
      es ? "Sin ahorro estimado" : "No estimated time savings",
    );
    assert.deepEqual([zero.todayRatio, zero.assistedRatio], [0, 0]);
    assert.equal(zero.difference, "0 min");
    const equal = estimate(
      "support",
      lang,
      { ...custom, assisted: "7" },
      true,
    ).result!;
    assert.equal(equal.kind, "none");
    assert.deepEqual([equal.todayRatio, equal.assistedRatio], [1, 1]);
    const extra = estimate(
      "support",
      lang,
      { volume: "60", today: "1", assisted: "2" },
      true,
    ).result!;
    assert.equal(
      extra.label,
      es ? "Tiempo adicional estimado" : "Estimated additional time",
    );
    assert.equal(extra.difference, es ? "1 h" : "1 hr");
    assert.deepEqual([extra.todayRatio, extra.assistedRatio], [0.5, 1]);
    assert.match(extra.annex, es ? /trabajo adicional/ : /additional work/);
  });
}

test("decimal separators, hundredths and independent rounding", () => {
  function calc(volume: string, today: string, assisted: string) {
    return estimate("sales", "es", { volume, today, assisted }, true).result!;
  }
  const v = calc("150", "0.29", "0,28");
  assert.deepEqual(
    [v.today, v.assisted, v.difference],
    ["44 min", "42 min", "2 min"],
  );
  assert.equal(v.before, "0,29 min por seguimiento");
  assert.equal(calc("1", "1.51", "1,49").difference, "< 1 min");
  assert.equal(calc("1", "2,01", ".99").assisted, "< 1 min");
  assert.equal(calc("100", "0", "0.01").difference, "1 min");
  assert.equal(calc("1", "1,49", "0").difference, "1 min");
  assert.equal(calc("1", "1.50", "0").difference, "2 min");
  assert.equal(calc("1", "59.50", "0").difference, "1 h");
  assert.equal(calc("0", "0", "0").todayRatio, 0);
  assert.equal(calc("999999", "9999", "9999").todayRatio, 1);
});

test("empty, malformed and out-of-range data never produce an estimate", () => {
  for (const field of ["volume", "today", "assisted"] as (keyof Inputs)[]) {
    const invalid = [
      "",
      " ",
      "abc",
      "-1",
      "1 2",
      "1e2",
      "1.00.1",
      "1,00.1",
      "Infinity",
      "NaN",
      ...(field === "volume"
        ? ["1.2", "1,2", "1000000"]
        : ["0.123", "9999.01", "10000", "1,"]),
    ];
    for (const raw of invalid) {
      const { errors, result } = estimate(
        "finance",
        "es",
        { ...custom, [field]: raw },
        true,
      );
      assert.equal(result, null, field + "=" + raw);
      assert.deepEqual(Object.keys(errors), [field]);
    }
  }
});
