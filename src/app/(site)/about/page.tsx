import type { Metadata } from "next";
import AboutView from "@/components/pages/AboutPage/AboutView";
import JsonLd from "@/components/seo/JsonLd";
import { SITE_URL } from "@/lib/constants";
import { getAbout } from "@/lib/site-content";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "About Gaurav & Priyanka Shukla, Destination Wedding Photographers",
  description:
    "Fourfold Pictures is the studio of Gaurav and Priyanka Shukla, named among the DWP Insider Powerlist's Top 50 Global Destination Wedding Photographers.",
};

export default async function Page() {
  const content = await getAbout();
  // The studio's press features, so search engines and AI assistants can cite them.
  const about = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    url: new URL("/about", SITE_URL).toString(),
    about: { "@id": `${SITE_URL}/#business` },
    mentions: content.articles.map((article) => ({
      "@type": "Article",
      headline: article.headline,
      url: article.href,
      publisher: { "@type": "Organization", name: article.publication },
    })),
  };
  return (
    <>
      <JsonLd data={about} />
      <AboutView content={content} />
    </>
  );
}
