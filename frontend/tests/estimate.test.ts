import assert from "node:assert/strict";
import test from "node:test";
import {
  defaults,
  estimate,
  calculatorCopy,
  type Inputs,
} from "../src/commercial/estimate.ts";
import { areas, type Area } from "../src/commercial/scenes.ts";

const scenarios: Record<Area, [string, string, string, string, string]> = {
  marketing: ["64 h", "16 h", "48 h", "6", "4×"],
  sales: ["100 h", "20 h", "80 h", "10", "5×"],
  finance: ["166 h 40 min", "16 h 40 min", "150 h", "18,75", "10×"],
  logistics: ["90 h", "15 h", "75 h", "9,38", "6×"],
  support: ["150 h", "25 h", "125 h", "15,63", "6×"],
  management: ["48 h", "8 h", "40 h", "5", "6×"],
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
          [
            result.today,
            result.assisted,
            result.difference,
            result.workdays,
            result.throughput,
          ],
          scenarios[area].map((t) =>
            es ? t : t.replace(" h", " hr").replace(",", "."),
          ),
        );
        assert.match(result.note, es ? /revisión/ : /review/);
        assert.ok(result.scope.length > 30);
        assert.equal(
          result.label,
          es ? "Ahorro mensual potencial" : "Potential monthly time savings",
        );
        assert.ok(
          result.capacityDescription.length && result.application.length,
        );
        if (area === "finance") {
          assert.equal(
            result.after,
            es ? "30 s por movimiento" : "30 sec per transaction",
          );
          assert.match(result.capacityDescription, /12.*120/);
        }
        for (const field of [
          result.volume,
          result.today,
          result.assisted,
          result.difference,
          result.workdays,
          result.throughput!,
          result.note,
        ]) {
          assert.ok(result.annex.includes(field), field);
        }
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
      assert.equal(edited.workdays, "1");
      assert.equal(edited.throughput, es ? "2,33×" : "2.33×");
      assert.ok(edited.annex.includes(edited.report));
      assert.ok(edited.annex.includes(edited.note));
      assert.doesNotMatch(edited.scope, /21|24/);
      const other = defaults("finance");
      other.volume = "120";
      assert.equal(defaults("finance").volume, "2000");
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
      assert.equal(support.difference, es ? "50 h" : "50 hr");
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
    assert.equal(zero.difference, es ? "0 h" : "0 hr");
    assert.equal(zero.workdays, "0");
    assert.equal(zero.throughput, null);
    const equal = estimate(
      "support",
      lang,
      { ...custom, assisted: "7" },
      true,
    ).result!;
    assert.equal(equal.kind, "none");
    assert.equal(equal.throughput, "1×");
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
    assert.equal(extra.workdays, es ? "0,13" : "0.13");
    assert.equal(extra.throughput, es ? "0,5×" : "0.5×");
    assert.match(extra.workdaysLabel, es ? /adicionales/ : /Additional/);
    for (const result of [zero, equal, extra]) {
      assert.equal(result.application, "");
      assert.doesNotMatch(result.report, /NaN|Infinity/);
    }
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
  assert.equal(v.before, "17,4 s por seguimiento");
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

test("workdays and capacity use original minutes with positive half ties rounded up", () => {
  const run = (n: number, a: number, b: number) =>
    estimate(
      "finance",
      "es",
      { volume: String(n), today: String(a), assisted: String(b) },
      true,
    ).result!;
  assert.equal(run(1, 3.21, 0.01).workdays, "< 0,01");
  assert.equal(run(1, 7.21, 0.01).workdays, "0,02");
  assert.equal(run(1, 2.01, 2).throughput, "1,01×");
  assert.equal(run(1, 0.01, 9999).throughput, "< 0,01×");
  assert.equal(run(1, 0.01, 0).difference, "< 1 min");
  assert.equal(run(1, 480.51, 1).workdays, "1");
  assert.equal(run(999999, 9999, 0.01).throughput, "999.900×");
  assert.equal(run(999999, 9999, 0).workdays, "20.831.229,17");
  for (const r of [run(1, 0, 1), run(1, 1, 0), run(0, 1, 1), run(1, 0, 0)]) {
    assert.equal(r.throughput, null);
    assert.doesNotMatch(r.annex, /×|NaN|Infinity/);
  }
  assert.match(run(1, 1, 0).intervention, /cero minutos/);
  assert.ok(run(1, 1, 0).annex.includes(run(1, 1, 0).intervention));
  assert.equal(run(1, 0, 1).intervention, "");
});

test("custom logistics estimates count plans, not days or deliveries", () => {
  for (const lang of ["es", "en"] as const) {
    const r = estimate("logistics", lang, custom, true).result!;
    assert.doesNotMatch(r.scope, /día|jornada|day|20|60/);
    assert.match(r.scope, /transporte|[Tt]ravel/);
  }
});
