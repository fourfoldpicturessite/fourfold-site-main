import type { FaqPhoto } from "@/lib/faq";

/** Couples on the inquiry page, how many photographs each has, and where, when known. */
const COUPLES: readonly [
  slug: string,
  couple: string,
  count: number,
  place?: string,
][] = [
  ["amit-priyanka", "Amit & Priyanka", 4],
  ["anique-shamil", "Anique & Shamil", 3],
  ["anish-anjana", "Anish & Anjana", 2],
  ["aryaman-prerna", "Aryaman & Prerna", 3],
  ["jacob-ria", "Jakob & Ria", 3], // the slug here only names the photo files
  ["karnika-nikhil", "Karnika & Nikhil", 4],
  ["kiren-james", "Kiren & James", 4, "Lake Como"],
  ["munesh-maliekah", "Munesh & Maliekah", 3],
  ["navina-priyank", "Navina & Priyank", 3],
  ["vinay-prakriti", "Vinay & Prakriti", 4],
];

/**
 * The inquiry page's own photographs, none shared with the FAQ: chosen from the studio's folders,
 * cropped clear of the mark at their foot, all 1800 × 2523 and shown whole.
 */
export const INQUIRE_PHOTOS: readonly FaqPhoto[] = COUPLES.flatMap(
  ([slug, couple, count, place]) =>
    Array.from({ length: count }, (_, index) => ({
      src: `/images/inquire/${slug}-${index + 1}.jpg`,
      couple,
      place,
      height: 2523,
    })),
);

/**
 * `count` photographs at random, from as many different couples as the pool allows. Browser only,
 * so server and browser agree on first paint.
 */
export function drawInquirePhotos(
  count: number,
  all: readonly FaqPhoto[] = INQUIRE_PHOTOS,
): FaqPhoto[] {
  const pool = [...all];
  for (let index = pool.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [pool[index], pool[swap]] = [pool[swap], pool[index]];
  }
  const seen = new Set<string>();
  const distinct = pool.filter(
    (photo) => !seen.has(photo.couple) && seen.add(photo.couple),
  );
  return distinct.slice(0, count);
}

/** "Kiren & James · Lake Como", or the couple alone. */
export function captionOf(photo: FaqPhoto) {
  return photo.place ? `${photo.couple} · ${photo.place}` : photo.couple;
}
