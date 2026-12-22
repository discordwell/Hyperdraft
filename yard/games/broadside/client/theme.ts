// Every colour and every typeface of the game. A new world changes this file.

import type { Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";
import body500 from "./fonts/barlow-500.woff2";
import body600 from "./fonts/barlow-600.woff2";
import head600 from "./fonts/barlow-condensed-600.woff2";
import head700 from "./fonts/barlow-condensed-700.woff2";

const INK = {
  // The sea, from the deepest up.
  abyss: "#061a21",
  deep: "#0a2730",
  sea: "#0f3640",
  shoal: "#17505a",
  shore: "#2f7b80",
  // Paper and what is written on it.
  paper: "#eef2e2",
  buff: "#dbe3cd",
  ink: "#0b2129",
  faded: "#9fc0bd",
  // The accents. Each means one thing all over the game.
  mint: "#5fe0b0",
  gold: "#ffd166",
  sky: "#69c7ff",
  coral: "#ff7a6b",
  pink: "#ff6fae",
  violet: "#b79bff",
} as const;

/** What each kind of stop is lit in. */
export const STOP_INK = { fight: "coral", hard: "pink", shop: "gold", dock: "mint", unknown: "sky", find: "violet", boss: "pink" } as const;

/** Each build's colours: the picture's ground, its deeper water, and the light in it. */
const BUILD_INK = {
  starter: ["#2b6f78", "#1b525b", "#c9efe6"],
  guns: ["#c2483f", "#8f2e33", "#ffd9c2"],
  helm: ["#2676b8", "#17558d", "#d3eeff"],
  guard: ["#2c8a5b", "#1b6644", "#d6f7d4"],
  mines: ["#6d50b8", "#4b3589", "#e6d9ff"],
  curse: ["#5b4a5c", "#40333f", "#e2cfdc"],
} as const satisfies Record<string, readonly [string, string, string]>;

const RARITY_INK = { starter: "#8fb3ae", common: "#f3f6ea", uncommon: "#69c7ff", rare: "#ffd166", curse: "#8c7a8a" } as const;

/** The inks an artifact's badge can have. */
export const BADGE_INKS = ["mint", "gold", "sky", "coral", "pink", "violet"] as const;

const FACES = [["Barlow", "500", body500], ["Barlow", "600", body600], ["Barlow Condensed", "600", head600], ["Barlow Condensed", "700", head700]] as const;

const skin: Skin = {
  id: "chart",
  title: "Chart",
  tokens: {
    ink: INK.ink, paper: INK.paper, onPaper: INK.ink, ground: INK.deep, line: INK.shore, shadow: INK.abyss, focus: INK.gold,
    hot: { fill: INK.coral, text: INK.ink },
    button: { fill: INK.shoal, text: INK.paper, frame: INK.shore },
    tip: { fill: INK.paper, text: INK.ink },
    chip: { fill: INK.sea, text: INK.paper, frame: INK.shore },
    plate: { fill: INK.sea, text: INK.paper, frame: INK.shore, trough: INK.abyss, back: INK.abyss, health: { hero: INK.mint, enemy: INK.coral, boss: INK.pink } },
    card: { fill: INK.paper, text: INK.ink, frame: INK.ink, back: { fill: INK.shoal, text: INK.paper }, rarity: { starter: RARITY_INK.starter, common: RARITY_INK.common, uncommon: RARITY_INK.uncommon, rare: RARITY_INK.rare, special: RARITY_INK.curse } },
    stage: { keyline: INK.abyss, flash: INK.paper, pool: INK.gold, dark: INK.abyss, rim: INK.faded, shade: INK.abyss },
  },
  fonts: {
    faces: { display: '"Barlow Condensed", "Arial Narrow", sans-serif', body: 'Barlow, "Helvetica Neue", Arial, sans-serif', mono: "Menlo, Consolas, monospace" },
    load(fonts) {
      for (const [family, weight, url] of FACES) fonts.add(new FontFace(family, `url("${url}")`, { weight }));
      return loadFaces(fonts, FACES.map(([family, weight]) => `${weight} 16px "${family}"`));
    },
  },
  game: {
    ...INK,
    ...Object.fromEntries(Object.entries(BUILD_INK).flatMap(([build, [ground, low, light]]) => [[`${build}-ground`, ground], [`${build}-low`, low], [`${build}-light`, light]])),
    ...Object.fromEntries(Object.entries(RARITY_INK).map(([rarity, ink]) => [`edge-${rarity}`, ink])),
  },
};

export const skins: SkinSet = { skins: [skin], pick: () => skin };

/** A colour of this file as CSS reads it. */
export const ink = (name: keyof typeof INK): string => `var(--game-${name})`;
/** The same colour written out, for a canvas, which reads no variables. */
export const raw = INK;
