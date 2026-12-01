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
    <dialog ref={ref} id="cert-modal" aria-label={label}
      className="[border:0] p-0 [background:transparent] max-w-[min(92vw,760px)] max-h-[92vh] overflow-visible open:[animation:modal-in_380ms_var(--ease-out)] backdrop:[background:rgba(10,10,11,0.85)] backdrop:[backdrop-filter:blur(6px)]"
      onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <button type="button" aria-label={closeLabel} onClick={() => ref.current?.close()}
        className="absolute top-[-18px] end-[-18px] size-11 rounded-[50%] grid place-items-center [background:var(--c-red)] text-[#fff] [box-shadow:var(--sh-md)]"><IconClose className="size-5" /></button>
      {/* eslint-disable-next-line @next/next/no-img-element -- certificate scan of unknown size, filled on demand */}
      {img.src ? <img src={img.src} alt={img.alt} className={CERT_IMG} /> : <img alt="" className={CERT_IMG} />}
    </dialog>
  );
}

const CERT_IMG = "max-h-[88vh] w-auto mx-auto rounded-md [box-shadow:var(--sh-lg)]";
