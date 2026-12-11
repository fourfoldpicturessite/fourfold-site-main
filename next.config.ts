import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The index of couples lives at /couples. A page at /index would share its build files with the
  // home page (stored as "index") and breaks the Vercel build, so /index and the old /portfolio
  // only redirect here.
  async redirects() {
    return [
      { source: "/portfolio", destination: "/couples", permanent: true },
      { source: "/index", destination: "/couples", permanent: true },
    ];
  },
  // Lets phones on the same Wi-Fi open the dev server via the laptop's network address.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "*.local"],
  images: {
    // WebP only: AVIF smooths fine texture (foliage, fabric, skin), which reads as blur in photographs.
    formats: ["image/webp"],
    qualities: [90],
    // Finer steps than the default (which jumps 1200 → 1920), so each photo is fetched at the size
    // the screen needs rather than the next big one up: same sharpness, far fewer bytes to decode.
    deviceSizes: [640, 750, 828, 1080, 1200, 1440, 1680, 1920, 2048, 3840],
    minimumCacheTTL: 2678400,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
  },
};

export default nextConfig;
