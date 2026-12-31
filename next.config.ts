import type { NextConfig } from "next";
import aliases from "./data/redirects.json";

const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  images: { formats: ["image/webp"], qualities: [75, 85, 90] },
  async redirects() {
    const news = [
      ["4", "launching-new-office"],
      ["5", "dcs-global-services-extended-in-all-emirates-of-uae-"],
    ];
    return [
      ...aliases.map(item => ({ ...item, permanent: true })),
      ...news.map(([value, slug]) => ({
        source: "/news-details.php",
        has: [{ type: "query" as const, key: "id", value }],
        destination: "/news-details/" + slug, permanent: true,
      })),
    ];
  },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    }];
  },
};
export default config;
