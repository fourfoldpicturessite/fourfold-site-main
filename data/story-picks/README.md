# Story picks

The photographs chosen for each couple's story page, in story order, ready to upload to Sanity.

- One file per couple, named by the couple's slug (as in `src/lib/constants.ts`).
- `photos[].file` is relative to the assets folder (`~/Downloads/fourfold Assets`).
- `width` / `height` are the original pixel sizes.
- Order is the order on the page: usually the place and details first, then each event in turn
  (haldi, mehndi, sangeet, ceremony, reception). Gaurav can reorder in the CMS.

On upload, each photo is cropped from the bottom only to remove the Fourfold mark (never the
faces), kept at full quality, and the CMS caps a couple's story at 80 photos.
