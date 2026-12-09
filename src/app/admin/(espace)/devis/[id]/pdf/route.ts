import { requireAdmin } from "@/lib/admin/auth";
import { getQuoteForAdmin } from "@/lib/admin/data";
import { quotePdfFilename, renderQuotePdf } from "@/lib/quote/pdf";

/** Téléchargement du devis PDF depuis l'admin (régénéré avec les mentions légales actuelles). */
export async function GET(_request: Request, ctx: RouteContext<"/admin/devis/[id]/pdf">) {
  await requireAdmin();
  const { id } = await ctx.params;
  const data = await getQuoteForAdmin(id);
  if (!data) return new Response("Devis introuvable.", { status: 404 });

  const pdf = await renderQuotePdf(data.view);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${quotePdfFilename(data.view)}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
