/**
 * Works out the country (and US state) behind a couple's "city" field, so search engines and AI
 * assistants can read every wedding as "in Sacramento, California, USA" rather than a bare name.
 */

const US_PLACES: Record<string, string> = {
  sacramento: "California",
  "los angeles": "California",
  "san francisco": "California",
  "san diego": "California",
  "westlake village": "California",
  "napa": "California",
  miami: "Florida",
  "longboat key": "Florida",
  sarasota: "Florida",
  orlando: "Florida",
  "new york": "New York",
  chicago: "Illinois",
  dallas: "Texas",
  houston: "Texas",
  "new jersey": "New Jersey",
};
const US_STATES = new Set([
  "california", "florida", "new york", "texas", "new jersey", "illinois", "georgia", "nevada",
  "hawaii", "arizona", "washington", "massachusetts",
]);

const INDIA_PLACES = [
  "mumbai", "delhi", "jaipur", "udaipur", "jaisalmer", "jodhpur", "goa", "bangalore", "bengaluru",
  "ranthambore", "rajasthan", "kerala", "pune", "hyderabad", "chennai", "kolkata", "agra",
  "rishikesh", "mussoorie", "india",
];

const COUNTRIES = [
  "Bahrain", "Italy", "Germany", "Thailand", "Indonesia", "Singapore", "Canada", "Mexico",
  "France", "Spain", "Portugal", "Greece", "United Arab Emirates", "Dubai", "South Africa",
  "United Kingdom", "Turkey", "Sri Lanka", "Maldives",
];
const COUNTRY_OF_CITY: Record<string, string> = {
  bali: "Indonesia",
  toronto: "Canada",
  dubai: "United Arab Emirates",
  "abu dhabi": "United Arab Emirates",
  "cape town": "South Africa",
  "lake como": "Italy",
  tuscany: "Italy",
  "hua hin": "Thailand",
  phuket: "Thailand",
  london: "United Kingdom",
};

export type Place = {
  /** As written in the CMS, e.g. "Sacramento, California". */
  city: string;
  /** US state, when the wedding was in the USA. */
  region?: string;
  country?: string;
  /** "Sacramento, California, USA" — the place as a search engine should read it. */
  full: string;
};

export function locate(city: string | undefined | null): Place | null {
  const text = (city ?? "").trim();
  if (!text) return null;
  const lower = text.toLowerCase();

  for (const [name, state] of Object.entries(US_PLACES)) {
    if (lower.includes(name)) {
      return {
        city: text,
        region: state,
        country: "USA",
        full: lower.includes(state.toLowerCase()) ? `${text}, USA` : `${text}, ${state}, USA`,
      };
    }
  }
  const state = [...US_STATES].find((s) => lower.includes(s));
  if (state) return { city: text, region: state.replace(/\b\w/g, (c) => c.toUpperCase()), country: "USA", full: `${text}, USA` };

  if (INDIA_PLACES.some((name) => lower.includes(name)))
    return { city: text, country: "India", full: lower.includes("india") ? text : `${text}, India` };

  for (const [name, country] of Object.entries(COUNTRY_OF_CITY)) {
    if (lower.includes(name))
      return { city: text, country, full: lower.includes(country.toLowerCase()) ? text : `${text}, ${country}` };
  }
  const country = COUNTRIES.find((c) => lower.includes(c.toLowerCase()));
  return { city: text, country, full: text };
}

/** "wedding", "engagement" or "editorial", from a subtitle like "The Engagement of". */
export function occasionOf(subtitle: string | undefined | null) {
  const lower = (subtitle ?? "").toLowerCase();
  if (lower.includes("engagement")) return "engagement";
  if (lower.includes("editorial")) return "editorial";
  return "wedding";
}

/**
 * A couple page's title in search results, led by the place and venue because that is what people
 * search for: "Miami Wedding at The Biltmore, Florida · Vanila & Parth". Without a venue it reads
 * "Lake Como Wedding Photography, Italy · Kiren & James".
 */
export function searchTitle({
  title,
  occasion,
  venue,
  city,
}: {
  title: string;
  occasion: string;
  venue?: string;
  city?: string;
}) {
  const place = locate(city);
  if (!place) return venue ? `${title} · ${capital(occasion)} at ${venue}` : title;
  const [town, ...rest] = place.city.split(",").map((part) => part.trim());
  // US weddings close on the state; everywhere else on whatever follows the town, then the country.
  const around =
    place.country === "USA" ? [place.region] : [...rest, place.country];
  const wider = around.filter(
    (part, index) => part && part !== town && around.indexOf(part) === index,
  );
  const what = venue
    ? `${capital(occasion)} at ${venue}`
    : `${capital(occasion)} Photography`;
  return `${[`${town} ${what}`, ...wider].join(", ")} · ${title}`;
}

const capital = (word: string) => word[0].toUpperCase() + word.slice(1);
