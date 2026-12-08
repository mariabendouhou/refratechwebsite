/* ==========================================================================
   HERO — CINEMATIC FURNACE IGNITION (vanilla JS, no dependencies)

   Layers inside .hero (all behind the copy, above the photo + dark gradient):
     1. #hero-fire      WebGL: flames rising from the furnace, heat haze over the
                        furnace mouth, the dark "atmosphere" veil of phase 1.
                        (Optional: a transparent fire video, see CONFIG.video.)
     2. .hero__glow     CSS: orange furnace light (radial gradients, opacity only).
     3. .hero__sparks   Canvas 2D: sparks + floating embers.
   The engineer is masked out of every layer (polygon in photo coordinates), the
   copy is protected (fire/sparks fade under .hero__content).

   One requestAnimationFrame clock drives everything (the "timeline" below):
     0–500 ms      atmosphere: dark veil, soft glow
     500–1500 ms   ignition: flames start, first sparks
     1500–2200 ms  expansion: full flames, spark burst, heat haze
     2200–3000 ms  hero copy + industry cards revealed (CSS, html.hero-intro-out)
     0–3000 ms     corner fire: big flames in the bottom-left/right corners (intro only)
     3000 ms →     ambient: calmer flames, a few sparks, soft glow (30 fps)

   The entrance plays once per browser session (sessionStorage "rt-hero-intro");
   afterwards the hero starts directly in the ambient state. The decision is made
   in the inline <head> script of index.html (adds html.hero-intro before paint).
   prefers-reduced-motion: no animation at all, a static glow only.
   Debug / tuning: add ?fire-debug to the URL → window.__heroFire (replay(), CONFIG).
   ========================================================================== */
/* Next.js port: the original IIFE is wrapped in startHeroFire(heroEl), called
   by <HeroFire> on mount; it returns a cleanup for client-side navigation.
   The engine itself (CONFIG, SCENES, shaders, timeline) is unchanged. Early
   exits (reduced motion, no WebGL…) return undefined. */
export function startHeroFire(heroEl) {
  "use strict";

  /* ------------------------------------------------------------------------
     CONFIG — everything you may want to tune lives here
     ------------------------------------------------------------------------ */
  const CONFIG = {
    // Phase boundaries in ms (see header). speed > 1 = faster entrance.
    timeline: { atmosphere: 500, ignition: 1500, expansion: 2200, reveal: 2200, settle: 3000 },
    speed: 1,
    veil: 0.5,                       // phase-1 darkness (0 = none, 1 = black)
    // Corner fire: big flames rising from the bottom-left and bottom-right corners,
    // INTRO ONLY (grow in, hold, die out by timeline.settle). height = share of the hero height,
    // width = share of the hero width covered from each side.
    corner: { enabled: true, strength: 1.0, height: 0.62, width: 0.30,
              smoke: 0.45,                                   // dark smoke above the flames (0 = none)
              sparksPerSecond: { desktop: 70, mobile: 30 }, maxSparks: { desktop: 120, mobile: 50 },
              embersPerSecond: { desktop: 18, mobile: 8 },   // slow floating embers
              bokeh: { desktop: 8, mobile: 3 } },            // large out-of-focus embers (max on screen)
    ambientAfterIntro: true,         // false = every layer fades out after the intro
    furnace: false,                  // false = no centre furnace flame/glow/haze/sparks (photo has no furnace), corner intro only
    // Intensities: peak = end of expansion, ambient = continuous state afterwards.
    peak:    { fire: 1.0,  glow: 1.0,  haze: 1.0, sparks: 1.0,  embers: 1.0 },
    ambient: { fire: 0.6,  glow: 0.55, haze: 0.5, sparks: 0.16, embers: 0.45 },
    fireBrightness: 1.0,             // global multiplier of the WebGL flames
    sparksPerSecond: { desktop: 150, mobile: 60 },   // at intensity 1
    embersPerSecond: { desktop: 12,  mobile: 5 },
    maxSparks: { desktop: 160, mobile: 60 },
    maxEmbers: { desktop: 40,  mobile: 16 },
    burst: { desktop: 55, mobile: 22 },              // one-off spark burst at expansion
    glScale: { desktop: 1, mobile: 0.6 },            // WebGL resolution (× CSS px)
    hazeOnMobile: false,
    ambientFps: 30,                  // frame cap once the entrance is over
    // Optional transparent fire video laid over the main furnace flame. When it
    // plays, it replaces the procedural main flame. Leave empty to use WebGL only.
    // Safari needs HEVC-with-alpha (.mov), Chrome/Firefox/Edge VP9-alpha (.webm).
    video: {
      sources: [ /* { src: "assets/video/hero-fire.mov", type: 'video/mp4; codecs="hvc1"' },
                    { src: "assets/video/hero-fire.webm", type: "video/webm" } */ ],
      blend: "screen",               // "screen" also works for fire shot on black
    },
  };

  /* ------------------------------------------------------------------------
     SCENES — positions in PHOTO coordinates (0–1 of the image), one per photo
     (the <picture> switches to furnace-phone.webp at ≤760px).
     emitters: flame base x0→x1 at height y, flame height h (× image height), i = strength
     ------------------------------------------------------------------------ */
  const SCENES = {
    desktop: {                       // furnace.webp / furnace-1100.webp (1671 × 941)
      emitters: [
        { x0: 0.495, x1: 0.650, y: 0.705, h: 0.26, i: 1.0  },   // furnace basin
        { x0: 0.570, x1: 0.700, y: 0.640, h: 0.36, i: 0.38 },   // molten pour column
        { x0: 0.470, x1: 0.540, y: 0.730, h: 0.10, i: 0.45 },   // small lip flame
      ],
      glow:   { x: 0.60, y: 0.60, r: 0.30 },
      haze:   { x0: 0.47, x1: 0.70, y0: 0.24, y1: 0.70 },
      sparks: { x0: 0.53, x1: 0.67, y0: 0.46, y1: 0.70 },
      floor:  { x0: 0.38, x1: 0.62, y0: 0.80, y1: 0.93 },
      center: { x0: 0.42, x1: 0.58, y0: 0.30, y1: 0.62 },
      person: [[0.796,0.212],[0.852,0.238],[0.868,0.352],[0.864,0.442],[0.958,0.525],[1.0,0.575],[1.0,1.0],
               [0.582,1.0],[0.585,0.848],[0.606,0.676],[0.655,0.526],[0.745,0.466],[0.738,0.40],[0.726,0.364],[0.748,0.26]],
    },
    phone: {                         // furnace-phone.webp (720 × 900)
      emitters: [
        { x0: -0.03, x1: 0.27, y: 0.715, h: 0.22, i: 1.0  },
        { x0: 0.050, x1: 0.330, y: 0.620, h: 0.30, i: 0.38 },
        { x0: 0, x1: 0, y: 0, h: 0, i: 0 },
      ],
      glow:   { x: 0.18, y: 0.55, r: 0.45 },
      haze:   { x0: 0.0, x1: 0.36, y0: 0.30, y1: 0.70 },
      sparks: { x0: 0.04, x1: 0.30, y0: 0.42, y1: 0.66 },
      floor:  { x0: 0.0, x1: 0.15, y0: 0.88, y1: 0.98 },
      center: { x0: 0.10, x1: 0.35, y0: 0.20, y1: 0.45 },
      person: [[0.597,0.212],[0.700,0.230],[0.752,0.348],[0.726,0.440],[0.890,0.515],[1.0,0.60],[1.0,1.0],
               [0.135,1.0],[0.136,0.85],[0.205,0.678],[0.330,0.548],[0.490,0.452],[0.470,0.40],[0.448,0.362],[0.500,0.25]],
    },
  };

  const root = document.documentElement;
  const hero = heroEl;
  const glCanvas = hero && hero.querySelector("#hero-fire");
  const glowEl = hero && hero.querySelector(".hero__glow");
  const pCanvas = hero && hero.querySelector(".hero__sparks");
  const img = hero && hero.querySelector(".hero__media img");
  const content = hero && hero.querySelector(".hero__content");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const intro = root.classList.contains("hero-intro");

  /* ---------- content reveal (phase 4) — always runs, even if effects fail ---------- */
  let revealed = !intro;
  const reveal = () => {
    if (revealed) return;
    revealed = true;
    root.classList.add("hero-intro-out");
    root.classList.remove("hero-intro");
    setTimeout(() => root.classList.remove("hero-intro-out"), 1600);
  };
  const revealNow = () => { reveal(); root.classList.remove("hero-intro-out"); offSkip(); };
  let offSkip = () => {};
  if (intro) {
    try { sessionStorage.setItem("rt-hero-intro", "1"); } catch (e) { /* private mode */ }
    // Never hold the content back: any interaction shows it at once.
    const skip = () => { reveal(); off(); };
    const evs = ["pointerdown", "keydown", "wheel", "touchstart"];
    const off = () => evs.forEach(ev => window.removeEventListener(ev, skip));
    evs.forEach(ev => window.addEventListener(ev, skip, { passive: true, once: true }));
    offSkip = off;
    if (window.scrollY > window.innerHeight * 0.5) reveal();   // reload mid-page
  }

  if (!hero || !img) { reveal(); return; }
  if (reduceMotion) {                                         // static fallback
    reveal();
    glCanvas?.remove(); pCanvas?.remove();
    if (glowEl) glowEl.classList.add("is-static");
    return;
  }

  /* ---------- helpers ---------- */
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const smooth = t => t * t * (3 - 2 * t);
  const T = CONFIG.timeline, A = CONFIG.ambient, P = CONFIG.peak;
  // keyframe tracks [ms, value] — eased between keys, last value held
  const TRACKS = {
    veil:   [[0, CONFIG.veil], [T.atmosphere, CONFIG.veil], [T.expansion, 0]],
    lift:   [[0, 0], [T.atmosphere, 0.25], [T.ignition, 0.85], [T.expansion, 1]],
    glow:   [[0, 0], [T.atmosphere, 0.35], [T.ignition, 0.75], [T.expansion, P.glow], [T.settle, A.glow]],
    fire:   [[0, 0], [T.atmosphere, 0], [T.ignition, 0.7], [T.expansion, P.fire], [T.settle, A.fire]],
    grow:   [[0, 0.3], [T.atmosphere, 0.3], [T.ignition, 0.7], [T.expansion, 1], [T.settle, 0.85]],
    haze:   [[0, 0], [T.ignition, 0.25], [T.expansion, P.haze], [T.settle, A.haze]],
    sparks: [[0, 0], [T.atmosphere, 0], [T.ignition, 0.5], [T.expansion, P.sparks], [T.settle, A.sparks]],
    embers: [[0, 0], [T.atmosphere, 0.25], [T.expansion, P.embers], [T.settle, A.embers]],
    corner: [[0, 0], [150, 0.15], [900, 1], [T.expansion, 1], [T.settle, 0]],
  };
  if (!CONFIG.ambientAfterIntro)                 // fade every layer to 0 at the end of the intro
    ["glow", "fire", "haze", "sparks", "embers"].forEach(k => { const t = TRACKS[k]; t[t.length - 1] = [T.settle + 600, 0]; });
  if (!CONFIG.corner.enabled) TRACKS.corner = [[0, 0]];
  if (!CONFIG.furnace) { ["glow", "fire", "haze", "sparks", "embers"].forEach(k => { TRACKS[k] = [[0, 0]]; }); CONFIG.burst = { desktop: 0, mobile: 0 }; }
  const track = (k, t) => {
    const keys = TRACKS[k];
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1] = keys[i];
      if (t <= t1) {
        const [t0, v0] = keys[i - 1];
        return v0 + (v1 - v0) * smooth((t - t0) / Math.max(1, t1 - t0));
      }
    }
    return keys[keys.length - 1][1];
  };
  // slow organic flicker (sum of incommensurate sines), ~±8 %
  const flicker = (ms, seed = 0) =>
    1 + 0.05 * Math.sin(ms * 0.0031 + seed) + 0.03 * Math.sin(ms * 0.0079 + seed * 2.1) + 0.02 * Math.sin(ms * 0.0173 + seed * 3.7);

  /* ---------- geometry: photo → hero CSS px (handles object-fit / position) ---------- */
  let W = 1, H = 1, mobile = false, scene = SCENES.desktop;
  const map = { x: 0, y: 0, w: 1, h: 1 };
  const MAX_TEXT = 8;
  let textRects = [];                          // tight boxes around each line of copy (hero CSS px)
  let overlay = null;                          // CSS gradient stops of .hero::before (for the shader)
  let personPath = null;

  const OVERLAYS = {                           // mirrors the hero ::before gradient (HERO in home-classes.ts)
    desktop: { hx: [0, 0.32, 0.58, 0.80], ha: [0.72, 0.52, 0.22, 0.02], vx: [0, 0.22, 0.70, 1], va: [0.30, 0, 0, 0.50] },
    tablet:  { hx: [0, 0.45, 0.75, 1.00], ha: [0.94, 0.82, 0.45, 0.25], vx: [0, 0.25, 0.65, 1], va: [0.40, 0, 0, 0.70] },
    phone:   { hx: [0, 0.33, 0.66, 1.00], ha: [0, 0, 0, 0],             vx: [0, 0.30, 0.60, 1], va: [0.55, 0.55, 0.85, 0.96] },
  };

  const px = (u, v) => [map.x + u * map.w, map.y + v * map.h];

  function layout() {
    const hr = hero.getBoundingClientRect();
    W = Math.max(1, Math.round(hr.width));
    H = Math.max(1, Math.round(hr.height));
    mobile = window.matchMedia("(max-width: 760px)").matches;
    scene = mobile ? SCENES.phone : SCENES.desktop;
    overlay = mobile ? OVERLAYS.phone : window.matchMedia("(max-width: 1100px)").matches ? OVERLAYS.tablet : OVERLAYS.desktop;

    // image box, then object-fit inside it
    const ir = img.getBoundingClientRect();
    const cs = getComputedStyle(img);
    let x = ir.left - hr.left, y = ir.top - hr.top, w = ir.width, h = ir.height;
    const nw = img.naturalWidth || (mobile ? 720 : 1671), nh = img.naturalHeight || (mobile ? 900 : 941);
    if (cs.objectFit === "cover" || cs.objectFit === "contain") {
      const s = cs.objectFit === "cover" ? Math.max(w / nw, h / nh) : Math.min(w / nw, h / nh);
      const pos = cs.objectPosition.split(" ").map(p => p.endsWith("%") ? parseFloat(p) / 100 : 0.5);
      const dw = nw * s, dh = nh * s;
      x += (w - dw) * (pos[0] ?? 0.5); y += (h - dh) * (pos[1] ?? 0.5); w = dw; h = dh;
    }
    Object.assign(map, { x, y, w, h });

    // the actual ink of each line (a Range hugs the text, block elements span the full width)
    textRects = [];
    if (content) {
      const tight = el => { const rg = document.createRange(); rg.selectNodeContents(el); return rg.getBoundingClientRect(); };
      [".hero__eyebrow", ".hero__line", ".hero__lead", ".hero-btn"].forEach(sel =>
        content.querySelectorAll(sel).forEach(el => {
          const c = sel === ".hero-btn" ? el.getBoundingClientRect() : tight(el);
          if (c.width && textRects.length < MAX_TEXT) textRects.push({ x0: c.left - hr.left, y0: c.top - hr.top, x1: c.right - hr.left, y1: c.bottom - hr.top });
        }));
    }
    personPath = new Path2D();
    scene.person.forEach(([u, v], i) => { const [a, b] = px(u, v); i ? personPath.lineTo(a, b) : personPath.moveTo(a, b); });
    personPath.closePath();

    if (glowEl) {
      const [gx, gy] = px(scene.glow.x, scene.glow.y);
      glowEl.style.setProperty("--glow-x", gx.toFixed(0) + "px");
      glowEl.style.setProperty("--glow-y", gy.toFixed(0) + "px");
      glowEl.style.setProperty("--glow-r", (scene.glow.r * map.w).toFixed(0) + "px");
      const [fx, fy] = px((scene.floor.x0 + scene.floor.x1) / 2, (scene.floor.y0 + scene.floor.y1) / 2);
      glowEl.style.setProperty("--floor-x", fx.toFixed(0) + "px");
      glowEl.style.setProperty("--floor-y", fy.toFixed(0) + "px");
    }
    sizeParticles();
    gl?.resize();
  }

  // fade factor (0 = hidden) for a point near the hero copy
  const textFade = (x, y, pad = 36) => {
    let f = 1;
    for (const r of textRects) {
      const d = Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.y0 - y, 0, y - r.y1));
      if (d < pad) f = Math.min(f, d / pad);
    }
    return f;
  };

  /* ------------------------------------------------------------------------
     LAYER 1 — WebGL flames + heat haze + veil
     ------------------------------------------------------------------------ */
  const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes; uniform float uScale; uniform float uTime;
uniform vec4 uEm[3]; uniform vec3 uEmI;
uniform float uFire, uHaze, uVeil, uLift, uHasPhoto;
uniform vec3 uVeilC;
uniform vec4 uMap, uHazeR; uniform vec4 uText[8];
uniform vec4 uHx, uHa, uVx, uVa;
uniform sampler2D uPhoto, uMask;
uniform float uCorner; uniform vec2 uCornerSize;   // intensity; (height x hero H, width x hero W)
uniform float uFlick, uSmoke;                      // corner light flicker, smoke opacity

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5;
  for (int k = 0; k < OCTAVES; k++){ v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return v; }
float ramp(float x, vec4 s, vec4 a){
  if (x <= s.x) return a.x;
  if (x <= s.y) return mix(a.x, a.y, (x - s.x) / max(s.y - s.x, 1e-4));
  if (x <= s.z) return mix(a.y, a.z, (x - s.y) / max(s.z - s.y, 1e-4));
  if (x <= s.w) return mix(a.z, a.w, (x - s.z) / max(s.w - s.z, 1e-4));
  return a.w; }
vec3 fireCol(float f){
  vec3 c = mix(vec3(0.45, 0.03, 0.0), vec3(1.0, 0.30, 0.04), smoothstep(0.05, 0.45, f));
  c = mix(c, vec3(1.0, 0.66, 0.20), smoothstep(0.45, 0.75, f));
  return mix(c, vec3(1.0, 0.93, 0.75), smoothstep(0.82, 1.0, f)); }
float flame(vec2 p, vec4 e, float t){
  vec2 q = vec2((p.x - e.x) / max(e.y - e.x, 1.0) * 2.0 - 1.0, (e.z - p.y) / max(e.w, 1.0));
  if (q.y < -0.1 || q.y > 1.2 || abs(q.x) > 1.3) return 0.0;
  float n = fbm(vec2(q.x * 2.6, q.y * 2.2 - t * 1.35));
  q.x += (n - 0.5) * 0.5 * q.y;
  float n2 = fbm(vec2(q.x * 5.0 + 11.0, q.y * 4.2 - t * 2.3));
  float body = (1.0 - q.y) * (1.0 - q.x * q.x);
  float f = body * 1.25 + (n - 0.5) * 1.05 + (n2 - 0.5) * 0.45 - 0.2;
  f *= smoothstep(-0.1, 0.06, q.y);
  return clamp(f, 0.0, 1.0); }

// ridged turbulence: sharp creases = separate flame tongues
float ridge(vec2 p){ float v = 0.0, a = 0.5;
  for (int k = 0; k < OCTAVES; k++){ v += a * (1.0 - abs(noise(p) * 2.0 - 1.0)); p = p * 2.07 + vec2(3.1, 1.7); a *= 0.5; } return v; }
// heat colour (blackbody-like): deep red edge, orange body, yellow, white-hot core
vec3 heat(float t){
  vec3 c = vec3(0.55, 0.05, 0.0) * smoothstep(0.0, 0.25, t);
  c = mix(c, vec3(1.0, 0.28, 0.02), smoothstep(0.15, 0.45, t));
  c = mix(c, vec3(1.0, 0.58, 0.10), smoothstep(0.40, 0.70, t));
  c = mix(c, vec3(1.0, 0.85, 0.45), smoothstep(0.65, 0.90, t));
  return mix(c, vec3(1.0, 0.98, 0.90), smoothstep(0.90, 1.05, t)); }

// big intro flames climbing from a bottom corner (side 0 = left, 1 = right)
// returns (flame density, temperature, smoke)
vec3 corner(vec2 p, vec2 res, float side, float t){
  float x = side < 0.5 ? p.x : res.x - p.x;        // distance from the side edge
  float wz = res.x * uCornerSize.y;
  if (x > wz * 1.1) return vec3(0.0);
  float yb = res.y - p.y;                          // height above the bottom edge
  float base = min(res.y, res.x * 0.8) * uCornerSize.x * (0.35 + 0.65 * uCorner);
  float hgt = base * (0.78 * exp(-x / (wz * 0.22)) + 0.38 * exp(-x / (wz * 0.75)));
  float h = yb / max(hgt, 1.0);
  if (h > 2.0) return vec3(0.0);
  vec2 q = vec2(x, yb) / max(base * 0.22, 40.0) + vec2(side * 17.0, 0.0);
  // domain warp advected upwards: rolling, licking motion instead of a smooth gradient
  vec2 w = vec2(fbm(q * 0.7 + vec2(0.0, -t * 0.9)), fbm(q * 0.7 + vec2(5.2, -t * 1.1))) - 0.5;
  vec2 fq = vec2(q.x * 1.1, q.y * 0.6 - t * 1.9) + w * 1.8;
  float tongues = ridge(fq);
  float body = fbm(fq * 0.8 + vec2(0.0, -t * 0.5));
  float f = (1.0 - h) * 1.6 + (tongues - 0.5) * 1.8 + (body - 0.5) * 0.9;
  f = clamp(f * smoothstep(1.1, 0.7, x / wz), 0.0, 1.0);
  float temp = f * (0.55 + 0.6 * (1.0 - clamp(h, 0.0, 1.0)));     // hotter at the root
  // smoke curling above the flame tips
  float sm = fbm(q * 0.5 + vec2(w.x * 1.5, -t * 0.7));
  float smoke = smoothstep(0.55, 1.1, h) * smoothstep(2.0, 1.2, h) * smoothstep(0.35, 0.75, sm) * smoothstep(1.1, 0.5, x / wz);
  return vec3(f, temp, smoke); }

void main(){
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uScale;   // CSS px, top-left origin
  vec2 rel = frag / (uRes / uScale);
  float dark = 1.0 - (1.0 - ramp(rel.x, uHx, uHa)) * (1.0 - ramp(rel.y, uVx, uVa));
  vec2 iuv = (frag - uMap.xy) / uMap.zw;
  float person = 0.0;
  if (iuv.x >= 0.0 && iuv.y >= 0.0 && iuv.x <= 1.0 && iuv.y <= 1.0) person = texture2D(uMask, iuv).r;
  float open = 1.0 - person;
  // keep the headline readable: soft fade under the copy block
  float text = 1.0;
  for (int k = 0; k < 8; k++) {
    vec2 td = min(max(max(uText[k].xy - frag, frag - uText[k].zw), 0.0), vec2(100.0));
    text = min(text, 1.0 - 0.75 * (1.0 - smoothstep(0.0, 40.0, length(td))));
  }

  vec3 rgb = vec3(0.0); float a = 0.0;
  // heat haze: displaced copy of the photo, darkened like .hero::before
  if (uHaze > 0.001 && uHasPhoto > 0.5) {
    vec2 hr = (frag - uHazeR.xy) / max(uHazeR.zw - uHazeR.xy, vec2(1.0));
    if (hr.x > 0.0 && hr.x < 1.0 && hr.y > 0.0 && hr.y < 1.0) {
      float m = smoothstep(0.0, 0.3, hr.x) * smoothstep(1.0, 0.7, hr.x) * smoothstep(0.0, 0.35, hr.y) * smoothstep(1.0, 0.75, hr.y);
      m *= uHaze * open;
      vec2 d = vec2(noise(frag * 0.045 + vec2(0.0, uTime * 2.2)), noise(frag * 0.05 + vec2(7.0, uTime * 1.8))) - 0.5;
      vec2 suv = (frag + d * 3.2 * m - uMap.xy) / uMap.zw;
      vec3 ph = texture2D(uPhoto, suv).rgb * (1.0 - dark);
      m *= 0.9; rgb = ph * m; a = m;
    }
  }
  // phase-1 veil, lifting first around the furnace
  if (uVeil > 0.001) {
    float dist = length((frag - uVeilC.xy) / uVeilC.z);
    float v = uVeil * mix(1.0, smoothstep(0.15, 1.3, dist), uLift);
    rgb *= 1.0 - v; a = v + a * (1.0 - v);
  }
  // flames — additive (alpha untouched)
  if (uFire > 0.001) {
    vec3 fc = vec3(0.0);
    for (int k = 0; k < 3; k++) {
      float s = k == 0 ? uEmI.x : k == 1 ? uEmI.y : uEmI.z;
      if (s > 0.001) { float f = flame(frag, uEm[k], uTime + float(k) * 3.7) * s; fc += fireCol(f) * f; }
    }
    rgb += fc * uFire * open * text * (1.0 - dark * 0.8);
  }
  // intro corner fire: a foreground frame, not masked by the engineer, kept off the copy
  if (uCorner > 0.001) {
    vec2 res = uRes / uScale;
    vec3 L = corner(frag, res, 0.0, uTime), R = corner(frag, res, 1.0, uTime + 5.3);
    float keep = 0.35 + 0.65 * text;
    // smoke darkens what is behind it (premultiplied: alpha without colour)
    float sm = max(L.z, R.z) * uSmoke * uCorner * keep;
    rgb *= 1.0 - sm; a = sm + a * (1.0 - sm);
    vec3 hdr = (heat(L.y) * pow(L.x, 1.2) + heat(R.y) * pow(R.x, 1.2)) * 2.4;
    vec2 dl = (frag - vec2(0.0, res.y)) / (res * vec2(0.38, 0.6));   // flickering light spill in both corners
    vec2 dr = (frag - res) / (res * vec2(0.38, 0.6));
    hdr += vec3(1.0, 0.30, 0.05) * 0.35 * uFlick * (exp(-dot(dl, dl) * 2.0) + exp(-dot(dr, dr) * 2.0));
    rgb += (1.0 - exp(-hdr)) * uCorner * keep;     // filmic tone map: soft highlights, no hard clipping
  }
  gl_FragColor = vec4(min(rgb, vec3(1.0)), a);
}`;
  const VERT = "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }";

  function createGL() {
    if (!glCanvas) return null;
    const g = glCanvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
    if (!g) return null;
    const compile = (type, src) => { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); return g.getShaderParameter(s, g.COMPILE_STATUS) ? s : null; };
    const vs = compile(g.VERTEX_SHADER, VERT);
    const fs = compile(g.FRAGMENT_SHADER, "#define OCTAVES " + (window.innerWidth <= 760 ? 3 : 4) + "\n" + FRAG);
    if (!vs || !fs) return null;
    const prog = g.createProgram();
    g.attachShader(prog, vs); g.attachShader(prog, fs); g.linkProgram(prog);
    if (!g.getProgramParameter(prog, g.LINK_STATUS)) return null;
    g.useProgram(prog);
    const buf = g.createBuffer();
    g.bindBuffer(g.ARRAY_BUFFER, buf);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const loc = g.getAttribLocation(prog, "p");
    g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
    const U = {};
    ["uRes", "uScale", "uTime", "uEm", "uEmI", "uFire", "uHaze", "uVeil", "uLift", "uHasPhoto", "uVeilC", "uMap", "uHazeR", "uText",
     "uHx", "uHa", "uVx", "uVa", "uPhoto", "uMask", "uCorner", "uCornerSize", "uFlick", "uSmoke"].forEach(n => U[n] = g.getUniformLocation(prog, n));

    const tex = unit => {
      const t = g.createTexture();
      g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, t);
      [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T].forEach(p => g.texParameteri(g.TEXTURE_2D, p, g.CLAMP_TO_EDGE));
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 1, 1, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
      return t;
    };
    const photoTex = tex(0), maskTex = tex(1);
    g.uniform1i(U.uPhoto, 0); g.uniform1i(U.uMask, 1);
    let hasPhoto = 0, photoSrc = "", scale = 1;

    const uploadPhoto = () => {
      if (!img.complete || !img.naturalWidth || img.currentSrc === photoSrc) return;
      try {
        g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, photoTex);
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img);
        photoSrc = img.currentSrc; hasPhoto = 1;
      } catch (e) { hasPhoto = 0; }
    };
    const uploadMask = () => {                // engineer silhouette, blurred edge, in photo space
      const c = document.createElement("canvas"); c.width = c.height = 256;
      const x = c.getContext("2d");
      x.filter = "blur(2px)"; x.fillStyle = "#fff"; x.beginPath();
      scene.person.forEach(([u, v], i) => i ? x.lineTo(u * 256, v * 256) : x.moveTo(u * 256, v * 256));
      x.closePath(); x.fill();
      g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, maskTex);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c);
    };
    img.addEventListener("load", uploadPhoto);

    let lastScene = null;
    return {
      resize() {
        scale = mobile ? CONFIG.glScale.mobile : CONFIG.glScale.desktop;
        glCanvas.width = Math.max(1, Math.round(W * scale));
        glCanvas.height = Math.max(1, Math.round(H * scale));
        g.viewport(0, 0, glCanvas.width, glCanvas.height);
        if (lastScene !== scene) { uploadMask(); lastScene = scene; photoSrc = ""; }
        uploadPhoto();
      },
      draw(ms, v) {
        g.uniform2f(U.uRes, glCanvas.width, glCanvas.height);
        g.uniform1f(U.uScale, scale);
        g.uniform1f(U.uTime, ms / 1000);
        const em = [], ei = [];
        scene.emitters.forEach((e, k) => {
          const [x0, y] = px(e.x0, e.y), [x1] = px(e.x1, e.y);
          em.push(x0, x1, y, e.h * map.h * v.grow * (k === 0 ? flicker(ms, 1) : flicker(ms, 4 + k)));
          ei.push(k === 0 && v.videoOn ? 0 : e.i);
        });
        g.uniform4fv(U.uEm, em); g.uniform3fv(U.uEmI, ei);
        g.uniform1f(U.uFire, v.fire * CONFIG.fireBrightness);
        g.uniform1f(U.uHaze, (mobile && !CONFIG.hazeOnMobile) ? 0 : v.haze);
        g.uniform1f(U.uVeil, v.veil); g.uniform1f(U.uLift, v.lift);
        const [gx, gy] = px(scene.glow.x, scene.glow.y);
        g.uniform3f(U.uVeilC, gx, gy, scene.glow.r * map.w * 1.6);
        g.uniform4f(U.uMap, map.x, map.y, map.w, map.h);
        const [hx0, hy0] = px(scene.haze.x0, scene.haze.y0), [hx1, hy1] = px(scene.haze.x1, scene.haze.y1);
        g.uniform4f(U.uHazeR, hx0, hy0, hx1, hy1);
        const tr = new Float32Array(MAX_TEXT * 4).fill(-5000);      // unused slots: far off-screen
        textRects.forEach((r, i) => tr.set([r.x0, r.y0, r.x1, r.y1], i * 4));
        g.uniform4fv(U.uText, tr);
        g.uniform4fv(U.uHx, overlay.hx); g.uniform4fv(U.uHa, overlay.ha);
        g.uniform4fv(U.uVx, overlay.vx); g.uniform4fv(U.uVa, overlay.va);
        g.uniform1f(U.uHasPhoto, hasPhoto);
        g.uniform1f(U.uCorner, v.corner * CONFIG.corner.strength);
        g.uniform2f(U.uCornerSize, CONFIG.corner.height, CONFIG.corner.width);
        g.uniform1f(U.uFlick, 0.7 + 0.3 * flicker(ms * 1.9, 7) * flicker(ms * 3.1, 2));
        g.uniform1f(U.uSmoke, CONFIG.corner.smoke);
        g.drawArrays(g.TRIANGLES, 0, 3);
      },
      probe(u, v) {                           // debug: RGBA of the last frame at photo coords (u, v)
        const [x, y] = px(u, v), out = new Uint8Array(4);
        g.readPixels(Math.round(x * scale), Math.round(glCanvas.height - y * scale), 1, 1, g.RGBA, g.UNSIGNED_BYTE, out);
        return [...out];
      },
    };
  }

  let gl = null;
  try { gl = createGL(); } catch (e) { gl = null; }
  if (!gl) glCanvas?.remove();                // fallback: glow + sparks only
  glCanvas?.addEventListener("webglcontextlost", e => { e.preventDefault(); gl = null; glCanvas.remove(); });

  /* ---------- optional fire video (replaces the main procedural flame) ---------- */
  let video = null, videoOn = false;
  if (CONFIG.video.sources.length) {
    video = document.createElement("video");
    Object.assign(video, { muted: true, loop: true, playsInline: true, autoplay: true, preload: "auto" });
    video.setAttribute("aria-hidden", "true");
    video.className = "hero__fire-video";
    video.style.mixBlendMode = CONFIG.video.blend;
    CONFIG.video.sources.forEach(s => { const el = document.createElement("source"); el.src = s.src; el.type = s.type; video.append(el); });
    video.addEventListener("playing", () => { videoOn = true; });
    video.addEventListener("error", () => { videoOn = false; video.remove(); video = null; }, true);
    (glCanvas || pCanvas || glowEl)?.after(video);
  }
  const placeVideo = () => {
    if (!video) return;
    const e = scene.emitters[0];
    const [x0, y] = px(e.x0, e.y), [x1] = px(e.x1, e.y), h = e.h * map.h * 1.3;
    Object.assign(video.style, { left: x0 - (x1 - x0) * 0.1 + "px", top: y - h + "px", width: (x1 - x0) * 1.2 + "px", height: h + "px" });
  };

  /* ------------------------------------------------------------------------
     LAYER 2 — sparks + embers (Canvas 2D, pooled, sprite-based)
     ------------------------------------------------------------------------ */
  const pctx = pCanvas && pCanvas.getContext("2d");
  let pdpr = 1;
  const sparks = [], embers = [], cornerSparks = [];
  const sprite = (() => {                        // soft glowing dot, drawn once
    const c = document.createElement("canvas"); c.width = c.height = 32;
    const x = c.getContext("2d"), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, "rgba(255,240,200,1)"); g.addColorStop(0.25, "rgba(255,170,60,0.8)");
    g.addColorStop(0.6, "rgba(237,80,20,0.25)"); g.addColorStop(1, "rgba(200,30,10,0)");
    x.fillStyle = g; x.fillRect(0, 0, 32, 32); return c;
  })();
  function sizeParticles() {
    if (!pctx) return;
    pdpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
    pCanvas.width = Math.round(W * pdpr); pCanvas.height = Math.round(H * pdpr);
    pctx.setTransform(pdpr, 0, 0, pdpr, 0, 0);
  }
  const inZone = z => px(rand(z.x0, z.x1), rand(z.y0, z.y1));
  const k = () => map.h / 900;                   // speeds scale with the photo size

  function emitSpark(burst) {
    if (sparks.length >= CONFIG.maxSparks[mobile ? "mobile" : "desktop"]) return;
    const [x, y] = inZone(scene.sparks);
    const toCenter = Math.sign(W * 0.5 - x) || -1;
    const sp = (burst ? rand(220, 420) : rand(130, 300)) * k();
    const ang = -Math.PI / 2 + toCenter * rand(0.05, 0.45) + rand(-0.2, 0.2);
    sparks.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, age: 0, life: rand(0.7, 1.9), size: rand(0.7, 1.9), seed: rand(0, 99), dir: toCenter });
  }
  function emitEmber() {
    if (embers.length >= CONFIG.maxEmbers[mobile ? "mobile" : "desktop"]) return;
    const z = Math.random() < 0.55 ? scene.floor : scene.center;
    const [x, y] = inZone(z);
    embers.push({ x, y, vx: rand(-8, 8), vy: rand(-36, -12) * k(), age: 0, life: rand(2.5, 5), size: rand(2, 4.5), seed: rand(0, 99) });
  }

  function emitCornerSpark() {
    const kind = mobile ? "mobile" : "desktop";
    if (cornerSparks.length >= CONFIG.corner.maxSparks[kind]) return;
    const left = Math.random() < 0.5, w = W * CONFIG.corner.width;
    const d = Math.pow(Math.random(), 1.6) * w;                     // denser near the edge
    const x = left ? d : W - d, y = H - rand(0, H * 0.35) * (1 - d / w);
    const sp = rand(90, 260) * k();
    const ang = -Math.PI / 2 + (left ? 1 : -1) * rand(0.05, 0.5);   // up and inwards
    cornerSparks.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, age: 0, life: rand(0.6, 1.6), size: rand(0.8, 2.2), seed: rand(0, 99), dir: left ? 1 : -1, streak: 0.055 });
  }
  // slow embers and big out-of-focus "bokeh" embers drifting past the lens (intro only)
  const cornerEmbers = [], bokeh = [];
  const bokehSprite = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,180,90,0.55)"); g.addColorStop(0.62, "rgba(255,140,60,0.45)");
    g.addColorStop(0.85, "rgba(255,100,40,0.14)"); g.addColorStop(1, "rgba(255,80,30,0)");
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c;
  })();
  function emitCornerEmber(big) {
    const kind = mobile ? "mobile" : "desktop";
    const list = big ? bokeh : cornerEmbers;
    if (list.length >= (big ? CONFIG.corner.bokeh[kind] : CONFIG.corner.maxSparks[kind] / 3)) return;
    const left = Math.random() < 0.5, w = W * CONFIG.corner.width * (big ? 1.3 : 1);
    const d = Math.pow(Math.random(), 1.3) * w;
    list.push({
      x: left ? d : W - d, y: H - rand(0, H * (big ? 0.5 : 0.3)), dir: left ? 1 : -1,
      vx: (left ? 1 : -1) * rand(8, 40), vy: -rand(30, 95) * k() * (big ? 0.6 : 1),
      age: 0, life: big ? rand(1.6, 2.8) : rand(1.2, 2.6), seed: rand(0, 99),
      size: big ? rand(14, 34) : rand(2, 4.5), peak: big ? rand(0.25, 0.5) : rand(0.6, 1),
    });
  }
  function drawEmber(e, dt, sec, big) {
    e.age += dt;
    if (e.age >= e.life) return false;
    e.vx += Math.sin(sec * 1.7 + e.seed) * 30 * dt;                  // lazy curl in the rising heat
    e.x += e.vx * dt; e.y += e.vy * dt;
    const t = e.age / e.life;
    const twinkle = big ? 1 : 0.6 + 0.4 * Math.sin(sec * 11 + e.seed * 3);
    const a = Math.sin(Math.PI * t) * e.peak * twinkle * textFade(e.x, e.y, big ? 70 : 40);
    if (a <= 0.01) return true;
    pctx.globalAlpha = a;
    const r = big ? e.size : e.size * 3;
    pctx.drawImage(big ? bokehSprite : sprite, e.x - r / 2, e.y - r / 2, r, r);
    pctx.globalAlpha = 1;
    return true;
  }
  // shared spark physics + drawing; returns false once the spark is dead
  function drawSpark(s, dt, sec) {
    s.age += dt;
    if (s.age >= s.life || s.y < -20 || s.x < -20 || s.x > W + 20) return false;
    const drag = 1 - 1.1 * dt;
    s.vx = s.vx * drag + (Math.sin(sec * 3 + s.seed) * 40 + s.dir * 22) * dt;   // turbulence + drift to the centre
    s.vy = s.vy * drag + 18 * k() * dt;                                          // gentle fall-off
    s.x += s.vx * dt; s.y += s.vy * dt;
    const t = s.age / s.life;
    const twinkle = 0.7 + 0.3 * Math.sin(sec * 26 + s.seed * 5);
    const a = Math.pow(1 - t, 1.4) * textFade(s.x, s.y) * Math.min(1, s.age * 12) * twinkle;
    if (a <= 0.01) return true;
    // streak (motion blur) colour: white-yellow, orange, red
    const st = s.streak || 0.035;
    pctx.strokeStyle = `rgba(255,${Math.round(225 - 150 * t)},${Math.round(150 - 130 * t)},${a.toFixed(3)})`;
    pctx.lineWidth = s.size;
    pctx.lineCap = "round";
    pctx.beginPath(); pctx.moveTo(s.x, s.y); pctx.lineTo(s.x - s.vx * st, s.y - s.vy * st); pctx.stroke();
    pctx.globalAlpha = a * 0.6;
    const r = s.size * 5; pctx.drawImage(sprite, s.x - r / 2, s.y - r / 2, r, r);
    pctx.globalAlpha = 1;
    return true;
  }

  function stepParticles(dt, sec, v) {
    if (!pctx) return;
    const kind = mobile ? "mobile" : "desktop";
    // emission (fractional accumulators keep low rates smooth)
    stepParticles.sa = (stepParticles.sa || 0) + CONFIG.sparksPerSecond[kind] * v.sparks * dt;
    stepParticles.ea = (stepParticles.ea || 0) + CONFIG.embersPerSecond[kind] * v.embers * dt;
    while (stepParticles.sa >= 1) { emitSpark(false); stepParticles.sa--; }
    while (stepParticles.ea >= 1) { emitEmber(); stepParticles.ea--; }

    pctx.clearRect(0, 0, W, H);
    pctx.globalCompositeOperation = "lighter";
    for (let i = sparks.length - 1; i >= 0; i--)
      if (!drawSpark(sparks[i], dt, sec)) { sparks[i] = sparks[sparks.length - 1]; sparks.pop(); }
    for (let i = embers.length - 1; i >= 0; i--) {
      const e = embers[i];
      e.age += dt;
      if (e.age >= e.life) { embers[i] = embers[embers.length - 1]; embers.pop(); continue; }
      e.x += (e.vx + Math.sin(sec * 0.9 + e.seed) * 10) * dt; e.y += e.vy * dt;
      const t = e.age / e.life;
      const a = Math.sin(Math.PI * t) * 0.75 * (0.75 + 0.25 * Math.sin(sec * 7 + e.seed)) * textFade(e.x, e.y, 50);
      if (a <= 0.01) continue;
      pctx.globalAlpha = a;
      const r = e.size * 3; pctx.drawImage(sprite, e.x - r / 2, e.y - r / 2, r, r);
    }
    pctx.globalAlpha = 1;
    // the engineer stays in front of every spark
    pctx.globalCompositeOperation = "destination-out";
    pctx.fill(personPath);
    // intro corner sparks are foreground (drawn after the engineer cut-out)
    stepParticles.ca = (stepParticles.ca || 0) + CONFIG.corner.sparksPerSecond[kind] * v.corner * dt;
    while (stepParticles.ca >= 1) { emitCornerSpark(); stepParticles.ca--; }
    stepParticles.ce = (stepParticles.ce || 0) + CONFIG.corner.embersPerSecond[kind] * v.corner * dt;
    while (stepParticles.ce >= 1) { emitCornerEmber(false); stepParticles.ce--; }
    stepParticles.cb = (stepParticles.cb || 0) + 6 * v.corner * dt;
    while (stepParticles.cb >= 1) { emitCornerEmber(true); stepParticles.cb--; }
    pctx.globalCompositeOperation = "lighter";
    const sweep = (list, fn) => { for (let i = list.length - 1; i >= 0; i--) if (!fn(list[i])) { list[i] = list[list.length - 1]; list.pop(); } };
    sweep(cornerEmbers, e => drawEmber(e, dt, sec, false));
    sweep(cornerSparks, s => drawSpark(s, dt, sec));
    sweep(bokeh, e => drawEmber(e, dt, sec, true));            // nearest to the camera: drawn last
    pctx.globalCompositeOperation = "source-over";
  }

  /* ------------------------------------------------------------------------
     CLOCK — one rAF loop drives all layers
     ------------------------------------------------------------------------ */
  const startAt = intro ? 0 : T.settle;          // revisits start in the ambient state
  let t0 = 0, last = 0, lastDraw = 0, raf = 0, burstDone = !intro, visible = true;

  function frame(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    if (!t0) t0 = now - startAt / CONFIG.speed;
    const ms = (now - t0) * CONFIG.speed;
    const ambient = ms > T.settle;
    if (ambient && now - lastDraw < 1000 / CONFIG.ambientFps - 2) { raf = requestAnimationFrame(frame); return; }
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now; lastDraw = now;

    const v = {};
    for (const key in TRACKS) v[key] = track(key, ms);
    v.fire *= flicker(ms); v.glow *= flicker(ms, 2.5);
    v.videoOn = videoOn;

    if (!revealed && ms >= T.reveal) reveal();
    if (!burstDone && ms >= T.ignition) {
      burstDone = true;
      for (let i = 0; i < CONFIG.burst[mobile ? "mobile" : "desktop"]; i++) emitSpark(true);
    }
    if (gl) gl.draw(ms, v);
    if (glowEl) glowEl.style.opacity = clamp01(v.glow).toFixed(3);
    if (video) video.style.opacity = clamp01(v.fire).toFixed(3);
    stepParticles(dt, ms / 1000, v);
    raf = requestAnimationFrame(frame);
  }
  const play = () => { if (!raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
  const pause = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };

  layout(); placeVideo();
  let rz = 0;
  const onResize = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { layout(); placeVideo(); }); };
  const ro = "ResizeObserver" in window ? new ResizeObserver(onResize) : null;
  ro ? ro.observe(hero) : window.addEventListener("resize", onResize);
  img.addEventListener("load", onResize);
  document.fonts?.ready.then(onResize);            // copy block size changes with web fonts

  const io = "IntersectionObserver" in window ? new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    visible ? play() : pause();
  }) : null;
  io?.observe(hero);
  const onVis = () => document.hidden ? pause() : play();
  document.addEventListener("visibilitychange", onVis);
  const stop = () => {
    pause(); cancelAnimationFrame(rz); io?.disconnect(); ro?.disconnect();
    if (!ro) window.removeEventListener("resize", onResize);
    document.removeEventListener("visibilitychange", onVis);
    window.removeEventListener("pagehide", stop);
    video?.pause();
  };
  window.addEventListener("pagehide", stop, { once: true });

  play();

  if (/[?&]fire-debug/.test(location.search)) {
    window.__heroFire = {
      CONFIG, SCENES, map, get state() { return { sparks: sparks.length, embers: embers.length, webgl: !!gl, video: videoOn }; },
      replay() { t0 = 0; burstDone = false; sparks.length = embers.length = cornerSparks.length = cornerEmbers.length = bokeh.length = 0; pause(); play(); },
      relayout: onResize,
      // RGBA of the WebGL layer at photo coords (u, v); `over` overrides track values, e.g. { corner: 1 }
      probe: (u, v, over) => gl && (gl.draw(T.expansion, { veil: 0, lift: 1, glow: 1, fire: 1, grow: 1, haze: 0, sparks: 0, embers: 0, corner: 0, ...over }), gl.probe(u, v)),
    };
  }
  return () => { stop(); revealNow(); };
}
