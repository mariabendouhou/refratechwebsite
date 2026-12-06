import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getLocale, type LocaleParams } from "@/i18n/server";
import { getTranslator } from "@/i18n/translate";
import { pageMetadata } from "@/lib/metadata";
import ContactForm from "@/components/forms/ContactForm";
import { FALLBACK_EMAIL } from "@/content/site";
import { CONTAINER, SECTION_HEAD, SECTION_TITLE, PAGE_HERO_OVERLAP, PAGE_HERO_MEDIA, PAGE_HERO_IMG, BREADCRUMB, PAGE_HERO_TITLE, PAGE_HERO_LEAD } from "@/components/ui/shared";
import * as F from "@/components/forms/classes";
import ConsentMap from "@/components/ui/ConsentMap";

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  return pageMetadata(await getLocale(props), "contact", "REFRATECH SPA - Contact Us", "Get in touch with our team of experts. We're here to help you with all your refractory needs and industrial solutions.");
}

export default async function ContactPage(props: LocaleParams) {
  const locale = await getLocale(props);
  const t = getTranslator(locale, ["pages","forms"]);
  const mapLabels = { notice: t("This map is provided by Google Maps, which may set cookies. It loads only if you accept cookies."), show: t("Show the map") };
  return (
    <main id="main">
      {/* ================= PAGE HERO ================= */}
      <section className={PAGE_HERO_OVERLAP} aria-labelledby="page-title">
        <div className={PAGE_HERO_MEDIA} data-parallax="0.2" aria-hidden="true">
          <Image className={PAGE_HERO_IMG} src="/assets/img/media/product_1779357485_606a0fb3-6eac-4dd7-a8e1-679ef2afda8c.webp" alt="" fetchPriority="high" width={1080} height={720} loading="eager" />
        </div>
        <div className={CONTAINER}>
          <nav aria-label={t("Breadcrumb")} data-reveal="">
            <ol className={BREADCRUMB}>
              <li><Link href={`/${locale}`}>{t("Home")}</Link></li>
              <li aria-current="page">{t("Contact Us")}</li>
            </ol>
          </nav>
          <h1 className={PAGE_HERO_TITLE} id="page-title" data-reveal="" style={{ "--reveal-delay": "80ms" }}>{t("Contact Us")}</h1>
          <p className={PAGE_HERO_LEAD} data-reveal="" style={{ "--reveal-delay": "160ms" }}>
            {t("Get in touch with our team of experts. We're here to help you with all your refractory needs and industrial solutions.")}
          </p>
        </div>
      </section>
      {/* ================= FORM + INFO CARDS ================= */}
      <section className={F.CONTACT_SECTION} aria-label={t("Contact")}>
        <div className={CONTAINER + " " + F.CONTACT_GRID}>
          {/* ---------- Form ---------- */}
          <div className={F.FORM_CARD} data-reveal="">
            <h2 className={F.FORM_CARD_TITLE}>{t("Send Us a Message")}</h2>
            <p className={F.FORM_CARD_INTRO}>
              {t("Fill out the form below and we'll get back to you as soon as possible. Our team is ready to assist you with any questions about our products and services.")}
            </p>
            <form id="contactForm" noValidate>
              <div className={F.FORM_GRID}>
                <div className={F.FIELD}>
                  {" "}
                  <input className={F.INPUT} id="firstName" name="firstName" type="text" placeholder=" " required autoComplete="given-name" aria-describedby="firstName-err" />
                  {" "}
                  <label className={F.LABEL} htmlFor="firstName">
                    {t("First Name ")}
                    <span className={F.REQ}>{t("*")}</span>
                  </label>
                  {" "}
                  <svg className={F.ICON_OK} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                  <svg className={F.ICON_ERROR} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 8v4M12 16h.01" />
                  </svg>
                  <p className={F.FIELD_ERROR} id="firstName-err" aria-live="polite" />
                </div>
                <div className={F.FIELD}>
                  {" "}
                  <input className={F.INPUT} id="lastName" name="lastName" type="text" placeholder=" " required autoComplete="family-name" aria-describedby="lastName-err" />
                  {" "}
                  <label className={F.LABEL} htmlFor="lastName">
                    {t("Last Name ")}
                    <span className={F.REQ}>{t("*")}</span>
                  </label>
                  {" "}
                  <svg className={F.ICON_OK} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                  <svg className={F.ICON_ERROR} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 8v4M12 16h.01" />
                  </svg>
                  <p className={F.FIELD_ERROR} id="lastName-err" aria-live="polite" />
                </div>
                <div className={F.FIELD}>
                  {" "}
                  <input className={F.INPUT} id="email" name="email" type="email" placeholder=" " required autoComplete="email" aria-describedby="email-err" />
                  {" "}
                  <label className={F.LABEL} htmlFor="email">
                    {t("Email Address ")}
                    <span className={F.REQ}>{t("*")}</span>
                  </label>
                  {" "}
                  <svg className={F.ICON_OK} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                  <svg className={F.ICON_ERROR} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 8v4M12 16h.01" />
                  </svg>
                  <p className={F.FIELD_ERROR} id="email-err" aria-live="polite" />
                </div>
                <div className={F.FIELD}>
                  {" "}
                  <input className={F.INPUT} id="phone" name="phone" type="tel" placeholder=" " autoComplete="tel" aria-describedby="phone-err" />
                  {" "}
                  <label className={F.LABEL} htmlFor="phone">{t("Phone Number")}</label>
                  {" "}
                  <svg className={F.ICON_OK} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                  <svg className={F.ICON_ERROR} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 8v4M12 16h.01" />
                  </svg>
                  <p className={F.FIELD_ERROR} id="phone-err" aria-live="polite" />
                </div>
                <div className={F.FIELD}>
                  {" "}
                  <input className={F.INPUT} id="company" name="company" type="text" placeholder=" " autoComplete="organization" />
                  {" "}
                  <label className={F.LABEL} htmlFor="company">{t("Company Name")}</label>
                  {" "}
                  <svg className={F.ICON_OK} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                </div>
                <div className={F.FIELD}>
                  {" "}
                  <input className={F.INPUT} id="position" name="position" type="text" placeholder=" " autoComplete="organization-title" />
                  {" "}
                  <label className={F.LABEL} htmlFor="position">{t("Position")}</label>
                  {" "}
                  <svg className={F.ICON_OK} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                </div>
                <div className={F.FIELD + " " + F.SPAN_2}>
                  {" "}
                  <select className={F.SELECT} id="product" name="product">
                    <option value="">{t("Select a product or service")}</option>
                    <option value="refractory-concrete">{t("Refractory Concrete")}</option>
                    <option value="refractory-brickwork">{t("Refractory Brickwork")}</option>
                    <option value="ceramic-fiber">{t("Ceramic Fiber")}</option>
                    <option value="supply">{t("Supply")}</option>
                    <option value="dry-out">{t("Dry Out")}</option>
                    <option value="mechanical-install">{t("Mechanical & Thermal Installations")}</option>
                    <option value="study">{t("Technical Studies and Diagnostic Assessments")}</option>
                    <option value="rope-access">{t("Rope Access Works")}</option>
                    <option value="training">{t("Training")}</option>
                    <option value="other">{t("Other")}</option>
                  </select>
                  {" "}
                  <label className={F.LABEL_STATIC} htmlFor="product">{t("Product / Service")}</label>
                  {" "}
                  <svg className={F.ICON_OK} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                </div>
                <div className={F.FIELD + " " + F.SPAN_2}>
                  {" "}
                  <select className={F.SELECT} id="industry" name="industry">
                    <option value="">{t("Select your industry")}</option>
                    <option value="cement">{t("Cement plant")}</option>
                    <option value="steel">{t("Steel industry")}</option>
                    <option value="oilgas">{t("Oil & Gas industry")}</option>
                    <option value="other">{t("Other industries")}</option>
                  </select>
                  {" "}
                  <label className={F.LABEL_STATIC} htmlFor="industry">{t("Industry")}</label>
                  {" "}
                  <svg className={F.ICON_OK} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                </div>
                {/* Subject: quote request or another subject; "Other subject" reveals a text field (ContactForm) */}
                <div className={F.FIELD + " " + F.SPAN_2}>
                  {" "}
                  <select className={F.SELECT} id="topic" name="topic" required aria-describedby="topic-err">
                    <option value="">{t("Select a subject")}</option>
                    <option value="quote">{t("Quote request")}</option>
                    <option value="other">{t("Other subject")}</option>
                  </select>
                  {" "}
                  <label className={F.LABEL_STATIC} htmlFor="topic">
                    {t("Subject ")}
                    <span className={F.REQ}>{t("*")}</span>
                  </label>
                  {" "}
                  <svg className={F.ICON_OK} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                  <svg className={F.ICON_ERROR} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 8v4M12 16h.01" />
                  </svg>
                  <p className={F.FIELD_ERROR} id="topic-err" aria-live="polite" />
                </div>
                <div className={F.FIELD + " " + F.SPAN_2} id="subject-field" hidden>
                  {" "}
                  <input className={F.INPUT} id="subject" name="subject" type="text" placeholder=" " aria-describedby="subject-err" />
                  {" "}
                  <label className={F.LABEL} htmlFor="subject">
                    {t("Specify the subject")}
                    <span className={F.REQ}>{t("*")}</span>
                  </label>
                  {" "}
                  <svg className={F.ICON_OK} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                  <svg className={F.ICON_ERROR} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 8v4M12 16h.01" />
                  </svg>
                  <p className={F.FIELD_ERROR} id="subject-err" aria-live="polite" />
                </div>
                <div className={F.FIELD + " " + F.SPAN_2}>
                  {" "}
                  <textarea className={F.TEXTAREA} id="message" name="message" rows={5} placeholder={t("Please provide details about your inquiry...")} required aria-describedby="message-err" />
                  {" "}
                  <label className={F.LABEL_STATIC} htmlFor="message">
                    {t("Message ")}
                    <span className={F.REQ}>{t("*")}</span>
                  </label>
                  {" "}
                  <svg className={F.ICON_OK} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                  <svg className={F.ICON_ERROR} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 8v4M12 16h.01" />
                  </svg>
                  <p className={F.FIELD_ERROR} id="message-err" aria-live="polite" />
                </div>
              </div>
              <div className={F.FORM_ACTIONS}>
                {" "}
                <button className={F.SUBMIT} type="submit">
                  {t("Send Message ")}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </button>
                {" "}
                <p className={F.FORM_STATUS} id="form-status" role="status" />
              </div>
            </form>
          </div>
          {/* ---------- Info cards ---------- */}
          <div className={F.INFO_STACK}>
            <article className={F.INFO_CARD} data-reveal="" style={{ "--reveal-delay": "80ms" }}>
              {" "}
              <span className={F.INFO_ICON} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5">
                  <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
              </span>
              {" "}
              <div>
                <h2 className={F.INFO_TITLE}>{t("Our Location")}</h2>
                <p><strong>{t("REFRATECH SPA")}</strong></p>
                <address style={{ fontStyle: "normal" }}>
                  <p>
                    {t("Headquarters in Oran: Hai Ibn Rochd, Avenue des Falaise, Bordj B Bahia Center, Lot No. 112, 6th Floor, Oran")}
                  </p>
                  <p>{t("Annex Algiers : Petit Staoueli, Group 687, 3rd Floor, Dely Ibrahim")}</p>
                </address>
              </div>
            </article>
            <article className={F.INFO_CARD} data-reveal="" style={{ "--reveal-delay": "160ms" }}>
              {" "}
              <span className={F.INFO_ICON} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5">
                  <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
                </svg>
              </span>
              {" "}
              <div>
                <h2 className={F.INFO_TITLE}>{t("National Sales Department")}</h2>
                {" "}
                <span className={F.INFO_LABEL}>{t("Phone:")}</span>
                {" "}
                <p>
                  <a href="tel:+213770318916">{t("+213 (0) 770 31 89 16")}</a>
                  <br />
                  <a href="tel:+21340477482">{t("+213 (0) 40 47 74 82")}</a>
                </p>
                {" "}
                <span className={F.INFO_LABEL}>{t("E-mail:")}</span>
                {" "}
                <p>
                  <a href="mailto:commercial@refratechalgerie.com">{t("commercial@refratechalgerie.com")}</a>
                </p>
              </div>
            </article>
            <article className={F.INFO_CARD} data-reveal="" style={{ "--reveal-delay": "240ms" }}>
              {" "}
              <span className={F.INFO_ICON} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
              </span>
              {" "}
              <div>
                <h2 className={F.INFO_TITLE}>{t("International Sales Department")}</h2>
                {" "}
                <span className={F.INFO_LABEL}>{t("Phone:")}</span>
                {" "}
                <p><a href="tel:+213770318916">{t("+213 (0) 770 31 89 16")}</a></p>
                {" "}
                <span className={F.INFO_LABEL}>{t("E-mail:")}</span>
                {" "}
                <p>
                  <a href="mailto:foreigntrade@refratechalgerie.com">{t("foreigntrade@refratechalgerie.com")}</a>
                </p>
              </div>
            </article>
            <article className={F.INFO_CARD} data-reveal="" style={{ "--reveal-delay": "320ms" }}>
              {" "}
              <span className={F.INFO_ICON} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 6v6l4 2" />
                </svg>
              </span>
              {" "}
              <div>
                <h2 className={F.INFO_TITLE}>{t("Business Hours")}</h2>
                {/* Same text as the live site, shown on two lines (split at " / ") */}
                <p>
                  <strong>{t("Oran:")}</strong>
                  {t(" Sunday - Thursday: 8:00 AM - 4:00 PM")}
                </p>
                <p>
                  <strong>{t("Algiers:")}</strong>
                  {t(" Sunday - Thursday: 9:00 AM - 5:00 PM")}
                </p>
                <p>
                  {t("For urgent questions outside of business hours, please send us an email and we will respond as soon as possible.")}
                </p>
              </div>
            </article>
            {" "}
            <Link className={F.INFO_CARD_CTA} href={`/${locale}/cv`} data-reveal="" style={{ "--reveal-delay": "400ms" }}>
              {" "}
              <span className={F.INFO_ICON} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5">
                  <rect x="3" y="7" width="18" height="13" rx="2" />
                  <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18" />
                </svg>
              </span>
              {" "}
              <div>
                <h2 className={F.INFO_TITLE}>{t("Join our team")}</h2>
                <p>{t("Looking for a career in refractory engineering? Send us your CV.")}</p>
                {" "}
                <span className={F.INFO_MORE}>
                  {t("Submit Your CV ")}
                  <svg className={F.INFO_MORE_ARROW} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </span>
                {" "}
              </div>
            </Link>
            {" "}
          </div>
        </div>
      </section>
      {/* ================= MAPS ================= */}
      <section className={F.MAPS_SECTION} aria-labelledby="maps-title">
        <div className={CONTAINER}>
          <header className={SECTION_HEAD} data-reveal=""><h2 className={SECTION_TITLE} id="maps-title">{t("Interactive Map")}</h2></header>
          <div className={F.MAPS}>
            <article className={F.MAP_CARD} data-reveal="">
              <div className={F.MAP_FRAME}>
                {" "}
                <ConsentMap title={t("Map — Headquarters in Oran")} src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3239.62947932286!2d-0.6284485241627499!3d35.71073447257785!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xd7e89c51f8ce567%3A0x201910549ced8b69!2ssarl%20RefraTech!5e0!3m2!1sfr!2sdz!4v1756392547440!5m2!1sfr!2sdz" labels={mapLabels} />
                {" "}
              </div>
              <div className={F.MAP_BAR}>
                <div className={F.MAP_PLACE}>
                  {" "}
                  <span className={F.MAP_PIN} aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5">
                      <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </span>
                  {" "}
                  <div>
                    <h3 className={F.MAP_NAME}>{t("Headquarters in Oran")}</h3>
                    <p className={F.MAP_ADDR}>
                      {t("Hai Ibn Rochd, Avenue des Falaise, Bordj B Bahia Center, Lot No. 112, 6th Floor, Oran")}
                    </p>
                  </div>
                </div>
                {" "}
                <a className={F.MAP_BTN} href="https://maps.app.goo.gl/t8LqsvANhMg3Anqv8" target="_blank" rel="noopener">
                  {t("View Larger Map ")}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
                </a>
                {" "}
              </div>
            </article>
            <article className={F.MAP_CARD} data-reveal="" style={{ "--reveal-delay": "120ms" }}>
              <div className={F.MAP_FRAME}>
                {" "}
                <ConsentMap title={t("Map — Annex Algiers")} src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3196.717155024935!2d2.9543975!3d36.753359700000004!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x128fb1023636867b%3A0x7ac91dd8299fed2f!2sRefratech%20Alg%C3%A9rie!5e0!3m2!1sen!2sdz!4v1780498894523!5m2!1sen!2sdz" labels={mapLabels} />
                {" "}
              </div>
              <div className={F.MAP_BAR}>
                <div className={F.MAP_PLACE}>
                  {" "}
                  <span className={F.MAP_PIN} aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5">
                      <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </span>
                  {" "}
                  <div>
                    <h3 className={F.MAP_NAME}>{t("Annex Algiers")}</h3>
                    <p className={F.MAP_ADDR}>{t("Petit Staoueli, Group 687, 3rd Floor, Dely Ibrahim")}</p>
                  </div>
                </div>
                {" "}
                <a className={F.MAP_BTN} href="https://maps.app.goo.gl/nx1qapp3NpvCz44c7" target="_blank" rel="noopener">
                  {t("View Larger Map ")}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
                </a>
                {" "}
              </div>
            </article>
          </div>
        </div>
      </section>
      <ContactForm fallbackEmail={FALLBACK_EMAIL} msg={{
        required: t("This field is required."), email: t("Please enter a valid email address."), phone: t("Please enter a valid phone number."),
        sent: t("Thank you! Your message has been sent."), failed: t("Sending failed. Please try again or contact us by e-mail."),
      }} />
    </main>
  );
}
