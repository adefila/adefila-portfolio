import { ImageResponse } from "next/og";
import { PORTRAIT_DATA_URL, geistRegular } from "@/lib/ogAssets";

export const alt = "Samuel Adefila, product designer and Framer developer in Lagos, open to work";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Link preview of the personal site (adefilasamuel.com). Solid site purple (#6d28d9), white type, no gradients.
// Top: a small white pill with the round portrait and the name, the address on the right. Then the headline across the full width and three
// real facts as hairline rows. The business site has its own (app/business/opengraph-image.tsx). Font: Geist.
export default async function Image() {
  const geist = geistRegular();
  const line = "1px solid rgba(255,255,255,0.35)";
  const row = (a: string, b: string) => (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "16px 0", borderTop: line, fontSize: 25, color: "#ffffff" }}>
      <div style={{ display: "flex" }}>{a}</div>
      <div style={{ display: "flex", color: "rgba(255,255,255,0.7)" }}>{b}</div>
    </div>
  );

  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: "56px 80px 52px", background: "#6d28d9", color: "#ffffff", fontFamily: "Geist" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "8px 30px 8px 8px", background: "#ffffff", color: "#14112a", borderRadius: 999 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={PORTRAIT_DATA_URL} alt="" width={64} height={64} style={{ width: 64, height: 64, borderRadius: 32, objectFit: "cover", objectPosition: "50% 14%" }} />
            <div style={{ display: "flex", fontSize: 28, letterSpacing: -0.4 }}>Samuel Adefila</div>
          </div>
          <div style={{ display: "flex", fontSize: 24, color: "rgba(255,255,255,0.8)" }}>adefilasamuel.com</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 96, lineHeight: 1.03, letterSpacing: -4 }}>
          <div style={{ display: "flex" }}>Product designer</div>
          <div style={{ display: "flex" }}>who ships in code.</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", borderBottom: line }}>
          {row("Top Rated on Upwork", "100% job success")}
          {row("Figma, Framer, Next.js", "Remote since 2020")}
          {row("Based in Lagos", "Open to work")}
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Geist", data: geist, style: "normal", weight: 400 }] }
  );
}
