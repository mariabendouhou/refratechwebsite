"use client";

import { useEffect, useRef, useState } from "react";
import { reducedMotion } from "@/lib/flip";
import { CONTAINER } from "@/components/ui/shared";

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
      <div className="logo-card" data-slug={c.slug}>
        {/* eslint-disable-next-line @next/next/no-img-element -- partner logos of varying sizes, contained by CSS */}
        <span className="logo-card__img"><img src={c.logo} alt={hidden ? "" : c.label} loading="lazy" decoding="async" /></span>
        {c.variant && <span className="logo-card__variant">{c.variant}</span>}
      </div>
    </li>
  );

  return (
    <section className="partners" id="partners" aria-label={label} translate="no">
        <div className={CONTAINER + " partners__filters"} role="group" aria-label={label}>
          {chips.map(s => (
            <button key={s.id} className="pchip" type="button" data-sector={s.id} aria-pressed={s.id === sector}
              onClick={() => { setSector(s.id); setSeq(n => n + 1); }}>
              {s.label}<span className="pchip__count">{String(s.count).padStart(2, "0")}</span>
            </button>
          ))}
        </div>
        <div className="partners__viewport">
          <div className={"marquee" + (still ? " is-still" : "")} id="partners-marquee" ref={marquee}
            style={{ "--marquee-dur": Math.max(30, list.length * 3.2) + "s" }}>
            <ul className="marquee__list" key={`a-${seq}`}>{list.map(c => card(c, false))}</ul>
            {!still && <ul className="marquee__list" aria-hidden="true" key={`b-${seq}`}>{list.map(c => card(c, true))}</ul>}
          </div>
        </div>
    </section>
  );
}
