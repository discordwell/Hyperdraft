/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// The one skin (packages/shell/src/game.ts `Skin`): every colour of the game is here, and the flat stand-in shapes take
// theirs from it too (art.tsx).

import type { Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";
import fraunces from "./fonts/fraunces-400.woff2";
import frauncesBold from "./fonts/fraunces-600.woff2";
import frauncesBlack from "./fonts/fraunces-900.woff2";
import jost from "./fonts/jost-500.woff2";
import jostBold from "./fonts/jost-700.woff2";

export const INK = {
  dark: "#1d1a17", earth: "#2e2822", stone: "#4a4138", seam: "#3a332b", dust: "#b3a58f", linen: "#f0e6d2",
  // The house by day. (The line above and the next are the starter's, and go with its fight.)
  lacquer: "#17161b", ivory: "#f5ecd9", bone: "#d9ccb0", rust: "#b8472c", ochre: "#dfa437", tile: "#2c6a99", leaf: "#4d8757",
  wall: "#e2d3b4", band: "#6fa39a", band2: "#7f9fb0", slab: "#a89a80", floor: "#d6b8aa", shade: "#4c5a78", far: "#7f9db4", sky: "#8fc7d8", haze: "#f3e3c0", skin: "#8a5a3c",
  lamp: "#eab04a", red: "#b8402f", moss: "#6f9a5b", slate: "#6c8794", plum: "#8a6a93", brass: "#c9972f", hole: "#100e0c", ropes: "#e9dcb6", strand: "#94805a",
} as const;

/** His colour and hers, wherever something is one's: the overalls, the strength, the black keys. */
export const HUE: readonly [string, string] = [INK.rust, INK.tile];

/** The house's letters, as they were painted on doors and lifts in those years; and what is told and read, in the round old face of a record's sleeve. */
const DISPLAY = '"Jost", "Futura", "Avenir Next", Arial, sans-serif';
const BODY = '"Fraunces", Georgia, "Times New Roman", serif';
/** The maker's name on the board, in gold. */
export const MAKER = BODY;
const FACES = [
  { family: "Fraunces", weight: "400", url: fraunces }, { family: "Fraunces", weight: "600", url: frauncesBold }, { family: "Fraunces", weight: "900", url: frauncesBlack },
  { family: "Jost", weight: "500", url: jost }, { family: "Jost", weight: "700", url: jostBold },
] as const;

/** On a phone the bar of a fight lies over the painted landing with nothing behind it, and its signs were white on the bright sky at the right (12-24): dark under them, and an edge round each. */
const BAR_READS = `@media (pointer: coarse) { [data-region="fight"] > [data-region="run-bar"] { background: linear-gradient(180deg, rgb(23 22 27 / .82) 0, rgb(23 22 27 / .6) 58%, transparent 100%) !important; text-shadow: 0 0 3px ${INK.lacquer}, 0 1px 2px ${INK.lacquer}; } [data-region="fight"] > [data-region="run-bar"] svg { filter: drop-shadow(0 0 1.5px ${INK.lacquer}); } }`;

/** Why a key can't go to somebody is said under his feet, on the piano's front: at his head it lay over his number and his face (a marker, 12-24). */
const SHUT = `[data-region="fight"] [data-shut] { border: none !important; align-items: flex-end !important; } [data-region="fight"] [data-shut] > span { margin: 0 0 -34px !important; }`;

/** The run's last words, in the maker's gold as on its last page (front.tsx), on the piano's front, where his keys lay. */
const OVER = ` [data-region="decided"] > p { font-family: ${MAKER}; font-weight: 900; letter-spacing: 0.03em; color: ${INK.lamp}; -webkit-text-stroke: 0; }`;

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
  sheet: BAR_READS + SHUT + OVER + ' .display, button { font-weight: 500; } [data-region="lesson"]:not([data-form="phone"]) { top: 16px; padding: 12px 14px 12px 24px; border-radius: 12px; font-size: 24px; line-height: 1.3; max-width: 1240px; } [data-region="lesson"]:not([data-form="phone"]) p { max-width: 54ch; min-width: 24ch; } [data-region="lesson"]:not([data-form="phone"]) > span:first-child { flex-direction: column; gap: 0; } [data-region="lesson"][data-form="phone"] { top: auto; bottom: 5px; left: 8px; transform: none; width: auto; height: calc(24% - 2px); min-height: 70px; max-width: none; right: 236px; padding: 2px 6px 2px 10px; border-radius: 8px; justify-content: space-between; font-size: 14px; line-height: 1.2; } [data-region="lesson"][data-form="phone"] > span { flex-direction: column; gap: 2px; align-items: flex-start; } [data-region="lesson"][data-form="phone"] > span:first-child { max-width: 74px; line-height: 1.1; } [data-region="lesson"][data-form="phone"] > p { flex: 1; max-width: none; line-height: 1.15; } [data-region="lesson"][data-form="phone"] > span:last-child { flex: none; flex-direction: row; gap: 4px; } [data-region="lesson"][data-form="phone"] > span:last-child > button { min-width: 48px; padding: 0 8px; font-size: 15px; } [data-region="lesson"][data-good="false"] { border-color: var(--hot); }',
  fonts: {
    faces: { display: DISPLAY, body: BODY, card: BODY, mono: "Menlo, Consolas, monospace" },
    load(fonts) {
      if (typeof FontFace !== "undefined") for (const f of FACES) fonts.add(new FontFace(f.family, `url("${f.url}") format("woff2")`, { weight: f.weight }));
      return loadFaces(fonts, FACES.map((f) => `${f.weight} 20px "${f.family}"`));
    },
  },
  // The board's own (fight/board.tsx), each read as `--game-<name>`.
  game: { floor: INK.stone, floor2: "#52483e", seam: INK.seam, hole: INK.hole },
};

export const skins: SkinSet = { skins: [morning], pick: () => morning };
