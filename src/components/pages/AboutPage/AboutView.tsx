"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import Reveal from "@/components/common/Reveal";
import RollingLabel from "@/components/common/RollingLabel";
import { SITE_NAME } from "@/lib/constants";
import PressLogos from "@/components/common/PressLogos";
import type { AboutContent, Award } from "@/lib/page-content";
import { withItalics } from "@/lib/withItalics";
import { useReveal } from "@/lib/useReveal";
import { cn } from "@/lib/utils";
import CoverFilm from "./CoverFilm";
import LitStatement from "./LitStatement";
import { useScrollProgress } from "./useScrollProgress";

const LABEL =
  "font-brand-sub text-[0.625rem] leading-none font-medium tracking-[0.24em] uppercase md:text-[0.6875rem]";
const GUTTER = "px-4 md:px-[5vw]";

/**
 * One award: its own badge, shown whole, or, when it has none, a quiet seal drawn from the words
 * (a double hairline ring) so every award sits in the row at the same size.
 */
function AwardBadge({ award }: { award: Award }) {
  const label = [award.from, award.title, award.year]
    .filter(Boolean)
    .join(", ");
  const face = award.badge ? (
    // eslint-disable-next-line @next/next/no-img-element -- badges are often SVG, drawn as they are
    <img
      src={award.badge}
      alt={label}
      loading="lazy"
      className="size-full object-contain"
    />
  ) : (
    <span
      role="img"
      aria-label={label}
      className="flex size-full flex-col items-center justify-center rounded-full border border-ink/30 p-[9%] text-center outline outline-1 outline-offset-[-7%] outline-ink/15"
    >
      <span
        aria-hidden="true"
        className="font-brand-sub text-[0.5rem] leading-snug font-medium tracking-[0.22em] text-ink/60 uppercase md:text-[0.5625rem]"
      >
        {award.from}
      </span>
      <span
        aria-hidden="true"
        className="mt-2 font-display text-[0.95rem] leading-[1.1] italic md:text-[clamp(0.95rem,1.15vw,1.25rem)]"
      >
        {award.title}
      </span>
      {award.year ? (
        <span
          aria-hidden="true"
          className="mt-2 font-brand-sub text-[0.5rem] leading-none font-medium tracking-[0.22em] text-ink/60 md:text-[0.5625rem]"
        >
          {award.year}
        </span>
      ) : null}
    </span>
  );
  return (
    <div className="aspect-square w-full">
      {award.href ? (
        <a
          href={award.href}
          target="_blank"
          rel="noopener noreferrer"
          className="block size-full transition-opacity duration-500 hover:opacity-75"
        >
          {face}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ) : (
        face
      )}
    </div>
  );
}

/**
 * A photograph that wipes up into view, settles from a slight zoom, then drifts gently against
 * the scroll.
 */
function RevealPhoto({
  src,
  alt,
  sizes,
  className,
  priority = false,
  drift = true,
  fit = "cover",
  reveal = "wipe",
  delay = 0,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
  /** Parallax drift; off for images whose edges must stay whole (magazine mastheads). */
  drift?: boolean;
  /** "contain" shows the whole image inside the frame, on a soft ground. */
  fit?: "cover" | "contain";
  /**
   * "wipe" rises into view; "develop" comes up like a print, out of a pale blur, the way the
   * covers do on the home page (and only once the photo has arrived).
   */
  reveal?: "wipe" | "develop";
  /** Delay before developing, in ms, to stagger a row. */
  delay?: number;
}) {
  const [ref, inView] = useReveal<HTMLDivElement>(0.15);
  const [loaded, setLoaded] = useState(false);
  const develop = reveal === "develop";
  const visible = develop ? inView && loaded : inView;
  const frameRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  const onProgress = useCallback(
    (progress: number) => {
      if (drift && imageRef.current)
        imageRef.current.style.translate = `0 ${(progress - 0.5) * -6}%`;
    },
    [drift],
  );
  useScrollProgress(frameRef, onProgress);

  return (
    <div ref={ref} className={className}>
      <div
        ref={frameRef}
        className={cn(
          "relative size-full overflow-hidden",
          develop
            ? "transition-[filter,opacity] duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            : "transition-[clip-path] duration-[1600ms] ease-[cubic-bezier(0.76,0,0.24,1)]",
          develop
            ? visible
              ? "opacity-100 [filter:blur(0px)_brightness(1)_saturate(1)_contrast(1)]"
              : "opacity-70 [filter:blur(16px)_brightness(1.8)_saturate(0.1)_contrast(0.75)]"
            : visible
              ? "[clip-path:inset(0)]"
              : "[clip-path:inset(100%_0_0_0)]",
        )}
        style={develop ? { transitionDelay: `${delay}ms` } : undefined}
      >
        <div
          ref={imageRef}
          className={cn(
            "absolute inset-x-0",
            drift ? "-inset-y-[5%]" : "inset-y-0",
            fit === "contain" && "bg-[#f1f0ee]",
          )}
        >
          <Image
            src={src}
            alt={alt}
            fill
            quality={90}
            priority={priority}
            sizes={sizes}
            onLoad={() => setLoaded(true)}
            className={cn(
              fit === "contain" ? "object-contain" : "object-cover object-top",
              !develop &&
                "transition-[scale] duration-[2600ms] ease-[cubic-bezier(0.16,1,0.3,1)]",
              !develop && (visible ? "scale-100" : "scale-[1.12]"),
            )}
          />
        </div>
      </div>
    </div>
  );
}

/**
 * About: an editorial opening on #101010 with both co-founders, Gaurav and Priyanka; their DWP
 * Insider cover and Top 50 recognition, the studio's name set vertically beside it; then
 * Gaurav's own words, lit as they pass; then the publications that have featured their work.
 */
export default function AboutView({ content }: { content: AboutContent }) {
  return (
    <article className="bg-canvas text-ink">
      {/*
       * The opening: the founders' portrait on white, running down into a band of #101010; their
       * names set vertically beside it, and their story, in brief, signed at the foot.
       */}
      <section className="relative isolate overflow-hidden bg-[#101010] pt-32 pb-16 md:pt-[14svh] md:pb-[12svh]">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 bottom-[40vw] bg-canvas md:bottom-[24%]"
        />

        <div className="relative flex flex-col gap-10 px-4 md:ml-[18vw] md:grid md:grid-cols-[40vw_min(3.4vw,6.2svh)_21vw] md:items-start md:gap-x-[2.6vw] md:px-0">
          <RevealPhoto
            src={content.foundersPhoto}
            alt="Gaurav and Priyanka Shukla, co-founders of Fourfold Pictures"
            sizes="(min-width: 768px) 40vw, 100vw"
            priority
            drift={false}
            className="order-last aspect-[4/5] w-full md:order-none"
          />

          <Reveal delay={150} className="hidden md:block">
            <p
              aria-hidden="true"
              className="rotate-180 font-brand-sub text-[min(3.4vw,6.2svh)] leading-none font-medium tracking-[0.06em] whitespace-nowrap text-ink uppercase [writing-mode:vertical-rl]"
            >
              {content.namesVertical}
            </p>
          </Reveal>

          <div className="relative text-ink">
            {/*
             * The white always reaches a little below the signature, whatever the screen's shape,
             * so the words never run onto the dark band; the band still crosses the portrait.
             */}
            <div
              aria-hidden="true"
              className="absolute -inset-x-[100vw] -top-[100vh] -bottom-[min(4vw,7svh)] -z-10 hidden bg-canvas md:block"
            />
            <Reveal>
              {/* The label shows as it always has; the heading search engines read names the founders. */}
              <h1 className={cn(LABEL, "text-ink/50")}>
                <span aria-hidden="true">About &middot; {SITE_NAME}</span>
                <span className="sr-only">
                  About Gaurav and Priyanka Shukla, luxury destination wedding
                  photographers
                </span>
              </h1>
            </Reveal>
            {/* Gaurav's ambassadorship: the brand's own wordmark, quiet, under the page title. */}
            {content.ambassadorLine ? (
              <Reveal delay={80}>
                <div className="mt-6 flex items-center gap-4 border-b border-ink/15 pb-6 md:mt-7 md:gap-[1.2vw] md:pb-7">
                  {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG wordmark */}
                  <img
                    src={content.ambassadorLogo}
                    alt="Canon"
                    className="h-[1.1rem] w-auto md:h-[min(1.25vw,2.4svh)]"
                  />
                  <span aria-hidden="true" className="h-3.5 w-px bg-ink/25" />
                  <p className={cn(LABEL, "text-ink/60")}>
                    {content.ambassadorLine}
                  </p>
                </div>
              </Reveal>
            ) : null}
            <div className="mt-7 space-y-5 md:mt-8">
              {content.story.map((paragraph, index) => (
                <Reveal key={index} delay={120 + index * 100}>
                  <p className="text-justify font-display text-base leading-relaxed hyphens-auto text-ink/80 md:text-[min(1.08vw,2.05svh)] md:leading-[1.7]">
                    {paragraph}
                  </p>
                </Reveal>
              ))}
            </div>
            <Reveal delay={360}>
              <p className={cn(LABEL, "mt-10 text-right text-ink md:mt-12")}>
                {content.signature}
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* The recognition: their DWP Insider cover, the studio's name set vertically, and the awards. */}
      <section
        className={cn(
          GUTTER,
          "grid gap-10 py-20 md:grid-cols-[minmax(0,0.9fr)_auto_minmax(0,1fr)] md:items-end md:gap-[3vw] md:py-[16svh]",
        )}
      >
        <RevealPhoto
          src={content.recognitionCover}
          alt="Gaurav and Priyanka Shukla of Fourfold Pictures on the cover of DWP Insider"
          sizes="(min-width: 768px) 40vw, 100vw"
          className="aspect-[3/4] w-full"
        />
        <Reveal className="hidden md:block">
          <p
            aria-hidden="true"
            className="rotate-180 font-brand-sub text-[min(3.4vw,6.2svh)] leading-none font-medium tracking-[0.06em] whitespace-nowrap uppercase [writing-mode:vertical-rl]"
          >
            Fourfold Pictures
          </p>
        </Reveal>
        <div className="md:pb-2">
          <Reveal>
            <p className={cn(LABEL, "text-ink/50")}>
              {content.recognitionLabel}
            </p>
            <h2 className="mt-6 font-display text-[11vw] leading-[1.02] tracking-[-0.01em] md:text-[min(4.4vw,8.5svh)]">
              {withItalics(content.recognitionHeading, "italic")}
            </h2>
          </Reveal>
          <Reveal delay={150}>
            <div className="mt-10 border-t border-ink/15 pt-6 md:mt-14">
              <p className="max-w-md font-display text-xl leading-snug md:text-2xl">
                {content.recognitionLead}
              </p>
              <p className="mt-5 max-w-md font-display text-lg leading-relaxed text-ink/65 md:text-xl md:leading-relaxed">
                {content.recognitionQuote}
              </p>
            </div>
          </Reveal>
          <Reveal delay={250}>
            <div className="mt-10 border-t border-ink/15 pt-6 md:mt-12">
              <p className={cn(LABEL, "text-ink/50")}>{content.awardLabel}</p>
              <p className="mt-4 font-display text-2xl leading-tight md:text-[min(2.2vw,4.2svh)]">
                {withItalics(content.awardTitle, "italic")}
              </p>
              <p className="mt-3 max-w-md font-display text-lg leading-relaxed text-ink/65 md:text-xl md:leading-relaxed">
                {content.awardBody}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Gaurav, in his own words, lit as they pass. */}
      <section className={cn(GUTTER, "py-16 text-center md:py-[14svh]")}>
        <LitStatement
          className="mx-auto max-w-[22ch] font-display text-[8.5vw] leading-[1.15] italic md:max-w-[30ch] md:text-[min(3.8vw,7.5svh)]"
          text={content.statement}
        />
        <Reveal className="mt-10 md:mt-12">
          <p className="font-display text-lg md:text-xl">
            {content.statementBy}
          </p>
        </Reveal>
      </section>

      {/* On the cover: celebrity cover stories, each film playing beside its credits. */}
      <section
        className={cn(GUTTER, "border-t border-ink/10 py-20 md:py-[14svh]")}
      >
        <Reveal>
          <p className={cn(LABEL, "text-ink/50")}>
            Cover stories &amp; weddings
          </p>
          <h2 className="mt-6 font-display text-[12vw] leading-[1] tracking-[-0.01em] md:text-[min(5vw,9svh)]">
            In the <span className="italic">spotlight</span>
          </h2>
        </Reveal>

        <ul className="mt-14 space-y-20 md:mt-20 md:space-y-[14svh]">
          {content.coverStories.map((story) => (
            <li key={story.name + story.video}>
              <div className="grid gap-10 md:grid-cols-[minmax(0,24vw)_minmax(0,1fr)] md:items-end md:gap-[6vw] md:pl-[12vw]">
                <CoverFilm
                  src={story.video}
                  poster={story.poster}
                  label={
                    story.blurb ||
                    `${story.name}'s cover story for ${story.publication}, filmed by Fourfold Pictures`
                  }
                  className="aspect-[9/16] w-full"
                />
                <div className="md:pb-2">
                  <Reveal>
                    <p className={cn(LABEL, "text-ink/50")}>
                      {story.publication} &middot; {story.issue}
                    </p>
                    <h3 className="mt-5 font-display text-[10vw] leading-[1.02] md:text-[min(4vw,7.5svh)]">
                      {story.name.split(" ")[0]}{" "}
                      <span className="italic">
                        {story.name.split(" ").slice(1).join(" ")}
                      </span>
                    </h3>
                    <p className="mt-5 max-w-md font-display text-lg leading-relaxed text-ink/65 md:text-xl md:leading-relaxed">
                      {story.blurb ? (
                        withItalics(story.blurb)
                      ) : (
                        <>
                          A cover story for{" "}
                          <span className="italic">{story.publication}</span>,
                          filmed by Fourfold Pictures.
                        </>
                      )}
                    </p>
                    <a
                      href={story.film}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group mt-7 inline-flex items-center gap-3 border-b border-ink/40 pb-1.5 font-brand-sub text-[0.6875rem] leading-none font-medium tracking-[0.22em] uppercase transition-colors hover:border-ink md:text-xs"
                    >
                      <RollingLabel words={["Watch the film"]} />
                      <span
                        aria-hidden="true"
                        className="transition-transform duration-500 group-hover:translate-x-1"
                      >
                        &rarr;
                      </span>
                      <span className="sr-only">
                        {" "}
                        on Instagram (opens in a new tab)
                      </span>
                    </a>
                  </Reveal>
                  <Reveal delay={150}>
                    <dl className="mt-10 grid max-w-xl grid-cols-[auto_1fr] gap-x-8 gap-y-3 border-t border-ink/15 pt-6">
                      {story.credits.map(([role, who], creditIndex) => (
                        <div key={creditIndex} className="contents">
                          <dt
                            className={cn(
                              LABEL,
                              "pt-1 leading-relaxed text-ink/45",
                            )}
                          >
                            {role}
                          </dt>
                          <dd className="font-display text-base text-ink/80 md:text-lg">
                            {who}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </Reveal>
                </div>
              </div>

              {/* The day's photographs, each shown whole, credited to whoever took them. */}
              {story.photos && story.photos.length > 0 ? (
                <div className="mt-12 md:mt-[8svh] md:pl-[12vw]">
                  <ul className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3 lg:grid-cols-6">
                    {story.photos.map((photo, photoIndex) => (
                      <li key={photo.src}>
                        <RevealPhoto
                          src={photo.src}
                          alt={photo.alt}
                          sizes="(min-width: 1024px) 15vw, (min-width: 768px) 28vw, 50vw"
                          drift={false}
                          reveal="develop"
                          delay={(photoIndex % 6) * 90}
                          className="aspect-[1440/1799] w-full"
                        />
                      </li>
                    ))}
                  </ul>
                  {story.photosCredit ? (
                    <p className={cn(LABEL, "mt-5 text-ink/45")}>
                      Photographs &middot; {story.photosCredit}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      {/* Featured in: the four publications, tall frames in a gently staggered row. */}
      <section
        id="press"
        className={cn(
          GUTTER,
          "scroll-mt-8 border-t border-ink/10 py-20 md:py-[14svh]",
        )}
      >
        <div className="grid gap-6 md:grid-cols-2 md:items-end">
          <Reveal>
            <p className={cn(LABEL, "text-ink/50")}>Featured in</p>
            <h2 className="mt-6 font-display text-[12vw] leading-[1] tracking-[-0.01em] md:text-[min(5vw,9svh)]">
              In the <span className="italic">press</span>
            </h2>
          </Reveal>
          <Reveal delay={150}>
            <p className="max-w-md font-display text-lg leading-relaxed text-ink/65 md:justify-self-end md:text-xl md:leading-relaxed">
              {withItalics(content.pressIntro, "italic")}
            </p>
          </Reveal>
        </div>

        {/* Two to a row on phones, four on desktop; a short last row sits centred. */}
        <ul className="mt-14 flex flex-wrap items-start justify-center gap-x-3 gap-y-10 md:mt-20 md:gap-x-[1.6vw]">
          {content.press.map((feature, index) => (
            <li
              key={`${feature.src}-${index}`}
              className={cn(
                "w-[calc((100%-0.75rem)/2)] md:w-[calc((100%-4.8vw)/4)]",
                index % 2 === 1 && "mt-10 md:mt-[7vw]",
              )}
            >
              <figure>
                <RevealPhoto
                  src={feature.src}
                  alt={`A Fourfold wedding featured in ${feature.name}`}
                  sizes="(min-width: 768px) 24vw, 50vw"
                  drift={false}
                  reveal="develop"
                  delay={(index % 4) * 160}
                  className="aspect-[4/5] w-full"
                />
                <Reveal delay={(index % 4) * 90}>
                  <figcaption className="mt-4 flex items-baseline justify-between gap-3">
                    <span className={cn(LABEL, "text-ink")}>
                      {feature.name}
                    </span>
                    <span className="font-display text-sm text-ink/45 italic md:text-base">
                      Feature
                    </span>
                  </figcaption>
                </Reveal>
              </figure>
            </li>
          ))}
        </ul>
      </section>

      {/* Honours: the awards as badges, then every publication's wordmark, between the tear sheets and the articles. */}
      <section
        aria-label="Awards and press"
        className={cn(GUTTER, "border-t border-ink/10 py-20 md:py-[14svh]")}
      >
        {content.awards.length > 0 ? (
          <>
            <Reveal>
              <p className={cn(LABEL, "text-center text-ink/50")}>Honours</p>
            </Reveal>
            <ul className="mx-auto mt-10 grid max-w-5xl grid-cols-2 gap-x-8 gap-y-10 md:mt-14 md:flex md:flex-wrap md:justify-center md:gap-x-[3.5vw]">
              {content.awards.map((award, index) => (
                <li
                  key={`${award.from}-${award.title}`}
                  className="mx-auto w-full max-w-[10.5rem] md:w-[min(13vw,12rem)] md:max-w-none"
                >
                  <Reveal delay={index * 110}>
                    <AwardBadge award={award} />
                  </Reveal>
                </li>
              ))}
            </ul>
          </>
        ) : null}
        <Reveal>
          <p
            className={cn(
              LABEL,
              "text-center text-ink/50",
              content.awards.length > 0 && "mt-20 md:mt-[12svh]",
            )}
          >
            As featured in
          </p>
        </Reveal>
        <PressLogos className="mx-auto mt-10 max-w-6xl text-ink/80 md:mt-14" />
      </section>

      {/* The articles themselves, one to a line, each opening on the magazine's site. */}
      <section
        aria-label="Read the features"
        className={cn(GUTTER, "border-t border-ink/10 py-20 md:py-[14svh]")}
      >
        <div>
          <Reveal>
            <p className={cn(LABEL, "text-ink/50")}>Read the features</p>
          </Reveal>
          <ul className="mt-8 border-t border-ink/15 md:mt-10">
            {content.articles.map((article, index) => (
              <li key={article.href} className="border-b border-ink/15">
                <Reveal delay={index * 80}>
                  <a
                    href={article.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group grid gap-4 py-7 md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_auto] md:items-baseline md:gap-[4vw] md:py-[4svh]"
                  >
                    <span className={cn(LABEL, "leading-relaxed text-ink/50")}>
                      {article.publication}
                      {article.note ? <> &middot; {article.note}</> : null}
                      <br />
                      <span className="text-ink/35">{article.date}</span>
                    </span>
                    <span className="max-w-[34ch] font-display text-[6.5vw] leading-[1.18] transition-opacity duration-500 group-hover:opacity-60 md:text-[min(2.3vw,4.4svh)]">
                      {article.headline}
                    </span>
                    <span
                      className={cn(
                        LABEL,
                        "inline-flex items-center gap-2 text-ink md:justify-self-end",
                      )}
                    >
                      <RollingLabel words={[`Read on ${article.site}`]} />
                      <span
                        aria-hidden="true"
                        className="transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      >
                        &#8599;
                      </span>
                      <span className="sr-only"> (opens in a new tab)</span>
                    </span>
                  </a>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </article>
  );
}
