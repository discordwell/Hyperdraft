
import type { Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";

const INK = {
  night: "#071529",
  slate: "#103044",
  stone: "#285565",
  mist: "#8bcaca",
  paper: "#fff1ca",
  ink: "#16181d",
  amber: "#ffcc58",
  red: "#bd4053",
  sea: "#59e1bc",
  violet: "#e78fce",
  steel: "#6f93c4",
  gold: "#d8a42b",
  dusk: "#3d4a5c",
  depth: "#363c47",
} as const;

export const plain: Skin = {
  id: "plain",
  title: "Tidelight",
  tokens: {
    ink: INK.night,
    paper: INK.paper,
    onPaper: INK.ink,
    ground: INK.slate,
    line: INK.mist,
    shadow: INK.night,
    focus: INK.amber,
    hot: { fill: INK.red, text: INK.paper },
    button: { fill: INK.night, text: INK.paper, frame: INK.mist },
    tip: { fill: INK.paper, text: INK.ink },
    chip: { fill: INK.night, text: INK.paper, frame: INK.mist },
    plate: { fill: INK.night, text: INK.paper, frame: INK.stone, trough: INK.slate, back: INK.night, health: { hero: INK.sea, enemy: INK.red, boss: INK.violet } },
    card: { fill: INK.paper, text: INK.ink, frame: INK.night, back: { fill: INK.red, text: INK.paper }, rarity: { starter: INK.night, common: INK.night, uncommon: INK.steel, rare: INK.gold, special: INK.night } },
    stage: { keyline: INK.night, flash: INK.paper, pool: INK.amber, dark: INK.night, rim: INK.mist, shade: INK.night },
  },
  fonts: {
    faces: { display: '"Arial Narrow", "Helvetica Neue", Arial, sans-serif', body: 'Georgia, "Times New Roman", serif', mono: 'Menlo, Consolas, monospace' },
    load: (fonts) => loadFaces(fonts, []),
  },
  game: { wall: INK.stone, floor: INK.slate, sky: INK.mist, block: INK.stone, deep: INK.depth, hollow: INK.night, lit: INK.dusk },
};

export const DRAW = { ground: INK.slate, wall: INK.stone, line: INK.mist, paper: INK.paper, ink: INK.night, hero: INK.sea, enemy: INK.red, boss: INK.violet, light: INK.amber } as const;

export const skins: SkinSet = { skins: [plain], pick: () => plain };
