// The colours and the letters of the shell's pages: those of the game's own page (play/grid/board/table.css).

import type { Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";
import body500 from "../play/kit/fonts/barlow-500.woff2";
import body600 from "../play/kit/fonts/barlow-600.woff2";
import head600 from "../play/kit/fonts/barlow-condensed-600.woff2";
import head700 from "../play/kit/fonts/barlow-condensed-700.woff2";

const FACES = [["Barlow", "500", body500], ["Barlow", "600", body600], ["Barlow Condensed", "600", head600], ["Barlow Condensed", "700", head700]] as const;
/** The letters for the page's own window, which has none of this one's. */
export const FONT_CSS = FACES.map(([family, weight, url]) => `@font-face{font-family:"${family}";font-weight:${weight};src:url("${url}") format("woff2")}`).join("");

const INK = { night: "#0b111c", deep: "#111a29", sea: "#1a2538", line: "#4a5b78", pale: "#b9c6dc", white: "#e6ecf6", amber: "#ffb35c", dark: "#1b1206", blue: "#5f9dff", harm: "#ff5a6b" } as const;

const skin: Skin = {
  id: "night",
  title: "Night",
  tokens: {
    ink: INK.deep, paper: INK.white, onPaper: INK.night, ground: INK.night, line: INK.line, shadow: "#000000", focus: INK.amber,
    hot: { fill: INK.amber, text: INK.dark },
    button: { fill: INK.sea, text: INK.white, frame: INK.line },
    tip: { fill: INK.deep, text: INK.white },
    chip: { fill: INK.sea, text: INK.white, frame: INK.line },
    plate: { fill: INK.deep, text: INK.white, frame: INK.line, trough: INK.night, back: INK.sea, health: { hero: INK.amber, enemy: INK.blue, boss: INK.harm } },
    card: { fill: INK.deep, text: INK.white, frame: INK.line, back: { fill: INK.sea, text: INK.white }, rarity: { starter: INK.pale, common: INK.pale, uncommon: INK.blue, rare: INK.amber, special: INK.harm } },
    stage: { keyline: INK.night, flash: INK.white, pool: INK.amber, dark: INK.night, rim: INK.pale, shade: INK.deep },
  },
  fonts: {
    faces: { display: '"Barlow Condensed", "Arial Narrow", sans-serif', body: 'Barlow, "Helvetica Neue", Arial, sans-serif', mono: "Menlo, Consolas, monospace" },
    load(fonts) {
      for (const [family, weight, url] of FACES) fonts.add(new FontFace(family, `url("${url}")`, { weight }));
      return loadFaces(fonts, FACES.map(([family, weight]) => `${weight} 16px "${family}"`));
    },
  },
  game: { ...INK },
};

export const skins: SkinSet = { skins: [skin], pick: () => skin };
