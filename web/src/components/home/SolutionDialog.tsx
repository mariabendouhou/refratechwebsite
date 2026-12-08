import Image from "next/image";
import { DIALOG_BASE, DIALOG_CLOSE } from "@/components/ui/shared";

/* ==========================================================================
   HOME — one solution's detail dialog. A photo band with the title (red bar
   above it, as on the fields of activity), the first sentence as a larger
   intro, the rest in a reading column, then the neighbouring solutions. The
   photo band stays put; only the text below it scrolls (so the scroll bar never
   runs beside the photo). Hook classes read by
   SiteEffects: detail (backdrop click), detail__close. Every link in it is a
   [data-dialog] button: SiteEffects closes this dialog and opens the other one.
   ========================================================================== */
export type DialogLink = { name: string; dialog: string };

const DLG =
  "detail group " + DIALOG_BASE + " w-[min(94vw,880px)] open:flex open:flex-col";
const SCROLL = "overflow-y-auto min-h-0";
const BAND =
  "relative flex-none h-[clamp(190px,30vh,300px)] bg-graphite-900 overflow-hidden [&_img]:w-full [&_img]:h-full [&_img]:object-cover " +
  "after:content-[''] after:absolute after:inset-0 after:[background:linear-gradient(180deg,rgba(10,10,11,0.05)_35%,rgba(10,10,11,0.85)_100%)]";
const HEAD = "absolute z-1 inset-x-0 bottom-0 px-[clamp(1.5rem,1rem+2vw,3rem)] pb-[clamp(1.25rem,1rem+1vw,2rem)]";
const BAR = "block w-10 h-[3px] rounded-[2px] bg-red-500 mb-3.5";
const TITLE = "m-0 text-white font-heading font-semibold [font-size:clamp(1.6rem,1.2rem+1.4vw,2.4rem)] leading-[1.12] max-w-[22ch] [text-shadow:0_1px_12px_rgba(0,0,0,0.35)]";
const BODY = "px-[clamp(1.5rem,1rem+2vw,3rem)] pt-[clamp(1.5rem,1rem+1.5vw,2.25rem)] pb-8";
const INTRO = "m-0 text-graphite-900 font-heading font-medium [font-size:clamp(1.1rem,1rem+0.4vw,1.3rem)] leading-[1.5] max-w-[60ch]";
const TEXT = "mt-4 text-graphite-700 text-[0.98rem] leading-[1.75] max-w-[68ch] [&_strong]:text-graphite-900 [&_strong]:font-semibold";
const STDS = "mt-7 pt-6 flex flex-wrap items-center gap-x-10 gap-y-5 [border-top:var(--border-w)_solid_var(--graphite-200)]";
const STD = "flex items-center gap-3.5";
const STD_LOGO = "h-9 w-auto max-w-[120px] object-contain";
const STD_NUMS = "flex gap-2.5 font-mono font-medium text-sm text-graphite-700 [font-variant-numeric:tabular-nums]";
const FOOT = "[border-top:var(--border-w)_solid_var(--graphite-200)] bg-bg px-[clamp(1.5rem,1rem+2vw,3rem)] py-5";
const NAV = "flex justify-between items-start gap-6";
const NAV_BTN =
  "group/nav inline-flex items-center gap-2 max-w-[48%] leading-[1.3] font-heading font-medium text-sm text-graphite-900 cursor-pointer [transition:color_var(--dur-fast)] hover:text-red-500 " +
  "[&_svg]:size-4 [&_svg]:flex-none [&_svg]:[transition:transform_var(--dur-fast)] rtl:[&_svg]:[transform:scaleX(-1)] " +
  "focus-visible:[outline:2px_solid_var(--red-500)] focus-visible:[outline-offset:2px]";

const Arrow = ({ back }: { back?: boolean }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true">
    <path d={back ? "M19 12H5m6-6-6 6 6 6" : "M5 12h14M13 6l6 6-6 6"} />
  </svg>
);

/** "Label: text" paragraphs (the CO₂ commitments) get their label in bold. */
function Para({ text }: { text: string }) {
  const m = /^([^:.]{3,40}):\s+(.+)$/s.exec(text);
  return <p className={TEXT}>{m ? <><strong>{m[1]}:</strong> {m[2]}</> : text}</p>;
}

export default function SolutionDialog({ id, title, img, paras, prev, next, standards, closeLabel }: {
  id: string; title: string; img: { src: string; width: number; height: number };
  paras: string[]; prev?: DialogLink; next?: DialogLink;
  standards?: { alt: string; logo: string; nums: string[] }[]; closeLabel: string;
}) {
  // first sentence → intro (any of . ! ? ؟ followed by a space)
  const [first, ...more] = paras;
  const cut = first.search(/[.!?؟](\s|$)/);
  const intro = cut > 0 ? first.slice(0, cut + 1) : first;
  const rest = [cut > 0 ? first.slice(cut + 1).trim() : "", ...more].filter(Boolean);

  return (
    <dialog className={DLG} id={id} aria-labelledby={id + "-t"}>
      <button className={"detail__close z-2 " + DIALOG_CLOSE} type="button" aria-label={closeLabel}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
      </button>
      <div className={BAND}>
        <Image src={img.src} alt="" loading="lazy" width={img.width} height={img.height} />
        <div className={HEAD}>
          <span className={BAR} aria-hidden="true" />
          <h2 className={TITLE} id={id + "-t"}>{title}</h2>
        </div>
      </div>
      <div className={SCROLL}>
        <div className={BODY}>
          <p className={INTRO}>{intro}</p>
          {rest.map((p, i) => <Para key={i} text={p} />)}
          {standards && (
            <ul className={STDS + " m-0 p-0 [list-style:none]"} dir="ltr">
              {standards.map(s => (
                <li key={s.alt} className={STD}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- small brand marks */}
                  <img className={STD_LOGO} src={s.logo} alt={s.alt} loading="lazy" />
                  {s.nums.length > 0 && <span className={STD_NUMS}>{s.nums.map(n => <span key={n}>{n}</span>)}</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
        {(prev || next) && (
          <div className={FOOT}>
            <div className={NAV}>
              {prev ? <button className={NAV_BTN + " text-start hover:[&_svg]:[transform:translateX(-3px)]"} type="button" data-dialog={prev.dialog} aria-haspopup="dialog"><Arrow back />{prev.name}</button> : <span />}
              {next && <button className={NAV_BTN + " text-end hover:[&_svg]:[transform:translateX(3px)]"} type="button" data-dialog={next.dialog} aria-haspopup="dialog">{next.name}<Arrow /></button>}
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
