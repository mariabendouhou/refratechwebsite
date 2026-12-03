// node test.js — reproduces the AMAADOR worked example and checks edge cases
const E = require('../../src/lib/carbon/carbon-engine.js');
const lib = require('./factor-library.sample.json');
let fail = 0;
const near = (name, got, exp, tol = 0.05) => {
  const ok = Math.abs(got - exp) <= tol;
  if (!ok) fail++;
  console.log((ok ? 'PASS ' : 'FAIL ') + name.padEnd(42) + ' got ' + (got == null ? got : (+got).toFixed(3)) + '  expected ' + exp);
};
const eq = (name, got, exp) => { const ok = JSON.stringify(got) === JSON.stringify(exp); if (!ok) fail++; console.log((ok ? 'PASS ' : 'FAIL ') + name.padEnd(42) + ' got ' + JSON.stringify(got)); };

/* ---- Test 1: worked example (beverage plant, Morocco, 2025, AR5, location-based, no auto WTT) ---- */
const study = {
  org: { name: 'Example plant', year: 2025, output: 24000000, revenue: 18000000, fte: 140, previousTotal: 6900 },
  settings: { gwpSet: 'ar5', scope2Method: 'lb', autoWTT: false },
  lines: [
    { id: 'boiler', section: 'stationary', scope: 1, kind: 'factor', factorId: 'fuel.natural-gas.kwh-gross-cv', qty: 2600000, dq: 'M' },
    { id: 'genset', section: 'stationary', scope: 1, kind: 'factor', factorId: 'fuel.gas-oil.litres', qty: 9000, dq: 'M' },
    { id: 'forklifts', section: 'stationary', scope: 1, kind: 'factor', factorId: 'fuel.lpg.litres', qty: 14000, dq: 'M' },
    { id: 'trucks', section: 'fleet', scope: 1, kind: 'factor', factorId: 'vehicle.diesel-blend.litres', qty: 86000, dq: 'M' },
    { id: 'cars', section: 'fleet', scope: 1, kind: 'factor', factorId: 'vehicle.petrol-blend.litres', qty: 12500, dq: 'M' },
    { id: 'vans', section: 'fleet-km', scope: 1, kind: 'factor', factorId: 'vehicle.van-diesel.km', qty: 42000, dq: 'C' },
    { id: 'r410a', section: 'refrigerants', scope: 1, kind: 'gas', gas: 'R-410A', qty: 18, dq: 'M' },
    { id: 'r134a', section: 'refrigerants', scope: 1, kind: 'gas', gas: 'HFC-134a', qty: 6, dq: 'M' },
    { id: 'co2loss', section: 'process', scope: 1, kind: 'manual', qty: 35, dq: 'E' },
    { id: 'main', section: 'elec', kind: 'elec', country: 'MAR', qty: 3200000, certPct: 20, dq: 'M' },
    { id: 'wh', section: 'elec', kind: 'elec', country: 'MAR', qty: 260000, dq: 'M' },
    { id: 'pet', section: 'materials', scope: 3, kind: 'factor', factorId: 'material.pet', qty: 620, dq: 'C' },
    { id: 'board', section: 'materials', scope: 3, kind: 'factor', factorId: 'material.board', qty: 310, dq: 'C' },
    { id: 'glass', section: 'materials', scope: 3, kind: 'factor', factorId: 'material.glass', qty: 150, dq: 'C' },
    { id: 'alu', section: 'materials', scope: 3, kind: 'factor', factorId: 'material.aluminium-cans', qty: 40, dq: 'C' },
    { id: 'road', section: 'freight', scope: 3, kind: 'factor', factorId: 'freight.hgv-average', qty: 1850000, dq: 'C' },
    { id: 'sea', section: 'freight', scope: 3, kind: 'factor', factorId: 'freight.container-ship', qty: 2400000, dq: 'C' },
    { id: 'flights', section: 'travel', scope: 3, kind: 'factor', factorId: 'travel.flight-intl-rf', qty: 180000, dq: 'E' },
    { id: 'rail', section: 'travel', scope: 3, kind: 'factor', factorId: 'travel.national-rail', qty: 60000, dq: 'E' },
    { id: 'landfill', section: 'waste', scope: 3, kind: 'factor', factorId: 'waste.mixed-landfill', qty: 85, dq: 'M' },
    { id: 'recyc', section: 'waste', scope: 3, kind: 'factor', factorId: 'waste.board-closed-loop', qty: 240, dq: 'M' },
    { id: 'water', section: 'water', scope: 3, kind: 'factor', factorId: 'water.supply', qty: 64000, dq: 'M' },
    { id: 'effluent', section: 'water', scope: 3, kind: 'factor', factorId: 'water.treatment', qty: 41000, dq: 'M' }
  ]
};
const r = E.calculate(study, lib);
console.log('--- Test 1: worked example ---');
eq('no errors', r.errors, []);
near('Scope 1 (t)', r.byScope[1], 857.0);
near('Scope 2 location-based (t)', r.scope2.lb, 2063.5);
near('Scope 2 market-based (t)', r.scope2.mb, 1681.8);
near('Scope 3 (t)', r.byScope[3], 3663.0);
near('Total (t)', r.total, 6583.5);
near('kg CO2e per bottle', r.intensity.perUnit_kg, 0.274, 0.001);
near('t per million USD', r.intensity.perMillionRevenue_t, 365.7);
near('t per FTE', r.intensity.perFTE_t, 47.02, 0.01);
near('change on previous year %', r.intensity.changeOnPrevPct, -4.59, 0.01);

const p = E.plan(r, [
  { name: 'Electricity', sections: ['elec'], pct: 30 },
  { name: 'Fleet', sections: ['fleet', 'fleet-km'], pct: 20 },
  { name: 'On-site fuel', sections: ['stationary'], pct: 10 },
  { name: 'Value chain', sections: ['materials', 'freight', 'travel', 'waste', 'water'], pct: 5 }
]);
near('plan: after levers (t)', p.after, 5677.4);
const tg = E.target(r.total, 2025, 2030, 42, p.cut);
near('target end (t)', tg.end, 3818.4);
near('target straight line per year (t)', tg.perYear, 553.0);
near('target compound rate %', tg.compoundPct, 10.33, 0.01);
near('levers cover % of target', tg.coveragePct, 32.8, 0.1);
const pr = E.products([{ name: 'Water 0.5 L', units: 14e6, key: 45 }, { name: 'Juice 1 L', units: 6e6, key: 35 }, { name: 'Soda 0.33 L', units: 4e6, key: 20 }], r.byScope[1] + r.byScope[2]);
near('product: water kg/unit (S1+2)', pr[0].kgPerUnit, 0.0939, 0.0005);
near('product: juice kg/unit (S1+2)', pr[1].kgPerUnit, 0.1704, 0.0005);

/* ---- Test 2: number parser ---- */
console.log('--- Test 2: number parsing ---');
eq('"1234.5"', E.parseNumber('1234.5').value, 1234.5);
eq('"1234,5"', E.parseNumber('1234,5').value, 1234.5);
eq('"1 234,5"', E.parseNumber('1 234,5').value, 1234.5);
eq('"1,234.5"', E.parseNumber('1,234.5').value, 1234.5);
eq('"1.234,5"', E.parseNumber('1.234,5').value, 1234.5);
eq('"1,234" is rejected as ambiguous', E.parseNumber('1,234').ok, false);
eq('"-5" is rejected', E.parseNumber('-5').ok, false);
eq('"abc" is rejected', E.parseNumber('abc').ok, false);

/* ---- Test 3: GWP of blends never mixes AR5 and AR6 ---- */
console.log('--- Test 3: refrigerant blends ---');
near('R-410A AR6 from components', E.gwpOf(lib, 'R-410A', 'ar6').value, 2255.5, 0.01);
near('R-410A AR5 (listed value)', E.gwpOf(lib, 'R-410A', 'ar5').value, 1924, 0.01);

/* ---- Test 4: Algerian plant, process CO2 + electricity with auto upstream ---- */
console.log('--- Test 4: Algeria, carbonates, generation-basis grid with T&D ---');
const dz = E.calculate({
  settings: { gwpSet: 'ar6', scope2Method: 'lb' },
  lines: [
    { id: 'dolomite', section: 'process', scope: 1, kind: 'process', qty: 1000, fraction: 0.9, efStoich: 0.477, calcination: 1 },
    { id: 'kiln', section: 'stationary', scope: 1, kind: 'factor', factorId: 'fuel.natural-gas.kwh-gross-cv', qty: 1000000, dq: 'M' },
    { id: 'elec', section: 'elec', kind: 'elec', country: 'DZA-GEN', qty: 1000000, dq: 'M' }
  ]
}, lib);
eq('no errors', dz.errors, []);
near('dolomite: 1000 t x 0.9 x 0.477', dz.bySection.process, 429.3);
near('kiln gas 1 GWh', dz.bySection.stationary, 182.31);
near('electricity 1 GWh x 500 g', dz.scope2.lb, 500.0);
near('auto WTT gas + T&D (10%)', dz.wtt, 30.21 + 1000000 * (0.10 / 0.90) * 500 / 1e6, 0.01);

console.log(fail ? `\n${fail} test(s) FAILED` : '\nAll tests passed');
process.exit(fail ? 1 : 0);
