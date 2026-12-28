"use client";

// This component is rendered inside the MacBook screen via Drei's <Html transform>.
// It intentionally uses inline styles so it is fully isolated from global CSS
// and renders correctly at the arbitrary 1600×1000 logical-px size the
// parent mesh sets. Swap in your own content freely.

export function ScreenContent() {
  return (
    <div
      style={{
        width: "1600px",
        height: "1000px",
        background: "linear-gradient(135deg, #0a0a0f 0%, #0f0a1e 40%, #0a0f1e 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'SF Pro Display', 'Inter', -apple-system, sans-serif",
        overflow: "hidden",
        position: "relative",
        borderRadius: "4px",
      }}
    >
      {/* Ambient neon glow blobs */}
      <div
        style={{
          position: "absolute",
          width: "600px",
          height: "600px",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(124,58,237,0.18) 0%, transparent 70%)",
          top: "-100px",
          left: "-80px",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: "500px",
          height: "500px",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)",
          bottom: "-80px",
          right: "-60px",
        }}
      />

      {/* Nav bar mockup */}
      <nav
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "56px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 48px",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          backdropFilter: "blur(10px)",
        }}
      >
        <span
          style={{
            fontSize: "20px",
            fontWeight: 700,
            background: "linear-gradient(90deg, #7c3aed, #3b82f6)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            letterSpacing: "-0.02em",
          }}
        >
          TM
        </span>
        <div style={{ display: "flex", gap: "36px" }}>
          {["About", "Skills", "Work", "Contact"].map((item) => (
            <span
              key={item}
              style={{ color: "rgba(255,255,255,0.45)", fontSize: "14px", letterSpacing: "0.04em" }}
            >
              {item}
            </span>
          ))}
        </div>
      </nav>

      {/* Main copy */}
      <div style={{ textAlign: "center", position: "relative", zIndex: 1 }}>
        <p
          style={{
            color: "rgba(255,255,255,0.35)",
            fontSize: "15px",
            letterSpacing: "0.25em",
            textTransform: "uppercase",
            marginBottom: "20px",
          }}
        >
          Software Engineer
        </p>

        <h1
          style={{
            fontSize: "96px",
            fontWeight: 800,
            lineHeight: 1,
            letterSpacing: "-0.04em",
            margin: 0,
            background: "linear-gradient(135deg, #ffffff 30%, rgba(124,58,237,0.85) 70%, #3b82f6 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Tamaghan
          <br />
          Maurya
        </h1>

        <p
          style={{
            marginTop: "28px",
            color: "rgba(255,255,255,0.4)",
            fontSize: "17px",
            maxWidth: "460px",
            lineHeight: 1.6,
          }}
        >
          Building scalable, resilient UIs at Goldman Sachs.
          <br />
          Passionate about software engineering &amp; automation.
        </p>

        {/* CTA row */}
        <div style={{ display: "flex", gap: "16px", justifyContent: "center", marginTop: "40px" }}>
          <button
            style={{
              padding: "14px 32px",
              borderRadius: "40px",
              border: "none",
              background: "linear-gradient(135deg, #7c3aed, #3b82f6)",
              color: "#fff",
              fontSize: "15px",
              fontWeight: 600,
              cursor: "pointer",
              letterSpacing: "0.02em",
            }}
          >
            View Work
          </button>
          <button
            style={{
              padding: "14px 32px",
              borderRadius: "40px",
              border: "1px solid rgba(255,255,255,0.15)",
              background: "transparent",
              color: "rgba(255,255,255,0.7)",
              fontSize: "15px",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            Download CV
          </button>
        </div>
      </div>

      {/* Bottom status bar */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: "32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderTop: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        <span style={{ color: "rgba(255,255,255,0.15)", fontSize: "11px", letterSpacing: "0.1em" }}>
          www.tamaghan.com
        </span>
      </div>
    </div>
  );
}
