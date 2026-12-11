import CookieConsent from "@/components/layout/CookieConsent";
import Intro from "@/components/layout/Intro";
import Navbar from "@/components/layout/Navbar";
import PageTransition from "@/components/layout/PageTransition";
import SiteFooter from "@/components/layout/SiteFooter";
import SiteSettingsProvider from "@/components/layout/SiteSettingsProvider";
import SmoothScroll from "@/components/layout/SmoothScroll";
import { getSiteSettings } from "@/lib/site-content";

/**
 * Every page reads its words and photos from the CMS. Pages are built ahead for speed and then
 * refreshed from the CMS at most once a minute, so a Publish in the Studio shows on the live site
 * within about a minute (instantly once the Sanity webhook to /api/revalidate is set up).
 */
export const revalidate = 60;

/** Public site chrome — not applied to `/studio`. */
export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();
  return (
    <SiteSettingsProvider settings={settings}>
      <SmoothScroll />
      <Intro />
      <Navbar />
      <main className="flex-1">
        <PageTransition>{children}</PageTransition>
      </main>
      <SiteFooter />
      <CookieConsent />
    </SiteSettingsProvider>
  );
}
