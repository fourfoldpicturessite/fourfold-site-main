/**
 * Colours for the full-screen menu, tried live via the swatches inside the menu so Gaurav can
 * pick one. The first is the site's original ink; the rest are the same palettes as the GKP site.
 */
export type Palette = {
  id: string;
  name: string;
  /** Panel background */
  bg: string;
  /** Words on the panel */
  text: string;
  /** Small highlights, e.g. the booking line */
  accent: string;
};

export const PALETTES: readonly Palette[] = [
  { id: "ink", name: "Ink (original)", bg: "#050404", text: "#FAF8F5", accent: "#CDB89C" },
  // Light: rose pastels and warm creams.
  { id: "rosewood-mist", name: "Rosewood Mist", bg: "#EADAD6", text: "#4A2E2E", accent: "#8E5A55" },
  { id: "blush", name: "Blush", bg: "#F0DFD8", text: "#3A2622", accent: "#9A5F52" },
  { id: "rosewood-blush", name: "Rosewood Blush", bg: "#D4B4AE", text: "#3A2424", accent: "#7A4A45" },
  { id: "dusty-rosewood", name: "Dusty Rosewood", bg: "#A9827D", text: "#2A1919", accent: "#F4E4DA" },
  { id: "clay-pink", name: "Clay Pink", bg: "#B8857A", text: "#2E1A16", accent: "#FBEDE6" },
  { id: "apricot-cream", name: "Apricot Cream", bg: "#F5E2D0", text: "#3D2818", accent: "#B06E3E" },
  { id: "champagne", name: "Champagne", bg: "#EFE3CC", text: "#3A2E1E", accent: "#9A7A44" },
  { id: "ivory", name: "Ivory", bg: "#F3EFE7", text: "#161412", accent: "#8C6A46" },
  { id: "sandstone", name: "Sandstone", bg: "#D9CAB3", text: "#3B2A1E", accent: "#8A5A3B" },
  // Dark, in tones of rose.
  { id: "antique-rosewood", name: "Antique Rosewood", bg: "#7A5250", text: "#F5E9E2", accent: "#E8C9B4" },
  { id: "deep-rosewood", name: "Deep Rosewood", bg: "#4A2C2D", text: "#F1E4DD", accent: "#D8B49C" },
];

export const PALETTE_STORAGE_KEY = "fourfold-menu-palette";

export function applyPalette(palette: Palette) {
  const style = document.documentElement.style;
  style.setProperty("--menu-bg", palette.bg);
  style.setProperty("--menu-text", palette.text);
  style.setProperty("--menu-accent", palette.accent);
}

/** Page backgrounds, tried live from the menu: white (the original) and warm premium papers. */
export type PageBackground = { id: string; name: string; bg: string };

export const PAGE_BACKGROUNDS: readonly PageBackground[] = [
  { id: "white", name: "White (original)", bg: "#FFFFFF" },
  { id: "porcelain", name: "Porcelain", bg: "#FAF8F5" },
  { id: "ivory-paper", name: "Ivory Paper", bg: "#F6F2EC" },
  { id: "bone", name: "Bone", bg: "#F1ECE3" },
  { id: "linen", name: "Linen", bg: "#F0E9E0" },
  { id: "parchment", name: "Parchment", bg: "#F2EBDD" },
  { id: "champagne", name: "Champagne", bg: "#F3EAD9" },
  { id: "blush-paper", name: "Blush Paper", bg: "#F5EAE6" },
  { id: "rosewood-mist", name: "Rosewood Mist", bg: "#EADAD6" },
  { id: "mist", name: "Mist", bg: "#F0ECE6" },
];

export const PAGE_BACKGROUND_STORAGE_KEY = "fourfold-page-background";

export function applyPageBackground(background: PageBackground) {
  document.documentElement.style.setProperty("--page-bg", background.bg);
}
