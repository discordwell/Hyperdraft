// The page's inks and type. Dark blue and moonlight, and one warm light: `lamp` is the only warm ink, so what is warm on
// a page is what is lit, or what the hand may take next. The type is Gabriela for names and numbers and Cabin for words
// (both under the Open Font License, whose texts lie beside the files): a storybook's face over a plain, open one that
// holds at 13 px. Neither is set in capitals.

import type { Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";
import { Gem } from "./pages/gem.tsx";
import gabriela from "./fonts/gabriela-latin-400.woff2";
import cabin from "./fonts/cabin-latin-500.woff2";
import cabinBold from "./fonts/cabin-latin-700.woff2";

const INK = {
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

const FACES = [
  { family: "Gabriela", url: gabriela, weight: "400" },
  { family: "Cabin", url: cabin, weight: "400 600" },
  { family: "Cabin", url: cabinBold, weight: "700" },
] as const;

function addFaces(fonts: FontFaceSet): void {
  if (typeof FontFace === "undefined") return;
  for (const f of FACES) fonts.add(new FontFace(f.family, `url("${f.url}") format("woff2")`, { weight: f.weight }));
}

export const plain: Skin = {
  id: "plain",
  title: "Tidelight",
  tokens: {
    ink: INK.night,
    paper: INK.paper,
    onPaper: INK.ink,
    ground: INK.night,
    line: INK.mist,
    shadow: INK.night,
    focus: INK.lamp,
    hot: { fill: INK.red, text: INK.paper },
    button: { fill: INK.slate, text: INK.paper, frame: INK.mist },
    tip: { fill: INK.card, text: INK.ink },
    chip: { fill: INK.night, text: INK.paper, frame: INK.mist },
    plate: { fill: INK.night, text: INK.paper, least: 16, frame: INK.stone, trough: INK.slate, back: INK.night, health: { hero: INK.sea, enemy: INK.red, boss: INK.violet } },
    card: { fill: INK.card, text: INK.ink, frame: INK.stone, back: { fill: INK.stone, text: INK.paper }, rarity: { starter: INK.stone, common: INK.stone, uncommon: INK.blue, rare: INK.gold, special: INK.stone } },
    stage: { keyline: INK.night, flash: INK.paper, pool: INK.lamp, dark: INK.night, rim: INK.mist, shade: INK.night },
  },
  card: { rarity: (face) => <Gem face={face} />, rarityRoom: () => 0, upgrade: { w: 168, h: 234 } },
  fonts: {
    faces: { display: '"Gabriela", "Iowan Old Style", Georgia, serif', body: '"Cabin", "Gill Sans", "Segoe UI", sans-serif', mono: "Menlo, Consolas, monospace" },
    load: (fonts) => {
      addFaces(fonts);
      return loadFaces(fonts, ['400 20px "Gabriela"', '500 16px "Cabin"', '700 16px "Cabin"']);
    },
  },
  game: { wall: INK.stone, floor: INK.slate, sky: INK.mist, block: INK.stone, deep: INK.depth, hollow: INK.night, lit: INK.dusk },
};

export const DRAW = { ground: INK.slate, wall: INK.stone, line: INK.mist, paper: INK.paper, ink: INK.night, hero: INK.sea, enemy: INK.red, boss: INK.violet, light: INK.lamp } as const;

export const skins: SkinSet = { skins: [plain], pick: () => plain };
