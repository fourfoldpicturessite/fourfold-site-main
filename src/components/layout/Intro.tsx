"use client";

import { useEffect } from "react";

/** The name holds alone on the paper at least this long on a first visit. */
const MIN_LOAD_MS = 900;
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
  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.intro === "done") return;

    const seen = sessionStorage.getItem(SEEN_KEY) !== null;

    let loaded = seen;
    let hold = 0;
    let play = 0;
    let settle = 0;
    const start = performance.now();

    const markLoaded = () => {
      document.fonts.ready.then(() => {
        loaded = true;
      });
    };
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
      if ((loaded && elapsed >= minimum) || elapsed >= MAX_LOAD_MS) reveal();
      else hold = window.setTimeout(wait, 60);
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
    />
  );
}
