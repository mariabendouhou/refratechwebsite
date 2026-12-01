"use client";

import { useState } from "react";
import { useConsent } from "@/lib/consent";

export type ConsentMapLabels = { notice: string; show: string };

/* Google Maps embed that only loads once cookies are accepted (Google sets its
   own cookies). Until then: a placeholder with a "Show the map" button that
   loads this map once, without changing the visitor's choice. */
export default function ConsentMap({ src, title, labels }: { src: string; title: string; labels: ConsentMapLabels }) {
  const consent = useConsent();
  const [once, setOnce] = useState(false);

  if (consent === "all" || once) {
    return <iframe title={title} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen src={src} />;
  }
  return (
    <div className="map-consent">
      <svg className="map-consent__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
      </svg>
      <p className="map-consent__text">{labels.notice}</p>
      <button type="button" className="btn btn--sm" onClick={() => setOnce(true)} disabled={consent === "pending"}>{labels.show}</button>
    </div>
  );
}
