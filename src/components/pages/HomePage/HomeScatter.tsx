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
import { coverPool, galleryHref, type Gallery } from "@/lib/constants";
import { coverTransitionName, markCoverMorph } from "@/lib/coverMorph";
import { cn } from "@/lib/utils";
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

/** How long each cover holds before the next one fades in, when a couple has several. */
const HOLD_MS = 6000;
/** Extra wait before a couple's first change, so neighbouring frames never change together. */
const STAGGER_MS = 1100;
const FADE_MS = 1200;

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
  const loadedRef = useRef(new Set<string>());
  const [turn, setTurn] = useState({ shown: 0, previous: -1, next: 1 });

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
    const pickAfter = (current: number) => {
      const offset = 1 + Math.floor(Math.random() * (stills.length - 1));
      return (current + offset) % stills.length;
    };
    const tick = () => {
      // Waits until the next photo has arrived rather than fading in an empty frame.
      if (
        !onScreen ||
        document.hidden ||
        !loadedRef.current.has(stills[next])
      ) {
        timer = window.setTimeout(tick, 700);
        return;
      }
      const previous = shown;
      shown = next;
      next = pickAfter(shown);
      setTurn({ shown, previous, next });
      timer = window.setTimeout(tick, HOLD_MS);
    };
    // The first change goes to a random cover too, not always the second.
    next = pickAfter(0);
    const id = window.setTimeout(
      () => setTurn({ shown: 0, previous: -1, next }),
      0,
    );
    timer = window.setTimeout(tick, HOLD_MS + (index % 4) * STAGGER_MS);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      window.clearTimeout(id);
    };
  }, [stills, index]);

  // Only the showing, outgoing and next covers are mounted, so photos load one at a time.
  const mounted = new Set([turn.shown, turn.previous, turn.next]);

  return (
    <div ref={rootRef} className="absolute inset-0">
      {stills.map((src, i) =>
        mounted.has(i) && (i === 0 || stills.length > 1) ? (
          <Image
            key={src}
            src={src}
            alt={i === turn.shown ? gallery.title : ""}
            fill
            quality={90}
            sizes={sizes}
            priority={priority && i === 0}
            onLoad={() => {
              loadedRef.current.add(src);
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
      )}
      style={
        hero
          ? ({
              // The opening couple is sized to the screen, not the page width, and centred on it.
              "--mw": `${mobile.w}%`,
              "--w": `calc(var(--hero-h) / ${slot.ratio})`,
              "--x": `calc(50vw - var(--hero-h) / ${slot.ratio * 2})`,
              "--y": "0px",
            } as React.CSSProperties)
          : ({
              "--mw": `${mobile.w}%`,
              "--w": `${slot.w}vw`,
              "--x": `${slot.x}vw`,
              // Laid out against the opening frame's layout height; shifted by how tall it really is.
              "--y": `calc(var(--hero-h) + ${slot.y - heroVw}vw)`,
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
            className="relative overflow-hidden bg-mist"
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
                  sizes={`(min-width: 768px) ${Math.round(slot.w * 1.5)}vw, 90vw`}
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
        <p className="mt-3 flex items-baseline gap-2.5 md:mt-4">
          <span className="font-display text-base leading-none italic md:text-[clamp(0.95rem,1.15vw,1.25rem)]">
            {gallery.title}
          </span>
          {gallery.city ? (
            <span className="font-brand-sub text-[0.5625rem] leading-none font-medium tracking-[0.2em] text-ink/55 uppercase md:text-[0.625rem]">
              {gallery.city}
            </span>
          ) : null}
          <span
            aria-hidden="true"
            className="ml-auto -translate-x-1 font-brand-sub text-[0.625rem] leading-none font-medium tracking-[0.2em] uppercase opacity-0 transition-[opacity,translate] duration-500 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
          >
            {clip ? "Watch & view" : "View"} &rarr;
          </span>
        </p>
      </Link>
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
  if (galleries.length === 0) return null;
  const slots = layoutScatter(
    galleries.map((gallery) => gallery.coverRatio ?? DEFAULT_RATIO),
  );
  const heroVw = heightOf(slots[0]);
  const height = Math.max(...slots.map(bottomOf));

  return (
    <section
      aria-label="Weddings"
      className="px-4 pt-[40vw] pb-[20vw] md:px-0 md:pt-[14svh] md:pb-[6vw]"
      style={
        {
          // The opening couple fills at most 68% of the screen height.
          "--hero-h": `min(${heroVw}vw, 68svh)`,
        } as React.CSSProperties
      }
    >
      <div
        className="relative flex flex-col md:block md:h-[var(--h)]"
        style={
          {
            "--h": `calc(var(--hero-h) + ${height - heroVw}vw)`,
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
    </section>
  );
}
