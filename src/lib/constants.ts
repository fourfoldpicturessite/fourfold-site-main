/* ---------------------------------- Site ---------------------------------- */

export const SITE_NAME = "Fourfold Pictures";
export const SITE_SHORT_NAME = "Fourfold";
export const SITE_TAGLINE = "Wedding Films & Photography";
export const SITE_DESCRIPTION =
  "Luxury destination and editorial wedding photographers and filmmakers Gaurav & Priyanka Shukla. Weddings across the USA, India, Bahrain, Italy and worldwide.";
/** The home page's title in search results: who we are, what we do, where. */
export const SITE_TITLE =
  "Fourfold Pictures | Luxury Destination Wedding Photographer & Filmmaker · USA & India";
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/* --------------------------------- Routes --------------------------------- */

export const ROUTES = {
  HOME: "/",
  /** Every couple by name. The couples' own pages stay under /portfolio/<couple>. */
  PORTFOLIO: "/couples",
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

/** The studio's contact details; the CMS (Contact, social & footer) overrides them. */
export const CONTACT_DETAILS = {
  email: "fourfoldpictures@gmail.com",
  phone: "+91 77382 51867",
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
  { name: "Instagram", href: "https://www.instagram.com/fourfoldpictures/" },
  { name: "Facebook", href: "https://www.facebook.com/fourfoldpictures/" },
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
  /** Height ÷ width of the main cover photo itself, so the couple's own page can show it whole. */
  coverShape?: number;
  /**
   * 3–4 still covers for the portfolio tile. When omitted, uses `cover` plus portraits from
   * `rotation` or the gallery. Shuffled with any clips on each page load.
   */
  covers?: readonly string[];
  /**
   * Where each cover sits when a frame is shorter than the photo (the home wall's 3:4 tiles), as a
   * CSS object-position, from the focus point set on the photo in the CMS. Unset means the top.
   */
  coverFocus?: Readonly<Record<string, string>>;
  /** Extra portraits used when `covers` is not set; defaults to the gallery's first few. */
  rotation?: readonly string[];
  /**
   * Optional short clips (only some couples have these). Mixed into the same cover rotation
   * as the stills — never required, just another frame in the shuffle.
   */
  clips?: readonly string[];
  images: readonly GalleryImage[];
  categories: readonly CategoryId[];
  /**
   * Where this couple's wedding was published, when it was: a small tag beside their name on the
   * portfolio, and the magazine cover in place of their photo when the name is hovered.
   */
  featured?: {
    publication: string;
    /** The magazine cover, when it shows this couple; leave out to keep their own photos. */
    cover?: string;
    /** Height ÷ width of the magazine cover, so it is shown whole, masthead and all. */
    ratio?: number;
  };
};

const COVERS = "/images/covers";
/** Each couple's story, in order: `/images/galleries/{slug}/01.jpg` onward. */
const G = "/images/galleries";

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
    rotation: [
      `${COVERS}/navina-priyank-2.jpg`,
      `${COVERS}/navina-priyank-3.jpg`,
      `${COVERS}/navina-priyank-4.jpg`,
    ],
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
    rotation: [
      `${COVERS}/amit-priyanka-2.jpg`,
      `${COVERS}/amit-priyanka-3.jpg`,
      `${COVERS}/amit-priyanka-4.jpg`,
    ],
    images: [],
    categories: ["weddings", "couples"],
    // Tag only: the Wezoree cover celebrates the studio, not the couple, so their own photos stay.
    featured: { publication: "Wezoree" },
  },
  {
    slug: "siddhant-kanak",
    title: "Siddhant & Kanak",
    subtitle: "The Wedding of",
    venue: "",
    city: "Goa", // placeholder: real city to come,
    cover: `${COVERS}/siddhant-kanak.jpg`,
    coverRatio: 1.334, // studio mark cropped off the foot
    rotation: [
      `${COVERS}/siddhant-kanak-2.jpg`,
      `${COVERS}/siddhant-kanak-3.jpg`,
      `${COVERS}/siddhant-kanak-4.jpg`,
    ],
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
    rotation: [
      `${COVERS}/vinay-prakriti-2.jpg`,
      `${COVERS}/vinay-prakriti-3.jpg`,
      `${COVERS}/vinay-prakriti-4.jpg`,
    ],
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
    rotation: [
      `${COVERS}/munesh-maliekah-2.jpg`,
      `${COVERS}/munesh-maliekah-3.jpg`,
      `${COVERS}/munesh-maliekah-4.jpg`,
    ],
    images: [],
    categories: ["weddings", "couples"],
  },
  {
    // The studio's latest couple editorial.
    slug: "nethra-suraj",
    title: "Nethra & Suraj",
    subtitle: "An Editorial with",
    venue: "",
    city: "",
    cover: `${COVERS}/nethra-suraj.jpg`,
    coverRatio: 1.302, // studio mark already cropped off the file's foot; shown whole
    rotation: [
      `${COVERS}/nethra-suraj-2.jpg`,
      `${COVERS}/nethra-suraj-3.jpg`,
      `${COVERS}/nethra-suraj-4.jpg`,
    ],
    images: [],
    categories: ["couples"],
  },
  {
    slug: "jacob-ria",
    title: "Jacob & Ria",
    subtitle: "The Wedding of",
    venue: "",
    city: "Mumbai", // placeholder: real city to come,
    cover: `${COVERS}/jacob-ria.jpg`,
    coverRatio: 1.334, // studio mark cropped off the foot
    rotation: [
      `${COVERS}/jacob-ria-2.jpg`,
      `${COVERS}/jacob-ria-3.jpg`,
      `${COVERS}/jacob-ria-4.jpg`,
    ],
    images: [],
    categories: ["weddings", "couples"],
  },
  {
    slug: "kiren-james",
    title: "Kiren & James",
    subtitle: "The Wedding of",
    venue: "",
    city: "Lake Como",
    cover: `${COVERS}/kiren-james.jpg`,
    coverRatio: 1.186, // studio mark cropped off the foot
    rotation: [
      `${COVERS}/kiren-james-2.jpg`,
      `${COVERS}/kiren-james-3.jpg`,
      `${COVERS}/kiren-james-4.jpg`,
    ],
    images: [
      { src: `${G}/kiren-james/01.jpg`, width: 2400, height: 1674 },
      { src: `${G}/kiren-james/02.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/03.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/04.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/05.jpg`, width: 2000, height: 2604 },
      { src: `${G}/kiren-james/06.jpg`, width: 2000, height: 2795 },
      { src: `${G}/kiren-james/07.jpg`, width: 2000, height: 2788 },
      { src: `${G}/kiren-james/08.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/09.jpg`, width: 2000, height: 2795 },
      { src: `${G}/kiren-james/10.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/11.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/12.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/13.jpg`, width: 2000, height: 2795 },
      { src: `${G}/kiren-james/14.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/15.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/16.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/17.jpg`, width: 2000, height: 2795 },
      { src: `${G}/kiren-james/18.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/19.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/20.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/21.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/22.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/23.jpg`, width: 2000, height: 2604 },
      { src: `${G}/kiren-james/24.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/25.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/26.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/27.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/28.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/29.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/30.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/31.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/32.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/33.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/34.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/35.jpg`, width: 2000, height: 2789 },
      { src: `${G}/kiren-james/36.jpg`, width: 2000, height: 2789 },
    ],
    categories: ["weddings", "couples"],
    featured: {
      publication: "Vogue India",
      cover: "/images/about/press/vogue-india-salon.jpg",
      ratio: 1.25,
    },
  },
  {
    slug: "eshaan-aishwarya",
    title: "Eshaan & Aishwarya",
    subtitle: "The Wedding of",
    venue: "",
    city: "Jaisalmer", // placeholder: real city to come,
    cover: `${COVERS}/eshaan-aishwarya.jpg`,
    coverRatio: 1.334, // studio mark cropped off the foot
    rotation: [
      `${COVERS}/eshaan-aishwarya-2.jpg`,
      `${COVERS}/eshaan-aishwarya-3.jpg`,
      `${COVERS}/eshaan-aishwarya-4.jpg`,
    ],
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
    rotation: [
      `${COVERS}/tanisa-prakhar-2.jpg`,
      `${COVERS}/tanisa-prakhar-3.jpg`,
      `${COVERS}/tanisa-prakhar-4.jpg`,
    ],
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
    rotation: [
      `${COVERS}/akash-oriane-2.jpg`,
      `${COVERS}/akash-oriane-3.jpg`,
      `${COVERS}/akash-oriane-4.jpg`,
    ],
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
    rotation: [
      `${COVERS}/suresh-vimmi-2.jpg`,
      `${COVERS}/suresh-vimmi-3.jpg`,
      `${COVERS}/suresh-vimmi-4.jpg`,
    ],
    images: [],
    categories: ["weddings", "couples"],
    featured: {
      publication: "ELLE",
      cover: "/images/about/press/elle-feature.jpg",
      ratio: 1.333,
    },
  },
  {
    slug: "aryaman-prerna",
    title: "Aryaman & Prerna",
    subtitle: "The Wedding of",
    venue: "",
    city: "Rishikesh", // placeholder: real city to come,
    cover: `${COVERS}/aryaman-prerna.jpg`,
    coverRatio: 1.334, // studio mark cropped off the foot
    rotation: [
      `${COVERS}/aryaman-prerna-2.jpg`,
      `${COVERS}/aryaman-prerna-3.jpg`,
      `${COVERS}/aryaman-prerna-4.jpg`,
    ],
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
    rotation: [
      `${COVERS}/shlok-hashita-2.jpg`,
      `${COVERS}/shlok-hashita-3.jpg`,
      `${COVERS}/shlok-hashita-4.jpg`,
    ],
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
    rotation: [
      `${COVERS}/aadar-alekha-2.jpg`,
      `${COVERS}/aadar-alekha-3.jpg`,
      `${COVERS}/aadar-alekha-4.jpg`,
    ],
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
    rotation: [
      `${COVERS}/shane-aaliyah-2.jpg`,
      `${COVERS}/shane-aaliyah-3.jpg`,
      `${COVERS}/shane-aaliyah-4.jpg`,
    ],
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
    rotation: [
      `${COVERS}/anique-shamil-2.jpg`,
      `${COVERS}/anique-shamil-3.jpg`,
      `${COVERS}/anique-shamil-4.jpg`,
    ],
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
    coverRatio: 1.25, // 4:5, the magazine cover's shape, so it shows whole; photos lose a little from the foot
    rotation: [
      `${COVERS}/karnika-nikhil-2.jpg`,
      `${COVERS}/karnika-nikhil-3.jpg`,
      `${COVERS}/karnika-nikhil-4.jpg`,
    ],
    images: [],
    categories: ["weddings", "couples"],
    featured: {
      publication: "Condé Nast Traveler",
      cover: "/images/about/press/conde-nast-traveler-feature.jpg",
      ratio: 1.25,
    },
  },
  {
    slug: "anish-anjana",
    title: "Anish & Anjana",
    subtitle: "The Wedding of",
    venue: "",
    city: "Mumbai", // placeholder: real city to come,
    cover: `${COVERS}/anish-anjana.jpg`,
    coverRatio: 1.334, // studio mark cropped off the foot
    rotation: [
      `${COVERS}/anish-anjana-2.jpg`,
      `${COVERS}/anish-anjana-3.jpg`,
      `${COVERS}/anish-anjana-4.jpg`,
    ],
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
    rotation: [
      `${COVERS}/rohit-roop-2.jpg`,
      `${COVERS}/rohit-roop-3.jpg`,
      `${COVERS}/rohit-roop-4.jpg`,
    ],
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
    coverRatio: 1.25, // 4:5, the magazine cover's shape, so it shows whole; photos lose a little from the foot
    rotation: [
      `${COVERS}/sakshi-raghav-2.jpg`,
      `${COVERS}/sakshi-raghav-3.jpg`,
      `${COVERS}/sakshi-raghav-4.jpg`,
    ],
    images: [],
    categories: ["weddings", "couples"],
    featured: {
      publication: "Vogue",
      cover: "/images/about/press/vogue-red-gown.jpg",
      ratio: 1.249,
    },
  },
  {
    slug: "hans-simran",
    title: "Hans & Simran",
    subtitle: "The Wedding of",
    venue: "",
    city: "Kerala", // placeholder: real city to come,
    cover: `${COVERS}/hans-simran.jpg`,
    coverRatio: 1.334, // studio mark cropped off the foot
    rotation: [
      `${COVERS}/hans-simran-2.jpg`,
      `${COVERS}/hans-simran-3.jpg`,
      `${COVERS}/hans-simran-4.jpg`,
    ],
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
    rotation: [
      `${COVERS}/vanila-parth-2.jpg`,
      `${COVERS}/vanila-parth-3.jpg`,
      `${COVERS}/vanila-parth-4.jpg`,
    ],
    images: [],
    categories: ["weddings", "couples"],
  },
];

/** Where the studio's work has been published, for the "As featured in" lines. */
export const PUBLICATIONS = [
  "Vogue",
  "Vogue India",
  "Vogue Australia",
  "ELLE",
  "Cond\u00e9 Nast Traveler",
  "Femina",
  "Khush",
  "Wezoree",
] as const;

/** A cover's position in a frame that trims it: its CMS focus point, else the top. */
export function coverPosition(gallery: Gallery, src: string) {
  return gallery.coverFocus?.[src] ?? "50% 0%";
}

export type CoverFrame =
  { kind: "image"; src: string } | { kind: "video"; src: string };

/**
 * Four stills per couple (the magazine cover is one of them when the wedding was published), plus
 * any clips: the pool the tile turns through.
 */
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
    // Four photos per couple: a published couple's magazine cover takes the fourth place.
    .slice(0, gallery.featured?.cover ? 3 : 4)
    .concat(gallery.featured?.cover ? [gallery.featured.cover] : []);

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
  return `/portfolio/${slug}`;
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
