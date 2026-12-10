// node tests/carbon/study.test.ts — the calculator form → study mapping, run against the site factor library
import assert from "node:assert/strict";
import { test } from "node:test";
import CarbonEngine from "../../src/lib/carbon/carbon-engine.js";
import lib from "../../src/lib/carbon/factors-2026.1.json" with { type: "json" };
import { SECTORS, applySector, calculateForm, emptyForm, newRow, parseForm, toStudy, type Form, type Row } from "../../src/lib/carbon/study.ts";
import type { Library } from "../../src/lib/carbon/carbon-engine.js";

const library = lib as unknown as Library;
const near = (got: number, exp: number, tol = 0.01) => assert.ok(Math.abs(got - exp) <= tol, `got ${got}, expected ${exp}`);

function plant(): Form {
  const f = emptyForm();
  f.showProcess = true;
  f.org = { name: "Test plant", year: "2025", output: "12 000", revenue: "", fte: "", previousTotal: "", baseYear: "", baseTotal: "" };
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
