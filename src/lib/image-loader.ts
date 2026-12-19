"use client";

/**
 * Every next/image on the site asks for its photo through here. Photos in Sanity are resized by
 * Sanity's own image CDN (free with the CMS) instead of Vercel's image optimiser, whose monthly
 * allowance on the free plan runs out and then leaves new photos blank. They come back as WebP at
 * quality 90 (never AVIF, which softens fine texture), never wider than the original, so they stay
 * as sharp as before. Files from the site's own /public folder are served as they are.
 */
export default function imageLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}) {
  if (!src.startsWith("https://cdn.sanity.io/")) return src;
  const url = new URL(src);
  url.searchParams.delete("auto");
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? 90));
  url.searchParams.set("fm", "webp");
  url.searchParams.set("fit", "max");
  return url.toString();
}
