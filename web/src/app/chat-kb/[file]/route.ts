import { isLocale, locales } from "@/i18n/config";
import { buildChatKb } from "@/lib/chat/knowledge";

/* /chat-kb/{en,fr,ar}.json: the chat assistant's knowledge base, written as
   static files by the export (no server needed), see lib/chat/knowledge.ts. */
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => locales.map(l => ({ file: `${l}.json` }));

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const locale = (await params).file.replace(/\.json$/, "");
  if (!isLocale(locale)) return new Response("Not found", { status: 404 });
  return Response.json(buildChatKb(locale));
}
