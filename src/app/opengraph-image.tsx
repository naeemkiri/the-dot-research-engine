import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "THE DOT — Search beyond the obvious";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          background: "#f5f3ee",
          color: "#171715",
          fontFamily: "Arial, Helvetica, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28, letterSpacing: 5, fontWeight: 700 }}>
          <span style={{ color: "#b3262d", fontSize: 34 }}>●</span>
          <span>THE DOT</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 22, letterSpacing: 7, color: "#77736d" }}>SEARCH BEYOND THE OBVIOUS</div>
          <div style={{ fontSize: 88, lineHeight: 1.05, fontWeight: 600, letterSpacing: -4 }}>
            Question. Explore.
            <br />
            <span style={{ fontStyle: "italic", fontWeight: 400 }}>Understand.</span>
          </div>
          <div style={{ fontSize: 27, color: "#5f5b55", maxWidth: 850, lineHeight: 1.4 }}>
            An independent space to investigate ideas, examine evidence and discover new perspectives.
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, letterSpacing: 3, color: "#77736d" }}>
          <span>SEARCH · RESEARCH · THINK</span>
          <span>THEDOTSEARCH.VERCEL.APP</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
