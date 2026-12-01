"use client";

import { openCookieSettings } from "@/lib/consent";

/** Button that shows the cookie banner again to change the choice (footer, cookie policy page). */
export default function CookieSettingsButton({ label, className = "footer-legal__btn" }: { label: string; className?: string }) {
  return <button type="button" className={className} onClick={openCookieSettings}>{label}</button>;
}
