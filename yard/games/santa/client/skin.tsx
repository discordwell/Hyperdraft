// A snowy night (packages/shell/src/game.ts `Skin`): blue, white, fir green, one red, and the yellow of windows. Every colour of the client lives here; the
// stand-in drawings take theirs from these tokens too (art.tsx).

import type { Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";

const INK = {
  night: "#0d1a34",
  slate: "#17305a",
  stone: "#3b5f94",
  mist: "#a9c6e6",
  paper: "#f1f6fc",
  ink: "#0d1a34",
  amber: "#ffe07a",
  red: "#cf3440",
  sea: "#3f9b72",
  violet: "#7c5fc0",
  steel: "#2f7fc9",
  gold: "#1f7a52",
  dusk: "#24457c",
  depth: "#13274b",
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

/** The colours the page draws the limit, the presents and the desk with. */
export const NIGHT = { "--limit": "#8fd8ff", "--snow": INK.paper, "--night": INK.night, "--night-2": INK.slate, "--red": "#ff6b74", "--fir": INK.gold } as const;

export const skins: SkinSet = { skins: [plain], pick: () => plain };
