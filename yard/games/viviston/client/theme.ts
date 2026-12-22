// Every colour and every typeface of the game: a ship's papers and living tissue. Bone, pale warm grey, wine and
// blue-green, black metal for the Orders, and one colour that only ever says "this will hurt".

import type { Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";
import sans400 from "./fonts/averia-sans-libre-latin-400-normal.woff2";
import sans700 from "./fonts/averia-sans-libre-latin-700-normal.woff2";
import serif400 from "./fonts/averia-serif-libre-latin-400-normal.woff2";
import serif400i from "./fonts/averia-serif-libre-latin-400-italic.woff2";
import serif700 from "./fonts/averia-serif-libre-latin-700-normal.woff2";
import order600 from "./fonts/bodoni-moda-latin-600-normal.woff2";
import rule400 from "./fonts/barlow-latin-400-normal.woff2";
import rule600 from "./fonts/barlow-latin-600-normal.woff2";
import voice400i from "./fonts/spectral-latin-400-italic.woff2";
import voice600 from "./fonts/spectral-latin-600-normal.woff2";

const INK = {
  // The water she lies in, from the deepest.
  abyss: "#14211f",
  deep: "#233837",
  tide: "#47605e",
  shoal: "#7f918b",
  fog: "#aeb6ac",
  // Paper.
  chalk: "#f8f4ec",
  bone: "#ebe4d8",
  linen: "#d6ccbe",
  ash: "#aca296",
  // What is written on it.
  ink: "#2a1620",
  faded: "#6e5a5e",
  // Her.
  wine: "#6f1d3b",
  plum: "#43142b",
  rose: "#c98d92",
  flesh: "#e8cbbf",
  skin: "#f0ddd2",
  teal: "#1c6863",
  lagoon: "#8fbcb2",
  // The Orders.
  steel: "#1b1f25",
  gun: "#39424d",
  sheen: "#8da0b3",
  // The city, and the one colour for what hurts.
  lamp: "#ffe6a3",
  hurt: "#d4301f",
  white: "#ffffff",
} as const;

/** The paint of the containers, faded by weather. */
export const PAINTS = ["#a5503f", "#3d6c80", "#c0a24e", "#5b7a5c", "#8d9296", "#7b5570", "#b98a78", "#4d5f78", "#9aa86a"] as const;

const FACES = [
  ["Averia Serif", "400", "normal", serif400], ["Averia Serif", "400", "italic", serif400i], ["Averia Serif", "700", "normal", serif700],
  ["Averia Sans", "400", "normal", sans400], ["Averia Sans", "700", "normal", sans700],
  ["Bodoni", "600", "normal", order600],
  // The new dress: names and voices, and what is a rule. So far only the page where people ask to come aboard is set in them.
  ["Spectral", "600", "normal", voice600], ["Spectral", "400", "italic", voice400i], ["Barlow", "400", "normal", rule400], ["Barlow", "600", "normal", rule600],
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
