import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GalleryView from "@/components/pages/GalleryPage/GalleryView";
import JsonLd from "@/components/seo/JsonLd";
import { SITE_URL } from "@/lib/constants";
import { locate, occasionOf, searchTitle } from "@/lib/places";
import { withoutStars } from "@/lib/withItalics";
import {
  getGalleries,
  getGalleryBySlug,
  getGallerySlugs,
} from "@/lib/galleries";

export async function generateStaticParams() {
  const slugs = await getGallerySlugs();
  return slugs.map((slug) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const gallery = await getGalleryBySlug(slug);
  if (!gallery) return {};

  const title = withoutStars(gallery.title);
  const place = locate(gallery.city);
  const occasion = occasionOf(gallery.subtitle);
  const where = [gallery.venue, place?.full ?? gallery.city]
    .filter(Boolean)
    .map((part) => withoutStars(String(part)))
    .join(", ");
  const at = gallery.venue ? "at" : "in";

  return {
    title: searchTitle({
      title,
      occasion,
      venue: withoutStars(gallery.venue ?? ""),
      city: withoutStars(gallery.city ?? ""),
    }),
    description: `${title}'s ${occasion}${where ? ` ${at} ${where}` : ""}, photographed and filmed by Fourfold Pictures, luxury destination and editorial wedding photographers.`,
    alternates: { canonical: `/portfolio/${slug}` },
    openGraph: { images: [gallery.cover] },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const [gallery, galleries] = await Promise.all([
    getGalleryBySlug(slug),
    getGalleries(),
  ]);
  if (!gallery) notFound();

  // The wedding as Google and AI assistants should read it: who, what, where, by whom.
  const title = withoutStars(gallery.title);
  const place = locate(gallery.city);
  const occasion = occasionOf(gallery.subtitle);
  const url = new URL(`/portfolio/${slug}`, SITE_URL).toString();
  const absolute = (src: string) => new URL(src, SITE_URL).toString();
  const structured = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ImageGallery",
        "@id": `${url}#gallery`,
        url,
        name: `${withoutStars(gallery.subtitle)} ${title}`,
        description: `${title}'s ${occasion}${gallery.venue ? ` at ${withoutStars(gallery.venue)},` : " in"} ${place?.full ?? gallery.city}, photographed and filmed by Fourfold Pictures.`,
        genre: ["Luxury wedding photography", "Destination wedding photography", "Editorial wedding photography"],
        creator: { "@id": `${SITE_URL}/#business` },
        copyrightHolder: { "@id": `${SITE_URL}/#business` },
        contentLocation: {
          "@type": "Place",
          name: withoutStars(gallery.venue || gallery.city),
          address: {
            "@type": "PostalAddress",
            addressLocality: gallery.city,
            ...(place?.region ? { addressRegion: place.region } : {}),
            ...(place?.country ? { addressCountry: place.country } : {}),
          },
        },
        image: [gallery.cover, ...gallery.images.slice(0, 11).map((image) => image.src)].map(absolute),
        numberOfItems: gallery.images.length,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Portfolio", item: new URL("/couples", SITE_URL).toString() },
          { "@type": "ListItem", position: 2, name: title, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={structured} />
      <GalleryView gallery={gallery} galleries={galleries} />
    </>
  );
}
