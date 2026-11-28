# REFRATECH SPA — Next.js site

Next.js (App Router, TypeScript, CSS Modules + global CSS) migration of the
static REFRATECH site that lives at the repository root. It is a **technical
migration, not a redesign**: markup, styles, translations, animations and
interactions are carried over from the original, which stays untouched and
remains the reference (`../index.html`, `../assets/**`).

See [`docs/MIGRATION_ANALYSIS.md`](docs/MIGRATION_ANALYSIS.md) for the audit of
the original and the migration decisions.

## Requirements

- Node.js 20.9+ (tested with the Node version used for Next 16)
- npm

## Commands

Run every command from the `web/` folder (the repository root is the original
static site and has no `package.json`):

```bash
cd web
npm install          # install dependencies
npm run dev          # dev server on http://localhost:3000
npm run build        # production build (all 24 pages pre-rendered)
npm run start        # serve the production build (PORT / -p to change the port)
npm run lint         # ESLint (next/core-web-vitals + typescript)
npm run typecheck    # tsc --noEmit
node scripts/import-legacy-data.mjs   # re-import data + dictionaries from ../assets/js
```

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
    [locale]/                 en | fr | ar — statically generated (generateStaticParams, dynamicParams = false)
      layout.tsx              <html lang dir>, fonts, header, footer, site-wide effects, no-JS/hero-intro flag
      page.tsx                home
      about/ industries/ products-services/ projects/ events/ cv/ contact/
  proxy.ts                    locale routing + redirects of the old URLs (/about.html?lang=fr → /fr/about)
  i18n/                       locales, cookie name, dictionaries (JSON) and the server-side translator
  content/                    site constants + data JSON imported from the static site
  services/
    content.ts                the only module that knows where content comes from (today: JSON)
    forms.ts                  the only module that talks to the forms API
  lib/                        metadata (canonical/hreflang/OG), site URL, view models, FLIP helper
  components/
    layout/                   header + language switcher, footer, dialogs, SiteEffects (reveal-on-scroll etc.)
    home/                     hero fire (WebGL), cutaway, figures chart, partners strip + dialog, solutions explorer
    projects/ events/         sector browser + project dialog, events filters + lightbox
    forms/                    contact + CV form enhancers
  styles/                     global CSS + page CSS (scoped with :where(.page-x))
public/assets, public/catalogue-ar   images, fonts and catalogue copied from the original
```

Key points:

- **Server first.** Pages are server components; every string is translated on
  the server before reaching a client component. Client JS is limited to the
  interactive parts (dialogs, sliders, filters, forms, canvas effects).
- **i18n.** Routes are `/{en|fr|ar}/…`; Arabic sets `dir="rtl"`. Metadata
  (title, description, canonical, hreflang, OG locale) is localized per page.
  The chosen language is remembered in the `rt-lang` cookie (the original used
  localStorage); `/` redirects to the remembered language, else English.
- **Legacy URLs** (`/index.html`, `/projects.html?lang=ar#oil`, …) redirect to
  the new routes, keeping the hash on the client.
- **Canvas/WebGL effects** (`*-engine.js`) are the original scripts wrapped in
  start/stop functions, so their behaviour is identical. The hero fire intro
  still plays once per session (`sessionStorage` key `rt-hero-intro`) and is
  skipped with `prefers-reduced-motion`.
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

The build is a standard Next.js app with no Firebase dependency. Pages are
pre-rendered; the only runtime code is `proxy.ts` (redirects), so it needs a
host that runs Next.js:

- **Node server / VPS / Docker:** `npm ci && npm run build && npm run start`
  (behind a reverse proxy; set `PORT` as needed).
- **Vercel, Netlify, Firebase App Hosting, Cloudflare (OpenNext), …:** import
  the `web/` folder as the project root; default build settings work.

Set `NEXT_PUBLIC_SITE_URL` to the production origin before building.

## Known notes

- Unknown URLs return Next's default 404 page (the original relied on
  Firebase's default too). A branded, localized 404 for a dynamic `[locale]`
  root layout requires Next's experimental `global-not-found`; left out on
  purpose.
- The hero intro's release timing depends on `requestAnimationFrame`; in a
  background tab it falls back to the 4 s safety timeout (same as the original).
- `/fr/…` and `/ar/…` pages show the same English `<title>` wherever the
  original did not translate it (e.g. Products & Services).
