# Animation inspiration — what to take from each reference

Reviewed 2026-10-21: every image and video in the 5 Dribbble shots, the futuristic 3D concept,
and shangtaitech.com. Videos were checked frame by frame (motion is only visible there).

Rule kept throughout: **motion explains Refratech's expertise or guides to contact — it never
replaces or hides content**, every effect has a `prefers-reduced-motion` fallback, and no new text
is introduced without approval.

---

## 1. What each reference actually does

| # | Reference | What moves / what it shows | Take for Refratech? |
|---|-----------|----------------------------|---------------------|
| 1 | **Prashant Tandel — Manufacturing landing** (3 stills) | Light hero band with a big headline (one accent word in colour) over a full-width dark photo; thin vertical grid lines; "scroll down" label. **Exploded line-art diagram** of a product, red hotspot dots with leader lines + labels, one big stat ("50,000+"). Project cards in a carousel (dark text card + photo, prev/next arrows) and a "start a conversation" strip with a CTA. | **Yes** — the exploded diagram with hotspots, the accent-word headline, the project carousel arrows. |
| 2 | **Zajno — Industrial manufacturing** (4 videos) | **Clip 2:** macro photo of a fibrous material, a **heat glow sweeps across it** and fades. **Clip 3:** a 3D cylinder **splits open to reveal a glowing hot core**, then closes; 01–04 numbered feature cells beside it. **Clip 4:** a **fanned deck of material swatches** rotating, with a spec card. Clip 1: pastel 3D still life (off-brand). | **Yes** — the heat sweep (perfect for ceramic fibre / concrete), the "open to reveal the hot core" idea (kiln + refractory lining). Swatch fan: optional. |
| 3 | **Modall — Corporate manufacturing UI** (5 stills) | No motion. Hero = team photo under a colour overlay + "since year" statement, client-logo row, clean white cards, simple contact form. | **Layout only** — confirms our About / Contact direction. Nothing to animate. |
| 4 | **GUDRIX — Precision manufacturing** (stills + write-up) | Hero leads with **proof chips** buyers check first; a **rotating proof list** on the right (one item active with a progress underline); a floating "capabilities" preview card on the photo; **one CTA pinned in the nav** and repeated in the hero; single accent colour reserved for actions. | **Yes** — proof ticker with progress bar, pinned header CTA, floating preview card. |
| 5 | **tubik — 3D scroll animation** (69 s case study; Three.js + GSAP + Lenis) | One object **pinned** while scrolling through chapters: front view + title → turns to an isometric view with **dimension lines** → **callout box types in** next to a part → **modules separate (exploded)** with callouts → object **slides aside and a chart draws** next to it. Blueprint-style line rendering. | **Yes, the signature piece** — as a scroll-driven **kiln / lining cutaway** in SVG line art (no heavy 3D). |
| — | **Daria — Next-gen futuristic 3D** (video) | Fade-in from black, rotating 3D rock, headline word that cycles. | **No** — fintech mood, heavy WebGL. Only the "cycling word" idea is reusable. |
| — | **shangtaitech.com** (carbon products) | Cinematic glowing-furnace hero; sub-nav with sliding underline; **staggered fade-ups in 3 delay tiers** (WOW.js); technical spec grid (big value + small label, thin dividers); macro product photo. | **Mood + rhythm** — furnace imagery, 3-tier stagger. We already have the sliding underline and staggered reveals. |

---

## 2. Already in the site (no need to add)

Hero cross-fade + Ken Burns zoom · parallax heroes · scroll reveals with stagger · count-up
numbers · bar chart that grows on scroll · partner-logo marquee · hover glow/lift on cards ·
split-screen hover (Products & Services) · scroll-filled timeline (About) · scroll-spy chips ·
card entrance on filter change · lightbox · page fade transitions · reduced-motion support.

---

## 3. Proposed additions, mapped to our pages

### A. Signature: "Inside the lining" scroll cutaway — from tubik + Zajno clip 3 + Tandel diagram
*Where:* Home (between the industry row and "Business figures") or Products & Services.
*How it plays (pinned for ~3 screens of scroll):*
1. Blueprint line drawing of a **rotary kiln** draws itself (SVG stroke animation).
2. Camera "zooms" to a section of the kiln wall; the wall **separates into layers** (exploded view).
3. Red **hotspot dots + leader lines** label the layers with names that already exist on the site:
   **Refractory Brickwork · Refractory Concrete · Ceramic Fiber** (FR/AR already translated).
4. The inner (hot) face **glows** red/orange — the heat the lining contains.
5. The drawing slides aside; on Products & Services the matching service cards appear.
*Tech:* inline SVG + one scroll listener writing a `--progress` CSS variable (same pattern as the
About timeline). No Three.js, no new library. Mobile: non-pinned, the steps play one after another
as you scroll; hotspots are tappable. Reduced motion: the final labelled diagram, static.
*Needs from Refratech:* **technical check of the layer order/labels** by an engineer (we must not
publish an inaccurate cross-section).

### B. "Heat sweep" over material photos — from Zajno clip 2
A warm radial glow travels once across the photo when it enters the viewport (and on hover).
*Where:* Products & Services split hero halves, the Ceramic Fiber / Refractory Concrete / Brickwork
cards (Home "Our Solutions" + Services grid), Industries field photos.
*Tech:* CSS only (`radial-gradient` layer, `mix-blend-mode: screen`, keyframes). ~30 lines.

### C. Hero upgrades — from Tandel + GUDRIX
- Headline **line-mask reveal** (words slide up from behind a mask), accent word "Refratech" glows in last.
- Thin **vertical grid lines draw in** over the hero photo (engineering feel).
- **Proof ticker** on the right: cycles through existing proof — ISO 9001 · 14001 · 45001 · 50001,
  317+ Projects Completed, 99% Client Satisfaction — with a red **progress underline synced to the
  photo slider**.
- **Pinned red CTA in the header** on every page. Text must be existing wording: **"Contact Us"**
  (exists in EN/FR/AR). ⚠ "Demander un diagnostic" from your note is **not on the live site** —
  needs your approval + EN/AR versions before use.

### D. Business figures — from tubik's "chart draws beside the object"
Add a thin line that **draws through the tops of the bars** after they grow, and the growth labels
tick in one by one. (Bars, labels and data unchanged.)

### E. Projects & Events — from Tandel's project carousel
- **Smooth re-arrangement when filtering** (cards glide to their new positions instead of
  re-appearing — FLIP technique).
- Optional: a "featured projects" strip with prev/next arrows on Home, using existing project data.

### F. Materials swatch fan — from Zajno clip 4 (optional, lower priority)
Products & Services: photos of the 3 materials fanned like sample cards; scrolling spreads them,
tapping one opens its service details.

### G. Site-wide polish — from shangtaitech + Tandel
- Section titles: **mask reveal** instead of plain fade.
- Photos: **clip-path wipe** reveal (opens from bottom) instead of fade.
- Keep stagger to 3 delay tiers max (calm, readable).

### Not recommended
WebGL / Three.js 3D models (no 3D assets, heavy on mobile), smooth-scroll hijacking (Lenis) — hurts
accessibility and the sticky bars, pastel/futuristic styling, cycling words that would need new text.

---

## 4. Suggested order

1. ✅ **C – Hero upgrades + header CTA** — built 2026-10-21 (word-mask headline + accent glow, drawing grid lines with a moving red marker, proof ticker synced to the slider (desktop ≥1024px), dots moved under the CTAs, pinned red "Contact Us" button on every page).
2. ✅ **B – Heat sweep** — built 2026-10-21 on Home solution cards, Products & Services (split hero, product photo, 9 service cards) and Industries photos; plays once on scroll-in (neighbours staggered 0.18 s), replays on hover, follows reading direction in Arabic, off with reduced motion, skipped on placeholder images.
3. ✅ **A – Lining cutaway** — built 2026-10-21 on Home (between partner logos and Business figures). ⚠ **Layer order pending engineering review**: edit `LAYERS` at the top of `assets/js/cutaway.js`. QA: add `?cutaway-debug` to the URL and call `__cw(0..1)` in the console to show any chapter.
4. ✅ **D, G** polish · **E** filter transitions — built 2026-10-21: chart trend line + dots (draws after the bars), heading mask reveals with underline sweep, photo wipe reveals (About, Industries, Products), FLIP filtering on Projects and Events (`assets/js/flip.js`). **F** (swatch fan) still optional.
