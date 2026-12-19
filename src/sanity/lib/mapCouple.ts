import type { Gallery, GalleryImage } from "@/lib/constants";
import { dataset, projectId } from "../env";
import { urlForImage } from "./image";

type SanityImage = {
  asset?: { _ref?: string; _id?: string };
  hotspot?: unknown;
  crop?: unknown;
};

type SanityClip = {
  asset?: { url?: string | null } | null;
};

export type SanityCouple = {
  _id: string;
  title?: string | null;
  slug?: string | null;
  subtitle?: string | null;
  venue?: string | null;
  city?: string | null;
  addedAt?: string | null;
  covers?: SanityImage[] | null;
  coverRatio?: number | null;
  featured?: { publication?: string | null; cover?: SanityImage | null } | null;
  clips?: SanityClip[] | null;
  images?: SanityImage[] | null;
};

/** Pixel size, read from the asset id (image-<hash>-<w>x<h>-<ext>). */
function sizeOf(image: SanityImage | null | undefined) {
  const ref = image?.asset?._ref || image?.asset?._id || "";
  const match = /-(\d+)x(\d+)-/.exec(ref);
  return match ? { width: Number(match[1]), height: Number(match[2]) } : null;
}

function imageSrc(image: SanityImage | null | undefined, width = 1600) {
  if (!image?.asset) return null;
  try {
    return urlForImage(image).width(width).quality(90).auto("format").url();
  } catch {
    return null;
  }
}

function galleryImage(image: SanityImage): GalleryImage | null {
  if (!image?.asset) return null;
  try {
    // Ask Sanity for intrinsic size metadata via the builder's URL; dimensions
    // come from the asset id pattern when available, otherwise a portrait default.
    const src = urlForImage(image).quality(90).auto("format").url();
    const ref = image.asset._ref || image.asset._id || "";
    const match = /-(\d+)x(\d+)-/.exec(ref);
    return {
      src,
      width: match ? Number(match[1]) : 2700,
      height: match ? Number(match[2]) : 3600,
    };
  } catch {
    return null;
  }
}

function fileUrl(clip: SanityClip) {
  return clip.asset?.url ?? null;
}

/** Turns a Sanity couple document into the Gallery shape the site already uses. */
export function mapCouple(doc: SanityCouple): Gallery | null {
  if (!doc.slug || !doc.title) return null;
  // The first of the four cover photos is the main one; the rest take turns with it.
  const stills = (doc.covers ?? [])
    .map((image) => imageSrc(image, 2400))
    .filter((src): src is string => Boolean(src));
  const [cover, ...rotation] = stills;
  if (!cover) return null;
  // A focus point set on a cover in the CMS keeps that part in view when a frame trims the photo:
  // the frame slides so the marked area is whole (top edge first, bottom edge last).
  const coverFocus: Record<string, string> = {};
  for (const image of doc.covers ?? []) {
    const spot = image?.hotspot as
      { x?: number; y?: number; width?: number; height?: number } | undefined;
    const src = imageSrc(image, 2400);
    if (!spot || !src) continue;
    const along = (centre = 0.5, size = 1) =>
      size >= 1
        ? 50
        : Math.round(
            Math.min(1, Math.max(0, (centre - size / 2) / (1 - size))) * 100,
          );
    coverFocus[src] =
      `${along(spot.x, spot.width)}% ${along(spot.y, spot.height)}%`;
  }

  const clips = (doc.clips ?? [])
    .map(fileUrl)
    .filter((src): src is string => Boolean(src));

  const images = (doc.images ?? [])
    .map(galleryImage)
    .filter((image): image is GalleryImage => Boolean(image));

  const first = sizeOf(doc.covers?.[0]);
  const coverRatio =
    doc.coverRatio ?? (first ? first.height / first.width : undefined);

  const magazine = doc.featured?.cover;
  const magazineSize = sizeOf(magazine);
  const featured = doc.featured?.publication
    ? {
        publication: doc.featured.publication,
        cover: imageSrc(magazine, 1600) ?? undefined,
        ratio: magazineSize
          ? magazineSize.height / magazineSize.width
          : undefined,
      }
    : undefined;

  return {
    slug: doc.slug,
    title: doc.title,
    subtitle: doc.subtitle || "The Wedding of",
    venue: doc.venue || "",
    city: doc.city || "",
    cover,
    coverFocus,
    coverRatio,
    coverShape: first ? first.height / first.width : undefined,
    rotation,
    clips: clips.length > 0 ? clips : undefined,
    images,
    categories: [],
    featured,
  };
}

/** Sanity file CDN base — useful if a clip asset only exposes an id. */
export function sanityFileBase() {
  return `https://cdn.sanity.io/files/${projectId}/${dataset}`;
}
