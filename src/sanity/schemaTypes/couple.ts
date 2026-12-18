import {
  defineArrayMember,
  defineField,
  defineType,
  type PreviewValue,
} from "sanity";
import { ClipPreview } from "../components/ClipPreview";
import { LargeMediaField } from "../components/LargeMediaField";
import { MediaArrayInput } from "../components/MediaArrayInput";

/** Turns seed filenames like `images__…__24.jpg` into a short label. */
function shortName(filename?: string) {
  if (!filename) return "Image";
  const parts = filename.split("__");
  return parts[parts.length - 1] || filename;
}

/** Publications the studio has been featured in; editors can also type another. */
const PUBLICATIONS = [
  "Vogue",
  "Vogue India",
  "Vogue Australia",
  "ELLE",
  "Condé Nast Traveler",
  "Femina",
  "Khush",
  "Wezoree",
];

const imageMember = defineArrayMember({
  type: "image",
  options: { hotspot: true },
  preview: {
    select: { media: "asset", filename: "asset.originalFilename" },
    prepare({ media, filename }) {
      return { title: shortName(filename), media };
    },
  },
});

/**
 * One couple's story: four cover photos for the home page, the story photographs for their own
 * page, and optional film clips. The newest couple (by "Added on") appears first everywhere.
 */
export const couple = defineType({
  name: "couple",
  title: "Couple",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Couple names",
      type: "string",
      description: 'e.g. "Kiren & James"',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Web address",
      type: "slug",
      description:
        "Made from the names. Used in the link, e.g. /portfolio/kiren-james",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "addedAt",
      title: "Added on",
      type: "datetime",
      description:
        "The newest couple shows first on the home page and index. Set automatically; change it to move a couple up or down.",
      initialValue: () => new Date().toISOString(),
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "subtitle",
      title: "Subtitle",
      type: "string",
      initialValue: "The Wedding of",
      options: { list: ["The Wedding of", "The Engagement of", "An Editorial with"] },
    }),
    defineField({
      name: "city",
      title: "Place",
      type: "string",
      description:
        'City and country (or region), e.g. "Lake Como, Italy" or "Udaipur, India". Shown after the venue.',
    }),
    defineField({
      name: "venue",
      title: "Venue",
      type: "string",
      description:
        'The venue\'s name, e.g. "Villa Balbiano". Shown before the place: "Villa Balbiano, Lake Como, Italy". Leave empty if there isn\'t one.',
    }),
    defineField({
      name: "covers",
      title: "Cover photos",
      type: "array",
      description:
        "Four photos that take turns on the home page. The first is the main one (also used when the link is shared). Drag to reorder.",
      of: [imageMember],
      options: { layout: "grid" },
      components: { field: LargeMediaField, input: MediaArrayInput },
      validation: (rule) => [
        rule.required().min(1).error("Add at least one cover photo."),
        rule.max(4).error("Four cover photos at most."),
        rule.min(4).warning("Four cover photos look best."),
      ],
    }),
    defineField({
      name: "coverRatio",
      title: "Home page frame shape",
      type: "number",
      description:
        "Height ÷ width of this couple's frame on the home page (1.25 = 4:5, 1.5 = 2:3). Leave empty to use the first cover's own shape.",
    }),
    defineField({
      name: "featured",
      title: "Published in",
      type: "object",
      description: "Only if this wedding was featured in a magazine.",
      options: { collapsible: true, collapsed: true },
      fields: [
        defineField({
          name: "publication",
          title: "Publication",
          type: "string",
          options: { list: PUBLICATIONS },
        }),
        defineField({
          name: "cover",
          title: "Magazine page",
          type: "image",
          description:
            "Optional. The magazine cover or page showing this couple. It appears halfway through their story, and on the Portfolio index when someone points at their name.",
        }),
      ],
    }),
    defineField({
      name: "images",
      title: "Story photographs",
      type: "array",
      description:
        "The photographs on the couple's own page, in order. Around 50–60 works well; 80 at most. Drag to reorder.",
      of: [imageMember],
      options: { layout: "grid" },
      components: { field: LargeMediaField, input: MediaArrayInput },
      validation: (rule) => rule.max(80).error("80 photographs at most."),
    }),
    defineField({
      name: "clips",
      title: "Film clips",
      type: "array",
      description:
        "Short muted portrait clips (MP4). Optional — only add when you have them. Use “Upload multiple…” or drop several files at once.",
      of: [
        defineArrayMember({
          type: "file",
          options: { accept: "video/*" },
          components: { preview: ClipPreview },
          preview: {
            select: {
              ref: "asset._ref",
              filename: "asset.originalFilename",
            },
            prepare({ ref, filename }) {
              return {
                title: shortName(filename),
                // Pass the asset id through so ClipPreview can load a video thumb.
                // ClipPreview reads this reference itself; Sanity's preview type only knows nodes.
                media: (ref
                  ? { _ref: ref }
                  : undefined) as PreviewValue["media"],
              };
            },
          },
        }),
      ],
      options: { layout: "grid" },
      components: { field: LargeMediaField, input: MediaArrayInput },
    }),
  ],
  preview: {
    select: {
      title: "title",
      city: "city",
      media: "covers.0",
    },
    prepare({ title, city, media }) {
      return {
        title: title || "Untitled couple",
        subtitle: city || "Place to come",
        media,
      };
    },
  },
  orderings: [
    {
      title: "Newest first",
      name: "addedDesc",
      by: [{ field: "addedAt", direction: "desc" }],
    },
  ],
});
