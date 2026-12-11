"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import Reveal from "@/components/common/Reveal";
import RollingLabel from "@/components/common/RollingLabel";
import LitStatement from "@/components/pages/AboutPage/LitStatement";
import { GALLERIES, galleryHref, getGallery } from "@/lib/constants";
import type { TestimonialsContent } from "@/lib/page-content";
import type { Testimonial } from "@/lib/testimonials";
import { useReveal } from "@/lib/useReveal";
import { cn } from "@/lib/utils";

const LABEL =
  "font-brand-sub text-[0.625rem] leading-none font-medium tracking-[0.24em] uppercase md:text-[0.6875rem]";
const GUTTER = "px-4 md:px-[5vw]";

/**
 * Couples set between the reviews as pauses, a pair after every second review. The server renders
 * these; each visit then draws four couples at random from the whole portfolio.
 */
const DEFAULT_INTERLUDES: readonly (readonly [string, string])[] = [
  ["vinay-prakriti", "shlok-hashita"],
  ["akash-oriane", "tanisa-prakhar"],
];

/** Four different couples, in pairs, picked at random. Browser only. */
function randomInterludes(): (readonly [string, string])[] {
  const slugs = GALLERIES.map((gallery) => gallery.slug);
  for (let index = slugs.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [slugs[index], slugs[swap]] = [slugs[swap], slugs[index]];
  }
  return [
    [slugs[0], slugs[1]],
    [slugs[2], slugs[3]],
  ];
}

/** Reviews long enough to fold away behind "Read the full review". */
const FOLD_AFTER_CHARS = 420;

/** A couple's cover that develops in from a pale blur, as the covers do across the site. */
function DevelopPhoto({
  src,
  alt,
  ratio,
  delay = 0,
}: {
  src: string;
  alt: string;
  /** Height ÷ width. */
  ratio: number;
  delay?: number;
}) {
  const [ref, inView] = useReveal<HTMLDivElement>(0.15);
  const [loaded, setLoaded] = useState(false);
  const developed = inView && loaded;

  return (
    <div
      ref={ref}
      className={cn(
        "relative w-full overflow-hidden transition-[filter,opacity] duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        developed
          ? "opacity-100 [filter:blur(0px)_brightness(1)_saturate(1)_contrast(1)]"
          : "opacity-70 [filter:blur(16px)_brightness(1.8)_saturate(0.1)_contrast(0.75)]",
      )}
      style={{ aspectRatio: `1 / ${ratio}`, transitionDelay: `${delay}ms` }}
    >
      <Image
        src={src}
        alt={alt}
        fill
        quality={90}
        sizes="(min-width: 768px) 34vw, 70vw"
        onLoad={() => setLoaded(true)}
        className="object-cover object-top"
      />
    </div>
  );
}

/** One review: who wrote it on the left; their line set large and the full review on the right. */
function Review({ testimonial }: { testimonial: Testimonial }) {
  const [open, setOpen] = useState(false);
  const bodyId = useId();
  const folds = testimonial.review.join(" ").length > FOLD_AFTER_CHARS;

  return (
    <li className="grid gap-8 border-t border-ink/15 py-14 md:grid-cols-12 md:gap-x-[2vw] md:py-[10svh]">
      <Reveal className="md:col-span-3">
        <p className={cn(LABEL, "text-ink")}>{testimonial.name}</p>
        <p className="mt-3 font-display text-sm text-ink/45 italic md:text-base">
          Review on Wezoree
        </p>
      </Reveal>

      <div className="md:col-span-8 md:col-start-5">
        <Reveal delay={100}>
          <blockquote className="font-display text-[8vw] leading-[1.15] tracking-[-0.01em] text-balance italic md:text-[min(3.4vw,6.4svh)]">
            <span aria-hidden="true">&ldquo;</span>
            {testimonial.quote}
            <span aria-hidden="true">&rdquo;</span>
          </blockquote>
        </Reveal>

        <Reveal delay={200}>
          <div
            id={bodyId}
            className={cn(
              "relative mt-8 max-w-2xl space-y-5 overflow-hidden md:mt-10",
              folds &&
                !open &&
                "max-h-[11.5em] [mask-image:linear-gradient(to_bottom,black_55%,transparent)]",
            )}
          >
            {testimonial.review.map((paragraph, index) => (
              <p
                key={index}
                className="font-display text-lg leading-relaxed text-ink/70 md:text-xl md:leading-relaxed"
              >
                {paragraph}
              </p>
            ))}
          </div>
          {folds ? (
            <button
              type="button"
              aria-expanded={open}
              aria-controls={bodyId}
              onClick={() => setOpen(!open)}
              className={cn(
                LABEL,
                "group mt-6 cursor-pointer border-b border-ink/40 pb-1.5 text-ink transition-colors hover:border-ink",
              )}
            >
              <RollingLabel
                words={[open ? "Show less" : "Read the full review"]}
              />
            </button>
          ) : null}
        </Reveal>
      </div>
    </li>
  );
}

/** A pause between reviews: two couples' covers, offset like the home page, each opening its gallery. */
function Interlude({ slugs }: { slugs: readonly [string, string] }) {
  return (
    <li className="grid grid-cols-2 items-start gap-4 border-t border-ink/15 py-14 md:gap-[6vw] md:px-[8vw] md:py-[12svh]">
      {slugs.map((slug, index) => {
        const gallery = getGallery(slug);
        if (!gallery) return null;
        return (
          <Link
            key={slug}
            href={galleryHref(slug)}
            className={cn("block", index === 1 && "mt-[18vw] md:mt-[14vw]")}
          >
            <DevelopPhoto
              src={gallery.cover}
              alt={gallery.title}
              ratio={gallery.coverRatio ?? 4 / 3}
              delay={index * 180}
            />
            <p className="mt-3 font-display text-base italic md:text-lg">
              {gallery.title}
            </p>
          </Link>
        );
      })}
    </li>
  );
}

/**
 * Testimonials: a headline and the line couples' words keep returning to, lit as it passes; then
 * six reviews from Wezoree, each with its line set large and the full review folded beneath, with
 * pairs of couples' photographs as pauses between them. The footer carries the way in.
 */
export default function TestimonialsView({
  content,
}: {
  content: TestimonialsContent;
}) {
  const [interludes, setInterludes] = useState(DEFAULT_INTERLUDES);
  // A fresh draw on each visit, after hydration so server and browser agree on first paint.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- random draw must wait for the browser
    setInterludes(randomInterludes());
  }, []);

  return (
    <article className="bg-canvas text-ink">
      <header className={cn(GUTTER, "pt-36 md:pt-[24svh]")}>
        <div>
          <Reveal>
            <p className={cn(LABEL, "text-ink/50")}>Testimonials</p>
          </Reveal>
          <Reveal delay={120}>
            <h1 className="mt-7 font-display text-[14vw] leading-[0.98] tracking-[-0.015em] md:mt-10 md:text-[min(8vw,15svh)]">
              {content.headingTop}
              <br />
              <span className="italic md:pl-[10vw]">
                {content.headingItalic}
              </span>
            </h1>
          </Reveal>
        </div>
      </header>

      {/* The line their words keep coming back to, lit as it passes. */}
      <section className={cn(GUTTER, "py-20 text-center md:py-[16svh]")}>
        <LitStatement
          className="mx-auto max-w-[22ch] font-display text-[8.5vw] leading-[1.15] md:max-w-[28ch] md:text-[min(3.8vw,7.5svh)]"
          text={`“${content.featuredQuote}”`}
        />
        <Reveal className="mt-10 md:mt-12">
          <p className={cn(LABEL, "text-ink/50")}>{content.featuredBy}</p>
        </Reveal>
      </section>

      <ol className={cn(GUTTER, "pb-10 md:pb-[8svh]")}>
        {content.testimonials.flatMap((testimonial, index) => {
          const items = [
            <Review key={testimonial.name} testimonial={testimonial} />,
          ];
          const interlude = interludes[(index - 1) / 2];
          if (index % 2 === 1 && interlude)
            items.push(<Interlude key={interlude.join()} slugs={interlude} />);
          return items;
        })}
      </ol>
    </article>
  );
}
