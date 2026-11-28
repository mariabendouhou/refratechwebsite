"use client";

import { useEffect, useRef, useState } from "react";
import { IconClose } from "@/components/ui/icons";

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
    <dialog ref={ref} className="cert-modal" id="cert-modal" aria-label={label}
      onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <button className="cert-modal__close" type="button" aria-label={closeLabel} onClick={() => ref.current?.close()}><IconClose /></button>
      {/* eslint-disable-next-line @next/next/no-img-element -- certificate scan of unknown size, filled on demand */}
      {img.src ? <img src={img.src} alt={img.alt} /> : <img alt="" />}
    </dialog>
  );
}
