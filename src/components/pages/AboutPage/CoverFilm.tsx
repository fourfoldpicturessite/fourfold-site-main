"use client";

import { useEffect, useRef, useState } from "react";
import { useReveal } from "@/lib/useReveal";
import { cn } from "@/lib/utils";

/**
 * A cover story's film, playing in place of its cover: muted and looping while it is on screen,
 * paused once it scrolls away, so it only downloads when someone reaches it. It develops in from
 * a pale blur like the press covers. Sound starts off; the small label shows its state and
 * switches it.
 */
export default function CoverFilm({
  src,
  poster,
  label,
  className,
}: {
  src: string;
  poster?: string;
  /** What the film shows, for screen readers. */
  label: string;
  className?: string;
}) {
  const [revealRef, inView] = useReveal<HTMLDivElement>(0.15);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  // Plays only while at least a third of it is on screen.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.33 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !muted;
    setMuted(!muted);
    if (video.paused) video.play().catch(() => {});
  };

  return (
    <div ref={revealRef} className={cn("relative", className)}>
      <div
        className={cn(
          "relative size-full overflow-hidden bg-[#101010] transition-[filter,opacity] duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          inView
            ? "opacity-100 [filter:blur(0px)_brightness(1)_saturate(1)_contrast(1)]"
            : "opacity-70 [filter:blur(16px)_brightness(1.8)_saturate(0.1)_contrast(0.75)]",
        )}
      >
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          preload="none"
          aria-label={label}
          className="absolute inset-0 size-full object-cover"
        />
      </div>
      <button
        type="button"
        onClick={toggleSound}
        aria-pressed={!muted}
        aria-label={muted ? "Turn the sound on" : "Turn the sound off"}
        className="absolute right-3 bottom-3 cursor-pointer rounded-full bg-[#101010]/45 px-3 py-2 font-brand-sub text-[0.625rem] leading-none font-medium tracking-[0.22em] text-white uppercase backdrop-blur-sm transition-colors hover:bg-[#101010]/70"
      >
        {muted ? "Sound off" : "Sound on"}
      </button>
    </div>
  );
}
