import { CommentIcon } from "@sanity/icons/Comment";
import { defineArrayMember, defineField, defineType } from "sanity";
import { ITALICS_TIP, paragraphs } from "./fields";

/** The testimonials page: its headline, the line lit large, and every couple's review. */
export const testimonialsPage = defineType({
  name: "testimonialsPage",
  title: "Testimonials",
  type: "document",
  icon: CommentIcon,
  fields: [
    defineField({
      name: "headingTop",
      title: "Headline, first line",
      type: "string",
      description: 'e.g. "In their".',
    }),
    defineField({
      name: "headingItalic",
      title: "Headline, second line (italic)",
      type: "string",
      description: 'e.g. "own words."',
    }),
    defineField({
      name: "featuredQuote",
      title: "Featured line",
      type: "text",
      rows: 3,
      description: `The line set large and lit word by word as visitors scroll. ${ITALICS_TIP}`,
    }),
    defineField({
      name: "featuredBy",
      title: "Featured line, by",
      type: "string",
      description: 'Who said it, e.g. "Radhika & Mahir".',
    }),
    defineField({
      name: "testimonials",
      title: "Reviews",
      type: "array",
      description:
        "Each couple's review, in the order they appear. Drag to reorder.",
      of: [
        defineArrayMember({
          type: "object",
          name: "testimonial",
          fields: [
            defineField({
              name: "name",
              title: "Name",
              type: "string",
              description: "As the couple signed it.",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "quote",
              title: "Line set large",
              type: "text",
              rows: 2,
              description: "One line from their review, word for word.",
              validation: (rule) => rule.required(),
            }),
            paragraphs(
              "review",
              "Full review",
              "Their whole review, folded under the large line.",
            ),
          ],
          preview: { select: { title: "name", subtitle: "quote" } },
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Testimonials" }) },
});
