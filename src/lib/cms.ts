import { cache } from "react";
import { isSanityConfigured } from "@/sanity/env";
import { client } from "@/sanity/lib/client";
import { urlForImage } from "@/sanity/lib/image";

/**
 * Reading the site's words and photos from the CMS (Sanity). Every page keeps its built-in
 * content as a fallback: a field left empty in the CMS, or the CMS being unreachable, simply
 * shows what the site had before. So nothing ever breaks while content is being filled in.
 */

export type SanityImageRef = {
  asset?: { _ref?: string; _id?: string } | null;
  hotspot?: unknown;
  crop?: unknown;
} | null;

/** Fetches from the CMS, or null when it isn't set up or can't be reached. */
export async function fetchOrNull<T>(
  query: string,
  params: Record<string, string> = {},
): Promise<T | null> {
  if (!isSanityConfigured) return null;
  try {
    return await client.fetch<T>(query, params);
  } catch {
    return null;
  }
}

/** Keeps the fallback when the CMS value is missing or blank. */
export const pick = (value: string | null | undefined, fallback: string) =>
  value?.trim() ? value.trim() : fallback;

/** A list from the CMS without its blank entries, or the fallback when nothing is left. */
export function pickList<T>(
  values: readonly (T | null | undefined)[] | null | undefined,
  fallback: readonly T[],
  keep: (value: T) => boolean = (value) =>
    typeof value === "string" ? value.trim().length > 0 : value != null,
): T[] {
  const list = (values ?? []).filter(
    (value): value is T => value != null && keep(value),
  );
  return list.length > 0 ? list : [...fallback];
}

/** Pixel size of a CMS image, read from its id (image-<hash>-<w>x<h>-<ext>). */
export function imageSize(image: SanityImageRef | undefined) {
  const ref = image?.asset?._ref || image?.asset?._id || "";
  const match = /-(\d+)x(\d+)-/.exec(ref);
  return match ? { width: Number(match[1]), height: Number(match[2]) } : null;
}

/** A sharp address for a CMS image, or the fallback when there's no image. */
/**
 * The file exactly as uploaded, untouched: for badges and other SVGs, which the image service
 * would otherwise turn into a small bitmap.
 */
export function originalUrl(image: SanityImageRef | undefined) {
  if (!image?.asset) return "";
  try {
    return urlForImage(image).url();
  } catch {
    return "";
  }
}

export function imageUrl(
  image: SanityImageRef | undefined,
  fallback: string,
  width = 2400,
) {
  if (!image?.asset) return fallback;
  try {
    return urlForImage(image)
      .width(width)
      .fit("max")
      .quality(90)
      .auto("format")
      .url();
  } catch {
    return fallback;
  }
}

/** Fetches a page's one CMS document, once per request. */
export const getSingleton = cache(<T>(type: string) =>
  fetchOrNull<T>(`*[_id == $id][0]`, { id: type }),
);
