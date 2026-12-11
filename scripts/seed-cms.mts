/**
 * Fills the CMS with the words and photos the site shows today, so every page in the Studio opens
 * already written rather than empty.
 *
 *   node --env-file=.env.local --import ./scripts/alias.mjs scripts/seed-cms.mts
 *   ... scripts/seed-cms.mts --force    replace pages already in the CMS (loses edits made there)
 *
 * Without --force a page that already exists in the CMS is left untouched, so it is safe to re-run.
 * Photos are uploaded as they are in public/, whole and at full size; uploads are remembered in
 * data/cms-uploaded.json so they are not sent twice.
 */
import { createClient } from "@sanity/client";
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { INQUIRE_FAQ, type FaqPhoto } from "@/lib/faq";
import {
  DEFAULT_ABOUT,
  DEFAULT_FAQ,
  DEFAULT_INQUIRE,
  DEFAULT_TESTIMONIALS,
} from "@/lib/page-content";
import { DEFAULT_SITE_SETTINGS } from "@/lib/site-settings";

const ROOT = join(import.meta.dirname, "..");
const PUBLIC = join(ROOT, "public");
const CACHE = join(ROOT, "data/cms-uploaded.json");
const FORCE = process.argv.includes("--force");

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
const key = () => randomUUID().slice(0, 12);

/** Uploads a file from public/ once and returns its asset id. */
async function upload(src: string, kind: "image" | "file" = "image") {
  if (cache[src]) return cache[src];
  const path = join(PUBLIC, src);
  const asset = await client.assets.upload(kind, readFileSync(path), {
    filename: basename(path),
  });
  cache[src] = asset._id;
  saveCache();
  console.log(`  uploaded ${src}`);
  return asset._id;
}

const image = async (src: string) => ({
  _type: "image",
  asset: { _type: "reference", _ref: await upload(src) },
});

async function captioned(photos: readonly FaqPhoto[]) {
  const out = [];
  for (const photo of photos) {
    out.push({
      _key: key(),
      ...(await image(photo.src)),
      _type: "captionedPhoto",
      couple: photo.couple,
      ...(photo.place ? { place: photo.place } : {}),
    });
  }
  return out;
}

async function save(doc: { _id: string; _type: string }) {
  const exists = await client.fetch(`count(*[_id == $id])`, { id: doc._id });
  if (exists && !FORCE) {
    console.log(`${doc._id}: already in the CMS, left as it is`);
    return;
  }
  await client.createOrReplace(doc);
  console.log(`${doc._id}: saved`);
}

const s = DEFAULT_SITE_SETTINGS;
await save({
  _id: "siteSettings",
  _type: "siteSettings",
  email: s.email,
  phone: s.phone,
  basedIn: s.basedIn,
  timeZone: s.timeZone,
  bookingLine: s.bookingLine,
  socialLinks: s.socialLinks.map((link) => ({
    _key: key(),
    _type: "socialLink",
    name: link.name,
    url: link.href,
  })),
} as never);

const logos = [];
for (const logo of s.pressLogos)
  logos.push({
    _key: key(),
    ...(await image(logo.src)),
    _type: "pressLogo",
    name: logo.name,
    scale: logo.scale,
  });
await save({ _id: "pressLogos", _type: "pressLogos", logos } as never);

await save({
  _id: "notFoundPage",
  _type: "notFoundPage",
  ...s.notFound,
} as never);

const t = DEFAULT_TESTIMONIALS;
await save({
  _id: "testimonialsPage",
  _type: "testimonialsPage",
  headingTop: t.headingTop,
  headingItalic: t.headingItalic,
  featuredQuote: t.featuredQuote,
  featuredBy: t.featuredBy,
  testimonials: t.testimonials.map((item) => ({
    _key: key(),
    _type: "testimonial",
    name: item.name,
    quote: item.quote,
    review: [...item.review],
  })),
} as never);

const f = DEFAULT_FAQ;
const onInquire = new Set(INQUIRE_FAQ.map((item) => item.question));
await save({
  _id: "faqPage",
  _type: "faqPage",
  headingTop: f.headingTop,
  headingItalic: f.headingItalic,
  intro: f.intro,
  groups: f.groups.map((group) => ({
    _key: key(),
    _type: "faqGroup",
    title: group.title,
    items: group.items.map((item) => ({
      _key: key(),
      _type: "faqItem",
      question: item.question,
      answer: item.answer,
      onInquire: onInquire.has(item.question),
    })),
  })),
  photos: await captioned(f.photos),
} as never);

const i = DEFAULT_INQUIRE;
await save({
  _id: "inquirePage",
  _type: "inquirePage",
  headingTop: i.headingTop,
  headingItalic: i.headingItalic,
  intro: i.intro,
  foundersPhoto: await image(i.foundersPhoto),
  noteHeadingTop: i.noteHeadingTop,
  noteHeadingItalic: i.noteHeadingItalic,
  noteBody: i.noteBody,
  signature: i.signature,
  thanksMessage: i.thanksMessage,
  photos: await captioned(i.photos),
} as never);

const a = DEFAULT_ABOUT;
const coverStories = [];
for (const story of a.coverStories)
  coverStories.push({
    _key: key(),
    _type: "coverStory",
    name: story.name,
    publication: story.publication,
    issue: story.issue,
    video: {
      _type: "file",
      asset: { _type: "reference", _ref: await upload(story.video, "file") },
    },
    ...(story.poster ? { poster: await image(story.poster) } : {}),
    film: story.film,
    credits: story.credits.map(([role, who]) => ({
      _key: key(),
      _type: "credit",
      role,
      who,
    })),
  });
const press = [];
for (const feature of a.press)
  press.push({
    _key: key(),
    ...(await image(feature.src)),
    _type: "pressFeature",
    name: feature.name,
  });
await save({
  _id: "aboutPage",
  _type: "aboutPage",
  foundersPhoto: await image(a.foundersPhoto),
  namesVertical: a.namesVertical,
  story: [...a.story],
  signature: a.signature,
  statement: a.statement,
  statementBy: a.statementBy,
  recognitionCover: await image(a.recognitionCover),
  recognitionLabel: a.recognitionLabel,
  recognitionHeading: a.recognitionHeading,
  recognitionLead: a.recognitionLead,
  recognitionQuote: a.recognitionQuote,
  awardLabel: a.awardLabel,
  awardTitle: a.awardTitle,
  awardBody: a.awardBody,
  coverStories,
  pressIntro: a.pressIntro,
  press,
  articles: a.articles.map((article) => ({
    _key: key(),
    _type: "article",
    publication: article.publication,
    ...(article.note ? { note: article.note } : {}),
    date: article.date,
    headline: article.headline,
    href: article.href,
  })),
} as never);

console.log("Done.");
