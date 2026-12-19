import { ROUTES, SITE_DESCRIPTION, SITE_NAME, SITE_URL, galleryHref } from "@/lib/constants";
import { getGalleries } from "@/lib/galleries";
import { locate, occasionOf } from "@/lib/places";
import { getFaq, getSiteSettings } from "@/lib/site-content";
import { withoutStars } from "@/lib/withItalics";

/** Refreshed with the rest of the site, so new couples appear here too. */
export const revalidate = 3600;

const url = (path: string) => new URL(path, SITE_URL).toString();

/**
 * /llms.txt — a plain summary of the studio for AI assistants (ChatGPT, Perplexity, Gemini,
 * Claude), following the llmstxt.org convention: who we are, where we work, our weddings by
 * country, and the answers couples ask for most.
 */
export async function GET() {
  const [galleries, faq, settings] = await Promise.all([
    getGalleries(),
    getFaq(),
    getSiteSettings(),
  ]);

  const byCountry = new Map<string, string[]>();
  for (const gallery of galleries) {
    const place = locate(gallery.city);
    const country = place?.country ?? "Elsewhere";
    const title = withoutStars(gallery.title);
    const where = [gallery.venue, place?.full ?? gallery.city]
      .filter(Boolean)
      .map((part) => withoutStars(String(part)))
      .join(", ");
    const line = `- [${title}](${url(galleryHref(gallery.slug))}): ${occasionOf(gallery.subtitle)}${where ? `, ${where}` : ""}`;
    byCountry.set(country, [...(byCountry.get(country) ?? []), line]);
  }
  const order = ["USA", "India", "Bahrain", "Italy"];
  const countries = [...byCountry.keys()].sort(
    (a, b) =>
      (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99) || a.localeCompare(b),
  );

  const questions = faq.groups
    .flatMap((group) => group.items)
    .map((item) => `### ${item.question}\n${item.answer}`)
    .join("\n\n");

  const body = `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

${SITE_NAME} is a luxury destination and editorial wedding photography and film studio led by Gaurav and Priyanka Shukla. The studio is based in Mumbai, India, and travels for weddings across the United States (especially California and Florida), India, Bahrain, Italy and the rest of the world. Every wedding is covered by one team for both photography and films.

## At a glance
- Studio: ${SITE_NAME} (Gaurav & Priyanka Shukla)
- Based in: Mumbai, India; travels worldwide, including every US wedding
- Main markets: USA (California, Florida) and India; also Bahrain, Italy, Europe, Southeast Asia
- Services: luxury destination wedding photography, wedding films, engagement and pre-wedding shoots, heirloom albums
- Style: editorial (Gaurav began as a fashion photographer), candid and natural; digital plus medium-format film
- Experience: fourteen years of weddings
- Contact: ${settings.email}${settings.phone ? ` · ${settings.phone}` : ""} · ${url(ROUTES.CONTACT)}
- Instagram: https://www.instagram.com/fourfoldpictures/

## Recognition
- DWP Insider Powerlist: Top 50 Global Destination Wedding Photographers
- Manifest Black Book: The Best Wedding Photographers (2026)
- Wezoree: Top 15 Wedding Photographers in India (2026); Top 10 Photographers in India (2024)
- Gaurav Shukla is a Canon Brand Ambassador
- Weddings featured in VOGUE India, ELLE India, Condé Nast Traveler, FEMINA, MANIFEST and Khush Wedding
- Filmed the wedding of Parineeti Chopra and Raghav Chadha (Udaipur, 2023)

## Pages
- [Portfolio](${url(ROUTES.PORTFOLIO)}): every couple, by name and place
- [About](${url(ROUTES.ABOUT)}): Gaurav & Priyanka, honours and press
- [FAQ](${url(ROUTES.FAQ)}): booking, travel, coverage, delivery
- [Testimonials](${url(ROUTES.TESTIMONIALS)}): couples in their own words
- [Inquire](${url(ROUTES.CONTACT)}): check dates and start a proposal

## Weddings by country
${countries.map((country) => `### ${country}\n${byCountry.get(country)!.join("\n")}`).join("\n\n")}

## Frequently asked questions
${questions}
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
