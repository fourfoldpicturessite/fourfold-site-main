"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { GALLERIES, SITE_SHORT_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

const PHOTO_COUNT = 6;
const HOLD_MS = 5000;

/**
 * Sized to the row: Abril Fatface "Fourfold" is ~4.075em wide at 0.01em tracking (measured), so
 * the font size is the free width over 4.1, edge to edge inside the page gutters.
 */
const WORDMARK_SIZE =
  "text-[calc((100vw-1.5rem)/4.1)] md:text-[calc((100vw-2.5rem)/4.1)]";

function pickCovers() {
  const covers = GALLERIES.map((gallery) => gallery.cover);
  for (let index = covers.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [covers[index], covers[swap]] = [covers[swap], covers[index]];
  }
  return covers.slice(0, PHOTO_COUNT);
}

/**
 * The studio name as a window onto the portfolio: the photos only show through the letters, on
 * whichever footer colour is active (blend rules under [data-wordmark] in globals.css).
 */
export default function FooterWordmark() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [covers, setCovers] = useState<string[]>([]);
  const [active, setActive] = useState(0);
  /** Highest index mounted so far; photos load ahead of the one on show. */
  const [loaded, setLoaded] = useState(1);
  const [onScreen, setOnScreen] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    // Choose and start fetching the photos while the visitor is still a couple of screens above,
    // so they are already in the letters when the name scrolls into view.
    const approach = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setCovers((current) => (current.length ? current : pickCovers()));
        approach.disconnect();
      },
      { rootMargin: "0px 0px 200% 0px" },
    );
    const observer = new IntersectionObserver(
      ([entry]) => {
        setOnScreen(entry.isIntersecting);
        if (entry.intersectionRatio >= 0.4) root.dataset.inview = "";
      },
      { threshold: [0, 0.4] },
    );
    approach.observe(root);
    observer.observe(root);
    return () => {
      approach.disconnect();
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!onScreen || covers.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setActive((current) => {
        const next = (current + 1) % covers.length;
        setLoaded((count) => Math.max(count, next + 1));
        return next;
      });
    }, HOLD_MS);
    return () => window.clearInterval(timer);
  }, [onScreen, covers.length]);

  const previous = (active - 1 + covers.length) % covers.length;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-wordmark
      className="relative isolate mt-20 overflow-hidden md:mt-28"
    >
      {/* The outgoing photo stays opaque beneath the incoming one, so the letters never wash out mid-fade. */}
      {/* Inset so a sub-pixel sliver of photo can't peek past the white plate's edge while scaling. */}
      <div className="absolute inset-1 overflow-hidden [filter:brightness(0.62)_contrast(1.08)]">
        {covers.slice(0, loaded + 2).map((src, index) => (
          <Image
            key={src}
            src={src}
            alt=""
            fill
            // Fetched as soon as they are chosen, not when the browser judges them near.
            loading="eager"
            quality={90}
            sizes="(min-width: 768px) 70vw, 100vw"
            data-active={index === active ? "" : undefined}
            data-previous={index === previous ? "" : undefined}
            className="z-0 scale-110 object-cover opacity-0 transition-[opacity,scale] duration-[2800ms,9000ms] ease-[cubic-bezier(0.45,0,0.55,1)] data-active:z-[2] data-active:scale-100 data-active:opacity-100 data-previous:z-[1] data-previous:scale-100 data-previous:opacity-100"
          />
        ))}
      </div>
      <p
        data-wordmark-plate
        className={cn(
          WORDMARK_SIZE,
          "relative overflow-hidden pl-3 font-brand leading-none font-normal tracking-[0.01em] whitespace-nowrap md:pl-5",
        )}
      >
        {Array.from(SITE_SHORT_NAME).map((letter, index) => (
          <span
            key={index}
            data-footer-letter
            // Room around each letter so Safari never clips a glyph (the hook of the "f") while
            // it rises; the negative margins keep the spacing and the line exactly as they were.
            className="-mx-[0.2em] -mt-[0.15em] inline-block px-[0.2em] pt-[0.15em] pb-[0.08em]"
            style={{ "--i": index } as React.CSSProperties}
          >
            {letter === " " ? "\u00a0" : letter}
          </span>
        ))}
      </p>
    </div>
  );
}
