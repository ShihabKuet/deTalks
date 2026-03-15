// app/api/og/route.tsx
import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { siteConfig } from "@/config/site";

export const runtime = "edge";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const title = searchParams.get("title") ?? siteConfig.name;
  const author = searchParams.get("author") ?? "";
  const category = searchParams.get("category") ?? "";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)",
          padding: "60px",
          fontFamily: "sans-serif",
        }}
      >
        {/* Decorative circles */}
        <div style={{
          position: "absolute", top: -60, right: -60,
          width: 300, height: 300, borderRadius: "50%",
          background: "rgba(14, 165, 233, 0.15)",
        }} />
        <div style={{
          position: "absolute", bottom: -80, left: -80,
          width: 400, height: 400, borderRadius: "50%",
          background: "rgba(99, 102, 241, 0.1)",
        }} />

        {/* Logo + site name */}
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: "auto" }}>
          <div style={{
            width: 44, height: 44, borderRadius: 12,
            background: "#0ea5e9",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 22, fontWeight: 800, color: "white",
          }}>
            B
          </div>
          <span style={{ fontSize: 20, fontWeight: 700, color: "rgba(255,255,255,0.9)" }}>
            {siteConfig.name}
          </span>
        </div>

        {/* Category */}
        {category && (
          <div style={{
            display: "inline-flex", marginBottom: 20,
            padding: "6px 16px", borderRadius: 30,
            background: "rgba(14,165,233,0.2)", border: "1px solid rgba(14,165,233,0.4)",
            fontSize: 15, fontWeight: 600, color: "#38bdf8",
          }}>
            {category}
          </div>
        )}

        {/* Title */}
        <div style={{
          fontSize: title.length > 60 ? 44 : title.length > 40 ? 52 : 60,
          fontWeight: 800,
          color: "white",
          lineHeight: 1.15,
          marginBottom: 28,
          letterSpacing: "-1px",
          maxWidth: 900,
        }}>
          {title}
        </div>

        {/* Author */}
        {author && (
          <div style={{
            display: "flex", alignItems: "center", gap: 10,
            fontSize: 18, color: "rgba(255,255,255,0.6)",
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%",
              background: "rgba(14,165,233,0.3)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 14, fontWeight: 700, color: "#38bdf8",
            }}>
              {author[0]?.toUpperCase()}
            </div>
            <span>by {author}</span>
          </div>
        )}

        {/* Bottom bar */}
        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0,
          height: 4,
          background: "linear-gradient(90deg, #0ea5e9, #6366f1, #8b5cf6)",
        }} />
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
