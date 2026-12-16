import { test } from "node:test";
import assert from "node:assert/strict";
import { calculate, defaults } from "../src/demos/pricingModel.ts";
test("baseline", () =>
  assert.deepEqual(calculate(defaults), {
    charge: 14000,
    profit: 28000,
    margin: 28,
  }));
test("loss", () =>
  assert.equal(calculate({ ...defaults, cost: 90000 })?.profit, -10000));
test("zero cost", () =>
  assert.equal(calculate({ ...defaults, cost: 0 })?.profit, 80000));
test("invalid inputs", () => {
  for (const input of [
    { price: 0 },
    { cost: -1 },
    { fee: 101 },
    { shipping: NaN },
  ])
    assert.equal(calculate({ ...defaults, ...input }), null);
});
