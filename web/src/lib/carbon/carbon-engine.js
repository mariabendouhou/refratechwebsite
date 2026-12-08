/*
 * carbon-engine.js — GHG inventory calculation engine (Scope 1, 2, 3)
 * GHG Protocol Corporate Standard / ISO 14064-1 logic. Pure functions, no DOM.
 * Works in the browser (window.CarbonEngine) and in Node (require).
 *
 * Units: every factor is kg CO2e (or kg gas) per factor unit; grid factors are g CO2e/kWh;
 * every result is tonnes CO2e.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CarbonEngine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------- 1. Strict number parsing ----------
   * Accepts "1234.5", "1234,5", "1 234,5", "1,234.5", "1.234,5".
   * Rejects ambiguous or invalid input instead of guessing (returns {ok:false}). */
  function parseNumber(input) {
    if (typeof input === 'number') return isFinite(input) ? { ok: true, value: input } : { ok: false, error: 'not a number' };
    var s = String(input == null ? '' : input).trim().replace(/[\s  ']/g, '');
    if (s === '') return { ok: true, value: 0, empty: true };
    var hasDot = s.indexOf('.') >= 0, hasComma = s.indexOf(',') >= 0;
    if (hasDot && hasComma) {
      // the last separator is the decimal one
      if (s.lastIndexOf(',') > s.lastIndexOf('.')) s = s.replace(/\./g, '').replace(',', '.');
      else s = s.replace(/,/g, '');
    } else if (hasComma) {
      var parts = s.split(',');
      if (parts.length > 2 || (parts.length === 2 && parts[1].length === 3 && parts[0].length <= 3 && /^\d+$/.test(parts[0])))
        return { ok: false, error: 'ambiguous separator: write 1234.5 or 1234,5' };
      s = s.replace(',', '.');
    } else if (hasDot) {
      var p = s.split('.');
      if (p.length > 2) s = p.join(''); // 1.234.567 -> thousands
    }
    if (!/^-?\d*\.?\d+$/.test(s)) return { ok: false, error: 'not a number' };
    var v = parseFloat(s);
    if (v < 0) return { ok: false, error: 'negative values are not allowed' };
    return { ok: true, value: v };
  }

  /* ---------- 2. Library lookups ---------- */
  function index(arr, key) { var m = {}; (arr || []).forEach(function (x) { m[x[key]] = x; }); return m; }

  function makeLib(lib) {
    return {
      raw: lib,
      factor: index(lib.factors, 'id'),
      grid: index(lib.grids, 'iso'),
      gwp: lib.gwp || {},
      blends: lib.blends || {}
    };
  }

  // GWP of a gas or blend in the selected set; blends computed from components so AR5/AR6 never mix
  function gwpOf(L, gas, set) {
    var table = L.gwp[set] || {};
    if (table[gas] != null) return { value: table[gas] };
    var b = L.blends[gas];
    if (b) {
      var v = 0;
      for (var g in b) { if (table[g] == null) return { value: null, error: 'no ' + set + ' GWP for component ' + g }; v += b[g] * table[g]; }
      return { value: v, derived: true };
    }
    return { value: null, error: 'unknown gas ' + gas };
  }

  // kg CO2e per unit for a factor: gas-by-gas when available (GWP applied at run time), else combined value
  function factorKgCO2e(L, f, set, overrides) {
    if (overrides && overrides[f.id] != null) return overrides[f.id];
    if (f.gases) {
      var t = 0;
      for (var g in f.gases) { var gw = g === 'CO2' ? 1 : gwpOf(L, g, set).value; t += f.gases[g] * (gw || 0); }
      return t;
    }
    return f.kgco2e;
  }

  /* ---------- 3. One line ---------- */
  // returns { t, tLB, tMB, tBio, wtt:[...], errors:[] }
  function calcLine(line, L, settings, overrides) {
    var out = { t: 0, tBio: 0, errors: [], wtt: [] };
    var q = parseNumber(line.qty);
    if (!q.ok) { out.errors.push(q.error); return out; }
    var Q = q.value, set = settings.gwpSet || 'ar6';

    // industry modules registered with registerKind() (see carbon-industry.js)
    if (KINDS[line.kind]) {
      var ctx = {
        set: set, lib: L.raw, defaults: L.raw.industry || {},
        gwp: function (gas) { var g = gwpOf(L, gas, set); if (g.value == null) throw new Error(g.error); return g.value; },
        num: function (v, name) { if (v == null || v === '') return null; var p = parseNumber(v); if (!p.ok) throw new Error((name || 'value') + ': ' + p.error); return p.value; }
      };
      try { var k = KINDS[line.kind](line, Q, ctx) || {}; }
      catch (e) { out.errors.push(e.message); return out; }
      out.t = k.t || 0; out.tBio = k.tBio || 0; out.tRemoval = k.tRemoval || 0; if (k.detail) out.detail = k.detail;
      return out;
    }

    switch (line.kind) {
      case 'manual':                       // tonnes CO2e entered directly
        out.t = Q; break;

      case 'gas': {                        // refrigerants / F-gases: kg x GWP / 1000
        var g = gwpOf(L, line.gas, set);
        if (g.value == null) { out.errors.push(g.error); break; }
        out.t = Q * g.value / 1000; out.gwp = g.value; break;
      }

      case 'process': {                    // carbonates: t material x fraction x stoichiometric EF x calcination
        var frac = line.fraction == null ? 1 : line.fraction, calc = line.calcination == null ? 1 : line.calcination;
        out.t = Q * frac * (line.efStoich || 0) * calc; break;
      }

      case 'elec': {                       // Scope 2 electricity, both methods
        var grid = L.grid[line.country];
        if (!grid) { out.errors.push('no grid factor for ' + line.country); break; }
        var ef = grid.g_per_kwh;
        out.tLB = Q * ef / 1e6;
        var covered = Math.min(Q, Q * Math.min(100, Math.max(0, +line.certPct || 0)) / 100);
        var mbEF = line.supplierEF != null && line.supplierEF !== '' ? +line.supplierEF
                 : grid.residual_g_per_kwh != null ? grid.residual_g_per_kwh : ef;
        out.tMB = (Q - covered) * mbEF / 1e6;
        out.mbBasis = line.supplierEF != null && line.supplierEF !== '' ? 'supplier' : grid.residual_g_per_kwh != null ? 'residual mix' : 'grid average (no residual mix)';
        out.t = settings.scope2Method === 'mb' ? out.tMB : out.tLB;
        // automatic Scope 3 cat. 3: upstream of electricity + T&D losses (only for generation-basis grids)
        if (settings.autoWTT !== false && grid.basis !== 'lifecycle') {
          if (grid.wtt_g_per_kwh) out.wtt.push({ label: 'WTT electricity', t: Q * grid.wtt_g_per_kwh / 1e6 });
          if (grid.td_loss_pct) { var l = grid.td_loss_pct / 100; out.wtt.push({ label: 'T&D losses', t: Q * l / (1 - l) * ef / 1e6 }); }
        }
        break;
      }

      default: {                           // 'factor': quantity x library factor
        var f = L.factor[line.factorId];
        if (!f) { out.errors.push('unknown factor ' + line.factorId); break; }
        if (line.unit && line.unit !== f.unit) { out.errors.push('unit ' + line.unit + ' does not match factor unit ' + f.unit); break; }
        out.ef = factorKgCO2e(L, f, set, overrides);
        out.t = Q * out.ef / 1000;
        if (f.co2_bio) out.tBio = Q * f.co2_bio / 1000;          // reported outside the scopes
        if (settings.autoWTT !== false && f.wtt_id && L.factor[f.wtt_id])
          out.wtt.push({ label: 'WTT ' + f.name, t: Q * L.factor[f.wtt_id].kgco2e / 1000 });
      }
    }
    return out;
  }

  /* ---------- 3b. Plug-in line kinds ---------- */
  // fn(line, Q, ctx) -> { t, tBio?, detail? }   (t in tonnes CO2e)
  var KINDS = {};
  function registerKind(name, fn) { KINDS[name] = fn; }

  /* ---------- 4. Whole inventory ---------- */
  var DQ_U = { M: 0.05, C: 0.15, E: 0.5 };   // default activity-data uncertainty by quality tag
  var EF_U = 0.10;                          // default factor uncertainty

  function calculate(study, library) {
    var L = makeLib(library), st = study.settings || {}, ov = study.overrides || {};
    var res = { lines: [], bySection: {}, byScope: { 1: 0, 2: 0, 3: 0 }, scope2: { lb: 0, mb: 0 },
                wtt: 0, biogenic: 0, removals: 0, dq: { M: 0, C: 0, E: 0, none: 0 }, errors: [] };
    var varSum = 0;

    (study.lines || []).forEach(function (line) {
      var r = calcLine(line, L, st, ov), scope = line.scope;
      if (line.kind === 'elec') scope = 2;
      res.lines.push(Object.assign({ id: line.id, section: line.section, scope: scope }, r));
      r.errors.forEach(function (e) { res.errors.push((line.id || line.section) + ': ' + e); });
      res.bySection[line.section] = (res.bySection[line.section] || 0) + r.t;
      res.byScope[scope] += r.t;
      if (line.kind === 'elec') { res.scope2.lb += r.tLB || 0; res.scope2.mb += r.tMB || 0; }
      r.wtt.forEach(function (w) { res.wtt += w.t; res.dq.C += w.t; varSum += Math.pow(Math.sqrt(DQ_U.C * DQ_U.C + EF_U * EF_U) * w.t, 2); });  // automatic WTT lines count as Calculated
      res.biogenic += r.tBio;
      res.removals += r.tRemoval || 0;   // reported separately, never netted from the total
      res.dq[DQ_U[line.dq] != null ? line.dq : 'none'] += r.t;
      var u = Math.sqrt(Math.pow(DQ_U[line.dq] != null ? DQ_U[line.dq] : 0.5, 2) + EF_U * EF_U);
      varSum += Math.pow(u * r.t, 2);
    });

    if (res.wtt > 0) { res.bySection['wtt-auto'] = res.wtt; res.byScope[3] += res.wtt; }
    res.total = res.byScope[1] + res.byScope[2] + res.byScope[3];
    res.uncertaintyPct = res.total > 0 ? Math.sqrt(varSum) / res.total * 100 : 0;

    var o = study.org || {};
    res.intensity = {
      perUnit_kg: o.output > 0 ? res.total * 1000 / o.output : null,
      perMillionRevenue_t: o.revenue > 0 ? res.total / (o.revenue / 1e6) : null,
      perFTE_t: o.fte > 0 ? res.total / o.fte : null,
      changeOnPrevPct: o.previousTotal > 0 ? (res.total - o.previousTotal) / o.previousTotal * 100 : null
    };
    res.hotspots = Object.keys(res.bySection).map(function (k) { return { section: k, t: res.bySection[k], pct: res.total ? res.bySection[k] / res.total * 100 : 0 }; })
      .sort(function (a, b) { return b.t - a.t; });
    return res;
  }

  /* ---------- 5. Plan, target, products ---------- */
  // levers: [{ sections:['elec'], pct:30 }, ...] — levers on the same section compound
  function plan(res, levers) {
    var after = Object.assign({}, res.bySection), detail = [];
    (levers || []).forEach(function (lv) {
      var saved = 0;
      lv.sections.forEach(function (s) { var d = (after[s] || 0) * lv.pct / 100; after[s] = (after[s] || 0) - d; saved += d; });
      detail.push({ name: lv.name, saved: saved });
    });
    var cut = detail.reduce(function (a, d) { return a + d.saved; }, 0);
    return { levers: detail, cut: cut, after: res.total - cut };
  }

  function target(baseTotal, baseYear, targetYear, pct, cut) {
    var n = targetYear - baseYear, r = pct / 100;
    if (!(n > 0) || !(r > 0) || r > 1) return null;
    var end = baseTotal * (1 - r), path = [];
    for (var i = 0; i <= n; i++) path.push({ year: baseYear + i, ceiling: baseTotal - (baseTotal - end) * i / n });
    return { end: end, perYear: (baseTotal - end) / n, compoundPct: (1 - Math.pow(1 - r, 1 / n)) * 100,
             coveragePct: cut != null ? cut / (baseTotal - end) * 100 : null, path: path };
  }

  // products: [{ name, units, key, direct_t }] ; shared = tonnes to allocate
  function products(list, shared) {
    var sumKey = list.reduce(function (a, p) { return a + (+p.key || 0); }, 0);
    return list.map(function (p) {
      var share = sumKey > 0 ? (+p.key || 0) / sumKey : 0, t = (p.direct_t || 0) + shared * share;
      return { name: p.name, sharePct: share * 100, t: t, kgPerUnit: p.units > 0 ? t * 1000 / p.units : null };
    });
  }

  return { registerKind: registerKind, kinds: function () { return Object.keys(KINDS); }, parseNumber: parseNumber, gwpOf: function (lib, gas, set) { return gwpOf(makeLib(lib), gas, set); },
           calcLine: function (line, lib, settings) { return calcLine(line, makeLib(lib), settings || {}, {}); },
           calculate: calculate, plan: plan, target: target, products: products };
});
