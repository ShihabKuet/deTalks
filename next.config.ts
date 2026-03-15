import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
  },
  experimental: {
    serverComponentsExternalPackages: ["@prisma/client", "sharp"],
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options",  value: "nosniff"          },
          { key: "X-Frame-Options",         value: "DENY"             },
          { key: "X-XSS-Protection",        value: "1; mode=block"    },
          { key: "Referrer-Policy",         value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy",      value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        source: "/feed.xml",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, s-maxage=3600" }],
      },
      {
        source: "/api/og(.*)",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, s-maxage=86400, immutable" }],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/rss",     destination: "/feed.xml",         permanent: true  },
      { source: "/rss.xml", destination: "/feed.xml",         permanent: true  },
      { source: "/admin",   destination: "/admin/dashboard",  permanent: false },
    ];
  },
};

export default nextConfig;
