// The one skin (packages/shell/src/game.ts `Skin`): every colour of the game is here, and the flat stand-in shapes take
// theirs from it too (art.tsx).

import type { Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";

export const INK = {
  dark: "#1d1a17", earth: "#2e2822", stone: "#4a4138", seam: "#3a332b", dust: "#b3a58f", linen: "#f0e6d2",
  lamp: "#eab04a", red: "#b8402f", moss: "#6f9a5b", slate: "#6c8794", plum: "#8a6a93", brass: "#c9972f", hole: "#100e0c",
} as const;

const BODY = 'Georgia, "Times New Roman", serif';

const lamplight: Skin = {
  id: "lamplight",
  title: "Lamplight",
  tokens: {
    ink: INK.dark, paper: INK.linen, onPaper: INK.dark, ground: INK.earth, line: INK.dust, shadow: INK.dark, focus: INK.lamp,
    hot: { fill: INK.red, text: INK.linen },
    button: { fill: INK.dark, text: INK.linen, frame: INK.dust },
    tip: { fill: INK.linen, text: INK.dark },
    chip: { fill: INK.dark, text: INK.linen, frame: INK.dust },
    plate: { fill: INK.dark, text: INK.linen, frame: INK.stone, trough: INK.earth, back: INK.dark, health: { hero: INK.moss, enemy: INK.red } },
    card: { fill: INK.linen, text: INK.dark, frame: INK.dark, better: INK.red, back: { fill: INK.stone, text: INK.linen }, rarity: { starter: INK.dark, common: INK.dark, uncommon: INK.slate, rare: INK.brass, special: INK.plum } },
    stage: { keyline: INK.dark, flash: INK.linen, pool: INK.lamp, dark: INK.dark, rim: INK.dust, shade: INK.dark },
  },
  fonts: {
    faces: { display: '"Arial Narrow", "Helvetica Neue", Arial, sans-serif', body: BODY, card: BODY, mono: "Menlo, Consolas, monospace" },
    load: (fonts) => loadFaces(fonts, []),
  },
  // The board's own (fight/board.tsx), each read as `--game-<name>`.
  game: { floor: INK.stone, floor2: "#52483e", seam: INK.seam, hole: INK.hole },
};

export const skins: SkinSet = { skins: [lamplight], pick: () => lamplight };
