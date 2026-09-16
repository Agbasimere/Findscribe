import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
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
          background: "#111111",
          borderRadius: 16,
        }}
      >
        <svg width="64" height="64" viewBox="0 0 32 32">
          <circle cx="16" cy="13.25" r="5.15" fill="none" stroke="#e8e8e6" strokeWidth="2.15" />
          <path
            d="M16 18.6v3.1"
            fill="none"
            stroke="#e8e8e6"
            strokeWidth="2.15"
            strokeLinecap="round"
          />
          <path d="M16 26.1 12.85 21.7h6.3Z" fill="#e8e8e6" />
        </svg>
      </div>
    ),
    { ...size },
  );
}
