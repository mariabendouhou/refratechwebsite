import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getLocale, type LocaleParams } from "@/i18n/server";
import { getTranslator } from "@/i18n/translate";
import { pageMetadata } from "@/lib/metadata";
import CvForm from "@/components/forms/CvForm";
import { getWilayas } from "@/services/content";
import { FALLBACK_EMAIL } from "@/content/site";
import "@/styles/pages/contact.css";
import "@/styles/pages/cv.css";
import { CONTAINER, PAGE_HERO_OVERLAP, PAGE_HERO_MEDIA, PAGE_HERO_IMG, BREADCRUMB, PAGE_HERO_TITLE, PAGE_HERO_LEAD } from "@/components/ui/shared";

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  return pageMetadata(await getLocale(props), "cv", "REFRATECH SPA - Submit Your CV", "Join the REFRATECH team. Submit your CV and our HR team will contact you when a position matches your profile.");
}

export default async function CvPage(props: LocaleParams) {
  const locale = await getLocale(props);
  const t = getTranslator(locale, ["pages","forms"]);
  const wilayas = await getWilayas();
  const ar = locale === "ar";
  return (
    <main id="main" className="page-cv">
      {/* ================= PAGE HERO ================= */}
      <section className={PAGE_HERO_OVERLAP} aria-labelledby="page-title">
        <div className={PAGE_HERO_MEDIA} data-parallax="0.2" aria-hidden="true">
          <Image className={PAGE_HERO_IMG} src="/assets/img/solutions/study.webp" alt="" fetchPriority="high" width={1920} height={1200} loading="eager" />
        </div>
        <div className={CONTAINER}>
          <nav aria-label={t("Breadcrumb")} data-reveal="">
            <ol className={BREADCRUMB}>
              <li><Link href={`/${locale}`}>{t("Home")}</Link></li>
              <li aria-current="page">{t("Careers")}</li>
            </ol>
          </nav>
          <h1 className={PAGE_HERO_TITLE} id="page-title" data-reveal="" style={{ "--reveal-delay": "80ms" }}>{t("Submit Your CV")}</h1>
          <p className={PAGE_HERO_LEAD} data-reveal="" style={{ "--reveal-delay": "160ms" }}>
            {t("Join a team of experts shaping the future of refractory solutions in Algeria and beyond.")}
          </p>
        </div>
      </section>
      {/* ================= FORM + SIDE PANEL ================= */}
      <section className="contact cv" aria-label={t("Application")}>
        <div className={CONTAINER + " contact__grid cv__grid"}>
          {/* ---------- Form ---------- */}
          <div className="form-card">
            <h2 className="form-card__title">{t("Application Form")}</h2>
            <p className="form-card__intro">
              {t("Fill in the form below and attach your CV. Our HR team reviews every application and will contact you when a position matches your profile.")}
            </p>
            <form id="cvForm" noValidate>
              {/* 1. Personal information */}
              <fieldset className="cv-step">
                {" "}
                <legend className="cv-step__title">
                  <span className="cv-step__num" aria-hidden="true">{t("01")}</span>
                  {t("Personal Information")}
                </legend>
                {" "}
                <div className="form-grid">
                  <div className="field">
                    {" "}
                    <input className="field__control" id="firstName" name="firstName" type="text" placeholder=" " required autoComplete="given-name" aria-describedby="firstName-err" />
                    {" "}
                    <label className="field__label" htmlFor="firstName">
                      {t("First Name ")}
                      <span className="req">{t("*")}</span>
                    </label>
                    {" "}
                    <svg className="field__icon field__icon--ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                    <svg className="field__icon field__icon--error" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 8v4M12 16h.01" />
                    </svg>
                    <p className="field__error" id="firstName-err" aria-live="polite" />
                  </div>
                  <div className="field">
                    {" "}
                    <input className="field__control" id="lastName" name="lastName" type="text" placeholder=" " required autoComplete="family-name" aria-describedby="lastName-err" />
                    {" "}
                    <label className="field__label" htmlFor="lastName">
                      {t("Last Name ")}
                      <span className="req">{t("*")}</span>
                    </label>
                    {" "}
                    <svg className="field__icon field__icon--ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                    <svg className="field__icon field__icon--error" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 8v4M12 16h.01" />
                    </svg>
                    <p className="field__error" id="lastName-err" aria-live="polite" />
                  </div>
                  <div className="field">
                    {" "}
                    <input className="field__control" id="email" name="email" type="email" placeholder=" " required autoComplete="email" aria-describedby="email-err" />
                    {" "}
                    <label className="field__label" htmlFor="email">
                      {t("Email Address ")}
                      <span className="req">{t("*")}</span>
                    </label>
                    {" "}
                    <svg className="field__icon field__icon--ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                    <svg className="field__icon field__icon--error" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 8v4M12 16h.01" />
                    </svg>
                    <p className="field__error" id="email-err" aria-live="polite" />
                  </div>
                  <div className="field">
                    {" "}
                    <input className="field__control" id="phone" name="phone" type="tel" placeholder=" " required autoComplete="tel" dir="ltr" aria-describedby="phone-err" />
                    {" "}
                    <label className="field__label" htmlFor="phone">
                      {t("Phone Number ")}
                      <span className="req">{t("*")}</span>
                    </label>
                    {" "}
                    <svg className="field__icon field__icon--ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                    <svg className="field__icon field__icon--error" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 8v4M12 16h.01" />
                    </svg>
                    <p className="field__error" id="phone-err" aria-live="polite" />
                  </div>
                  <div className="field field--static">
                    {" "}
                    <input className="field__control" id="birthDate" name="birthDate" type="date" required aria-describedby="birthDate-err" />
                    {" "}
                    <label className="field__label" htmlFor="birthDate">
                      {t("Date of Birth ")}
                      <span className="req">{t("*")}</span>
                    </label>
                    {" "}
                    <svg className="field__icon field__icon--error" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 8v4M12 16h.01" />
                    </svg>
                    <p className="field__error" id="birthDate-err" aria-live="polite" />
                  </div>
                  <div className="field field--static">
                    {" "}
                    <select className="field__control" id="maritalStatus" name="maritalStatus">
                      <option value="">{t("Select")}</option>
                      <option value="single">{t("Single")}</option>
                      <option value="married">{t("Married")}</option>
                      <option value="divorced">{t("Divorced")}</option>
                      <option value="widowed">{t("Widowed")}</option>
                    </select>
                    {" "}
                    <label className="field__label" htmlFor="maritalStatus">{t("Marital Status")}</label>
                    {" "}
                    <svg className="field__icon field__icon--ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                  </div>
                  <div className="field choice span-2" role="radiogroup" aria-labelledby="gender-t" aria-describedby="gender-err" data-required="">
                    {" "}
                    <span className="choice__title" id="gender-t">
                      {t("Gender ")}
                      <span className="req">{t("*")}</span>
                    </span>
                    {" "}
                    <div className="choice__options">
                      {" "}
                      <label className="choice__pill">
                        <input type="radio" name="gender" defaultValue="male" required />
                        <span>{t("Male")}</span>
                      </label>
                      {" "}
                      <label className="choice__pill">
                        <input type="radio" name="gender" defaultValue="female" />
                        <span>{t("Female")}</span>
                      </label>
                      {" "}
                    </div>
                    <p className="field__error" id="gender-err" aria-live="polite" />
                  </div>
                </div>
              </fieldset>
              {/* 2. Address */}
              <fieldset className="cv-step">
                {" "}
                <legend className="cv-step__title">
                  <span className="cv-step__num" aria-hidden="true">{t("02")}</span>
                  {t("Address")}
                </legend>
                {" "}
                <div className="form-grid">
                  <div className="field field--static">
                    {" "}
                    <select className="field__control" id="wilaya" name="wilaya" required translate="no" aria-describedby="wilaya-err">
                      <option value="">{t("Select your wilaya")}</option>
                      {wilayas.map(w => <option key={w.code} value={w.code}>{`${w.code} - ${ar ? w.ar : w.fr}`}</option>)}
                    </select>
                    {" "}
                    <label className="field__label" htmlFor="wilaya">
                      {t("Wilaya ")}
                      <span className="req">{t("*")}</span>
                    </label>
                    {" "}
                    <svg className="field__icon field__icon--ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                    <svg className="field__icon field__icon--error" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 8v4M12 16h.01" />
                    </svg>
                    <p className="field__error" id="wilaya-err" aria-live="polite" />
                  </div>
                  <div className="field field--static">
                    {" "}
                    <select className="field__control" id="commune" name="commune" required disabled translate="no" aria-describedby="commune-err"><option value="">{t("Select a wilaya first")}</option></select>
                    {" "}
                    <label className="field__label" htmlFor="commune">
                      {t("Commune ")}
                      <span className="req">{t("*")}</span>
                    </label>
                    {" "}
                    <svg className="field__icon field__icon--ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                    <svg className="field__icon field__icon--error" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 8v4M12 16h.01" />
                    </svg>
                    <p className="field__error" id="commune-err" aria-live="polite" />
                  </div>
                </div>
              </fieldset>
              {/* 3. Education & profile */}
              <fieldset className="cv-step">
                {" "}
                <legend className="cv-step__title">
                  <span className="cv-step__num" aria-hidden="true">{t("03")}</span>
                  {t("Education & Profile")}
                </legend>
                {" "}
                <div className="form-grid">
                  <div className="field field--static">
                    {" "}
                    <select className="field__control" id="education" name="education" required aria-describedby="education-err">
                      <option value="">{t("Select")}</option>
                      <option value="doctorate">{t("Doctorate")}</option>
                      <option value="master2">{t("Master 2")}</option>
                      <option value="master1">{t("Master 1")}</option>
                      <option value="engineer">{t("State Engineer")}</option>
                      <option value="licence">{t("Bachelor's degree (Licence)")}</option>
                      <option value="bts">{t("Higher Technician (BTS)")}</option>
                      <option value="bac">{t("Baccalaureate")}</option>
                      <option value="secondary">{t("Secondary level")}</option>
                      <option value="middle">{t("Middle school level")}</option>
                      <option value="other">{t("Other")}</option>
                    </select>
                    {" "}
                    <label className="field__label" htmlFor="education">
                      {t("Education Level ")}
                      <span className="req">{t("*")}</span>
                    </label>
                    {" "}
                    <svg className="field__icon field__icon--ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                    <svg className="field__icon field__icon--error" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 8v4M12 16h.01" />
                    </svg>
                    <p className="field__error" id="education-err" aria-live="polite" />
                  </div>
                  <div className="field">
                    {" "}
                    <input className="field__control" id="specialty" name="specialty" type="text" placeholder=" " />
                    {" "}
                    <label className="field__label" htmlFor="specialty">{t("Specialty / Diploma")}</label>
                    {" "}
                    <svg className="field__icon field__icon--ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                  </div>
                  <div className="field field--static">
                    {" "}
                    <select className="field__control" id="jobField" name="jobField" required aria-describedby="jobField-err">
                      <option value="">{t("Select")}</option>
                      <option value="engineering">{t("Engineering, Studies & Methods")}</option>
                      <option value="production">{t("Production, Installation & Maintenance")}</option>
                      <option value="qhse">{t("Quality, Health, Safety & Environment (QHSE)")}</option>
                      <option value="sales">{t("Sales, Marketing & Communication")}</option>
                      <option value="purchasing">{t("Purchasing, Logistics & Stock")}</option>
                      <option value="finance">{t("Accounting, Finance & Audit")}</option>
                      <option value="admin">{t("Administration & Human Resources")}</option>
                      <option value="it">{t("IT & Information Systems")}</option>
                      <option value="worker">{t("Skilled worker, Driver, Security")}</option>
                      <option value="other">{t("Other")}</option>
                    </select>
                    {" "}
                    <label className="field__label" htmlFor="jobField">
                      {t("Job / Function ")}
                      <span className="req">{t("*")}</span>
                    </label>
                    {" "}
                    <svg className="field__icon field__icon--ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                    <svg className="field__icon field__icon--error" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 8v4M12 16h.01" />
                    </svg>
                    <p className="field__error" id="jobField-err" aria-live="polite" />
                  </div>
                  <div className="field field--static">
                    {" "}
                    <select className="field__control" id="experience" name="experience">
                      <option value="">{t("Select")}</option>
                      <option value="0">{t("No experience")}</option>
                      <option value="1">{t("Less than 2 years")}</option>
                      <option value="2">{t("2 to 5 years")}</option>
                      <option value="5">{t("5 to 10 years")}</option>
                      <option value="10">{t("More than 10 years")}</option>
                    </select>
                    {" "}
                    <label className="field__label" htmlFor="experience">{t("Professional Experience")}</label>
                    {" "}
                    <svg className="field__icon field__icon--ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                  </div>
                </div>
              </fieldset>
              {/* 4. CV upload */}
              <fieldset className="cv-step">
                {" "}
                <legend className="cv-step__title">
                  <span className="cv-step__num" aria-hidden="true">{t("04")}</span>
                  {t("Your CV")}
                </legend>
                {" "}
                <div className="field upload" data-required="">
                  {" "}
                  <input className="upload__input" id="cvFile" name="cv" type="file" accept="application/pdf,.pdf" required aria-describedby="cvFile-hint cvFile-err" />
                  {" "}
                  <label className="upload__zone" htmlFor="cvFile">
                    {" "}
                    <span className="upload__icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
                        <path d="M14 3v6h6M12 18v-6M9 15l3-3 3 3" />
                      </svg>
                    </span>
                    {" "}
                    <span className="upload__text">
                      <strong>{t("Click to upload")}</strong>
                      {" "}
                      <span>{t("or drag and drop your CV here")}</span>
                    </span>
                    {" "}
                    <span className="upload__hint" id="cvFile-hint">{t("PDF only, 5 MB maximum")}</span>
                    {" "}
                  </label>
                  {" "}
                  <div className="upload__file" hidden>
                    {" "}
                    <span className="upload__badge" aria-hidden="true">{t("PDF")}</span>
                    {" "}
                    <span className="upload__meta">
                      <span className="upload__name" translate="no" />
                      <span className="upload__size" translate="no" />
                    </span>
                    {" "}
                    <button className="upload__remove" type="button" aria-label={t("Remove file")}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
                    </button>
                    {" "}
                  </div>
                  <p className="field__error" id="cvFile-err" aria-live="polite" />
                </div>
                <div className="field field--static cv-message">
                  {" "}
                  <textarea className="field__control" id="message" name="message" rows={4} placeholder={t("Tell us briefly about yourself and the position you are looking for...")} />
                  {" "}
                  <label className="field__label" htmlFor="message">{t("Message (optional)")}</label>
                  {" "}
                </div>
              </fieldset>
              {/* Consent (law 18-07) */}
              <div className="field consent" data-required="">
                {" "}
                <label className="consent__box">
                  {" "}
                  <input type="checkbox" id="consent" name="consent" defaultValue="yes" required aria-describedby="consent-err" />
                  {" "}
                  <span className="consent__check" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                  </span>
                  {" "}
                  <span className="consent__text">
                    {t("In accordance with Law No. 18-07 on the protection of personal data, I agree that my data will be collected and processed by REFRATECH SPA solely for the purpose of managing my application and the recruitment process.")}
                  </span>
                  {" "}
                </label>
                {" "}
                <p className="field__error" id="consent-err" aria-live="polite" />
              </div>
              <div className="form-actions">
                {" "}
                <button className="btn" type="submit">
                  {t("Submit My Application ")}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </button>
                {" "}
                <p className="form-status" id="form-status" role="status" />
              </div>
            </form>
          </div>
          {/* ---------- Side panel ---------- */}
          <aside className="cv-aside" aria-label={t("Why join us")}>
            <article className="cv-panel" data-reveal="" style={{ "--reveal-delay": "80ms" }}>
              <p className="cv-panel__eyebrow">{t("Careers")}</p>
              <h2 className="cv-panel__title">{t("Why join REFRATECH?")}</h2>
              <ul className="cv-perks">
                <li>
                  {" "}
                  <span className="cv-perks__icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2 2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg>
                  </span>
                  {" "}
                  <div>
                    <h3>{t("Industrial projects")}</h3>
                    <p>{t("Work on cement plants, steelworks and oil & gas sites across Algeria.")}</p>
                  </div>
                </li>
                <li>
                  {" "}
                  <span className="cv-perks__icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M22 10 12 5 2 10l10 5 10-5z" />
                      <path d="M6 12v5c3 2 9 2 12 0v-5" />
                    </svg>
                  </span>
                  {" "}
                  <div>
                    <h3>{t("Continuous training")}</h3>
                    <p>{t("Learn from experienced engineers and technicians on real projects.")}</p>
                  </div>
                </li>
                <li>
                  {" "}
                  <span className="cv-perks__icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                      <path d="m9 12 2 2 4-4" />
                    </svg>
                  </span>
                  {" "}
                  <div>
                    <h3>{t("Safety first")}</h3>
                    <p>{t("An ISO 45001 certified company where everyone goes home safe.")}</p>
                  </div>
                </li>
              </ul>
            </article>
            <article className="cv-panel cv-panel--dark" data-reveal="" style={{ "--reveal-delay": "160ms" }}>
              <h2 className="cv-panel__title">{t("How it works")}</h2>
              <ol className="cv-steps">
                <li>
                  <span>{t("1")}</span>
                  <p>{t("Fill in the form and attach your CV in PDF.")}</p>
                </li>
                <li>
                  <span>{t("2")}</span>
                  <p>{t("Our HR team reviews your profile.")}</p>
                </li>
                <li>
                  <span>{t("3")}</span>
                  <p>{t("We contact you when a position matches your profile.")}</p>
                </li>
              </ol>
            </article>
          </aside>
        </div>
      </section>
      <CvForm wilayas={wilayas} ar={ar} email={FALLBACK_EMAIL} tx={{
        msg: {
          required: t("This field is required."), email: t("Please enter a valid email address."), phone: t("Please enter a valid phone number."),
          date: t("Please enter a valid date of birth."), choose: t("Please select an option."), pdf: t("Please upload your CV as a PDF file."),
          size: t("The file is too large (5 MB maximum)."), consent: t("Please accept the processing of your personal data."),
        },
        selectCommune: t("Select your commune"), selectWilayaFirst: t("Select a wilaya first"),
        labels: {
          dob: t("Date of Birth"), gender: t("Gender"), marital: t("Marital Status"), address: t("Address"), education: t("Education Level"),
          specialty: t("Specialty / Diploma"), job: t("Job / Function"), experience: t("Professional Experience"), application: t("Application"),
        },
        opening: t("Your e-mail app is opening: please attach your CV (PDF) before sending."),
        failed: t("Sending failed. Please try again or contact us by e-mail."),
        doneTitle: t("Thank you!"),
        doneText: t("Your application has been sent. Our HR team will contact you if your profile matches one of our positions."),
      }} />
    </main>
  );
}
