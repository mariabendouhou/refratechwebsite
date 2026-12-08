# REFRATECH SPA — Next.js site

Next.js (App Router, TypeScript, Tailwind CSS v4) version of the REFRATECH site,
exported as static files (`output: "export"` → `out/`) and published on
Firebase Hosting (`../firebase.json`). It started as a migration of the former
static HTML/CSS/JS site, which was removed on 2026-11-28 (kept in the Git
branch `archive/static-site`).

See [`docs/MIGRATION_ANALYSIS.md`](docs/MIGRATION_ANALYSIS.md) for the audit of
the original and the migration decisions (historical).

## Requirements

- Node.js 20.9+ (tested with the Node version used for Next 16)
- npm

## Commands

Run every command from the `web/` folder:

```bash
cd web
npm install          # install dependencies
npm run dev          # dev server on http://localhost:3000
npm run build        # static export to out/ (24 pages) + scripts/postbuild.mjs
npm run lint         # ESLint (next/core-web-vitals + typescript)
npm run typecheck    # tsc --noEmit
npm test             # carbon calculator engine + form tests (plain node)
```

`scripts/postbuild.mjs` (run by `npm run build`) finishes `out/`: it writes the
locale-free pages (`/`, `/about`, …) that send visitors to `/{language}/…`, and
copies Next's nested prefetch files under the flat names the browser requests.

## Environment variables

All optional. Put them in `.env.local` (dev) or the host's environment.

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://refratechalgerie.com` | Absolute URLs for canonicals, hreflang alternates, Open Graph, `sitemap.xml`, `robots.txt`. |
| `NEXT_PUBLIC_API_URL` | *(empty)* | Base URL of the future backend. When set, the forms POST `multipart/form-data` to `{API}/forms/contact` and `{API}/forms/cv` (the CV includes the PDF); a non-2xx response shows the error message. When empty, both forms behave like the original site: a valid form opens the visitor's e-mail app with the content pre-filled. |

## Architecture

```
src/
  app/
    layout.tsx, robots.ts, sitemap.ts
    globals.css               Tailwind entry: @theme (brand tokens as utilities), custom variants, reset, shared rules
    tokens.css                design tokens (colours, type, spacing, motion, RTL font switch)
    [locale]/                 en | fr | ar — statically generated (generateStaticParams, dynamicParams = false)
      layout.tsx              <html lang dir>, fonts, header, footer, site-wide effects, no-JS/hero-intro flag
      page.tsx                home
      about/ industries/ products-services/ projects/ events/ cv/ contact/ carbon-calculator/
  i18n/                       locales, cookie name, dictionaries (JSON) and the server-side translator
  content/                    site constants + data JSON imported from the static site
  services/
    content.ts                the only module that knows where content comes from (today: JSON)
    forms.ts                  the only module that talks to the forms API
  lib/                        metadata (canonical/hreflang/OG), site URL, view models, FLIP helper
    carbon/                   GHG engine (carbon-engine.js, as delivered), factor library, form → study mapping
  components/
    layout/                   header + language switcher, footer, dialogs, SiteEffects (reveal-on-scroll etc.)
    home/                     hero fire (WebGL), cutaway, figures chart, partners strip (logos only), solutions explorer
    projects/ events/         sector browser + project dialog, events filters + lightbox
    forms/                    contact + CV form enhancers
    carbon/                   carbon footprint calculator (client component, labels, classes)
public/assets                 images and fonts
scripts/postbuild.mjs         language redirect pages + prefetch file names (after next build)
```

Key points:

- **Server first.** Pages are server components; every string is translated on
  the server before reaching a client component. Client JS is limited to the
  interactive parts (dialogs, sliders, filters, forms, canvas effects).
- **i18n.** Routes are `/{en|fr|ar}/…`; Arabic sets `dir="rtl"`. Metadata
  (title, description, canonical, hreflang, OG locale) is localized per page.
  The chosen language is remembered in the `rt-lang` cookie (the original used
  localStorage); `/` sends visitors to the remembered language, else English
  (a small page written by `scripts/postbuild.mjs`).
- **Legacy URLs** (`/index.html`, `/projects.html?lang=ar#oil`, …): Firebase's
  `cleanUrls` 301s them to `/projects?lang=ar#oil`, whose page sends the visitor
  to `/ar/projects#oil`. `/catalogue-ar/*` 301s to `/ar` (firebase.json).
- **Canvas/WebGL effects** (`*-engine.js`) are the original scripts wrapped in
  start/stop functions, so their behaviour is identical. The hero fire intro
  still plays once per session (`sessionStorage` key `rt-hero-intro`) and is
  skipped with `prefers-reduced-motion`.
- **Styling** is Tailwind utilities in the JSX (class strings next to the
  component, or in `components/ui/shared.ts` and the `*-classes.ts` files), on
  top of the brand tokens in `src/app/tokens.css`. `globals.css` keeps only what
  utilities cannot express: the reset, `.btn`, the scroll reveal, keyframes and
  the elements scripts create. No Preflight, no default theme. How the migration
  was kept pixel-identical: [`docs/TAILWIND_MIGRATION_PLAN.md`](docs/TAILWIND_MIGRATION_PLAN.md).
- **Forms** are progressive enhancement over server-rendered markup:
  validation, wilaya → commune, PDF drop zone, then `services/forms.ts`.
- **Images** are served as-is (`images.unoptimized`): they are already
  optimised WebP/JPEG from the original.

### Connecting a backend (NestJS + PostgreSQL + CMS)

Only two files need to change:

1. `src/services/content.ts` — replace the JSON imports with `fetch` calls to
   the API (keep the function signatures; pages and components don't change).
   Add `revalidate`/tags if content should refresh without a rebuild.
2. `src/services/forms.ts` — already API-ready; set `NEXT_PUBLIC_API_URL`.

Translations for CMS-managed content can come from the API per locale; UI
strings stay in `src/i18n/dictionaries`.

## Deployment

`npm run build` produces a fully static site in `out/` (no server code).
From the repository root, `firebase deploy --only hosting` builds it
(predeploy) and publishes `web/out`. `../firebase.json` holds the clean URLs,
the cache headers (`/_next/static` immutable, `/assets` 7 days, pages
`no-cache`) and the redirects of the old URLs. Any static host works the same
way if it serves `about.html` at `/about` and applies those redirects.

Set `NEXT_PUBLIC_SITE_URL` to the production origin before building.

**Live site:** https://www.refratech-spa.com, on the Cloudflare Pages project
`refratech-website` (direct upload, not connected to Git):

```bash
NEXT_PUBLIC_SITE_URL=https://www.refratech-spa.com npm run build
npx wrangler pages deploy out --project-name refratech-website --branch main
```

Cloudflare reads `public/_redirects` and `public/_headers` (copied into `out/`),
the same redirects and caching as `firebase.json`; Pages revalidates HTML by default.

## Known notes

- Unknown URLs return Next's default 404 page (`out/404.html`, served by
  Firebase). A branded, localized 404 for a dynamic `[locale]` root layout
  requires Next's experimental `global-not-found`; left out on purpose.
- The hero intro's release timing depends on `requestAnimationFrame`; in a
  background tab it falls back to the 4 s safety timeout (same as the original).
