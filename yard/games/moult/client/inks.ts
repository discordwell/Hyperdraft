// The page's inks: skin.tsx says what each is for, and the wiki's site wears them too (../wiki/look.ts).

export const INK = {
  /** The ground of every page. */
  chalk: "#e8ebe6",
  /** The painter's paper, where a picture runs out into the page (tools/plates.mjs VELLUM). */
  vellum: "#ece9e2",
  /** Paper: cards, plates, buttons. */
  flake: "#fbfcf9",
  /** Words. */
  iron: "#17222b",
  /** What a thing's shadow falls as, and an empty trough. */
  cast: "#b4c0c2",
  /** The same shadow where it may fall on a picture. */
  fall: "rgb(23 34 43 / .27)",
  hollow: "#d2dad8",
  /** Exact lines. */
  line: "#7f93a0",
  /** What she is, what she may do, and Shell. */
  lobster: "#1f4672",
  sky: "#2f78a8",
  /** What stays, what heals. */
  verdigris: "#2c7566",
  /** A blow, as a wasp says it: horn yellow with black on it. */
  horn: "#e2b64a",
  hornDark: "#8a6414",
  /** Beasts bleed green. */
  chafer: "#75912a",
  umber: "#5a4a36",
} as const;
