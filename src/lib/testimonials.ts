/** Draft words for the studio to replace with each couple's own. `slug` links to their gallery. */
export type Testimonial = {
  slug: string;
  /** The line set large; wrap a phrase in asterisks to set it in italics. */
  quote: string;
  body: string;
};

/** The opening line, lit word by word at the top of the page. */
export const FEATURED_QUOTE =
  "We barely noticed them all day, yet every frame feels like they were *standing right beside us.*";

export const TESTIMONIALS: readonly Testimonial[] = [
  {
    slug: "navina-priyank",
    quote: "It felt like our day, *only slower,* so we could finally see it.",
    body: "Our families came from three countries and the team somehow made all of them feel at home. When the gallery arrived we sat on the floor and went through it twice, in silence.",
  },
  {
    slug: "amit-priyanka",
    quote: "They caught the moments *we didn\u2019t know* had happened.",
    body: "My grandmother fixing my dupatta, my brother crying during the pheras. We only found out these moments existed because of the photographs and the film.",
  },
  {
    slug: "siddhant-kanak",
    quote: "Calm in the middle of *a very loud wedding.*",
    body: "Five functions, four hundred guests, and not once did we feel directed. They were simply there, quietly, and the pictures feel exactly like the days did.",
  },
  {
    slug: "vinay-prakriti",
    quote: "Our parents still call the album *their favourite thing.*",
    body: "We booked Fourfold for the photographs and film and gained friends. The heirloom album sits on my mother\u2019s table and she shows it to every guest who visits.",
  },
  {
    slug: "munesh-maliekah",
    quote: "Every frame feels *like a memory,* not a pose.",
    body: "Half of our guests had never been to an Indian wedding. Fourfold\u2019s film and photographs tell the story of two families meeting for the first time, better than we ever could.",
  },
];
