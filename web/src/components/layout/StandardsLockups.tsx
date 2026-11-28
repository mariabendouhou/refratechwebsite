import { STANDARDS, type Cert } from "@/content/site";
import type { T } from "@/i18n/translate";

/* ONE logo per family + its numbers beside it:
      [ISO logo] ISO 9001 · 14001      [API logo] API 936 · 982      [ASTM]
                 ISO 45001 · 50001                API 560
   Each certified number is a button that opens THAT certificate
   (CertificateDialog listens for clicks on .iso-num). */
export default function StandardsLockups({ t }: { t: T }) {
  const num = (n: string, cert: Cert | null) =>
    cert ? (
      <button key={n} type="button" className="iso-num" data-cert={cert.cert} data-cert-alt={t(`${cert.alt} certificate`)} title={t(`${cert.alt} certificate`)}>{n}</button>
    ) : (
      <span key={n} className="std-num">{n}</span>
    );
  return (
    <div className="iso-badges" aria-label={t("International standards")}>
      {STANDARDS.map(b => (
        <span className="std-lockup" key={b.alt}>
          {/* eslint-disable-next-line @next/next/no-img-element -- small brand marks sized by CSS (height only) */}
          <img src={b.logo} alt={t(b.alt)} />
          {b.lines.length > 0 && (
            <span className="std-nums" dir="ltr">
              {b.lines.map((line, i) => (
                <span className="std-line" key={i}>
                  {line.prefix}{" "}
                  {line.certs.flatMap(([n, c], k) => (k ? [<i className="std-sep" key={"s" + k}>·</i>, num(n, c)] : [num(n, c)]))}
                </span>
              ))}
            </span>
          )}
        </span>
      ))}
    </div>
  );
}
