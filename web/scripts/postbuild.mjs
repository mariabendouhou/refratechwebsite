/* Runs after `next build` (static export), on out/:
   1. Prefetch files: Next writes the per-segment prefetch data in folders
      (en/__next.$d$locale/__PAGE__.txt) but the browser requests them with dots
      (en/__next.$d$locale.__PAGE__.txt); each one gets a copy under that flat name,
      otherwise every link prefetch on a static host is a 404.
   2. Writes the locale-free entry pages: /, /about, /industries, … (Firebase serves out/about.html at /about,
   and with "cleanUrls" the old static-site URL /about.html 301-redirects there).
   Each page sends the visitor to /{language}/… — the language is ?lang= (old
   links) → the rt-lang cookie (set by the language menu) → the old static site's
   localStorage "rt-lang" → English — keeping the #anchor. Search engines get a
   canonical link to the English page; without JS, a meta refresh to it.
   Usage: node scripts/postbuild.mjs   (run from web/, after next build; part of npm run build) */
import { writeFileSync, existsSync, copyFileSync, readdirSync } from "node:fs";
import { resolve, dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), "../out");
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://refratechalgerie.com").replace(/\/$/, "");
const LOCALES = ["en", "fr", "ar"];
/* keep in sync with ROUTES in src/content/site.ts */
const PAGES = { index: "", about: "/about", industries: "/industries", "products-services": "/products-services",
  projects: "/projects", events: "/events", careers: "/careers", cv: "/cv", quote: "/quote", "carbon-calculator": "/carbon-calculator" };

if (!existsSync(resolve(OUT, "en.html"))) { console.error("out/en.html not found: run `next build` first"); process.exit(1); }

/* 1. flat copies of the nested segment prefetch files */
const files = dir => readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]);
let flat = 0;
const walk = dir => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory() || e.name === "_next") continue;
    const sub = join(dir, e.name);
    if (!e.name.startsWith("__next.")) { walk(sub); continue; }
    for (const f of files(sub)) {          // en/__next.$d$locale/about/__PAGE__.txt → en/__next.$d$locale.about.__PAGE__.txt
      copyFileSync(f, join(dir, e.name + "." + relative(sub, f).split(sep).join(".")));
      flat++;
    }
  }
};
walk(OUT);
console.log(`${flat} segment prefetch files copied under their flat name`);

/* 2. locale-free entry pages */
const page = path => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, follow">
<title>REFRATECH</title>
<link rel="canonical" href="${SITE_URL}/en${path}">
${LOCALES.map(l => `<link rel="alternate" hreflang="${l}" href="${SITE_URL}/${l}${path}">`).join("\n")}
<script>
(function () {
  var L = ${JSON.stringify(LOCALES)}, ok = function (v) { return L.indexOf(v) >= 0 ? v : null; }, lang = null;
  try { lang = ok(new URLSearchParams(location.search).get("lang")); } catch (e) {}
  if (!lang) { var m = document.cookie.match(/(?:^|; )rt-lang=([^;]+)/); lang = m && ok(m[1]); }
  if (!lang) { try { lang = ok(localStorage.getItem("rt-lang")); } catch (e) {} }
  location.replace("/" + (lang || "en") + ${JSON.stringify(path)} + location.hash);
})();
</script>
<noscript><meta http-equiv="refresh" content="0; url=/en${path}"></noscript>
</head>
<body><a href="/en${path}">REFRATECH</a></body>
</html>
`;

for (const [name, path] of Object.entries(PAGES)) {
  writeFileSync(resolve(OUT, `${name}.html`), page(path));
  console.log(`out/${name}.html → /{lang}${path || "/"}`);
}
