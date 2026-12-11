import type { Gallery } from "@/lib/constants";

/**
 * Where a couple's wedding was, as set in the CMS: venue then place, e.g. "Villa Balbiano, Lake
 * Como, Italy". Empty until filled in, so nothing is guessed.
 */
export function placeOf(gallery: Pick<Gallery, "venue" | "city">) {
  return [gallery.venue, gallery.city]
    .map((part) => part?.trim())
    .filter((part) => part && part !== "City" && part !== "Venue Name")
    .join(", ");
}
