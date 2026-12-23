// The one skin (packages/shell/src/game.ts `Skin`): every colour of the game is here, and the flat stand-in shapes take
// theirs from it too (art.tsx).

import type { Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";

export const INK = {
  dark: "#1d1a17", earth: "#2e2822", stone: "#4a4138", seam: "#3a332b", dust: "#b3a58f", linen: "#f0e6d2",
  // The house by day. (The line above and the next are the starter's, and go with its fight.)
  lacquer: "#17161b", ivory: "#f5ecd9", bone: "#d9ccb0", rust: "#b8472c", ochre: "#dfa437", tile: "#2c6a99", leaf: "#4d8757",
  wall: "#e2d3b4", band: "#6fa39a", band2: "#7f9fb0", slab: "#a89a80", shade: "#4c5a78", far: "#7f9db4", sky: "#8fc7d8", haze: "#f3e3c0", skin: "#8a5a3c",
  lamp: "#eab04a", red: "#b8402f", moss: "#6f9a5b", slate: "#6c8794", plum: "#8a6a93", brass: "#c9972f", hole: "#100e0c",
} as const;

/** His colour and hers, wherever something is one's: the overalls, the strength, the black keys. */
export const HUE: readonly [string, string] = [INK.rust, INK.tile];

const BODY = 'Georgia, "Times New Roman", serif';

const morning: Skin = {
  id: "morning",
  title: "Morning",
  tokens: {
    ink: INK.lacquer, paper: INK.ivory, onPaper: INK.lacquer, ground: INK.shade, line: INK.bone, shadow: INK.lacquer, focus: INK.ochre,
    hot: { fill: INK.rust, text: INK.ivory },
    button: { fill: INK.lacquer, text: INK.ivory, frame: INK.bone },
    tip: { fill: INK.ivory, text: INK.lacquer },
    chip: { fill: INK.lacquer, text: INK.ivory, frame: INK.bone },
    plate: { fill: INK.dark, text: INK.linen, frame: INK.stone, trough: INK.earth, back: INK.dark, health: { hero: INK.moss, enemy: INK.red } },
    card: { fill: INK.ivory, text: INK.lacquer, frame: INK.lacquer, back: { fill: INK.lacquer, text: INK.ivory }, rarity: { starter: INK.lacquer, common: INK.lacquer, uncommon: INK.tile, rare: INK.rust, special: INK.plum } },
    stage: { keyline: INK.dark, flash: INK.linen, pool: INK.lamp, dark: INK.dark, rim: INK.dust, shade: INK.dark },
  },
  // The lesson says the one thing there is to read on its page: it is as large as that, and stands clear of the edge.
  sheet: '[data-region="lesson"]:not([data-form="phone"]) { top: 16px; padding: 12px 14px 12px 24px; border-radius: 12px; font-size: 24px; line-height: 1.3; max-width: 1240px; } [data-region="lesson"]:not([data-form="phone"]) p { max-width: 54ch; min-width: 24ch; } [data-region="lesson"]:not([data-form="phone"]) > span:first-child { flex-direction: column; gap: 0; } [data-region="lesson"][data-good="false"] { border-color: var(--hot); }',
  fonts: {
    faces: { display: '"Arial Narrow", "Helvetica Neue", Arial, sans-serif', body: BODY, card: BODY, mono: "Menlo, Consolas, monospace" },
    load: (fonts) => loadFaces(fonts, []),
  },
  // The board's own (fight/board.tsx), each read as `--game-<name>`.
  game: { floor: INK.stone, floor2: "#52483e", seam: INK.seam, hole: INK.hole },
};

export const skins: SkinSet = { skins: [morning], pick: () => morning };
