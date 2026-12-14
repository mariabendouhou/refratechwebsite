import Link from "next/link";
import { EMAILS, FOOTER, PHONES, SOCIAL } from "@/content/site";
import { IconArrow, SOCIAL_ICONS } from "@/components/ui/icons";
import type { T } from "@/i18n/translate";
import type { NavItem } from "./SiteHeader";
import StandardsLockups from "./StandardsLockups";
import { CONTAINER } from "@/components/ui/shared";
import CookieSettingsButton from "./CookieSettingsButton";

/* Footer in columns (layout after the Donaldson footer): Solutions · Company ·
   Contact · Offices, under a "Get a quote" button, then one bottom line: the standards,
   the copyright with the legal links split by bars, and the social icons.
   Server component. */
export default function SiteFooter({ t, nav, cookiesHref, privacyHref }: { t: T; nav: NavItem[]; homeHref: string; cookiesHref: string; privacyHref: string }) {
  const phones = [...new Map(PHONES.map(p => [p.tel, p])).values()];   // same number listed twice (national / international)
  const quote = nav[nav.length - 1];
  const solutions = nav.slice(0, 3);   // Products & Services, Industries, Projects
  const company = nav.slice(3, -1);    // About Us, Events, Careers
  return (
    <footer className="bg-x-black text-[rgba(255,255,255,0.86)] pt-[clamp(2.5rem,2rem+2vw,3.5rem)] pb-8 lte-640:pb-24 text-[0.9375rem] leading-[1.6]">
      <div className={CONTAINER}>
        <div className="flex mb-10">
          <Link href={quote.href} className={QUOTE_BTN}>{quote.label} <IconArrow className="rtl:[transform:scaleX(-1)]" /></Link>
        </div>

        <nav aria-label={t("Footer")} className="grid grid-cols-4 gap-y-10 gap-x-10 lte-1024:grid-cols-2 lte-640:grid-cols-1">
          <div>
            <h2 className={HEADING}>{t("Solutions")}</h2>
            <ul className={LIST}>{solutions.map(n => <li key={n.href}><Link href={n.href} className={LINK}>{n.label}</Link></li>)}</ul>
          </div>
          <div>
            <h2 className={HEADING}>{t("Company")}</h2>
            <ul className={LIST}>{company.map(n => <li key={n.href}><Link href={n.href} className={LINK}>{n.label}</Link></li>)}</ul>
          </div>
          <div>
            <h2 className={HEADING}>{t("Contact")}</h2>
            <ul className={LIST}>
              {phones.map(p => <li key={p.tel}><a href={`tel:${p.tel}`} className={LINK + INFO}>{p.display}</a></li>)}
              {EMAILS.map(e => <li key={e}><a href={`mailto:${e}`} className={LINK + INFO + " break-all"}>{e}</a></li>)}
            </ul>
          </div>
          <div>
            <h2 className={HEADING}>{t("Offices")}</h2>
            <address className={LIST + " not-italic"}>{FOOTER.address.map(a => <p key={a}>{t(a)}</p>)}</address>
          </div>
        </nav>

        {/* bottom bar, one line: standards (start) · copyright and legal links (middle) · social icons (end) */}
        <div className={BOTTOM}>
          <div className="justify-self-start lte-1024:justify-self-center">
            <StandardsLockups t={t} place="footer" />
          </div>
          <div className="grid gap-3 justify-items-center text-center">
            <p>{t(FOOTER.copyright)}</p>
            <ul className="flex flex-wrap items-center justify-center gap-y-2">
              <li className={LEGAL_ITEM}><Link href={privacyHref} className={LEGAL_LINK}>{t("Privacy notice")}</Link></li>
              <li className={LEGAL_ITEM}><Link href={cookiesHref} className={LEGAL_LINK}>{t("Cookie policy")}</Link></li>
              <li className={LEGAL_ITEM}><CookieSettingsButton label={t("Cookie settings")} className={LEGAL_LINK} /></li>
            </ul>
          </div>
          <ul className="flex gap-4 justify-self-end lte-1024:justify-self-center">
              {SOCIAL.map(x => (
                <li key={x.name}><a href={x.url} target="_blank" rel="noopener noreferrer" aria-label={t(x.name)}
                  className="grid place-items-center size-9 text-x-white [transition:opacity_var(--dur-fast),transform_var(--dur-fast)] hover:opacity-80 [&_svg]:size-[26px]">{SOCIAL_ICONS[x.icon]}</a></li>
              ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

/* Bottom bar, under a thin grey line: three columns on one line; the sides keep their natural width
   (logos never squeezed) and the middle takes the rest, its legal links wrapping if French needs it;
   tablets and phones stack them, centred. */
const BOTTOM =
  "grid grid-cols-[auto_1fr_auto] items-center gap-x-10 gap-y-6 mt-10 pt-8 border-0 border-t border-solid border-[rgba(255,255,255,0.12)] " +
  "lte-1024:grid-cols-1 lte-1024:justify-items-center";
/* Column titles: larger, white, like the reference. */
const HEADING = "mb-5 font-heading text-[1.375rem] font-medium leading-tight text-x-white";
/* Same red button as "Get a quote" in the top bar. */
const QUOTE_BTN = "btn [--btn-bg:var(--x-red)] hover:[--btn-bg:var(--x-red-deep)] font-text";
const LIST = "grid gap-3";
const LINK = "text-[rgba(255,255,255,0.86)] tracking-[0.02em] [transition:color_var(--dur-fast)] hover:text-x-white hover:underline hover:decoration-x-red hover:underline-offset-4";
/* Phones and e-mails stay left-to-right in Arabic. */
const INFO = " rtl:inline-block rtl:[direction:ltr]";

/* Legal links split by thin bars ("Privacy | Cookies | Settings"); the settings button reads as a link. */
const LEGAL_ITEM = "pe-4 me-4 [border-inline-end:1px_solid_rgba(255,255,255,0.5)] last:pe-0 last:me-0 last:[border-inline-end:0] leading-none";
const LEGAL_LINK =
  "[font:inherit] text-[rgba(255,255,255,0.86)] [background:none] [border:0] p-0 cursor-pointer [transition:color_var(--dur-fast)] " +
  "hover:text-x-white hover:underline hover:decoration-x-red hover:underline-offset-4";
