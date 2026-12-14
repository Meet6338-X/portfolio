import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FAF9F6",
          color: "#1B3E5E",
          border: "1.5px solid #1B3E5E",
          fontSize: 15,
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
