/* "Download PDF" of the carbon report, made in the browser (no print window, so no
   printer settings can turn it grey). The report is copied into a hidden frame as
   wide as an A4 page inside its margins, laid out with the site's own CSS plus the
   PDF rules of globals.css ([data-report][data-pdf]), drawn to a canvas with
   modern-screenshot, cut into pages between rows and paragraphs, and written as
   a PDF of one JPEG image per page. */

// A4 in PDF points, 12 mm margins (the same page as the print fallback, @page in globals.css)
const PAGE_W = 595.28, PAGE_H = 841.89, MARGIN = 34.016;
const PX_PER_MM = 96 / 25.4;
const FRAME_W = Math.round(186 * PX_PER_MM);           // 703 px: 210 mm less two margins
const PAGE_PX = Math.floor(273 * PX_PER_MM);           // 1031 px: 297 mm less two margins
const PT_PER_PX = (PAGE_W - 2 * MARGIN) / FRAME_W;
/** Boxes a page break must not cut through, and titles that must not end a page. */
const KEEP = "tr, li, p, h2, h3, figcaption, dt, dd, img, svg, [role=img], [data-tile]";
const KEEP_WITH_NEXT = "h2, h3, figcaption";

/** Builds the PDF of `report` and downloads it as `<fileName>.pdf`. */
export async function downloadReportPdf(report: HTMLElement, fileName: string): Promise<void> {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.tabIndex = -1;
  frame.style.cssText = `position:fixed;top:0;left:-30000px;width:${FRAME_W}px;height:${PAGE_PX}px;border:0;opacity:0;pointer-events:none`;
  document.body.appendChild(frame);
  try {
    const el = await layOut(frame, report);
    const height = Math.ceil(el.getBoundingClientRect().height);
    const cuts = pageCuts(el, height);
    const { domToCanvas } = await import("modern-screenshot");
    const scale = Math.min(2, 16000 / height);          // stay well inside browser canvas limits
    const canvas = await domToCanvas(el, { scale, backgroundColor: "#ffffff", width: FRAME_W, height });
    const pages: Page[] = [];
    for (let i = 0; i < cuts.length - 1; i++) pages.push(await slice(canvas, cuts[i], cuts[i + 1], scale));
    save(writePdf(pages, fileName), fileName);
  } finally {
    frame.remove();
  }
}

/** Copies the page's styles and the report into the frame; resolves once styles, fonts and images are in. */
async function layOut(frame: HTMLIFrameElement, report: HTMLElement): Promise<HTMLElement> {
  const doc = frame.contentDocument!;
  const root = document.documentElement;
  const styles = [...document.querySelectorAll('link[rel="stylesheet"], style')].map(n => n.outerHTML).join("");
  const copy = report.cloneNode(true) as HTMLElement;
  copy.setAttribute("data-pdf", "");
  copy.removeAttribute("id");
  doc.open();
  doc.write(`<!doctype html><html lang="${root.lang}" dir="${root.dir || "ltr"}" class="${root.className}">` +
    `<head><meta charset="utf-8"><base href="${location.href.replace(/"/g, "&quot;")}">${styles}</head>` +
    `<body class="${document.body.className}" style="margin:0;padding:0;background:#fff;min-height:0">${copy.outerHTML}</body></html>`);
  doc.close();
  await Promise.all([...doc.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].map(l =>
    l.sheet ? null : new Promise(res => { l.addEventListener("load", res); l.addEventListener("error", res); })));
  void doc.body.offsetHeight;                           // lay out so the fonts in use start loading
  await doc.fonts.ready;
  await Promise.all([...doc.images].map(img => img.decode().catch(() => null)));
  return doc.body.firstElementChild as HTMLElement;
}

/** Page break positions (px from the top of the report): as low as possible on each
    page without cutting a row, paragraph or card, nor leaving a title at the bottom. */
function pageCuts(el: HTMLElement, height: number): number[] {
  const top0 = el.getBoundingClientRect().top;
  const boxes = [...el.querySelectorAll(KEEP)].map(n => {
    const r = n.getBoundingClientRect();
    return { top: r.top - top0, bottom: r.bottom - top0 + (n.matches(KEEP_WITH_NEXT) ? 60 : 0) };
  }).filter(b => b.bottom - b.top < PAGE_PX / 2);
  // nor start a card in the last lines of a page (its top edge alone would end the page)
  for (const n of el.querySelectorAll(":scope > *, :scope > * > *")) {
    const t = n.getBoundingClientRect().top - top0;
    boxes.push({ top: t, bottom: t + 80 });
  }
  const cuts = [0];
  let start = 0;
  while (height - start > PAGE_PX) {
    let cut = start + PAGE_PX;
    for (let moved = true; moved;) {
      moved = false;
      for (const b of boxes) {
        // a box straddles the cut: break above it, unless that would leave the page mostly empty
        if (b.top < cut && b.bottom > cut && b.top > start + PAGE_PX * 0.4) { cut = Math.floor(b.top) - 1; moved = true; }
      }
    }
    cuts.push(cut);
    start = cut;
  }
  cuts.push(height);
  return cuts;
}

type Page = { jpeg: Uint8Array; w: number; h: number; cssH: number };

/** One page of the full canvas, as JPEG bytes. */
async function slice(canvas: HTMLCanvasElement, from: number, to: number, scale: number): Promise<Page> {
  const y = Math.round(from * scale), h = Math.max(1, Math.round(to * scale) - y), w = canvas.width;
  const page = document.createElement("canvas");
  page.width = w;
  page.height = h;
  const ctx = page.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(canvas, 0, y, w, h, 0, 0, w, h);
  const blob = await new Promise<Blob | null>(res => page.toBlob(res, "image/jpeg", 0.92));
  if (!blob) throw new Error("JPEG encoding failed");
  return { jpeg: new Uint8Array(await blob.arrayBuffer()), w, h, cssH: to - from };
}

/** A minimal PDF 1.4: one A4 page per image, each drawn at the top of the page inside the margins. */
function writePdf(pages: Page[], title: string): Blob {
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;
  const put = (x: string | Uint8Array) => { const b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); length += b.length; };
  const obj = (n: number, body: string, stream?: Uint8Array) => {
    offsets[n] = length;
    put(`${n} 0 obj\n${body}\n`);
    if (stream) { put("stream\n"); put(stream); put("\nendstream\n"); }
    put("endobj\n");
  };
  const n = pages.length;
  // objects: 1 catalog, 2 page tree, 3 info, then per page: page, contents, image
  const pageObj = (i: number) => 4 + 3 * i;
  put("%PDF-1.4\n%âãÏÓ\n");
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, `<< /Type /Pages /Count ${n} /Kids [${pages.map((_, i) => `${pageObj(i)} 0 R`).join(" ")}] >>`);
  obj(3, `<< /Title ${pdfText(title)} /Producer (REFRATECH carbon calculator) >>`);
  pages.forEach((p, i) => {
    const o = pageObj(i);
    const w = (PAGE_W - 2 * MARGIN).toFixed(2), h = (p.cssH * PT_PER_PX).toFixed(2);
    const y = (PAGE_H - MARGIN - p.cssH * PT_PER_PX).toFixed(2);
    const draw = enc.encode(`q ${w} 0 0 ${h} ${MARGIN.toFixed(2)} ${y} cm /Im0 Do Q`);
    obj(o, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /XObject << /Im0 ${o + 2} 0 R >> >> /Contents ${o + 1} 0 R >>`);
    obj(o + 1, `<< /Length ${draw.length} >>`, draw);
    obj(o + 2, `<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>`, p.jpeg);
  });
  const count = pageObj(n);
  const xref = length;
  put(`xref\n0 ${count}\n0000000000 65535 f \n`);
  for (let i = 1; i < count; i++) put(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  put(`trailer\n<< /Size ${count} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts as BlobPart[], { type: "application/pdf" });
}

/** A PDF text string in UTF-16BE, so Arabic and accented titles survive. */
function pdfText(s: string): string {
  let hex = "FEFF";
  for (let i = 0; i < s.length; i++) hex += s.charCodeAt(i).toString(16).padStart(4, "0").toUpperCase();
  return `<${hex}>`;
}

function save(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName.replace(/[\\/:*?"<>|]+/g, "-") + ".pdf";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
