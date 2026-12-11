/**
 * Uploads every couple to Sanity: names, cover photos, press tag and story photographs.
 *
 *   node --env-file=.env.local scripts/upload-stories.mts            all couples
 *   node --env-file=.env.local scripts/upload-stories.mts kiren-james one or more slugs
 *   node --env-file=.env.local scripts/upload-stories.mts --frames    home page frame shapes only
 *
 * Safe to re-run: each couple is one document (couple-<slug>) that is replaced, and photos already
 * uploaded are remembered in data/story-picks/uploaded.json so they are not sent twice.
 *
 * Story photos come from the assets folder (data/story-picks/<slug>.json, in order) and covers from
 * data/story-picks/covers.json. Every photo is uploaded whole, never cropped, at up to 3000 px on
 * its long side and JPEG quality 90, so the site can show the full frame sharp at any size.
 */
import { createClient } from "@sanity/client";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, join } from "node:path";
import sharp from "sharp";
import { GALLERIES, type Gallery } from "../src/lib/constants.ts";

const ROOT = join(import.meta.dirname, "..");
const PICKS = join(ROOT, "data/story-picks");
const ASSETS = join(homedir(), "Downloads/fourfold Assets");
const CACHE = join(PICKS, "uploaded.json");

/**
 * The four cover photos per couple, as originals in the assets folder (or "public:<src>" for one
 * already prepared in public/). Matched from the covers the site used before.
 */
const COVERS: Record<string, string[]> = JSON.parse(
  readFileSync(join(PICKS, "covers.json"), "utf8"),
);
const LONG_SIDE = 3000;
const AT_ONCE = 4;

/** Places confirmed so far; every other place is left for the CMS rather than guessed. */
const PLACES: Record<string, string> = {
  "kiren-james": "Lake Como",
  "shlok-hashita": "Bahrain",
};

const token = process.env.SANITY_API_TOKEN;
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
if (!token || !projectId)
  throw new Error("Set the Sanity id and token in .env.local");

const client = createClient({
  projectId,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: "2025-01-01",
  token,
  useCdn: false,
});

const cache: Record<string, string> = existsSync(CACHE)
  ? JSON.parse(readFileSync(CACHE, "utf8"))
  : {};
const saveCache = () => writeFileSync(CACHE, JSON.stringify(cache, null, 1));

type Pick = { file: string; width: number; height: number };

/** Uploads once and returns the Sanity asset id; later runs reuse it. */
async function upload(
  key: string,
  filename: string,
  make: () => Promise<Buffer>,
) {
  if (cache[key]) return cache[key];
  const asset = await client.assets.upload("image", await make(), { filename });
  cache[key] = asset._id;
  saveCache();
  return asset._id;
}

/**
 * A photo from the assets folder, whole: never cropped, so every frame keeps its full composition
 * (the studio mark included). Only resized to the long side, at full quality.
 */
function wholePhoto(file: string) {
  return async () =>
    sharp(join(ASSETS, file), { failOn: "none" })
      .rotate()
      .resize(LONG_SIDE, LONG_SIDE, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 90, mozjpeg: true, chromaSubsampling: "4:4:4" })
      .toBuffer();
}

/** A site image already prepared in public/. */
const publicFile = (src: string) => async () =>
  readFileSync(join(ROOT, "public", src));

/** Runs uploads a few at a time, keeping their order. */
async function inOrder<T>(
  items: T[],
  work: (item: T, index: number) => Promise<string>,
) {
  const out: string[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: AT_ONCE }, async () => {
      while (next < items.length) {
        const index = next++;
        out[index] = await work(items[index], index);
      }
    }),
  );
  return out;
}

const imageRef = (id: string, key: string) => ({
  _type: "image",
  _key: key,
  asset: { _type: "reference", _ref: id },
});

async function uploadCouple(gallery: Gallery, position: number) {
  const { slug } = gallery;
  const picksFile = join(PICKS, `${slug}.json`);
  const picks: Pick[] = existsSync(picksFile)
    ? JSON.parse(readFileSync(picksFile, "utf8")).photos
    : [];

  // The main cover is the whole original (the couple's page shows it uncut). The three that take
  // turns with it on the home page stay the files the home page has always used.
  const main = COVERS[slug]?.[0];
  const coverSrcs = [
    ...(main ? [main] : []),
    ...(gallery.rotation ?? []).map((src) => `public:${src}`),
  ].slice(0, 4);
  const covers = await inOrder(coverSrcs, (src, index) =>
    src.startsWith("public:")
      ? upload(src, basename(src), publicFile(src.slice("public:".length)))
      : upload(
          `full:${src}`,
          `${slug}-cover-${index + 1}.jpg`,
          wholePhoto(src),
        ),
  );

  let magazine: string | undefined;
  if (gallery.featured?.cover) {
    const src = gallery.featured.cover;
    magazine = await upload(`public:${src}`, basename(src), publicFile(src));
  }

  let done = 0;
  const story = await inOrder(picks, async (pick, index) => {
    const id = await upload(
      `full:${pick.file}`,
      `${slug}-${String(index + 1).padStart(2, "0")}.jpg`,
      wholePhoto(pick.file),
    );
    done += 1;
    if (done % 10 === 0) console.log(`  ${slug}: ${done}/${picks.length}`);
    return id;
  });

  // The first couple in the site's list is the newest; each one after is a minute older.
  const addedAt = new Date(
    Date.UTC(2026, 11, 1, 12, 0) - position * 60_000,
  ).toISOString();

  await client.createOrReplace({
    _id: `couple-${slug}`,
    _type: "couple",
    title: gallery.title,
    slug: { _type: "slug", current: slug },
    addedAt,
    subtitle: gallery.subtitle,
    ...(PLACES[slug] ? { city: PLACES[slug] } : {}),
    ...(gallery.venue ? { venue: gallery.venue } : {}),
    covers: covers.map((id, i) => imageRef(id, `cover${i}`)),
    // The home page frame keeps the shape it has always had for this couple.
    ...(gallery.coverRatio ? { coverRatio: gallery.coverRatio } : {}),
    ...(gallery.featured
      ? {
          featured: {
            publication: gallery.featured.publication,
            ...(magazine ? { cover: imageRef(magazine, "magazine") } : {}),
          },
        }
      : {}),
    // The same photo saved twice under two names uploads as one asset: keep it once.
    images: story
      .filter((id, i) => story.indexOf(id) === i)
      .map((id, i) => imageRef(id, `photo${i}`)),
  });
  console.log(
    `✓ ${gallery.title}: ${covers.length} covers, ${story.length} story photos`,
  );
}

// `--frames`: only set each couple's home page frame shape, without touching photos.
if (process.argv.includes("--frames")) {
  for (const gallery of GALLERIES) {
    if (!gallery.coverRatio) continue;
    const id = `couple-${gallery.slug}`;
    if (!(await client.getDocument(id))) continue;
    await client.patch(id).set({ coverRatio: gallery.coverRatio }).commit();
    console.log(`✓ ${gallery.title}: frame ${gallery.coverRatio}`);
  }
  process.exit(0);
}

const only = process.argv.slice(2);
const queue = GALLERIES.map((gallery, position) => ({
  gallery,
  position,
})).filter(({ gallery }) => only.length === 0 || only.includes(gallery.slug));
for (const { gallery, position } of queue)
  await uploadCouple(gallery, position);
console.log(`Done: ${queue.length} couple(s).`);
