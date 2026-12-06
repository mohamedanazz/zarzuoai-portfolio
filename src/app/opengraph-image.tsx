import { ImageResponse } from "next/og";

export const alt = "ZarzuoAI, an AI engineering and automation studio in Tamil Nadu";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const cyan = "#34e0ff";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#000000",
          color: "#eef1f5",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ display: "flex", fontSize: 44, fontWeight: 700 }}>ZarzuoAI</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 92, fontWeight: 700, letterSpacing: -3, lineHeight: 1.02, color: cyan }}>
            We automate the busywork.
          </div>
          <div style={{ marginTop: 30, fontSize: 30, color: "#a9b0ba", maxWidth: 900 }}>
            AI agents, website and WhatsApp assistants, n8n automations and Python backends.
          </div>
        </div>
        <div style={{ fontSize: 24, color: "#858c96" }}>AI engineering and automation studio, Tamil Nadu</div>
      </div>
    ),
    size
  );
}
