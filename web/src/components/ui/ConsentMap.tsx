"use client";

import { useState } from "react";
import { useConsent } from "@/lib/consent";
import { MAP_IFRAME } from "@/components/forms/classes";

export type ConsentMapLabels = { notice: string; show: string };

/* The placeholder fills the map frame: a dotted off-white panel, centred pin, notice and button. */
const MAP_CONSENT =
  "absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center bg-offwhite " +
  "[background-image:radial-gradient(rgba(52,52,60,0.07)_1px,transparent_1px)] [background-size:18px_18px]";
const MAP_CONSENT_ICON = "size-9 text-red";
const MAP_CONSENT_TEXT = "max-w-[380px] text-sm text-text-muted leading-[1.55]";

/* Google Maps embed that only loads once cookies are accepted (Google sets its
   own cookies). Until then: a placeholder with a "Show the map" button that
   loads this map once, without changing the visitor's choice. */
export default function ConsentMap({ src, title, labels }: { src: string; title: string; labels: ConsentMapLabels }) {
  const consent = useConsent();
  const [once, setOnce] = useState(false);

  if (consent === "all" || once) {
    return <iframe className={MAP_IFRAME} title={title} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen src={src} />;
  }
  return (
    <div className={MAP_CONSENT}>
      <svg className={MAP_CONSENT_ICON} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true">
        <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
      </svg>
      <p className={MAP_CONSENT_TEXT}>{labels.notice}</p>
      <button type="button" className="btn btn--sm" onClick={() => setOnce(true)} disabled={consent === "pending"}>{labels.show}</button>
    </div>
  );
}
