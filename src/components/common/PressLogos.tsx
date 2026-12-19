"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useSiteSettings } from "@/components/layout/SiteSettingsProvider";
import { cn } from "@/lib/utils";

/**
 * The publications that have featured Fourfold, as their own wordmarks, edited in the CMS under
 * "Press logos". Each is a black-on-transparent image, shown as a plain image (never a CSS mask,
 * which browsers block from another site unless that site allows it), softened by the list's
 * opacity; `scale` balances them by eye so no single logo shouts.
 *
 * On desktop, hovering a logo that has features set in the CMS brings one up beside the cursor
 * (a photo, whole and at its own shape, or the film, playing muted) and the other logos step back.
 * A publication with several features starts on a random one and shuffles through them while the
 * cursor rests; moving to the next logo crossfades to its features.
 */

/** How long each photo holds while a logo with several features is hovered. */
const SHUFFLE_MS = 1600;

/** A random whole number below `count` (event handlers and timers only). */
const randomBelow = (count: number) => Math.floor(Math.random() * count);
export default function PressLogos({ className }: { className?: string }) {
  const { pressLogos } = useSiteSettings();
  const [active, setActive] = useState<number | null>(null);
  // Which of the hovered logo's photos is showing.
  const [frame, setFrame] = useState(0);
  // The photos are fetched once the logos come near the screen, so the first hover is instant.
  const [armed, setArmed] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const list = listRef.current;
    if (!list || armed || !matchMedia("(pointer: fine)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setArmed(true);
        observer.disconnect();
      },
      { rootMargin: "50% 0px" },
    );
    observer.observe(list);
    return () => observer.disconnect();
  }, [armed]);
  const previewRef = useRef<HTMLDivElement>(null);
  const videosRef = useRef<(HTMLVideoElement | null)[]>([]);
  const hasPreviews = pressLogos.some((logo) => logo.preview);

  // The preview trails the cursor with a soft lag, as the couples index does.
  useEffect(() => {
    const preview = previewRef.current;
    if (!preview || !hasPreviews) return;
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
      // On the right of the screen the feature opens to the cursor's left, so it never runs off.
      const box = preview.firstElementChild as HTMLElement | null;
      if (box)
        box.style.translate =
          event.clientX > window.innerWidth * 0.55
            ? "calc(-100% - 2rem) -50%"
            : "2rem -50%";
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
  }, [hasPreviews]);

  // Only the hovered logo's film plays; the rest rest at their first frame.
  useEffect(() => {
    videosRef.current.forEach((video, index) => {
      if (!video) return;
      if (index === active) video.play().catch(() => {});
      else video.pause();
    });
  }, [active]);

  // Several photos take turns, each time a different one at random.
  useEffect(() => {
    if (active === null) return;
    const count = pressLogos[active]?.preview?.photos.length ?? 0;
    if (count < 2 || pressLogos[active]?.preview?.video) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setFrame((current) => (current + 1 + randomBelow(count - 1)) % count);
    }, SHUFFLE_MS);
    return () => window.clearInterval(timer);
  }, [active, pressLogos]);

  const activate = (index: number) => {
    const photos = pressLogos[index]?.preview?.photos.length ?? 0;
    setFrame(photos > 1 ? randomBelow(photos) : 0);
    setActive(pressLogos[index]?.preview ? index : null);
  };

  const shown = active === null ? null : pressLogos[active]?.preview;
  // The box takes the shape of whatever is showing: a film as a vertical reel unless it has a still.
  const shownRatio = shown
    ? (shown.photos[shown.video ? 0 : frame]?.ratio ?? 16 / 9)
    : 1.25;

  return (
    <>
      <ul
        ref={listRef}
        onPointerLeave={() => setActive(null)}
        className={cn(
          // Two to a row on phones, four on desktop; a short last row sits centred.
          "group/press flex flex-wrap items-center justify-center gap-y-9 opacity-80 md:gap-y-12",
          className,
        )}
      >
        {pressLogos.map(({ name, src, ratio, scale }, index) => (
          <li
            key={name}
            onPointerEnter={(event) =>
              event.pointerType === "mouse" && activate(index)
            }
            className={cn(
              "flex basis-1/2 items-center justify-center px-3 transition-opacity duration-300 ease-out md:basis-1/4 md:px-[2vw]",
              // While one feature is showing, the other logos step back.
              active !== null && active !== index && "pointer-fine:opacity-35",
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- small wordmarks, already sized */}
            <img
              src={src}
              alt={name}
              loading="lazy"
              className="block h-[calc(var(--logo-h)*var(--s))] w-auto max-w-full object-contain [--logo-h:1.5rem] md:[--logo-h:2.125rem]"
              style={
                { "--s": scale, aspectRatio: `${ratio}` } as React.CSSProperties
              }
            />
          </li>
        ))}
      </ul>

      {hasPreviews ? (
        <div
          ref={previewRef}
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-30 hidden pointer-fine:block"
        >
          {/* Level with the cursor, to its right (or its left on the right half of the screen, set as it moves). */}
          <div
            className={cn(
              "relative w-[15rem] translate-x-8 -translate-y-1/2 overflow-hidden bg-ink/5 transition-[opacity,scale] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] lg:w-[17rem]",
              shown ? "scale-100 opacity-100" : "scale-90 opacity-0",
            )}
            // Every feature at its own shape, never trimmed.
            style={{ aspectRatio: `1 / ${shownRatio}` }}
          >
            {pressLogos.map(({ name, preview }, index) =>
              preview && armed ? (
                <div
                  key={name}
                  className={cn(
                    "absolute inset-0 transition-opacity duration-500 ease-out",
                    active === index ? "opacity-100" : "opacity-0",
                  )}
                >
                  {preview.photos.map((photo, photoIndex) => (
                    <Image
                      key={photo.src}
                      src={photo.src}
                      alt=""
                      fill
                      quality={90}
                      sizes="320px"
                      loading="eager"
                      className={cn(
                        "object-cover transition-opacity duration-500 ease-out",
                        photoIndex === (preview.video ? 0 : frame) ||
                          (active !== index && photoIndex === 0)
                          ? "opacity-100"
                          : "opacity-0",
                      )}
                    />
                  ))}
                  {preview.video ? (
                    <video
                      ref={(element) => {
                        videosRef.current[index] = element;
                      }}
                      src={preview.video}
                      muted
                      loop
                      playsInline
                      preload="none"
                      className="absolute inset-0 size-full object-cover"
                    />
                  ) : null}
                </div>
              ) : null,
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
