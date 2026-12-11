/**
 * Renders text written with `*stars*` around a phrase, setting that phrase in italics, so text
 * typed in the CMS (e.g. "*Villa Balbiano*, Lake Como") can carry the site's italic accents.
 * `italicClassName` styles the italic part, e.g. to set it in the names' serif inside a line of
 * small capitals.
 */
export function withItalics(text: string, italicClassName?: string) {
  return text.split("*").map((part, index) =>
    index % 2 ? (
      <em key={index} className={italicClassName}>
        {part}
      </em>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
}

/** The same text without the stars, for places that can't show italics (titles, labels). */
export const withoutStars = (text: string) => text.replaceAll("*", "");

/** Italics inside a line of small capitals: the names' serif, in its own case and size. */
export const SERIF_ITALIC_IN_CAPS =
  "font-display text-[1.35em] leading-none font-normal tracking-[0.01em] normal-case italic";
