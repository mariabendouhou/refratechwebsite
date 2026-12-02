"use client";

import { useEffect, useRef, useState } from "react";
import { reducedMotion } from "@/lib/flip";
import { CONTAINER } from "@/components/ui/shared";
import * as C from "./home-classes";

export type PartnerView = { slug: string; sector: string; logo: string; variant: string; label: string };
export type PartnerChip = { id: string; label: string; count: number };

/* ==========================================================================
   HOME — partner logos (port of assets/js/pages/partners.js)
   - Sector chips filter the scrolling logo strip (rendered twice for a
     seamless loop; short lists stay still and centred).
   - The logos are a plain reference display (no click / details window).
   Texts come localized from the server; the section is translate="no".
   ========================================================================== */
export default function PartnersStrip({ partners, chips, label }: { partners: PartnerView[]; chips: PartnerChip[]; label: string }) {
  const [sector, setSector] = useState("all");
  const [seq, setSeq] = useState(0);
  const marquee = useRef<HTMLDivElement>(null);
  const list = sector === "all" ? partners : partners.filter(c => c.sector === sector);
  const still = list.length < 7;

  useEffect(() => {
    if (seq && !reducedMotion()) marquee.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, easing: "ease-out" });
  }, [seq]);

  const card = (c: PartnerView, hidden: boolean) => (
    <li key={c.slug} {...(hidden ? { "aria-hidden": true } : {})}>
      <div className={C.LOGO_CARD} data-slug={c.slug}>
        {/* eslint-disable-next-line @next/next/no-img-element -- partner logos of varying sizes, contained by CSS */}
        <span className={C.LOGO_CARD_IMG}><img src={c.logo} alt={hidden ? "" : c.label} loading="lazy" decoding="async" /></span>
        {c.variant && <span className={C.LOGO_CARD_VARIANT}>{c.variant}</span>}
      </div>
    </li>
  );

  return (
    <section className={C.PARTNERS} id="partners" aria-label={label} translate="no">
        <div className={CONTAINER + " " + C.PARTNERS_FILTERS} role="group" aria-label={label}>
          {chips.map(s => (
            <button key={s.id} className={C.PCHIP} type="button" data-sector={s.id} aria-pressed={s.id === sector}
              onClick={() => { setSector(s.id); setSeq(n => n + 1); }}>
              {s.label}<span className={C.PCHIP_COUNT}>{String(s.count).padStart(2, "0")}</span>
            </button>
          ))}
        </div>
        <div className={C.PARTNERS_VIEWPORT}>
          <div className={still ? C.MARQUEE_STILL : C.MARQUEE} id="partners-marquee" ref={marquee}
            style={{ "--marquee-dur": Math.max(30, list.length * 3.2) + "s" }}>
            <ul className={still ? C.MARQUEE_LIST_STILL : C.MARQUEE_LIST} key={`a-${seq}`}>{list.map(c => card(c, false))}</ul>
            {!still && <ul className={C.MARQUEE_LIST} aria-hidden="true" key={`b-${seq}`}>{list.map(c => card(c, true))}</ul>}
          </div>
        </div>
    </section>
  );
}
