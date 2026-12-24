// Skin A's glyph tables (SPEC §9.5): SVG path data on a 24 by 24 grid, drawn as
// 2 px strokes in the current colour. One table per skin; faces, lead hints,
// step text and the clip all use these. Paths are first drafts for the art
// pass to refine; each is a distinct silhouette so no two read alike.

import type { CardSymbol } from "@yard/core";

/**
 * `d` is stroked at 2 px. `solid`, when set, is what the UI draws instead: a
 * filled shape with the even-odd rule and no stroke, so a glyph can be a cut
 * silhouette (a hole is a subpath inside another) that stays crisp at 14 px.
 * `d` stays the line drawing that code-drawn art (draw/motif.ts) strokes.
 */
export type GlyphPath = { readonly d: string; readonly fill?: boolean; readonly solid?: string };

// The card symbols as cut silhouettes, drawn for 14 to 24 px. Each has a
// different outline, so they read apart without colour: one spot colour is all
// skin A allows.
//
// owner 2026-12-02, BRIEF §1.4: the symbols are a boot (brute strength), a
// magnifying glass (investigation), lips (talking to people), a key (gaining
// access) and a book (knowledge).
export const symbolGlyphs: { readonly [S in CardSymbol]: GlyphPath } = {
  // A work boot facing right: shaft, vamp sloping to the toe, a separate slab sole.
  boot: { d: "M7 3h6v9l6 3v4H5v-5l2-1z M5 19h14", solid: "M5.5 2H13v9.1l5.7 2.3c1.7.7 2.8 1.9 2.8 3.4V18H5.5z M4 19.6h18.5V22H4z" },
  // A magnifying glass: a thick ring and a heavy handle.
  lens: { d: "M10 4a6 6 0 1 0 0.01 0z M14.5 14.5l6 6", solid: "M9.5 1.8a7.7 7.7 0 1 0 0 15.4a7.7 7.7 0 1 0 0-15.4z M9.5 4.6a4.9 4.9 0 1 1 0 9.8a4.9 4.9 0 1 1 0-9.8z M14.4 16.4l2-2l6.3 6.3l-2 2z" },
  // Lips: a bowed upper lip and a full lower lip, parted by the mouth line.
  lips: {
    d: "M3 12c3-4 6-4 9-2c3-2 6-2 9 2c-3 5-15 5-18 0z M3 12h18",
    solid:
      "M1.5 11.4C4.2 7.9 6.8 6.4 9.3 7.2c1.2.4 2 1.1 2.7 1.8c.7-.7 1.5-1.4 2.7-1.8c2.5-.8 5.1.7 7.8 4.2c-4-.9-7-.6-10.5.2c-3.5-.8-6.5-1.1-10.5-.2z M1.5 12.7c4-.6 7-.2 10.5.4c3.5-.6 6.5-1 10.5-.4c-2.6 4.6-6.6 6.3-10.5 6.3s-7.9-1.7-10.5-6.3z",
  },
  // A skeleton key: a ring bow, a shaft, two bit teeth hanging from its end.
  key: { d: "M7 8a4 4 0 1 0 0.01 0z M11 12h10 M17 12v4 M20 12v3", solid: "M6 7.2a4.8 4.8 0 1 0 0 9.6a4.8 4.8 0 1 0 0-9.6z M6 9.9a2.1 2.1 0 1 1 0 4.2a2.1 2.1 0 1 1 0-4.2z M11.1 10.6H23v2.8H11.1z M16.4 13.4h2.3v4.4h-2.3z M20.4 13.4H23v3.1h-2.6z" },
  // An open book: two pages fanned from a split spine.
  book: { d: "M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1c3-2 6-2 9-1V5c-3-1-6-1-9 1z M12 6v14", solid: "M11.1 6.4C8.9 4.8 5.6 4.2 1.5 4.9v14.4c4.1-.6 7.4 0 9.6 1.5z M12.9 6.4c2.2-1.6 5.5-2.2 9.6-1.5v14.4c-4.1-.6-7.4 0-9.6 1.5z" },
  // The joker, the card that stands for any other: his cap, a bell on each point, and his face under it.
  wild: {
    d: "M5.6 14.6C5.6 10.2 5 7.6 3 7.8C3.8 3.2 9 2.2 12 7.2C15 2.2 20.2 3.2 21 7.8C19 7.6 18.4 10.2 18.4 14.6z M6 17h12c0 3.6-2.4 5.8-6 5.8S6 20.6 6 17z",
    solid:
      "M5.6 14.6C5.6 10.2 5 7.6 3 7.8C3.8 3.2 9 2.2 12 7.2C15 2.2 20.2 3.2 21 7.8C19 7.6 18.4 10.2 18.4 14.6z M2.7 8.4a1.9 1.9 0 1 0 0 3.8a1.9 1.9 0 1 0 0-3.8z M21.3 8.4a1.9 1.9 0 1 0 0 3.8a1.9 1.9 0 1 0 0-3.8z M6 16h12c0 4.4-2.4 6.8-6 6.8S6 20.4 6 16z M9.2 16.7a.9.9 0 1 0 0 1.8a.9.9 0 1 0 0-1.8z M14.8 16.7a.9.9 0 1 0 0 1.8a.9.9 0 1 0 0-1.8z M8.8 19.2c1.8 1 4.6 1 6.4 0c-.4 1.7-1.6 2.5-3.2 2.5s-2.8-.8-3.2-2.5z",
  },
};

export type UiGlyph = "energy" | "drunk" | "gold" | "hp" | "clip" | "lamp";

export const uiGlyphs: { readonly [U in UiGlyph]: GlyphPath } = {
  // A struck match.
  energy: { d: "M6 20L16 8 M16 8c1-3 4-4 4-1c0 3-2 4-4 1z" },
  // A glass.
  drunk: { d: "M6 4h12l-2 16H8z M7 10h10" },
  // A coin.
  gold: { d: "M12 3a9 9 0 1 0 0.01 0z M12 7v10 M9 9h5a2 2 0 0 1 0 4h-4a2 2 0 0 0 0 4h5" },
  // A pulse line.
  hp: { d: "M2 12h5l2-5l3 10l3-8l2 3h5" },
  // A paper clip.
  clip: { d: "M8 6v10a4 4 0 0 0 8 0V5a3 3 0 0 0-6 0v10a1 1 0 0 0 2 0V7" },
  // A hanging lamp.
  lamp: { d: "M12 2v5 M6 14a6 6 0 0 1 12 0z M10 17h4" },
};
