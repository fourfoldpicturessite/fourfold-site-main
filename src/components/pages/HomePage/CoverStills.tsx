"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { coverPool, type Gallery, coverPosition } from "@/lib/constants";
import { cn } from "@/lib/utils";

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
export default function CoverStills({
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
              "object-cover",
              i === turn.shown
                ? "z-[2] opacity-100 transition-opacity ease-[cubic-bezier(0.33,1,0.68,1)]"
                : i === turn.previous
                  ? "z-[1] opacity-100"
                  : "z-0 opacity-0",
            )}
            style={{
              transitionDuration: `${FADE_MS}ms`,
              objectPosition: coverPosition(gallery, src),
            }}
          />
        ) : null,
      )}
    </div>
  );
}
