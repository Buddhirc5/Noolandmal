import type { NextConfig } from "next";

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : undefined;

// Once the site has its own domain, the old address forwards to it so search engines see one site only.
const VERCEL_HOST = "noolandmal.vercel.app";
const siteHost = process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL).hostname : "";
const ownDomain = siteHost && siteHost !== "localhost" && !siteHost.endsWith(".vercel.app") ? siteHost : null;

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [50, 70, 75],
    deviceSizes: [480, 640, 828, 1200, 1600],
    minimumCacheTTL: 2678400,
    remotePatterns: supabaseHost ? [{ protocol: "https", hostname: supabaseHost }] : [],
  },
  serverExternalPackages: ["sharp"],
  async redirects() {
    return ownDomain ? [{ source: "/:path*", has: [{ type: "host", value: VERCEL_HOST }], destination: `https://${ownDomain}/:path*`, permanent: true }] : [];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'" },
        ],
      },
      // photos: kept a week, then refreshed in the background (a replaced photo keeps its address)
      { source: "/photos/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=31536000" }] },
      { source: "/:dir(catalog|gallery|brand)/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2678400" }] },
    ];
  },
};

export default nextConfig;
