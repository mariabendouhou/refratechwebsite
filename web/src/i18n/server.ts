import "server-only";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "./config";
import { NAV, ROUTES, type PageKey } from "@/content/site";
import type { T } from "./translate";

export type LocaleParams = { params: Promise<{ locale: string }> };

/** Reads and validates the [locale] segment (unknown locale → 404). */
export async function getLocale({ params }: LocaleParams): Promise<Locale> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return locale;
}

export const pageHref = (locale: Locale, page: PageKey, hash = "") => `/${locale}${ROUTES[page]}${hash}`;

export const navItems = (locale: Locale, t: T) => NAV.map(n => ({ href: pageHref(locale, n.page), label: t(n.label) }));
