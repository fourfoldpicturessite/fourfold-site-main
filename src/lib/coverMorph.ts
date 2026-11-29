/** Safety net: the flag never outlives a navigation that stalls or is abandoned. */
const MAX_WAIT_MS = 8000;
/** Time the arrived gallery gives the morph to finish before its own entrance rules return. */
const SETTLE_MS = 1300;

let safety = 0;

/**
 * Called when a couple's cover is clicked. While html[data-cover-morph] is set, the gallery's
 * opening cover skips its own wipe-in (globals.css) so the shared view transition can carry the
 * home-page frame straight into it, however long the gallery takes to arrive.
 */
export function markCoverMorph() {
  const root = document.documentElement;
  root.dataset.coverMorph = "";
  window.clearTimeout(safety);
  safety = window.setTimeout(() => {
    delete root.dataset.coverMorph;
  }, MAX_WAIT_MS);
}

/** Called by the gallery once it has mounted: lets the morph land, then clears the flag. */
export function settleCoverMorph() {
  const root = document.documentElement;
  if (root.dataset.coverMorph === undefined) return () => {};
  const id = window.setTimeout(() => {
    delete root.dataset.coverMorph;
    window.clearTimeout(safety);
  }, SETTLE_MS);
  return () => window.clearTimeout(id);
}

export const coverTransitionName = (slug: string) => `cover-${slug}`;
