import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getLocale, pageHref, type LocaleParams } from "@/i18n/server";
import { getTranslator, type T } from "@/i18n/translate";
import { pageMetadata } from "@/lib/metadata";
import ContactForm from "@/components/forms/ContactForm";
import DatePicker from "@/components/forms/DatePicker";
import { FALLBACK_EMAIL } from "@/content/site";
import { PARTS, MAX_FILES, MAX_MB, type Question } from "@/content/contact-form";
import { CONTAINER } from "@/components/ui/shared";
import * as F from "@/components/forms/classes";
import * as C from "@/components/forms/cv-classes";
import * as CT from "@/components/forms/contact-classes";
import * as H from "@/components/home/home-classes";
import ConsentMap from "@/components/ui/ConsentMap";

export async function generateMetadata(props: LocaleParams): Promise<Metadata> {
  return pageMetadata(await getLocale(props), "quote", "REFRATECH SPA - Get a Quote", "Request a quote or a technical study from REFRATECH: tell us about your company, your installation and your need.");
}

const CONFIRM = ["ct-confirm", "Confirmation"] as const;
const num = (n: number) => String(n).padStart(2, "0");
const OFFICES = [
  { name: "Headquarters in Oran", mapTitle: "Map — Headquarters in Oran", address: "Hai Ibn Rochd, Avenue des Falaise, Bordj B Bahia Center, Lot No. 112, 6th Floor, Oran",
    link: "https://maps.app.goo.gl/t8LqsvANhMg3Anqv8",
    embed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3239.62947932286!2d-0.6284485241627499!3d35.71073447257785!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xd7e89c51f8ce567%3A0x201910549ced8b69!2ssarl%20RefraTech!5e0!3m2!1sfr!2sdz!4v1756392547440!5m2!1sfr!2sdz" },
  { name: "Annex Algiers", mapTitle: "Map — Annex Algiers", address: "Petit Staoueli, Group 687, 3rd Floor, Dely Ibrahim",
    link: "https://maps.app.goo.gl/nx1qapp3NpvCz44c7",
    embed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3196.717155024935!2d2.9543975!3d36.753359700000004!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x128fb1023636867b%3A0x7ac91dd8299fed2f!2sRefratech%20Alg%C3%A9rie!5e0!3m2!1sen!2sdz!4v1780498894523!5m2!1sen!2sdz" },
];

const Ok = () => <svg className={F.ICON_OK} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>;
const Err = () => (
  <svg className={F.ICON_ERROR} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 8v4M12 16h.01" />
  </svg>
);
const Star = ({ t }: { t: T }) => <span className={F.REQ}>{t("*")}</span>;

/** One question: a field wrapper carrying data-q (its label, for the e-mail) and the error line. */
function Q({ q, t, locale }: { q: Question; t: T; locale: string }) {
  const id = `q-${q.name}`, err = `${id}-err`, hint = q.hint ? `${id}-hint` : undefined;
  const describedBy = [hint, err].filter(Boolean).join(" ");
  const span = q.wide ? " " + F.SPAN_2 : "";
  const label = t(q.label);
  if (q.kind === "title") return <h4 className={CT.PART_SUBTITLE + " " + F.SPAN_2}>{label}</h4>;
  if (q.kind === "one" || q.kind === "many") {
    const other = q.options.some(([v]) => v === "other");
    return (
      <>
      <div className={F.FIELD + span} role={q.kind === "one" ? "radiogroup" : "group"} aria-labelledby={`${id}-t`} aria-describedby={describedBy}
        data-q={label} data-group={q.req ? "required" : ""}>
        <span className={C.CHOICE_TITLE} id={`${id}-t`}>{label}{q.req && <>{" "}<Star t={t} /></>}</span>
        {hint && <p className={CT.HINT + " -mt-1 mb-2"} id={hint}>{t(q.hint!)}</p>}
        <div className={CT.CHOICES}>
          {q.options.map(([value, text]) => (
            <label key={value} className={C.PILL}>
              <input className={C.PILL_INPUT} type={q.kind === "one" ? "radio" : "checkbox"} name={q.name} defaultValue={value} />
              <span className={CT.PILL_TEXT}>{t(text)}</span>
            </label>
          ))}
        </div>
        <p className={F.FIELD_ERROR} id={err} aria-live="polite" />
      </div>
      {/* "Other" chosen: the visitor writes it (ContactForm shows it and makes it required) */}
      {other && (
        <div className={F.FIELD + " " + F.SPAN_2} data-other-for={q.name} data-when="other" hidden>
          <input className={F.INPUT} id={`${id}-other`} name={`${q.name}Other`} type="text" placeholder=" " disabled aria-describedby={`${id}-other-err`} />
          <label className={F.LABEL} htmlFor={`${id}-other`}>{t("Please specify")} <Star t={t} /></label>
          <Ok />
          <Err />
          <p className={F.FIELD_ERROR} id={`${id}-other-err`} aria-live="polite" />
        </div>
      )}
      {/* An option that asks for a date (e.g. "Set an appointment"): opens the date picker, required while chosen */}
      {q.kind === "one" && q.date && (
        <div className={F.FIELD + " " + F.SPAN_2} data-other-for={q.name} data-when={q.date.when} hidden>
          <DatePicker id={`${id}-date`} name={q.date.name} locale={locale} describedBy={`${id}-date-err`} texts={{ prev: t("Previous month"), next: t("Next month"), year: t("Choose a year") }} disabled />
          <label className={F.LABEL} htmlFor={`${id}-date`}>{t(q.date.label)} <Star t={t} /></label>
          <Ok />
          <Err />
          <p className={F.FIELD_ERROR} id={`${id}-date-err`} aria-live="polite" />
        </div>
      )}
      {/* An option that asks for more (e.g. "Another person": their contact details), shown and sent only while chosen */}
      {q.kind === "one" && q.group && (
        <fieldset className={F.SPAN_2 + " " + F.FORM_GRID + " m-0 p-0 border-0 min-w-0"} data-group-for={q.name} data-when={q.group.when} hidden disabled>
          {q.group.questions.map(g => <Q key={g.name} q={g} t={t} locale={locale} />)}
        </fieldset>
      )}
      </>
    );
  }
  if (q.kind === "files") {
    return (
      <div className={C.UPLOAD} data-q={label} data-group={q.req ? "required" : ""}
        data-min={q.min?.count} data-min-msg={q.min && t(q.min.error)}>
        <span className={CT.SLOT_TITLE} id={`${id}-t`}>{label}{q.req && <>{" "}<Star t={t} /></>}</span>
        <input className={C.UPLOAD_INPUT} id={id} name={q.name} type="file" multiple accept={q.accept} aria-labelledby={`${id}-t`} aria-describedby={`${id}-hint ${err}`} />
        <label className={CT.ZONE} htmlFor={id}>
          <span className={C.UPLOAD_ICON} aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
              <path d="M14 3v6h6M12 18v-6M9 15l3-3 3 3" />
            </svg>
          </span>
          <span className={C.UPLOAD_TEXT}><strong>{t("Click to upload")}</strong> <span>{t("or drag and drop your files here")}</span></span>
          <span className={C.UPLOAD_HINT} id={`${id}-hint`} translate="no">{`${q.formats}, ${t(q.accept.includes(".mp4") ? "20 MB per file, 200 MB per video" : "20 MB maximum per file")}`}</span>
          {q.min && <span className={C.UPLOAD_HINT + " font-semibold text-text"}>{t(q.min.hint)}</span>}
        </label>
        <ul className={CT.LIST} aria-label={label} />
        <p className={F.FIELD_ERROR} id={err} aria-live="polite" />
      </div>
    );
  }
  const common = { id, name: q.name, required: q.req, "aria-describedby": describedBy };
  return (
    <div className={F.FIELD + span} data-q={label}>
      {q.kind === "area"
        ? <textarea className={F.TEXTAREA_SHORT} rows={4} placeholder={hint ? t(q.hint!) : " "} {...common} />
        : q.type === "date"
          ? <DatePicker id={id} name={q.name} locale={locale} describedBy={describedBy} required={q.req}
              texts={{ prev: t("Previous month"), next: t("Next month"), year: t("Choose a year") }} />
          : <input className={F.INPUT} type={q.type ?? "text"} placeholder=" " autoComplete={q.auto} min={q.type === "number" ? 1 : undefined}
              dir={q.type === "tel" || q.type === "email" ? "ltr" : undefined} {...common} />}
      <label className={q.kind === "area" ? F.LABEL_STATIC : F.LABEL} htmlFor={id}>{label}{q.req && <>{" "}<Star t={t} /></>}</label>
      <Ok />
      {q.req && <Err />}
      {hint && q.kind !== "area" && <p className={CT.HINT} id={hint}>{t(q.hint!)}</p>}
      <p className={F.FIELD_ERROR} id={err} aria-live="polite" />
    </div>
  );
}

export default async function QuotePage(props: LocaleParams) {
  const locale = await getLocale(props);
  const t = getTranslator(locale, ["pages", "forms"]);
  const mapLabels = { notice: t("This map is provided by Google Maps, which may set cookies. It loads only if you accept cookies."), show: t("Show the map") };
  /* Every part is numbered and listed in the index; a part's subsection that only opens for some purposes starts closed. */
  const parts = PARTS.map((p, i) => ({ ...p, open: true, n: i + 1 }));
  const confirmN = parts.length + 1;
  const index = [...parts.map(p => ({ id: p.id, title: p.title, open: p.open, n: p.n })), { id: CONFIRM[0], title: CONFIRM[1], open: true, n: confirmN }];
  return (
    <main id="main">
      {/* ================= HERO: the /cv hero ================= */}
      <section className={C.HERO} aria-labelledby="page-title">
        <div className={H.HERO_MEDIA} aria-hidden="true">
          <Image src="/assets/img/solutions/inspection.webp" alt="" fetchPriority="high" width={1920} height={1200} loading="eager" />
        </div>
        <div className={CONTAINER}>
          <h1 className={C.HERO_TITLE} id="page-title">{t("Get a Quote")}</h1>
          <p className={C.HERO_LEAD}>{t("Tell us about your company, your installation and your need. Our sales and technical teams study every request.")}</p>
        </div>
      </section>
      {/* ================= QUESTIONNAIRE, with the sticky index of its parts beside it ================= */}
      <section className={H.STATS_BAND} aria-label={t("Get a Quote")}>
        <div className={CONTAINER + " " + C.GRID}>
          <div className={C.FORM}>
            <p className={C.INTRO}>
              {t("This form helps us understand your company, your installation and the need you want our support for. Fields marked * are needed for the first study; leave the others empty if you don't have the information.")}
            </p>
            <form id="contactForm" noValidate>
              {/* Anti-spam: a field people never see (bots fill it) and the time the page was ready; checked again by the API. */}
              <div className="absolute w-px h-px overflow-hidden [clip-path:inset(50%)]" aria-hidden="true">
                <label>Fax <input type="text" name="faxNumber" tabIndex={-1} autoComplete="off" /></label>
              </div>
              <input type="hidden" name="startedAt" />
              {parts.map(p => (
                <fieldset key={p.id} className={C.STEP} id={p.id} data-part={p.title}>
                  <legend className={CT.STEP_TITLE}>
                    <span className={C.STEP_NUM + " part-num"} aria-hidden="true">{num(p.n)}</span>
                    {t(p.title)}
                  </legend>
                  {p.subtitle && <h3 className={CT.PART_SUBTITLE}>{t(p.subtitle)}</h3>}
                  {p.intro && <p className={CT.PART_INTRO}>{t(p.intro)}</p>}
                  <div className={F.FORM_GRID}>
                    {p.questions.map(q => <Q key={q.name} q={q} t={t} locale={locale} />)}
                  </div>
                  {p.sub && (
                    <fieldset className={CT.SUB} data-show={p.sub.show} aria-labelledby={`${p.id}-sub`} hidden disabled>
                      <h3 className={CT.SUB_TITLE} id={`${p.id}-sub`}>{t(p.sub.title)}</h3>
                      <div className={F.FORM_GRID}>
                        {p.sub.questions.map(q => <Q key={q.name} q={q} t={t} locale={locale} />)}
                      </div>
                    </fieldset>
                  )}
                  {p.id === "ct-files" && <p className={CT.FILES_NOTE}>{t("Up to 10 files in total.")}</p>}
                </fieldset>
              ))}
              {/* Confirmation (law 18-07) */}
              <fieldset className={C.STEP} id={CONFIRM[0]}>
                <legend className={CT.STEP_TITLE}>
                  <span className={C.STEP_NUM + " part-num"} aria-hidden="true">{num(confirmN)}</span>
                  {t(CONFIRM[1])}
                </legend>
                <div className={F.FIELD}>
                  <label className={C.CONSENT_BOX}>
                    <input className={C.CONSENT_INPUT} type="checkbox" id="consent" name="consent" defaultValue="yes" required aria-describedby="consent-err" />
                    <span className={C.CONSENT_CHECK} aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                    </span>
                    <span className={C.CONSENT_TEXT}>
                      {t("I confirm that the information provided is accurate to the best of my knowledge, and I agree that REFRATECH SPA may use it to handle my request and contact me about it.")}
                      {" "}<span className={F.REQ}>{t("*")}</span>
                    </span>
                  </label>
                  <p className={F.FIELD_ERROR} id="consent-err" aria-live="polite" />
                  <p className={CT.HINT + " mt-3 max-w-[70ch]"}>{t("Your information is used to qualify your request and pass it to the right people at REFRATECH SPA.")}{" "}<Link className="underline underline-offset-[3px] hover:text-red-deep" href={pageHref(locale, "privacy")}>{t("Privacy notice")}</Link></p>
                </div>
              </fieldset>
              <div className={C.ACTIONS}>
                <button className={C.SUBMIT} type="submit">
                  {t("Send my request")}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </button>
                <p className={C.STATUS} id="form-status" role="status" />
              </div>
            </form>
          </div>
          {/* ---------- Index of the open parts (marked by the site scroll-spy), then the phone for urgent requests ---------- */}
          <aside className={C.ASIDE} aria-label={t("Request Form")}>
            <nav className={C.INDEX} data-scrollspy="" aria-label={t("Request Form")}>
              <h2 className={C.ASIDE_TITLE}>{t("Request Form")}</h2>
              <ul className={H.SX_LIST}>
                {index.map(p => (
                  <li key={p.id} data-for={p.id}>
                    <a className={C.INDEX_LINK} href={`#${p.id}`} aria-current={p.n === 1 ? "true" : "false"}>
                      <span className={H.SX_HEAD}>
                        <span className={H.SX_LINE} aria-hidden="true" />
                        <span className={C.NUM + " part-num"}>{num(p.n)}</span>
                        <span className={C.INDEX_NAME}>{t(p.title)}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        </div>
      </section>
      <div className={CONTAINER} aria-hidden="true"><hr className={H.SECTION_RULE} /></div>
      {/* ================= TALK TO OUR TEAMS: hairline rows, like the home key figures ================= */}
      <section className={CT.BAND} aria-labelledby="teams-title">
        <div className={CONTAINER + " " + CT.TEAMS_GRID}>
          <div>
            <h2 className={H.STATS_TITLE} id="teams-title" data-reveal="">{t("Talk to our teams")}</h2>
            <p className={CT.TEAMS_LEAD} data-reveal="">{t("Prefer to call or write? Reach the department that handles your request.")}</p>
          </div>
          <dl className={CT.ROWS} data-reveal="">
            <div className={CT.ROW}>
              <dt className={CT.ROW_LABEL}>{t("National Sales Department")}</dt>
              <dd className={CT.ROW_VALUE}>
                <a className={CT.LTR} href="tel:+213770318916">{t("+213 (0) 770 31 89 16")}</a>
                <a className={CT.LTR} href="tel:+21340477482">{t("+213 (0) 40 47 74 82")}</a>
                <a className={CT.LTR} href="mailto:commercial@refratechalgerie.com">{t("commercial@refratechalgerie.com")}</a>
              </dd>
            </div>
            <div className={CT.ROW}>
              <dt className={CT.ROW_LABEL}>{t("International Sales Department")}</dt>
              <dd className={CT.ROW_VALUE}>
                <a className={CT.LTR} href="tel:+213770318916">{t("+213 (0) 770 31 89 16")}</a>
                <a className={CT.LTR} href="mailto:foreigntrade@refratechalgerie.com">{t("foreigntrade@refratechalgerie.com")}</a>
              </dd>
            </div>
            <div className={CT.ROW}>
              <dt className={CT.ROW_LABEL}>{t("Business Hours")}</dt>
              <dd className={CT.ROW_VALUE}>
                <span><strong>{t("Oran:")}</strong>{t(" Sunday - Thursday: 8:00 AM - 4:00 PM")}</span>
                <span><strong>{t("Algiers:")}</strong>{t(" Sunday - Thursday: 9:00 AM - 5:00 PM")}</span>
                <span className={CT.ROW_NOTE}>{t("For urgent questions outside of business hours, please send us an email and we will respond as soon as possible.")}</span>
              </dd>
            </div>
          </dl>
        </div>
      </section>
      <div className={CONTAINER} aria-hidden="true"><hr className={H.SECTION_RULE} /></div>
      {/* ================= OUR OFFICES: each map with a flat row under it ================= */}
      <section className={CT.BAND} aria-labelledby="offices-title">
        <div className={CONTAINER}>
          <h2 className={H.STATS_TITLE} id="offices-title" data-reveal="">{t("Our offices")}</h2>
          <div className={CT.OFFICES}>
            {OFFICES.map(o => (
              <article key={o.name} data-reveal="">
                <div className={CT.OFFICE_MAP}>
                  <ConsentMap title={t(o.mapTitle)} src={o.embed} labels={mapLabels} />
                </div>
                <div className={CT.OFFICE_BAR}>
                  <div>
                    <h3 className={CT.OFFICE_NAME}>{t(o.name)}</h3>
                    <p className={CT.OFFICE_ADDR}>{t(o.address)}</p>
                  </div>
                  <a className={CT.OFFICE_BTN} href={o.link} target="_blank" rel="noopener">
                    {t("Open in Google Maps")}
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <ContactForm email={FALLBACK_EMAIL} tx={{
        msg: {
          required: t("This field is required."), email: t("Please enter a valid email address."), phone: t("Please enter a valid phone number."),
          choose: t("Please select an option."), files: t("Please attach at least one file."), consent: t("Please confirm the information to send your request."),
          rejected: t("Some files were not added: wrong type or too large."), tooMany: t("You can attach up to 10 files in total."),
        },
        remove: t("Remove file"), attach: t("Please attach these files to this e-mail:"), request: t("Request"),
        opening: t("Your e-mail app is opening: please attach your files before sending."),
        failed: t("Sending failed. Please try again or contact us by e-mail."),
        doneTitle: t("Thank you!"), doneText: t("Your request has been sent. Our team will study it and contact you soon."),
      }} maxFiles={MAX_FILES} maxMb={MAX_MB} />
    </main>
  );
}
