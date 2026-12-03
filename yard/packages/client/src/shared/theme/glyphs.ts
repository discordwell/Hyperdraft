// Skin A's glyph tables (SPEC §9.5): SVG path data on a 24 by 24 grid, drawn as
// 2 px strokes in the current colour. One table per skin; faces, lead hints,
// step text and the clip all use these. Paths are first drafts for the art
// pass to refine; each is a distinct silhouette so no two read alike.

import type { CardSymbol, StatusId } from "@yard/core";

export type GlyphPath = { readonly d: string; readonly fill?: boolean };

export const symbolGlyphs: { readonly [S in CardSymbol]: GlyphPath } = {
  // An angled heel and toe.
  boot: { d: "M7 3h6v9l6 3v4H5v-5l2-1z M5 19h14" },
  // A circle with an offset handle.
  lens: { d: "M10 4a6 6 0 1 0 0.01 0z M14.5 14.5l6 6" },
  // Two meeting curves.
  lips: { d: "M3 12c3-4 6-4 9-2c3-2 6-2 9 2c-3 5-15 5-18 0z M3 12h18" },
  // A ring and a toothed shaft.
  key: { d: "M7 8a4 4 0 1 0 0.01 0z M11 12h10 M17 12v4 M20 12v3" },
  // A spine and two pages.
  book: { d: "M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1c3-2 6-2 9-1V5c-3-1-6-1-9 1z M12 6v14" },
  // An open diamond with four ticks.
  wild: { d: "M12 5l7 7l-7 7l-7-7z M12 1v2 M12 21v2 M1 12h2 M21 12h2" },
};

export const statusGlyphs: { readonly [S in StatusId]: GlyphPath } = {
  // A taped fist.
  grit: { d: "M6 10h12v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z M6 10V7h3v3 M9 7h3v3 M12 7h3v3 M15 7h3v3 M6 14h12" },
  // An open coat.
  exposed: { d: "M8 3l4 4l4-4l4 3v15h-6l-2-8l-2 8H4V6z" },
  // Tremor lines.
  shaken: { d: "M3 8l3-2l3 2l3-2l3 2l3-2l3 2 M3 13l3-2l3 2l3-2l3 2l3-2l3 2 M3 18l3-2l3 2l3-2l3 2l3-2l3 2" },
  // A drop.
  bleeding: { d: "M12 3c3 5 6 8 6 12a6 6 0 0 1-12 0c0-4 3-7 6-12z" },
};

export type IntentGlyph = "attack" | "block" | "buff" | "debuff" | "summon" | "flee" | "junk" | "rewrite" | "advance" | "hesitate" | "hidden";

export const intentGlyphs: { readonly [I in IntentGlyph]: GlyphPath } = {
  attack: { d: "M5 9h11v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z M5 9V6h3v3 M8 6h3v3 M11 6h3v3 M16 11h3v4h-3" },
  block: { d: "M2 15c4-3 16-3 20 0 M6 14V9a6 6 0 0 1 12 0v5" },
  buff: { d: "M12 4v16 M6 10l6-6l6 6" },
  debuff: { d: "M12 4v16 M6 14l6 6l6-6" },
  summon: { d: "M12 3v6 M9 6h6 M6 21v-4a6 6 0 0 1 12 0v4z" },
  flee: { d: "M4 12h14 M13 7l5 5l-5 5 M20 5v14" },
  junk: { d: "M5 5l14 14 M19 5L5 19 M4 4h16v16H4z" },
  rewrite: { d: "M4 20l4-1l11-11l-3-3L5 16z M14 7l3 3" },
  advance: { d: "M4 6h4v4H4z M10 6h4v4h-4z M16 6h4v4h-4z M4 14h16" },
  hesitate: { d: "M8 5v14 M16 5v14" },
  hidden: { d: "M9 9a3 3 0 1 1 4 3c-1 1-1 2-1 3 M12 18v1" },
};

export type UiGlyph = "energy" | "block" | "drunk" | "gold" | "hp" | "heat" | "clip" | "lamp" | "clock";

export const uiGlyphs: { readonly [U in UiGlyph]: GlyphPath } = {
  // A struck match.
  energy: { d: "M6 20L16 8 M16 8c1-3 4-4 4-1c0 3-2 4-4 1z" },
  // A hat brim.
  block: { d: "M2 16c4-2 16-2 20 0 M7 15V9c0-3 10-3 10 0v6" },
  // A glass.
  drunk: { d: "M6 4h12l-2 16H8z M7 10h10" },
  // A coin.
  gold: { d: "M12 3a9 9 0 1 0 0.01 0z M12 7v10 M9 9h5a2 2 0 0 1 0 4h-4a2 2 0 0 0 0 4h5" },
  // A pulse line.
  hp: { d: "M2 12h5l2-5l3 10l3-8l2 3h5" },
  // A fuse.
  heat: { d: "M4 20c4 0 4-6 8-6s4-6 8-6 M18 4l2 2l2-2" },
  // A paper clip.
  clip: { d: "M8 6v10a4 4 0 0 0 8 0V5a3 3 0 0 0-6 0v10a1 1 0 0 0 2 0V7" },
  // A hanging lamp.
  lamp: { d: "M12 2v5 M6 14a6 6 0 0 1 12 0z M10 17h4" },
  // A clock.
  clock: { d: "M12 3a9 9 0 1 0 0.01 0z M12 7v5l3 3" },
};
