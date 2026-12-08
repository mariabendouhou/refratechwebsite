#!/usr/bin/env node
/* Visual check for the Tailwind migration (docs/TAILWIND_MIGRATION_PLAN.md §3).

   Compares two static builds of the site, the baseline (built from main) and the
   candidate (this branch's `out/`), page by page, locale by locale, width by
   width and state by state:
   - same DOM (tag + id sequence): a migration PR must not change the structure;
   - same computed style for every element and its ::before / ::after
     (every standard property; custom properties are ignored, their effect shows
     in the properties that use them);
   - optionally (--shots) the same full-page screenshot, canvases masked.

   Usage (from web/):
     npm run build && node scripts/visual-check/check.mjs [options]
   Options:
     --base <dir>       baseline build            (default .visual-baseline/out)
     --cand <dir>       candidate build           (default out)
     --pages a,b        home,about,industries,products-services,projects,events,cv,contact,cookies (default all)
     --locales a,b      en,fr,ar (default all)
     --states a,b       default,scrolled,hover,focus,menu,nojs,reduced,dialogs (default all)
     --widths a,b       override the width list
     --shots            also compare screenshots (slower)
     --browser <name>   chrome | msedge (installed browser channel, default chrome)
     --jobs <n>         page/locale combinations checked in parallel (default 3)
   Exit code 0 = identical, 1 = differences (report in .visual-check/report.txt). */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(`--${name}`); return i < 0 ? def : args[i + 1]; };
const list = (name, def) => (opt(name) ? opt(name).split(",").map(s => s.trim()).filter(Boolean) : def);

const ALL_PAGES = ["home", "about", "industries", "products-services", "projects", "events", "careers", "cv", "quote", "cookies"];
const PAGES = list("pages", ALL_PAGES);
const LOCALES = list("locales", ["en", "fr", "ar"]);
const STATES = list("states", ["default", "scrolled", "hover", "focus", "menu", "nojs", "reduced", "dialogs"]);
const SHOTS = args.includes("--shots");
const JOBS = Number(opt("jobs", 3));
const BROWSER = opt("browser", "chrome");
const BASE_DIR = path.resolve(opt("base", ".visual-baseline/out"));
const CAND_DIR = path.resolve(opt("cand", "out"));
const OUT_DIR = path.resolve(".visual-check");

/* Every breakpoint of the old CSS exactly (max-width is inclusive) and 1px above,
   plus a phone and two large desktops. */
const BREAKPOINTS = [380, 420, 480, 520, 560, 600, 640, 720, 760, 767, 860, 899, 900, 960, 1023, 1024, 1100, 1199, 1300, 1540];
const WIDTHS = list("widths", null)?.map(Number)
  ?? [...new Set([360, ...BREAKPOINTS.flatMap(w => [w, w + 1]), 1440, 1920])].sort((a, b) => b - a);
const HEIGHT = 900;
/* Script-animated inline values to pin before reading (see collectInPage). */
const PINS = { ".hero__glow": { opacity: "0.5" } };
/* States other than "default" run at a few representative sizes (w × h); the
   short heights exercise the (max-height: 760px / 860px) queries. */
const STATE_SIZES = {
  scrolled: [[1440, 900], [1024, 900], [390, 844]],
  hover: [[1440, 900], [960, 900], [390, 844]],
  focus: [[1440, 900], [390, 844]],
  menu: [[1024, 768], [390, 844]],
  nojs: [[1440, 900], [390, 844]],
  reduced: [[1440, 900], [1280, 700], [1024, 740], [390, 844]],
  dialogs: [[1440, 900], [700, 900], [390, 844]],
};

/* ---------- static server with clean URLs (/en/about → en/about.html) ---------- */
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp",
  ".gif": "image/gif", ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff", ".txt": "text/plain",
  ".xml": "application/xml", ".pdf": "application/pdf", ".mp4": "video/mp4" };
function serve(root) {
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname).replace(/\/+$/, "") || "/index";
    for (const f of [p, `${p}.html`, `${p}/index.html`]) {
      const file = path.join(root, f);
      if (file.startsWith(root) && fs.existsSync(file) && fs.statSync(file).isFile()) {
        res.writeHead(200, { "content-type": MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream" });
        fs.createReadStream(file).pipe(res);
        return;
      }
    }
    res.writeHead(404).end();
  });
  return new Promise(r => server.listen(0, "127.0.0.1", () => r({ server, origin: `http://127.0.0.1:${server.address().port}` })));
}

/* ---------- in-page helpers ---------- */
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* Settle the page into a deterministic state: fonts loaded, every reveal
   triggered (scroll through), back to the top, finite animations and
   transitions finished, infinite ones paused at their start. */
async function settle(page, { scrollThrough = true, wait = 300 } = {}) {
  if (scrollThrough) {
    await page.evaluate(async () => {
      await document.fonts.ready;
      const step = Math.max(200, innerHeight * 0.4);
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        scrollTo({ top: y, behavior: "instant" });
        await new Promise(r => setTimeout(r, 120)); // let IntersectionObserver callbacks run
      }
      scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
      await new Promise(r => setTimeout(r, 200));
      /* anything an IntersectionObserver missed on the way: bring it into view on its own */
      for (const el of document.querySelectorAll("[data-reveal]:not(.is-visible), .chart:not(.is-drawn)")) {
        el.scrollIntoView({ block: "center", behavior: "instant" });
        await new Promise(r => setTimeout(r, 150));
      }
      scrollTo({ top: 0, behavior: "instant" });
    });
    await sleep(2600); // counters, chart drawing, reveal delays
  } else {
    await sleep(wait);
  }
  await freeze(page);
}
async function freeze(page) {
  await page.evaluate(() => {
    for (const a of document.getAnimations()) {
      const iters = a.effect?.getComputedTiming?.().iterations;
      try { if (iters === Infinity) { a.pause(); a.currentTime = 0; } else a.finish(); }
      catch { a.pause(); a.currentTime = 0; }
    }
  });
  await sleep(60);
}

/* Per element: structural signature + hash of its computed style and of its
   ::before / ::after. With `detail`, the full property maps of the given indices. */
function collectInPage({ detail, pins }) {
  /* Inline values that page scripts animate on their own clock (hero fire glow):
     pinned to one value on both sides, in the same task as the read. Only when a
     script set them inline, so the CSS values are still compared otherwise. */
  for (const [sel, decl] of Object.entries(pins)) {
    for (const el of document.querySelectorAll(sel)) {
      for (const [p, v] of Object.entries(decl)) if (el.style.getPropertyValue(p)) el.style.setProperty(p, v);
    }
  }
  /* rendered elements only: Next splits its inline RSC payload into more or fewer
     <script> tags when the markup grows, which is not a visual change */
  const els = [document.documentElement, document.body, ...document.body.querySelectorAll("*")].filter(el => !["SCRIPT", "TEMPLATE", "STYLE", "LINK"].includes(el.tagName));
  const props = [...getComputedStyle(document.body)].filter(p => !p.startsWith("--"));
  const read = (el, pseudo) => {
    const cs = getComputedStyle(el, pseudo);
    if (pseudo && (cs.content === "none" || cs.content === "normal")) return null;
    const o = {};
    for (const p of props) o[p] = cs.getPropertyValue(p);
    return o;
  };
  const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); };
  const enc = o => (o ? fnv(props.map(p => o[p]).join("\u0001")) : "-");
  const sig = el => el.tagName.toLowerCase() + (el.id ? `#${el.id}` : "");
  if (detail) return detail.map(i => ({ self: read(els[i]), before: read(els[i], "::before"), after: read(els[i], "::after") }));
  return els.map(el => [sig(el), enc(read(el)), enc(read(el, "::before")), enc(read(el, "::after"))]);
}
/* A readable path for the report: tag#id.class > … (last 4 levels). */
function pathInPage(i) {
  /* rendered elements only: Next splits its inline RSC payload into more or fewer
     <script> tags when the markup grows, which is not a visual change */
  const els = [document.documentElement, document.body, ...document.body.querySelectorAll("*")].filter(el => !["SCRIPT", "TEMPLATE", "STYLE", "LINK"].includes(el.tagName));
  const parts = [];
  for (let el = els[i]; el && el !== document.documentElement && parts.length < 4; el = el.parentElement) {
    const cls = typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/).slice(0, 3).join(".") : "";
    parts.unshift(el.tagName.toLowerCase() + (el.id ? `#${el.id}` : "") + cls);
  }
  return parts.join(" > ") || "html";
}

/* ---------- state actions (run identically on both sides) ---------- */
async function forcePseudo(page, cls) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("DOM.enable"); await cdp.send("CSS.enable");
  const { root } = await cdp.send("DOM.getDocument", { depth: -1 });
  const { nodeIds } = await cdp.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: "body *" });
  await Promise.all(nodeIds.map(nodeId => cdp.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: [cls] })));
  return cdp;
}
const ACTIONS = {
  default: async () => {},
  reduced: async () => {},
  nojs: async () => {},
  scrolled: async page => {
    await page.evaluate(() => scrollTo({ top: Math.min(900, document.documentElement.scrollHeight / 3), behavior: "instant" }));
    await sleep(400);
  },
  hover: async page => forcePseudo(page, "hover"),
  focus: async page => forcePseudo(page, "focus-visible"),
  /* every <dialog> on the page opened as a modal (their [open] styles), stacked */
  dialogs: async page => {
    await page.evaluate(() => document.querySelectorAll("dialog").forEach(d => { try { d.showModal(); } catch {} }));
    await sleep(600);
  },
  menu: async page => {
    /* attribute selectors: the shell class names are gone after Phase 1 */
    const burger = page.locator("[aria-controls=\"mobile-menu\"]");
    if (await burger.isVisible()) { await burger.click(); await sleep(500); }
    else { await page.locator("[aria-controls=\"dd-lang\"]").click(); await sleep(300); }
  },
};

/* ---------- compare one page/locale ---------- */
async function comparePair(browser, origins, pageName, locale, report) {
  const url = `/${locale}${pageName === "home" ? "" : `/${pageName}`}`;
  let count = 0;
  for (const state of STATES) {
    const sizes = state === "default" ? WIDTHS.map(w => [w, HEIGHT]) : STATE_SIZES[state];
    const ctxOpts = {
      viewport: { width: sizes[0][0], height: sizes[0][1] },
      javaScriptEnabled: state !== "nojs",
      reducedMotion: state === "reduced" ? "reduce" : "no-preference",
      deviceScaleFactor: 1,
    };
    const sides = await Promise.all(origins.map(async origin => {
      const ctx = await browser.newContext(ctxOpts);
      /* Skip the once-per-session Home furnace intro so both sides start equal. */
      await ctx.addInitScript(() => { try { sessionStorage.setItem("rt-hero-intro", "1"); } catch {} });
      const page = await ctx.newPage();
      await page.goto(origin + url, { waitUntil: "load" });
      await settle(page, { scrollThrough: state !== "nojs" });
      return { ctx, page };
    }));
    /* "default": one load, then walk the widths (resizing re-runs the layout JS).
       Other states: a fresh load per size, so each state starts from a clean page. */
    for (let s = 0; s < sizes.length; s++) {
      const [w, h] = sizes[s];
      if (s > 0 && state !== "default") {
        await Promise.all(sides.map(async side => {
          await side.page.setViewportSize({ width: w, height: h });
          await side.page.reload({ waitUntil: "load" });
          await settle(side.page, { scrollThrough: state !== "nojs" });
        }));
      } else if (s > 0) {
        await Promise.all(sides.map(async side => { await side.page.setViewportSize({ width: w, height: h }); await settle(side.page, { scrollThrough: false, wait: 350 }); }));
      }
      const cdps = await Promise.all(sides.map(side => ACTIONS[state](side.page)));
      await Promise.all(sides.map(side => freeze(side.page)));
      const label = `${url} [${state} ${w}x${h}]`;
      const collect = () => Promise.all(sides.map(side => side.page.evaluate(collectInPage, { detail: null, pins: PINS })));
      const same = (x, y) => x.length === y.length && x.every((e, i) => e.join() === y[i].join());
      let [a, b] = await collect();
      /* A difference must persist: layout values (auto margins, sizes) read while a
         script-driven layout is still moving are re-read after a pause, twice. */
      for (let retry = 0; retry < 2 && !same(a, b); retry++) {
        await sleep(1200);
        await Promise.all(sides.map(side => freeze(side.page)));
        [a, b] = await collect();
      }
      count++;
      const issues = [];
      if (a.length !== b.length || a.some((e, i) => e[0] !== b[i][0])) {
        const i = a.findIndex((e, k) => !b[k] || e[0] !== b[k][0]);
        issues.push(`  DOM differs: ${a.length} vs ${b.length} elements; first difference at #${i}: ${a[i]?.[0]} vs ${b[i]?.[0]}`);
      } else {
        const bad = a.map((e, i) => (e[1] !== b[i][1] || e[2] !== b[i][2] || e[3] !== b[i][3] ? i : -1)).filter(i => i >= 0);
        if (bad.length) {
          const show = bad.slice(0, 25);
          const [da, db] = await Promise.all(sides.map(side => side.page.evaluate(collectInPage, { detail: show, pins: PINS })));
          for (let k = 0; k < show.length; k++) {
            const where = await sides[0].page.evaluate(pathInPage, show[k]);
            for (const part of ["self", "before", "after"]) {
              const x = da[k][part], y = db[k][part];
              if (!x && !y) continue;
              if (!x || !y) { issues.push(`  ${where}${part === "self" ? "" : "::" + part}: pseudo-element ${x ? "removed" : "added"}`); continue; }
              const diffs = Object.keys(x).filter(p => x[p] !== y[p]);
              if (diffs.length) issues.push(`  ${where}${part === "self" ? "" : "::" + part}\n` + diffs.slice(0, 12).map(p => `      ${p}: ${x[p]}  →  ${y[p]}`).join("\n"));
            }
          }
          if (bad.length > show.length) issues.push(`  … and ${bad.length - show.length} more elements`);
        }
      }
      if (SHOTS) {
        const shots = await Promise.all(sides.map(side => side.page.screenshot({ fullPage: true, animations: "disabled", mask: [side.page.locator("canvas")] })));
        if (!shots[0].equals(shots[1])) {
          const name = `${pageName}-${locale}-${state}-${w}x${h}`;
          fs.writeFileSync(path.join(OUT_DIR, `${name}.base.png`), shots[0]);
          fs.writeFileSync(path.join(OUT_DIR, `${name}.cand.png`), shots[1]);
          issues.push(`  screenshot differs: .visual-check/${name}.{base,cand}.png`);
        }
      }
      await Promise.all(cdps.map(c => c?.detach?.()));
      if (issues.length) report.push(`✗ ${label}\n${issues.join("\n")}`);
      process.stdout.write(issues.length ? "✗" : ".");
    }
    await Promise.all(sides.map(side => side.ctx.close()));
  }
  return count;
}

/* ---------- main ---------- */
for (const d of [BASE_DIR, CAND_DIR]) if (!fs.existsSync(d)) { console.error(`Missing build: ${d}`); process.exit(2); }
fs.mkdirSync(OUT_DIR, { recursive: true });
const servers = await Promise.all([serve(BASE_DIR), serve(CAND_DIR)]);
const browser = await chromium.launch({ channel: BROWSER });
const report = [];
const jobs = PAGES.flatMap(p => LOCALES.map(l => [p, l]));
const started = Date.now();
let captures = 0;
console.log(`Comparing ${path.relative(process.cwd(), CAND_DIR) || "."} against ${path.relative(process.cwd(), BASE_DIR)}: ${jobs.length} page/locale × states ${STATES.join(",")}`);
await Promise.all(Array.from({ length: Math.min(JOBS, jobs.length) }, async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    try { captures += await comparePair(browser, servers.map(s => s.origin), job[0], job[1], report); }
    catch (e) { report.push(`✗ /${job[1]}/${job[0]}: check failed: ${e.message}`); process.stdout.write("E"); }
  }
}));
await browser.close();
servers.forEach(s => s.server.close());

const summary = `${captures} captures, ${report.length} with differences, ${Math.round((Date.now() - started) / 1000)} s`;
fs.writeFileSync(path.join(OUT_DIR, "report.txt"), (report.length ? report.join("\n\n") + "\n\n" : "No differences.\n\n") + summary + "\n");
console.log(`\n${report.length ? report.slice(0, 5).join("\n\n") + (report.length > 5 ? `\n\n… see .visual-check/report.txt` : "") + "\n" : ""}${summary}`);
process.exit(report.length ? 1 : 0);
