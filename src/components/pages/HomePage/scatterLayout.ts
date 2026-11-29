/** Layout for the home page's scattered couples; plain data so the server page can read it too. */

/**
 * Desktop placement for one couple, in vw from the section's top-left. `ratio` is the frame's
 * height ÷ width; `depth` sets how far the frame drifts against the scroll (small frames move more,
 * so they read as closer). Frames stop at 93vw so the fixed corner labels stay clear.
 */
export type Slot = {
  x: number;
  y: number;
  w: number;
  ratio: number;
  depth: number;
};

/**
 * A steady three-beat rhythm, as on gregfinck.com: a medium frame in the centre, a large one to one
 * side, a small one to the other, then the same beat mirrored. Three sizes only: small 24vw,
 * medium 30vw, large 40vw.
 */
const PATTERN: readonly { x: number; w: number }[] = [
  { x: 35, w: 30 },
  { x: 53, w: 40 },
  { x: 4, w: 24 },
  { x: 35, w: 30 },
  { x: 4, w: 40 },
  { x: 65, w: 24 },
];

const DEPTH: Record<number, number> = { 24: 5, 30: 3, 40: 2 };

/** Each couple starts at least this far below the one before it. */
const STEP_VW = 34;
/** Clear space under any frame before the next frame in the same column. */
const GAP_VW = 8;
/** Room for the caption under each frame. */
export const CAPTION_VW = 5;
/** Frames this close side by side count as sharing a column. */
const COLUMN_MARGIN_VW = 2;

export const DEFAULT_RATIO = 4 / 3;

export const heightOf = ({ w, ratio }: Slot) => w * ratio;
export const bottomOf = (slot: Slot) => slot.y + heightOf(slot) + CAPTION_VW;

/**
 * Places every couple down the page. Positions follow the rhythm; heights come from each photo's
 * real shape, so a tall uncropped photo pushes the frames under it down rather than overlapping.
 */
export function layoutScatter(ratios: readonly number[]): Slot[] {
  const slots: Slot[] = [];
  ratios.forEach((ratio, index) => {
    const { x, w } = PATTERN[index % PATTERN.length];
    let y = index === 0 ? 0 : slots[index - 1].y + STEP_VW;
    for (const other of slots) {
      const sharesColumn =
        x < other.x + other.w + COLUMN_MARGIN_VW &&
        other.x < x + w + COLUMN_MARGIN_VW;
      if (sharesColumn) y = Math.max(y, bottomOf(other) + GAP_VW);
    }
    slots.push({ x, y, w, ratio, depth: DEPTH[w] });
  });
  return slots;
}

/**
 * Phones: an editorial rhythm rather than a plain zigzag. A full-width frame opens each beat, then
 * a pair of smaller frames steps from one side to the other; the next beat mirrors the pair.
 */
export const MOBILE = [
  { w: 100, right: false },
  { w: 62, right: false },
  { w: 54, right: true },
  { w: 100, right: false },
  { w: 54, right: false },
  { w: 66, right: true },
] as const;
