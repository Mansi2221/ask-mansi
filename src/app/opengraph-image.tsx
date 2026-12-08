import { ImageResponse } from "next/og";

export const alt = "Mansi Patil — AI Engineer · Forward Deployed Engineering";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background:
            "radial-gradient(1200px 600px at 85% 15%, #1a1033 0%, #0a0a0c 55%), linear-gradient(180deg, #0a0a0c 0%, #050508 100%)",
          color: "#f0f0f0",
          fontFamily: "system-ui, -apple-system, sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "72px",
            right: "80px",
            width: "180px",
            height: "180px",
            borderRadius: "50%",
            background: "radial-gradient(circle at 35% 35%, #c084fc 0%, #7c3aed 35%, #4c1d95 70%, #1e1b4b 100%)",
            boxShadow: "0 0 80px rgba(192, 132, 252, 0.35)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "180px",
            right: "60px",
            width: "220px",
            height: "220px",
            borderRadius: "50%",
            border: "1px solid rgba(192,132,252,0.25)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "160px",
            right: "40px",
            width: "260px",
            height: "260px",
            borderRadius: "50%",
            border: "1px solid rgba(192,132,252,0.12)",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "18px", color: "#a1a1aa", letterSpacing: "0.1em" }}>
          <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 12px #22c55e" }} />
          <span>MANSI PATIL · ASK-MANSI.VERCEL.APP</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "820px" }}>
          <div
            style={{
              fontSize: "88px",
              fontWeight: 700,
              lineHeight: 1,
              letterSpacing: "-0.03em",
              background: "linear-gradient(90deg, #f0f0f0 0%, #c084fc 100%)",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            AI Engineer
          </div>
          <div style={{ fontSize: "32px", fontWeight: 400, lineHeight: 1.25, color: "#d4d4d8", maxWidth: "720px" }}>
            I take AI from prototype to production with customers.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "20px", color: "#a1a1aa" }}>
          <div style={{ display: "flex", gap: "32px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <span style={{ fontSize: "14px", color: "#71717a", letterSpacing: "0.1em" }}>EXPERIENCE</span>
              <span style={{ color: "#f0f0f0", fontWeight: 500 }}>4+ yrs · GenAI · RAG · Agents</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <span style={{ fontSize: "14px", color: "#71717a", letterSpacing: "0.1em" }}>EDUCATION</span>
              <span style={{ color: "#f0f0f0", fontWeight: 500 }}>MS Purdue · 2026</span>
            </div>
          </div>
          <div style={{ fontSize: "16px", color: "#52525b", letterSpacing: "0.1em" }}>ASK ANYTHING →</div>
        </div>
      </div>
    ),
    { ...size }
  );
}
