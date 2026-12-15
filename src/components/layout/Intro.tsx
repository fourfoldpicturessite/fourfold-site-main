"use client";

import { useEffect, useRef } from "react";
import { SITE_SHORT_NAME } from "@/lib/constants";

/** The centred mark's letters, each developing in turn. */
function MarkLetters({ text, offset = 0 }: { text: string; offset?: number }) {
  return Array.from(text).map((letter, index) => (
    <span
      key={index}
      data-mark-letter
      // Room for glyphs that reach past their box, so the animation doesn't clip them.
      className="-mx-[0.2em] inline-block px-[0.2em]"
      style={{ "--i": offset + index } as React.CSSProperties}
    >
      {letter}
    </span>
  ));
}

/** On inner pages the paper holds until the centred mark has developed. */
const MIN_LOAD_MS = 1900;
/** On the home page the opening holds until every letter of Fourfold / PICTURES has developed. */
const DEVELOP_HOLD_MS = 2400;
/** Hard ceiling so a slow asset can never trap visitors behind the intro. */
const MAX_LOAD_MS = 3500;
/** How long the overlay holds while photos start rising behind it. */
const REVEAL_MS = 900;
/** Time for the brand and chrome to settle after the overlay clears. */
const SETTLE_MS = 1700;
/** Later visits in the same session skip the hold and go straight to the reveal. */
const SEEN_KEY = "ff-intro-seen";

/**
 * Gives each on-screen grid photo a random entrance slot so they rise in a different order every
 * load. Off-screen photos all take the first slot, so the stagger stays short however long the grid grows.
 */
function shuffleRiseOrder() {
  const tiles = Array.from(
    document.querySelectorAll<HTMLElement>("[data-intro-rise]"),
  );
  const onScreen = tiles.filter((tile) => {
    const { top, bottom } = tile.parentElement!.getBoundingClientRect();
    return bottom > 0 && top < window.innerHeight;
  });
  const slots = onScreen.map((_, index) => index);
  for (let index = slots.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [slots[index], slots[swap]] = [slots[swap], slots[index]];
  }
  tiles.forEach((tile) => tile.style.setProperty("--i", "0"));
  onScreen.forEach((tile, index) =>
    tile.style.setProperty("--i", String(slots[index])),
  );
}

/**
 * Opening: the name alone on the paper, held only until the fonts and first photographs are in
 * (never past a short ceiling), then the overlay lifts as the first covers rise and the name
 * settles into its corner. A visitor who has already seen it this session gets the reveal alone.
 */
export default function Intro() {
  const counterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.intro === "done") return;
    const counterBox = counterRef.current;
    const counter = counterBox?.querySelector<HTMLElement>("[data-count]");
    // The number and the hairline under it move together.
    const show = (value: number) => {
      if (!counter || !counterBox) return;
      counter.textContent = String(value);
      counterBox.style.setProperty("--p", String(value / 100));
    };

    const seen = sessionStorage.getItem(SEEN_KEY) !== null;

    let loaded = seen;
    let hold = 0;
    let play = 0;
    let settle = 0;
    const start = performance.now();

    let fontsIn = false;
    document.fonts.ready.then(() => {
      fontsIn = true;
    });
    const markLoaded = () => {
      document.fonts.ready.then(() => {
        loaded = true;
      });
    };

    // The counter: real progress (fonts, then the first photographs: every image not held back
    // to load lazily), eased so it climbs smoothly and never runs backwards. It only reads whether
    // those images have finished: no layout measuring, so the opening animation stays smooth.
    let shown = 0;
    let last = -1;
    const progress = () => {
      if (loaded) return 1;
      const first = document.querySelectorAll<HTMLImageElement>(
        'img:not([loading="lazy"])',
      );
      let ready = 0;
      first.forEach((image) => {
        if (image.complete) ready += 1;
      });
      const photos = first.length ? ready / first.length : 0;
      return Math.min(0.95, (fontsIn ? 0.15 : 0) + photos * 0.8);
    };
    /** The count completes in this share of the hold, then rests, so nothing moves on the page
     * while the letters glide into their corners. */
    const COUNT_SHARE = 0.7;
    const tick = (elapsed: number, minimum: number) => {
      if (last === 100) return;
      const pace = minimum ? Math.min(1, elapsed / (minimum * COUNT_SHARE)) : 1;
      shown = Math.max(
        shown,
        shown + (Math.min(progress(), pace) - shown) * 0.35,
      );
      if (shown > 0.97 && progress() >= 1 && pace >= 1) shown = 1;
      const value = Math.round(shown * 100);
      if (counter && value !== last) {
        show(value);
        last = value;
      }
    };
    if (counterBox && !seen) counterBox.dataset.on = "";
    if (!seen) {
      if (document.readyState === "complete") markLoaded();
      else window.addEventListener("load", markLoaded, { once: true });
    }

    const reveal = () => {
      // Marked only once the opening actually plays, so a re-run effect can't skip it.
      sessionStorage.setItem(SEEN_KEY, "");
      shuffleRiseOrder();
      root.dataset.intro = "reveal";
      play = window.setTimeout(() => {
        root.dataset.intro = "play";
      }, REVEAL_MS);
      settle = window.setTimeout(() => {
        root.dataset.intro = "done";
      }, REVEAL_MS + SETTLE_MS);
    };

    const wait = () => {
      const elapsed = performance.now() - start;
      const develops = root.dataset.brand === "spread";
      const minimum = seen ? 0 : develops ? DEVELOP_HOLD_MS : MIN_LOAD_MS;
      // The opening lifts exactly when it always has; the counter simply lands on 100 then.
      if (seen || (loaded && elapsed >= minimum) || elapsed >= MAX_LOAD_MS) {
        if (last !== 100) show(100);
        reveal();
      } else {
        tick(elapsed, minimum);
        hold = window.setTimeout(wait, 60);
      }
    };
    wait();

    return () => {
      window.clearTimeout(hold);
      window.clearTimeout(play);
      window.clearTimeout(settle);
      window.removeEventListener("load", markLoaded);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="intro-overlay fixed inset-0 z-40 bg-canvas"
    >
      {/* How much has loaded, at the foot of the paper in the same capitals as MENU and INQUIRE,
          with a hairline filling beneath it (first visit only). */}
      <div
        ref={counterRef}
        className="absolute inset-x-0 bottom-[max(1.75rem,5svh)] hidden flex-col items-center [contain:layout_paint] data-on:flex"
        style={{ "--p": 0 } as React.CSSProperties}
      >
        <p className="font-brand-sub text-xs leading-none font-medium tracking-[0.22em] text-ink tabular-nums md:text-[0.9375rem]">
          {/* A fixed width, so the % never shifts as the number grows. */}
          <span data-count className="inline-block w-[4.2ch] text-right">
            0
          </span>
          %
        </p>
        <span className="mt-3 block h-px w-16 bg-ink/15 md:mt-4 md:w-24">
          <span className="block h-full origin-left scale-x-[var(--p)] bg-ink" />
        </span>
      </div>
      {/* Inner pages: the stacked logo, developing in the centre (hidden on the home page). */}
      <div className="intro-mark absolute inset-0 items-center justify-center text-ink">
        <div className="flex flex-col items-center">
          <span className="relative inline-block">
            <span
              data-mark-feather
              className="absolute right-[-8%] bottom-[70%] aspect-[1024/682] w-[36%] bg-current [mask-image:url(/images/brand/feather.png)] [mask-size:contain] [mask-position:center] [mask-repeat:no-repeat]"
            />
            <span className="font-brand text-[clamp(3rem,10vw,7.5rem)] leading-none whitespace-nowrap">
              <MarkLetters text={SITE_SHORT_NAME} />
            </span>
          </span>
          <span className="mt-[0.4em] -mr-[0.4em] font-brand-sub text-[clamp(0.6875rem,1.5vw,1.125rem)] leading-none font-medium tracking-[0.4em] uppercase">
            <MarkLetters text="Pictures" offset={SITE_SHORT_NAME.length} />
          </span>
        </div>
      </div>
    </div>
  );
}
