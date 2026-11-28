"use client";

import { useCallback, useRef, useState } from "react";

const isRtl = () => document.documentElement.dir === "rtl";

/* Sliding image track shared by the Projects gallery and the Home partner window:
   prev/next, counter, ← → keys (mirrored in RTL) and swipe on touch screens. */
export function useSlider(total: number) {
  const [pos, setPos] = useState(0);
  const x0 = useRef<number | null>(null);
  const go = useCallback((i: number) => setPos(Math.max(0, Math.min(total - 1, i))), [total]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const rtl = isRtl();
    if (e.key === "ArrowRight") go(pos + (rtl ? -1 : 1));
    if (e.key === "ArrowLeft") go(pos + (rtl ? 1 : -1));
  };
  const touch = {
    onTouchStart: (e: React.TouchEvent) => { x0.current = e.touches[0].clientX; },
    onTouchEnd: (e: React.TouchEvent) => {
      if (x0.current === null) return;
      const dx = e.changedTouches[0].clientX - x0.current; x0.current = null;
      if (Math.abs(dx) > 40) go(pos + ((dx < 0) !== isRtl() ? 1 : -1));
    },
  };
  const transform = (p: number) => `translateX(${(typeof document !== "undefined" && isRtl() ? 1 : -1) * p * 100}%)`;
  return { pos, setPos, go, onKeyDown, touch, transform };
}
