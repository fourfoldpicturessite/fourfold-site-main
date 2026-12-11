import { EnvelopeIcon } from "@sanity/icons/Envelope";
import { defineArrayMember, defineField, defineType } from "sanity";

/** Common studio time zones, so the menu's clock reads right. */
const TIME_ZONES = [
  { title: "India (Mumbai)", value: "Asia/Kolkata" },
  { title: "California (Los Angeles)", value: "America/Los_Angeles" },
  { title: "New York", value: "America/New_York" },
  { title: "London", value: "Europe/London" },
  { title: "Dubai", value: "Asia/Dubai" },
];

/** Contact details and social links: one place that feeds the menu, footer and inquiry page. */
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Contact & footer",
  type: "document",
  icon: EnvelopeIcon,
  fields: [
    defineField({
      name: "email",
      title: "Email",
      type: "string",
      description:
        "Shown in the menu, the footer, the INQUIRE corner, the inquiry page and the privacy policy.",
      validation: (rule) => rule.required().email(),
    }),
    defineField({
      name: "inquiryEmail",
      title: "Inquiries go to",
      type: "string",
      description:
        "Where the inquiry form's emails arrive. Separate several addresses with commas. Leave empty to use the email above.",
      validation: (rule) =>
        rule.custom((value) =>
          !value ||
          String(value)
            .split(",")
            .every((address) =>
              /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address.trim()),
            )
            ? true
            : "Check the addresses: separate them with commas.",
        ),
    }),
    defineField({
      name: "phone",
      title: "Phone",
      type: "string",
      description:
        "Write it the way it should appear, e.g. +91 99109 97336. Tapping it on a phone dials it.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "whatsapp",
      title: "WhatsApp number",
      type: "string",
      description:
        "Only if it differs from the phone above, with the country code, e.g. +91 99109 97336. Leave empty to use the phone.",
    }),
    defineField({
      name: "basedIn",
      title: "Based in",
      type: "string",
      description: "Shown under the studio's clock in the menu, e.g. India.",
    }),
    defineField({
      name: "timeZone",
      title: "Studio clock",
      type: "string",
      description: "The time zone of the clock in the menu.",
      options: { list: TIME_ZONES },
    }),
    defineField({
      name: "bookingLine",
      title: "Booking line",
      type: "string",
      description:
        "The short line under the email in the menu and footer, e.g. Now booking 2027 & 2028. Update it as dates fill up; leave empty to hide it.",
    }),
    defineField({
      name: "socialLinks",
      title: "Social links",
      type: "array",
      description:
        "Shown in the menu and the footer, in this order. Drag to reorder.",
      of: [
        defineArrayMember({
          type: "object",
          name: "socialLink",
          fields: [
            defineField({
              name: "name",
              title: "Name",
              type: "string",
              description: "As it should appear, e.g. Instagram.",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "url",
              title: "Link",
              type: "url",
              description:
                "The full address of the profile, e.g. https://www.instagram.com/fourfoldpictures/",
              validation: (rule) =>
                rule.required().uri({ scheme: ["https", "http"] }),
            }),
          ],
          preview: { select: { title: "name", subtitle: "url" } },
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Contact & footer" }) },
});
