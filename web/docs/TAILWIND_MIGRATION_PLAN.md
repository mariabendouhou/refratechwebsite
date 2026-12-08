# CSS → Tailwind migration plan

Goal: replace the hand-written CSS in `src/styles/` with Tailwind utilities, one page at a time,
with **no visible change**: same pixels, same hover and focus states, same animations, in EN, FR and AR (RTL), at every width.

Status: Phase 0 (setup and comparison check) is in progress on branch `feat/tailwind-phase-0`, started 2026-12-01. No page has been migrated yet.

---

## 1. What exists today

| File | Lines | Used by |
| --- | ---: | --- |
| `styles/tokens.css` | 138 | every page (design tokens on `:root`, RTL font switch) |
| `styles/main.css` | 813 | every page: reset, container/section, buttons, header + nav-fit, mobile menu, footer, stat cards, page hero, detail dialog, photo covers, scroll reveal, reduced motion |
| `pages/home.css` | 387 | Home |
| `pages/home-cutaway.css` | 169 | Home (kiln cutaway, driven by `cutaway-engine.js`) |
| `pages/partners.css` | 52 | Home |
| `pages/solutions.css` | 286 | Home (solutions explorer) |
| `pages/about.css` | 205 | About |
| `pages/industries.css` | 260 | Industries **and** Products & Services |
| `pages/products-services.css` | 108 | Products & Services |
| `pages/projects.css` | 321 | Projects |
| `pages/events.css` | 165 | Events |
| `pages/contact.css` | 161 | Contact **and** CV |
| `pages/cv.css` | 179 | CV |
| **Total** | **3,244** (208 KB) | 8 pages × 3 locales = 24 built pages |

How it is written (this sets what the migration has to handle):

- **Page scoping.** Every page rule is wrapped in `:where(.page-x)`, which has zero specificity. `<main>` carries `page-home`, `page-about` and so on, so page CSS can't leak across client-side navigations. Utilities make this scoping unnecessary.
- **Tokens.** There are about 1,470 `var(--…)` references and about 365 literal colours (`#fff`, `rgba(…)`).
  The tokens: two brand palettes (`--c-*` and the 2026 `--x-*`), a 4 px spacing scale (`--sp-1…9`, `--sp-section`), fluid `clamp()` type sizes, radii, shadows, easing and durations, z-indexes, and header heights.
- **Logical properties everywhere** (`margin-inline`, `inset-inline-start`, `border-start-end-radius`). RTL works through `dir`, plus about 60 `[dir="rtl"]` overrides.
- **26 different `max-width` breakpoints**, from 380 px to 1540 px, plus 2 `max-height` queries and 10 `prefers-reduced-motion` blocks.
  They don't match Tailwind's mobile-first scale.
- **Styling driven by state classes and attributes that JS sets:**
  - on `<html>`: `.js`, `.hero-intro`
  - on `<body>`: `.menu-open`, `.is-leaving`
  - on the header: `.is-scrolled` and the nav-fit steps `.nav-tight`, `.nav-tighter`, `.nav-nonums`, `.nav-collapsed`
  - on elements: `.is-open`, `.is-visible`, `.is-active`, `.is-invalid`, `.is-valid`, `.has-file`, `.is-drag`, `.is-drawn`, `.is-static`, `.is-flipping`, `.is-still` (22 different classes)
  - attributes: `[aria-pressed]`, `[aria-expanded]`, `[data-*]`
  - CSS variables set from JS or inline: `--progress`, `--i`, `--reveal-delay`, `--marquee-dur`, `--cap-*`
- **JS that looks elements up by class name**, so those names must survive:
  - `ContactForm` and `CvForm`: `.field`, `.field__error`, `.upload*`, `.form-card`, `.cv-done`
  - `cutaway-engine.js`: `.cutaway__stage`, `.cutaway__labels`, `.cut-step`, `.cutaway__dots i`, `.cut-label`
  - `SiteEffects`: `.detail__media`, `.detail__body`
- **Markup not written in JSX:**
  - SVG icon strings injected with `dangerouslySetInnerHTML` (`SX_ICONS`)
  - HTML copied into the services dialog with `innerHTML`
  - labels created by `cutaway-engine.js`

  These can only be styled from a parent, through `[&_svg]:` or `[&_.x]:` variants.
- About 145 `::before`/`::after` rules (decorative underlines, corner brackets, overlays) and about 20 `@keyframes`.

## 2. The rule that makes "100% identical" checkable

**Each migration PR changes only `className` values and deletes CSS. It changes no DOM structure.** No element is added, removed, re-ordered or re-tagged, and no attribute other than `class` changes.

Because the DOM stays the same, every element can be matched one-to-one before and after. That allows the check below to compare computed styles exactly, not only to eyeball screenshots.
Wrapping existing markup in a React component (`<Button>`, `<PageHero>`) is allowed as long as the rendered HTML stays the same.

## 3. Proof harness (built first, before touching any CSS)

A Playwright script, `web/scripts/visual-check/`, kept as a dev-only tool:

1. **Baseline.** Build the current `main` (`npm run build`), serve `out/`, then record:
   - **Computed styles:** for every element and its `::before`/`::after`, `getComputedStyle` with all properties. That includes `transition`, `animation-*`, `transform`, logical properties and custom properties. The output is keyed by DOM path.
   - **Full-page screenshots.** The WebGL and canvas areas (hero fire, figures chart canvas) are masked.
2. **Compare.** Run the same capture on the migration branch. The result must be **zero computed-style differences** and **zero pixel differences**. The report lists element, property, before and after.
3. **Matrix:**
   - **Pages:** 8 pages × `en` / `fr` / `ar`.
   - **Widths:** every breakpoint value exactly, and that value + 1 px:
     `380 420 480 520 560 600 640 720 760 767 860 900 960 1023 1024 1100 1199 1300 1540`
     Exact values catch `<=` versus `<` mistakes. Add 360 and 1600, and heights 700 and 900 for the `max-height` queries.
   - **States**, each captured on its own:
     - after all reveals have run (scroll to the end, wait)
     - no-JS render (JS disabled), `hero-intro` active, `prefers-reduced-motion`
     - header scrolled, each nav-fit step, dropdown open, mobile menu open
     - every dialog open: certificate, detail, services card, project gallery (photo, certificate and logo slides), event lightbox
     - each chip filter selected: partners, projects, events; Industries scroll-spy on each section
     - forms: empty, invalid, valid, file attached, drag-over, CV sent
     - cutaway steps 0–4, chart drawn
     - `:hover`, `:focus-visible` and `:active` forced on every link, button and card, through CDP `CSS.forcePseudoState`
4. **Run it.**
   - **Fast mode:** the page being migrated, all locales and widths. Use it while working.
   - **Full mode:** everything. It must pass before each PR.

   Paste the report summary into the PR.

**How to run it (Phase 0 implementation: `scripts/visual-check/check.mjs`)**

```bash
# once, on an up-to-date main: build the baseline and keep a copy (git-ignored)
npm run build && rm -rf .visual-baseline && mkdir .visual-baseline && cp -r out .visual-baseline/out
# on the migration branch
npm run build
npm run visual-check -- --pages events            # fast mode: one page, all locales, widths, states
npm run visual-check                              # full mode: everything (long: run in the background)
npm run visual-check -- --cand .visual-baseline/out --pages home   # noise check: baseline against itself
```

- **Browser:** the locally installed Chrome is used (`--browser msedge` for Edge); `playwright-core` downloads no browser.
- **Output:** the report goes to `.visual-check/report.txt` (git-ignored). Exit code 0 means identical.
- **How it keeps captures deterministic:**
  - It skips the Home furnace intro.
  - It scrolls through each page so every reveal and the chart fire.
  - It finishes transitions and finite animations, and pauses infinite ones at 0.
  - A difference is re-read twice after a pause, to filter out layout that is still moving, before it is reported.
- **Known blind spots:**
  - The hero glow's `opacity` is driven by a script, so it is pinned on both sides, but only while a script sets it inline.
  - Canvas and WebGL pixels aren't compared: they are masked in screenshots.
  - Custom properties (`--*`) aren't compared directly; their effect shows in the properties that use them.
  - The once-per-session hero intro state isn't captured.
- **Known timing noise:** these differences also appear when `main` is compared with itself. Re-run the capture before treating one as real:
  - the header's fit-to-width step (`nav-tight` / `nav-tighter`, measured by `SiteHeader` while fonts load)
  - the auto margins of `.container` in the Home figures and cutaway sections
  - the Industries hero panel's `max-width`
  - the `margin-top` of the solutions explorer's `.sx-sub__more`

  A real CSS change shows on every run and in every locale.
- **Planned additions:** states for dialogs, chips, forms, scroll-spy and cutaway steps (§3 point 3). Each is added in the PR of the page that owns it.

## 4. Tailwind setup (Phase 0, no visual change)

- **Version: Tailwind v4** with `@tailwindcss/postcss`, the standard Next 16 setup.
  It needs Safari 16.4+, Chrome 111+ or Firefox 128+. The site already uses `:has()`, so the floor is already modern. **Decision needed**, see §8.
- **Don't load Preflight.** Its reset differs from ours (borders, headings, buttons, `img`). Import only the theme and utilities layers, and keep our own reset:

  ```css
  @layer theme, base, legacy, components, utilities;
  @import "tailwindcss/theme.css" layer(theme);
  @import "tailwindcss/utilities.css" layer(utilities);
  ```

- **Put all existing CSS in `@layer legacy`.** Do this by wrapping each file's contents in `@layer legacy { … }`; no rule changes.
  Unlayered CSS always beats layered utilities, so this step is required before any utility can take effect. The order inside the layer stays the same, so the legacy rules behave exactly as before. The harness proves it: Phase 0 must report zero differences.
- **`@theme` copies the tokens exactly.** Clear the default palette, font sizes, shadows and so on (`--color-*: initial` and similar), so only brand values exist:
  - **Colours:** `--color-red`, `--color-red-deep`, `--color-graphite-900…100`, `--color-x-black`, … (both palettes, same hex and rgba values).
  - **Type:**
    - `--text-xs … --text-hero` with the same `clamp()` values.
    - **No line-height is bundled with them.** Tailwind's default font-size utilities also set line-height and ours don't. Phase 0 checks this with the harness.
    - Fonts: `--font-head` and `--font-body`. The RTL font switch stays as variables on `[dir=rtl]`.
  - **Spacing:** keep Tailwind's `--spacing: 0.25rem`. Our scale maps exactly:

    | Token | `sp-1` | `sp-2` | `sp-3` | `sp-4` | `sp-5` | `sp-6` | `sp-7` | `sp-8` | `sp-9` |
    | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
    | Utility number | `1` | `2` | `3` | `4` | `6` | `8` | `12` | `16` | `24` |

    `--spacing-section` (the clamp), `--spacing-gutter` and `--container-site` are custom.
  - **Other tokens:** radius (`sm`, `md`, `lg`, `pill`), shadows (`sm`, `md`, `lg`, `glow`), `--ease-out`, the durations, and the `--animate-*` and `@keyframes` (identical to today).
- **Breakpoints are explicit custom variants with the exact media queries:**
  `@custom-variant max-960 (@media (max-width: 960px));` and so on, one per query in use.
  Don't use `max-[960px]:`, because Tailwind v4 writes that as `(width < 960px)`, which differs at exactly 960 px.
- **State variants:**
  - `@custom-variant js (:where(.js) &)` and `hero-intro`, `menu-open`, `leaving`
  - nav-fit: `nav-tight`, `nav-tighter`, `nav-nonums`, `nav-collapsed`, `scrolled`
  - `motion-reduce` is built in
  - element states: `group-[.is-open]`, `in-[.is-invalid]`, `aria-pressed:`, `rtl:`
- **Exact values only:**
  - Write literal colours as arbitrary values, for example `bg-[rgba(255,255,255,0.06)]`.
    **Never** use the `/opacity` modifier (`bg-white/6`), because it compiles to `color-mix()` in oklab and can be off by a shade.
  - Logical utilities only, matching today's CSS: `ms/me`, `ps/pe`, `start/end`, `border-s/e`, `rounded-s/e`, `text-start`. Never `ml`, `mr`, `left` or `right`, which would break Arabic.
- **Conflicts.** Two utilities for the same property on one element have no source order to settle them, unlike today's cascade.
  Wherever the old CSS relied on a later or more specific rule to override another (`.btn` then `.btn--sm`, page rules over `main.css`), write mutually exclusive classes, or add `tailwind-merge` in a `cn()` helper for the variant props of shared components.

## 5. What remains as CSS at the end

`src/app/globals.css` and `src/app/tokens.css`. **All of `styles/` is deleted** (phase 11), and every page and component is styled with utilities in its JSX. What stays as CSS is what classes can't express, or what is shared across pages by selector:

- the layer order, imports, `@theme` tokens and the custom variants
- `tokens.css`: the design tokens and the RTL font switch (`@layer base`)
- the base reset (`@layer base`): body, headings, lists, `[hidden]`, `:focus-visible`, `tel:`/`mailto:` LTR
- `@layer components`: `.btn` / `.btn--sm` (see §19), the scroll reveal (`[data-reveal]`, heading mask, photo wipe), the page transition, and the elements the Home scripts create (fire video, cutaway diagram)
- `@keyframes`, and the reduced-motion kill switch (unlayered, see §18)

## 6. Order of work (one PR each, harness green before the next)

Order: shared pieces first, then pages from least to most risky. Each page PR converts the page's `page.tsx` and its components, then deletes that page's CSS file.

| Phase | Scope | CSS removed | Main risks |
| --- | --- | --- | --- |
| **0. Setup + harness** | Tailwind installed, legacy layer, `@theme`, variants, baseline captured | none | layer move must give 0 differences; font-size line-height check |
| **1. Site shell** | `SiteHeader` (nav-fit steps, dropdowns, language switch, mobile menu), `SiteFooter`, `CertificateDialog`, `StandardsLockups`, skip link, base reset | header, menu and footer sections of `main.css` (about 450 lines) | nav-fit classes measured by JS; `menu-open` on body; every page is affected, so run the full matrix |
| **2. Shared building blocks** | `Container`, `Section`, `SectionHead`, `Button`, `StatCards`, `PageHero`, `DetailDialog`, `PhotoCover`, reveal (`data-reveal`, `is-visible`, split title, image open), as React components rendering the same HTML; swapped on all pages in one go | rest of `main.css` | reveal states plus `js` and no-JS; `[dir=rtl]` arrow flips; `::after` title underline |
| **3. Events** (pilot page) | `events/page.tsx`, `EventsBrowser` | `events.css` | FLIP `is-flipping`, `--i` stagger, lightbox thumbnails |
| **4. Contact** | `contact/page.tsx`, `ContactForm` | none yet (`contact.css` also serves CV) | form state classes toggled by JS; keep `.field`, `.field__error` as hook classes |
| **5. CV** | `cv/page.tsx`, `CvForm` | `contact.css`, `cv.css` | upload drop zone (`has-file`, `is-drag`); `cv-done` built by JS |
| **6. About** | `about/page.tsx` | `about.css` | timeline `--progress`/`is-reached`, counters, parallax |
| **7. Projects** | `projects/page.tsx`, `ProjectsBrowser` | `projects.css` | gallery dialog, `--cap-*` caption placement, sector chips |
| **8. Industries** | `industries/page.tsx`, `IndustriesHero` | none yet (shared with P&S) | sticky scroll-spy chips; `max-height` queries |
| **9. Products & Services** | `products-services/page.tsx` | `industries.css`, `products-services.css` | `:has()` rule; `SX_ICONS` SVGs styled from the parent; card-detail `innerHTML` |
| **10. Home** | `page.tsx`, `HeroFire`, `PartnersStrip`, `FiguresChart`, `Cutaway`, `SolutionsExplorer` (could be 2 PRs: hero + partners + chart, then cutaway + solutions) | `home.css`, `home-cutaway.css`, `partners.css`, `solutions.css` (894 lines) | hero intro gate; `cutaway-engine.js` creates elements with class names (put utilities in its strings, and make sure Tailwind scans that file); marquee `--marquee-dur` |
| **11. Clean-up** | delete `styles/`, the `legacy` layer, `types/css.d.ts` if no longer needed, and the `page-*` scope classes; update `README.md` | everything left | final full-matrix run; compare CSS bundle size |

## 7. Checklist for each page PR

1. Branch from the latest `main`. Run the harness in fast mode on the page: the baseline must be clean.
2. Convert class by class. Keep the class names that JS looks up as unstyled hooks (listed in §1).
3. Delete the CSS rules or file for the page. Search for each class to confirm no other page uses it.
4. Run the harness in fast mode until it shows 0 differences. Then run full mode, `npm run lint`, `npm run typecheck` and `npm run build`.
5. Check by hand in the browser in EN and AR. This covers what the harness can't see: animation timing between frames, and the WebGL hero.
6. Open a PR with the harness summary. It merges only after review.

## 8. Decisions

Phase 0 started on the recommended defaults below. Each can still be changed before Phase 1.

1. **Tailwind v4** (4.3), with a browser floor of Safari 16.4+, Chrome 111+ and Firefox 128+.
   If older browsers matter, switch to Tailwind v3.4. Same plan, `tailwind.config` in place of `@theme`.
2. **Hook classes stay.** The class names that JS relies on are kept as unstyled hooks, so no script changes are needed.
3. **The one `globals.css`** described in §5 stays. Still to confirm: does this count as "no CSS"?

## 9. Phase 0 notes (what was set up)

- `src/app/globals.css`:
  - layer order `theme, base, legacy, components, utilities`
  - Tailwind utilities only: no Preflight, no default theme
  - `@theme inline` tokens that point at the `tokens.css` variables, so `tokens.css` stays the source of truth
  - the exact breakpoint variants (`lte-960:` …) and the page-state variants (`js:`, `menu-open:`, `nav-tight:` …)

  It is imported first in `app/[locale]/layout.tsx`.
- **Theme names differ from token names** where they would collide, because a theme variable can't reference itself:
  `font-heading` (`--font-head`), `font-text` (`--font-body`), `tracking-caps` (`--tracking-label`), `ease-brand` (`--ease-out`).
- **Legacy files wrapped:** every file in `src/styles/` is wrapped in `@layer legacy { … }` with no rule changed.
- **Tailwind scans `src/` only.** Ordinary words in the code generate harmless utilities (`.grid`, `.hidden`, …). Only one real class of the site collided, `container`, and its utility is disabled with `@source not inline("container")`. Re-check for collisions if a page introduces a class named like a Tailwind utility.
- **Verified:**
  - `text-sm` and the other sizes compile to `font-size` only, with no line-height.
  - `lte-960:` compiles to `@media (max-width: 960px)`.
  - In the built CSS, `legacy` comes before `utilities`. Tailwind's own `properties` fallback layer sits below everything and only applies in old Safari and Firefox.
- **Comparison against `main` (2026-12-01):**
  - **Scope:** 8 pages × EN/FR/AR, widths 1920, 1440, 1024, 960, 768, 640, 390 and 360, all 7 states.
  - **Result:** 168 captures. The only differences were the known timing noise above, and `main` compared with itself reproduced them.
  - **Not yet covered:** the full width list (every breakpoint ± 1 px) and screenshot comparison (`--shots`). Run both before opening the Phase 1 PR.

## 10. Phase 1 notes (site shell) and conversion rules for later phases

Converted: `SiteHeader` (bar, language menu, burger, mobile menu, skip link), `StandardsLockups`, `CertificateDialog`, `SiteFooter`. Removed from `main.css`: the skip link, the header/menu/footer sections, the certificate lightbox and the ≤600px lockup rules. Kept in `legacy`: `body.menu-open`, the `modal-in` keyframes (other dialogs use them), reduced motion.

- **Hook classes kept:** `.site-header`, `.is-scrolled` and the `nav-*` fit steps (the `header-scrolled:` and `nav-*:` variants match them), `.nav-bar` and `.nav-list` (measured by the fit check), `.iso-num` (CertificateDialog listens for it). Every other shell class name is gone.
- **`StandardsLockups` takes `place`** (`header` / `menu` / `footer`): the old CSS styled it by its ancestor, so the layout now renders one copy per place.
- **Rules that keep the output identical** (each one was a real difference while converting):
  - **Variant order is the cascade.** Tailwind sorts by variant registration order, so breakpoints are declared widest first, and the state variants (`header-scrolled`, `nav-tight` …) after them. A state rule that beat a media rule in the old CSS (higher specificity) beats it here by order. Where the old CSS listed both (`@media … { .x, .site-header.is-scrolled .x }`), write both (`lte-1540:h-7 lte-1540:header-scrolled:h-7`).
  - **`hover:` is redefined as plain `&:hover`**. Tailwind's own wraps it in `@media (hover: hover)`, which drops hover styles on touch screens.
  - **Specificity still counts inside `utilities`:** `hover:`, `aria-*:`, `not-first:` and `group-*:` are one class higher than custom variants (`:where`). Check every pair of rules that set the same property.
  - **Write shadows, filters and transforms as properties** (`[box-shadow:…]`, `[filter:…]`, `[transform:…]`). `shadow-*`, `blur-*`, `scale-*` and `rotate-*` compose several variables, so the computed value differs from the old one.
  - **Borders:** use `[border:1px_solid_…]`, not `border-*`. The `border-*` utilities force `border-style: solid`, and `border-x-red` reads as `border-x` + `red`, not the colour `x-red`.
  - **Transitions:** write the shorthand as one property (`[transition:…]`). If a delay changes per item, use the longhands, because a `transition-delay` utility sorts before the shorthand.
  - Weights `font-normal|medium|semibold|bold` were added to `@theme` (there is no default theme).
  - **Mirror the production build, not the source.** The harness compares the minified output, and the old CSS minifier changed two things that the source does not show:
    - It rewrites `button { background: none }` to `background: 0 0`. Old rules that set a button's background with the `background:` shorthand also reset its position, so convert them to `[background:…]`, not `bg-*`.
    - **Known bug, kept on purpose:** where a rule had `backdrop-filter` followed by `-webkit-backdrop-filter`, only the `-webkit-` one survived, so Chrome shows no blur (8 rules in the live build: header bar, Events filters, Home hero buttons, chart, cutaway labels and figure stats, Projects gallery nav and status). The header keeps `[-webkit-backdrop-filter:…]` so the migration stays identical. Restoring the blur is a separate, visible fix.
  - **A rule on all descendants stays on all descendants.** `.site-header :focus-visible` became `[&_:focus-visible]:` on the bar (the harness forces the state on every element), and the number buttons outrank it with `[&.iso-num:focus-visible]:`, as `.iso-badges .iso-num:focus-visible` did.
- **Harness changes:** `<script>`, `<template>`, `<style>` and `<link>` are skipped, because Next splits its inline RSC payload into more script tags as the markup grows. The menu state finds the burger and the language button by `aria-controls`, since their class names are gone.

## 11. Phase 2 notes (shared building blocks)

Converted to class strings in `src/components/ui/shared.ts`, used by every page: container, section (+ alt band), section head (+ centred), section title, page hero (photo, overlay, breadcrumb, title, lead; default / overlap / Projects bottom padding), detail dialog (dialog, photo column, title, text, close button, including the Projects variant). Removed from `main.css`, along with the page rules that overrode them (About editorial title margin, solutions title colours, Contact/CV overlap padding, Projects hero padding and close button, Industries and Projects ≤640px container padding).

- **Constants, not components.** The pages are server components with long verbatim markup; a class string keeps the HTML identical and is shared by server and client files alike. Where a page changed one property, the constant exists without it (`PAGE_HERO_BASE`, `SECTION_TITLE_BASE`, `DETAIL_CLOSE_BASE`) and the page adds its own, so two utilities never set the same property.
- **Hook classes kept:** `section-title`, `page-hero__title`, `section-head--center` (the scroll reveal still targets them), `detail`, `detail__media`, `detail__body`, `detail__close` (SiteEffects), and `container` on the Home figures column (`home.css` still styles it until Phase 10).
- **Still in `legacy`, converted with their page:** buttons (`.btn` is overridden by page classes in Contact, CV, Industries and the Home solutions), stat cards and figures (Home only), the scroll reveal and page transition (JS state; they move to `globals.css` at clean-up), `kenburns-soft` and `modal-in` keyframes, the base reset.
- **New rule:** `self-start` / `justify-self-end` compile to `flex-start` / `flex-end`, not `start` / `end`. Write `[align-self:start]` / `[justify-self:end]`.
- **Harness:** new `dialogs` state opens every `<dialog>` on the page as a modal, so `[open]` styles are compared (no other state opened them).
- **Checked:** all 8 pages × EN/FR/AR at 1440/960/700/390 in every state, plus `dialogs`. The only differences are the known timing noise; `/fr/about` reduced at 1440 (nav-fit step) also flakes baseline against baseline.

## 12. Phase 3 notes (Events)

`EventsBrowser` (year filter, cards, lightbox) is all utilities; `events.css` is deleted. Class strings sit at the bottom of the component, one constant per block.

- **Keyframes move to `globals.css`** as each page file goes (`card-in`, `fade-in`); they stay global, so names must stay unique.
- **Per-item animation delay:** the card entrance is written as longhands (`[animation-name:…] … [animation-delay:calc(var(--i,0)*50ms)]`), and the FLIP pause as `in-[.is-flipping]:[animation:none]`, which sorts after them.
- **Hook kept:** `event` (FLIP collects the cards by it). `events__empty` had no markup and is gone.
- **Checked:** Events × EN/FR/AR at 12 widths (1920 … 360, every breakpoint edge) and every state, including `dialogs`. One parallax reading in `scrolled` differed by 2.4px once and not on rerun.

## 13. Phase 4 and 5 notes (Contact, CV)

Contact and CV are all utilities; `contact.css` and `cv.css` are deleted. Shared blocks (form card, fields, submit row, info cards, maps) live in `src/components/forms/classes.ts`, CV-only blocks in `cv-classes.ts`; the CV success message is written by `CvForm` with utility classes in its HTML string.

- **Field states** are set by the scripts on the wrapper, so they are arbitrary variants (`[.field.is-invalid_&]:`). They sort after `focus:` and `hover:`, matching the old order. Where the old rules' specificity decided otherwise, the variant carries it: the RTL select position outranks hover but not invalid (`[[dir=rtl]_.field:not(.is-invalid)_&]`), the drop zone's invalid state and the checked consent box use `&&`, and the pill's hover is `[:hover>&]` so checked (`[input:checked+&]`) beats it and invalid beats both.
- **Hover vs focus:** the redefined `hover` sorts after the built-in `focus`, so the control's hover background is `hover:not-focus:`.
- **`items-start` / `items-end` compile to `flow-start` / `flow-end`** like `self-start`: write `[align-items:start]`.
- **SVG data URLs** cannot go in an arbitrary value (underscores stay underscores inside `url()`); the select chevron is `--select-chevron` in `globals.css`.
- **Reveal cards:** info and map cards carry `data-reveal`, whose transition and transform outranked theirs; their own transition and hover lift are `no-js:` only.
- **Hooks kept:** `field`, `field__control`, `field__error`, `form-card`, `upload`, `upload__zone`, `upload__file`, `upload__name`, `upload__size`, `upload__remove`.
- **Checked:** Contact and CV × EN/FR/AR at every width and state (0 differences; one `nojs` margin reading flaked once and not on two reruns). The harness does not reach form states, so a separate comparison (not kept) set invalid, valid, filled, focused, invalid+focused, hovered, busy, status, checked, invalid+checked, drag, drag+invalid, chosen file and success states on both builds in EN and AR: 0 differences.

## 14. Phase 6 notes (About)

About is all utilities; `about.css` is deleted. Class strings sit at the bottom of the page file.

- **Reveal interplay:** the impact and value cards carry `data-reveal`, so their transition and hover lift are `no-js:` only (as for the Contact cards). The framed photo's zoom transition is `no-js:` too: with JS, the photo-wipe reveal on `.frame__img img` sets it.
- **Timeline:** the rail and its fill are the list's `before:` / `after:` (`--progress` from SiteEffects); each step's node is the item's `before:`, red once SiteEffects adds `is-reached`.
- **Dropped:** `.frame::before` (an offset outline that `frame--bracket` always hid). The harness reports it as "pseudo-element removed"; nothing rendered changes.
- **Hooks kept:** `frame__img` (photo-wipe reveal), `data-timeline`.
- **Checked:** About × EN/FR/AR at every width and state: the only differences are the two hidden `frame::before` pseudos.

## 15. Phase 7 notes (Projects)

Projects is all utilities; `projects.css` is deleted. Class strings sit at the bottom of `ProjectsBrowser.tsx`; the filter bar height (`--fbar-h`) is set on `<main>`.

- **Pseudo-element trap:** every `after:` / `before:` utility also emits `content: var(--tw-content)` (empty string by default), so it creates the pseudo on any element it reaches. Put pseudo utilities only on selectors that already have content. The chip separator is written as `[&:not([aria-pressed=true])+&:not([aria-pressed=true])]:after:…`, not as a base rule plus an override, or the first chip gets an extra `::after` and grows 2px.
- **`background: none` → `[background:0_0]`:** the old minifier wrote `background:none` as `background:0 0`, which also sets the position to `0px 0px`. Keep that output so computed styles match.
- **Keyframes in `globals.css`:** `fbar-rise`, `client-in`; the grain texture is the `--grain` data URL there too.
- **Hooks kept:** `sector__head`, `client`, `project__slide` (used by the gallery script).
- **Checked:** Projects × EN/FR/AR at every width and state: no differences (one sub-pixel title width at 860px did not reproduce on a re-run).

## 16. Phase 8 notes (Industries, and the hero shared with Products & Services)

The full-photo hero with its selector bar is all utilities; `industries.css` is deleted and the hero block left `products-services.css`. Both pages use the class strings in `src/components/industries/hero-classes.ts` (`*_PRODUCTS` variants for the Products & Services crop, width and anchor tabs).

- **Competing rules:** where old rules competed, the winner is kept by specificity: the selected tab (`[&&[aria-selected=true]]`) outranks its hover and the separator before it.
- **Shorthand resets in a media query:** a Tailwind variant always sorts after the base utility, so a shorthand reset inside `lte-640:` wins where the old file's later base rule used to. Under 640px the old `border-inline-start: 0` lost its colour to the later `border-inline-start-color: transparent`; the utilities set only the width and style (`[border-inline-start-width:0]`, `[border-inline-start-style:none]`) so the colour stays transparent.
- **Keyframes in `globals.css`:** `ind-hero-in`, `ind-hero-rise`.
- **Hooks kept:** `is-active` on the photos and big numbers (set by the hero script), `aria-selected` on the tabs.
- **Checked:** Industries and Products & Services × EN/FR/AR at every width and state: no differences except Arabic `ch` widths (title, lead, panel) that move in both directions between runs (the Arabic web font loading late), so a timing flake, not a change.

## 17. Phase 9 notes (Products & Services)

The page below the hero is all utilities; `products-services.css` is deleted. Class strings sit at the bottom of `src/app/[locale]/products-services/page.tsx`.

- **Reveal:** the service cards carry `data-reveal`, whose transition and transform outranked theirs, so their own transition and hover lift are `no-js:` only. Same for the product photo, whose transition the photo-wipe reveal sets while JS runs.
- **Hook kept:** `product__media` (photo-wipe reveal in `main.css`).
- **Checked:** Products & Services × EN/FR/AR at every width and state: no differences in the products or services sections. The only differences were the hero title/lead `ch` widths after scrolling, the same font-timing flake as in phase 8 (the hero did not change here).

## 18. Phase 10 notes (Home)

Home is all utilities; `home.css`, `home-cutaway.css`, `partners.css` and `solutions.css` are deleted, and the stat cards and the "Business figures" band left `main.css` (only Home used them). The class strings are in `src/components/home/home-classes.ts`.

- **Kept as plain CSS (`globals.css`, `@layer components`):** the elements the scripts create themselves, which cannot carry utilities: the furnace fire video (`hero__fire-video`) and the "Inside the lining" diagram (`cutaway__svg`, `cw-*`, `cut-label*`). Keyframes `marquee`, `marquee-rtl`, `cw-spin`.
- **Hook classes kept** (read by scripts): `hero`, `hero__media`, `hero__glow`, `hero__content`, `hero__eyebrow`, `hero__line`, `hero__lead`, `hero-btn` (hero-fire-engine.js); `cutaway__sticky`, `cutaway__stage`, `cutaway__labels`, `cutaway__dots`, `cut-step` (cutaway-engine.js); `bar` (FiguresChart); `sx-card` (SolutionsExplorer). States the scripts set (`is-static`, `is-drawn`, `is-active`, `is-front`) are matched with `[.is-static_&]`, `group-[.is-drawn]/chart`, `[&.is-x]`.
- **State from React instead of classes:** the primary catalogue button is chosen on the server from the locale (was `html[lang] .hero-btn[data-cat]`); the explorer's swapping / open panel / open card states pick their class strings directly (were `is-swapping`, `has-sub`, `is-open`).
- **Dead CSS dropped:** the bento grid and `sol-card` (the old "Our Solutions" grid), the explorer's "key points" column (`sx__points`, `sx__point*`) and the `stats` dark variant were not rendered anywhere.
- **`.btn` is still legacy:** a utility always beats it (later layer), so where Home sets a property `.btn:hover` also sets (box-shadow, `--btn-bg`), the hover value is repeated as a utility. The group toggle's chevron needs the old winners between the `.btn` arrow rules and its own; specificity steps (`[&&]`, `[&&&]`) keep them.
- **Transition lists:** a `transition` shorthand with two properties computes `transition-behavior: normal, normal`; where the longhands are used (per-item delays), `[transition-behavior:normal,normal]` is added so the computed value matches.
- **Minifier quirk kept:** the chart's growth labels had `translate: -50% 0`, which the old minifier dropped (only the RTL `translate: 50%` survived), so there is no LTR translate.
- **Reduced motion moved out of the layers:** the `*, ::before, ::after` kill switch is now unlayered in `globals.css`. An `!important` in an earlier layer wins, so in `legacy` it beat the explorer's own `transition: none !important` (which won by specificity in the old single stylesheet).
- **Checked:** Home × EN/FR/AR at every width and state. The last run left 12 of 60 captures with differences, all of them timing: auto margins on collapsed or hidden boxes (stat icons, the phone group list, the explorer grid) and the scroll-driven cutaway (label positions, layer opacity, a progress dot mid-transition). Each one goes in both directions between locales and runs (for example `0px → 130px` in one capture, `130px → 0px` in the next), so none is a style change. Plus the known header nav-fit flake.

## 19. Phase 11 notes (clean-up)

`styles/main.css` and `styles/tokens.css` are gone; the `legacy` layer is removed from the layer order (`theme, base, components, utilities`).

- **Moved, rules unchanged and in their old order:** the reset into `@layer base` of `globals.css`; the rest of `main.css` (`.btn`, `body.menu-open`, the scroll reveal, the page transition, the header/footer mount points, the reduced-motion reveal reset, shared keyframes) into `@layer components`. `tokens.css` moved to `src/app/tokens.css`, in `@layer base`. Base and components are both below `utilities`, where `legacy` was, so every utility still outranks them.
- **`.btn` stays a component class.** Every call site (forms submit, map button, header CTA, Industries / Products hero CTA, Home explorer) overrides some of its properties with utilities, which works because `.btn` sits in a lower layer. Turning `.btn` into a utility string would put the base and the overrides in the same layer, where two utilities for one property (`min-h-[48px]` and `min-h-[54px]`) are ordered by Tailwind, not by the call site. Doing that safely means rewriting each call site's overrides: a follow-up, not part of this identical-output migration. `.btn--ghost` is used again by the cookie banner (§20).

## 20. Merge of main (cookie consent, navbar fit, project cards)

Main gained three commits while the migration ran (cookie consent, the navbar scroll fix, one project card per intervention). They are merged into this branch and their new CSS is written as utilities, so no stylesheet comes back:

- **Cookie banner** (`CookieBanner.tsx`, was `.cookie-banner*` in `main.css`): class strings in the component; the `cookie-in` keyframe sits with the others in `globals.css`. Under 760px the text leaves room for the close mark when it is shown (was `:has(.cookie-banner__close)`, now the same condition React already renders the mark on).
- **Footer legal links** (`SiteFooter.tsx`, was `.footer-legal*`): utilities. `CookieSettingsButton` now takes its class from the caller (footer link look, or `btn btn--sm` on the policy page).
- **Map consent placeholder** (`ConsentMap.tsx`, was `.map-consent*` in `contact.css`): utilities; the map iframe it renders takes the shared `MAP_IFRAME` class.
- **Cookie policy page** (`cookies/page.tsx`, was `styles/pages/legal.css`): the shared page-hero constants plus page constants. The text rules stay descendant variants on the column (`[&_p]:`, `[&_h2]:`, `[&_a:not(.btn)]:`), as the old `.legal__body p` rules were, so they keep outranking the class on each paragraph.
- **Project cards** (`ProjectsBrowser.tsx`, was `.client__text/meta/year/kind/summary`, `.project__meta`): constants beside the others; the title is `flex-none` inside the new text column.
- **Navbar** (`SiteHeader.tsx`): main's `fitNav()` helper, delayed re-fit after the scroll switch and scroll hysteresis merged as they are; the fit steps still toggle the `nav-*` classes the Tailwind variants read.
- **Harness:** `cookies` added to the page list. The baseline is rebuilt from the merged main.

## 21. Final audit: what is still CSS, and why

Every stylesheet is now `src/app/globals.css` or `src/app/tokens.css`; no page imports CSS, and there is no `<style>` block or CSS-in-JS. The audit compared every class in the built HTML with the built CSS, and every class selector in `globals.css` with the markup and scripts.

- **Removed as leftovers** (no rule or script read them any more): the `container` hook on the Home figures column (§12 kept it until Phase 10), the `page-about` … `page-projects` / `page-legal` classes on `<main>` (the old `:where(.page-x)` scoping; `page-home` stays, `HeroFire` reads it), and the dead rules `.sr-only`, `#site-header, #site-footer` and the `.field__media` part of the photo wipe (and of the matching selector in `SiteEffects`).
- **Moved to a utility:** the menu scroll lock, now `menu-open:overflow-hidden` on `<body>`.
- **Stays CSS on purpose:** the tokens, the base reset (in place of Preflight), the keyframes and the two SVG data-URL variables, and the unlayered reduced-motion switch.
- **Still CSS, follow-ups:** `.btn` / `.btn--sm` / `.btn--ghost` (§19); the scroll reveal and the page transition, which scripts toggle on every page (moving them means a utility on every `data-reveal` element); the elements the Home scripts create (fire video, cutaway diagram), whose class strings would have to move into the two engine files.
- **Hook classes kept** (read by scripts, no rule of their own): `nav-bar`, `nav-list`, `hero__*`, `hero-btn`, `cutaway__*`, `cut-step`, `bar`, `client`, `sector`, `sector__head`, `event`, `sx-card`, `detail*`, `field__control`, `field__error`, `form-card`, `upload__*`, `page-home`.
