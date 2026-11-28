# REFRATECH — Next.js migration analysis (phase 1 audit)

> **Historical document (written during the migration).** Since 2026-11-28 the static site is removed
> (kept in the Git branch `archive/static-site`), the app is a static export (`output: "export"`, no
> `proxy.ts`), the Arabic catalogue is gone (`/catalogue-ar/*` → `/ar`) and old URLs are redirected by
> Firebase Hosting + `scripts/postbuild.mjs`. See `../README.md` for the current setup.

Source of truth: the static site at the repository root (`*.html`, `assets/`, `catalogue-ar/`).
Target: the Next.js App Router app in `web/`. The original files are **not moved or edited**; they
stay servable with `python tools/devserver.py` (launch config `refratech`, port 5173) for
side-by-side comparison until the migration is signed off.

---

## 1. Current structure

| Area | Files | Notes |
|---|---|---|
| Pages | `index.html`, `about.html`, `industries.html`, `products-services.html`, `projects.html`, `events.html`, `cv.html`, `contact.html` | 8 pages, all with `<div id="site-header">`, `<main id="main">`, `<div id="site-footer">` |
| Shared layout | `assets/js/layout.js` | Builds header, mobile menu, ISO certificate dialog and footer from the `SITE` object (nav, phones, e-mails, socials, standards lockups) |
| Behaviour | `assets/js/main.js` | Header scroll state, dropdowns, mobile menu, language switch, ISO lightbox, `[data-reveal]`, counters, bar chart + trend line, `[data-split]`, `[data-parallax]`, `[data-timeline]`, `[data-scrollspy]`, lazy-image wake-up, `[data-dialog]` / `[data-card-detail]` dialogs, page fade transitions |
| i18n | `assets/js/i18n.js` + `assets/js/i18n/translations*.js` | EN is the markup language. FR/AR come from an **English-keyed dictionary** (`"English text": ["FR", "AR"]`, ~2 000 entries, 3 files). Translates text nodes + `alt/title/placeholder/aria-label` + `<title>`/meta description, skips `[translate=no]`, case-insensitive fallback, `Label:` ↔ `Label` colon rule, numeric patterns (`N photos`, `Photo N`, `Slide N`), MutationObserver for JS-rendered content. Language = `?lang=` → `localStorage["rt-lang"]` → `en`. `<html lang dir>` set by an inline head script (AR = RTL). |
| Page scripts | `pages/hero-fire.js` (WebGL + canvas furnace fire), `cutaway.js` (SVG scroll story), `pages/partners.js` (logo marquee + catalogue dialog), `pages/solutions.js` (service explorer), `pages/projects.js` (sector filter + project gallery dialog), `pages/events.js` (year filter + lightbox), `flip.js` (FLIP re-arrangement), `pages/contact.js`, `pages/cv.js` (forms) | |
| Data | `data/projects.js` (62 clients, 4 sectors, `PROJECT_CATALOGUE` map), `data/partners.js` (68 catalogue clients EN/FR/AR + sector/UI labels), `data/solutions.js` (10 services EN/FR/AR), `data/events.js` (16 events), `data/wilayas.js` (69 wilayas, 1 541 communes FR/AR) | all `window.X = <JSON>` |
| CSS | `tokens.css` (design tokens, RTL font switch), `main.css` (base, header, menu, footer, reveal, covers), `pages/*.css` (11 page files) | Logical properties throughout (RTL works by `dir`). |
| Assets | `assets/img/**` (41 MB: brand, catalogue, fields, footer, hero, media, solutions) | Already web-optimised WebP/PNG/JPEG |
| Standalone | `catalogue-ar/` (Arabic flipbook, 20 MB, own HTML/CSS/JS) | Linked from the Home hero; not part of the SPA shell |
| Not deployed as pages | `brand/` (Instagram charter), `tools/` (Python generators), `docs/` | |
| Hosting | Firebase Hosting, `public: "."`, no clean URLs | |

## 2. Page inventory

| Page | URL today | Title (EN) | Page CSS | Interactive parts |
|---|---|---|---|---|
| Home | `/index.html` (`/`) | REFRATECH SPA - Welcome to Refratech | home, home-cutaway, partners, solutions | hero fire intro (once per session), industry panel, partner marquee + catalogue dialog, bar chart + counters, kiln cutaway, solutions explorer + 11 detail dialogs |
| About | `/about.html` | About Us - REFRATECH SPA | about | reveal, counters, timeline, parallax, ISO lockups |
| Industries | `/industries.html` | Our Fields - REFRATECH SPA | industries | sticky scroll-spy chips, reveal, anchors `#cement #oil #steel #diverse` |
| Products & Services | `/products-services.html` | Products & Services - REFRATECH SPA | products-services | anchors `#products #services`, shared detail dialog (`data-card-detail`) |
| Projects | `/projects.html` | Projects - REFRATECH SPA | projects | sector chips synced to `#hash`, FLIP, client cards, gallery dialog (photo / certificate / logo slides, caption placement via `--cap-*`, swipe, keys) |
| Events | `/events.html` | Events - REFRATECH SPA | events | year chips synced to `#hash`, FLIP, lightbox with thumbnails, swipe, keys |
| Submit Your CV | `/cv.html` | REFRATECH SPA - Submit Your CV | contact + cv | validation, wilaya→commune selects, birth-date range, PDF drop zone (5 MB), mailto fallback |
| Contact Us | `/contact.html` | REFRATECH SPA - Contact Us | contact | validation, product/service quote selector, mailto fallback, maps |

Languages: every page × EN/FR/AR = 24 routes (`?lang=fr|ar`).

## 3. Component inventory (target)

Shared (server unless noted):
- `SiteHeader` (client: scroll state, language dropdown, burger) · `MobileMenu` (client) · `LanguageSwitcher` (client) · `StandardsLockups` + `CertificateDialog` (client) · `SiteFooter` (server)
- `PageHero` pattern stays as markup (identical per page).
- `SiteEffects` (client, one per layout): reveal, counters, parallax, timelines, scroll-spy, word-split, lazy-image wake-up, `data-dialog` / `data-card-detail` dialogs, page fade transitions. These are DOM enhancements over server-rendered markup — the markup stays server-rendered, the behaviour is mounted/cleaned up by React on every route change.

Home: `HeroFire` (client, wraps the WebGL/canvas engine), `PartnersStrip` + `PartnerDialog` (client), `FiguresChart` (client), `Cutaway` (client, wraps the SVG engine), `SolutionsExplorer` (client).
Projects: `ProjectsBrowser` (client: chips, groups, FLIP, gallery dialog).
Events: `EventsBrowser` (client: chips, grid, FLIP, lightbox).
Forms: `ContactForm`, `CvForm` (client), submissions isolated in `src/services/forms.ts`.

## 4. CSS dependencies & strategy

- `tokens.css` + `main.css` → global CSS imported once by the root layout (unchanged rules).
- Page CSS files define **conflicting class names across pages** (`.sector` home vs projects, `.field` contact vs industries, `.chip`/`.filters` events vs projects, `.logo-card`/`.marquee` home vs partners). Next keeps already-loaded stylesheets after client-side navigation, so unscoped page CSS would leak between routes. Each page stylesheet is therefore scoped with a **zero-specificity** wrapper `:where(.page-<name>) …` (class on `<main>`), generated mechanically from the original files. Zero specificity keeps the original cascade between `main.css` and page CSS identical.
- CSS Modules are used only for new Next-specific code; porting the existing class-based CSS to modules would mean renaming every class in markup and JS-built strings, which risks visual drift for no user-visible gain.
- Fonts: Google Fonts `<link>` → `next/font/google` (Inter 400/500/600, Space Grotesk 500/600/700, IBM Plex Sans Arabic 400/500/600/700) exposed as CSS variables and wired into `--font-*` tokens.

## 5. JS functionality → React

| Original | Target | Client? |
|---|---|---|
| layout.js header/footer | `SiteHeader`, `MobileMenu`, `SiteFooter` components fed by `src/content/site.ts` | header/menu yes, footer no |
| i18n.js | `src/i18n/*`: same lookup algorithm, run on the server; `[locale]` routes; pages call `t("English")` | no |
| main.js modules | `SiteEffects` + dedicated components | yes |
| hero-fire.js | `src/components/home/hero-fire/engine.ts` (`initHeroFire(hero)` returning a cleanup) + `HeroFire` component; intro gating script in the page head as before | yes |
| cutaway.js | `cutaway-engine.ts` + `Cutaway` component | yes |
| partners.js / solutions.js / projects.js / events.js | React components rendering JSX from typed data | yes |
| flip.js | `src/lib/flip.ts` | yes |
| contact.js / cv.js | `ContactForm`, `CvForm` + `src/services/forms.ts` | yes |

## 6. Assets

- `assets/img/**` → copied to `web/public/assets/img/**` (same paths, so data files keep working).
- `catalogue-ar/` → copied to `web/public/catalogue-ar/` (static flipbook, served as-is).
- Favicon: `assets/img/media/logo_…NV_LOGO_REFRATECH.webp`.
- No videos; no icon fonts (all inline SVG).
- `next/image` with `unoptimized: true`: the images are already web-optimised, re-encoding would lose quality.

## 7. Routing & URLs

| Old | New |
|---|---|
| `/`, `/index.html` | `/{locale}` |
| `/about.html` … `/contact.html` | `/{locale}/about` … `/{locale}/contact` |
| `?lang=fr` | locale segment `/fr/...` |
| `#cement`, `#2024` hashes | unchanged |
| `/catalogue-ar/index.html` | unchanged (static) |

Old URLs are redirected permanently (308) by `next.config.ts` redirects (with `?lang=` honoured) and by the proxy (`src/proxy.ts`), which also sends `/` to the remembered language (cookie `rt-lang`, set by the switcher — same behaviour as the old localStorage key) or EN.

## 8. Forms & validation

- Contact: required first/last name, e-mail, subject, message; e-mail regex `^[^\s@]+@[^\s@]+\.[^\s@]{2,}$`, phone `^[+()\d\s.-]{6,}$`; validates on blur then live; status line; **no backend** → mailto fallback to commercial@refratechalgerie.com.
- CV: + birth date between 16 and 75 years, gender radio, marital status, wilaya/commune, education, specialty, job field, experience, PDF ≤ 5 MB, consent checkbox; mailto fallback.
- Target: same rules and messages; `src/services/forms.ts` posts to `NEXT_PUBLIC_API_URL` when set (future NestJS API), otherwise falls back to mailto exactly as today.

## 9. Breakpoints

Used in CSS/JS: 380, 480, 560, 600, 640, 700, 760 (hero phone crop, project dialog stacked), 820, 900 (solutions explorer desktop), 980, 1024, 1100, 1200 (ISO badges move to menu), 1400 px; `prefers-reduced-motion` everywhere. All kept in CSS unchanged.

## 10. Risks

1. **i18n parity** — the dictionary translator worked on the rendered DOM. The port applies the same lookup to the same strings at render time; JS-built strings (project/event data, labels) are translated server-side before reaching client components. Verify with a missing-translation check on every page.
2. **CSS leakage between routes** — solved by `:where()` scoping (above).
3. **Whitespace between inline elements** — JSX drops whitespace that HTML keeps; the converter preserves meaningful whitespace as `{" "}`.
4. **Hero fire intro** — must still gate before first paint (inline head script) and also work on client-side navigation to Home.
5. **`<dialog>` behaviour** in React — opened imperatively with `showModal()` via refs, as before.
6. **Fonts** — non-home pages loaded Arabic weights 400/600 only; one shared `next/font` set loads 400/500/600/700 everywhere (Home already used them).
7. **Firebase** — current hosting is static Firebase; the Next app runs as a Node server (or any Next host). No Firebase dependency is added.
8. **Arabic catalogue** remains a standalone static app.
