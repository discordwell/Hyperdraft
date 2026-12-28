// Every colour and every typeface of the game: a ship's papers and living tissue. Bone, pale warm grey, wine and
// blue-green, black metal for the Orders, and one colour that only ever says "this will hurt".

import type { Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";
import bold from "./first/bold.woff2?inline";
import plain from "./first/plain.woff2?inline";
import { inked } from "../look/dress.ts";
import { wanted } from "../look/wanted.ts";
import { INKED, INK_NOW, INK_FACES, INK_FAMILIES, INK_TOKENS } from "./ink/skin.ts";
import { firstSeen } from "./first/seen.ts";
import small from "./first/small.woff2?inline";
import order600 from "./fonts/hard.woff2";
import sans700 from "./fonts/sans-bold.woff2";
import sans400 from "./fonts/sans.woff2";
import serif700 from "./fonts/serif-bold.woff2";
import serif400i from "./fonts/serif-italic.woff2";
import serif400 from "./fonts/serif.woff2";

const PLUM = {
  // The water she lies in, from the deepest.
  abyss: "#14211f",
  // The night sky over the title: what the page is before anything has come (asked for so, 2026-12-23).
  dusk: "#0b2329",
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
  faded: "#5c494e",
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
  // By what they are for. What lies behind words that stand on the water; the paper of whatever opens, and the same pointed at.
  night: "#14211f",
  panel: "#f8f4ec",
  raised: "#fffdf8",
  // Blood, the cold light, heat and what the player points at, the lit quarters; what we gain, and what is asked for it.
  blood: "#b3122c",
  cold: "#8fbcb2",
  heat: "#cf7a1e",
  city: "#ffe6a3",
  gain: "#1c6863",
  cost: "#b3261b",
  // The sign of a part that was made better (rules/plus.ts), and nothing else.
  plus: "#ffcc5c",
} as const;
const INK = (inked ? { ...PLUM, ...INKED } : PLUM) as typeof PLUM;

/** The paint of the containers, faded by weather. */
export const PAINTS = ["#a5503f", "#3d6c80", "#c0a24e", "#5b7a5c", "#8d9296", "#7b5570", "#b98a78", "#4d5f78", "#9aa86a"] as const;

/** Each is cut to the signs the game writes (`fonts/cut.py`). The title is written in the first three, and they alone are waited for before it: a visitor on a slow line had 211 KB of letters before anything else (asked for so, 2026-12-24). */
const TITLE = [["Averia Serif", "400", "normal", serif400], ["Averia Serif", "700", "normal", serif700], ["Averia Sans", "400", "normal", sans400]] as const;
const LATER = [["Averia Serif", "400", "italic", serif400i], ["Averia Sans", "700", "normal", sans700]] as const;
/** Only the wiki writes in it, the names of their ships: no page waits for it (seen 2026-12-24: the first chart did). */
const BOOK = [["Bodoni", "600", "normal", order600]] as const;
type Face = (typeof TITLE | typeof LATER | typeof BOOK)[number];
const comes = (fonts: FontFaceSet, faces: readonly Face[]): Promise<void> => loadFaces(fonts, faces.map(([family, weight, style]) => `${style} ${weight} 16px "${family}"`));
/** Settles when all are here that a page after the title is written in; such a page waits for them (`needs.ts`), for a line that is measured in another letter lies wrong. */
let later: Promise<void> | null = null, here = typeof document === "undefined" || document.fonts === undefined;
export const lettersCome = (): Promise<void> => (later ??= here ? Promise.resolve() : comes(document.fonts, LATER).finally(() => { here = true; }));
/** The same, while they are not here. */
export const lettersWanted = (): readonly Promise<void>[] => (here ? [] : [lettersCome()]);
/** Those and the wiki's own. */
export const bookLetters = (): Promise<unknown> => Promise.all([lettersCome(), typeof document === "undefined" || document.fonts === undefined ? null : comes(document.fonts, BOOK)]);

const FIRST = [["First Serif", "700", bold], ["First Serif", "400", plain], ["First Sans", "400", small]] as const;
/** For the title that the build writes into the page (the shell's `node/early.ts`): its words are never seen in another letter first (asked for so, 2026-12-23). */
const ITS_OWN = { fontDisplay: "block" };

const skin: Skin = {
  id: "papers",
  title: "Papers",
  tokens: inked ? INK_TOKENS : {
    ink: INK.ink, paper: INK.bone, onPaper: INK.ink, ground: /* the first the page shows, before anything of it has come, is the dark of the pages after it */ wanted ? "#0d0310" : INK.dusk, line: INK.ash, shadow: INK.abyss, focus: INK.teal,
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
    // The names of their ships are set in Bodoni in the wiki, which has the hardest edges there are.
    faces: inked ? INK_FAMILIES : { display: '"Averia Serif", Georgia, serif', body: '"Averia Sans", "Trebuchet MS", sans-serif', mono: "Menlo, Consolas, monospace" },
    load(fonts) {
      // What the build writes into the page (the shell's `node/early.ts`, first/first.tsx): the title's own few letters, there at once.
      if (import.meta.env.SSR && inked) { for (const [family, url] of INK_NOW) fonts.add(new FontFace(family, `url("${url}")`, { weight: "100 900", ...ITS_OWN })); return loadFaces(fonts, INK_NOW.map(([family]) => `400 16px "${family}"`)); }
      if (import.meta.env.SSR) for (const [family, weight, url] of FIRST) fonts.add(new FontFace(family, `url("${url}")`, { weight, ...ITS_OWN }));
      for (const [family, weight, style, url] of import.meta.env.SSR ? TITLE : [...TITLE, ...LATER, ...BOOK]) fonts.add(new FontFace(family, `url("${url}")`, { weight, style, ...ITS_OWN }));
      if (inked) { for (const [family, url] of INK_FACES) fonts.add(new FontFace(family, `url("${url}")`, { weight: "100 900", ...ITS_OWN })); return loadFaces(fonts, INK_FACES.map(([family]) => `400 16px "${family}"`)); }
      const faces = comes(fonts, TITLE);
      // The shell draws nothing before its faces are here; nor is anything to be drawn before the page's own first picture has been seen.
      return import.meta.env.SSR ? faces : Promise.all([faces, firstSeen()]).then(([all]) => all);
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
