import { CONTAINER, SECTION_TITLE } from "@/components/ui/shared";
import * as C from "./home-classes";
import CLEAN from "@/content/data/client-logos.json";

/** Cleaned logo (white background removed, trimmed) and a size that gives every mark about the
 *  same visual weight: equal area, capped in height and width. Unknown files keep their source. */
const AREA = 14400, MAX_H = 108, MAX_W = 300;   // 1.5× the old 6400 / 72 / 210
const logoOf = (src: string) => {
  const hit = (CLEAN as Record<string, { src: string; w: number; h: number }>)[src.replace(/^\//, "")];
  if (!hit) return { src, style: { height: 48 } };
  const ar = hit.w / hit.h;
  let h = Math.min(MAX_H, Math.sqrt(AREA / ar)), w = h * ar;
  if (w > MAX_W) { w = MAX_W; h = w / ar; }
  return { src: "/" + hit.src, style: { width: Math.round(w), height: Math.round(h) } };
};

export type PartnerView = { slug: string; sector: string; company: string; logo: string; variant: string; label: string };
export type PartnerChip = { id: string; label: string; count: number };

/* ==========================================================================
   HOME — partner logos: a centred title over a scrolling strip, one logo per
   company. The list is rendered twice only so the loop is seamless (the copy
   is aria-hidden); short lists stay still and centred.
   ========================================================================== */
export default function PartnersStrip({ partners, label }: { partners: PartnerView[]; label: string }) {
  const still = partners.length < 9;
  const card = (c: PartnerView, hidden: boolean) => (
    <li key={c.slug} {...(hidden ? { "aria-hidden": true } : {})}>
      <div className={C.LOGO_CARD}>
        {/* eslint-disable-next-line @next/next/no-img-element -- partner logos of varying sizes, contained by CSS */}
        {(() => { const l = logoOf(c.logo); return <img className={C.LOGO_IMG} src={l.src} style={l.style} alt={hidden ? "" : c.company} loading="lazy" decoding="async" />; })()}
        {/* Sonatrach subsidiaries share one group: name the unit under its logo */}
        {c.company.startsWith("Sonatrach") && c.variant && <span className={C.LOGO_CAPTION}>{c.variant}</span>}
      </div>
    </li>
  );
  return (
    <section className={C.PARTNERS} id="partners" aria-labelledby="partners-title" translate="no">
      <div className={CONTAINER + " " + C.PARTNERS_HEAD}>
        <h2 className={SECTION_TITLE} id="partners-title">{label}</h2>
      </div>
      <div className={C.PARTNERS_VIEWPORT}>
        <div className={still ? C.MARQUEE_STILL : C.MARQUEE} style={{ "--marquee-dur": Math.max(30, partners.length * 3.2) + "s" }}>
          <ul className={still ? C.MARQUEE_LIST_STILL : C.MARQUEE_LIST}>{partners.map(c => card(c, false))}</ul>
          {!still && <ul className={C.MARQUEE_LIST} aria-hidden="true">{partners.map(c => card(c, true))}</ul>}
        </div>
      </div>
    </section>
  );
}
