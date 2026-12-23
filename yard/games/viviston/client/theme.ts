// Every colour and every typeface of the game. Bone is the ground of what is read, plum the dark, slate what was taken, pale
// rose the lines, and a dull red only ever says "this will hurt". Red, yellow, blue and olive are the containers' alone.

import type { Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";
import sans400 from "./fonts/averia-sans-libre-latin-400-normal.woff2";
import sans700 from "./fonts/averia-sans-libre-latin-700-normal.woff2";
import serif400 from "./fonts/averia-serif-libre-latin-400-normal.woff2";
import serif400i from "./fonts/averia-serif-libre-latin-400-italic.woff2";
import serif700 from "./fonts/averia-serif-libre-latin-700-normal.woff2";
import order600 from "./fonts/bodoni-moda-latin-600-normal.woff2";

const INK = {
  // The water she lies in, from the deepest.
  abyss: "#150b15",
  deep: "#20101c",
  tide: "#3a2536",
  shoal: "#77626f",
  fog: "#a59098",
  // Paper.
  chalk: "#fbefe3",
  bone: "#f3e2d2",
  linen: "#e6cdbd",
  ash: "#b99c94",
  // What is written on it.
  ink: "#25121f",
  faded: "#6a4c58",
  // Her.
  wine: "#562543",
  plum: "#341526",
  rose: "#d3a39c",
  flesh: "#edccbd",
  skin: "#f6e6d6",
  teal: "#5b3b73",
  lagoon: "#b7a6c4",
  // The Orders.
  steel: "#211c24",
  gun: "#4b434d",
  sheen: "#a194a3",
  // The city, and the one colour for what hurts.
  lamp: "#ffe9c6",
  hurt: "#a8302f",
  white: "#ffffff",
  // By what they are for. What lies behind words that stand on the water; the paper of whatever opens, and the same pointed at.
  night: "#150b15",
  panel: "#fbefe3",
  raised: "#fff8ef",
  // Blood, the cold light, heat and what the player points at, the lit quarters; what we gain, and what is asked for it.
  blood: "#a52f3a",
  cold: "#b7a6c4",
  heat: "#b5443a",
  city: "#ffe9c6",
  gain: "#5b3b73",
  cost: "#a8302f",
} as const;

/** The paint of the containers. Nothing else has these colours. */
export const PAINTS = ["#a9333a", "#3f67b0", "#d9a02b", "#6f7c33", "#a9333a", "#3f67b0", "#d9a02b", "#6f7c33", "#a9333a"] as const;

const FACES = [
  ["Averia Serif", "400", "normal", serif400], ["Averia Serif", "400", "italic", serif400i], ["Averia Serif", "700", "normal", serif700],
  ["Averia Sans", "400", "normal", sans400], ["Averia Sans", "700", "normal", sans700],
  ["Bodoni", "600", "normal", order600],
] as const;

const skin: Skin = {
  id: "papers",
  title: "Papers",
  tokens: {
    ink: INK.ink, paper: INK.bone, onPaper: INK.ink, ground: INK.deep, line: INK.ash, shadow: INK.abyss, focus: INK.teal,
    hot: { fill: INK.wine, text: INK.chalk },
    button: { fill: INK.bone, text: INK.ink, frame: INK.ash },
    tip: { fill: INK.chalk, text: INK.ink },
    chip: { fill: INK.bone, text: INK.ink, frame: INK.ash },
    plate: { fill: INK.bone, text: INK.ink, frame: INK.ash, trough: INK.linen, back: INK.linen, health: { hero: INK.wine, enemy: INK.gun, boss: INK.steel } },
    card: { fill: INK.bone, text: INK.ink, frame: INK.ash, back: { fill: INK.plum, text: INK.flesh }, rarity: { starter: INK.ash, common: INK.ash, uncommon: INK.teal, rare: INK.wine, special: INK.steel } },
    stage: { keyline: INK.ink, flash: INK.chalk, pool: INK.lamp, dark: INK.abyss, rim: INK.fog, shade: INK.deep },
  },
  fonts: {
    // Averia is the average of several hundred typefaces laid over one another, so its edges have gone soft: it is hers.
    // The Orders are set in Bodoni, which has the hardest edges there are.
    faces: { display: '"Averia Serif", Georgia, serif', body: '"Averia Sans", "Trebuchet MS", sans-serif', mono: "Menlo, Consolas, monospace" },
    load(fonts) {
      for (const [family, weight, style, url] of FACES) fonts.add(new FontFace(family, `url("${url}")`, { weight, style }));
      return loadFaces(fonts, FACES.map(([family, weight, style]) => `${style} ${weight} 16px "${family}"`));
    },
  },
  game: { ...INK },
};

export const skins: SkinSet = { skins: [skin], pick: () => skin };

export type Ink = keyof typeof INK;
/** A colour of this file as CSS reads it. */
export const ink = (name: Ink): string => `var(--game-${name})`;
/** The same as a number a canvas can use. */
export const raw = (name: Ink): string => INK[name];
