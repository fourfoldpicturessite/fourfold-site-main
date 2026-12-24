/**
 * The questions couples ask Fourfold most, grouped. Answers draw on the studio's own words (the
 * Wezoree interview, About copy, Gaurav's notes) and on what couples describe in their reviews.
 */
export type FaqItem = { question: string; answer: string };
export type FaqPhoto = {
  src: string;
  /** The couple, as their gallery is titled; no two photos from one couple show at once. */
  couple: string;
  /** Where it was taken, when known. */
  place?: string;
  /** Pixel height at 1800 wide; photographs are always shown whole, never cropped. */
  height: number;
};
export type FaqGroup = { title: string; items: readonly FaqItem[] };

/**
 * Photographs from the studio's own weddings for the FAQ's panel. Each visit draws five, from five
 * different couples. Every file is cropped clear of the studio mark at its foot.
 */
export const FAQ_PHOTOS: readonly FaqPhoto[] = [
  {
    src: "/images/faq/pool/kiren-james-1.jpg",
    height: 2591,
    couple: "Kiren & James",
    place: "Lake Como",
  },
  {
    src: "/images/faq/pool/navina-priyank-1.jpg",
    height: 2523,
    couple: "Navina & Priyank",
  },
  {
    src: "/images/faq/pool/shlok-hashita-1.jpg",
    height: 2526,
    couple: "Shlok & Hashita",
    place: "Bahrain",
  },
  {
    src: "/images/faq/pool/amit-priyanka-1.jpg",
    height: 2523,
    couple: "Amit & Priyanka",
  },
  {
    src: "/images/faq/pool/anish-anjana-1.jpg",
    height: 2523,
    couple: "Anish & Anjana",
  },
  {
    src: "/images/faq/pool/akash-oriane-1.jpg",
    height: 2523,
    couple: "Akash & Oriane",
  },
  {
    src: "/images/faq/pool/shlok-hashita-2.jpg",
    height: 2523,
    couple: "Shlok & Hashita",
    place: "Bahrain",
  },
  {
    src: "/images/faq/pool/siddhant-kanak-1.jpg",
    height: 2523,
    couple: "Siddhant & Kanak",
  },
  {
    src: "/images/faq/pool/karnika-nikhil-2.jpg",
    height: 2523,
    couple: "Karnika & Nikhil",
  },
  {
    src: "/images/faq/pool/kiren-james-2.jpg",
    height: 2523,
    couple: "Kiren & James",
    place: "Lake Como",
  },
  {
    src: "/images/faq/pool/munesh-maliekah-1.jpg",
    height: 2523,
    couple: "Munesh & Maliekah",
  },
  {
    src: "/images/faq/pool/navina-priyank-2.jpg",
    height: 2523,
    couple: "Navina & Priyank",
  },
  {
    src: "/images/faq/pool/vinay-prakriti-1.jpg",
    height: 2523,
    couple: "Vinay & Prakriti",
  },
  {
    src: "/images/faq/pool/amit-priyanka-2.jpg",
    height: 2524,
    couple: "Amit & Priyanka",
  },
  {
    src: "/images/faq/pool/aryaman-prerna-2.jpg",
    height: 2523,
    couple: "Aryaman & Prerna",
  },
  {
    src: "/images/faq/pool/jacob-ria-1.jpg",
    height: 2523,
    couple: "Jakob & Ria",
  },
  {
    src: "/images/faq/pool/jacob-ria-2.jpg",
    height: 2523,
    couple: "Jakob & Ria",
  },
  {
    src: "/images/faq/pool/sakshi-raghav-1.jpg",
    height: 2523,
    couple: "Sakshi & Raghav",
  },
  {
    src: "/images/faq/pool/hans-simran-1.jpg",
    height: 2524,
    couple: "Hans & Simran",
  },
  {
    src: "/images/faq/pool/suresh-vimmi-1.jpg",
    height: 2523,
    couple: "Suresh & Vimmi",
  },
];

export const FAQ_GROUPS: readonly FaqGroup[] = [
  {
    title: "The studio",
    items: [
      {
        question: "Who will photograph our wedding?",
        answer:
          "Gaurav and Priyanka lead every wedding we take on, with a team of photographers and filmmakers beside them, so your families, friends and guests are covered as carefully as the two of you.",
      },
      {
        question: "How would you describe your style?",
        answer:
          "Editorial taste. Gaurav began in fashion, so we bring a magazine’s eye for light, styling and composition, without losing what is real: the candid moments, the emotion, the people.",
      },
      {
        question: "Do you make films as well as photographs?",
        answer:
          "Yes. Photography and film come from one team working together, so the stills and the film tell the same story.",
      },
      {
        question: "Do you shoot on film?",
        answer:
          "We shoot digital for precision and medium-format film for soul. The edit stays subtle, with our own presets tuned to keep skin tones and colours natural.",
      },
    ],
  },
  {
    title: "Planning & booking",
    items: [
      {
        question: "Where are you based?",
        answer:
          "In Mumbai, India, and we travel for weddings across the USA and around the world. We plan with you over video calls, so distance never gets in the way.",
      },
      {
        question: "Do you travel for destination weddings?",
        answer:
          "It is most of what we do. We photograph and film luxury destination weddings around the world, and Europe is especially close to our hearts.",
      },
      {
        question: "Where have you photographed weddings?",
        answer:
          "Across India and the US, from Sacramento to Sarasota, and in Mexico, Italy\u2019s Lake Como, Germany, Bahrain, Dubai, Bali, Cape Town and Toronto, among others.",
      },
      {
        question: "We live abroad. How do we plan with you?",
        answer:
          "Many of our couples plan from overseas. We get to know you over video calls, share mood boards and plan every event together, so we arrive already knowing your story.",
      },
      {
        question: "Are your packages fixed?",
        answer:
          "No. Every proposal is built around your events and your vision, intimate or grand, at home or abroad.",
      },
      {
        question: "How far in advance should we book?",
        answer:
          "Most couples book us four to five months ahead, and two to three months can work too, depending on the date. Wedding season fills first, so the earlier the better.",
      },
      {
        // TO CONFIRM: retainer and agreement.
        question: "How do we secure our date?",
        answer:
          "Once you are happy with your proposal, a signed agreement and a booking retainer reserve your date. Until then, it stays open to other couples.",
      },
    ],
  },
  {
    title: "Where we travel",
    items: [
      {
        question: "Do you photograph Indian weddings in California and Florida?",
        answer:
          "Yes. In California we have photographed weddings at Grand Island Mansion in Sacramento and Four Seasons Westlake Village, near Los Angeles. In Florida, at The Biltmore in Miami and The St. Regis in Longboat Key, near Sarasota. We travel to every other state too.",
      },
      {
        question: "How does it work if you travel to the USA for our wedding?",
        answer:
          "We plan everything with you over video calls and shared mood boards, then fly in for your celebrations. Your proposal is built around your events, wherever in the country they are.",
      },
      {
        question: "Do you photograph palace weddings in Udaipur and Jaipur?",
        answer:
          "Yes. We have photographed weddings at The Leela Palace and Fairmont Udaipur Palace in Udaipur, and at Six Senses Fort Barwara near Jaipur. Many couples plan theirs with us from abroad.",
      },
      {
        question:
          "Do you photograph destination weddings in Lake Como, Bahrain and beyond?",
        answer:
          "Yes. We have photographed weddings in Lake Como, at Raffles Al Areen Palace and Sofitel Zallaq in Bahrain, at Schloss Bensberg in Germany and Graydon Hall Manor in Toronto, and in Bali, Singapore and Thailand.",
      },
    ],
  },
  {
    title: "On the day",
    items: [
      {
        question: "We are camera-shy. Will it feel awkward?",
        answer:
          "Most couples tell us they are, until the first few minutes. We guide you gently on where to stand and how to move, then step back and let real moments happen.",
      },
      {
        question: "Can you help with styling and the look of the day?",
        answer:
          "Yes. We share mood boards and styling suggestions early, and work with your planners and décor team so the aesthetic you imagine comes through in every frame.",
      },
      {
        question: "Can our guests see their photographs quickly?",
        answer:
          "Yes. We use an AI photo-sharing app: guests take a selfie and find every photograph they appear in, usually within 24 hours of each event.",
      },
    ],
  },
  {
    title: "After the wedding",
    items: [
      {
        question: "When will we receive our photographs and film?",
        answer:
          "A first look within a few days of the wedding, your complete hand-edited gallery in six to eight weeks, and your film soon after. The exact timeline is set out in your proposal.",
      },
      {
        question: "How many photographs will we receive?",
        answer:
          "There is no fixed number. We deliver every photograph that tells your story well, carefully selected and edited, never padded with near-duplicates.",
      },
      {
        // TO CONFIRM: albums offered.
        question: "Do you make wedding albums?",
        answer:
          "Yes. Albums can be added to any proposal, designed by us so your story reads page by page and can be passed down.",
      },
    ],
  },
];

/** Every question, in page order. */
export const FAQ: readonly FaqItem[] = FAQ_GROUPS.flatMap(
  (group) => group.items,
);

/** The few shown on the inquiry page, before a couple writes. */
export const INQUIRE_FAQ: readonly FaqItem[] = [
  "Where are you based?",
  "Do you travel for destination weddings?",
  "Are your packages fixed?",
  "How far in advance should we book?",
].flatMap((question) => FAQ.filter((item) => item.question === question));
