import { STANDARDS } from "@/content/site";
import type { T } from "@/i18n/translate";
import { CONTAINER } from "@/components/ui/shared";
import * as C from "./home-classes";

/* Standards as a ledger: one column per standards body, divided by hairlines (no
   cards): the mark, its full name, then its numbers set large in mono, as the key
   figures are. An ISO number opens its scan in CertificateDialog (it listens for
   clicks on .iso-link); API numbers have no scan, so they are plain readings;
   ASTM has no number, so its column is the mark and name alone.
   Scroll reveal (data-reveal, SiteEffects): the title, then each column in turn
   with its numbers one by one (data-reveal-item). */
/** Same white as the top navbar; the column and number separators take that colour too, so they stay invisible. */
const BAND_BG = "bg-[rgba(255,255,255,0.96)]";
const COLS =
  "m-0 p-0 [list-style:none] grid grid-cols-3 [&>li+li]:[border-inline-start:var(--border-w)_solid_rgba(255,255,255,0.96)] " +
  "lte-899:grid-cols-1 lte-899:[&>li+li]:[border-inline-start:0] lte-899:[&>li+li]:[border-top:var(--border-w)_solid_rgba(255,255,255,0.96)]";
const COL =
  "flex flex-col px-[clamp(1.25rem,0.5rem+2vw,3rem)] first:ps-0 last:pe-0 " +
  "lte-899:px-0 lte-899:py-8 lte-899:first:pt-0 lte-899:last:pb-0";
const MARK = "h-14 w-auto max-w-[170px] object-contain object-left [align-self:flex-start]";
const ORG = "mt-4 mb-6 text-text-muted text-[0.95rem] leading-[1.4] max-w-[24ch] min-h-[2.8em] lte-899:min-h-0"; // two lines, so the number lists line up
const NUMS = "m-0 p-0 [list-style:none] [border-top:var(--border-w)_solid_rgba(255,255,255,0.96)] [&>li]:[border-bottom:var(--border-w)_solid_rgba(255,255,255,0.96)]";
const NUM_BASE =
  "flex w-full items-baseline gap-3 py-3 text-start [direction:ltr] font-mono text-text [font-variant-numeric:tabular-nums]";
const NUM_LINK =
  NUM_BASE + " group/num iso-link cursor-pointer focus-visible:[outline:2px_solid_var(--red-500)] focus-visible:[outline-offset:2px]";
const PREFIX = "text-sm text-graphite-400 w-[2.25rem] flex-none";
const NUM = "font-medium leading-[1] [font-size:clamp(1.6rem,1.2rem+1.1vw,2.25rem)] [transition:color_var(--dur-fast)] group-hover/num:text-red-500";
const GO =
  "ms-auto size-5 self-center text-graphite-400 [transition:transform_var(--dur-fast),color_var(--dur-fast)] " +
  "group-hover/num:text-red-500 group-hover/num:[transform:translate(2px,-2px)]";

const ORG_NAME: Record<string, string> = {
  ISO: "International Organization for Standardization",
  API: "American Petroleum Institute",
  "ASTM International": "ASTM International",
};

export default function CertificatesStrip({ t }: { t: T }) {
  return (
    <section className={C.STATS_BAND + " " + BAND_BG} aria-labelledby="certs-title">
      <div className={CONTAINER}>
        <h2 className={C.STATS_TITLE} id="certs-title" data-reveal="">{t("Aligned with international standards")}</h2>
        <ul className={COLS}>
          {STANDARDS.map((s, i) => {
            const nums = s.lines.flatMap(l => l.certs.map(([n, cert]) => ({ prefix: l.prefix, n, cert })));
            return (
              <li key={s.alt} className={COL} data-reveal="" style={{ "--reveal-delay": `${(i + 1) * 50}ms` }}>
                {/* eslint-disable-next-line @next/next/no-img-element -- standards body mark sized by height */}
                <img className={MARK} src={s.logo} alt={s.alt} loading="lazy" />
                <span className={ORG}>{t(ORG_NAME[s.alt] ?? s.alt)}</span>
                {nums.length > 0 && (
                  <ul className={NUMS}>
                    {nums.map(({ prefix, n, cert }, k) => (
                      <li key={n} data-reveal-item="" style={{ "--k": k }}>
                        {cert
                          ? (
                            <button type="button" className={NUM_LINK} aria-label={`${prefix} ${n}, ${t("View certificate")}`}
                              data-cert={cert.cert} data-cert-alt={t(`${cert.alt} certificate`)}>
                              <span className={PREFIX}>{prefix}</span><span className={NUM}>{n}</span>
                              <svg className={GO} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
                            </button>
                          )
                          : <span className={NUM_BASE}><span className={PREFIX}>{prefix}</span><span className={NUM}>{n}</span></span>}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
