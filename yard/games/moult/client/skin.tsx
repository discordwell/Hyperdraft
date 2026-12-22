// The template's one skin (packages/shell/src/game.ts `Skin`): a plain look for a game that has none yet, flat inks on
// a dark ground. Every colour of the client lives here (the colour lint, packages/shell/test/theme.test.ts); the
// stand-in drawings take theirs from these tokens too (art.tsx). A game's T7 replaces it with its style's.

import type { Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";

const INK = {
  night: "#16181d",
  slate: "#2a2f38",
  stone: "#4a5260",
  mist: "#a7afbb",
  paper: "#efe9dc",
  ink: "#16181d",
  amber: "#f0b545",
  red: "#c4463a",
  sea: "#5fb39b",
  violet: "#8d7ad1",
  steel: "#6f93c4",
  gold: "#d8a42b",
  dusk: "#3d4a5c",
  depth: "#363c47",
} as const;

/** The letters of the words, on a page and on a card. */
const BODY = 'Georgia, "Times New Roman", serif';

export const plain: Skin = {
  id: "plain",
  title: "Plain",
  tokens: {
    ink: INK.night,
    paper: INK.paper,
    onPaper: INK.ink,
    ground: INK.slate,
    line: INK.mist,
    shadow: INK.night,
    focus: INK.amber,
    hot: { fill: INK.red, text: INK.paper },
    button: { fill: INK.night, text: INK.paper, frame: INK.mist },
    tip: { fill: INK.paper, text: INK.ink },
    chip: { fill: INK.night, text: INK.paper, frame: INK.mist },
    plate: { fill: INK.night, text: INK.paper, frame: INK.stone, trough: INK.slate, back: INK.night, health: { hero: INK.sea, enemy: INK.red, boss: INK.violet } },
    card: { fill: INK.paper, text: INK.ink, frame: INK.night, back: { fill: INK.dusk, text: INK.paper }, rarity: { starter: INK.night, common: INK.night, uncommon: INK.steel, rare: INK.gold, special: INK.night } },
    stage: { keyline: INK.night, flash: INK.paper, pool: INK.amber, dark: INK.night, rim: INK.mist, shade: INK.night },
  },
  fonts: {
    // `card`: a card's rules are in the body's letters in a button too, or a reward prints them otherwise than the deck's list.
    faces: { display: '"Arial Narrow", "Helvetica Neue", Arial, sans-serif', body: BODY, card: BODY, mono: 'Menlo, Consolas, monospace' },
    load: (fonts) => loadFaces(fonts, []),
  },
  // The run layer's grid (grid.tsx): ground not dug, ground deeper down, a cell dug out, and the row being dug.
  game: { wall: INK.stone, floor: INK.slate, sky: INK.mist, block: INK.stone, deep: INK.depth, hollow: INK.night, lit: INK.dusk },
};

/** The drawing inks of the stand-ins (art.tsx), from the skin. */
export const DRAW = { ground: INK.slate, wall: INK.stone, line: INK.mist, paper: INK.paper, ink: INK.night, hero: INK.sea, enemy: INK.red, boss: INK.violet, light: INK.amber } as const;

export const skins: SkinSet = { skins: [plain], pick: () => plain };
