import {
  CONTACT_DETAILS,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  SOCIAL_LINKS,
} from "@/lib/constants";

const BUSINESS_ID = `${SITE_URL}/#business`;

const country = (name: string) => ({ "@type": "Country", name });

/**
 * Who the studio is, for Google and AI assistants: what we do, where we work, who leads it and
 * what we have been recognised for. Shown on every page, read by machines only.
 */
const data = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      publisher: { "@id": BUSINESS_ID },
      inLanguage: "en",
    },
    {
      "@type": ["ProfessionalService", "LocalBusiness"],
      "@id": BUSINESS_ID,
      name: SITE_NAME,
      alternateName: "Fourfold",
      url: SITE_URL,
      logo: `${SITE_URL}/images/brand/email-logo.png`,
      image: `${SITE_URL}/images/og/fourfold-share.jpg`,
      description: SITE_DESCRIPTION,
      slogan: "Style, story and soul.",
      email: CONTACT_DETAILS.email,
      telephone: CONTACT_DETAILS.phone.replace(/\s/g, ""),
      priceRange: "$$$$",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Mumbai",
        addressRegion: "Maharashtra",
        addressCountry: "IN",
      },
      areaServed: [
        country("United States"),
        { "@type": "State", name: "California" },
        { "@type": "State", name: "Florida" },
        country("India"),
        country("Bahrain"),
        country("Italy"),
        country("United Arab Emirates"),
        country("Germany"),
        country("Thailand"),
        country("Indonesia"),
        country("Canada"),
        country("Singapore"),
      ],
      knowsAbout: [
        "Luxury wedding photography",
        "Destination wedding photography",
        "Editorial wedding photography",
        "Wedding films",
        "Indian weddings",
        "South Asian weddings",
        "Medium-format film photography",
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Wedding photography and films",
        itemListElement: [
          "Luxury destination wedding photography",
          "Wedding films",
          "Engagement and pre-wedding shoots",
          "Heirloom wedding albums",
        ].map((name) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name },
        })),
      },
      founder: [
        {
          "@type": "Person",
          "@id": `${SITE_URL}/about#gaurav`,
          name: "Gaurav Shukla",
          jobTitle: "Wedding photographer and filmmaker, co-founder",
          award: "Canon Brand Ambassador",
          url: `${SITE_URL}/about`,
          sameAs: ["https://www.instagram.com/gauravs365/"],
        },
        {
          "@type": "Person",
          "@id": `${SITE_URL}/about#priyanka`,
          name: "Priyanka Shukla",
          jobTitle: "Wedding photographer and filmmaker, co-founder",
          url: `${SITE_URL}/about`,
          sameAs: ["https://www.instagram.com/priyanka021/"],
        },
      ],
      award: [
        "DWP Insider Powerlist: Top 50 Global Destination Wedding Photographers",
        "Manifest Black Book: The Best Wedding Photographers, 2026",
        "Wezoree: Top 15 Wedding Photographers in India, 2026",
        "Wezoree: Top 10 Photographers in India, 2024",
      ],
      // Every profile that is the studio, so search engines and AI assistants join them up.
      sameAs: [
        ...SOCIAL_LINKS.map((link) => link.href),
        "https://www.threads.com/@fourfoldpictures",
        "https://wezoree.com/in/vendors/profile/12376-photographers-fourfold-pictures/",
      ],
    },
  ],
};

export default function StructuredData() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
