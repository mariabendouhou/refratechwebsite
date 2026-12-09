import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getLocale, type LocaleParams } from "@/i18n/server";
import { getTranslator } from "@/i18n/translate";
import { pageMetadata } from "@/lib/metadata";
import CvForm from "@/components/forms/CvForm";
import DatePicker from "@/components/forms/DatePicker";
import { getPositions, getWilayas } from "@/services/content";
import { FALLBACK_EMAIL } from "@/content/site";
import { CONTAINER } from "@/components/ui/shared";
import * as F from "@/components/forms/classes";
import * as C from "@/components/forms/cv-classes";
import * as H from "@/components/home/home-classes";

/** The form's parts, in order: the fieldset ids and the names the index links to. */
const PARTS = [["cv-personal", "Personal Information"], ["cv-address", "Address"], ["cv-profile", "Education & Profile"], ["cv-file", "Your CV"]];
const STEPS = ["Fill in the form and attach your CV in PDF.", "Our HR team reviews your profile.", "We contact you when a position matches your profile."];

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  return pageMetadata(await getLocale(props), "cv", "REFRATECH SPA - Submit Your CV", "Join the REFRATECH team. Submit your CV and our HR team will contact you when a position matches your profile.");
}

export default async function CvPage(props: LocaleParams) {
  const locale = await getLocale(props);
  const t = getTranslator(locale, ["pages","forms"]);
  const [wilayas, positions] = await Promise.all([getWilayas(), getPositions()]);
  const ar = locale === "ar";
  return (
    <main id="main">
      {/* ================= HERO: the home hero, compact (dark gradient on the copy side) ================= */}
      <section className={C.HERO} aria-labelledby="page-title">
        <div className={H.HERO_MEDIA} aria-hidden="true">
          <Image src="/assets/img/solutions/study.webp" alt="" fetchPriority="high" width={1920} height={1200} loading="eager" />
        </div>
        <div className={CONTAINER}>
          {/* The one step back from the form: no breadcrumb (home and careers have none, the logo links home) */}
          <Link className={C.BACK} href={`/${locale}/careers`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
            {t("Careers")}
          </Link>
          <h1 className={C.HERO_TITLE} id="page-title">{t("Submit Your CV")}</h1>
          <p className={C.HERO_LEAD}>{t("Join a team of experts shaping the future of refractory solutions in Algeria and beyond.")}</p>
          {/* Filled and shown by CvForm when the page is opened from an opening (?position=<slug>) */}
          <p className={C.POSITION_NOTE} id="cv-position" hidden>{t("Applying for:")} <strong /></p>
        </div>
      </section>
      {/* ================= FORM, with the sticky index of its parts beside it ================= */}
      <section className={H.STATS_BAND} aria-label={t("Application")}>
        <div className={CONTAINER + " " + C.GRID}>
          {/* ---------- Form ---------- */}
          <div className={C.FORM}>
            <p className={C.INTRO}>
              {t("Fill in the form below and attach your CV. Our HR team reviews every application and will contact you when a position matches your profile.")}
            </p>
            <form id="cvForm" noValidate>
              <input type="hidden" name="position" />
              {/* 1. Personal information */}
              <fieldset className={C.STEP} id="cv-personal">
                {" "}
                <legend className={C.STEP_TITLE}>
                  <span className={C.STEP_NUM} aria-hidden="true">{t("01")}</span>
                  {t("Personal Information")}
                </legend>
                {" "}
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
                    <input className={F.INPUT} id="phone" name="phone" type="tel" placeholder=" " required autoComplete="tel" dir="ltr" aria-describedby="phone-err" />
                    {" "}
                    <label className={F.LABEL} htmlFor="phone">
                      {t("Phone Number ")}
                      <span className={F.REQ}>{t("*")}</span>
                    </label>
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
                    <DatePicker id="birthDate" name="birthDate" locale={locale} describedBy="birthDate-err" required
                      texts={{ prev: t("Previous month"), next: t("Next month"), year: t("Choose a year") }} />
                    {" "}
                    <label className={F.LABEL} htmlFor="birthDate">
                      {t("Date of Birth ")}
                      <span className={F.REQ}>{t("*")}</span>
                    </label>
                    {" "}
                    <svg className={F.ICON_ERROR} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 8v4M12 16h.01" />
                    </svg>
                    <p className={F.FIELD_ERROR} id="birthDate-err" aria-live="polite" />
                  </div>
                  <div className={F.FIELD}>
                    {" "}
                    <select className={F.SELECT} id="maritalStatus" name="maritalStatus">
                      <option value="">{t("Select")}</option>
                      <option value="single">{t("Single")}</option>
                      <option value="married">{t("Married")}</option>
                      <option value="divorced">{t("Divorced")}</option>
                      <option value="widowed">{t("Widowed")}</option>
                    </select>
                    {" "}
                    <label className={F.LABEL_STATIC} htmlFor="maritalStatus">{t("Marital Status")}</label>
                    {" "}
                    <svg className={F.ICON_OK} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                  </div>
                  <div className={F.FIELD + " " + F.SPAN_2} role="radiogroup" aria-labelledby="gender-t" aria-describedby="gender-err" data-required="">
                    {" "}
                    <span className={C.CHOICE_TITLE} id="gender-t">
                      {t("Gender ")}
                      <span className={F.REQ}>{t("*")}</span>
                    </span>
                    {" "}
                    <div className={C.CHOICE_OPTIONS}>
                      {" "}
                      <label className={C.PILL}>
                        <input className={C.PILL_INPUT} type="radio" name="gender" defaultValue="male" required />
                        <span className={C.PILL_TEXT}>{t("Male")}</span>
                      </label>
                      {" "}
                      <label className={C.PILL}>
                        <input className={C.PILL_INPUT} type="radio" name="gender" defaultValue="female" />
                        <span className={C.PILL_TEXT}>{t("Female")}</span>
                      </label>
                      {" "}
                    </div>
                    <p className={F.FIELD_ERROR} id="gender-err" aria-live="polite" />
                  </div>
                </div>
              </fieldset>
              {/* 2. Address */}
              <fieldset className={C.STEP} id="cv-address">
                {" "}
                <legend className={C.STEP_TITLE}>
                  <span className={C.STEP_NUM} aria-hidden="true">{t("02")}</span>
                  {t("Address")}
                </legend>
                {" "}
                <div className={F.FORM_GRID}>
                  <div className={F.FIELD}>
                    {" "}
                    <select className={F.SELECT} id="wilaya" name="wilaya" required translate="no" aria-describedby="wilaya-err">
                      <option value="">{t("Select your wilaya")}</option>
                      {wilayas.map(w => <option key={w.code} value={w.code}>{`${w.code} - ${ar ? w.ar : w.fr}`}</option>)}
                    </select>
                    {" "}
                    <label className={F.LABEL_STATIC} htmlFor="wilaya">
                      {t("Wilaya ")}
                      <span className={F.REQ}>{t("*")}</span>
                    </label>
                    {" "}
                    <svg className={F.ICON_OK} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                    <svg className={F.ICON_ERROR} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 8v4M12 16h.01" />
                    </svg>
                    <p className={F.FIELD_ERROR} id="wilaya-err" aria-live="polite" />
                  </div>
                  <div className={F.FIELD}>
                    {" "}
                    <select className={F.SELECT} id="commune" name="commune" required disabled translate="no" aria-describedby="commune-err"><option value="">{t("Select a wilaya first")}</option></select>
                    {" "}
                    <label className={F.LABEL_STATIC} htmlFor="commune">
                      {t("Commune ")}
                      <span className={F.REQ}>{t("*")}</span>
                    </label>
                    {" "}
                    <svg className={F.ICON_OK} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                    <svg className={F.ICON_ERROR} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 8v4M12 16h.01" />
                    </svg>
                    <p className={F.FIELD_ERROR} id="commune-err" aria-live="polite" />
                  </div>
                </div>
              </fieldset>
              {/* 3. Education & profile */}
              <fieldset className={C.STEP} id="cv-profile">
                {" "}
                <legend className={C.STEP_TITLE}>
                  <span className={C.STEP_NUM} aria-hidden="true">{t("03")}</span>
                  {t("Education & Profile")}
                </legend>
                {" "}
                <div className={F.FORM_GRID}>
                  <div className={F.FIELD}>
                    {" "}
                    <select className={F.SELECT} id="education" name="education" required aria-describedby="education-err">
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
                    <label className={F.LABEL_STATIC} htmlFor="education">
                      {t("Education Level ")}
                      <span className={F.REQ}>{t("*")}</span>
                    </label>
                    {" "}
                    <svg className={F.ICON_OK} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                    <svg className={F.ICON_ERROR} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 8v4M12 16h.01" />
                    </svg>
                    <p className={F.FIELD_ERROR} id="education-err" aria-live="polite" />
                  </div>
                  <div className={F.FIELD}>
                    {" "}
                    <input className={F.INPUT} id="specialty" name="specialty" type="text" placeholder=" " />
                    {" "}
                    <label className={F.LABEL} htmlFor="specialty">{t("Specialty / Diploma")}</label>
                    {" "}
                    <svg className={F.ICON_OK} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                  </div>
                  <div className={F.FIELD}>
                    {" "}
                    <select className={F.SELECT} id="jobField" name="jobField" required aria-describedby="jobField-err">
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
                    <label className={F.LABEL_STATIC} htmlFor="jobField">
                      {t("Job / Function ")}
                      <span className={F.REQ}>{t("*")}</span>
                    </label>
                    {" "}
                    <svg className={F.ICON_OK} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                    <svg className={F.ICON_ERROR} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 8v4M12 16h.01" />
                    </svg>
                    <p className={F.FIELD_ERROR} id="jobField-err" aria-live="polite" />
                  </div>
                  <div className={F.FIELD}>
                    {" "}
                    <select className={F.SELECT} id="experience" name="experience">
                      <option value="">{t("Select")}</option>
                      <option value="0">{t("No experience")}</option>
                      <option value="1">{t("Less than 2 years")}</option>
                      <option value="2">{t("2 to 5 years")}</option>
                      <option value="5">{t("5 to 10 years")}</option>
                      <option value="10">{t("More than 10 years")}</option>
                    </select>
                    {" "}
                    <label className={F.LABEL_STATIC} htmlFor="experience">{t("Professional Experience")}</label>
                    {" "}
                    <svg className={F.ICON_OK} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                  </div>
                </div>
              </fieldset>
              {/* 4. CV upload */}
              <fieldset className={C.STEP} id="cv-file">
                {" "}
                <legend className={C.STEP_TITLE}>
                  <span className={C.STEP_NUM} aria-hidden="true">{t("04")}</span>
                  {t("Your CV")}
                </legend>
                {" "}
                <div className={C.UPLOAD} data-required="">
                  {" "}
                  <input className={C.UPLOAD_INPUT} id="cvFile" name="cv" type="file" accept="application/pdf,.pdf" required aria-describedby="cvFile-hint cvFile-err" />
                  {" "}
                  <label className={C.UPLOAD_ZONE} htmlFor="cvFile">
                    {" "}
                    <span className={C.UPLOAD_ICON} aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
                        <path d="M14 3v6h6M12 18v-6M9 15l3-3 3 3" />
                      </svg>
                    </span>
                    {" "}
                    <span className={C.UPLOAD_TEXT}>
                      <strong>{t("Click to upload")}</strong>
                      {" "}
                      <span>{t("or drag and drop your CV here")}</span>
                    </span>
                    {" "}
                    <span className={C.UPLOAD_HINT} id="cvFile-hint">{t("PDF only, 5 MB maximum")}</span>
                    {" "}
                  </label>
                  {" "}
                  <div className={C.UPLOAD_FILE} hidden>
                    {" "}
                    <span className={C.UPLOAD_BADGE} aria-hidden="true">{t("PDF")}</span>
                    {" "}
                    <span className={C.UPLOAD_META}>
                      <span className={C.UPLOAD_NAME} translate="no" />
                      <span className={C.UPLOAD_SIZE} translate="no" />
                    </span>
                    {" "}
                    <button className={C.UPLOAD_REMOVE} type="button" aria-label={t("Remove file")}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
                    </button>
                    {" "}
                  </div>
                  <p className={F.FIELD_ERROR} id="cvFile-err" aria-live="polite" />
                </div>
                <div className={F.FIELD + " mt-4"}>
                  {" "}
                  <textarea className={F.TEXTAREA_SHORT} id="message" name="message" rows={4} placeholder={t("Tell us briefly about yourself and the position you are looking for...")} />
                  {" "}
                  <label className={F.LABEL_STATIC} htmlFor="message">{t("Message (optional)")}</label>
                  {" "}
                </div>
              </fieldset>
              {/* Consent (law 18-07) */}
              <div className={C.CONSENT} data-required="">
                {" "}
                <label className={C.CONSENT_BOX}>
                  {" "}
                  <input className={C.CONSENT_INPUT} type="checkbox" id="consent" name="consent" defaultValue="yes" required aria-describedby="consent-err" />
                  {" "}
                  <span className={C.CONSENT_CHECK} aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                  </span>
                  {" "}
                  <span className={C.CONSENT_TEXT}>
                    {t("In accordance with Law No. 18-07 on the protection of personal data, I agree that my data will be collected and processed by REFRATECH SPA solely for the purpose of managing my application and the recruitment process.")}
                  </span>
                  {" "}
                </label>
                {" "}
                <p className={F.FIELD_ERROR} id="consent-err" aria-live="polite" />
              </div>
              <div className={C.ACTIONS}>
                {" "}
                <button className={C.SUBMIT} type="submit">
                  {t("Submit My Application ")}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </button>
                {" "}
                <p className={C.STATUS} id="form-status" role="status" />
              </div>
            </form>
          </div>
          {/* ---------- Index of the form's parts (left; marked by the site scroll-spy), then how applying works ---------- */}
          <aside className={C.ASIDE} aria-label={t("Application Form")}>
            <nav className={C.INDEX} data-scrollspy="" aria-label={t("Application Form")}>
              <h2 className={C.ASIDE_TITLE}>{t("Application Form")}</h2>
              <ul className={H.SX_LIST}>
                {PARTS.map(([id, name], n) => (
                  <li key={id}>
                    <a className={C.INDEX_LINK} href={`#${id}`} aria-current={n === 0 ? "true" : "false"}>
                      <span className={H.SX_HEAD}>
                        <span className={H.SX_LINE} aria-hidden="true" />
                        <span className={C.NUM}>{String(n + 1).padStart(2, "0")}</span>
                        <span className={C.INDEX_NAME}>{t(name)}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div>
              <h2 className={C.ASIDE_TITLE}>{t("How it works")}</h2>
              <ol className={C.HOW}>
                {STEPS.map((x, n) => (
                  <li key={x} className={C.HOW_ITEM}>
                    <span className={C.NUM}>{String(n + 1).padStart(2, "0")}</span>
                    <p className={C.HOW_TEXT}>{t(x)}</p>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </section>
      <CvForm wilayas={wilayas} ar={ar} email={FALLBACK_EMAIL}
        positions={positions.map(p => ({ slug: p.slug, jobField: p.jobField, title: (p[locale] ?? p.en).title }))} tx={{
        msg: {
          required: t("This field is required."), email: t("Please enter a valid email address."), phone: t("Please enter a valid phone number."),
          date: t("Please enter a valid date of birth."), choose: t("Please select an option."), pdf: t("Please upload your CV as a PDF file."),
          size: t("The file is too large (5 MB maximum)."), consent: t("Please accept the processing of your personal data."),
        },
        selectCommune: t("Select your commune"), selectWilayaFirst: t("Select a wilaya first"),
        labels: {
          dob: t("Date of Birth"), gender: t("Gender"), marital: t("Marital Status"), address: t("Address"), education: t("Education Level"),
          specialty: t("Specialty / Diploma"), job: t("Job / Function"), experience: t("Professional Experience"), application: t("Application"),
          position: t("Position"),
        },
        opening: t("Your e-mail app is opening: please attach your CV (PDF) before sending."),
        failed: t("Sending failed. Please try again or contact us by e-mail."),
        doneTitle: t("Thank you!"),
        doneText: t("Your application has been sent. Our HR team will contact you if your profile matches one of our positions."),
      }} />
    </main>
  );
}
