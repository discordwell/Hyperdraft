// Every colour and every typeface of the game: cream paper, the colours of road signs, and dark plum ink.

import type { Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";
import body500 from "./fonts/barlow-500.woff2";
import body600 from "./fonts/barlow-600.woff2";
import head600 from "./fonts/barlow-condensed-600.woff2";
import head700 from "./fonts/barlow-condensed-700.woff2";

const INK = {
  // Paper, from the lightest, and the air of the road round it.
  paper: "#fffdf4",
  cream: "#fff0d6",
  lilac: "#e6dcff",
  deep: "#cdbdf0",
  // What is written and drawn on it, from the darkest.
  ink: "#22104a",
  abyss: "#22104a",
  plum: "#43305f",
  buff: "#43305f",
  faded: "#6d5a94",
  shore: "#8a73cf",
  // What a thing stands on: a panel, a button.
  sea: "#fffdf4",
  shoal: "#fffdf4",
  // The paint of road signs. Each can be read on paper, and each means one thing all over the game.
  mint: "#0a7a4c",
  gold: "#ffd21f",
  sky: "#2b66e0",
  coral: "#d3133b",
  pink: "#cf1f78",
  violet: "#7446cf",
  orange: "#ff8a1f",
  brown: "#8a5734",
  white: "#ffffff",
} as const;

/** What each kind of stop's sign is painted in. */
export const STOP_INK = { fight: "coral", hard: "gold", shop: "sky", dock: "mint", unknown: "pink", find: "brown", boss: "ink" } as const;

/** Each build's colours: its paint, a darker one, and what is drawn on them. */
const BUILD_INK = {
  starter: ["#9a7fe0", "#7a5fc8", "#ffffff"],
  guns: ["#ef4460", "#c4254a", "#fff4ea"],
  helm: ["#2f8bf0", "#1b66c8", "#f2fbff"],
  guard: ["#17a872", "#0b7f55", "#f2fff4"],
  mines: ["#ff8f2a", "#d5650c", "#fffbe8"],
  curse: ["#7d6d94", "#574970", "#f3ebfa"],
} as const satisfies Record<string, readonly [string, string, string]>;

const RARITY_INK = { starter: "#cfc3ea", common: "#cfc3ea", uncommon: "#3f9bff", rare: "#ffc31f", curse: "#8c7a9c" } as const;

/** The enamels a souvenir can be made in; what is drawn on them is ink. */
const ENAMEL = ["#45d6a0", "#ffd21f", "#62b6ff", "#ff7d68", "#ff86bd", "#b79bff"] as const;
export const ENAMELS = ENAMEL.length;

const FACES = [["Barlow", "500", body500], ["Barlow", "600", body600], ["Barlow Condensed", "600", head600], ["Barlow Condensed", "700", head700]] as const;

const skin: Skin = {
  id: "road",
  title: "Road",
  tokens: {
    ink: INK.ink, paper: INK.paper, onPaper: INK.ink, ground: INK.deep, line: INK.shore, shadow: INK.ink, focus: INK.sky,
    hot: { fill: INK.mint, text: INK.white },
    button: { fill: INK.paper, text: INK.ink, frame: INK.ink },
    tip: { fill: INK.paper, text: INK.ink },
    chip: { fill: INK.paper, text: INK.ink, frame: INK.shore },
    plate: { fill: INK.paper, text: INK.ink, frame: INK.ink, trough: INK.lilac, back: INK.lilac, health: { hero: INK.mint, enemy: INK.coral, boss: INK.pink } },
    card: { fill: INK.paper, text: INK.ink, frame: INK.ink, back: { fill: INK.shore, text: INK.paper }, rarity: { starter: RARITY_INK.starter, common: RARITY_INK.common, uncommon: RARITY_INK.uncommon, rare: RARITY_INK.rare, special: RARITY_INK.curse } },
    stage: { keyline: INK.ink, flash: INK.paper, pool: INK.gold, dark: INK.ink, rim: INK.lilac, shade: INK.plum },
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
    ...Object.fromEntries(ENAMEL.map((ink, i) => [`enamel-${i}`, ink])),
  },
};

export const skins: SkinSet = { skins: [skin], pick: () => skin };

/** A colour of this file as CSS reads it. */
export const ink = (name: keyof typeof INK): string => `var(--game-${name})`;
