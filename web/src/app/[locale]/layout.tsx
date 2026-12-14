import type { Metadata, Viewport } from "next";
import { dirOf, locales } from "@/i18n/config";
import { getLocale, navItems, pageHref, type LocaleParams } from "@/i18n/server";
import { getTranslator } from "@/i18n/translate";
import { FAVICON } from "@/content/site";
import { metadataBase } from "@/lib/metadata";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import StandardsLockups from "@/components/layout/StandardsLockups";
import CertificateDialog from "@/components/layout/CertificateDialog";
import SiteEffects from "@/components/layout/SiteEffects";
import CookieBanner from "@/components/layout/CookieBanner";
import ChatWidget from "@/components/chat/ChatWidget";
import { CHAT_UI, QUOTE_EQUIPMENT, QUOTE_PURPOSES, QUOTE_SECTORS } from "@/content/chat";
import { PARTS, type Question } from "@/content/contact-form";
import { inter, plexArabic, plexMono, spaceGrotesk } from "../fonts";
import "../globals.css";
import "../tokens.css";

export const metadata: Metadata = { metadataBase, icons: { icon: FAVICON } };
export const viewport: Viewport = { themeColor: "#0A0A0B" };
export const dynamicParams = false;
export const generateStaticParams = () => locales.map(locale => ({ locale }));

/* JS flag before first paint (enables the reveal animations, as on the static site). */
/* JS flag before first paint (enables reveal animations) + the Home furnace
   ignition gate, as in the static index.html <head>: hold the hero copy back for
   the entrance once per session; hero-fire releases it at 2.2 s, the timeout is a
   safety net. Client-side navigations to Home are gated by <HeroFire>. */
const JS_FLAG = `(function(d){d.classList.add("js");try{if(/^\\/(en|fr|ar)\\/?$/.test(location.pathname)&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&!location.hash&&sessionStorage.getItem("rt-hero-intro")!=="1"){d.classList.add("hero-intro");setTimeout(function(){d.classList.remove("hero-intro")},4000)}}catch(e){}})(document.documentElement)`;

/** The chat's quote choices: the quote form's own options (value, translated label) for one equipment-card question. */
function quoteOptions(name: string, values: readonly string[], t: (en: string) => string): [string, string][] {
  const q = PARTS.flatMap(p => p.cards?.questions ?? []).find((x): x is Extract<Question, { kind: "one" }> => x.name === name && x.kind === "one");
  return values.map(v => [v, t(q?.options.find(o => o[0] === v)?.[1] ?? v)]);
}

export default async function LocaleLayout({ children, params }: LocaleParams & { children: React.ReactNode }) {
  const locale = await getLocale({ params });
  const t = getTranslator(locale);
  const nav = navItems(locale, t);
  const tf = getTranslator(locale, ["forms"]);
  return (
    <html lang={locale} dir={dirOf(locale)} className={`${inter.variable} ${spaceGrotesk.variable} ${plexArabic.variable} ${plexMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: JS_FLAG }} />
      </head>
      <body className="menu-open:overflow-hidden">
        <SiteHeader locale={locale} nav={nav} menuLockups={<StandardsLockups t={t} place="menu" />} labels={{
          skip: t("Skip to content"), home: t("REFRATECH — Home"), main: t("Main"), mobile: t("Mobile"),
          language: t("Language"), menu: t("Menu"), openMenu: t("Open menu"), closeMenu: t("Close menu"),
        }} />
        <CertificateDialog label={t("ISO certificate")} closeLabel={t("Close")} />
        {children}
        <SiteFooter t={t} nav={nav} homeHref={pageHref(locale, "home")} cookiesHref={pageHref(locale, "cookies")} privacyHref={pageHref(locale, "privacy")} />
        <CookieBanner policyHref={pageHref(locale, "cookies")} labels={{
          title: t("We use cookies"),
          text: t("REFRATECH uses only the cookies needed for the site to work (language choice). With your consent, the Google Maps maps on the Get a Quote page may also set cookies."),
          policy: t("Cookie policy"), accept: t("Accept all"), refuse: t("Essential only"), close: t("Close"),
        }} />
        <ChatWidget locale={locale} ui={CHAT_UI[locale]} quoteHref={pageHref(locale, "quote")}
          sectors={QUOTE_SECTORS.map(s => s[locale])}
          equipment={quoteOptions("equipType", QUOTE_EQUIPMENT, tf)} purposes={quoteOptions("purpose", QUOTE_PURPOSES, tf)} />
        <SiteEffects />
      </body>
    </html>
  );
}
