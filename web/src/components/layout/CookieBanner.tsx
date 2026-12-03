"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { OPEN_SETTINGS_EVENT, saveConsent, useConsent, type Consent } from "@/lib/consent";

export type CookieBannerLabels = {
  title: string; text: string; policy: string; accept: string; refuse: string; close: string;
};

/* Cookie consent banner: shown until the visitor chooses, and again from the
   footer "Cookie settings" button. Non-blocking (the page stays usable). */
export default function CookieBanner({ labels, policyHref }: { labels: CookieBannerLabels; policyHref: string }) {
  const consent = useConsent();
  const [reopened, setReopened] = useState(false);
  const acceptRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const open = () => setReopened(true);
    window.addEventListener(OPEN_SETTINGS_EVENT, open);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, open);
  }, []);

  /* reopened from the footer: move focus into the banner */
  useEffect(() => { if (reopened) acceptRef.current?.focus(); }, [reopened]);

  if (consent === "pending" || (consent !== null && !reopened)) return null;

  const choose = (v: Consent) => { saveConsent(v); setReopened(false); };

  return (
    <section className={BANNER} role="region" aria-labelledby="cookie-banner-title"
      onKeyDown={e => { if (e.key === "Escape" && consent !== null) setReopened(false); }}>
      <div className={INNER}>
        <div className={COPY + (consent !== null ? " lte-760:pe-8" : "")}>
          <h2 className={TITLE} id="cookie-banner-title">{labels.title}</h2>
          <p className={TEXT}>
            {labels.text}{" "}
            <Link href={policyHref} className={LINK}>{labels.policy}</Link>
          </p>
        </div>
        <div className={ACTIONS}>
          <button type="button" className={BTN + " btn--ghost"} aria-pressed={consent === "essential"} onClick={() => choose("essential")}>{labels.refuse}</button>
          <button type="button" ref={acceptRef} className={BTN} aria-pressed={consent === "all"} onClick={() => choose("all")}>{labels.accept}</button>
        </div>
        {consent !== null && (
          <button type="button" className={CLOSE} aria-label={labels.close} onClick={() => setReopened(false)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        )}
      </div>
    </section>
  );
}

/* Fixed card along the bottom edge, above the mobile menu; stacked under 760px.
   Focus rings are white on the dark card (they outrank the site-wide red ring). */
const BANNER =
  "fixed inset-x-4 bottom-4 z-[calc(var(--z-menu)+10)] mx-auto max-w-[980px] max-h-[calc(100dvh-2*var(--sp-4))] overflow-y-auto overscroll-contain " +
  "text-x-white bg-[rgba(8,11,14,0.96)] [border-inline:1px_solid_rgba(255,255,255,0.12)] [border-block-end:1px_solid_rgba(255,255,255,0.12)] " +
  "[border-block-start:3px_solid_var(--x-red)] rounded-lg [box-shadow:var(--sh-lg)] " +
  "[backdrop-filter:blur(10px)] [animation:cookie-in_var(--dur-med)_var(--ease-out)_both] motion-reduce:[animation:none] " +
  "[&_:focus-visible]:[outline:2px_solid_var(--x-white)] [&_:focus-visible]:[outline-offset:3px] lte-760:inset-x-3 lte-760:bottom-3";
const INNER = "relative flex items-center gap-y-4 gap-x-8 py-6 px-8 lte-760:flex-col lte-760:items-stretch lte-760:p-6";
/** The text; under 760px it leaves room for the close mark when there is one. */
const COPY = "flex-1 min-w-0";
const TITLE = "font-heading text-md font-bold rtl:[font-family:var(--font-ar)]";
const TEXT = "mt-1 text-sm leading-[1.55] text-x-gray rtl:[font-family:var(--font-ar)]";
const LINK = "text-x-white underline decoration-x-red underline-offset-[3px] whitespace-nowrap hover:text-x-red";
const ACTIONS = "flex gap-3 shrink-0 lte-760:flex-col-reverse";
/** The two choices; the one already saved gets a white ring. */
const BTN = "btn btn--sm min-w-[150px] aria-pressed:[box-shadow:0_0_0_2px_var(--x-white)] lte-760:w-full";
const CLOSE =
  "absolute top-2 end-2 grid place-items-center size-8 rounded-[50%] text-x-gray [background:none] [border:0] cursor-pointer " +
  "hover:text-x-white hover:bg-[rgba(255,255,255,0.08)] [&_svg]:size-[18px]";
