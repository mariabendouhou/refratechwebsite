"use client";

import { useSyncExternalStore } from "react";

/* ==========================================================================
   Cookie consent (client side). The choice is kept in the "rt-consent"
   cookie for 6 months:
     "all"       → third-party content allowed (Google Maps on Contact)
     "essential" → only the site's own technical cookies
   No cookie yet → the banner asks. Every change is broadcast so the banner
   and the maps update without a reload.
   ========================================================================== */

export const CONSENT_COOKIE = "rt-consent";
export type Consent = "all" | "essential";

const CHANGE_EVENT = "rt-consent-change";
/** Fired by the footer "Cookie settings" button to show the banner again. */
export const OPEN_SETTINGS_EVENT = "rt-cookie-settings";

const MAX_AGE = 60 * 60 * 24 * 180;

export function readConsent(): Consent | null {
  const m = document.cookie.match(/(?:^|;\s*)rt-consent=(all|essential)(?:;|$)/);
  return m ? (m[1] as Consent) : null;
}

export function saveConsent(value: Consent) {
  document.cookie = `${CONSENT_COOKIE}=${value}; path=/; max-age=${MAX_AGE}; samesite=lax`;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT));
}

const subscribe = (cb: () => void) => {
  window.addEventListener(CHANGE_EVENT, cb);
  return () => window.removeEventListener(CHANGE_EVENT, cb);
};

/** Current choice; "pending" during server render and hydration (cookie not readable yet). */
export function useConsent(): Consent | null | "pending" {
  return useSyncExternalStore(subscribe, readConsent, () => "pending");
}
