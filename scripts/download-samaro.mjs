#!/usr/bin/env node
/**
 * Downloads the first N photos of a public Samaro gallery, in the order the gallery shows them,
 * at the largest size the public gallery offers (2560px on the long edge or the original if larger).
 *
 *   node scripts/download-samaro.mjs <gallery-url> [count=100] [folder name]
 *
 * e.g. node scripts/download-samaro.mjs https://fourfoldpictures.samaro.ai/ida-krish-engagement/gallery/edited-images 100
 *
 * Files land in ~/Downloads/<folder name> as 001-<original name>.jpg, 002-..., so the gallery's
 * order is kept. Already-downloaded files are skipped, so it is safe to run again.
 */
import { mkdir, stat, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";

const [, , galleryUrl, countArg = "100", folderArg] = process.argv;
if (!galleryUrl) {
  console.error("Usage: node scripts/download-samaro.mjs <gallery-url> [count] [folder name]");
  process.exit(1);
}
const count = Number(countArg);
const match = new URL(galleryUrl).pathname.match(/^\/([^/]+)\/gallery\/([^/]+)/);
if (!match) throw new Error("Expected a link like https://<studio>.samaro.ai/<event>/gallery/<album>");
const [, eventSlug, album] = match;
const API = "https://events.samaro.ai/pybackend/app/events";
const headers = { "User-Agent": "Mozilla/5.0 (gallery download script)", Accept: "application/json" };

async function getJson(url) {
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`${response.status} for ${url}`);
  return response.json();
}

// The public slug resolves to the event's numeric id.
const metadata = await getJson(`${API}/${eventSlug}/public-gallery/${album}/metadata/`);
const eventId = metadata?.data?.event_info?.id ?? metadata?.data?.event_info?.event_id;
if (!eventId) throw new Error("Could not find the event id in the gallery metadata");

// Photos only (media_type 0), same order as the gallery page.
const photos = [];
for (let page = 1; photos.length < count; page++) {
  const query = `pageNum=${page}&subeventId=null&media_type=0&filterTab=OFFICIAL&sortKey=-total_likes&pin=`;
  const result = await getJson(`${API}/${eventId}/public-gallery/${album}/media/?${query}`);
  const items = result.data ?? [];
  if (items.length === 0) break;
  photos.push(...items.filter((item) => !item.is_deleted && item.media_type === 0));
  if (page >= (result.meta?.data_statistics?.total_pages ?? page)) break;
}
const chosen = photos.slice(0, count);

const folder = path.join(homedir(), "Downloads", folderArg || eventSlug);
await mkdir(folder, { recursive: true });
console.log(`Saving ${chosen.length} photos to ${folder}`);

const largest = (item) =>
  [...(item.resized_variants ?? []), { url: item.media_url, width: item.width ?? 0 }]
    .filter((variant) => variant.url)
    .sort((a, b) => (b.width ?? 0) - (a.width ?? 0))[0].url;

let done = 0;
let failed = 0;
async function download(item, index) {
  const name = `${String(index + 1).padStart(3, "0")}-${item.filename.replace(/[^\w.-]/g, "_")}`;
  const file = path.join(folder, name);
  const exists = await stat(file).then((s) => s.size > 0).catch(() => false);
  if (!exists) {
    for (let attempt = 1; ; attempt++) {
      try {
        const response = await fetch(largest(item), { headers: { "User-Agent": headers["User-Agent"] } });
        if (!response.ok) throw new Error(String(response.status));
        await writeFile(file, Buffer.from(await response.arrayBuffer()));
        break;
      } catch (error) {
        if (attempt === 3) {
          failed++;
          console.error(`  failed: ${name} (${error.message})`);
          return;
        }
      }
    }
  }
  done++;
  if (done % 10 === 0 || done === chosen.length) console.log(`  ${done}/${chosen.length}`);
}

// A few at a time: quick, without hammering their server.
const queue = chosen.map((item, index) => () => download(item, index));
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (queue.length) await queue.shift()();
  }),
);
console.log(failed ? `Finished with ${failed} failed; run again to retry them.` : "All done.");
