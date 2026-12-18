/**
 * Adds (or updates) one couple in Sanity from a list in data/new-couples/<slug>.json:
 *
 *   node --env-file=.env.local scripts/add-couple.mts nadia-rahil [ida-krish …]
 *
 * The list gives the names, the line above them, place, venue, the "added on" date (the day the
 * couple first appeared on @fourfoldpictures, which sets their place in the newest-first order),
 * an optional magazine, four cover photos and the story photos in order. Paths may start with ~/.
 *
 * Every photo is uploaded whole, never cropped, at up to 3000 px on its long side and JPEG quality
 * 90, like scripts/upload-stories.mts. Unlike that script it never touches other couples, so their
 * dates stay as they are. Re-running is safe: uploaded photos are remembered and the couple's
 * document is replaced, keeping any film clips already added in the Studio.
 */
import { createClient } from "@sanity/client";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, join } from "node:path";
import sharp from "sharp";

type CoupleList = {
  slug: string;
  title: string;
  subtitle: string;
  city?: string;
  venue?: string;
  addedAt: string;
  publication?: string;
  covers: string[];
  photos: string[];
};

const ROOT = join(import.meta.dirname, "..");
const CACHE = join(ROOT, "data/new-couples/uploaded.json");
const LONG_SIDE = 3000;
const AT_ONCE = 4;

const token = process.env.SANITY_API_TOKEN;
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
if (!token || !projectId) throw new Error("Set the Sanity id and token in .env.local");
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
const resolve = (file: string) => (file.startsWith("~/") ? join(homedir(), file.slice(2)) : file);

async function upload(file: string, filename: string) {
  if (cache[file]) return cache[file];
  const buffer = await sharp(resolve(file), { failOn: "none" })
    .rotate()
    .resize(LONG_SIDE, LONG_SIDE, { fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 90, mozjpeg: true, chromaSubsampling: "4:4:4" })
    .toBuffer();
  const asset = await client.assets.upload("image", buffer, { filename });
  cache[file] = asset._id;
  writeFileSync(CACHE, JSON.stringify(cache, null, 1));
  return asset._id;
}

async function inOrder(files: string[], name: (index: number) => string, label: string) {
  const out: string[] = new Array(files.length);
  let next = 0;
  let done = 0;
  await Promise.all(
    Array.from({ length: AT_ONCE }, async () => {
      while (next < files.length) {
        const index = next++;
        out[index] = await upload(files[index], name(index));
        if (++done % 10 === 0) console.log(`  ${label}: ${done}/${files.length}`);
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

const slugs = process.argv.slice(2);
if (slugs.length === 0) throw new Error("Name at least one couple, e.g. nadia-rahil");

for (const slug of slugs) {
  const list: CoupleList = JSON.parse(
    readFileSync(join(ROOT, "data/new-couples", `${slug}.json`), "utf8"),
  );
  const missing = [...list.covers, ...list.photos].filter((file) => !existsSync(resolve(file)));
  if (missing.length) throw new Error(`${slug}: missing files:\n${missing.join("\n")}`);

  const covers = await inOrder(list.covers, (i) => `${slug}-cover-${i + 1}.jpg`, `${slug} covers`);
  const photos = await inOrder(
    list.photos,
    (i) => `${slug}-${String(i + 1).padStart(2, "0")}.jpg`,
    slug,
  );

  const id = `couple-${slug}`;
  const existing = await client.getDocument(id);
  await client.createOrReplace({
    _id: id,
    _type: "couple",
    title: list.title,
    slug: { _type: "slug", current: slug },
    addedAt: list.addedAt,
    subtitle: list.subtitle,
    ...(list.city ? { city: list.city } : {}),
    ...(list.venue ? { venue: list.venue } : {}),
    covers: covers.map((assetId, i) => imageRef(assetId, `cover${i}`)),
    ...(list.publication ? { featured: { publication: list.publication } } : {}),
    images: photos
      .filter((assetId, i) => photos.indexOf(assetId) === i)
      .map((assetId, i) => imageRef(assetId, `photo${i}`)),
    // Film clips are added by hand in the Studio; keep them if they are there.
    ...(existing?.clips ? { clips: existing.clips } : {}),
  });
  console.log(`✓ ${list.title}: ${covers.length} covers, ${photos.length} story photos (${basename(id)})`);
}
