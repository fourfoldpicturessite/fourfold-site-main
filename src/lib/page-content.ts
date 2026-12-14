import {
  FAQ_GROUPS,
  FAQ_PHOTOS,
  INQUIRE_FAQ,
  type FaqGroup,
  type FaqItem,
  type FaqPhoto,
} from "@/lib/faq";
import { INQUIRE_PHOTOS } from "@/lib/inquire";
import {
  FEATURED_QUOTE,
  TESTIMONIALS,
  type Testimonial,
} from "@/lib/testimonials";

/**
 * The words and photos of each page as the site shows them. The built-in values below are what
 * the site had before the CMS; anything filled in the CMS replaces them, field by field.
 * Safe to import in the browser.
 */

/* ------------------------------ Testimonials ------------------------------ */

export type TestimonialsContent = {
  headingTop: string;
  /** The headline's second line, set in italics. */
  headingItalic: string;
  /** The line lit word by word; *stars* set a phrase in italics. */
  featuredQuote: string;
  featuredBy: string;
  testimonials: readonly Testimonial[];
};

export const DEFAULT_TESTIMONIALS: TestimonialsContent = {
  headingTop: "In their",
  headingItalic: "own words.",
  featuredQuote: FEATURED_QUOTE,
  featuredBy: "Radhika & Mahir",
  testimonials: TESTIMONIALS,
};

/* ----------------------------------- FAQ ---------------------------------- */

export type FaqContent = {
  headingTop: string;
  headingItalic: string;
  intro: string;
  groups: readonly FaqGroup[];
  /** The few questions also shown on the inquiry page, before a couple writes. */
  inquireQuestions: readonly FaqItem[];
  photos: readonly FaqPhoto[];
};

export const DEFAULT_FAQ: FaqContent = {
  headingTop: "Questions,",
  headingItalic: "answered.",
  intro:
    "Everything couples ask us before they book, from Mumbai and California to Lake Como, Bahrain and beyond.",
  groups: FAQ_GROUPS,
  inquireQuestions: INQUIRE_FAQ,
  photos: FAQ_PHOTOS,
};

/* --------------------------------- Inquire -------------------------------- */

export type InquireContent = {
  headingTop: string;
  headingItalic: string;
  intro: string;
  /** The founders' photograph beside the note. */
  foundersPhoto: string;
  noteHeadingTop: string;
  noteHeadingItalic: string;
  noteBody: string;
  signature: string;
  thanksMessage: string;
  photos: readonly FaqPhoto[];
  questions: readonly FaqItem[];
};

export const DEFAULT_INQUIRE: InquireContent = {
  headingTop: "Begin with",
  headingItalic: "hello.",
  intro:
    "Every wedding we photograph begins with a conversation. Tell us about the two of you, your people and your plans.",
  foundersPhoto: "/images/about/gaurav-priyanka-garden-1800.jpg",
  noteHeadingTop: "Before the photographs,",
  noteHeadingItalic: "there is a conversation.",
  noteBody:
    "Tell us how you met, who will fill the room, the song you will walk in to and what you most hope to remember. We read every note ourselves, from Mumbai or California, and write back within a day.",
  signature: "Gaurav & Priyanka",
  thanksMessage:
    "Your story is with us now. We will read it ourselves and write back within 24 hours.",
  photos: INQUIRE_PHOTOS,
  questions: INQUIRE_FAQ,
};

/* ---------------------------------- About --------------------------------- */

export type CoverStory = {
  name: string;
  publication: string;
  issue: string;
  video: string;
  poster?: string;
  film: string;
  /** The line under the name; when empty it reads "A cover story for <publication>…". */
  blurb?: string;
  credits: readonly (readonly [string, string])[];
  /** Photographs shown whole in a row beneath the story, e.g. from the wedding day. */
  photos?: readonly { src: string; alt: string }[];
  /** Who took those photographs, shown under the row, e.g. "@studioname". */
  photosCredit?: string;
};

export type Article = {
  publication: string;
  note?: string;
  date: string;
  headline: string;
  href: string;
  site: string;
};

export type PressFeature = { name: string; src: string };

export type Award = {
  /** Who gave it, e.g. "Wezoree". */
  from: string;
  title: string;
  year?: string;
  /** The award's own badge; without one, a seal is drawn from the words. */
  badge?: string;
  href?: string;
};

const ABOUT_FOUNDERS_PHOTO = "/images/about/gaurav-priyanka-garden-1800.jpg";
const ABOUT_FOUNDERS_COVER = "/images/about/gaurav-priyanka-dwp-insider.jpg";

/** The founders' story, in brief, drawn from their Wezoree interview (November 2025). */
const ABOUT_STORY = [
  "We began in fashion. Gaurav\u2019s early years as a fashion photographer still shape everything we do: considered light, intentional posing, a mood for every frame. Fourteen years on, we photograph weddings across the globe, intimate or grand, each planned with the couple from the very first mood board \u2014 and Europe is especially close to our hearts.",
  "We call it editorial taste: giving a wedding the care of a magazine cover story without losing what is real. We shoot digital for precision and medium-format film for soul, and keep the edit subtle. Above all, it is about people \u2014 every couple a new story, and images made to outlive the day.",
];

/**
 * Celebrity cover stories Fourfold has filmed, each shown by its own film (9:16, muted loop).
 * Credits are kept as the publication's own handles, as posted. Add a story here and the section
 * follows.
 */
const ABOUT_COVER_STORIES: CoverStory[] = [
  {
    name: "Sonakshi Sinha",
    publication: "Khush Wedding",
    issue: "Vol. 12 \u00b7 Issue 1",
    video: "/videos/cover-stories/khush-sonakshi-sinha.mp4",
    poster: "/videos/cover-stories/khush-sonakshi-sinha-poster.jpg",
    film: "https://www.instagram.com/p/C7UZ3ReI2h4/",
    credits: [
      ["Film", "@fourfoldpictures"],
      ["Editor in chief", "@sonia_ullah"],
      ["Creative director", "@mannisahota_"],
      ["Styling", "@vikas_r \u00b7 @tanishqmalhotraa \u00b7 @zahrasarfraz"],
      ["Words", "@nupursarvaiya"],
      ["Makeup", "@heemaadattaani"],
      ["Hair", "@themadhurinakhale"],
      ["Set design", "@blingmushrooms"],
      ["Shot on", "Canon R6 Mark II"],
    ],
  },
  {
    name: "Parineeti & Raghav",
    publication: "The Wedding",
    issue: "Udaipur · September 2023",
    video: "/videos/cover-stories/parineeti-raghav.mp4",
    film: "https://www.instagram.com/p/Cxxpi4Hy6Ad/",
    blurb:
      "The wedding of Parineeti Chopra and Raghav Chadha, filmed by Fourfold Pictures.",
    credits: [
      ["Directed by", "@priyanka021 · @gauravs365"],
      ["Film", "@fourfoldpictures"],
      ["Bridal outfits & jewellery", "@manishmalhotra05"],
      ["Groom outfit", "@pawansachdeva22"],
      ["Styling", "@twofoldstyles"],
      ["Wedding planned by", "@teneventsindia"],
      ["Decor", "@rashinidhievents"],
      ["Makeup", "@savleenmanchanda"],
      ["Shot on", "Canon R6 & R5"],
    ],
  },
];

/**
 * Articles about Fourfold's weddings, newest first, with headlines as published. A partner piece
 * is labelled as one, never passed off as editorial.
 */
const ABOUT_ARTICLES: Article[] = [
  {
    publication: "VOGUE India",
    date: "December 2026",
    headline:
      "This couple kept their wedding outfits a secret from eachother until their nikah",
    href: "https://www.vogue.in/gallery/this-couple-kept-their-wedding-outfits-a-secret-from-eachother-until-their-nikah",
    site: "vogue.in",
  },
  {
    publication: "VOGUE India",
    note: "In collaboration",
    date: "February 2026",
    headline:
      "Inside real weddings: A photographer\u2019s guide to capturing intimate celebrations",
    href: "https://www.vogue.in/promotion/inside-real-weddings-a-photographers-guide-to-capturing-intimate-celebrations",
    site: "vogue.in",
  },
  {
    publication: "ELLE India",
    date: "December 2025",
    headline:
      "Two States, One Love: Aashna Hegde & Aditya Kumar\u2019s Big Fat North\u2013South Wedding",
    href: "https://elle.in/wedding/inside-aashna-hegde-aditya-kumars-big-fat-northsouth-wedding-10904359",
    site: "elle.in",
  },
  {
    publication: "VOGUE India",
    date: "January 2025",
    headline:
      "This celebrity stylist and photographer\u2019s Mumbai wedding prioritised their home and heart",
    href: "https://www.vogue.in/gallery/this-celebrity-stylist-and-photographers-mumbai-wedding-prioritised-their-home-and-heart",
    site: "vogue.in",
  },
  {
    publication: "VOGUE India",
    date: "December 2024",
    headline:
      "The Kerala wedding of designer Gaurav Khanijo balanced old-school romance and tradition",
    href: "https://www.vogue.in/gallery/the-kerala-wedding-of-designer-gaurav-khanijo-balanced-old-school-romance-and-tradition",
    site: "vogue.in",
  },
  {
    publication: "VOGUE India",
    date: "January 2024",
    headline:
      "Influencer Sakshi Sindwani\u2019s wedding wardrobe had custom creations by the country\u2019s biggest designers",
    href: "https://www.vogue.in/gallery/influencer-sakshi-sindwanis-wedding-wardrobe-had-custom-creations-by-the-countrys-biggest-designers",
    site: "vogue.in",
  },
];

/** Awards and lists, newest first, shown as a row of badges above the press logos. */
const ABOUT_AWARDS: Award[] = [
  {
    from: "Manifest Black Book",
    title: "The Best Wedding Photographers",
    year: "2026",
  },
  {
    from: "Wezoree",
    title: "Top 15 Wedding Photographers in India",
    year: "2026",
    badge: "/images/about/awards/wezoree-top-15-2026.svg",
    href: "https://wezoree.com/in/vendors/profile/12376-photographers-fourfold-pictures/awards/",
  },
  {
    from: "DWP Insider Powerlist",
    title: "Top 50 Global Destination Wedding Photographers",
  },
  {
    from: "Wezoree",
    title: "Top 10 Photographers in India",
    year: "2024",
    badge: "/images/about/awards/wezoree-top-10-2024.svg",
    href: "https://wezoree.com/in/vendors/profile/12376-photographers-fourfold-pictures/awards/",
  },
];

/** Publications that have featured Fourfold's weddings. */
const ABOUT_PRESS: PressFeature[] = [
  { name: "MANIFEST", src: "/images/about/press/manifest-feature.jpg" },
  { name: "ELLE", src: "/images/about/press/elle-feature.jpg" },
  { name: "VOGUE", src: "/images/about/press/vogue-feature.jpg" },
  {
    name: "Cond\u00e9 Nast Traveler",
    src: "/images/about/press/conde-nast-traveler-feature.jpg",
  },
  { name: "WEZOREE", src: "/images/about/press/wezoree-feature.jpg" },
  { name: "ELLE", src: "/images/about/press/elle-purple-curtain.jpg" },
  { name: "VOGUE India", src: "/images/about/press/vogue-india-salon.jpg" },
  { name: "VOGUE", src: "/images/about/press/vogue-red-gown.jpg" },
  { name: "FEMINA", src: "/images/about/press/femina-portrait.jpg" },
  { name: "ELLE", src: "/images/about/press/elle-riverbank.jpg" },
  { name: "VOGUE", src: "/images/about/press/vogue-portrait-bw.jpg" },
  { name: "VOGUE India", src: "/images/about/press/vogue-india-lake-como.jpg" },
  { name: "ELLE", src: "/images/about/press/elle-velvet-sofa.jpg" },
  { name: "VOGUE", src: "/images/about/press/vogue-white-tie.jpg" },
  { name: "VOGUE India", src: "/images/about/press/vogue-india-ballroom.jpg" },
  { name: "VOGUE", src: "/images/about/press/vogue-mandap.jpg" },
  { name: "ELLE", src: "/images/about/press/elle-red-car.jpg" },
  { name: "VOGUE", src: "/images/about/press/vogue-bride-red.jpg" },
  { name: "VOGUE", src: "/images/about/press/vogue-bride-blush.jpg" },
  {
    name: "VOGUE India",
    src: "/images/about/press/vogue-india-villa-aerial.jpg",
  },
  { name: "ELLE", src: "/images/about/press/elle-vintage-porsche.jpg" },
];

export type AboutContent = {
  foundersPhoto: string;
  /** Their names, set vertically beside the portrait. */
  namesVertical: string;
  story: readonly string[];
  signature: string;
  /** "Brand Ambassador · Gaurav Shukla"; empty hides the line and logo. */
  ambassadorLine: string;
  /** The brand's wordmark, black on transparent. */
  ambassadorLogo: string;
  recognitionCover: string;
  recognitionLabel: string;
  /** *stars* set a phrase in italics. */
  recognitionHeading: string;
  recognitionLead: string;
  recognitionQuote: string;
  awardLabel: string;
  awardTitle: string;
  awardBody: string;
  awards: readonly Award[];
  statement: string;
  statementBy: string;
  coverStories: readonly CoverStory[];
  pressIntro: string;
  press: readonly PressFeature[];
  articles: readonly Article[];
};

export const DEFAULT_ABOUT: AboutContent = {
  foundersPhoto: ABOUT_FOUNDERS_PHOTO,
  namesVertical: "Gaurav & Priyanka",
  story: ABOUT_STORY,
  signature: "Gaurav & Priyanka Shukla",
  ambassadorLine: "Brand Ambassador \u00b7 Gaurav Shukla",
  ambassadorLogo: "/images/about/brands/canon.svg",
  recognitionCover: ABOUT_FOUNDERS_COVER,
  recognitionLabel: "Recognition \u00b7 DWP Insider Powerlist",
  recognitionHeading: "Top 50 Global *Destination* Wedding Photographers",
  recognitionLead:
    "Gaurav & Priyanka were named among the world\u2019s top destination wedding photographers.",
  recognitionQuote:
    "\u201cA milestone we\u2019re incredibly grateful for. Here\u2019s to creating timeless stories across the world.\u201d",
  awardLabel: "WEZOREE \u00b7 2026",
  awardTitle: "Top 15 Wedding Photographers *in India*",
  awardBody:
    "Named among the top 15 in India for 2026, following a Top 10 placement in 2024.",
  awards: ABOUT_AWARDS,
  statement:
    "\u201cFourfold is more than a name. It\u2019s a reflection of how I see life, layered with *style, story* and *soul.\u201d*",
  statementBy: "Gaurav Shukla",
  coverStories: ABOUT_COVER_STORIES,
  pressIntro:
    "Weddings we\u2019ve filmed and photographed, as they appeared in *ELLE*, *VOGUE*, *Cond\u00e9 Nast Traveler*, *FEMINA*, *MANIFEST* and *WEZOREE*.",
  press: ABOUT_PRESS,
  articles: ABOUT_ARTICLES,
};
