import type { Metadata } from "next";
import { NextStudio } from "next-sanity/studio";
import { metadata as studioMetadata, viewport } from "next-sanity/studio";
import config from "../../../../sanity.config";

export const dynamic = "force-static";

export { viewport };

/**
 * The Studio's tab icon is the site's FP mark with its colours swapped (white letters on near-black),
 * so the Studio tab is easy to tell apart from the website. Site icons live under `(site)/`.
 */
export const metadata: Metadata = {
  ...studioMetadata,
  icons: {
    icon: [
      {
        url: "/images/brand/favicon-studio.ico?v=3",
        type: "image/x-icon",
        sizes: "32x32",
      },
      {
        url: "/images/brand/favicon-studio.png?v=3",
        type: "image/png",
        sizes: "512x512",
      },
    ],
    shortcut: "/images/brand/favicon-studio.ico?v=3",
  },
};

export default function StudioPage() {
  return <NextStudio config={config} />;
}
