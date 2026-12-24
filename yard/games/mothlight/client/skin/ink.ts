// The game's inks: the page's (client/skin.tsx) and its wiki's (wiki/look.ts). `lamp` is the only warm one, so what is warm
// is what is lit, or what the hand may take next.

export const INK = {
  /** The night itself: behind every page, and the dark words are drawn in on paper. */
  night: "#071226",
  slate: "#0f2540",
  stone: "#234463",
  /** Moonlight on an edge: rules, frames, and words that are not the point. */
  mist: "#9cbfd2",
  /** Words on the night. */
  paper: "#f3f0e4",
  /** A card's own paper, a little warmer. */
  card: "#f8f2e1",
  ink: "#132033",
  lamp: "#ffcf78",
  red: "#c8495a",
  sea: "#59e1bc",
  violet: "#e78fce",
  blue: "#2f7fb8",
  gold: "#c8922a",
  dusk: "#33506e",
  depth: "#1a3048",
} as const;
