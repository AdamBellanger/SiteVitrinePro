import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/content/site";
import { ogImage } from "@/lib/seo";

/** Aperçu affiché quand un lien du site est partagé (LinkedIn, WhatsApp, Messenger…). */
export const alt = ogImage.alt;
export const size = { width: ogImage.width, height: ogImage.height };
export const contentType = "image/png";

const fontDir = join(process.cwd(), "public", "fonts", "pdf");
const [fraunces, figtree, figtreeBold, photo] = await Promise.all([
  readFile(join(fontDir, "fraunces-latin-500-normal.woff")),
  readFile(join(fontDir, "figtree-latin-400-normal.woff")),
  readFile(join(fontDir, "figtree-latin-600-normal.woff")),
  readFile(join(process.cwd(), "src", "assets", "og-photo.jpg"), "base64"),
]);

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#f8f6f1", fontFamily: "Figtree", color: "#14171c" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, padding: "72px 64px 64px 80px" }}>
          <div style={{ display: "flex", fontSize: 26, fontWeight: 600, color: "#0f5b53", letterSpacing: 1.5, textTransform: "uppercase" }}>
            {site.role}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontFamily: "Fraunces", fontSize: 68, lineHeight: 1.08 }}>Des sites web sur mesure, clairs et rapides</div>
            <div style={{ marginTop: 28, fontSize: 30, lineHeight: 1.4, color: "#535a64" }}>
              Pour les TPE, artisans et associations, partout en France.
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", fontSize: 28, fontWeight: 600 }}>
            <div style={{ width: 14, height: 14, borderRadius: 7, background: "#b4441b", marginRight: 16 }} />
            {site.name}
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse n'accepte que <img> */}
        <img src={`data:image/jpeg;base64,${photo}`} alt="" width={400} height={630} style={{ objectFit: "cover" }} />
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Fraunces", data: fraunces, weight: 500, style: "normal" },
        { name: "Figtree", data: figtree, weight: 400, style: "normal" },
        { name: "Figtree", data: figtreeBold, weight: 600, style: "normal" },
      ],
    },
  );
}
