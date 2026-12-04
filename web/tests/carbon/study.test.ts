// node tests/carbon/study.test.ts — the calculator form → study mapping, run against the site factor library
import assert from "node:assert/strict";
import { test } from "node:test";
import CarbonEngine from "../../src/lib/carbon/carbon-engine.js";
import lib from "../../src/lib/carbon/factors-2026.1.json" with { type: "json" };
import { emptyForm, newRow, parseForm, toStudy, type Form } from "../../src/lib/carbon/study.ts";
import type { Library } from "../../src/lib/carbon/carbon-engine.js";

const library = lib as unknown as Library;
const near = (got: number, exp: number, tol = 0.01) => assert.ok(Math.abs(got - exp) <= tol, `got ${got}, expected ${exp}`);

function plant(): Form {
  const f = emptyForm();
  f.org = { name: "Test plant", year: "2025", output: "12 000", revenue: "", fte: "", previousTotal: "" };
  f.rows.stationary = [{ ...newRow("stationary", "kiln", "fuel.natural-gas.kwh-gross-cv"), qty: "1 000 000" }];
  f.rows.process = [{ ...newRow("process", "dolo"), qty: "1000", contentPct: "90" }];
  f.rows.elec = [{ ...newRow("elec", "grid"), qty: "1000000", certPct: "20" }];
  f.rows.other = [{ ...newRow("other", "empty"), qty: "" }];
  return f;
}

test("Algerian refractory plant: kiln gas, dolomite and grid electricity", () => {
  const { study, errors } = toStudy(plant());
  assert.deepEqual(errors, []);
  assert.equal(study.lines.length, 3, "the row with no quantity is left out");
  const r = CarbonEngine.calculate(study, library);
  assert.deepEqual(r.errors, []);
  near(r.bySection.stationary, 182.31);
  near(r.bySection.process, 429.3);
  near(r.scope2.lb, 500);                    // 1 GWh × 500 g CO2/kWh (Aloe Energy 2024, generation)
  near(r.scope2.mb, 500 * 0.8);              // 20% certificates, no supplier factor or residual mix
  const td = 500 * 0.0704 / (1 - 0.0704);    // grid losses 7.04% (Blida 2019: 611 vs 568), Scope 3 cat. 3
  near(r.wtt, 30.21 + td);                   // gas WTT + T&D losses; no electricity upstream factor
  near(r.total, 182.31 + 429.3 + 500 + 30.21 + td);
  near(r.intensity.perUnit_kg!, r.total * 1000 / 12000);
});

test("market-based headline and supplier factor", () => {
  const f = plant();
  f.scope2Method = "mb";
  f.rows.elec[0] = { ...f.rows.elec[0], certPct: "0", supplierEF: "400" };
  const r = CarbonEngine.calculate(toStudy(f).study, library);
  near(r.byScope[2], 400);
  near(r.scope2.lb, 500);
});

test("natural gas in m³ uses the Algerian calorific value", () => {
  const f = plant();
  f.rows.stationary = [{ ...newRow("stationary", "kiln", "fuel.natural-gas.m3-dza"), qty: "100000" }];
  f.rows.process = [];
  f.rows.elec = [];
  const r6 = CarbonEngine.calculate(toStudy(f).study, library);
  near(r6.bySection.stationary, 199.975);    // 100,000 m³ × 35.61 MJ/m³ × (56.1 CO2 + 1 CH4 × 29.8 + 0.1 N2O × 273) kg/TJ
  near(r6.wtt, 33.203);                      // UK gas WTT per kWh gross CV × 10.99 kWh gross CV per m³
  f.gwpSet = "ar5";
  near(CarbonEngine.calculate(toStudy(f).study, library).bySection.stationary, 199.973);
});

test("AR5 and AR6 change only the refrigerant line", () => {
  const f = plant();
  f.rows.refrigerants = [{ ...newRow("refrigerants", "ac"), qty: "10" }];
  f.gwpSet = "ar5";
  const r5 = CarbonEngine.calculate(toStudy(f).study, library);
  f.gwpSet = "ar6";
  const r6 = CarbonEngine.calculate(toStudy(f).study, library);
  near(r5.bySection.refrigerants, 19.24);
  near(r6.bySection.refrigerants, 22.555);
  near(r6.total - r6.bySection.refrigerants, r5.total - r5.bySection.refrigerants);
});

test("bad input is reported, not guessed", () => {
  const f = plant();
  f.rows.process[0].contentPct = "120";
  f.rows.stationary[0].qty = "1,234";
  f.org.fte = "abc";
  const { study, errors } = toStudy(f);
  assert.deepEqual(errors.map(e => e.where).sort(), ["dolo", "org.fte"]);
  assert.ok(!study.lines.some(l => l.id === "dolo"), "a line with a bad percentage is not counted");
  const r = CarbonEngine.calculate(study, library);
  assert.equal(r.errors.length, 1);
  assert.match(r.errors[0], /^kiln: ambiguous separator/);
});

test("parseForm rejects anything that is not a saved form", () => {
  assert.equal(parseForm(null), null);
  assert.equal(parseForm({ lines: [] }), null);
  const back = parseForm(JSON.parse(JSON.stringify(plant())));
  assert.equal(back?.rows.process[0].contentPct, "90");
  assert.deepEqual(back?.rows.travel, []);
});

test("the site library ships only the Algerian generation-basis grid", () => {
  assert.deepEqual(library.grids.map(g => [g.iso, g.basis, g.g_per_kwh, g.td_loss_pct]), [["DZA", "generation", 500, 7.04]]);
});
