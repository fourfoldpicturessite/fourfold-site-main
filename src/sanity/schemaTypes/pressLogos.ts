import { StarIcon } from "@sanity/icons/Star";
import { defineArrayMember, defineField, defineType } from "sanity";

/** "As featured in": the publications' wordmarks at the foot of the home page. */
export const pressLogos = defineType({
  name: "pressLogos",
  title: "Press logos",
  type: "document",
  icon: StarIcon,
  fields: [
    defineField({
      name: "logos",
      title: "Logos",
      type: "array",
      description:
        "Shown four to a row on desktop, in this order. Each logo must be a PNG of the wordmark in black on a transparent background; the site colours it to match the page. Give a logo a photo or film to show its feature when someone hovers it.",
      of: [
        defineArrayMember({
          type: "image",
          name: "pressLogo",
          options: { accept: "image/png" },
          fields: [
            defineField({
              name: "name",
              title: "Publication",
              type: "string",
              description: "Read aloud by screen readers, e.g. Vogue India.",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "scale",
              title: "Size",
              type: "number",
              description:
                "1 is standard. Raise it (e.g. 1.4) for small or two-line logos, lower it (e.g. 0.7) for very wide ones, until they look even.",
              initialValue: 1,
              validation: (rule) => rule.min(0.3).max(2.5),
            }),
            defineField({
              name: "previews",
              title: "On hover: photos",
              type: "array",
              of: [defineArrayMember({ type: "image" })],
              options: { layout: "grid" },
              description:
                "Optional. Shown beside the cursor when someone hovers this logo, e.g. the magazine pages or photos from the features. With several, they shuffle while the cursor rests on the logo. The first is also the still for the film below.",
            }),
            defineField({
              name: "previewVideo",
              title: "On hover: film (MP4)",
              type: "file",
              options: { accept: "video/mp4" },
              description:
                "Optional. A short clip that plays (muted) in place of the photo, e.g. a cover-story film.",
            }),
          ],
          preview: { select: { title: "name", media: "asset" } },
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Press logos" }) },
});
