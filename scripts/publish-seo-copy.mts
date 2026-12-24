/**
 * Brings the CMS wording in line with the site's own defaults for search: where the studio is
 * based, and the FAQ's "Where we travel" questions. Only those lines change; every other edit made
 * in the Studio stays as it is.
 *
 *   node --env-file=.env.local scripts/publish-seo-copy.mts             show the changes only
 *   node --env-file=.env.local scripts/publish-seo-copy.mts --publish   publish them to the live site
 */
import { createClient } from "@sanity/client";
import { FAQ_GROUPS } from "../src/lib/faq.ts";

// Sanity's errors carry the whole request, key included, so only the message is ever printed.
process.on("uncaughtException", (error) => {
  console.error(`Stopped, nothing published: ${error.message}`);
  process.exit(1);
});

const PUBLISH = process.argv.includes("--publish");
const BASE_QUESTION = "Where are you based?";
const TRAVEL_GROUP = "Where we travel";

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

type Item = { _key: string; question?: string; answer?: string };
type Group = { _key: string; title?: string; items?: Item[] };
type Doc = {
  _id: string;
  _rev: string;
  groups?: Group[];
  intro?: string;
  noteBody?: string;
  basedIn?: string;
};

const read = async (id: string) => {
  const doc = await client.getDocument<Doc>(id);
  if (!doc) throw new Error(`${id} is not in the CMS`);
  return doc as unknown as Doc;
};
const [faq, inquire, settings, drafts] = await Promise.all([
  read("faqPage"),
  read("inquirePage"),
  read("siteSettings"),
  client.fetch<string[]>(
    `*[_id in ["drafts.faqPage", "drafts.inquirePage", "drafts.siteSettings"]]._id`,
    {},
    { perspective: "raw" },
  ),
]);

const edits: { doc: Doc; path: string; from: string; to: string }[] = [];
/** Swaps one phrase; a line someone has since reworded is left alone. */
const swap = (
  doc: Doc,
  path: "intro" | "noteBody" | "basedIn",
  from: string,
  to: string,
) => {
  const now = doc[path] ?? "";
  if (now.includes(from))
    edits.push({ doc, path, from: now, to: now.replace(from, to) });
};

swap(
  faq,
  "intro",
  "from Mumbai and California to Lake Como",
  "from California and Florida to Udaipur, Lake Como",
);
swap(inquire, "noteBody", "from Mumbai or California, and write", "and write");
if (settings.basedIn?.trim() === "India")
  swap(settings, "basedIn", "India", "Mumbai, India");

const groups = faq.groups ?? [];
const answer = FAQ_GROUPS.flatMap((group) => group.items).find(
  (item) => item.question === BASE_QUESTION,
)!.answer;
for (const group of groups)
  for (const item of group.items ?? [])
    if (item.question === BASE_QUESTION && item.answer !== answer)
      edits.push({
        doc: faq,
        path: `groups[_key=="${group._key}"].items[_key=="${item._key}"].answer`,
        from: item.answer ?? "",
        to: answer,
      });

const travel = FAQ_GROUPS.find((group) => group.title === TRAVEL_GROUP)!;
const planning = groups.find((group) => group.title === "Planning & booking");
const addTravel =
  Boolean(planning) && !groups.some((group) => group.title === TRAVEL_GROUP);

for (const { doc, path, from, to } of edits)
  console.log(`\n${doc._id} ${path}\n  - ${from}\n  + ${to}`);
if (addTravel) {
  console.log(`\nfaqPage: new group "${TRAVEL_GROUP}"`);
  for (const item of travel.items)
    console.log(`  + ${item.question}\n    ${item.answer}`);
}

if (drafts.length > 0)
  console.log(`\nUnpublished Studio edits exist: ${drafts.join(", ")}`);
if (edits.length === 0 && !addTravel) console.log("Nothing to change.");
else if (!PUBLISH) console.log("\nNothing published. Add --publish to do it.");
else {
  // A later "Publish" of an old draft would undo these lines, so it must be settled first.
  if (drafts.length > 0)
    throw new Error("Publish or discard those Studio edits first");
  const transaction = client.transaction();
  for (const doc of [faq, inquire, settings]) {
    const set = Object.fromEntries(
      edits
        .filter((edit) => edit.doc === doc)
        .map(({ path, to }) => [path, to]),
    );
    const grows = doc === faq && addTravel;
    if (Object.keys(set).length === 0 && !grows) continue;
    let patch = client.patch(doc._id).ifRevisionId(doc._rev).set(set);
    if (grows)
      patch = patch.insert("after", `groups[_key=="${planning!._key}"]`, [
        {
          _key: "where-we-travel",
          _type: "faqGroup",
          title: travel.title,
          items: travel.items.map((item, index) => ({
            _key: `travel-${index + 1}`,
            _type: "faqItem",
            ...item,
            onInquire: false,
          })),
        },
      ]);
    transaction.patch(patch);
  }
  await transaction.commit();
  console.log("\nPublished.");
}
