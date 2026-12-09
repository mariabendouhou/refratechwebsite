"use client";

import { useEffect, useRef, useState } from "react";
import * as F from "@/components/forms/classes";
import { isoDay, YEAR_MIN } from "@/content/quote-rules";

/* A date field in the form's style, used for every date on the site: a read-only field that opens
   a month calendar under it (the month title opens a list of years, to go far back quickly).
   Days outside the range can't be picked: by default from tomorrow on; a form script may set the
   field's min / max (ISO dates, e.g. CvForm for the birth date) and the calendar follows them.
   The field keeps the date as readable text (sent as is); the form scripts validate it like any
   field (it fires input and change), and may enable, require or clear it.
   iso: the readable field has no name (data-name instead) and a hidden input sends the date as
   YYYY-MM-DD under `name` (the quote form's reply and shutdown dates).
   past: days from 1950 up to today instead (e.g. since when a problem has existed). */
const INTL: Record<string, string> = { ar: "ar-DZ-u-nu-latn", fr: "fr-FR", en: "en-GB" };

const POP = "absolute z-20 top-[calc(100%_+_6px)] start-0 w-[312px] max-w-full p-3 bg-white rounded-md shadow-md [border:var(--border-w)_solid_var(--graphite-200)]";
const NAV = "grid place-items-center size-9 rounded-ctl text-text hover:[background:var(--c-graphite-100)] disabled:opacity-30 disabled:pointer-events-none focus-visible:[outline:2px_solid_var(--c-red)] [&_svg]:size-[18px] rtl:[&_svg]:-scale-x-100";
const TITLE = "inline-flex items-center gap-1 h-9 px-2 rounded-ctl font-semibold text-text text-[0.9375rem] hover:[background:var(--c-graphite-100)] focus-visible:[outline:2px_solid_var(--c-red)] [&_svg]:size-4";
const PICK =
  "grid place-items-center text-sm text-text [transition:background_var(--dur-fast),color_var(--dur-fast)] " +
  "hover:[background:var(--c-graphite-100)] disabled:text-graphite-300 disabled:pointer-events-none " +
  "focus-visible:[outline:2px_solid_var(--c-red)] focus-visible:[outline-offset:1px] " +
  "aria-pressed:[background:var(--c-red)] aria-pressed:text-white aria-pressed:font-semibold";
const DAY = PICK + " h-9 rounded-[50%]";
const YEAR = PICK + " h-9 rounded-pill";

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const sameDay = (a: Date | null, b: Date) => !!a && a.getTime() === b.getTime();
const fromIso = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

export default function DatePicker({ id, name, locale, describedBy, texts, required, disabled, iso, past }: {
  id: string; name: string; locale: string; describedBy: string;
  texts: { prev: string; next: string; year: string }; required?: boolean; disabled?: boolean; iso?: boolean; past?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const isoInput = useRef<HTMLInputElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [years, setYears] = useState(false);   // the year list in place of the days
  const [picked, setPicked] = useState<Date | null>(null);
  const [view, setView] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [range, setRange] = useState<{ min: Date; max: Date | null }>(() =>
    past ? { min: new Date(YEAR_MIN, 0, 1), max: startOfDay(new Date()) } : { min: startOfDay(new Date(Date.now() + 864e5)), max: null });
  const loc = INTL[locale] ?? locale;
  const firstDay = locale === "fr" ? 1 : 0;   // Monday in French, Sunday otherwise (Algerian work week)
  const { min, max } = range;

  /* Close on a click outside or Escape (a click inside keeps the focus in the field: onMouseDown below) */
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!input.current?.parentElement?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); input.current?.focus(); } };
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); };
  }, [open]);

  const show = () => {
    if (open) return;
    const el = input.current!;
    const r = el.min ? { min: fromIso(el.min), max: el.max ? fromIso(el.max) : null } : range;   // set by a form script
    setRange(r);
    if (!el.value) setPicked(null);   // cleared by the form
    const base = picked && el.value ? picked : r.max ?? r.min;
    setView(new Date(base.getFullYear(), base.getMonth(), 1));
    setYears(false);
    setOpen(true);
  };
  const choose = (d: Date) => {
    const el = input.current!;
    setPicked(d);
    el.value = new Intl.DateTimeFormat(loc, { weekday: max ? undefined : "long", day: "numeric", month: "long", year: "numeric" }).format(d);
    if (isoInput.current) isoInput.current.value = isoDay(d);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    setOpen(false);
    el.focus();
  };
  /* Arrow keys move between the days or years shown (left and right swap in Arabic) */
  const move = (e: React.KeyboardEvent, cols: number) => {
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
    if (!step) return;
    e.preventDefault();
    const items = [...e.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl" && Math.abs(step) === 1 ? -1 : 1;
    items[Math.min(items.length - 1, Math.max(0, i + step * rtl))]?.focus();
  };

  const y = view.getFullYear(), m = view.getMonth();
  const lead = (new Date(y, m, 1).getDay() - firstDay + 7) % 7;
  const count = new Date(y, m + 1, 0).getDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => new Date(y, m, i + 1))];
  const weekdays = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(loc, { weekday: "narrow" }).format(new Date(2024, 0, 7 + firstDay + i)));
  const canPrev = new Date(y, m, 1) > new Date(min.getFullYear(), min.getMonth(), 1);
  const canNext = !max || new Date(y, m, 1) < new Date(max.getFullYear(), max.getMonth(), 1);
  const lastYear = max ? max.getFullYear() : min.getFullYear() + 10;
  const yearList = Array.from({ length: lastYear - min.getFullYear() + 1 }, (_, i) => min.getFullYear() + i);
  const month = new Intl.DateTimeFormat(loc, { month: "long", year: "numeric" }).format(view);
  const pickYear = (year: number) => {
    const d = new Date(year, m, 1);
    setView(d < new Date(min.getFullYear(), min.getMonth(), 1) ? new Date(min.getFullYear(), min.getMonth(), 1)
      : max && d > max ? new Date(max.getFullYear(), max.getMonth(), 1) : d);
    setYears(false);
  };

  return (
    <>
      <input ref={input} className={F.INPUT + " cursor-pointer"} id={id} name={iso ? undefined : name} data-name={iso ? name : undefined} type="text" placeholder=" " readOnly
        required={required} disabled={disabled} aria-haspopup="dialog" aria-describedby={describedBy} onClick={show} onFocus={show} />
      {iso && <input ref={isoInput} type="hidden" name={name} disabled={disabled} />}
      {open && (
        <div ref={pop} className={POP} role="dialog" onMouseDown={e => e.preventDefault()} aria-label={month}>
          <div className="flex items-center justify-between mb-2">
            <button type="button" className={NAV} aria-label={texts.prev} disabled={years || !canPrev} onClick={() => setView(new Date(y, m - 1, 1))}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
            </button>
            <button type="button" className={TITLE} aria-label={`${month}, ${texts.year}`} aria-expanded={years} onClick={() => setYears(!years)}>
              <span aria-live="polite">{month}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
                className={years ? "rotate-180" : ""}><path d="m6 9 6 6 6-6" /></svg>
            </button>
            <button type="button" className={NAV} aria-label={texts.next} disabled={years || !canNext} onClick={() => setView(new Date(y, m + 1, 1))}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
            </button>
          </div>
          {years ? (
            <div className="grid grid-cols-4 gap-1 max-h-[264px] overflow-y-auto" onKeyDown={e => move(e, 4)}
              ref={el => { const on = el?.querySelector<HTMLElement>("[aria-pressed=true]"); if (el && on) el.scrollTop = on.offsetTop - el.offsetTop - (el.clientHeight - on.offsetHeight) / 2; }}>
              {yearList.map(yr => <button key={yr} type="button" className={YEAR} aria-pressed={yr === y} onClick={() => pickYear(yr)}>{yr}</button>)}
            </div>
          ) : (
            <div className="grid grid-cols-7 gap-0.5 text-center" onKeyDown={e => move(e, 7)}>
              {weekdays.map((w, i) => <span key={i} className="text-xs text-text-muted py-1" aria-hidden="true">{w}</span>)}
              {cells.map((d, i) => d
                ? <button key={i} type="button" className={DAY} disabled={d < min || (!!max && d > max)} aria-pressed={sameDay(picked, d)}
                    aria-label={new Intl.DateTimeFormat(loc, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(d)}
                    onClick={() => choose(d)}>{d.getDate()}</button>
                : <span key={i} />)}
            </div>
          )}
        </div>
      )}
    </>
  );
}
