/* ==========================================================================
   HOME — "Inside the lining" scroll cutaway
   Inspired by tubik (pinned object + scroll chapters), Zajno (hot core) and the
   Tandel exploded diagram. Pure SVG + one scroll listener, no library.

   Scroll chapters (desktop, pinned):
     0  shaded illustration of a rotary kiln fades in           → caption 0
     1  zoom into the kiln wall → isometric block of the lining
     2  the lining separates into its layers (exploded view)     → captions 1–3
        one layer at a time is highlighted with its label
     3  layers close again, the hot face glows: the heat stays in → caption 4
   Phones / reduced motion: no pinning, the final labelled diagram is shown
   with every caption listed underneath.
   ========================================================================== */
/* Next.js port: the original IIFE is wrapped in startCutaway(root, translate),
   called by <Cutaway> on mount; it returns a cleanup. The drawing and the
   scroll chapters are unchanged; diagram labels go through the page translator. */
export function startCutaway(root, tr = s => s) {
  if (!root) return undefined;

  /* ------------------------------------------------------------------------
     LAYER ORDER — ⚠ PENDING ENGINEERING REVIEW BY REFRATECH ⚠
     Listed from the OUTSIDE (steel shell) to the INSIDE (hot face).
     label  : text shown on the diagram (must exist on the site → translated)
     step   : caption shown while this layer is highlighted (index in the <ol>)
     t      : drawn thickness (proportions only, not to scale)
     ------------------------------------------------------------------------ */
  const LAYERS = [
    { key: "shell",    label: null,                   step: null, t: 12, fill: "url(#cw-steel)" },
    { key: "fiber",    label: "Ceramic Fiber",        step: 1,    t: 44, fill: "url(#cw-fiber)" },
    { key: "concrete", label: "Refractory Concrete",  step: 2,    t: 58, fill: "url(#cw-concrete)" },
    { key: "brick",    label: "Refractory Brickwork", step: 3,    t: 70, fill: "url(#cw-brick)" },
  ];

  /* ---------- helpers ---------- */
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.append(n);
    return n;
  };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - t, 3);
  const VB_W = 1000, VB_H = 700;

  /* Isometric projection of the wall block */
  const C = Math.cos(Math.PI / 6), S = 0.5;
  const ISO = { cx: 470, cy: 360, W: 250, H: 280 };          // W = depth along y, H = height along z
  const P = (x, y, z) => [ISO.cx + (x - y) * C, ISO.cy + (x + y) * S - z];
  const pts = arr => arr.map(p => P(...p).map(n => n.toFixed(1)).join(",")).join(" ");

  /* ---------- build the SVG ---------- */
  const stage = root.querySelector(".cutaway__stage");
  const labelsBox = root.querySelector(".cutaway__labels");
  const svg = el("svg", { viewBox: `0 0 ${VB_W} ${VB_H}`, class: "cutaway__svg", "aria-hidden": "true", focusable: "false" });
  stage.prepend(svg);

  // patterns & gradients. Patterns are skewed onto the iso cross-section face.
  const defs = el("defs", {}, svg);
  const skew = `matrix(${C} ${S} 0 1 0 0)`;
  defs.innerHTML = `
    <linearGradient id="cw-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b616b"/><stop offset="1" stop-color="#2c3037"/></linearGradient>
    <pattern id="cw-fiber" width="24" height="12" patternUnits="userSpaceOnUse" patternTransform="${skew}">
      <rect width="24" height="12" fill="#d9d2c3"/><path d="M0 6 Q6 1 12 6 T24 6" fill="none" stroke="#b8ad98" stroke-width="1.2"/></pattern>
    <pattern id="cw-concrete" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="${skew}">
      <rect width="18" height="18" fill="#8b8d93"/><circle cx="4" cy="5" r="1.4" fill="#6c6e74"/><circle cx="13" cy="11" r="1.1" fill="#a6a8ad"/><circle cx="8" cy="15" r="0.9" fill="#5f6166"/></pattern>
    <pattern id="cw-brick" width="36" height="36" patternUnits="userSpaceOnUse" patternTransform="${skew}">
      <rect width="36" height="36" fill="#9c3b2a"/><path d="M0 0H36M0 18H36M0 0V18M18 18V36" stroke="#e7b3a2" stroke-opacity=".55" stroke-width="1.6"/></pattern>
    <linearGradient id="cw-hot" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffcf6b"/><stop offset=".55" stop-color="#ff7a2e"/><stop offset="1" stop-color="#ed1c2e"/></linearGradient>
    <radialGradient id="cw-flame" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe2a0"/><stop offset=".45" stop-color="#ff8a3d" stop-opacity=".8"/><stop offset="1" stop-color="#ed1c2e" stop-opacity="0"/></radialGradient>
    <filter id="cw-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>`;

  /* ---- Chapter 0: rotary kiln, shaded realistic illustration (side view, slight tilt) ----
     Same geometry as the old line drawing: shell x 100–880, y 262–398, so the
     zoom into FOCUS still lands on the kiln wall. */
  defs.insertAdjacentHTML("beforeend", `
    <linearGradient id="k-shell" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1c1f24"/><stop offset=".12" stop-color="#5d636c"/><stop offset=".24" stop-color="#c6ccd3"/>
      <stop offset=".32" stop-color="#8d939c"/><stop offset=".6" stop-color="#4a4f57"/><stop offset=".86" stop-color="#26292e"/><stop offset="1" stop-color="#121417"/></linearGradient>
    <linearGradient id="k-heat" x1="0" y1="0" x2="1" y2="0">
      <stop offset=".45" stop-color="#7a3a1c" stop-opacity="0"/><stop offset=".85" stop-color="#7a3a1c" stop-opacity=".35"/><stop offset="1" stop-color="#5a2410" stop-opacity=".55"/></linearGradient>
    <linearGradient id="k-ring" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2a2d32"/><stop offset=".2" stop-color="#9aa0a8"/><stop offset=".28" stop-color="#eef1f4"/>
      <stop offset=".38" stop-color="#a4aab2"/><stop offset=".7" stop-color="#4b5058"/><stop offset="1" stop-color="#17191c"/></linearGradient>
    <linearGradient id="k-ring-side" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
    <pattern id="k-teeth" width="6" height="5" patternUnits="userSpaceOnUse"><rect width="6" height="2.2" fill="#0d0f11" fill-opacity=".55"/></pattern>
    <radialGradient id="k-roller" cx=".38" cy=".35" r=".7">
      <stop offset="0" stop-color="#b9bec4"/><stop offset=".45" stop-color="#6e747c"/><stop offset=".85" stop-color="#33373d"/><stop offset="1" stop-color="#1a1c20"/></radialGradient>
    <linearGradient id="k-concrete" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#55575c"/><stop offset=".35" stop-color="#8a8c91"/><stop offset=".7" stop-color="#6d6f74"/><stop offset="1" stop-color="#3f4145"/></linearGradient>
    <pattern id="k-grain" width="23" height="19" patternUnits="userSpaceOnUse">
      <circle cx="4" cy="5" r=".9" fill="#2b2c2f" fill-opacity=".5"/><circle cx="15" cy="12" r="1.2" fill="#c2c4c8" fill-opacity=".25"/>
      <circle cx="9" cy="16" r=".7" fill="#1f2023" fill-opacity=".45"/><circle cx="20" cy="3" r=".6" fill="#d0d2d6" fill-opacity=".3"/></pattern>
    <linearGradient id="k-housing" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#2b2f35"/><stop offset=".4" stop-color="#5e646d"/><stop offset=".55" stop-color="#737a83"/><stop offset="1" stop-color="#23262b"/></linearGradient>
    <linearGradient id="k-pipe" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3a3e44"/><stop offset=".3" stop-color="#d4d8dd"/><stop offset=".55" stop-color="#7d838b"/><stop offset="1" stop-color="#1d2024"/></linearGradient>
    <radialGradient id="k-floor" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#2c2e33"/><stop offset=".6" stop-color="#1a1b1e" stop-opacity=".7"/><stop offset="1" stop-color="#0a0a0b" stop-opacity="0"/></radialGradient>
    <radialGradient id="k-glow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#ffd27a"/><stop offset=".35" stop-color="#ff7a2e" stop-opacity=".75"/><stop offset="1" stop-color="#ed1c2e" stop-opacity="0"/></radialGradient>
    <filter id="k-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>`);

  const kiln = el("g", { class: "cw-kiln" }, svg);
  const kilnTilt = el("g", { transform: "rotate(-3 500 330)" }, kiln);
  const piers = [240, 520, 770];
  const seams = [];
  for (let x = 150; x < 880; x += 62) if (!piers.concat(404).some(t => Math.abs(t - x) < 30)) seams.push(x);
  const concrete = d => `<path d="${d}" fill="url(#k-concrete)"/><path d="${d}" fill="url(#k-grain)"/>`;
  kilnTilt.innerHTML = `
    <ellipse cx="500" cy="584" rx="560" ry="46" fill="url(#k-floor)"/>
    <ellipse cx="500" cy="578" rx="470" ry="12" fill="#000" opacity=".55" filter="url(#k-soft)"/>

    ${piers.map(x => `
      ${concrete(`M${x - 50} 464 L${x - 62} 572 H${x + 62} L${x + 50} 464 Z`)}
      <rect x="${x - 58}" y="456" width="116" height="11" rx="2" fill="#9a9ca1"/>
      <rect x="${x - 58}" y="465" width="116" height="3" fill="#000" opacity=".35"/>
      <rect x="${x - 52}" y="440" width="104" height="18" rx="3" fill="#2f3339"/>
      <rect x="${x - 52}" y="440" width="104" height="4" rx="2" fill="#6a7079"/>
      <circle cx="${x - 20}" cy="436" r="18" fill="url(#k-roller)"/><circle cx="${x - 20}" cy="436" r="5" fill="#2a2d32" stroke="#4d525a"/>
      <circle cx="${x + 20}" cy="436" r="18" fill="url(#k-roller)"/><circle cx="${x + 20}" cy="436" r="5" fill="#2a2d32" stroke="#4d525a"/>`).join("")}

    ${concrete("M300 498 H428 L436 572 H292 Z")}
    <rect x="296" y="486" width="136" height="13" rx="2" fill="#9a9ca1"/>
    <rect x="304" y="455" width="58" height="30" rx="9" fill="url(#k-pipe)"/>
    <path d="M312 455 V485 M320 455 V485 M328 455 V485" stroke="#000" stroke-opacity=".3" stroke-width="2"/>
    <rect x="362" y="447" width="56" height="39" rx="4" fill="#3b4048"/><rect x="362" y="447" width="56" height="6" rx="3" fill="#7a818b"/>
    <circle cx="404" cy="436" r="13" fill="url(#k-roller)"/>

    <rect x="44" y="40" width="44" height="140" fill="url(#k-housing)"/>
    <path d="M44 72 H88 M44 112 H88 M44 152 H88" stroke="#000" stroke-opacity=".35" stroke-width="2"/>
    <rect x="20" y="170" width="88" height="268" rx="3" fill="url(#k-housing)"/>
    <path d="M20 230 H108 M20 380 H108" stroke="#000" stroke-opacity=".35" stroke-width="2"/>
    <rect x="34" y="250" width="30" height="40" rx="2" fill="#1b1e22" stroke="#6a707a" stroke-width="1.5"/>
    <path d="M-10 206 L62 262 L74 248 L2 192 Z" fill="url(#k-pipe)"/>
    <rect x="16" y="434" width="96" height="14" fill="#9a9ca1"/>
    ${concrete("M20 448 L14 572 H118 L112 448 Z")}

    <rect x="100" y="262" width="780" height="136" fill="url(#k-shell)"/>
    <rect x="100" y="262" width="780" height="136" fill="url(#k-heat)"/>
    ${seams.map(x => `<path d="M${x} 262 V398" stroke="#000" stroke-opacity=".4" stroke-width="1.6"/><path d="M${x + 2} 262 V398" stroke="#fff" stroke-opacity=".09"/>`).join("")}
    <rect x="100" y="262" width="780" height="2" fill="#fff" opacity=".12"/>
    <rect x="96" y="254" width="14" height="152" rx="3" fill="#2a2e34"/>

    ${piers.map(x => `
      <rect x="${x - 26}" y="260" width="52" height="140" fill="#000" opacity=".28"/>
      <rect x="${x - 17}" y="246" width="34" height="168" rx="5" fill="url(#k-ring)"/>
      <rect x="${x - 17}" y="246" width="34" height="168" rx="5" fill="url(#k-ring-side)"/>
      <path d="M${x - 17} 252 H${x + 17} M${x - 17} 408 H${x + 17}" stroke="#000" stroke-opacity=".35"/>`).join("")}

    <rect x="384" y="258" width="40" height="144" fill="#000" opacity=".3"/>
    <rect x="390" y="234" width="28" height="192" rx="3" fill="url(#k-ring)"/>
    <rect x="390" y="234" width="28" height="192" rx="3" fill="url(#k-teeth)"/>
    <rect x="390" y="234" width="28" height="192" rx="3" fill="url(#k-ring-side)"/>

    <ellipse cx="884" cy="330" rx="26" ry="70" fill="url(#k-glow)" class="cw-flame"/>
    <rect x="884" y="222" width="82" height="216" rx="4" fill="url(#k-housing)"/>
    <path d="M884 262 H966 M884 398 H966" stroke="#000" stroke-opacity=".35" stroke-width="2"/>
    <rect x="900" y="282" width="36" height="34" rx="3" fill="#1b1e22" stroke="#6a707a" stroke-width="1.5"/>
    <rect x="930" y="322" width="80" height="16" rx="3" fill="url(#k-pipe)"/>
    <rect x="958" y="314" width="10" height="32" rx="2" fill="#4a5058"/>
    <rect x="878" y="434" width="94" height="14" fill="#9a9ca1"/>
    ${concrete("M884 448 L878 572 H978 L970 448 Z")}`;
  // focus ring: where we "cut" the wall
  const FOCUS = { x: 640, y: 262 };
  el("circle", { cx: FOCUS.x, cy: FOCUS.y, r: 34, class: "cw-focus" }, kilnTilt);

  /* ---- Chapters 1–3: isometric wall block ---- */
  const wall = el("g", { class: "cw-wall" }, svg);
  const glow = el("polygon", { class: "cw-glow", fill: "#ff7a2e", filter: "url(#cw-blur)" }, wall);
  const layerEls = LAYERS.map(L => {
    const g = el("g", { class: `cw-layer cw-layer--${L.key}` }, wall);
    return {
      L, g,
      top:   el("polygon", { class: "cw-face cw-face--top" }, g),
      side:  el("polygon", { class: "cw-face cw-face--side", fill: L.fill }, g),   // cross-section face (+y)
      front: el("polygon", { class: "cw-face cw-face--front" }, g),               // broad face (+x)
    };
  });
  const hot = el("polygon", { class: "cw-hot", fill: "url(#cw-hot)" }, wall);
  const leaders = el("g", { class: "cw-leaders" }, svg);

  // HTML labels (translated by i18n.js, readable by screen readers via the captions)
  const labelEls = layerEls.filter(o => o.L.label).map(o => {
    const div = document.createElement("div");
    div.className = "cut-label"; div.dataset.layer = o.L.key; div.setAttribute("aria-hidden", "true");
    div.innerHTML = `<span class="cut-label__dot"></span><span class="cut-label__text"></span>`;
    div.querySelector(".cut-label__text").textContent = tr(o.L.label);
    labelsBox.append(div);
    const ln = el("line", { class: "cw-leader" }, leaders);
    const dot = el("circle", { r: 6, class: "cw-hotspot" }, leaders);
    return { o, div, ln, dot };
  });

  const steps = [...root.querySelectorAll(".cut-step")];
  const dots = [...root.querySelectorAll(".cutaway__dots i")];

  /* ---------- render one frame for scroll progress p (0..1) ---------- */
  const GAP = 78;          // max distance between layers when exploded
  const LABEL_LIFT = [118, 86, 54];        // label height above each layer (staggered so they never overlap)
  let lastStep = -1;

  /* Phone static mode renders a TIGHTER canvas: the exploded wall is cropped
     to its own bounds so the same 1000-unit drawing fills much more of a
     390px screen (labels are re-tracked against the crop on the fly). */
  const STAT_BOX = { x: 210, y: 0, w: 620, h: 740 };
  const box = { w: VB_W, h: VB_H };

  const render = (p, staticMode = false) => {
    const draw    = staticMode ? 1 : ease(clamp(p / 0.16));
    const zoom    = staticMode ? 1 : ease(clamp((p - 0.18) / 0.14));
    const open    = staticMode ? 1 : ease(clamp((p - 0.33) / 0.12));
    const close   = staticMode ? 0 : ease(clamp((p - 0.84) / 0.12));
    const explode = open * (1 - 0.85 * close);
    const step = staticMode ? -1 : p < 0.36 ? 0 : p < 0.52 ? 1 : p < 0.66 ? 2 : p < 0.82 ? 3 : 4;
    const gap   = staticMode ? 42 : (window.innerWidth <= 767 ? 60 : GAP);
                        // tighter spread on phones: labels stay inside a 390px screen
    if (staticMode) { box.w = STAT_BOX.w; box.h = STAT_BOX.h; svg.setAttribute("viewBox", `${STAT_BOX.x} ${STAT_BOX.y} ${STAT_BOX.w} ${STAT_BOX.h}`); }
    else { box.w = VB_W; box.h = VB_H; svg.setAttribute("viewBox", `0 0 ${VB_W} ${VB_H}`); }

    // kiln: draw lines, then zoom into the focus ring and fade out
    root.style.setProperty("--cw-draw", draw.toFixed(3));
    const k = 1 + zoom * 5;
    kiln.setAttribute("transform", `translate(${FOCUS.x} ${FOCUS.y}) scale(${k}) translate(${-FOCUS.x} ${-FOCUS.y})`);
    kiln.style.opacity = staticMode ? 0 : (draw * (1 - clamp(zoom * 1.6))).toFixed(3);   // fades in, then out while zooming

    // wall block: fades/scales in, then separates
    const ws = 0.75 + 0.25 * zoom;
    wall.setAttribute("transform", `translate(${ISO.cx} ${ISO.cy}) scale(${ws}) translate(${-ISO.cx} ${-ISO.cy})`);
    wall.style.opacity = clamp(zoom * 1.4 - 0.2).toFixed(3);

    let x = 0;
    const centers = [];
    layerEls.forEach((o, i) => {
      const x0 = x + i * gap * explode, x1 = x0 + o.L.t;
      const { W, H } = ISO;
      o.top.setAttribute("points", pts([[x0, 0, H], [x1, 0, H], [x1, W, H], [x0, W, H]]));
      o.side.setAttribute("points", pts([[x0, W, 0], [x1, W, 0], [x1, W, H], [x0, W, H]]));
      o.front.setAttribute("points", pts([[x1, 0, 0], [x1, W, 0], [x1, W, H], [x1, 0, H]]));
      const active = step >= 1 && step <= 3 ? o.L.step === step : true;
      o.g.classList.toggle("is-active", step >= 1 && step <= 3 && o.L.step === step);
      o.g.classList.toggle("is-dim", !active && step >= 1 && step <= 3);
      centers.push({ o, x: (x0 + x1) / 2, x1 });
      x += o.L.t;
    });
    // hot face: thin glowing plane right in front of the last layer
    const last = centers[centers.length - 1];
    const hx = last.x1 + 3 + 14 * explode;
    const hotPts = pts([[hx, 0, 0], [hx, ISO.W, 0], [hx, ISO.W, ISO.H], [hx, 0, ISO.H]]);
    hot.setAttribute("points", hotPts);
    glow.setAttribute("points", pts([[hx + 30, -20, -20], [hx + 30, ISO.W + 20, -20], [hx + 30, ISO.W + 20, ISO.H + 20], [hx + 30, -20, ISO.H + 20]]));
    const heat = staticMode ? 0.8 : clamp(0.35 + 0.65 * clamp((p - 0.82) / 0.1));
    root.style.setProperty("--cw-heat", heat.toFixed(3));

    // labels + leader lines (appear once the layers are apart)
    const showLabels = staticMode ? 1 : clamp((explode - 0.35) / 0.4);
    const lift = staticMode ? [96, 76, 56] : LABEL_LIFT;   // tighter stagger in the phone crop
    labelEls.forEach((l, i) => {
      const c = centers.find(cc => cc.o === l.o);
      const [ax, ay] = P(c.x, ISO.W * 0.5, ISO.H);
      const ly = ay - lift[i] * (0.6 + 0.4 * explode);
      l.ln.setAttribute("x1", ax); l.ln.setAttribute("y1", ay); l.ln.setAttribute("x2", ax); l.ln.setAttribute("y2", ly);
      l.dot.setAttribute("cx", ax); l.dot.setAttribute("cy", ay);
      const isActive = step >= 1 && step <= 3 ? l.o.L.step === step : true;
      const vis = showLabels * (isActive || staticMode || step === 4 ? 1 : 0.35);
      l.ln.style.opacity = l.dot.style.opacity = l.div.style.opacity = vis.toFixed(3);
      l.div.classList.toggle("is-active", step >= 1 && step <= 3 && isActive);
      // position HTML label in % of the stage (the stage keeps the viewBox ratio,
      // relative to the cropped box in static mode)
      l.div.style.left = ((ax - (staticMode ? STAT_BOX.x : 0)) / box.w * 100).toFixed(2) + "%";
      l.div.style.top = ((ly - (staticMode ? STAT_BOX.y : 0)) / box.h * 100).toFixed(2) + "%";
    });

    // captions + progress dots
    if (!staticMode && step !== lastStep) {
      steps.forEach((s, i) => s.classList.toggle("is-active", i === step));
      dots.forEach((d, i) => d.classList.toggle("is-active", i <= step));
      lastStep = step;
    }
    root.style.setProperty("--cw-progress", p.toFixed(3));
  };

  /* ---------- mode: pinned scroll story vs. static diagram ---------- */
  /* reduced motion only: phones keep the pinned animation */
  const mqStatic = window.matchMedia("(prefers-reduced-motion: reduce)");
  let ticking = false, inView = false;

  const progress = () => {
    const r = root.getBoundingClientRect();
    const sticky = root.querySelector(".cutaway__sticky");
    const travel = r.height - sticky.offsetHeight;
    return travel > 0 ? clamp(-r.top / travel) : 0;
  };
  const frame = () => { ticking = false; if (mqStatic.matches) return; render(progress()); };
  /* never render the animated story while the phone/reduced-motion static
     diagram is active: an eager IntersectionObserver used to overwrite the
     static render with frame 0 → an empty white stage */
  const onScroll = () => { if (inView && !ticking && !mqStatic.matches) { ticking = true; requestAnimationFrame(frame); } };

  const setup = () => {
    const isStatic = mqStatic.matches;
    root.classList.toggle("is-static", isStatic);
    if (isStatic) { render(1, true); return; }
    render(progress());
  };
  const io = new IntersectionObserver(e => { inView = e[0].isIntersecting; if (inView) onScroll(); }, { rootMargin: "100px 0px" });
  io.observe(root);
  const onWin = () => { if (!mqStatic.matches) onScroll(); };
  window.addEventListener("scroll", onWin, { passive: true });
  window.addEventListener("resize", onWin);
  mqStatic.addEventListener("change", setup);
  setup();

  // ?cutaway-debug → window.__cw(p, static?) renders any chapter directly (QA / design review)
  if (/[?&]cutaway-debug/.test(location.search)) window.__cw = (p, s) => render(p, s);

  /* Next.js port: undo everything on unmount (client navigation / Strict Mode) */
  return () => {
    io.disconnect();
    window.removeEventListener("scroll", onWin);
    window.removeEventListener("resize", onWin);
    mqStatic.removeEventListener("change", setup);
    svg.remove(); labelEls.forEach(l => l.div.remove());
  };
}
