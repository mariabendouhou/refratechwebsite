import Link from "next/link";
import { EMAILS, FOOTER, LOGO_HORIZONTAL, PHONES, SOCIAL } from "@/content/site";
import { IconArrow, SOCIAL_ICONS } from "@/components/ui/icons";
import type { T } from "@/i18n/translate";
import type { NavItem } from "./SiteHeader";
import StandardsLockups from "./StandardsLockups";
import { CONTAINER } from "@/components/ui/shared";
import CookieSettingsButton from "./CookieSettingsButton";

/* Minimal footer: brand + CTA · one line of links · contact strip · bottom bar
   (ported from layout.js renderFooter). Server component.
   Hairline red accent (::before) and a soft glow (::after) along the top edge. */
export default function SiteFooter({ t, nav, homeHref, cookiesHref }: { t: T; nav: NavItem[]; homeHref: string; cookiesHref: string }) {
  const phones = [...new Map(PHONES.map(p => [p.tel, p])).values()];   // same number listed twice (national / international)
  const contact = nav[nav.length - 1];
  return (
    <footer className="relative overflow-hidden bg-x-black text-[rgba(255,255,255,0.72)] pt-[clamp(3rem,2rem+3vw,4.5rem)] pb-6 text-sm leading-[1.7] before:absolute before:inset-x-0 before:top-0 before:h-px before:[background:linear-gradient(90deg,transparent,var(--x-red)_50%,transparent)] before:opacity-70 after:absolute after:top-[-220px] after:start-[calc(50%_-_360px)] after:w-[720px] after:h-[320px] after:rounded-[50%] after:[background:radial-gradient(closest-side,rgba(243,22,43,0.14),transparent)] after:pointer-events-none">
      <div className={CONTAINER + " relative z-1"}>
        <div className="flex items-center justify-between gap-y-6 gap-x-12 flex-wrap lte-640:flex-col lte-640:items-start">
          <div className="flex items-center gap-6 flex-wrap lte-640:flex-col lte-640:items-start lte-640:gap-3">
            <Link className="block rounded-[4px]" href={homeHref} aria-label={t("REFRATECH — Home")}>
              {/* eslint-disable-next-line @next/next/no-img-element -- SVG logo, sized by CSS */}
              <img src={LOGO_HORIZONTAL} alt="REFRATECH" width={201} height={40} loading="lazy" className="h-9 w-auto" />
            </Link>
            <p className="ps-6 [border-inline-start:1px_solid_var(--x-line)] font-heading text-md font-medium tracking-[0.01em] text-[rgba(255,255,255,0.9)] lte-640:ps-0 lte-640:[border-inline-start:0]">{t(FOOTER.tagline)}</p>
          </div>
          <Link href={contact.href}
            className="group inline-flex items-center gap-3 py-[6px] ps-6 pe-[6px] rounded-pill [border:1px_solid_rgba(255,255,255,0.18)] font-heading font-semibold text-base text-x-white [transition:border-color_var(--dur-fast),background_var(--dur-fast)] hover:[border-color:var(--x-red)] hover:bg-[rgba(243,22,43,0.08)]">
            <span>{contact.label}</span>
            <IconArrow className="box-content size-[18px] p-[10px] rounded-[50%] bg-x-red text-[#fff] [transition:transform_var(--dur-med)_var(--ease-out)] rtl:[transform:scaleX(-1)] group-hover:[transform:rotate(-45deg)] rtl:group-hover:[transform:scaleX(-1)_rotate(-45deg)]" />
          </Link>
        </div>

        <nav className="mt-[clamp(2rem,1.5rem+2vw,3rem)] py-6 [border-block:1px_solid_var(--x-line)]" aria-label={t("Footer")}>
          <ul className="flex flex-wrap gap-y-2 gap-x-[clamp(1.25rem,0.5rem+2vw,2.5rem)] lte-640:grid lte-640:grid-cols-[1fr_1fr] lte-640:gap-y-3 lte-640:gap-x-4">
            {nav.slice(0, -1).map(n => (
              <li key={n.href}><Link href={n.href}
                className="relative font-medium text-[0.9375rem] text-[rgba(255,255,255,0.82)] [transition:color_var(--dur-fast)] hover:text-x-white after:absolute after:inset-x-0 after:bottom-[-3px] after:h-px after:bg-x-red after:[transform:scaleX(0)] after:origin-left rtl:after:origin-right after:[transition:transform_var(--dur-med)_var(--ease-out)] hover:after:[transform:scaleX(1)]">{n.label}</Link></li>
            ))}
          </ul>
        </nav>

        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1.2fr)] gap-y-6 gap-x-12 py-[clamp(1.75rem,1.25rem+1.5vw,2.5rem)] lte-900:grid-cols-[1fr_1fr] lte-640:grid-cols-[1fr]">
          <div className="lte-900:col-[1/-1]">
            <h3 className={LABEL}>{t("Address")}</h3>
            <address className="not-italic">{FOOTER.address.map(a => <p key={a} className="not-first:mt-1">{t(a)}</p>)}</address>
          </div>
          <div>
            <h3 className={LABEL}>{t("Phone")}</h3>
            <ul>{phones.map(p => <li key={p.tel}><a href={`tel:${p.tel}`} className={INFO_LINK}>{p.display}</a></li>)}</ul>
          </div>
          <div>
            <h3 className={LABEL}>{t("E-mail")}</h3>
            <ul>{EMAILS.map(e => <li key={e}><a href={`mailto:${e}`} className={INFO_LINK}>{e}</a></li>)}</ul>
          </div>
        </div>

        <div className="flex items-center justify-between gap-y-4 gap-x-8 flex-wrap pt-6 [border-block-start:1px_solid_var(--x-line)] text-xs lte-640:flex-col lte-640:items-start lte-640:gap-4">
          <p className="text-[rgba(255,255,255,0.5)] tracking-[0.02em]">{t(FOOTER.copyright)}</p>
          <ul className="flex flex-wrap gap-y-2 gap-x-6">
            <li><Link href={cookiesHref} className={LEGAL_LINK}>{t("Cookie policy")}</Link></li>
            <li><CookieSettingsButton label={t("Cookie settings")} className={LEGAL_LINK} /></li>
          </ul>
          <StandardsLockups t={t} place="footer" />
          <ul className="flex gap-2">
            {SOCIAL.map(x => (
              <li key={x.name}><a href={x.url} target="_blank" rel="noopener noreferrer" aria-label={t(x.name)}
                className="grid place-items-center size-9 rounded-[50%] text-[rgba(255,255,255,0.7)] [border:1px_solid_transparent] [transition:color_var(--dur-fast),border-color_var(--dur-fast),background_var(--dur-fast)] hover:text-[#fff] hover:[border-color:rgba(255,255,255,0.2)] hover:bg-[rgba(255,255,255,0.04)] [&_svg]:size-[17px]">{SOCIAL_ICONS[x.icon]}</a></li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

const LABEL = "mb-2 font-text text-[0.6875rem] font-semibold tracking-caps uppercase text-[rgba(255,255,255,0.45)]";

/* Phones and e-mails; in Arabic they stay left-to-right. */
const INFO_LINK = "text-[rgba(255,255,255,0.86)] [transition:color_var(--dur-fast)] hover:text-x-white hover:underline hover:decoration-x-red hover:underline-offset-4 rtl:inline-block rtl:[direction:ltr]";

/* Cookie policy link and "Cookie settings" button: the button reads as a link. */
const LEGAL_LINK =
  "[font:inherit] text-[rgba(255,255,255,0.6)] [background:none] [border:0] p-0 cursor-pointer [transition:color_var(--dur-fast)] " +
  "hover:text-x-white hover:underline hover:decoration-x-red hover:underline-offset-4";
