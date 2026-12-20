"use client";

import Image from "next/image";
import Link from "next/link";
import { memo, useEffect, useRef, useState } from "react";
import {
  galleryHref,
  ROUTES,
  type Gallery,
  coverPosition,
} from "@/lib/constants";
import { gsap } from "@/lib/gsap";
import { useLenis } from "@/lib/lenis";
import { cn } from "@/lib/utils";
import PressLogos from "@/components/common/PressLogos";
import CoverStills from "./CoverStills";
import { placeOf } from "../PortfolioPage/places";

/** The opening's length, as on Avagyan: the stream rushes past and the wall lands in 3 seconds. */
const LAND_MS = 3000;
/** How many covers stream past in the opening (four rows on desktop). */
const STREAM_COUNT = 12;
/** At landing, the stream's last row rests this far above the wall's first row (Avagyan: ~40px). */
const STREAM_CLEARANCE_PX = 40;
/** A beat between the covers going down and the opening starting, so it starts without a stutter. */
const START_DELAY_MS = 150;
/**
 * The wall's grid, measured from Avagyan's: two columns up to 1024px (phones 12px margins and
 * gaps, tablets 16px margins and 20px gaps), three from there; small laptops 16px and 20px; from 1280px 24px margins, 20px between columns and 28px between rows;
 * from 1536px 24px and 32px. Shared by the stream so its copies line up with the covers beneath.
 */
const GRID =
  "grid grid-cols-2 gap-3 px-3 md:gap-5 md:px-4 lg:grid-cols-3 xl:gap-y-7 xl:px-6 2xl:gap-x-6 2xl:gap-y-8";
/**
 * The page starts drifting 15 seconds after the wall has landed on desktop, and 20 seconds on
 * phones, where someone holding still to look at a photo shouldn't have it move under them.
 */
const DRIFT_AFTER_MS = 15000;
const PHONE_DRIFT_AFTER_MS = 20000;
/** Touch screens (phones and tablets) wait the longer time. */
const waitMs = () =>
  matchMedia("(pointer: coarse)").matches
    ? PHONE_DRIFT_AFTER_MS
    : DRIFT_AFTER_MS;
/**
 * The drift's pace, as on Avagyan: 60px a second, which is one whole pixel every frame on a 60Hz
 * screen. Moving by the same whole number of pixels each frame is what makes it glide; fractional
 * or uneven steps (1px, 0px, 1px…) read as lag.
 */
const DRIFT_PX_S = 60;
/** Eases up to full pace instead of lurching into motion. */
const RAMP_S = 0.8;

/**
 * Drifts the page slowly down the wall once it has landed, pausing while a cover is under the
 * pointer, and after any scroll, touch or key waiting the same time again before it resumes.
 * Comes to rest at the wall's end. Runs on GSAP's ticker, the frame loop that
 * drives Lenis, so the two never pull against each other.
 */
function useWallDrift(
  wallRef: React.RefObject<HTMLElement | null>,
  hoveringRef: React.RefObject<boolean>,
  landed: boolean,
) {
  const lenis = useLenis();

  useEffect(() => {
    if (!landed) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let position = lenis ? lenis.scroll : window.scrollY;
    let pausedUntil = performance.now() + waitMs();
    let frameMs = 1000 / 60;
    let runTime = 0;

    const onActivity = () => {
      pausedUntil = performance.now() + waitMs();
    };
    const events = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    events.forEach((type) =>
      window.addEventListener(type, onActivity, { passive: true }),
    );

    const step = (_time: number, deltaMs: number) => {
      const current = lenis ? lenis.scroll : window.scrollY;
      if (
        document.hidden ||
        lenis?.isStopped ||
        hoveringRef.current ||
        performance.now() < pausedUntil
      ) {
        position = current;
        runTime = 0;
        return;
      }
      const wall = wallRef.current;
      if (!wall) return;
      // Rests once the last row of covers has fully come into view.
      const end =
        wall.getBoundingClientRect().bottom + current - window.innerHeight;
      if (current >= end) return;
      // Track the display's real frame interval (60Hz, 120Hz…), ignoring hiccups.
      if (deltaMs > 4 && deltaMs < 50) frameMs += (deltaMs - frameMs) * 0.05;
      const dpr = window.devicePixelRatio || 1;
      // The same whole number of device pixels every frame.
      const perFrame =
        Math.max(1, Math.round((DRIFT_PX_S * frameMs * dpr) / 1000)) / dpr;
      runTime += frameMs / 1000;
      const ramp = Math.min(runTime / RAMP_S, 1);
      position = Math.min(
        end,
        position + perFrame * ramp * ramp * (3 - 2 * ramp),
      );
      const y = Math.round(position * dpr) / dpr;
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
      else window.scrollTo(0, y);
    };
    gsap.ticker.add(step);

    return () => {
      gsap.ticker.remove(step);
      events.forEach((type) => window.removeEventListener(type, onActivity));
    };
  }, [landed, lenis, wallRef, hoveringRef]);
}

/**
 * One couple's cover at 3:4, the name rising into it on hover. On phones the covers stand alone,
 * without names, as on Avagyan; the couple's page carries them.
 */
// Memoised, so the opening's steps (playing, landed, stream gone) never redraw the covers mid-motion.
const WallTile = memo(function WallTile({
  gallery,
  index,
  filler = false,
}: {
  gallery: Gallery;
  index: number;
  /**
   * An extra couple that completes the last row on two-column screens: shown only there, and
   * skipped by screen readers and the keyboard, since the couple already appears above.
   */
  filler?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  // "Venue, City", leaving out the CMS's empty-field placeholders.
  const place = placeOf(gallery);

  return (
    <li
      className={cn("group/tile", filler && "lg:hidden")}
      aria-hidden={filler || undefined}
    >
      <Link
        href={galleryHref(gallery.slug)}
        tabIndex={filler ? -1 : undefined}
        className="relative block overflow-hidden bg-ink/5 transition-transform duration-300 ease-out pointer-fine:group-hover/tile:scale-[1.03]"
      >
        {/*
         * The four covers Gaurav chose take turns, one frame changing at a time, as on the old
         * home. Covers are 2:3 and the frame 3:4: the trim comes off the foot only, so faces near
         * the top are never cut and the studio mark at the bottom falls away.
         */}
        <span
          className={cn(
            // Drawn 5% larger than its frame, as on Avagyan, so no hairline of edge ever shows; scaled
            // from the top, so the trim stays at the foot and sides and faces are never cut.
            "relative block aspect-[3/4] origin-top scale-[1.05] transition-opacity duration-500 ease-out",
            loaded ? "opacity-100" : "opacity-0",
          )}
        >
          <CoverStills
            gallery={gallery}
            index={index}
            sizes="(min-width: 1024px) 33vw, 50vw"
            priority={index < 6}
            onFirstLoad={() => setLoaded(true)}
          />
        </span>

        {/* The rest of the wall dims a touch while one cover is under the pointer. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] bg-black/20 opacity-0 transition-opacity duration-300 ease-out pointer-fine:group-hover/tile:!opacity-0 pointer-fine:group-has-[li:hover]/wall:opacity-100"
        />
        {/* A soft shade rising from the foot, so the name reads over any photograph. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-1/2 bg-gradient-to-t from-black/70 to-transparent opacity-0 transition-opacity duration-300 ease-out pointer-fine:group-hover/tile:opacity-100 pointer-fine:group-focus-visible/tile:opacity-100"
        />

        {/*
         * As on Avagyan: centred at the foot, the couple in Silk Serif capitals rising into view,
         * the place beneath in plain text, and where it was published (if anywhere) under that.
         */}
        <span className="absolute inset-x-0 bottom-0 z-[2] flex flex-col items-center p-3 text-center text-white md:p-5">
          {/* Room inside the mask on every side, so no ascender, descender or swash is clipped. */}
          <span className="-mx-[0.2em] block max-w-full overflow-hidden px-[0.2em] pt-[0.1em] pb-[0.15em]">
            <span className="block translate-y-[115%] font-display text-lg leading-tight tracking-[0.02em] uppercase transition-transform duration-300 ease-out md:text-[1.375rem] pointer-fine:group-hover/tile:translate-y-0 pointer-fine:group-focus-visible/tile:translate-y-0">
              {gallery.title}
            </span>
          </span>
          {place ? (
            <span className="mt-1 block max-w-full truncate px-[0.25em] py-[0.1em] font-logo-sub text-xs leading-snug tracking-[0.03em] opacity-0 transition-opacity duration-300 ease-out md:text-[0.9375rem] pointer-fine:group-hover/tile:opacity-100 pointer-fine:group-focus-visible/tile:opacity-100">
              {place}
            </span>
          ) : null}
          {gallery.featured ? (
            <span className="mt-1.5 font-logo-sub text-[0.625rem] leading-none tracking-[0.14em] uppercase opacity-0 transition-opacity duration-300 ease-out md:text-[0.6875rem] pointer-fine:group-hover/tile:opacity-80 pointer-fine:group-focus-visible/tile:opacity-80">
              Featured on {gallery.featured.publication}
            </span>
          ) : null}
        </span>
      </Link>
    </li>
  );
});

/**
 * The wall: every couple's cover in three even columns (two on phones), each frame 3:4.
 *
 * The opening, measured from Avagyan's: as the overlay lifts, two things move for three seconds
 * on the same ease. A stream of the first covers starts just below the screen, each column from
 * its own depth, and rushes up and away off the top; behind it the wall itself glides up from
 * six screens down, its first row arriving from the bottom in the last second and settling.
 *
 * Hovering a cover lifts it a touch, shades its foot and brings up the couple's name and place,
 * while the rest of the wall dims; the page then drifts slowly down on its own and holds while a
 * cover is under the pointer.
 */
export default function HomeWall({
  galleries,
}: {
  galleries: readonly Gallery[];
}) {
  const wallRef = useRef<HTMLUListElement>(null);
  const streamRef = useRef<HTMLUListElement>(null);
  const hoveringRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [landed, setLanded] = useState(false);
  // After landing, the stream's last rows keep sliding up and away for three more seconds, as on
  // Avagyan, rather than vanishing; then the stream is taken off the page.
  const [streamGone, setStreamGone] = useState(false);

  // The opening starts as the overlay lifts (or straight away when it has already played this
  // visit); once it has landed, the stream is taken off the page.
  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;
    let timer = 0;
    let goneTimer = 0;
    let startTimer = 0;
    const go = () => {
      // Where the stream stops, as on Avagyan: its last row comes to rest with its foot 40px above
      // the wall's first row, never touching it, before sliding on up and away. Measured from the
      // covers themselves, so it holds at every screen size.
      const stream = streamRef.current;
      const first = wallRef.current?.firstElementChild;
      if (stream && first) {
        const height = first.getBoundingClientRect().height;
        const rowGap = parseFloat(getComputedStyle(stream).rowGap) || 0;
        const columns =
          getComputedStyle(stream).gridTemplateColumns.split(" ").length;
        const rows = Math.ceil(stream.children.length / columns);
        const end =
          (rows - 1) * (height + rowGap) + height + STREAM_CLEARANCE_PX;
        stream.style.setProperty("--stream-end", `${-end}px`);
      }
      // A short breath first, so the page has finished putting the covers down before anything
      // moves and the first frames of the opening never stutter.
      startTimer = window.setTimeout(() => {
        frame = requestAnimationFrame(() =>
          requestAnimationFrame(() => setPlaying(true)),
        );
      }, START_DELAY_MS);
      timer = window.setTimeout(
        () => setLanded(true),
        START_DELAY_MS + LAND_MS,
      );
      goneTimer = window.setTimeout(
        () => setStreamGone(true),
        START_DELAY_MS + LAND_MS * 2 + 100,
      );
    };
    if (root.dataset.intro) {
      go();
      return () => {
        cancelAnimationFrame(frame);
        window.clearTimeout(timer);
        window.clearTimeout(goneTimer);
        window.clearTimeout(startTimer);
      };
    }
    const observer = new MutationObserver(() => {
      if (!root.dataset.intro) return;
      observer.disconnect();
      go();
    });
    observer.observe(root, { attributeFilter: ["data-intro"] });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.clearTimeout(goneTimer);
      window.clearTimeout(startTimer);
    };
  }, []);

  useWallDrift(wallRef, hoveringRef, landed);

  // Picked in the browser after the page has loaded (so the server and browser first agree), from
  // every couple but the last, which already sits beside the empty spot.
  const [filler, setFiller] = useState<Gallery | null>(null);
  useEffect(() => {
    if (galleries.length < 3 || galleries.length % 2 === 0) return;
    const pool = galleries.slice(0, -1);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const frame = requestAnimationFrame(() => setFiller(pick));
    return () => cancelAnimationFrame(frame);
  }, [galleries]);

  if (galleries.length === 0) return null;

  return (
    <section aria-label="Weddings">
      {/*
       * Starts at the very top of the page (the room under the logo is padding inside it), so the
       * opening's stream runs up behind MENU, the logo and INQUIRE with no band cutting it off.
       * Clipped all the time (switching it off mid-page forced a costly redraw); the room inside,
       * top and bottom, lets a hovered cover lift without being cut.
       */}
      <div className="relative overflow-clip pt-16 pb-3 md:pt-[6.125rem] md:pb-5">
        {!streamGone ? (
          <ul
            aria-hidden="true"
            ref={streamRef}
            data-wall-stream
            data-playing={playing ? "" : undefined}
            data-finishing={landed ? "" : undefined}
            className={cn(
              GRID,
              "pointer-events-none absolute inset-x-0 top-16 z-[1] md:top-[6.125rem]",
            )}
          >
            {galleries.slice(0, STREAM_COUNT).map((gallery, index) => (
              // Clipped to its frame, so the 5% zoom never spills into the gaps between photos.
              <li key={gallery.slug} className="overflow-hidden bg-ink/5">
                <span className="relative block aspect-[3/4] origin-top scale-[1.05]">
                  <Image
                    src={gallery.cover}
                    alt=""
                    fill
                    quality={90}
                    priority={index < 6}
                    sizes="(min-width: 1024px) 33vw, 50vw"
                    className="object-cover"
                    style={{
                      objectPosition: coverPosition(gallery, gallery.cover),
                    }}
                  />
                </span>
              </li>
            ))}
          </ul>
        ) : null}
        <ul
          ref={wallRef}
          data-wall
          data-playing={playing ? "" : undefined}
          onPointerOver={(event) => {
            hoveringRef.current =
              event.pointerType === "mouse" &&
              Boolean((event.target as HTMLElement).closest("li"));
          }}
          onPointerLeave={() => {
            hoveringRef.current = false;
          }}
          className={cn(GRID, "group/wall")}
        >
          {galleries.map((gallery, index) => (
            <WallTile key={gallery.slug} gallery={gallery} index={index} />
          ))}
          {/* With an odd number of couples, two-column screens would end on a lone cover; one more
              couple, picked at random each visit, completes the row. */}
          {filler ? (
            <WallTile
              key={`filler-${filler.slug}`}
              gallery={filler}
              index={galleries.length}
              filler
            />
          ) : null}
        </ul>
      </div>

      {/* As featured in: the publications' own wordmarks, after the couples and before the footer. */}
      <div className="mt-[16vw] px-6 md:mt-[7vw] md:px-[8vw]">
        <p className="text-center font-brand-sub text-[0.625rem] leading-none font-medium tracking-[0.22em] text-ink/45 uppercase md:text-[0.6875rem]">
          As featured in
        </p>
        <PressLogos className="mx-auto mt-10 max-w-6xl text-ink/80 md:mt-14" />
      </div>
      {/* A quiet way through to the covers themselves, in the About page's press section. */}
      <p className="mt-6 mb-[20vw] text-center md:mt-8 md:mb-[6vw]">
        <Link
          href={`${ROUTES.ABOUT}#press`}
          className="group inline-flex items-center gap-2 border-b border-ink/25 pb-1 font-brand-sub text-[0.5625rem] leading-none font-medium tracking-[0.22em] text-ink/55 uppercase transition-colors hover:border-ink hover:text-ink md:text-[0.625rem]"
        >
          See the press
          <span
            aria-hidden="true"
            className="transition-transform duration-500 group-hover:translate-x-1"
          >
            &rarr;
          </span>
        </Link>
      </p>
    </section>
  );
}
