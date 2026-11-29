/* ---------------------------------- Site ---------------------------------- */

export const SITE_NAME = "Fourfold Pictures";
export const SITE_SHORT_NAME = "Fourfold";
export const SITE_TAGLINE = "Wedding Films & Photography";
export const SITE_DESCRIPTION =
  "Fourfold Pictures — visual storytelling in film and photography, capturing weddings as they truly felt.";
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/* --------------------------------- Routes --------------------------------- */

export const ROUTES = {
  HOME: "/",
  PORTFOLIO: "/portfolio",
  ABOUT: "/about",
  TESTIMONIALS: "/testimonials",
  CONTACT: "/inquire",
  FAQ: "/faq",
  PRIVACY: "/privacy-policy",
  TERMS: "/terms",
} as const;

export type Route = (typeof ROUTES)[keyof typeof ROUTES];

/* ---------------------------------- Links --------------------------------- */

export type NavLink = { label: string; href: Route };

/** Full-screen menu; the portfolio is the home page. */
export const MENU_LINKS: readonly NavLink[] = [
  { label: "Portfolio", href: ROUTES.HOME },
  { label: "About Us", href: ROUTES.ABOUT },
  { label: "Testimonials", href: ROUTES.TESTIMONIALS },
];

export const LEGAL_LINKS: readonly NavLink[] = [
  { label: "Privacy Policy", href: ROUTES.PRIVACY },
  { label: "Terms & Conditions", href: ROUTES.TERMS },
];

/** Footer page links. */
export const FOOTER_LINKS: readonly NavLink[] = [
  { label: "Portfolio", href: ROUTES.HOME },
  { label: "About Us", href: ROUTES.ABOUT },
  { label: "Testimonials", href: ROUTES.TESTIMONIALS },
  { label: "FAQ", href: ROUTES.FAQ },
];

/** Email and phone are placeholders until the studio's real details are confirmed. */
export const CONTACT_DETAILS = {
  email: "hello@yourdomain.com",
  phone: "+91 00000 00000",
  city: "India",
} as const;

/**
 * A short line beside the footer's INQUIRE, e.g. "Now booking 2027 & 2028". Leave empty to hide it;
 * only set it when it is true.
 */
// Placeholder until the studio confirms its open years; shown in the menu and footer.
export const BOOKING_NOTE = "Now booking 2027 & 2028";

/** The studio's own clock, shown in the menu for couples writing from abroad. */
export const STUDIO_CLOCK = {
  place: CONTACT_DETAILS.city,
  timeZone: "Asia/Kolkata",
} as const;

export const WEBSITE_CREDIT = {
  name: "BYMOTIFSTUDIOS",
  href: "https://www.instagram.com/bymotifstudios/",
} as const;

export type SocialLink = { name: string; href: string };

export const SOCIAL_LINKS: readonly SocialLink[] = [
  { name: "Instagram", href: "https://www.instagram.com/" },
  { name: "Facebook", href: "https://www.facebook.com/" },
];

/* --------------------------------- Images --------------------------------- */

/** Full-bleed hero backgrounds, one per page hero. */
export const HERO_IMAGES = {
  /** HomeHero */
  home: "/images/hero/home_2500x1667.jpg",
  /** PortfolioHero */
  portfolio: "/images/hero/portfolio_2500x1667.jpg",
  /** AboutHero */
  about: "/images/hero/about_2500x1667.jpg",
  /** InquireHero */
  inquire: "/images/hero/inquire_2500x1667.jpg",
} as const;

/** Default social share image (metadata openGraph). */
export const OG_IMAGE = "/images/og/default_1200x630.jpg";

/* -------------------------------- Galleries ------------------------------- */

export const CATEGORIES = [
  { id: "weddings", label: "Weddings" },
  { id: "couples", label: "Couples" },
  { id: "bride", label: "Bride" },
  { id: "groom", label: "Groom" },
  { id: "details", label: "Details" },
  { id: "black-white", label: "Black & White" },
  { id: "destination", label: "Destination" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export type GalleryImage = { src: string; width: number; height: number };

export type Gallery = {
  slug: string;
  title: string;
  subtitle: string;
  venue: string;
  city: string;
  /**
   * Optional landscape still for desktop hover on “Where we’ve been”.
   * Mobile overlay stays black (no hover).
   */
  placeBackground?: string;
  cover: string;
  /**
   * Height ÷ width of the home-page frame for this couple's cover. Clean photos show whole (2:3 is
   * 1.5); photos carrying the Fourfold mark at the foot use a shorter frame so the mark is cropped
   * away from the bottom while the top of the photo stays intact. Defaults to 4:3.
   */
  coverRatio?: number;
  /**
   * 3–4 still covers for the portfolio tile. When omitted, uses `cover` plus portraits from
   * `rotation` or the gallery. Shuffled with any clips on each page load.
   */
  covers?: readonly string[];
  /** Extra portraits used when `covers` is not set; defaults to the gallery's first few. */
  rotation?: readonly string[];
  /**
   * Optional short clips (only some couples have these). Mixed into the same cover rotation
   * as the stills — never required, just another frame in the shuffle.
   */
  clips?: readonly string[];
  images: readonly GalleryImage[];
  categories: readonly CategoryId[];
};

const COVERS = "/images/covers";

/**
 * Portfolio stories, in the studio's chosen order: the first eight open the home page one at a
 * time, the rest follow in the grid. Covers are 2000px-wide web copies (2:3). Venue, city and
 * gallery photographs are still to come for each couple; an empty city hides its caption.
 */
export const GALLERIES: readonly Gallery[] = [
  {
    slug: "navina-priyank",
    title: "Navina & Priyank",
    subtitle: "The Wedding of",
    venue: "",
    city: "Udaipur", // placeholder: real city to come,
    cover: `${COVERS}/navina-priyank.jpg`,
    coverRatio: 1.334, // studio mark cropped off the foot
    images: [],
    categories: ["weddings", "couples"],
  },
  {
    slug: "amit-priyanka",
    title: "Amit & Priyanka",
    subtitle: "The Wedding of",
    venue: "",
    city: "Jaipur", // placeholder: real city to come,
    cover: `${COVERS}/amit-priyanka.jpg`,
    coverRatio: 1.334, // studio mark cropped off the foot
    images: [],
    categories: ["weddings", "couples"],
  },
  {
    slug: "siddhant-kanak",
    title: "Siddhant & Kanak",
    subtitle: "The Wedding of",
    venue: "",
    city: "Goa", // placeholder: real city to come,
    cover: `${COVERS}/siddhant-kanak.jpg`,
    coverRatio: 1.334, // studio mark cropped off the foot
    images: [],
    categories: ["weddings", "couples"],
  },
  {
    slug: "vinay-prakriti",
    title: "Vinay & Prakriti",
    subtitle: "The Wedding of",
    venue: "",
    city: "Jodhpur", // placeholder: real city to come,
    cover: `${COVERS}/vinay-prakriti.jpg`,
    coverRatio: 1.499,
    images: [],
    categories: ["weddings", "couples"],
  },
  {
    slug: "munesh-maliekah",
    title: "Munesh & Maliekah",
    subtitle: "The Wedding of",
    venue: "",
    city: "New Delhi", // placeholder: real city to come,
    cover: `${COVERS}/munesh-maliekah.jpg`,
    coverRatio: 1.573,
    images: [],
    categories: ["weddings", "couples"],
  },
  {
    slug: "jacob-ria",
    title: "Jacob & Ria",
    subtitle: "The Wedding of",
    venue: "",
    city: "Mumbai", // placeholder: real city to come,
    cover: `${COVERS}/jacob-ria.jpg`,
    coverRatio: 1.334, // studio mark cropped off the foot
    images: [],
    categories: ["weddings", "couples"],
  },
  {
    slug: "kiren-james",
    title: "Kiren & James",
    subtitle: "The Wedding of",
    venue: "",
    city: "Mussoorie", // placeholder: real city to come,
    cover: `${COVERS}/kiren-james.jpg`,
    coverRatio: 1.186, // studio mark cropped off the foot
    images: [],
    categories: ["weddings", "couples"],
  },
  {
    slug: "eshaan-aishwarya",
    title: "Eshaan & Aishwarya",
    subtitle: "The Wedding of",
    venue: "",
    city: "Jaisalmer", // placeholder: real city to come,
    cover: `${COVERS}/eshaan-aishwarya.jpg`,
    coverRatio: 1.334, // studio mark cropped off the foot
    images: [],
    categories: ["weddings", "couples"],
  },
  {
    slug: "tanisa-prakhar",
    title: "Tanisa & Prakhar",
    subtitle: "The Wedding of",
    venue: "",
    city: "Kerala", // placeholder: real city to come,
    cover: `${COVERS}/tanisa-prakhar.jpg`,
    coverRatio: 1.334, // studio mark cropped off the foot
    images: [],
    categories: ["weddings", "couples"],
  },
  {
    slug: "akash-oriane",
    title: "Akash & Oriane",
    subtitle: "The Wedding of",
    venue: "",
    city: "Lake Como", // placeholder: real city to come,
    cover: `${COVERS}/akash-oriane.jpg`,
    coverRatio: 1.399,
    images: [],
    categories: ["weddings", "couples"],
  },
  {
    slug: "suresh-vimmi",
    title: "Suresh & Vimmi",
    subtitle: "The Wedding of",
    venue: "",
    city: "Udaipur", // placeholder: real city to come,
    cover: `${COVERS}/suresh-vimmi.jpg`,
    coverRatio: 1.334, // studio mark cropped off the foot
    images: [],
    categories: ["weddings", "couples"],
  },
  {
    slug: "aryaman-prerna",
    title: "Aryaman & Prerna",
    subtitle: "The Wedding of",
    venue: "",
    city: "Rishikesh", // placeholder: real city to come,
    cover: `${COVERS}/aryaman-prerna.jpg`,
    coverRatio: 1.334, // studio mark cropped off the foot
    images: [],
    categories: ["weddings", "couples"],
  },
  {
    slug: "shlok-hashita",
    title: "Shlok & Hashita",
    subtitle: "The Wedding of",
    venue: "",
    city: "Udaipur", // placeholder: real city to come,
    cover: `${COVERS}/shlok-hashita.jpg`,
    coverRatio: 1.334, // studio mark cropped off the foot
    images: [],
    categories: ["weddings", "couples"],
  },
  {
    slug: "aadar-alekha",
    title: "Aadar & Alekha",
    subtitle: "The Wedding of",
    venue: "",
    city: "Jaipur", // placeholder: real city to come,
    cover: `${COVERS}/aadar-alekha.jpg`,
    coverRatio: 1.334, // studio mark cropped off the foot
    images: [],
    categories: ["weddings", "couples"],
  },
  {
    slug: "shane-aaliyah",
    title: "Shane & Aaliyah",
    subtitle: "The Wedding of",
    venue: "",
    city: "Goa", // placeholder: real city to come,
    cover: `${COVERS}/shane-aaliyah.jpg`,
    coverRatio: 1.499,
    images: [],
    categories: ["weddings", "couples"],
  },
  {
    slug: "anique-shamil",
    title: "Anique & Shamil",
    subtitle: "The Wedding of",
    venue: "",
    city: "Jodhpur", // placeholder: real city to come,
    cover: `${COVERS}/anique-shamil.jpg`,
    coverRatio: 1.5,
    images: [],
    categories: ["weddings", "couples"],
  },
  {
    slug: "karnika-nikhil",
    title: "Karnika & Nikhil",
    subtitle: "The Wedding of",
    venue: "",
    city: "New Delhi", // placeholder: real city to come,
    cover: `${COVERS}/karnika-nikhil.jpg`,
    coverRatio: 1.334, // studio mark cropped off the foot
    images: [],
    categories: ["weddings", "couples"],
  },
  {
    slug: "anish-anjana",
    title: "Anish & Anjana",
    subtitle: "The Wedding of",
    venue: "",
    city: "Mumbai", // placeholder: real city to come,
    cover: `${COVERS}/anish-anjana.jpg`,
    coverRatio: 1.334, // studio mark cropped off the foot
    images: [],
    categories: ["weddings", "couples"],
  },
  {
    slug: "rohit-roop",
    title: "Rohit & Roop",
    subtitle: "The Wedding of",
    venue: "",
    city: "Mussoorie", // placeholder: real city to come,
    cover: `${COVERS}/rohit-roop.jpg`,
    coverRatio: 1.335, // studio mark cropped off the foot
    images: [],
    categories: ["weddings", "couples"],
  },
  {
    slug: "sakshi-raghav",
    title: "Sakshi & Raghav",
    subtitle: "The Wedding of",
    venue: "",
    city: "Jaisalmer", // placeholder: real city to come,
    cover: `${COVERS}/sakshi-raghav.jpg`,
    coverRatio: 1.499,
    images: [],
    categories: ["weddings", "couples"],
  },
  {
    slug: "hans-simran",
    title: "Hans & Simran",
    subtitle: "The Wedding of",
    venue: "",
    city: "Kerala", // placeholder: real city to come,
    cover: `${COVERS}/hans-simran.jpg`,
    coverRatio: 1.334, // studio mark cropped off the foot
    images: [],
    categories: ["weddings", "couples"],
  },
  {
    slug: "vanila-parth",
    title: "Vanila & Parth",
    subtitle: "The Wedding of",
    venue: "",
    city: "Lake Como", // placeholder: real city to come,
    cover: `${COVERS}/vanila-parth.jpg`,
    coverRatio: 1.334, // studio mark cropped off the foot
    images: [],
    categories: ["weddings", "couples"],
  },
];

export type CoverFrame =
  { kind: "image"; src: string } | { kind: "video"; src: string };

/** Up to four stills, plus any clips — the pool the tile shuffles through on each visit. */
export function coverPool(gallery: Gallery): CoverFrame[] {
  const stills = (
    gallery.covers ?? [
      gallery.cover,
      ...(gallery.rotation ??
        gallery.images
          .filter(({ width, height }) => height > width)
          .map(({ src }) => src)),
    ]
  )
    .filter((src, index, list) => list.indexOf(src) === index)
    .slice(0, 4);

  return [
    ...stills.map((src) => ({ kind: "image" as const, src })),
    ...(gallery.clips ?? []).map((src) => ({ kind: "video" as const, src })),
  ];
}

/** Fresh random order for this page load. Safe to call only in the browser. */
export function shuffleCoverFrames(
  frames: readonly CoverFrame[],
): CoverFrame[] {
  const next = [...frames];
  for (let index = next.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [next[index], next[swap]] = [next[swap], next[index]];
  }
  return next;
}

export function galleryHref(slug: string) {
  return `${ROUTES.PORTFOLIO}/${slug}`;
}

export function getGallery(slug: string) {
  return GALLERIES.find((gallery) => gallery.slug === slug);
}

/* --------------------------------- Helpers -------------------------------- */

export type ImageDims = { width: number; height: number };

/** Reads the "_WIDTHxHEIGHT" suffix from a filename so next/image gets the true aspect ratio. */
export function imageDimsFromPath(
  src: string,
  fallback: ImageDims = { width: 2000, height: 1333 },
): ImageDims {
  const match = src.match(/_(\d+)x(\d+)(?=\.[a-z0-9]+$)/i);
  if (!match) return fallback;
  return { width: Number(match[1]), height: Number(match[2]) };
}
