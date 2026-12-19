import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import ContactTracking from "@/components/layout/ContactTracking";
import StructuredData from "@/components/seo/StructuredData";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
} from "@/lib/constants";
import { fontVariables } from "@/lib/fonts";
import { INTRO_BOOT_SCRIPT, INTRO_NOSCRIPT_STYLE } from "@/lib/intro";
import "@/styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
  },
  // Google Search Console's HTML-tag check: paste the code from its "content" into Vercel's env vars.
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export const viewport: Viewport = {
  // The browser's bar on phones matches the Linen page (--page-bg in globals.css).
  themeColor: "#f0e9e0",
};

/** Shared shell only — site chrome lives in `(site)`, Studio stays clean. */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${fontVariables} h-full`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_BOOT_SCRIPT }} />
        <noscript>
          <style>{INTRO_NOSCRIPT_STYLE}</style>
        </noscript>
      </head>
      <body className="flex min-h-full flex-col" suppressHydrationWarning>
        <StructuredData />
        {children}
        <Analytics />
        <ContactTracking />
        <SpeedInsights />
      </body>
    </html>
  );
}
