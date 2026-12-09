/* ==========================================================================
   Form submission service — the only place that knows where forms are sent.
   Today the static site has no backend: with NEXT_PUBLIC_API_URL unset,
   formEndpoint() returns "" and the forms fall back to opening the visitor's
   e-mail app (mailto, same as the static site — nothing is lost).
   Later (NestJS API): set NEXT_PUBLIC_API_URL and implement
     POST {API}/forms/contact   multipart FormData (questionnaire answers; files in
                                "photos", "plans", "specs", "datasheet" and "other", several per field)
     POST {API}/forms/cv        multipart FormData, CV PDF in the "cv" field
   ========================================================================== */
export type FormKind = "contact" | "cv";

const API = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

export const formEndpoint = (kind: FormKind) => (API ? `${API}/forms/${kind}` : "");

export async function submitForm(kind: FormKind, data: FormData): Promise<void> {
  const url = formEndpoint(kind);
  if (!url) throw new Error("No form endpoint configured");
  const res = await fetch(url, { method: "POST", body: data, headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(String(res.status));
}
