import {
  BOOKING_NOTE,
  CONTACT_DETAILS,
  GALLERIES,
  SOCIAL_LINKS,
  STUDIO_CLOCK,
  type SocialLink,
} from "@/lib/constants";

/**
 * Contact details and social links, edited in the CMS under "Contact & footer". One place that
 * feeds the menu, footer, corner email, inquiry page and privacy policy.
 */
export type SiteSettings = {
  email: string;
  /** Where inquiry-form emails go; empty sends them to `email`. Server use only. */
  inquiryEmail: string;
  /** Written the way it should appear, e.g. +91 99109 97336. */
  phone: string;
  /** The WhatsApp number when it differs from the phone; empty uses the phone. */
  whatsapp: string;
  /** Where the studio is, e.g. India; shown under the studio clock. */
  basedIn: string;
  /** The studio clock's time zone, e.g. Asia/Kolkata. */
  timeZone: string;
  /** Short line under the email, e.g. "Now booking 2027 & 2028"; empty hides it. */
  bookingLine: string;
  socialLinks: readonly SocialLink[];
  /** "As featured in": each publication's wordmark, drawn in the page's ink. */
  pressLogos: readonly PressLogo[];
  /** How many couples are on the site (the menu says "N weddings"); counted from the CMS. */
  coupleCount: number;
  /** The page for an address that doesn't exist. */
  notFound: { headingTop: string; headingItalic: string; body: string };
};

export type PressLogo = {
  name: string;
  /** A black-on-transparent image of the wordmark. */
  src: string;
  /** Width / height of the image. */
  ratio: number;
  /** Optical size, 1 = standard; taller two-line marks a little more, wide ones a little less. */
  scale: number;
  /**
   * What hovering the logo shows beside the cursor: its features' photos (each at its own shape,
   * `ratio` = height / width), taking turns when there are several, or a film (`video`, with the
   * first photo as its still).
   */
  preview?: {
    photos: { src: string; ratio: number }[];
    video?: string;
  };
};

const logo = (name: string, file: string, ratio: number, scale: number) => ({
  name,
  src: `/images/press/logos/${file}.png`,
  ratio,
  scale,
});

/** The built-in values, used until the CMS has them (safe to import in the browser). */
export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  email: CONTACT_DETAILS.email,
  inquiryEmail: "",
  phone: CONTACT_DETAILS.phone,
  whatsapp: "",
  basedIn: CONTACT_DETAILS.city,
  timeZone: STUDIO_CLOCK.timeZone,
  bookingLine: BOOKING_NOTE,
  socialLinks: SOCIAL_LINKS,
  coupleCount: GALLERIES.length,
  pressLogos: [
    logo("Vogue", "vogue", 3.908, 1),
    logo("Vogue India", "vogue-india", 2.337, 1.45),
    logo("Vogue Australia", "vogue-australia", 2.367, 1.45),
    logo("ELLE", "elle", 2.492, 1.05),
    logo("Condé Nast Traveler", "conde-nast-traveler", 2.729, 1.15),
    logo("Femina", "femina", 4.787, 0.8),
    logo("Khush", "khush", 3.683, 1.2),
    logo("Brides Today", "brides-today", 3.217, 1.2),
    logo("Manifest", "manifest", 3.983, 1.05),
    logo("DWP Insider", "dwp-insider", 3.621, 1.5),
    logo("WeddingSutra", "weddingsutra", 12.983, 0.48),
    logo("Wezoree", "wezoree", 6.3, 0.62),
  ],
  notFound: {
    headingTop: "This page isn\u2019t",
    headingItalic: "in the *album.*",
    body: "The link may have moved, or it was never here. Every story is still waiting.",
  },
};

const digits = (number: string) => number.replace(/[^\d]/g, "");

/** `tel:` link for a phone number written for people. */
export const phoneHref = (phone: string) => `tel:+${digits(phone)}`;

/** WhatsApp chat link: the WhatsApp number if set, otherwise the phone. */
export const whatsappHref = (settings: SiteSettings) =>
  `https://wa.me/${digits(settings.whatsapp || settings.phone)}`;
