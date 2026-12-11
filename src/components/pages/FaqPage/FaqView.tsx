"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Reveal from "@/components/common/Reveal";
import RollingLabel from "@/components/common/RollingLabel";
import { Question } from "@/components/pages/InquirePage/InquireFaq";
import { ROUTES } from "@/lib/constants";
import type { FaqPhoto } from "@/lib/faq";
import type { FaqContent } from "@/lib/page-content";
import { cn } from "@/lib/utils";

const LABEL =
  "font-brand-sub text-[0.625rem] leading-none font-medium tracking-[0.24em] uppercase md:text-[0.6875rem]";

/** Five photographs from five different couples, drawn at random. Browser only. */
function drawPhotos(all: readonly FaqPhoto[], count: number): FaqPhoto[] {
  const pool = [...all];
  for (let index = pool.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [pool[index], pool[swap]] = [pool[swap], pool[index]];
  }
  const seen = new Set<string>();
  return pool
    .filter((photo) => !seen.has(photo.couple) && seen.add(photo.couple))
    .slice(0, count);
}

/** "Kiren & James · Lake Como", or the couple alone. */
function captionOf(photo: FaqPhoto) {
  return photo.place ? `${photo.couple} \u00b7 ${photo.place}` : photo.couple;
}

/** Sets the first word of a group's title upright and the rest in italics ("The *studio*"). */
function GroupTitle({ title }: { title: string }) {
  const [first, ...rest] = title.split(" ");
  return (
    <>
      {first} <span className="italic">{rest.join(" ")}</span>
    </>
  );
}

/** A photograph with its caption, as it sits on phones between the groups. */
function InlinePhoto({
  photo,
  priority,
}: {
  photo: FaqPhoto;
  priority?: boolean;
}) {
  return (
    <figure className="relative -mx-4 md:hidden">
      <Image
        src={photo.src}
        alt={captionOf(photo)}
        width={1800}
        height={photo.height}
        quality={90}
        priority={priority}
        sizes="100vw"
        className="h-auto w-full"
      />
      <figcaption className={cn(LABEL, "absolute bottom-4 left-4 text-white")}>
        {captionOf(photo)}
      </figcaption>
    </figure>
  );
}

/**
 * FAQ, made immersive: on desktop a full-height photograph holds the left half of the screen and
 * develops into the next one as each group of questions arrives on the right; on phones each
 * group opens with its photograph. Questions open to their answers in place.
 */
export default function FaqView({ content }: { content: FaqContent }) {
  const [active, setActive] = useState(0);
  // A fresh draw of photographs for each visit, made in the browser; until then the panel waits
  // in #101010 and the photographs develop in as they arrive.
  const [photos, setPhotos] = useState<readonly FaqPhoto[] | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the random draw must wait for the browser
    setPhotos(drawPhotos(content.photos, content.groups.length + 1));
  }, [content.photos, content.groups.length]);
  const markers = useRef<(HTMLElement | null)[]>([]);

  // The panel follows whichever block (headline, then each group) crosses the middle of the screen.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = markers.current.indexOf(entry.target as HTMLElement);
          if (index >= 0) setActive(index);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    markers.current.forEach((node) => node && observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <article className="bg-canvas text-ink">
      <div className="md:grid md:grid-cols-[min(calc(100svh*1800/2523),52vw)_minmax(0,1fr)]">
        {/* Desktop: the photograph panel, held while the questions pass. */}
        <div className="relative hidden md:block">
          <div className="sticky top-0 h-svh overflow-hidden bg-[#101010]">
            {(photos ?? []).map((photo, index) => (
              <figure
                key={photo.src}
                aria-hidden={index !== active}
                className={cn(
                  "absolute inset-0 transition-[opacity,filter,scale] duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                  index === active
                    ? "scale-100 opacity-100 [filter:blur(0px)_brightness(1)]"
                    : "scale-[1.04] opacity-0 [filter:blur(14px)_brightness(1.4)]",
                )}
              >
                <Image
                  src={photo.src}
                  alt={captionOf(photo)}
                  fill
                  quality={90}
                  priority={index === 0}
                  sizes="52vw"
                  className="object-contain"
                />
                <figcaption
                  className={cn(LABEL, "absolute right-6 bottom-6 text-white")}
                >
                  {captionOf(photo)}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        <div className="px-4 md:px-[5vw]">
          <header
            ref={(node) => {
              markers.current[0] = node;
            }}
            className="flex flex-col justify-end pt-36 pb-14 md:min-h-svh md:pt-[20svh] md:pb-[12svh]"
          >
            <Reveal>
              <p className={cn(LABEL, "text-ink/50")}>Good to know</p>
            </Reveal>
            <Reveal delay={120}>
              <h1 className="mt-7 font-display text-[14vw] leading-[0.98] tracking-[-0.015em] md:mt-10 md:text-[min(6.4vw,14svh)]">
                {content.headingTop}
                <br />
                <span className="italic md:pl-[5vw]">
                  {content.headingItalic}
                </span>
              </h1>
            </Reveal>
            <Reveal delay={240}>
              <p className="mt-8 max-w-md font-display text-lg leading-relaxed text-ink/65 md:mt-10 md:text-xl md:leading-relaxed">
                {content.intro}
              </p>
            </Reveal>
          </header>

          {photos ? <InlinePhoto photo={photos[0]} priority /> : null}

          {content.groups.map((group, index) => (
            <section
              key={group.title}
              ref={(node) => {
                markers.current[index + 1] = node;
              }}
              aria-labelledby={`faq-${index}`}
              className="py-14 md:flex md:min-h-svh md:flex-col md:justify-center md:py-[12svh]"
            >
              {index > 0 ? (
                <div className="mb-12 md:hidden">
                  {photos ? <InlinePhoto photo={photos[index + 1]} /> : null}
                </div>
              ) : null}
              <Reveal>
                <h2
                  id={`faq-${index}`}
                  className="font-display text-[11vw] leading-[1.02] tracking-[-0.01em] md:text-[min(4.4vw,8.5svh)]"
                >
                  <GroupTitle title={group.title} />
                </h2>
              </Reveal>
              <Reveal delay={120}>
                <div className="mt-8 border-t border-ink/15 md:mt-12">
                  {group.items.map((item) => (
                    <Question key={item.question} {...item} />
                  ))}
                </div>
              </Reveal>
            </section>
          ))}
        </div>
      </div>

      {/* Anything we missed. */}
      <section className="border-t border-ink/15 px-4 py-20 text-center md:px-[5vw] md:py-[14svh]">
        <Reveal>
          <p className="font-display text-[8vw] leading-[1.15] md:text-[min(3.4vw,6.4svh)]">
            Something we haven&rsquo;t <span className="italic">answered?</span>
          </p>
        </Reveal>
        <Reveal delay={150} className="mt-8 md:mt-10">
          <Link
            href={ROUTES.CONTACT}
            className={cn(
              LABEL,
              "group inline-flex items-center gap-3 border-b border-ink/40 pb-1.5 text-ink transition-colors hover:border-ink md:text-xs",
            )}
          >
            <RollingLabel words={["Write to us"]} />
            <span
              aria-hidden="true"
              className="transition-transform duration-500 group-hover:translate-x-1"
            >
              &rarr;
            </span>
          </Link>
        </Reveal>
      </section>
    </article>
  );
}
