import Link from "next/link";
import { EMAILS, FOOTER, LOGO_HORIZONTAL, PHONES, SOCIAL } from "@/content/site";
import { IconArrow, SOCIAL_ICONS } from "@/components/ui/icons";
import type { T } from "@/i18n/translate";
import type { NavItem } from "./SiteHeader";
import StandardsLockups from "./StandardsLockups";
import CookieSettingsButton from "./CookieSettingsButton";

/* Minimal footer: brand + CTA · one line of links · contact strip · bottom bar
   (ported from layout.js renderFooter). Server component. */
export default function SiteFooter({ t, nav, homeHref, cookiesHref }: { t: T; nav: NavItem[]; homeHref: string; cookiesHref: string }) {
  const phones = [...new Map(PHONES.map(p => [p.tel, p])).values()];   // same number listed twice (national / international)
  const contact = nav[nav.length - 1];
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Link className="footer-logo" href={homeHref} aria-label={t("REFRATECH — Home")}>
              {/* eslint-disable-next-line @next/next/no-img-element -- SVG logo, sized by CSS */}
              <img src={LOGO_HORIZONTAL} alt="REFRATECH" width={201} height={40} loading="lazy" />
            </Link>
            <p className="footer-tagline">{t(FOOTER.tagline)}</p>
          </div>
          <Link className="footer-cta" href={contact.href}><span>{contact.label}</span><IconArrow /></Link>
        </div>

        <nav className="footer-nav" aria-label={t("Footer")}>
          <ul>{nav.slice(0, -1).map(n => <li key={n.href}><Link href={n.href}>{n.label}</Link></li>)}</ul>
        </nav>

        <div className="footer-info">
          <div className="footer-item footer-item--address">
            <h3 className="footer-label">{t("Address")}</h3>
            <address>{FOOTER.address.map(a => <p key={a}>{t(a)}</p>)}</address>
          </div>
          <div className="footer-item">
            <h3 className="footer-label">{t("Phone")}</h3>
            <ul className="footer-phones">{phones.map(p => <li key={p.tel}><a href={`tel:${p.tel}`}>{p.display}</a></li>)}</ul>
          </div>
          <div className="footer-item">
            <h3 className="footer-label">{t("E-mail")}</h3>
            <ul className="footer-emails">{EMAILS.map(e => <li key={e}><a href={`mailto:${e}`}>{e}</a></li>)}</ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copy">{t(FOOTER.copyright)}</p>
          <ul className="footer-legal">
            <li><Link href={cookiesHref}>{t("Cookie policy")}</Link></li>
            <li><CookieSettingsButton label={t("Cookie settings")} /></li>
          </ul>
          <StandardsLockups t={t} />
          <ul className="footer-social">
            {SOCIAL.map(x => (
              <li key={x.name}><a href={x.url} target="_blank" rel="noopener noreferrer" aria-label={t(x.name)}>{SOCIAL_ICONS[x.icon]}</a></li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
