"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  ViewTransition,
} from "react";
import { coverPool, galleryHref, ROUTES, type Gallery } from "@/lib/constants";
import { coverTransitionName, markCoverMorph } from "@/lib/coverMorph";
import { cn } from "@/lib/utils";
import { useIdleAutoScroll } from "@/lib/useIdleAutoScroll";
import PressLogos from "@/components/common/PressLogos";
import { placeOf } from "../PortfolioPage/places";
import { SERIF_ITALIC_IN_CAPS, withItalics } from "@/lib/withItalics";
import { useScrollProgress } from "../AboutPage/useScrollProgress";
import { useReveal } from "@/lib/useReveal";
import {
  bottomOf,
  DEFAULT_RATIO,
  heightOf,
  layoutScatter,
  MOBILE,
  type Slot,
} from "./scatterLayout";

function useDrift(depth: number) {
  const ref = useRef<HTMLDivElement>(null);
  const onProgress = useCallback(
    (progress: number) => {
      if (!ref.current) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      ref.current.style.translate = `0 ${(0.5 - progress) * depth}vw`;
    },
    [depth],
  );
  useScrollProgress(ref, onProgress);
  return ref;
}

/** The opening couple is drawn a touch larger than its slot in the layout. */
const HERO_SCALE = 1.07;
/** Everything after the opening couple sits this much closer under it than the layout's gap. */
const HERO_TUCK_VW = 5;

/** How long each photo holds before the next one fades in: 8 seconds. */
const HOLD_MS = 8000;
/** No randomness in the hold itself; frames still take turns, so they never change together. */
const HOLD_JITTER_MS = 0;
/** No two frames on the page begin a change closer together than this. */
const GAP_MS = 1300;
/** A slow, soft crossfade between photos. */
const FADE_MS = 2200;
/** Covers hold still this long after the site has opened (the intro finished) before any changes. */
const FIRST_CHANGE_AFTER_MS = 5000;

/** When any frame on the page last began a change; shared so changes take turns. */
let lastChangeAt = 0;
const randomHold = () => HOLD_MS + (Math.random() * 2 - 1) * HOLD_JITTER_MS;

/**
 * A couple's still covers. Photos are 2:3 and the frame is 3:4, so the crop is taken from the
 * bottom only: faces near the top are never cut, and the studio mark at the foot falls away.
 * With more than one still, a random different cover fades in every few seconds while the frame
 * is on screen; the next photo is fetched before it is shown, so a frame never fades to blank.
 */
function CoverStills({
  gallery,
  index,
  sizes,
  priority,
  onFirstLoad,
}: {
  gallery: Gallery;
  index: number;
  sizes: string;
  priority: boolean;
  onFirstLoad: () => void;
}) {
  const stills = useMemo(
    () =>
      coverPool(gallery)
        .filter((frame) => frame.kind === "image")
        .map((frame) => frame.src),
    [gallery],
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useState({ shown: 0, previous: -1, next: 1 });
  // Every photo that has been put on the page stays there (hidden when not showing), so a photo
  // coming round again is already decoded and fades in like any other, never popping in.
  const [kept, setKept] = useState<ReadonlySet<number>>(() => new Set([0]));

  useEffect(() => {
    const root = rootRef.current;
    if (!root || stills.length < 2) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let onScreen = false;
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
    });
    observer.observe(root);
    let shown = 0;
    let next = 1;
    let timer = 0;
    let settle = 0;
    let stopped = false;
    // When changes may begin: five seconds after the site has opened. If the opening is already
    // over (arriving from another page), the five seconds count from now.
    const opened = () => document.documentElement.dataset.intro === "done";
    let opensAt = opened() ? performance.now() + FIRST_CHANGE_AFTER_MS : 0;
    // Ready only when the next photo's own element has its pixels, not merely once fetched before:
    // a photo taken off and put back must finish loading again before it may fade in.
    const ready = (still: number) => {
      const element = root.querySelector<HTMLImageElement>(
        `img[data-still="${still}"]`,
      );
      return Boolean(element?.complete && element.naturalWidth > 0);
    };
    const pickAfter = (current: number) => {
      const offset = 1 + Math.floor(Math.random() * (stills.length - 1));
      return (current + offset) % stills.length;
    };
    const tick = () => {
      // Nothing moves while the site is still opening, nor for five seconds after.
      if (!opensAt && opened())
        opensAt = performance.now() + FIRST_CHANGE_AFTER_MS;
      if (!opensAt || performance.now() < opensAt) {
        timer = window.setTimeout(
          tick,
          opensAt ? opensAt - performance.now() + Math.random() * 2500 : 250,
        );
        return;
      }
      // Waits until the next photo has arrived rather than fading in an empty frame.
      if (!onScreen || document.hidden || !ready(next)) {
        timer = window.setTimeout(tick, 500 + Math.random() * 900);
        return;
      }
      // Another frame has just changed: wait a beat so only one moves at a time.
      const sinceLast = performance.now() - lastChangeAt;
      if (sinceLast < GAP_MS) {
        timer = window.setTimeout(
          tick,
          GAP_MS - sinceLast + Math.random() * 900,
        );
        return;
      }
      // Claims the moment so no other frame starts alongside, then makes sure the photo is decoded
      // (instant when it already is) so the fade shows it from its very first frame.
      lastChangeAt = performance.now();
      const element = root.querySelector<HTMLImageElement>(
        `img[data-still="${next}"]`,
      );
      if (!element) {
        timer = window.setTimeout(tick, 500);
        return;
      }
      element
        .decode()
        .catch(() => undefined)
        .then(() => {
          if (stopped) return;
          lastChangeAt = performance.now();
          const previous = shown;
          shown = next;
          next = pickAfter(shown);
          setTurn({ shown, previous, next });
          // Once the fade has finished, the photo underneath is hidden behind the new one, so
          // whichever photo comes next always starts from nothing and fades in over the full
          // 1.5s, even when the random pick lands on the photo that was just showing.
          window.clearTimeout(settle);
          settle = window.setTimeout(
            () =>
              setTurn((current) =>
                current.shown === shown
                  ? { ...current, previous: -1 }
                  : current,
              ),
            FADE_MS + 100,
          );
          timer = window.setTimeout(tick, randomHold());
        });
    };
    // The first change goes to a random cover too, not always the second.
    next = pickAfter(0);
    const id = window.setTimeout(
      () => setTurn({ shown: 0, previous: -1, next }),
      0,
    );
    timer = window.setTimeout(tick, 250);
    return () => {
      stopped = true;
      observer.disconnect();
      window.clearTimeout(timer);
      window.clearTimeout(settle);
      window.clearTimeout(id);
    };
  }, [stills, index]);

  // Photos join the page one at a time (the next one ahead of its turn) and then stay.
  if (!kept.has(turn.next) || !kept.has(turn.shown)) {
    setKept(new Set([...kept, turn.shown, turn.next]));
  }

  return (
    <div ref={rootRef} className="absolute inset-0">
      {stills.map((src, i) =>
        kept.has(i) || i === turn.next || i === turn.shown ? (
          <Image
            key={src}
            src={src}
            data-still={i}
            alt={i === turn.shown ? gallery.title : ""}
            fill
            quality={90}
            sizes={sizes}
            // Only the photo first on screen in the opening frames is hurried. It then stays on the
            // page like the other three, so in rotation all four behave the same.
            priority={priority && i === 0}
            onLoad={() => {
              if (i === 0) onFirstLoad();
            }}
            className={cn(
              "object-cover object-top",
              i === turn.shown
                ? "z-[2] opacity-100 transition-opacity ease-[cubic-bezier(0.33,1,0.68,1)]"
                : i === turn.previous
                  ? "z-[1] opacity-100"
                  : "z-0 opacity-0",
            )}
            style={{ transitionDuration: `${FADE_MS}ms` }}
          />
        ) : null,
      )}
    </div>
  );
}

function ScatterCover({
  gallery,
  slot,
  heroVw,
  index,
}: {
  gallery: Gallery;
  slot: Slot;
  /** The opening frame's height in the layout, in vw. */
  heroVw: number;
  index: number;
}) {
  const driftRef = useDrift(slot.depth);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const clip = gallery.clips?.[0];
  const mobile = MOBILE[index % MOBILE.length];
  const hero = index === 0;
  // The first frames are on screen at load, so they rise with the intro instead of developing.
  const atLoad = index < 2;
  const [revealRef, inView] = useReveal<HTMLDivElement>(0.2);
  const [loaded, setLoaded] = useState(false);
  // Develops only once the photo has actually arrived, never from an empty frame.
  const developed = atLoad || (inView && loaded);

  const startClip = () => {
    const video = videoRef.current;
    if (!video) return;
    video.play().then(
      () => setPlaying(true),
      () => {},
    );
  };
  const stopClip = () => {
    const video = videoRef.current;
    setPlaying(false);
    if (video) video.pause();
  };

  return (
    <div
      ref={driftRef}
      className={cn(
        "relative mt-[16vw] w-[var(--mw)] first:mt-0 md:absolute md:[top:var(--y)] md:[left:var(--x)] md:mt-0 md:w-[var(--w)]",
        mobile.right && "ml-auto md:ml-0",
        // Phones: the opening couple is centred at 70% width and keeps the first screen to itself.
        hero && "mx-auto min-h-[70svh] md:mx-0 md:min-h-0",
        // …and the second couple waits just below the first screen, appearing as soon as you scroll.
        index === 1 && "mt-[3vw]",
      )}
      style={
        hero
          ? ({
              // The opening couple is sized to the screen, not the page width, and centred on it.
              "--mw": "70vw",
              "--w": `calc(var(--hero-h) / ${slot.ratio})`,
              "--x": `calc(50vw - var(--hero-h) / ${slot.ratio * 2})`,
              "--y": "0px",
            } as React.CSSProperties)
          : ({
              "--mw": `${mobile.w}%`,
              "--w": `${slot.w}vw`,
              "--x": `${slot.x}vw`,
              // Laid out against the opening frame's layout height; shifted by how tall it really is.
              "--y": `calc(var(--hero-h) + ${slot.y - heroVw - HERO_TUCK_VW}vw)`,
            } as React.CSSProperties)
      }
    >
      <Link
        href={galleryHref(gallery.slug)}
        onPointerEnter={startClip}
        onPointerLeave={stopClip}
        onFocus={startClip}
        onBlur={stopClip}
        onClick={markCoverMorph}
        className="group block"
      >
        {/* Shares its name with the gallery's opening cover, so a click grows this frame into it. */}
        <ViewTransition
          name={coverTransitionName(gallery.slug)}
          share="morph"
          default="none"
        >
          <div
            className="relative overflow-hidden"
            style={{ aspectRatio: `1 / ${slot.ratio}` }}
          >
            <div
              data-intro-rise={atLoad ? "" : undefined}
              className="absolute inset-0"
              style={{ "--i": index } as React.CSSProperties}
            >
              <div
                ref={revealRef}
                className={cn(
                  "absolute inset-0",
                  !atLoad &&
                    "transition-[filter,opacity] duration-[1000ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                  !atLoad &&
                    (developed
                      ? "opacity-100 [filter:blur(0px)_brightness(1)_saturate(1)_contrast(1)]"
                      : "opacity-70 [filter:blur(16px)_brightness(1.8)_saturate(0.1)_contrast(0.75)]"),
                )}
              >
                <CoverStills
                  gallery={gallery}
                  index={index}
                  // The frame's own width plus a touch (the opening couple is drawn 1.07× larger):
                  // the browser then fetches at least the pixels the screen shows, sharp on retina,
                  // without the 1.5× extra that made every cover heavier to download and decode.
                  sizes={`(min-width: 768px) ${Math.ceil(slot.w * 1.1)}vw, 90vw`}
                  priority={atLoad}
                  onFirstLoad={() => setLoaded(true)}
                />
                {clip ? (
                  <video
                    ref={videoRef}
                    src={clip}
                    muted
                    loop
                    playsInline
                    preload="none"
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-0 z-[3] size-full object-cover object-top transition-opacity duration-700",
                      playing ? "opacity-100" : "opacity-0",
                    )}
                  />
                ) : null}
              </div>
            </div>
          </div>
        </ViewTransition>
        <div className="mt-3 md:mt-4">
          <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 md:flex-nowrap">
            <span className="font-display text-base leading-none whitespace-nowrap italic md:text-[clamp(0.95rem,1.15vw,1.25rem)]">
              {gallery.title}
            </span>
            {gallery.featured ? (
              <span className="font-display text-sm leading-none whitespace-nowrap text-ink/55 italic md:text-[clamp(0.8rem,0.95vw,1.05rem)]">
                <span className="sr-only">Featured in </span>
                {gallery.featured.publication}
              </span>
            ) : null}
            <span
              aria-hidden="true"
              className="ml-auto hidden -translate-x-1 font-brand-sub text-[0.625rem] leading-none font-medium tracking-[0.2em] whitespace-nowrap uppercase opacity-0 transition-[opacity,translate] duration-500 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 md:inline"
            >
              {clip ? "Watch & view" : "View"} &rarr;
            </span>
          </p>
          {/* Where it was: venue then place, on its own quiet line under the names. */}
          {placeOf(gallery) ? (
            <p className="mt-1.5 font-brand-sub text-[0.5625rem] leading-snug font-medium tracking-[0.2em] text-ink/55 uppercase md:mt-2 md:text-[0.625rem]">
              {withItalics(placeOf(gallery), SERIF_ITALIC_IN_CAPS)}
            </p>
          ) : null}
        </div>
      </Link>
      {hero ? <ScrollCue /> : null}
    </div>
  );
}

/** Below this many pixels of scroll the cue shows; past it, it fades away. */
const CUE_HIDE_AFTER_PX = 24;

/**
 * A quiet hint under the opening couple: a hairline with light running down it, no words. It
 * arrives once the opening has settled, fades as soon as the page moves, and returns at the top.
 */
function ScrollCue() {
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setAtTop(window.scrollY <= CUE_HIDE_AFTER_PX);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      data-home-scroll-cue
      className={cn(
        "pointer-events-none mt-5 flex items-center justify-center text-ink/55 transition-[opacity,translate] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
        atTop ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0",
      )}
    >
      <span className="relative block h-7 w-px bg-current/25">
        <span
          data-scroll-cue
          className="absolute inset-0 [animation:scroll-cue_2.4s_cubic-bezier(0.65,0,0.35,1)_infinite] bg-current"
        />
      </span>
    </div>
  );
}

/**
 * The home page: every couple laid out one at a time, scattered down the page beneath the fixed
 * Fourfold / Pictures wordmark. Each cover develops like a print as it scrolls into view.
 */
export default function HomeScatter({
  galleries,
}: {
  galleries: readonly Gallery[];
}) {
  // Left alone for a while, the page drifts slowly down through the couples, as on Bottega 53.
  useIdleAutoScroll(galleries.length > 0);
  if (galleries.length === 0) return null;
  const slots = layoutScatter(
    galleries.map((gallery) => gallery.coverRatio ?? DEFAULT_RATIO),
  );
  const heroVw = heightOf(slots[0]);
  const height = Math.max(...slots.map(bottomOf));

  return (
    <section
      aria-label="Weddings"
      className="px-4 pt-[30svh] pb-[20vw] md:px-0 md:pt-[14svh] md:pb-[6vw]"
      style={
        {
          // The opening couple fills at most 68% of the screen height.
          "--hero-h": `min(${heroVw * HERO_SCALE}vw, 72svh)`,
        } as React.CSSProperties
      }
    >
      <div
        className="relative flex flex-col md:block md:h-[var(--h)]"
        style={
          {
            "--h": `calc(var(--hero-h) + ${height - heroVw - HERO_TUCK_VW}vw)`,
          } as React.CSSProperties
        }
      >
        {galleries.map((gallery, index) => (
          <ScatterCover
            key={gallery.slug}
            gallery={gallery}
            slot={slots[index]}
            heroVw={heroVw}
            index={index}
          />
        ))}
      </div>

      {/* As featured in: the publications' own wordmarks, after the couples and before the footer. */}
      <div className="mt-[20vw] px-6 md:mt-[8vw] md:px-[8vw]">
        <p className="text-center font-brand-sub text-[0.625rem] leading-none font-medium tracking-[0.22em] text-ink/45 uppercase md:text-[0.6875rem]">
          As featured in
        </p>
        <PressLogos className="mx-auto mt-10 max-w-6xl text-ink/80 md:mt-14" />
      </div>
      {/* A quiet way through to the covers themselves, in the About page's press section. */}
      <p className="mt-6 text-center md:mt-8">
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
