import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0B2A4A",
          color: "#F2F7FC",
          border: "6px solid #7FE3FF",
          fontSize: 78,
          fontWeight: 600,
          fontFamily: "monospace",
        }}
      >
        MS
      </div>
    ),
    { ...size }
  );
}
