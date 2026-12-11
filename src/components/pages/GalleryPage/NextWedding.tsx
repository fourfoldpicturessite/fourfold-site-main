import Image from "next/image";
import Link from "next/link";
import { galleryHref, ROUTES, type Gallery } from "@/lib/constants";
import { cn } from "@/lib/utils";

const SMALL_CAPS =
  "font-brand-sub text-[0.625rem] leading-none font-medium tracking-[0.22em] uppercase md:text-[0.6875rem]";

/**
 * The close of a story: the next couple's cover developing as it scrolls in, their name beneath,
 * one quiet "Next story" line, and a way back to every story.
 */
export default function NextWedding({ gallery }: { gallery: Gallery }) {
  const [firstName, secondName] = gallery.title.split(" & ");
  return (
    <div className="flex min-h-svh flex-col items-center justify-center border-t border-ink/10 px-6 py-24 text-center">
      <Link
        href={galleryHref(gallery.slug)}
        aria-label={`Next story: ${gallery.title}`}
        className="group flex flex-col items-center"
      >
        <span className={cn(SMALL_CAPS, "text-ink/50")}>
          Next story
          <span
            aria-hidden="true"
            className="ml-2 inline-block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5"
          >
            &rarr;
          </span>
        </span>

        {/* The cover at its own shape, so the whole photograph shows. */}
        <figure
          className="relative mt-10 w-[58vw] overflow-hidden md:mt-12 md:w-[19vw]"
          style={{
            aspectRatio: `1 / ${gallery.coverShape ?? gallery.coverRatio ?? 1.5}`,
          }}
        >
          <Image
            src={gallery.cover}
            alt=""
            fill
            quality={90}
            sizes="(min-width: 768px) 19vw, 58vw"
            className="object-cover transition-opacity duration-500 group-hover:opacity-90"
          />
        </figure>

        <span
          aria-hidden="true"
          className="mt-10 font-display text-[11vw] leading-[0.95] md:mt-12 md:text-[5.5vw]"
        >
          {firstName}
          {secondName ? (
            <>
              <span className="mx-[0.2em] text-[0.55em]">&amp;</span>
              <em className="italic">{secondName}</em>
            </>
          ) : null}
        </span>
      </Link>

      <Link
        href={ROUTES.PORTFOLIO}
        className={cn(
          SMALL_CAPS,
          "mt-14 text-ink/40 underline-offset-4 transition-colors duration-300 hover:text-ink hover:underline md:mt-16",
        )}
      >
        All stories
      </Link>
    </div>
  );
}
