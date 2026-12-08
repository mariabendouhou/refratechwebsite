"use client";

import { useEffect, useRef, useState } from "react";
import { IconClose } from "@/components/ui/icons";
import { DIALOG_BASE, DIALOG_CLOSE, DIALOG_MEDIA_BG } from "@/components/ui/shared";

/* ISO certificate lightbox: any .iso-num / .iso-link (header, mobile menu,
   footer, About page) opens its certificate (data-cert / data-cert-alt). */
export default function CertificateDialog({ label, closeLabel }: { label: string; closeLabel: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [img, setImg] = useState({ src: "", alt: "" });

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest<HTMLElement>(".iso-link, .iso-num");
      const dlg = ref.current;
      if (!a || !dlg?.showModal) return;
      e.preventDefault();
      setImg({ src: a.dataset.cert || "", alt: a.dataset.certAlt || "" });
      dlg.showModal();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <dialog ref={ref} id="cert-modal" aria-label={label}
      className={DIALOG_BASE + " " + DIALOG_MEDIA_BG + " w-auto max-w-[min(92vw,760px)]"}
      onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <button type="button" aria-label={closeLabel} onClick={() => ref.current?.close()}
        className={DIALOG_CLOSE}><IconClose /></button>
      {/* eslint-disable-next-line @next/next/no-img-element -- certificate scan of unknown size, filled on demand */}
      {img.src ? <img src={img.src} alt={img.alt} className={CERT_IMG} /> : <img alt="" className={CERT_IMG} />}
    </dialog>
  );
}

const CERT_IMG = "block max-h-[86vh] w-auto mx-auto p-6";
