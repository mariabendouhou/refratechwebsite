export const locales = ["en", "fr", "ar"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

/** Cookie that remembers the visitor's language (the static site used localStorage "rt-lang"). */
export const LOCALE_COOKIE = "rt-lang";

export const isLocale = (v: unknown): v is Locale => typeof v === "string" && (locales as readonly string[]).includes(v);
export const dirOf = (l: Locale) => (l === "ar" ? "rtl" : "ltr");

/** Language menu entries (label in its own language, never translated). */
export const LANGUAGES: { code: Locale; label: string; dir: "ltr" | "rtl" }[] = [
  { code: "en", label: "🇺🇸 English", dir: "ltr" },
  { code: "fr", label: "🇫🇷 Français", dir: "ltr" },
  { code: "ar", label: "🇩🇿 العربية", dir: "rtl" },
];
