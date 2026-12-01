import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getLocale, pageHref, type LocaleParams } from "@/i18n/server";
import { getTranslator } from "@/i18n/translate";
import { pageMetadata } from "@/lib/metadata";
import { EMAILS } from "@/content/site";
import CookieSettingsButton from "@/components/layout/CookieSettingsButton";
import "@/styles/pages/legal.css";

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  return pageMetadata(await getLocale(props), "cookies", "Cookie policy - REFRATECH SPA", "Which cookies the REFRATECH website uses and how to manage your choice");
}

/* Cookies used by the site (keep in sync with src/lib/consent.ts, i18n/config.ts and ConsentMap). */
const COOKIES: { name: string; provider: string; purpose: string; duration: string; type: "essential" | "consent" }[] = [
  { name: "rt-lang", provider: "REFRATECH", purpose: "Remembers the language you chose", duration: "1 year", type: "essential" },
  { name: "rt-consent", provider: "REFRATECH", purpose: "Remembers your cookie choice", duration: "6 months", type: "essential" },
  { name: "NID, AEC, SOCS…", provider: "Google", purpose: "Show the interactive maps on the Contact page", duration: "Set by Google (up to 13 months)", type: "consent" },
];

export default async function CookiesPage(props: LocaleParams) {
  const locale = await getLocale(props);
  const t = getTranslator(locale);
  return (
    <main id="main" className="page-legal">
      {/* ================= PAGE HERO ================= */}
      <section className="page-hero" aria-labelledby="page-title">
        <div className="page-hero__media" data-parallax="0.2" aria-hidden="true">
          <Image src="/assets/img/media/product_1779357485_606a0fb3-6eac-4dd7-a8e1-679ef2afda8c.webp" alt="" fetchPriority="high" width={1080} height={720} loading="eager" />
        </div>
        <div className="container">
          <nav aria-label={t("Breadcrumb")} data-reveal="">
            <ol className="breadcrumb">
              <li><Link href={`/${locale}`}>{t("Home")}</Link></li>
              <li aria-current="page">{t("Cookie policy")}</li>
            </ol>
          </nav>
          <h1 className="page-hero__title" id="page-title" data-reveal="" style={{ "--reveal-delay": "80ms" }}>{t("Cookie policy")}</h1>
          <p className="page-hero__lead" data-reveal="" style={{ "--reveal-delay": "160ms" }}>{t("Which cookies the REFRATECH website uses and how to manage your choice")}</p>
        </div>
      </section>

      <section className="legal">
        <div className="container legal__body">
          <p className="legal__updated">{t("Last updated: 1 December 2026")}</p>

          <h2>{t("What is a cookie?")}</h2>
          <p>{t("A cookie is a small text file that a website stores in your browser. It lets the site remember information about your visit, such as your language.")}</p>

          <h2>{t("Cookies we use")}</h2>
          <p>{t("The REFRATECH website does not use any advertising or audience-measurement cookies. It only uses the cookies listed below.")}</p>
          <div className="legal__table-wrap">
            <table className="legal__table">
              <thead>
                <tr><th scope="col">{t("Cookie")}</th><th scope="col">{t("Provider")}</th><th scope="col">{t("Purpose")}</th><th scope="col">{t("Duration")}</th><th scope="col">{t("Type")}</th></tr>
              </thead>
              <tbody>
                {COOKIES.map(c => (
                  <tr key={c.name}>
                    <th scope="row"><code dir="ltr">{c.name}</code></th>
                    <td>{c.provider}</td>
                    <td>{t(c.purpose)}</td>
                    <td>{t(c.duration)}</td>
                    <td><span className={`legal__tag legal__tag--${c.type}`}>{t(c.type === "essential" ? "Essential" : "With your consent")}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>{t("Essential cookies are needed for the site to work and do not require your consent. Google Maps cookies are only set if you click “Accept all” or choose to show a map.")}</p>

          <h2>{t("Managing your choice")}</h2>
          <p>{t("You can change your choice at any time with the “Cookie settings” button at the bottom of every page. You can also delete or block cookies in your browser settings.")}</p>
          <p><CookieSettingsButton label={t("Cookie settings")} className="btn btn--sm" /></p>

          <h2>{t("Contact")}</h2>
          <p>
            {t("For any question about this policy, write to us at")}{" "}
            <a href={`mailto:${EMAILS[0]}`} dir="ltr">{EMAILS[0]}</a>{" "}
            {t("or use our")} <Link href={pageHref(locale, "contact")}>{t("contact page")}</Link>.
          </p>
        </div>
      </section>
    </main>
  );
}
