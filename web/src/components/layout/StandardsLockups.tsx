import { STANDARDS, type Cert } from "@/content/site";
import type { T } from "@/i18n/translate";

/* Where the strip sits: the header bar (white marks, shrinks with the bar),
   the mobile menu, or the footer's bottom bar (dimmed). */
export type LockupsPlace = "header" | "menu" | "footer";

/* Per place: the strip, one lockup, its logo, its numbers. On phones (≤600px) the
   menu and footer strips stay on ONE line: logos, numbers and spacing scale with
   the screen width (vw) instead of squeezing. Arabic keeps the logo on the left of
   its numbers in the header and the menu (flex row would mirror it). */
const STYLES: Record<LockupsPlace, { strip: string; lockup: string; logo: string; nums: string }> = {
  header: {
    strip: "gap-[6px] lte-1540:gap-1 lte-640:hidden nav-tight:gap-1",
    lockup: "rtl:flex-row-reverse nav-nonums:not-first:ps-2",
    logo: "h-7 opacity-90 [filter:brightness(0)_invert(1)] [transition:transform_var(--dur-fast),opacity_var(--dur-fast)] lte-1540:h-6 nav-tight:h-6",
    nums: "opacity-[0.92] header-scrolled:text-[10.5px] nav-nonums:hidden",
  },
  menu: {
    strip: "gap-3 lte-600:gap-0 lte-600:max-w-full",
    lockup: "rtl:flex-row-reverse lte-600:flex-none lte-600:gap-[clamp(4px,1.3vw,7px)] lte-600:not-first:ps-[clamp(6px,2vw,11px)] lte-600:not-first:ms-[clamp(6px,2vw,11px)]",
    logo: "h-10 [transition:transform_var(--dur-fast),opacity_var(--dur-fast)] lte-600:h-[clamp(17px,5.5vw,30px)]",
    nums: "opacity-[0.92] lte-600:text-[length:clamp(7.5px,2.35vw,11px)] lte-600:gap-[2px]",
  },
  footer: {
    strip: "gap-3 lte-600:max-w-full",
    lockup: "lte-600:flex-none lte-600:gap-[clamp(4px,1.3vw,7px)] lte-600:not-first:ps-[clamp(6px,2vw,11px)] lte-600:not-first:ms-[clamp(6px,2vw,11px)]",
    logo: "h-[30px] opacity-55 [filter:brightness(0)_invert(1)] [transition:opacity_var(--dur-fast)] lte-600:h-[clamp(17px,5.5vw,30px)]",
    nums: "opacity-60 lte-600:text-[length:clamp(7.5px,2.35vw,11px)] lte-600:gap-[2px]",
  },
};

/* The number buttons repeat .iso-num in their focus outline so it outranks the
   header's white focus outline ([&_:focus-visible] on the bar), as before. */

/* ONE logo per family + its numbers beside it:
      [ISO logo] ISO 9001 · 14001      [API logo] API 936 · 982      [ASTM]
                 ISO 45001 · 50001                API 560
   Each certified number is a button that opens THAT certificate
   (CertificateDialog listens for clicks on .iso-num). */
export default function StandardsLockups({ t, place }: { t: T; place: LockupsPlace }) {
  const s = STYLES[place];
  const num = (n: string, cert: Cert | null) =>
    cert ? (
      <button key={n} type="button"
        className="iso-num m-0 p-0 [background:none] [border:0] [font:inherit] [letter-spacing:inherit] text-inherit cursor-pointer [transition:opacity_var(--dur-fast)] hover:opacity-75 hover:underline hover:underline-offset-2 focus-visible:opacity-75 focus-visible:underline focus-visible:underline-offset-2 [&.iso-num:focus-visible]:[outline:1px_solid_currentColor] focus-visible:outline-offset-2 focus-visible:rounded-[2px]"
        data-cert={cert.cert} data-cert-alt={t(`${cert.alt} certificate`)} title={t(`${cert.alt} certificate`)}>{n}</button>
    ) : (
      <span key={n}>{n}</span>
    );
  return (
    <div className={"flex items-center " + s.strip} aria-label={t("International standards")}>
      {STANDARDS.map(b => (
        <span key={b.alt}
          className={"inline-flex items-center gap-2 whitespace-nowrap not-first:[border-inline-start:1px_solid_rgba(255,255,255,0.16)] not-first:ps-[11px] " + s.lockup}>
          {/* eslint-disable-next-line @next/next/no-img-element -- small brand marks sized by CSS (height only) */}
          <img className={"w-auto self-center " + s.logo} src={b.logo} alt={t(b.alt)} />
          {b.lines.length > 0 && (
            <span dir="ltr"
              className={"flex flex-col justify-center gap-[3px] text-[#fff] font-bold text-[11px] leading-[1.15] tracking-[0.02em] [font-variant-numeric:tabular-nums] " + s.nums}>
              {b.lines.map((line, i) => (
                <span className="block" key={i}>
                  {line.prefix}{" "}
                  {line.certs.flatMap(([n, c], k) => (k ? [<i className="not-italic font-normal opacity-60 px-[3px]" key={"s" + k}>·</i>, num(n, c)] : [num(n, c)]))}
                </span>
              ))}
            </span>
          )}
        </span>
      ))}
    </div>
  );
}
