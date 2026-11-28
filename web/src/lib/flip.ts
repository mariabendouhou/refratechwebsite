/* ==========================================================================
   FLIP helper — smooth re-arrangement when a grid is filtered (First, Last,
   Invert, Play). Port of the static site's assets/js/flip.js, used by the
   Projects and Events browsers.
     const before = snap(cards, key);   // 1. remember where cards are
     await leave(disappearing);         // 2. fade those out (180 ms)
     …apply the filter / re-render…     // 3. new layout
     play(newCards, key, before);       // 4. glide old → new, new ones rise in
   Positions are in page coordinates, so a scroll in between is fine.
   Everything is skipped for prefers-reduced-motion.
   ========================================================================== */

type Rect = { x: number; y: number; w: number; h: number };
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const rect = (el: Element): Rect => {
  const r = el.getBoundingClientRect();
  return { x: r.left + window.scrollX, y: r.top + window.scrollY, w: r.width, h: r.height };
};

export function snap(els: Element[], key: (el: HTMLElement) => string) {
  const m = new Map<string, Rect>();
  els.forEach(el => { const r = rect(el); if (r.w) m.set(key(el as HTMLElement), r); });
  return m;
}

export function leave(els: Element[]): Promise<void> {
  if (reducedMotion() || !els.length) return Promise.resolve();
  const done = Promise.all(els.map(el => el.animate(
    [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(0.96)" }],
    { duration: 180, easing: "ease-in", fill: "forwards" },
  ).finished.catch(() => {}))).then(() => {});
  // never block the filter: animations pause in hidden tabs, so cap the wait
  return Promise.race([done, new Promise<void>(r => setTimeout(r, 260))]);
}

export function play(els: Element[], key: (el: HTMLElement) => string, before: Map<string, Rect>) {
  if (reducedMotion()) return;
  let entering = 0;
  els.forEach(el => {
    const a = rect(el);
    if (!a.w) return;                                   // hidden element
    const b = before.get(key(el as HTMLElement));
    if (b) {
      const dx = b.x - a.x, dy = b.y - a.y, sx = b.w / a.w, sy = b.h / a.h;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01) return;
      el.animate(
        [{ transformOrigin: "0 0", transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
         { transformOrigin: "0 0", transform: "none" }],
        { duration: 560, easing: EASE },
      );
    } else {
      el.animate(
        [{ opacity: 0, transform: "translateY(18px) scale(0.98)" }, { opacity: 1, transform: "none" }],
        { duration: 480, easing: EASE, delay: Math.min(entering++, 12) * 35, fill: "backwards" },
      );
    }
  });
}
