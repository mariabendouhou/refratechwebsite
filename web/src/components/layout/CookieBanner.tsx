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
    <section className="cookie-banner" role="region" aria-labelledby="cookie-banner-title"
      onKeyDown={e => { if (e.key === "Escape" && consent !== null) setReopened(false); }}>
      <div className="cookie-banner__inner">
        <div className="cookie-banner__copy">
          <h2 className="cookie-banner__title" id="cookie-banner-title">{labels.title}</h2>
          <p className="cookie-banner__text">
            {labels.text}{" "}
            <Link href={policyHref} className="cookie-banner__link">{labels.policy}</Link>
          </p>
        </div>
        <div className="cookie-banner__actions">
          <button type="button" className="btn btn--sm btn--ghost cookie-banner__refuse" aria-pressed={consent === "essential"} onClick={() => choose("essential")}>{labels.refuse}</button>
          <button type="button" ref={acceptRef} className="btn btn--sm" aria-pressed={consent === "all"} onClick={() => choose("all")}>{labels.accept}</button>
        </div>
        {consent !== null && (
          <button type="button" className="cookie-banner__close" aria-label={labels.close} onClick={() => setReopened(false)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        )}
      </div>
    </section>
  );
}
