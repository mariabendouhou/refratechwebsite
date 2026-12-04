"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import * as C from "./classes";

/* Toggletip: an "i" button beside a field label that shows a short explanation.
   Click or Enter opens it (the text is announced through a live region);
   Escape, a click elsewhere or moving focus away closes it. Place it in an
   element with C.LABEL_ROW, which anchors the bubble under the label. */

/** "i" button explaining a field; `about` is the button's name with a {field} slot. */
export default function InfoTip({ text, field, about }: { text: string; field: string; about: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const box = useRef<HTMLSpanElement>(null);
  const bubble = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  // keep the bubble inside its card (either edge, so it works right to left too)
  useLayoutEffect(() => {
    const b = bubble.current;
    if (!open || !b) return;
    const r = b.getBoundingClientRect();
    const card = (b.closest("section") ?? document.body).getBoundingClientRect();
    const pad = 12;
    const dx = r.right > card.right - pad ? card.right - pad - r.right : r.left < card.left + pad ? card.left + pad - r.left : 0;
    b.style.translate = `${dx}px 0`;
  }, [open]);

  return (
    <span ref={box} className="contents"
      onBlur={e => { if (!box.current?.contains(e.relatedTarget as Node | null)) setOpen(false); }}>
      <button type="button" className={C.TIP_BTN} aria-label={about.replace("{field}", field)} aria-expanded={open}
        aria-controls={id} onClick={() => setOpen(o => !o)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="currentColor" />
          <circle cx="12" cy="7.25" r="1.6" fill="#fff" />
          <path d="M12 11v6.5" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      </button>
      <span id={id} role="status">
        {open && <span ref={bubble} className={C.TIP_BUBBLE}>{text}</span>}
      </span>
    </span>
  );
}
