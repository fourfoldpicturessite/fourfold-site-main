import { defineArrayMember, defineField } from "sanity";

/** Shared hint for fields where *stars* set a phrase in italics on the site. */
export const ITALICS_TIP = "Put *stars* around a phrase to set it in italics.";

/** A photograph with the couple it belongs to and, optionally, where it was taken. */
export const captionedPhoto = defineArrayMember({
  type: "image",
  name: "captionedPhoto",
  title: "Photograph",
  options: { hotspot: true },
  fields: [
    defineField({
      name: "couple",
      title: "Couple",
      type: "string",
      description: 'As their story is titled, e.g. "Kiren & James".',
    }),
    defineField({
      name: "place",
      title: "Place",
      type: "string",
      description: 'Optional, e.g. "Lake Como".',
    }),
  ],
  preview: {
    select: { media: "asset", couple: "couple", place: "place" },
    prepare({ media, couple, place }) {
      return {
        title: couple || "Photograph",
        subtitle: place || undefined,
        media,
      };
    },
  },
});

/** Paragraphs of plain text, in order. */
export function paragraphs(name: string, title: string, description: string) {
  return defineField({
    name,
    title,
    type: "array",
    of: [defineArrayMember({ type: "text", rows: 4 })],
    description: `${description} One paragraph per row; drag to reorder.`,
  });
}
