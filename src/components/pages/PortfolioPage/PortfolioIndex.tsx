"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { galleryHref, PUBLICATIONS, type Gallery } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { placeOf } from "./places";
import { SERIF_ITALIC_IN_CAPS, withItalics } from "@/lib/withItalics";

const SMALL_CAPS =
  "font-brand-sub text-[0.625rem] leading-none font-medium tracking-[0.22em] uppercase md:text-[0.6875rem]";

type View = "index" | "grid";

/** Height ÷ width of what the hover preview shows for a couple: their magazine page, or cover. */
function previewRatio(galleries: readonly Gallery[], slug: string | null) {
  const gallery = galleries.find((item) => item.slug === slug);
  if (!gallery) return 1.5;
  return gallery.featured?.cover
    ? (gallery.featured.ratio ?? 1.333)
    : (gallery.coverRatio ?? 1.5);
}
const VIEW_KEY = "fourfold:portfolio-view";
const viewListeners = new Set<() => void>();
const subscribeView = (listener: () => void) => {
  viewListeners.add(listener);
  return () => viewListeners.delete(listener);
};
const readView = (): View =>
  sessionStorage.getItem(VIEW_KEY) === "index" ? "index" : "grid";

/**
 * The portfolio, two ways. As an index: every couple by name and place; hovering one dims the
 * rest and its cover trails the cursor (desktop), phones show a small cover beside each name.
 * As a grid: every couple's cover, name beneath, and on hover a second photograph fades in.
 * Couples whose wedding was published carry a small tag. It opens as the grid; the chosen view is kept for the visit.
 */
export default function PortfolioIndex({
  galleries,
}: {
  galleries: readonly Gallery[];
}) {
  const [active, setActive] = useState<string | null>(null);
  // Remembered for the visit, so returning from a couple's page lands where you were.
  const view = useSyncExternalStore(subscribeView, readView, () => "grid");
  const previewRef = useRef<HTMLDivElement>(null);

  const choose = (next: View) => {
    sessionStorage.setItem(VIEW_KEY, next);
    viewListeners.forEach((listener) => listener());
    setActive(null);
  };

  useEffect(() => {
    const preview = previewRef.current;
    if (!preview) return;
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let frame = 0;
    let placed = false;
    const tick = () => {
      current.x += (target.x - current.x) * 0.14;
      current.y += (target.y - current.y) * 0.14;
      preview.style.translate = `${current.x}px ${current.y}px`;
      frame =
        Math.abs(target.x - current.x) + Math.abs(target.y - current.y) > 0.5
          ? requestAnimationFrame(tick)
          : 0;
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      target.x = event.clientX;
      target.y = event.clientY;
      if (!placed) {
        current.x = target.x;
        current.y = target.y;
        placed = true;
      }
      if (!frame) frame = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="min-h-svh px-4 pt-[40vw] pb-40 md:px-[5vw] md:pt-48">
      {/* As featured in: one quiet line, the publications in italics. */}
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-2 md:gap-x-4">
        <span className={cn(SMALL_CAPS, "mr-1 text-ink/45 md:mr-3")}>
          As featured in
        </span>
        {PUBLICATIONS.map((name, index) => (
          <span
            key={name}
            className="font-display text-lg leading-none text-ink/70 italic md:text-2xl"
          >
            {name}
            {index < PUBLICATIONS.length - 1 ? (
              <span aria-hidden="true" className="ml-3 text-ink/25 md:ml-4">
                &middot;
              </span>
            ) : null}
          </span>
        ))}
      </p>

      <div
        className={cn(
          SMALL_CAPS,
          "mt-14 flex items-baseline justify-between text-ink/45 md:mt-20",
        )}
      >
        <span>{galleries.length} weddings</span>
        {/* Index / Grid: the chosen one in full ink, the other faint until hovered. */}
        <span
          className="flex items-baseline gap-2.5"
          role="group"
          aria-label="View"
        >
          {(["index", "grid"] as const).map((option, index) => (
            <span key={option} className="flex items-baseline gap-2.5">
              {index > 0 ? (
                <span aria-hidden="true" className="text-ink/25">
                  /
                </span>
              ) : null}
              <button
                type="button"
                onClick={() => choose(option)}
                aria-pressed={view === option}
                className={cn(
                  "relative cursor-pointer py-2 uppercase transition-colors duration-300",
                  view === option
                    ? "text-ink after:absolute after:inset-x-0 after:bottom-0.5 after:h-px after:bg-current"
                    : "text-ink/40 hover:text-ink/75",
                )}
              >
                {option}
              </button>
            </span>
          ))}
        </span>
      </div>

      {view === "grid" ? (
        <ul
          key="grid"
          className="page-enter mt-8 grid grid-cols-2 gap-x-3 gap-y-10 md:mt-12 md:grid-cols-3 md:gap-x-[2.5vw] md:gap-y-16 xl:grid-cols-4"
        >
          {galleries.map((gallery, index) => {
            const second = gallery.rotation?.[0];
            return (
              <li key={gallery.slug}>
                <Link href={galleryHref(gallery.slug)} className="group block">
                  {/*
                   * Every cover in the same 2:3 portrait frame, so the rows line up. Most covers are
                   * 2:3 already and show whole; a slightly wider one loses only a sliver at its sides,
                   * centred, so the couple stays in frame.
                   */}
                  <span className="relative block aspect-[2/3] overflow-hidden bg-ink/5">
                    <Image
                      src={gallery.cover}
                      alt=""
                      fill
                      quality={90}
                      priority={index < 4}
                      sizes="(min-width: 1280px) 23vw, (min-width: 768px) 31vw, 48vw"
                      className="object-cover"
                    />
                    {/* The second photo fades in whole over a paper ground, never trimmed to fit. */}
                    {second ? (
                      <span className="absolute inset-0 hidden bg-canvas opacity-0 transition-opacity duration-[1.2s] ease-[cubic-bezier(0.33,1,0.68,1)] pointer-fine:block pointer-fine:group-hover:opacity-100">
                        <Image
                          src={second}
                          alt=""
                          fill
                          quality={90}
                          sizes="(min-width: 1280px) 23vw, (min-width: 768px) 31vw, 48vw"
                          className="object-contain"
                        />
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-3 flex items-baseline gap-3 md:mt-4">
                    <span className="font-brand-sub text-[0.625rem] font-medium tracking-[0.18em] text-ink/40 tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 font-display text-lg leading-tight md:text-2xl">
                      {gallery.title}
                    </span>
                  </span>
                  <span className="mt-1.5 flex flex-wrap items-baseline gap-x-2 pl-[calc(0.625rem*2+0.75rem)] md:pl-[calc(0.625rem*2+0.75rem)]">
                    <span className="font-brand-sub text-[0.5625rem] font-medium tracking-[0.2em] text-ink/50 uppercase md:text-[0.625rem]">
                      {withItalics(placeOf(gallery), SERIF_ITALIC_IN_CAPS)}
                    </span>
                    {gallery.featured ? (
                      <span className="font-display text-sm leading-none text-ink/55 italic">
                        {placeOf(gallery) ? (
                          <span aria-hidden="true" className="mr-2 text-ink/25">
                            &middot;
                          </span>
                        ) : null}
                        <span className="sr-only">featured in </span>
                        {gallery.featured.publication}
                      </span>
                    ) : null}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <ul
          key="index"
          className="page-enter group/list mt-8 md:mt-12"
          onMouseLeave={() => setActive(null)}
        >
          {galleries.map((gallery, index) => (
            <li
              key={gallery.slug}
              onMouseEnter={() => setActive(gallery.slug)}
              className="border-t border-ink/15 transition-opacity duration-500 last:border-b pointer-fine:group-has-[li:hover]/list:opacity-30 pointer-fine:hover:!opacity-100"
            >
              <Link
                href={galleryHref(gallery.slug)}
                className="flex items-center gap-4 py-4 md:gap-8 md:py-6"
              >
                <span className="w-6 shrink-0 font-brand-sub text-[0.625rem] font-medium tracking-[0.18em] text-ink/40 tabular-nums md:w-10 md:text-xs">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[2rem] leading-[1.05] md:text-6xl lg:text-7xl">
                    {gallery.title}
                    {gallery.featured ? (
                      <span className="ml-5 hidden align-[0.35em] font-display text-xl leading-none text-ink/55 italic md:inline-block">
                        <span className="sr-only">, featured in </span>
                        {gallery.featured.publication}
                      </span>
                    ) : null}
                  </span>
                  {/* Phones: the place, and beside it where the wedding was published. */}
                  <span className="mt-2 flex items-baseline gap-2.5 md:hidden">
                    <span className="font-brand-sub text-[0.625rem] font-medium tracking-[0.2em] text-ink/50 uppercase">
                      {withItalics(placeOf(gallery), SERIF_ITALIC_IN_CAPS)}
                    </span>
                    {gallery.featured ? (
                      <span className="font-display text-sm leading-none text-ink/55 italic">
                        {placeOf(gallery) ? (
                          <span
                            aria-hidden="true"
                            className="mr-2.5 text-ink/25"
                          >
                            &middot;
                          </span>
                        ) : null}
                        {gallery.featured.publication}
                      </span>
                    ) : null}
                  </span>
                </span>
                <span className="hidden font-brand-sub text-xs font-medium tracking-[0.22em] text-ink/50 uppercase md:block">
                  {withItalics(placeOf(gallery), SERIF_ITALIC_IN_CAPS)}
                </span>
                <span
                  className="relative w-14 shrink-0 overflow-hidden md:hidden"
                  style={{ aspectRatio: `1 / ${gallery.coverRatio ?? 1.5}` }}
                >
                  <Image
                    src={gallery.cover}
                    alt=""
                    fill
                    sizes="112px"
                    className="object-cover object-top"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div
        ref={previewRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-30 hidden pointer-fine:block"
      >
        <div
          className={cn(
            "relative -mt-[11rem] ml-10 w-[16.5rem] overflow-hidden transition-[opacity,scale] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] lg:w-[19rem]",
            active ? "scale-100 opacity-100" : "scale-90 opacity-0",
          )}
          // Every photo is shown at its own shape (a magazine cover with its masthead), never trimmed.
          style={{ aspectRatio: `1 / ${previewRatio(galleries, active)}` }}
        >
          {galleries.map((gallery) => (
            <Image
              key={gallery.slug}
              src={gallery.featured?.cover ?? gallery.cover}
              alt=""
              fill
              quality={90}
              sizes="320px"
              className={cn(
                "object-cover object-top transition-opacity duration-500",
                active === gallery.slug ? "opacity-100" : "opacity-0",
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
