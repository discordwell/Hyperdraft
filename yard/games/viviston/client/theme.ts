// Every colour and every typeface of the game: near-black sky, bone-coloured type straight on it, and one hard light.
// The only warm colours are heat, blood, the city, and her. One colour only ever says "this will hurt".

import type { Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";
import rule400 from "./fonts/barlow-latin-400-normal.woff2";
import rule600 from "./fonts/barlow-latin-600-normal.woff2";
import voice400i from "./fonts/spectral-latin-400-italic.woff2";
import voice600 from "./fonts/spectral-latin-600-normal.woff2";

const INK = {
  // The sky, and what stands before it: something to press, and the same pointed at.
  night: "#04060a",
  panel: "#0c1017",
  raised: "#1a212b",
  // What is written on it, from the loudest.
  chalk: "#f8f4ec",
  bone: "#ece5d8",
  ash: "#9ea6ac",
  // What is written on bone: the one main press.
  ink: "#0b0d12",
  // Her.
  wine: "#7c2342",
  plum: "#2b0f1d",
  rose: "#dc9aa2",
  flesh: "#f3cbbf",
  blood: "#cf2743",
  // The Orders: metal that light only finds at its edges.
  steel: "#14181e",
  gun: "#39424d",
  sheen: "#8da0b3",
  // The cold light from the planet.
  cold: "#a9c9d6",
  // Heat, and what the player points at or has to do now.
  heat: "#f0a050",
  // The lit quarters of the city.
  city: "#ffcf87",
  // What we gain, what somebody asks for it, and the one colour for what hurts.
  gain: "#a9d3c6",
  cost: "#ee9484",
  hurt: "#ff6a52",
} as const;

/** The paint of the containers, faded by the sun. */
export const PAINTS = ["#a5503f", "#3d6c80", "#c0a24e", "#5b7a5c", "#8d9296", "#7b5570", "#b98a78", "#4d5f78", "#9aa86a"] as const;

const FACES = [["Spectral", "600", "normal", voice600], ["Spectral", "400", "italic", voice400i], ["Barlow", "400", "normal", rule400], ["Barlow", "600", "normal", rule600]] as const;

const skin: Skin = {
  id: "vacuum",
  title: "Vacuum",
  tokens: {
    // The shell's drawers are its ink with its paper written on them.
    ink: INK.panel, paper: INK.bone, onPaper: INK.ink, ground: INK.night, line: INK.gun, shadow: INK.night, focus: INK.heat,
    hot: { fill: INK.bone, text: INK.ink },
    button: { fill: INK.panel, text: INK.bone, frame: INK.ash },
    tip: { fill: INK.panel, text: INK.bone },
    chip: { fill: INK.panel, text: INK.bone, frame: INK.gun },
    plate: { fill: INK.panel, text: INK.bone, frame: INK.gun, trough: INK.steel, back: INK.steel, health: { hero: INK.blood, enemy: INK.sheen, boss: INK.sheen } },
    card: { fill: INK.panel, text: INK.bone, frame: INK.gun, back: { fill: INK.panel, text: INK.bone }, rarity: { starter: INK.ash, common: INK.ash, uncommon: INK.gain, rare: INK.rose, special: INK.sheen } },
    stage: { keyline: INK.night, flash: INK.chalk, pool: INK.city, dark: INK.night, rim: INK.cold, shade: INK.night },
  },
  fonts: {
    // Spectral has names, headings and voices; Barlow has rules, numbers and what is pressed.
    faces: { display: "Spectral, Georgia, serif", body: 'Barlow, "Segoe UI", sans-serif', mono: "Menlo, Consolas, monospace" },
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
