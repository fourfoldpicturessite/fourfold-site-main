import Link from "next/link";
import { ROUTES } from "@/lib/constants";

export const LEGEND =
  "font-logo-sub text-[0.6875rem] leading-none tracking-[0.14em] text-ink/45 uppercase md:text-xs";

export type LegalSection = { title: string; body: React.ReactNode };

/**
 * A legal page set like the rest of the site: a display-serif title, a plain-spoken lead, the date
 * it last changed, then numbered sections with the heading on the left and the text on the right.
 */
export default function LegalLayout({
  title,
  italic,
  lead,
  lastUpdated,
  sections,
}: {
  /** The plain part of the title, e.g. "Privacy". */
  title: string;
  /** The italic part, e.g. "policy". */
  italic: string;
  lead: string;
  lastUpdated: string;
  sections: readonly LegalSection[];
}) {
  return (
    <article className="px-3 pt-32 pr-10 pb-24 md:px-[5vw] md:pt-40 md:pr-24 md:pb-32">
      <header className="max-w-4xl">
        <p className={LEGEND}>Legal</p>
        <h1 className="mt-6 font-display text-[3.5rem] leading-[0.95] md:text-[min(7vw,13svh)]">
          {title} <span className="italic">{italic}</span>
        </h1>
        <p className="mt-8 max-w-xl font-display text-xl leading-snug text-ink/75 md:text-2xl">
          {lead}
        </p>
        <p className={`${LEGEND} mt-8`}>Last updated {lastUpdated}</p>
      </header>

      <ol className="mt-16 md:mt-24">
        {sections.map(({ title: sectionTitle, body }, index) => (
          <li
            key={sectionTitle}
            className="grid gap-4 border-t border-ink/15 py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-10 md:py-12"
          >
            <h2 className="flex items-baseline gap-4 font-logo text-lg leading-none font-bold tracking-[-0.01em] uppercase md:text-xl">
              <span className="font-logo-sub text-[0.6875rem] tracking-[0.14em] text-ink/40 md:text-xs">
                {String(index + 1).padStart(2, "0")}
              </span>
              {sectionTitle}
            </h2>
            <div className="max-w-2xl space-y-4 font-display text-lg leading-relaxed text-ink/75 md:text-xl">
              {body}
            </div>
          </li>
        ))}
      </ol>

      <div className="border-t border-ink/15 pt-10 md:pt-14">
        <Link
          href={ROUTES.CONTACT}
          className="font-logo text-sm font-bold tracking-[0.04em] uppercase underline-offset-4 hover:underline"
        >
          Start your inquiry &rarr;
        </Link>
      </div>
    </article>
  );
}

/** The studio's email as a link, for use inside a section's text. */
export function EmailLink({ email }: { email: string }) {
  return (
    <a
      href={`mailto:${email}`}
      className="underline underline-offset-2 transition-colors hover:text-ink"
    >
      {email}
    </a>
  );
}
