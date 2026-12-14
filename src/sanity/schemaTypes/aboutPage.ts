import { UsersIcon } from "@sanity/icons/Users";
import { defineArrayMember, defineField, defineType } from "sanity";
import { ITALICS_TIP, paragraphs } from "./fields";

/** The about page: the founders, their recognition, Gaurav's words, cover stories and the press. */
export const aboutPage = defineType({
  name: "aboutPage",
  title: "About",
  type: "document",
  icon: UsersIcon,
  groups: [
    { name: "founders", title: "Founders", default: true },
    { name: "recognition", title: "Recognition" },
    { name: "covers", title: "Cover stories" },
    { name: "press", title: "Press" },
  ],
  fields: [
    defineField({
      name: "foundersPhoto",
      title: "Portrait of Gaurav & Priyanka",
      type: "image",
      options: { hotspot: true },
      description: "The opening photograph. A portrait shape (4:5) works best.",
      group: "founders",
    }),
    defineField({
      name: "namesVertical",
      title: "Names beside the portrait",
      type: "string",
      description: 'Set vertically on desktop, e.g. "Gaurav & Priyanka".',
      group: "founders",
    }),
    {
      ...paragraphs("story", "Their story", "The words beside the portrait."),
      group: "founders",
    },
    defineField({
      name: "signature",
      title: "Signed",
      type: "string",
      description: 'Under the story, e.g. "Gaurav & Priyanka Shukla".',
      group: "founders",
    }),
    defineField({
      name: "ambassadorLine",
      title: "Brand ambassador, line",
      type: "string",
      description:
        "At the top of the page, under its title, beside the brand's logo, e.g. \"Brand Ambassador · Gaurav Shukla\". Leave empty to hide it.",
      group: "founders",
    }),
    defineField({
      name: "ambassadorLogo",
      title: "Brand ambassador, logo",
      type: "image",
      description:
        "The brand's wordmark in black on a transparent background (SVG or PNG). Leave empty to keep the Canon wordmark.",
      group: "founders",
    }),
    defineField({
      name: "statement",
      title: "Gaurav's words",
      type: "text",
      rows: 3,
      description: `The line set large and lit word by word. ${ITALICS_TIP}`,
      group: "founders",
    }),
    defineField({
      name: "statementBy",
      title: "Gaurav's words, by",
      type: "string",
      group: "founders",
    }),
    defineField({
      name: "recognitionCover",
      title: "Magazine cover",
      type: "image",
      options: { hotspot: true },
      description: "Their cover beside the recognition. 3:4 works best.",
      group: "recognition",
    }),
    defineField({
      name: "recognitionLabel",
      title: "Small label",
      type: "string",
      description: 'e.g. "Recognition · DWP Insider Powerlist".',
      group: "recognition",
    }),
    defineField({
      name: "recognitionHeading",
      title: "Headline",
      type: "string",
      description: ITALICS_TIP,
      group: "recognition",
    }),
    defineField({
      name: "recognitionLead",
      title: "First line",
      type: "text",
      rows: 2,
      group: "recognition",
    }),
    defineField({
      name: "recognitionQuote",
      title: "Their words on it",
      type: "text",
      rows: 2,
      group: "recognition",
    }),
    defineField({
      name: "awardLabel",
      title: "Second award, small label",
      type: "string",
      description: 'e.g. "WEZOREE · 2026".',
      group: "recognition",
    }),
    defineField({
      name: "awardTitle",
      title: "Second award, title",
      type: "string",
      description: ITALICS_TIP,
      group: "recognition",
    }),
    defineField({
      name: "awardBody",
      title: "Second award, line",
      type: "text",
      rows: 2,
      group: "recognition",
    }),
    defineField({
      name: "awards",
      title: "Awards (badges row)",
      type: "array",
      description:
        "Shown as a row of badges near the end of the page, above the press logos. Add the award's own badge if it has one; without a badge, a simple seal is drawn from the words.",
      group: "recognition",
      of: [
        defineArrayMember({
          type: "object",
          name: "award",
          fields: [
            defineField({
              name: "from",
              title: "Given by",
              type: "string",
              description: 'e.g. "Wezoree" or "Manifest Black Book".',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "title",
              title: "Award",
              type: "string",
              description: 'e.g. "Top 15 Wedding Photographers in India".',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "year",
              title: "Year",
              type: "string",
              description: "Optional.",
            }),
            defineField({
              name: "badge",
              title: "Badge",
              type: "image",
              description:
                "Optional. The award's own badge (PNG or SVG), shown whole.",
            }),
            defineField({
              name: "href",
              title: "Link",
              type: "url",
              description: "Optional: where the award can be seen.",
            }),
          ],
          preview: {
            select: { title: "title", subtitle: "from", media: "badge" },
          },
        }),
      ],
    }),
    defineField({
      name: "coverStories",
      title: "Cover stories",
      type: "array",
      description:
        "Celebrity cover stories filmed by Fourfold, each with its film.",
      group: "covers",
      of: [
        defineArrayMember({
          type: "object",
          name: "coverStory",
          fields: [
            defineField({
              name: "name",
              title: "Name",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "publication",
              title: "Publication",
              type: "string",
            }),
            defineField({
              name: "issue",
              title: "Issue",
              type: "string",
              description: 'e.g. "Vol. 12 · Issue 1".',
            }),
            defineField({
              name: "video",
              title: "Film (MP4, vertical)",
              type: "file",
              options: { accept: "video/mp4" },
              description: "A short vertical (9:16) loop. It plays muted.",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "poster",
              title: "Still before it plays",
              type: "image",
            }),
            defineField({
              name: "film",
              title: "Link to the full film",
              type: "url",
            }),
            defineField({
              name: "blurb",
              title: "Line under the name",
              type: "text",
              rows: 2,
              description:
                'Leave empty for "A cover story for <publication>, filmed by Fourfold Pictures." Wrap words in *stars* for italics.',
            }),
            defineField({
              name: "photos",
              title: "Photographs",
              type: "array",
              description:
                "Optional. Shown whole in a row beneath the story. Drag to reorder.",
              of: [
                defineArrayMember({
                  type: "image",
                  fields: [
                    defineField({
                      name: "alt",
                      title: "What the photo shows",
                      type: "string",
                    }),
                  ],
                }),
              ],
              options: { layout: "grid" },
            }),
            defineField({
              name: "photosCredit",
              title: "Photographs by",
              type: "string",
              description:
                'Who took the photographs, e.g. "@studioname". Shown under the row. Only add photos the studio has the right to show.',
            }),
            defineField({
              name: "credits",
              title: "Credits",
              type: "array",
              of: [
                defineArrayMember({
                  type: "object",
                  name: "credit",
                  fields: [
                    defineField({
                      name: "role",
                      title: "Role",
                      type: "string",
                    }),
                    defineField({ name: "who", title: "Who", type: "string" }),
                  ],
                  preview: { select: { title: "role", subtitle: "who" } },
                }),
              ],
            }),
          ],
          preview: { select: { title: "name", subtitle: "publication" } },
        }),
      ],
    }),
    defineField({
      name: "pressIntro",
      title: "Press introduction",
      type: "text",
      rows: 2,
      description: ITALICS_TIP,
      group: "press",
    }),
    defineField({
      name: "press",
      title: "Press features",
      type: "array",
      description:
        "Tear sheets of features, shown four to a row. Drag to reorder.",
      group: "press",
      options: { layout: "grid" },
      of: [
        defineArrayMember({
          type: "image",
          name: "pressFeature",
          fields: [
            defineField({
              name: "name",
              title: "Publication",
              type: "string",
              validation: (rule) => rule.required(),
            }),
          ],
          preview: { select: { title: "name", media: "asset" } },
        }),
      ],
    }),
    defineField({
      name: "articles",
      title: "Articles",
      type: "array",
      description: "Links to the features, newest first.",
      group: "press",
      of: [
        defineArrayMember({
          type: "object",
          name: "article",
          fields: [
            defineField({
              name: "publication",
              title: "Publication",
              type: "string",
            }),
            defineField({
              name: "note",
              title: "Note",
              type: "string",
              description:
                'Optional, e.g. "In collaboration" for a partner piece.',
            }),
            defineField({
              name: "date",
              title: "Date",
              type: "string",
              description: 'e.g. "February 2026".',
            }),
            defineField({
              name: "headline",
              title: "Headline",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "href",
              title: "Link",
              type: "url",
              validation: (rule) => rule.required(),
            }),
          ],
          preview: { select: { title: "headline", subtitle: "publication" } },
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "About" }) },
});
