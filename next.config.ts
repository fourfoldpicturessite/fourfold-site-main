import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The index of couples lives at /couples. A page at /index would share its build files with the
  // home page (stored as "index") and breaks the Vercel build, so /index and the old /portfolio
  // only redirect here.
  async redirects() {
    return [
      { source: "/portfolio", destination: "/couples", permanent: true },
      { source: "/index", destination: "/couples", permanent: true },
      // Jakob & Ria's page moved when the spelling of his name was corrected.
      {
        source: "/portfolio/jacob-ria",
        destination: "/portfolio/jakob-ria",
        permanent: true,
      },
      // Rohit & Roop's story was taken down; their old address opens the couples page.
      {
        source: "/portfolio/rohit-roop",
        destination: "/couples",
        permanent: true,
      },
      // The old Squarespace site's addresses, which Google still lists.
      { source: "/contact", destination: "/inquire", permanent: true },
      { source: "/contact-us", destination: "/inquire", permanent: true },
      { source: "/stories", destination: "/couples", permanent: true },
      { source: "/stories/:path*", destination: "/couples", permanent: true },
      { source: "/films/:path*", destination: "/couples", permanent: true },
      { source: "/films-1/:path*", destination: "/couples", permanent: true },
      { source: "/faqs", destination: "/faq", permanent: true },
      { source: "/about-us", destination: "/about", permanent: true },
      { source: "/home", destination: "/", permanent: true },
      // The Vercel address shows the same site; send visitors and Google to the real domain.
      {
        source: "/:path*",
        has: [{ type: "host", value: "fourfold-site-main.vercel.app" }],
        destination: "https://www.fourfoldpictures.com/:path*",
        permanent: true,
      },
    ];
  },
  // Lets phones on the same Wi-Fi open the dev server via the laptop's network address.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "*.local"],
  images: {
    // Sanity resizes its own photos (see src/lib/image-loader.ts), so Vercel's optimiser and its
    // monthly allowance aren't used.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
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
