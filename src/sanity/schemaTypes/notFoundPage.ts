import { WarningOutlineIcon } from "@sanity/icons/WarningOutline";
import { defineField, defineType } from "sanity";
import { ITALICS_TIP } from "./fields";

/** The page shown for an address that doesn't exist. */
export const notFoundPage = defineType({
  name: "notFoundPage",
  title: "Page not found (404)",
  type: "document",
  icon: WarningOutlineIcon,
  fields: [
    defineField({
      name: "headingTop",
      title: "Headline, first line",
      type: "string",
      description: 'e.g. "This page isn’t".',
    }),
    defineField({
      name: "headingItalic",
      title: "Headline, second line",
      type: "string",
      description: `e.g. "in the *album.*". ${ITALICS_TIP}`,
    }),
    defineField({
      name: "body",
      title: "Line under it",
      type: "text",
      rows: 2,
    }),
  ],
  preview: { prepare: () => ({ title: "Page not found (404)" }) },
});
