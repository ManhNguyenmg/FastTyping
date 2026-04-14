import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export const runtime = "edge";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const username = searchParams.get("username") || "Typist";
  const wpm = searchParams.get("wpm") || "0";
  const accuracy = searchParams.get("accuracy") || "0";
  const rank = searchParams.get("rank") || "";

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #f0f4f8 0%, #e2e8f0 100%)",
          fontFamily: '"Open Sans", sans-serif',
        }}
      >
        {/* Logo */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            marginBottom: "40px",
          }}
        >
          <div
            style={{
              width: "48px",
              height: "48px",
              background: "#2563eb",
              borderRadius: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontSize: "24px",
              fontWeight: 900,
            }}
          >
            T
          </div>
          <span style={{ fontSize: "32px", fontWeight: 900, color: "#1e293b" }}>
            FastTyping
          </span>
        </div>

        {/* Username */}
        <div
          style={{
            fontSize: "28px",
            color: "#64748b",
            fontWeight: 600,
            marginBottom: "16px",
          }}
        >
          {username}
        </div>

        {/* WPM Big */}
        <div
          style={{
            fontSize: "120px",
            fontWeight: 900,
            color: "#2563eb",
            lineHeight: 1,
          }}
        >
          {wpm}
        </div>
        <div
          style={{
            fontSize: "32px",
            fontWeight: 700,
            color: "#94a3b8",
            marginBottom: "32px",
          }}
        >
          WPM
        </div>

        {/* Stats row */}
        <div style={{ display: "flex", gap: "48px" }}>
          <div style={{ textAlign: "center" as const, display: "flex", flexDirection: "column" as const, alignItems: "center" }}>
            <span style={{ fontSize: "36px", fontWeight: 900, color: "#1e293b" }}>
              {accuracy}%
            </span>
            <span style={{ fontSize: "14px", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase" as const, letterSpacing: "2px" }}>
              Accuracy
            </span>
          </div>
          {rank && (
            <div style={{ textAlign: "center" as const, display: "flex", flexDirection: "column" as const, alignItems: "center" }}>
              <span style={{ fontSize: "36px", fontWeight: 900, color: "#1e293b" }}>
                Top {rank}%
              </span>
              <span style={{ fontSize: "14px", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase" as const, letterSpacing: "2px" }}>
                Rank
              </span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            position: "absolute",
            bottom: "24px",
            fontSize: "16px",
            color: "#cbd5e1",
            fontWeight: 600,
          }}
        >
          FastTyping.com
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
