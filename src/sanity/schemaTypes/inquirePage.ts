import { EditIcon } from "@sanity/icons/Edit";
import { defineField, defineType } from "sanity";
import { captionedPhoto } from "./fields";

/** The inquiry page: its opening, the note from Gaurav & Priyanka, the thanks, and its photographs. */
export const inquirePage = defineType({
  name: "inquirePage",
  title: "Inquiry page",
  type: "document",
  icon: EditIcon,
  groups: [
    { name: "opening", title: "Opening", default: true },
    { name: "note", title: "Note from us" },
    { name: "thanks", title: "After sending" },
    { name: "photos", title: "Photographs" },
  ],
  fields: [
    defineField({
      name: "headingTop",
      title: "Headline, first line",
      type: "string",
      description: 'e.g. "Begin with".',
      group: "opening",
    }),
    defineField({
      name: "headingItalic",
      title: "Headline, second line (italic)",
      type: "string",
      description: 'e.g. "hello."',
      group: "opening",
    }),
    defineField({
      name: "intro",
      title: "Introduction",
      type: "text",
      rows: 3,
      description: "The line under the headline.",
      group: "opening",
    }),
    defineField({
      name: "foundersPhoto",
      title: "Photograph of Gaurav & Priyanka",
      type: "image",
      options: { hotspot: true },
      description: "Beside the note. A portrait shape works best.",
      group: "note",
    }),
    defineField({
      name: "noteHeadingTop",
      title: "Note headline, first line",
      type: "string",
      description: 'e.g. "Before the photographs,".',
      group: "note",
    }),
    defineField({
      name: "noteHeadingItalic",
      title: "Note headline, second line (italic)",
      type: "string",
      description: 'e.g. "there is a conversation."',
      group: "note",
    }),
    defineField({
      name: "noteBody",
      title: "Note",
      type: "text",
      rows: 4,
      group: "note",
    }),
    defineField({
      name: "signature",
      title: "Signed",
      type: "string",
      description:
        'e.g. "Gaurav & Priyanka". Also used after an inquiry is sent.',
      group: "note",
    }),
    defineField({
      name: "thanksMessage",
      title: "Thank-you message",
      type: "text",
      rows: 3,
      description: "Shown once a couple has sent their inquiry.",
      group: "thanks",
    }),
    defineField({
      name: "photos",
      title: "Photographs",
      type: "array",
      description:
        "A pool of the studio's photographs. Each visit shows eight, from different couples. Add at least eight couples.",
      of: [captionedPhoto],
      options: { layout: "grid" },
      group: "photos",
    }),
  ],
  preview: { prepare: () => ({ title: "Inquiry page" }) },
});
