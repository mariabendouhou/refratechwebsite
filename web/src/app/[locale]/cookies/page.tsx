import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getLocale, pageHref, type LocaleParams } from "@/i18n/server";
import { getTranslator } from "@/i18n/translate";
import { pageMetadata } from "@/lib/metadata";
import { EMAILS } from "@/content/site";
import CookieSettingsButton from "@/components/layout/CookieSettingsButton";
import { CONTAINER, PAGE_HERO, PAGE_HERO_MEDIA, PAGE_HERO_IMG, BREADCRUMB, PAGE_HERO_TITLE, PAGE_HERO_LEAD } from "@/components/ui/shared";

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
      <section className={PAGE_HERO} aria-labelledby="page-title">
        <div className={PAGE_HERO_MEDIA} data-parallax="0.2" aria-hidden="true">
          <Image className={PAGE_HERO_IMG} src="/assets/img/media/product_1779357485_606a0fb3-6eac-4dd7-a8e1-679ef2afda8c.webp" alt="" fetchPriority="high" width={1080} height={720} loading="eager" />
        </div>
        <div className={CONTAINER}>
          <nav aria-label={t("Breadcrumb")} data-reveal="">
            <ol className={BREADCRUMB}>
              <li><Link href={`/${locale}`}>{t("Home")}</Link></li>
              <li aria-current="page">{t("Cookie policy")}</li>
            </ol>
          </nav>
          <h1 className={PAGE_HERO_TITLE} id="page-title" data-reveal="" style={{ "--reveal-delay": "80ms" }}>{t("Cookie policy")}</h1>
          <p className={PAGE_HERO_LEAD} data-reveal="" style={{ "--reveal-delay": "160ms" }}>{t("Which cookies the REFRATECH website uses and how to manage your choice")}</p>
        </div>
      </section>

      <section className={LEGAL}>
        <div className={BODY}>
          <p className={UPDATED}>{t("Last updated: 1 December 2026")}</p>

          <h2>{t("What is a cookie?")}</h2>
          <p>{t("A cookie is a small text file that a website stores in your browser. It lets the site remember information about your visit, such as your language.")}</p>

          <h2>{t("Cookies we use")}</h2>
          <p>{t("The REFRATECH website does not use any advertising or audience-measurement cookies. It only uses the cookies listed below.")}</p>
          <div className={TABLE_WRAP}>
            <table className={TABLE}>
              <thead>
                <tr>{["Cookie", "Provider", "Purpose", "Duration", "Type"].map(h => <th key={h} scope="col" className={HEAD_CELL}>{t(h)}</th>)}</tr>
              </thead>
              <tbody>
                {COOKIES.map(c => (
                  <tr key={c.name} className={ROW}>
                    <th scope="row" className={CELL}><code className={CODE} dir="ltr">{c.name}</code></th>
                    <td className={CELL}>{c.provider}</td>
                    <td className={CELL}>{t(c.purpose)}</td>
                    <td className={CELL}>{t(c.duration)}</td>
                    <td className={CELL}><span className={TAG[c.type]}>{t(c.type === "essential" ? "Essential" : "With your consent")}</span></td>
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

/* Cookie policy page (was styles/pages/legal.css): a readable single column of text.
   The text rules sit on the column as descendant variants, as the old ones did
   (.legal__body h2 / p / a), so they keep outranking the class on each element. */
const LEGAL = "py-section bg-surface";
const BODY =
  "w-full mx-auto px-gutter max-w-[860px] rtl:[font-family:var(--font-ar)] " +
  "[&_h2]:mt-12 [&_h2]:mb-3 [&_h2]:font-heading [&_h2]:text-lg [&_h2]:font-bold [&_h2]:tracking-[-0.01em] [&_h2]:text-text " +
  "[&_h2]:before:inline-block [&_h2]:before:size-[10px] [&_h2]:before:me-3 [&_h2]:before:bg-red [&_h2]:before:rounded-[2px] [&_h2]:before:align-[0.12em] " +
  "[&_p]:mb-4 [&_p]:leading-body [&_p]:text-text " +
  "[&_a:not(.btn)]:text-red-deep [&_a:not(.btn)]:underline [&_a:not(.btn)]:underline-offset-[3px]";
const UPDATED = "text-sm text-text-muted";
const TABLE_WRAP = "mt-4 mb-6 overflow-x-auto [border:1px_solid_var(--c-border)] rounded-md";
const TABLE = "w-full min-w-[640px] border-collapse text-sm";
const CELL = "py-3 px-4 text-start align-top [border-block-end:1px_solid_var(--c-border)]";
const HEAD_CELL = CELL + " font-heading text-xs tracking-[0.08em] uppercase text-text-muted bg-offwhite";
/** No rule under the last row (the wrapper's border closes the table). */
const ROW = "[&:last-child>*]:[border-block-end:0]";
const CODE = "[font-size:0.85em] py-[2px] px-[6px] rounded-sm bg-offwhite whitespace-nowrap";
const TAG_BASE = "inline-block py-[2px] px-[10px] rounded-pill text-xs font-semibold whitespace-nowrap";
const TAG = { essential: TAG_BASE + " text-[#166534] bg-[#DCFCE7]", consent: TAG_BASE + " text-red-deep bg-red-soft" };
