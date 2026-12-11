import { HelpCircleIcon } from "@sanity/icons/HelpCircle";
import { defineArrayMember, defineField, defineType } from "sanity";
import { captionedPhoto } from "./fields";

/** The FAQ page: headline, groups of questions, and the photographs that develop beside them. */
export const faqPage = defineType({
  name: "faqPage",
  title: "FAQ",
  type: "document",
  icon: HelpCircleIcon,
  fields: [
    defineField({
      name: "headingTop",
      title: "Headline, first line",
      type: "string",
      description: 'e.g. "Questions,".',
    }),
    defineField({
      name: "headingItalic",
      title: "Headline, second line (italic)",
      type: "string",
      description: 'e.g. "answered."',
    }),
    defineField({
      name: "intro",
      title: "Introduction",
      type: "text",
      rows: 3,
      description: "The short line under the headline.",
    }),
    defineField({
      name: "groups",
      title: "Groups of questions",
      type: "array",
      description:
        "Each group gets its own heading and photograph. Drag groups and questions to reorder.",
      of: [
        defineArrayMember({
          type: "object",
          name: "faqGroup",
          fields: [
            defineField({
              name: "title",
              title: "Group title",
              type: "string",
              description:
                'e.g. "The studio". The first word is upright and the rest in italics.',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "items",
              title: "Questions",
              type: "array",
              of: [
                defineArrayMember({
                  type: "object",
                  name: "faqItem",
                  fields: [
                    defineField({
                      name: "question",
                      title: "Question",
                      type: "string",
                      validation: (rule) => rule.required(),
                    }),
                    defineField({
                      name: "answer",
                      title: "Answer",
                      type: "text",
                      rows: 4,
                      validation: (rule) => rule.required(),
                    }),
                    defineField({
                      name: "onInquire",
                      title: "Also show on the inquiry page",
                      type: "boolean",
                      description:
                        "Tick the few questions couples should see right before they write.",
                      initialValue: false,
                    }),
                  ],
                  preview: {
                    select: { title: "question", subtitle: "answer" },
                  },
                }),
              ],
            }),
          ],
          preview: {
            select: { title: "title", items: "items" },
            prepare({ title, items }) {
              const count = Array.isArray(items) ? items.length : 0;
              return {
                title,
                subtitle: `${count} question${count === 1 ? "" : "s"}`,
              };
            },
          },
        }),
      ],
    }),
    defineField({
      name: "photos",
      title: "Photographs",
      type: "array",
      description:
        "A pool of the studio's photographs. Each visit shows a few, from different couples, beside the questions. Add at least five couples.",
      of: [captionedPhoto],
      options: { layout: "grid" },
    }),
  ],
  preview: { prepare: () => ({ title: "FAQ" }) },
});
