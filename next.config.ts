import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The index of couples moved from /portfolio to /index; old links still land there.
  async redirects() {
    return [{ source: "/portfolio", destination: "/index", permanent: true }];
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
