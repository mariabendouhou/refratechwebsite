// node tests/carbon/study.test.ts — the calculator form → study mapping, run against the site factor library
import assert from "node:assert/strict";
import { test } from "node:test";
import CarbonEngine from "../../src/lib/carbon/carbon-engine.js";
import lib from "../../src/lib/carbon/factors-2026.1.json" with { type: "json" };
import {
  SECTORS, applySector, calculateForm, cbam, emptyForm, newRow, ownFactorLines, ownFactorRatio, parseForm, reductionPlan, targetPath, comparedTotal, comparedSaving, toStudy,
  type Form, type Row,
} from "../../src/lib/carbon/study.ts";
import type { Library } from "../../src/lib/carbon/carbon-engine.js";

const library = lib as unknown as Library;
const near = (got: number, exp: number, tol = 0.01) => assert.ok(Math.abs(got - exp) <= tol, `got ${got}, expected ${exp}`);

function plant(): Form {
  const f = emptyForm();
  f.showProcess = true;
  f.org = { name: "Test plant", year: "2025", output: "12 000", revenue: "", fte: "", previousTotal: "", baseYear: "", baseTotal: "", targetYear: "", targetPct: "" };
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
  const up = 83.1;                           // electricity upstream: 500 × WTT gas / combustion CO2 of gas (gas-fired grid)
  near(r.wtt, 30.21 + up + td);              // gas WTT + electricity upstream + T&D losses
  near(r.total, 182.31 + 429.3 + 500 + 30.21 + up + td);
  near(r.intensity.perUnit_kg!, r.total * 1000 / 12000);
});

test("organic binders: tonnes × carbon content × 44/12 × share burned off", () => {
  const f = emptyForm();
  f.showProcess = true;
  f.rows.binders = [{ ...newRow("binders", "pitch"), qty: "50", contentPct: "90" }];
  const r = CarbonEngine.calculate(toStudy(f).study, library);
  near(r.bySection.binders, 50 * 0.9 * 44 / 12);   // 165 t CO2, Scope 1
  near(r.byScope[1], 165);
  f.rows.binders[0].calcinationPct = "60";          // 40% of the carbon stays in carbon-bonded bricks
  near(CarbonEngine.calculate(toStudy(f).study, library).bySection.binders, 99);
  f.rows.binders[0].contentPct = "";                // no data sheet: all of the binder counted as carbon
  near(CarbonEngine.calculate(toStudy(f).study, library).bySection.binders, 50 * 0.6 * 44 / 12);
});

test("home-to-work commuting: employees × one-way km × 2 × days × mode factor", () => {
  const f = emptyForm();
  f.rows.commuting = [{ ...newRow("commuting", "cars", "commute.car-average"), qty: "180", kmOneWay: "15" }];
  assert.equal(f.rows.commuting[0].days, "220");
  assert.equal(f.rows.commuting[0].dq, "E");
  const { study, errors } = toStudy(f);
  assert.deepEqual(errors, []);
  assert.equal(study.lines[0].qty, 1_188_000);                 // 180 × 15 × 2 × 220 days by default
  const r = CarbonEngine.calculate(study, library);
  near(r.bySection.commuting, 1_188_000 * 0.16591 / 1000);     // 197.1 t CO2e, Scope 3
  near(r.byScope[3], r.bySection.commuting);
  f.rows.commuting[0].kmOneWay = "";                           // distance not filled in yet: not counted, no error
  assert.deepEqual(toStudy(f), { study: { ...toStudy(f).study, lines: [] }, errors: [] });
  f.rows.commuting[0].kmOneWay = "abc";
  assert.deepEqual(toStudy(f).errors.map(e => e.where), ["cars"]);
});

test("packaging: tonnes × material factor", () => {
  const f = emptyForm();
  f.rows.packaging = [{ ...newRow("packaging", "pallets", "packaging.wood"), qty: "120" }];
  near(CarbonEngine.calculate(toStudy(f).study, library).bySection.packaging, 120 * 0.26950416);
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
  // a form saved before sectors existed: defaults, and its process lines stay visible
  const old = JSON.parse(JSON.stringify(plant()));
  delete old.showProcess; delete old.sector; delete old.outputUnit; delete old.currency; delete old.gridEF;
  const o = parseForm(old)!;
  assert.deepEqual([o.showProcess, o.sector, o.outputUnit, o.currency, o.gridEF], [true, "", "tonnes", "DZD", ""]);
  assert.equal(parseForm({ ...old, outputUnit: "bogus", currency: "<x>" })!.outputUnit, "tonnes");
});

test("the site library ships only the Algerian generation-basis grid", () => {
  assert.deepEqual(library.grids.map(g => [g.iso, g.basis, g.g_per_kwh, g.td_loss_pct, g.wtt_g_per_kwh]), [["DZA", "generation", 500, 7.04, 83.1]]);
  const gas = library.factors.find(f => f.id === "fuel.natural-gas.m3-dza")!, wtt = library.factors.find(f => f.id === "wtt.natural-gas.m3-dza")!;
  near(500 * wtt.kgco2e / gas.gases!.CO2, 83.1, 0.05);   // how the electricity upstream value is derived
});

test("heat and steam bought: Scope 2, in both methods, with its upstream", () => {
  const f = emptyForm();
  f.rows.heat = [{ ...newRow("heat", "district", "heat.steam.kwh"), qty: "100000" }];
  const { result: r, errors } = calculateForm(f, library);
  assert.deepEqual(errors, []);
  near(r.byScope[2], 100000 * 0.17529 / 1000);          // 17.5 t
  near(r.scope2.lb, 17.529);
  near(r.scope2.mb, 17.529);
  near(r.wtt, 100000 * 0.03341 / 1000);
});

test("supplier factor: quantity × the supplier's kg CO2e per unit", () => {
  const f = emptyForm();
  f.rows.supplier = [{ ...newRow("supplier", "bricks"), qty: "2000", unitText: "pieces", efKg: "1.5" }];
  const { result: r, errors } = calculateForm(f, library);
  assert.deepEqual(errors, []);
  near(r.bySection.supplier, 3);
  near(r.byScope[3], 3);
  f.rows.supplier[0].efKg = "";                                  // factor not filled in yet: not counted
  assert.equal(toStudy(f).study.lines.length, 0);
});

test("own grid factor replaces the Algerian grid, with no losses or upstream added", () => {
  const f = emptyForm();
  f.rows.elec = [{ ...newRow("elec", "grid"), qty: "1000000" }];
  f.gridEF = "56";                                               // e.g. France, g CO2e/kWh
  const { result: r, errors } = calculateForm(f, library);
  assert.deepEqual(errors, []);
  near(r.scope2.lb, 56);
  near(r.wtt, 0);
  f.gridEF = "x";
  assert.deepEqual(calculateForm(f, library).errors.map(e => e.where), ["gridEF"]);
});

test("process sections count only when shown", () => {
  const f = plant();
  f.showProcess = false;
  near(calculateForm(f, library).result.bySection.process ?? 0, 0);
});

test("sector templates add lines once, keep what is there, and use only library factors", () => {
  const ids = new Set(library.factors.map(x => x.id));
  for (const [key, def] of Object.entries(SECTORS))
    for (const [, factorId] of def.lines as readonly (readonly [string, string?])[])
      assert.ok(!factorId || ids.has(factorId), `${key}: ${factorId}`);
  let n = 0;
  const makeId = () => "r" + n++;
  const f = emptyForm();
  f.rows.elec = [{ ...newRow("elec", "mine"), qty: "500" }];
  const a = applySector(f, "hospitality", makeId);
  assert.equal(a.outputUnit, "nights");
  assert.equal(a.showProcess, false);
  assert.deepEqual(a.rows.elec.map(r => r.qty), ["500"], "the existing electricity line is kept, no second one");
  assert.deepEqual(a.rows.stationary.map(r => r.factorId), ["fuel.natural-gas.m3-dza", "fuel.propane.litres"]);
  const b = applySector(a, "hospitality", makeId);
  assert.deepEqual(SECTIONS_COUNT(b), SECTIONS_COUNT(a), "applying twice adds nothing");
  assert.equal(applySector(f, "heavy", makeId).showProcess, true);
});

test("every sector template covers the core sources of each scope", () => {
  for (const [key, def] of Object.entries(SECTORS)) {
    const sections = new Set((def.lines as readonly (readonly [string, string?, string?])[]).map(l => l[0]));
    for (const needed of ["refrigerants", "elec", "commuting", "waste"]) assert.ok(sections.has(needed), `${key} has ${needed}`);
    assert.ok(sections.has("stationary") || sections.has("vehicles"), `${key} burns fuel somewhere`);
    for (const n of def.screen) assert.ok(n >= 1 && n <= 15, `${key}: category ${n}`);
  }
});

test("sector templates name their supplier lines and mark the usual Scope 3 categories", () => {
  let n = 0;
  const makeId = () => "s" + n++;
  const f = emptyForm();
  f.screening = { 11: { status: "na", reason: "we sell no energy-using products" } };
  const a = applySector(f, "retail", makeId, k => "<" + k + ">");
  assert.deepEqual(a.rows.supplier.map(r => r.label), ["<tplGoodsResale>"]);
  assert.deepEqual(a.screening[2], { status: "todo", reason: "" });
  assert.deepEqual(a.screening[11], { status: "na", reason: "we sell no energy-using products" }, "an answer already given is kept");
  const b = applySector(a, "retail", makeId, k => "<" + k + ">");
  assert.equal(b.rows.supplier.length, 1, "the named line is not added twice");
  const c = applySector(b, "offices", makeId, k => "<" + k + ">");
  assert.deepEqual(c.rows.supplier.map(r => r.label), ["<tplGoodsResale>", "<tplServices>"]);
  assert.equal(applySector(emptyForm(), "transport", makeId).rows.freight[0].cat, "4", "subcontracted transport is category 4");
});

const SECTIONS_COUNT = (f: Form) => Object.fromEntries(Object.entries(f.rows).map(([k, v]) => [k, v.length]));

test("intensity per chosen unit and currency go into the study", () => {
  const f = plant();
  f.outputUnit = "nights";
  f.currency = "EUR";
  const { study } = toStudy(f);
  assert.equal(study.org?.outputUnit, "nights");
  assert.equal(study.org?.currency, "EUR");
});

test("equity share: every line counts for the company's share only", () => {
  const f = plant();
  const full = calculateForm(f, library).result.total;
  f.consolidation = "equity";
  f.equityPct = "40";
  const { result, errors } = calculateForm(f, library);
  assert.deepEqual(errors, []);
  near(result.total, full * 0.4);
  f.equityPct = "140";
  assert.deepEqual(calculateForm(f, library).errors.map(e => e.where), ["equityPct"]);
  f.consolidation = "financial";                                  // control approaches count 100%
  near(calculateForm(f, library).result.total, full);
});

test("Scope 3 and ISO 14064-1 categories add up to the total", () => {
  const f = plant();
  f.rows.freight = [{ ...newRow("freight", "out", "freight.hgv-average"), qty: "100000", cat: "9" }];
  f.rows.travel = [{ ...newRow("travel", "fly", "travel.flight-long-rf"), qty: "20000", roundTrip: false }];
  f.rows.supplier = [{ ...newRow("supplier", "beams"), qty: "10", efKg: "1000" }];
  f.rows.other = [{ ...newRow("other", "use"), qty: "50", cat: "11" }, { ...newRow("other", "loose"), qty: "5" }];
  assert.equal(newRow("freight", "x", "freight.hgv-average").cat, "4");
  const { result: r, categories: c } = calculateForm(f, library);
  near(c.ghg[9], 100000 * 0.10356 / 1000);                            // outbound freight paid by the customer
  near(c.ghg[6], 20000 * 0.15282 / 1000);
  near(c.ghg[1], 10);
  near(c.ghg[11], 50);
  near(c.ghg[0], 5, 0.001);                                        // other line with no category chosen
  near(c.ghg[3], r.wtt);                                           // all automatic upstream is category 3
  near(c.iso[1], r.byScope[1]);
  near(c.iso[2], r.byScope[2]);
  near(c.iso[3], c.ghg[9] + c.ghg[6]);                             // transport
  near(c.iso[5], 50);                                              // use of products sold
  near(Object.values(c.iso).reduce((a, b) => a + b, 0), r.total);
});

test("base year: change since the base-year total", () => {
  const f = plant();
  const total = calculateForm(f, library).result.total;
  f.org.baseYear = "2019";
  f.org.baseTotal = String(Math.round(total / 2));
  near(calculateForm(f, library).baseChangePct!, (total - Math.round(total / 2)) / Math.round(total / 2) * 100);
  f.org.baseTotal = "";
  assert.equal(calculateForm(f, library).baseChangePct, null);
  f.org.baseYear = "x";
  assert.deepEqual(calculateForm(f, library).errors.map(e => e.where), ["org.baseYear"]);
});

test("parseForm keeps valid screening answers only", () => {
  const f = JSON.parse(JSON.stringify(plant()));
  f.screening = { 2: { status: "na", reason: "no capital purchases" }, 99: { status: "na", reason: "" }, 8: { status: "bogus" } };
  f.consolidation = "nonsense";
  const p = parseForm(f)!;
  assert.deepEqual(p.screening, { 2: { status: "na", reason: "no capital purchases" }, 8: { status: "", reason: "" } });
  assert.equal(p.consolidation, "operational");
});

test("vehicles counted in km get their fuel upstream too (Defra 2026 WTT per km)", () => {
  const f = emptyForm();
  f.rows.vehicles = [
    { ...newRow("vehicles", "van", "vehicle.van-diesel.km"), qty: "1000" },
    { ...newRow("vehicles", "car", "vehicle.car-petrol.km"), qty: "1000" },
    { ...newRow("vehicles", "hgv", "vehicle.hgv-diesel.km"), qty: "1000" },
  ];
  const { result: r, categories: c } = calculateForm(f, library);
  near(r.byScope[1], 0.25716 + 0.16152 + 0.89743, 1e-9);
  near(r.wtt, 0.06128 + 0.04599 + 0.21154, 1e-9);   // Scope 3 category 3
  near(c.ghg[3], r.wtt, 1e-9);
  for (const id of ["vehicle.van-diesel.km", "vehicle.car-diesel.km", "vehicle.car-petrol.km", "vehicle.hgv-diesel.km"])
    assert.ok((library.factors.find(x => x.id === id) as { wtt_id?: string } | undefined)?.wtt_id, `${id} has an upstream factor`);
});

test("hotel nights: every Defra 2026 country, plus the median for countries with no factor", () => {
  const hotels = library.factors.filter(x => x.id.startsWith("travel.hotel-"));
  assert.equal(hotels.length, 40, "38 countries + London + other country");
  const other = hotels.find(x => x.id === "travel.hotel-other") as { kgco2e: number; estimate?: boolean };
  assert.equal(other.estimate, true);
  const values = hotels.filter(x => !["travel.hotel-other", "travel.hotel-uk-london"].includes(x.id)).map(x => (x as { kgco2e: number }).kgco2e).sort((a, b) => a - b);
  assert.equal(other.kgco2e, (values[18] + values[19]) / 2);
  const f = emptyForm();
  f.rows.travel = [{ ...newRow("travel", "h", "travel.hotel-other"), qty: "10" }, { ...newRow("travel", "j", "travel.hotel-japan"), qty: "2" }];
  const { result: r, categories: c } = calculateForm(f, library);
  near(r.bySection.travel, (10 * 33.55 + 2 * 39) / 1000, 1e-9);
  near(c.ghg[6], r.bySection.travel, 1e-9);
});

test("business travel: flights by class, rail, bus, coach, cars by fuel, motorbike and ferry", () => {
  const f = emptyForm();
  const trip = (id: string, factor: string, qty: string) => ({ ...newRow("travel", id, factor), qty, roundTrip: false });
  f.rows.travel = [
    trip("a", "travel.flight-long-bus-rf", "10000"),   // 10 000 km business class: 0.3394 kg/km
    trip("b", "travel.flight-long-eco-rf", "10000"),   // same trip in economy: 0.11704 kg/km
    trip("c", "travel.coach", "500"), trip("d", "travel.international-rail", "1000"),
    trip("e", "travel.car-hybrid", "200"), trip("g", "travel.ferry-foot", "800"),
  ];
  const { result: r, categories: c } = calculateForm(f, library);
  near(r.bySection.travel, (10000 * 0.3394 + 10000 * 0.11704 + 500 * 0.03948 + 1000 * 0.01135 + 200 * 0.12961 + 800 * 0.01871) / 1000, 1e-9);
  near(c.ghg[6], r.bySection.travel, 1e-9);
  assert.equal(r.wtt, 0, "business travel adds no automatic upstream");
});

test("business travel: distance × return × trips × travellers, cars per vehicle, hotels nights × rooms", () => {
  const f = emptyForm();
  const trip = (id: string, factor: string, p: Partial<Row>) => ({ ...newRow("travel", id, factor), ...p });
  f.rows.travel = [
    // 2 people, Algiers–Paris return, 3 times a year: 1 350 × 2 × 3 × 2 = 16 200 passenger-km
    trip("fly", "travel.flight-medium-eco-rf", { qty: "1 350", travellers: "2", trips: "3" }),
    // a rental car for both of them: counted per vehicle, travellers ignored: 400 × 1 × 3 = 1 200 km
    trip("car", "travel.car-diesel", { qty: "400", roundTrip: false, travellers: "2", trips: "3" }),
    // hotels: nights in total × rooms; return trip and trips do not apply: 9 × 2 = 18 room nights
    trip("htl", "travel.hotel-france", { qty: "9", rooms: "2", roundTrip: true, trips: "3" }),
  ];
  const { study, errors } = toStudy(f, library);
  assert.deepEqual(errors, []);
  assert.deepEqual(study.lines.map(l => l.qty), [16200, 1200, 18]);
  const { result: r } = calculateForm(f, library);
  near(r.bySection.travel, (16200 * 0.12576 + 1200 * 0.17265 + 18 * 6.7) / 1000, 1e-9);
});

test("business travel lines saved before the new fields keep their quantity", () => {
  const f = emptyForm();
  f.rows.travel = [{ id: "old", qty: "5000", dq: "M", evidence: "", factorId: "travel.flight-medium-rf" }];
  assert.equal(toStudy(f, library).study.lines[0].qty, 5000);
  f.rows.travel = [{ ...newRow("travel", "bad", "travel.coach"), qty: "100", travellers: "two" }];
  const { study, errors } = toStudy(f, library);
  assert.equal(study.lines.length, 0);
  assert.equal(errors[0].where, "bad");
});

test("own factor: replaces the library factor on that line only, no upstream added", () => {
  const f = emptyForm();
  f.rows.materials = [
    { ...newRow("materials", "own", "material.steel"), qty: "10", ownEF: "1 850", ownSource: "supplier EPD 2025" },
    { ...newRow("materials", "lib", "material.steel"), qty: "10" },
    { ...newRow("materials", "empty", "material.steel"), qty: "10", ownEF: "" },   // box ticked, no value: library factor
  ];
  f.rows.travel = [{ ...newRow("travel", "fly", "travel.flight-medium-rf"), qty: "1000", travellers: "2", ownEF: "0.2" }];
  const { result, errors } = calculateForm(f, library);
  assert.deepEqual(errors, []);
  const t = (id: string) => result.lines.find(l => l.id === id)!.t;
  near(t("own"), 18.5);                                  // 10 t × 1 850 kg
  near(t("lib"), 38.22);                                 // 10 t × 3 821.9 kg (Defra)
  near(t("empty"), 38.22);
  near(t("fly"), 0.8, 1e-9);                             // 1 000 km × 2 (return) × 2 travellers × 0.2 kg
  assert.equal(result.lines.find(l => l.id === "fly")!.wtt.length, 0);
  assert.equal(calculateForm(f, library).categories.ghg[1] > 0, true, "still counted in its category");
  assert.deepEqual(ownFactorLines(f).map(o => [o.id, o.ef, o.source]), [["own", "1 850", "supplier EPD 2025"], ["fly", "0.2", ""]]);
  f.rows.materials[0].ownEF = "abc";
  assert.deepEqual(calculateForm(f, library).errors.map(e => e.where), ["own"], "a bad own factor is reported, the line left out");
});

test("CBAM view: direct = fuels + process + heat, indirect = electricity (location-based), per tonne", () => {
  const f = plant();
  const r = calculateForm(f, library).result;
  const c = cbam(f, r)!;
  near(c.direct, 182.31 + 429.3);
  near(c.indirect, 500);
  assert.equal(c.tonnes, 12000);
  assert.deepEqual(c.products, []);
  // two products, shared by tonnes, then by the share of energy and process given
  f.products = [{ id: "a", name: "MgO-C bricks", tonnes: "9 000", sharePct: "" }, { id: "b", name: "Castables", tonnes: "3 000", sharePct: "" }];
  let p = cbam(f, r)!;
  assert.equal(p.byShare, false);
  near(p.products[0].direct, 611.61 / 12000, 1e-6);
  near(p.products[1].indirect, 500 / 12000, 1e-6);
  f.products[0].sharePct = "50"; f.products[1].sharePct = "50";
  p = cbam(f, r)!;
  assert.equal(p.byShare, true);
  near(p.products[0].direct, 611.61 * 0.5 / 9000, 1e-6);
  near(p.products[1].direct, 611.61 * 0.5 / 3000, 1e-6);
  // vehicles and Scope 3 are outside CBAM; no tonnage: no view
  f.rows.vehicles = [{ ...newRow("vehicles", "dsl", "vehicle.diesel-blend.litres"), qty: "1000" }];
  near(cbam(f, calculateForm(f, library).result)!.direct, 611.61);
  const g = plant(); g.outputUnit = "units";
  assert.equal(cbam(g, calculateForm(g, library).result), null);
});

test("reduction plan: the three largest sources, upstream lines left out", () => {
  const f = plant();
  const r = calculateForm(f, library).result;
  const plan = reductionPlan(r);
  assert.deepEqual(plan.steps.map(s => s.section), ["elec", "process", "stationary"]);
  near(plan.steps[0].saved, 500 * 0.15);
  near(plan.saved, 75 + 429.3 * 0.05 + 182.31 * 0.1);
  near(plan.after, r.total - plan.saved);
  assert.ok(!plan.steps.some(s => (s.section as string) === "wtt-auto"));
});

test("saved form: rows that are not rows are dropped, missing fields get defaults", () => {
  // rows that are not rows are dropped; missing fields get defaults
  const odd = parseForm({ org: {}, rows: { stationary: [null, { id: "x", qty: "1" }, { qty: "2" }] } })!;
  assert.deepEqual(odd.rows.stationary, [{ id: "x", qty: "1", dq: "E", evidence: "" }]);
  assert.deepEqual(odd.products, []);
});

test("own factor far from the library's: the ratio that triggers the unit warning", () => {
  const row = (ownEF: string): Row => ({ ...newRow("materials", "s", "material.steel"), qty: "1", ownEF });
  near(ownFactorRatio(row("1 850"), library)!, 1850 / 3821.94858, 1e-9);
  near(ownFactorRatio(row("1.85"), library)!, 1.85 / 3821.94858, 1e-9);   // tonnes typed in place of kg: ÷ 2 066
  assert.ok(ownFactorRatio(row("1.85"), library)! < 0.1);
  assert.equal(ownFactorRatio(row(""), library), null);
  assert.equal(ownFactorRatio(row("abc"), library), null);
  assert.equal(ownFactorRatio({ ...row("5"), factorId: "nope" }, library), null);
});

test("CBAM precursors: tonnes × embedded emissions, added to the product that uses them", () => {
  const f = plant();
  const r = calculateForm(f, library).result;
  f.products = [
    { id: "a", name: "Cement", tonnes: "10 000", sharePct: "", precT: "2 000", precSee: "0.85" },   // bought clinker
    { id: "b", name: "Lime", tonnes: "2 000", sharePct: "", precT: "", precSee: "0.9" },            // half-filled: ignored
  ];
  const c = cbam(f, r)!;
  near(c.precursors, 1700);
  near(c.products[0].precursors, 0.17, 1e-9);
  assert.equal(c.products[1].precursors, 0);
  near(c.products[0].direct, 611.61 / 12000, 1e-6);   // site emissions unchanged
});

test("reduction plan: the visitor's own percentages, bad ones fall back to the usual value", () => {
  const r = calculateForm(plant(), library).result;
  const plan = reductionPlan(r, { elec: "40", process: "150", stationary: "abc" });
  assert.deepEqual(plan.steps.map(s => [s.section, s.pct, s.usual]), [["elec", 40, 15], ["process", 5, 5], ["stationary", 10, 10]]);
  near(plan.steps[0].saved, 200);
  assert.deepEqual(parseForm({ ...plant(), planPct: { elec: "40", nope: "1", heat: 3 } })!.planPct, { elec: "40" });
});

test("reduction target: linear path from the base year, ceiling, gap and the plan's share", () => {
  const f = plant();
  assert.equal(targetPath(f, calculateForm(f, library).result, 0), null);   // no target entered
  Object.assign(f.org, { baseYear: "2020", baseTotal: "2000", targetYear: "2030", targetPct: "42" });
  const { result: r, errors } = calculateForm(f, library);
  assert.deepEqual(errors, []);
  const t = targetPath(f, r, 100)!;
  near(t.end, 1160); near(t.perYear, 84);
  assert.equal(t.path.length, 11);
  near(t.ceiling!, 2000 - 84 * 5);   // 2025
  near(t.gap, Math.max(0, r.total - 1160));
  near(t.coveragePct!, 100 / t.gap * 100);
  near(t.compoundPct, (1 - Math.pow(0.58, 1 / 10)) * 100);
});

test("reduction target: without a base year, this year's total is the base", () => {
  const f = plant();
  Object.assign(f.org, { targetYear: "2030", targetPct: "50" });
  const r = calculateForm(f, library).result;
  const t = targetPath(f, r, 0)!;
  assert.equal(t.baseYear, 2025);
  near(t.baseTotal, r.total); near(t.end, r.total / 2); near(t.ceiling!, r.total);
  near(t.gap, r.total / 2);
});

test("reduction target: the year must follow the base year and the % be 0–100", () => {
  const f = plant();
  Object.assign(f.org, { baseYear: "2020", baseTotal: "2000", targetYear: "2020", targetPct: "120" });
  const errs = calculateForm(f, library).errors;
  assert.deepEqual(errs.map(e => e.where).sort(), ["org.targetPct", "org.targetYear"]);
  assert.ok(errs.some(e => e.error === "must be after the base year"));
  assert.equal(targetPath(f, calculateForm(f, library).result, 0), null);
});

// A real published study: Stelrad Limited (UK steel radiator plant), SECR report FY2025, Defra 2025 factors.
// https://stelradplc.com/wp-content/uploads/2026/04/Stelrad-Limited-SECR-Report-2025.pdf (tables 8, 9 and 7)
test("real study: Stelrad Limited SECR FY2025 is matched within 0.5 % on Scopes 1 and 2", () => {
  const f = emptyForm();
  f.outputUnit = "tonnes"; f.gridEF = "177"; f.gwpSet = "ar5"; f.scope2Method = "lb";
  f.org = { ...f.org, year: "2025", output: "12410" };
  const R = (s: Parameters<typeof newRow>[0], id: string, fid: string | undefined, x: Partial<Row>) => ({ ...newRow(s, id, fid), dq: "M" as const, ...x });
  f.rows.stationary = [R("stationary", "gas", "fuel.natural-gas.kwh-gross-cv", { qty: "4767123" }),
    R("stationary", "lpg", "fuel.lpg.litres", { qty: String(Math.round(47556 / 7.2594)) })];   // their kWh ÷ Defra gross CV
  f.rows.elec = [R("elec", "grid", undefined, { qty: "5907169", certPct: "100" }), R("elec", "ev", undefined, { qty: "18161" })];
  const { result: r, errors } = calculateForm(f, library);
  assert.deepEqual(errors, []);
  const line = new Map(r.lines.map(l => [l.id, l]));
  const within = (ours: number, theirs: number, pct: number) => assert.ok(Math.abs(ours - theirs) <= theirs * pct / 100, `${ours} vs ${theirs}`);
  within(line.get("gas")!.t, 872.19, 0.5);      // Defra 2025 0.18296 kg/kWh; ours is 2026
  within(line.get("lpg")!.t, 10.20, 0.5);
  within(line.get("grid")!.tLB!, 1045.57, 0.1);
  assert.equal(line.get("grid")!.tMB, 0);       // 100 % renewable contracts
  within(r.scope2.lb, 1048.78, 0.1);
  within(r.scope2.mb, 3.21, 0.5);
});

test("past-year totals on Scopes 1 and 2 only: changes and target leave Scope 3 out", () => {
  const f = emptyForm();
  f.gridEF = "177"; f.org = { ...f.org, year: "2025", previousTotal: "2054.16", baseYear: "2024", baseTotal: "2054.16", targetYear: "2030", targetPct: "42" };
  f.rows.stationary = [{ ...newRow("stationary", "gas", "fuel.natural-gas.kwh-gross-cv"), qty: "4767123" }];
  f.rows.elec = [{ ...newRow("elec", "grid", undefined), qty: "5907169" }];
  f.rows.freight = [{ ...newRow("freight", "out", "freight.hgv-average"), qty: "100000" }];
  const all = calculateForm(f, library);
  const s12 = all.result.byScope[1] + all.result.scope2.lb;
  assert.ok(all.result.total > s12);   // Scope 3: upstream of energy and freight
  near(all.baseChangePct!, (all.result.total - 2054.16) / 2054.16 * 100, 1e-9);
  f.refScope = "s12";
  const { result: r, baseChangePct } = calculateForm(f, library);
  near(comparedTotal(f, r), s12, 1e-9);
  near(r.intensity.changeOnPrevPct!, (s12 - 2054.16) / 2054.16 * 100, 1e-9);
  near(baseChangePct!, (s12 - 2054.16) / 2054.16 * 100, 1e-9);
  const plan = reductionPlan(r);
  assert.ok(plan.steps.some(s => s.section === "freight"));
  const saved = comparedSaving(f, plan.steps);
  near(saved, plan.steps.filter(s => s.section !== "freight").reduce((a, s) => a + s.saved, 0), 1e-9);
  const t = targetPath(f, r, saved)!;
  near(t.total, s12, 1e-9); near(t.gap, s12 - 2054.16 * 0.58, 1e-9);
  assert.equal(parseForm({ ...f, refScope: "bad" })!.refScope, "all");
});

// A second real study: Webtec Products Limited (UK hydraulic components maker), SECR FY2025, DESNZ 2025.
// https://files.webtec.com/ESG_SECR-Report_Webtec-Products-Limited_FY2025_V1.pdf (tables 1, 3, 4 and 5, appendix)
test("real study: Webtec Products SECR FY2025, two electricity suppliers and Scopes 1+2 change", () => {
  const f = emptyForm();
  f.outputUnit = "units"; f.gridEF = "177"; f.refScope = "s12";
  f.org = { ...f.org, year: "2025", output: "30976", previousTotal: "128.67" };   // their FY2024 Scopes 1+2
  f.rows.stationary = [{ ...newRow("stationary", "gas", "fuel.natural-gas.kwh-gross-cv"), qty: "210419" }];
  // market-based: Yu Energy 407.1 g/kWh for 2 months, then TotalEnergies 292 g/kWh for 10
  f.rows.elec = [{ ...newRow("elec", "grid", undefined), qty: "442034", supplierEF: String((2 * 407.1 + 10 * 292) / 12) }];
  const { result: r, errors } = calculateForm(f, library);
  assert.deepEqual(errors, []);
  const within = (ours: number, theirs: number, pct: number) => assert.ok(Math.abs(ours - theirs) <= Math.abs(theirs) * pct / 100, `${ours} vs ${theirs}`);
  within(r.byScope[1], 38.50, 0.5);
  within(r.scope2.lb, 78.24, 0.1);
  within(r.scope2.mb, 0.00586 * 30976 - 38.50 - 6.21, 1);   // from their market-based intensity
  within(r.byScope[1] + r.scope2.lb, 116.74, 0.5);
  within(r.intensity.changeOnPrevPct!, (116.74 - 128.67) / 128.67 * 100, 2);
});

// A real cement plant: Cementos Lemona (Spain), EMAS environmental statement 2025, EU ETS verified CO2.
// https://www.lemona.com/archivos/202608/declaracion-ambiental-2025-cementos-lemona.pdf (sections 4.1, 4.2.1, 4.3.1.3)
// The statement gives no CaCO3 contents: typical lab values are assumed (limestone 95 %, marl 75 %).
test("real study: Cementos Lemona 2025, process CO2 within 2 % of the verified 507 kg per t of clinker", () => {
  const CLK = 509749;
  const f = emptyForm();
  f.showProcess = true; f.outputUnit = "tonnes"; f.org = { ...f.org, year: "2025", output: String(CLK) };
  const P = (id: string, qty: string, contentPct: string) => ({ ...newRow("process", id, undefined), qty, carbonate: "calcite" as const, contentPct, calcinationPct: "100" });
  f.rows.process = [P("caliza", "368421", "95"), P("marga", "308127", "75"), P("filler", "205", "95")];
  f.rows.stationary = [{ ...newRow("stationary", "coke", "fuel.petcoke.tonnes"), qty: "27919" }];
  const { result: r, errors } = calculateForm(f, library);
  assert.deepEqual(errors, []);
  const proc = r.bySection.process!;
  near(proc, (368421 * 0.95 + 308127 * 0.75 + 205 * 0.95) * 0.44, 1e-6);   // IPCC calcite 0.44 t CO2/t
  assert.ok(Math.abs(proc / CLK * 1000 - 507.04) / 507.04 < 0.02, `${proc / CLK * 1000} kg/t clinker`);
  // petcoke alone stays under their fossil combustion (208.52 kg/t clinker): the rest is the fossil part of their waste fuel
  assert.ok(r.bySection.stationary! < 208.52 * CLK / 1000);
});

// A real Algerian plant: Sour El Ghozlane cement works (dry process), life-cycle inventory per tonne of cement.
// https://www.researchgate.net/publication/279742602 : clinker 0.96 t, natural gas 100.13 m3, gas-oil 1.64 L,
// electricity 106.13 kWh, CO2 766 kg per t of cement. Clinker oxides are not given: typical CaO 65 %, MgO 1.5 %.
test("real study: Sour El Ghozlane (Algeria), scopes 1 and 2 within 1 % of 766 kg CO2 per t of cement", () => {
  const CEM = 1000, CLK = 0.96 * CEM;
  const f = emptyForm();
  f.showProcess = true; f.outputUnit = "tonnes"; f.org = { ...f.org, year: "2014", output: String(CEM) };
  const P = (id: string, qty: number, carbonate: "calcite" | "magnesite") => ({ ...newRow("process", id, undefined), qty: String(qty), carbonate, contentPct: "100", calcinationPct: "100" });
  f.rows.process = [P("cao", CLK * 0.65 * 100.09 / 56.08, "calcite"), P("mgo", CLK * 0.015 * 84.31 / 40.30, "magnesite")];
  f.rows.stationary = [
    { ...newRow("stationary", "gas", "fuel.natural-gas.m3-dza"), qty: String(100.13 * CEM) },
    { ...newRow("stationary", "go", "vehicle.diesel-blend.litres"), qty: String(1.64 * CEM) },
  ];
  f.rows.elec = [{ ...newRow("elec", "grid", undefined), qty: String(106.13 * CEM) }];
  const { result: r, errors } = calculateForm(f, library);
  assert.deepEqual(errors, []);
  near(r.bySection.process! / CLK, 0.527, 0.005);                       // t CO2 per t clinker
  near(r.bySection.stationary!, 100.13 * CEM * 1.99975 / 1000 + 1.64 * CEM * 2.58354 / 1000);
  const s12 = (r.byScope[1] + r.scope2.lb) / CEM * 1000;                // Algerian grid default, 500 g/kWh
  assert.ok(Math.abs(s12 - 766) / 766 < 0.01, `${s12} kg/t cement`);
});

test("clinker output method: t clinker × (CaO × 44/56 + MgO × 44/40) × (1 + kiln dust)", () => {
  const f = emptyForm();
  f.showProcess = true;
  f.rows.process = [{ ...newRow("process", "clk", undefined), carbonate: "clinker", qty: "1000", contentPct: "65", mgoPct: "1.5", ckdPct: "2" }];
  const { result: r, errors } = calculateForm(f, library);
  assert.deepEqual(errors, []);
  near(r.bySection.process!, 1000 * (0.65 * 44.01 / 56.078 + 0.015 * 44.01 / 40.304) * 1.02, 1e-9);
  // empty MgO and dust count as 0; a CaO over 100 % is an error
  f.rows.process[0] = { ...f.rows.process[0], mgoPct: "", ckdPct: "" };
  near(calculateForm(f, library).result.bySection.process!, 1000 * 0.65 * 44.01 / 56.078, 1e-9);
  f.rows.process[0] = { ...f.rows.process[0], contentPct: "165" };
  assert.deepEqual(calculateForm(f, library).errors.map(e => e.where), ["clk"]);
});

test("kiln fuels per GJ: net calorific value, default biomass shares and the visitor's own share", () => {
  const f = emptyForm();
  const S = (id: string, fid: string, x: Partial<Row>) => ({ ...newRow("stationary", id, fid), ...x });
  f.rows.stationary = [
    S("coke", "fuel.petcoke.gj-ncv", { qty: "1000", ncv: "30.3" }),          // 1000 t × 30.3 GJ/t × 92.8 kg/GJ
    S("rdf", "fuel.rdf.gj-ncv", { qty: "1000", bioPct: "60" }),              // 83 kg/GJ, 40 % fossil
    S("tyres", "fuel.tyres.gj-ncv", { qty: "1000" }),                       // 85 kg/GJ, 27 % biomass by default
    S("meal", "fuel.animal-meal.gj-ncv", { qty: "1000" }),                  // all biomass
  ];
  const { result: r, errors } = calculateForm(f, library);
  assert.deepEqual(errors, []);
  const t = (id: string) => r.lines.find(l => l.id === id)!.t;
  near(t("coke"), 1000 * 30.3 * 92.8 / 1000, 1e-9);
  near(t("rdf"), 83 * 0.4, 1e-9);
  near(t("tyres"), 85 * 0.73, 1e-6);
  near(t("meal"), 0, 1e-12);
  near(r.biogenic, 83 * 0.6 + 85 * 0.27 + 89, 1e-6);                      // reported outside the scopes
  near(r.byScope[3], 0, 1e-12);                                            // GCCA factors carry no upstream
  // RDF with no share entered is counted as fully fossil
  f.rows.stationary[1] = { ...f.rows.stationary[1], bioPct: "" };
  near(calculateForm(f, library).result.lines.find(l => l.id === "rdf")!.t, 83, 1e-9);
  // the fields survive a reload
  const back = parseForm(JSON.parse(JSON.stringify(f)))!;
  assert.equal(back.rows.stationary[0].ncv, "30.3");
});

// Cementos Lemona 2025 again, with the fuels in GJ as the statement gives them (table "Consumo de combustibles").
// Its biomass CO2 (56 214 t "ahorro ... combustibles alternativos con parte biomasa") minus the animal meal's
// (214 145 GJ × 89 kg/GJ) gives the CDR a biomass share of about 60 %.
test("real study: Cementos Lemona 2025 in GJ, combustion within 3 % and the total within 2 % of EU ETS", () => {
  const CLK = 509749;
  const f = emptyForm();
  f.showProcess = true; f.outputUnit = "tonnes"; f.org = { ...f.org, year: "2025", output: String(CLK) };
  const P = (id: string, qty: string, contentPct: string) => ({ ...newRow("process", id, undefined), qty, carbonate: "calcite" as const, contentPct, calcinationPct: "100" });
  f.rows.process = [P("caliza", "368421", "95"), P("marga", "308127", "75"), P("filler", "205", "95")];
  const S = (id: string, fid: string, qty: string, x: Partial<Row> = {}) => ({ ...newRow("stationary", id, fid), qty, ...x });
  const cdrBio = (56214 - 214145 * 89 / 1000) / (745654 * 83 / 1000) * 100;
  f.rows.stationary = [
    S("coke", "fuel.petcoke.gj-ncv", "845930"), S("fo", "fuel.heavy-fuel-oil.gj-ncv", "11474"),
    S("cdr", "fuel.rdf.gj-ncv", "745654", { bioPct: cdrBio.toFixed(1) }), S("meal", "fuel.animal-meal.gj-ncv", "214145"),
  ];
  const { result: r, errors } = calculateForm(f, library);
  assert.deepEqual(errors, []);
  const comb = r.bySection.stationary!;
  assert.ok(Math.abs(comb - 208.52 * CLK / 1000) / (208.52 * CLK / 1000) < 0.03, `combustion ${comb}`);
  assert.ok(Math.abs(r.byScope[1] - 364756) / 364756 < 0.02, `scope 1 ${r.byScope[1]}`);
  assert.ok(Math.abs(r.biogenic - 56214) / 56214 < 0.005, `biomass ${r.biogenic}`);
});

test("Algerian natural gas per thermie (Sonelgaz, gross CV) equals the same gas per m3", () => {
  const f = emptyForm();
  // 1 m3 = 35.61 MJ net = 35.61 / 0.9 MJ gross = 9.45 thermies (1 th = 4.1868 MJ)
  const th = 35.61 / 0.9 / 4.1868 * 1000;
  f.rows.stationary = [
    { ...newRow("stationary", "m3", "fuel.natural-gas.m3-dza"), qty: "1000" },
    { ...newRow("stationary", "th", "fuel.natural-gas.th-dza"), qty: String(th) },
  ];
  const { result: r, errors } = calculateForm(f, library);
  assert.deepEqual(errors, []);
  const line = (id: string) => r.lines.find(l => l.id === id)!;
  near(line("th").t, line("m3").t, 1e-4);
  near(line("th").wtt[0].t, line("m3").wtt[0].t, 1e-4);
  // the per-tonne petroleum coke and coal point to their per-GJ factor, which exists
  for (const id of ["fuel.petcoke.tonnes", "fuel.coal-industrial.tonnes"]) {
    const gj = library.factors.find(x => x.id === id)!.prefer_gj!;
    assert.ok(library.factors.some(x => x.id === gj), gj);
  }
});
