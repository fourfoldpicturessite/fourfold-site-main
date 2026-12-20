import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { getGalleries } from "@/lib/galleries";

/**
 * The link-preview card for the main pages: one cover photo on the left, the
 * Fourfold logo on the right. Each time the card is fetched it picks at random from
 * every couple's cover photos (all of them, not only the first), leaving out
 * couples with a magazine feature. WhatsApp, Facebook
 * etc. then keep their copy for a while.
 * Couple pages keep their own cover (see portfolio/[slug]).
 */
export const dynamic = "force-dynamic";
export const alt = "Fourfold Pictures: a wedding photograph beside the studio logo";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

/** The box the photo fits inside, matching the original card. */
const BOX = { left: 44, top: 44, width: 416, height: 542 };

const fallback = () =>
  readFile(join(process.cwd(), "public/images/og/fourfold-share.jpg"));

/** Width × height from a Sanity URL like …/abc-3000x4500.jpg. */
function isPortrait(src: string) {
  const match = src.match(/-(\d+)x(\d+)\.\w+(\?|$)/);
  return !match || Number(match[2]) >= Number(match[1]);
}

function pick<T>(items: readonly T[]) {
  return items[Math.floor(Math.random() * items.length)];
}

async function card() {
  // Couples with a magazine feature often have the magazine's title on their covers, so skip them.
  const covers = (await getGalleries())
    .filter((gallery) => !gallery.featured)
    .flatMap((gallery) => [gallery.cover, ...(gallery.covers ?? [])])
    .filter((src): src is string => Boolean(src?.startsWith("https://cdn.sanity.io/")));
  const unique = [...new Set(covers)];
  const portrait = unique.filter(isPortrait);
  const src = pick(portrait.length > 0 ? portrait : unique);
  if (!src) return null;

  // Ask Sanity for a sharp JPEG at twice the box size, then fit it whole (never cropped).
  const url = new URL(src);
  url.searchParams.delete("auto");
  url.searchParams.set("w", String(BOX.width * 2));
  url.searchParams.set("q", "90");
  url.searchParams.set("fm", "jpg");
  url.searchParams.set("fit", "max");
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return null;

  const photo = await sharp(Buffer.from(await res.arrayBuffer()))
    .resize(BOX.width, BOX.height, { fit: "inside", kernel: "lanczos3" })
    .toBuffer({ resolveWithObject: true });
  const { width, height } = photo.info;

  const base = await readFile(join(process.cwd(), "public/images/og/share-logo.png"));
  return sharp(base)
    .composite([
      {
        input: photo.data,
        left: BOX.left + Math.round((BOX.width - width) / 2),
        top: BOX.top + Math.round((BOX.height - height) / 2),
      },
    ])
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer();
}

export default async function Image() {
  const body = await card().catch(() => null) ?? (await fallback());
  return new Response(new Uint8Array(body), {
    headers: { "Content-Type": "image/jpeg" },
  });
}
