import { useEffect } from "react";

/**
 * Calls `onProgress` with how far `ref` has travelled through the viewport: 0 as its top enters
 * from the bottom, 1 as its bottom leaves at the top. Runs once per frame at most and never
 * re-renders, so callers write styles straight onto their elements.
 */
export function useScrollProgress(
  ref: React.RefObject<HTMLElement | null>,
  onProgress: (progress: number) => void,
) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let frame = 0;
    // Only elements on or near the screen are measured: measuring every one on every frame forces
    // a fresh layout per element and makes long pages stutter.
    let near = false;
    const update = () => {
      frame = 0;
      const { top, height } = element.getBoundingClientRect();
      const travel = window.innerHeight + height;
      onProgress(Math.min(Math.max((window.innerHeight - top) / travel, 0), 1));
    };
    const schedule = () => {
      if (near && !frame) frame = requestAnimationFrame(update);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        // One last update on the way out, so it rests at its edge position.
        if (!frame) frame = requestAnimationFrame(update);
      },
      { rootMargin: "25% 0px" },
    );
    observer.observe(element);
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ref, onProgress]);
}
