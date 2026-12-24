import type { MetadataRoute } from "next";
import { ROUTES, SITE_URL, galleryHref } from "@/lib/constants";
import { getGalleries } from "@/lib/galleries";

/** Rebuilt hourly, so couples added or removed in the CMS reach Google without a new deploy. */
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = Object.values(ROUTES).map((path) => ({
    url: new URL(path, SITE_URL).toString(),
    changeFrequency: "monthly" as const,
    priority: path === ROUTES.HOME ? 1 : 0.8,
  }));

  // Each couple's photographs travel with their page, so Google Images can find and credit them.
  const galleries = (await getGalleries()).map((gallery) => ({
    url: new URL(galleryHref(gallery.slug), SITE_URL).toString(),
    changeFrequency: "yearly" as const,
    priority: 0.6,
    images: [gallery.cover, ...gallery.images.map((image) => image.src)]
      .filter((src, index, list) => list.indexOf(src) === index)
      .map((src) => new URL(src, SITE_URL).toString().replaceAll("&", "&amp;")),
  }));

  return [...pages, ...galleries];
}
