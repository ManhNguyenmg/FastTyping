"use client";

/**
 * Root-level error boundary — catches errors in root layout itself.
 * Must render its own <html>/<body> since root layout may have crashed.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="vi">
      <body
        style={{
          margin: 0,
          fontFamily: '"Inter", "Segoe UI", system-ui, sans-serif',
          background: "#f8fafc",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          color: "#1e293b",
        }}
      >
        <div style={{ textAlign: "center", padding: "2rem" }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              background: "#fef2f2",
              color: "#ef4444",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 28,
              fontWeight: 900,
              marginBottom: 24,
            }}
          >
            !
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 900, margin: "0 0 8px" }}>
            Something went wrong
          </h1>
          <p style={{ color: "#64748b", fontSize: 14, margin: "0 0 24px" }}>
            An unexpected error occurred. Please try again.
          </p>
          <button
            onClick={reset}
            style={{
              background: "#2563eb",
              color: "#fff",
              border: "none",
              borderRadius: 12,
              padding: "12px 32px",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Try Again
          </button>
        </div>
      </body>
    </html>
  );
}
