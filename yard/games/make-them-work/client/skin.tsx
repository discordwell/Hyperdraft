// The one skin (packages/shell/src/game.ts `Skin`): plain greys and one red until the owner has picked the hand this
// game is drawn in. Every colour of the game is here.

import type { CardFace, Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";
import { useCardPart } from "../../../packages/shell/src/ui/Words.tsx";
import { RARITIES } from "../content/words.ts";
import kalam from "./fonts/kalam-400.woff2";
import narrow from "./fonts/narrow-400.woff2";
import narrowBold from "./fonts/narrow-700.woff2";

export const INK = { dark: "#1c1c1c", kerb: "#3c3c3c", ground: "#6f6f6f", land: "#8a8a8a", house: "#7c7c7c", water: "#5a666e", wall: "#a9a9a9", glass: "#cfcfcf", line: "#c4c4c4", paper: "#f2f2f2", red: "#b3261e", amber: "#f0b429", moss: "#5f8f57", slate: "#5c7484", plum: "#7d4f78", lawn: "#94bf6a", list: "#ead798", listed: "#f3e6b8", pencil: "#3d3846", biro: "#2a4a94", dusk: "#3f3a63", door: "#5d5750" } as const;

const BODY = '"Helvetica Neue", Arial, sans-serif';
/** What is written by hand: his list (list.tsx). */
export const HAND = '"Kalam", "Comic Sans MS", cursive';

/** The signs of the three rungs in a box of 24: a collar, a tie, a key. Each differs from the others by its shape alone. */
const SIGNS: Readonly<Record<string, string>> = {
  common: "M3 4H21L18 15L12 9L6 15Z",
  uncommon: "M9 2H15L14 7L17 18L12 22L7 18L10 7Z",
  rare: "M7 2A6 6 0 1 0 12.2 11H15V14H18V11H21V7H12.2A6 6 0 0 0 7 2ZM7 6A2 2 0 1 1 6.99 6Z",
};
const RARER: Readonly<Record<string, string>> = { common: "Offered most often.", uncommon: "Offered less often.", rare: "Offered least often of all." };
/** The owner, 2026-12-27: "Rarity is white collar / executive / owner instead of common/uncommon/rare." In the place of the kit's corner. */
function Rung({ face }: { readonly face: CardFace }) {
  const tip = useCardPart({ title: RARITIES[face.rarity] ?? "", line: RARER[face.rarity] ?? "" });
  const sign = SIGNS[face.rarity];
  if (sign === undefined) return null;
  return (
    <span {...tip} data-rarity-mark={face.rarity} role="img" aria-label={RARITIES[face.rarity]} style={{ position: "absolute", right: 5, top: 5, width: 22, height: 22, display: "grid", placeItems: "center", background: `var(--rarity-${face.rarity})`, borderRadius: 3 }}>
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d={sign} fill="var(--card)" fillRule="evenodd" /></svg>
    </span>
  );
}

const grey: Skin = {
  id: "grey",
  title: "Grey",
  tokens: {
    ink: INK.dark, paper: INK.paper, onPaper: INK.dark, ground: INK.ground, line: INK.line, shadow: INK.dark, focus: INK.amber,
    hot: { fill: INK.red, text: INK.paper },
    button: { fill: INK.dark, text: INK.paper, frame: INK.line },
    tip: { fill: INK.paper, text: INK.dark },
    chip: { fill: INK.dark, text: INK.paper, frame: INK.line },
    plate: { fill: INK.dark, text: INK.paper, frame: INK.kerb, trough: INK.kerb, back: INK.dark, health: { hero: INK.moss, enemy: INK.red } },
    card: { fill: INK.paper, text: INK.dark, frame: INK.dark, better: INK.biro, back: { fill: INK.kerb, text: INK.paper }, rarity: { starter: INK.dark, common: INK.kerb, uncommon: INK.slate, rare: INK.red, special: INK.kerb } },
    stage: { keyline: INK.dark, flash: INK.paper, pool: INK.line, dark: INK.dark, rim: INK.line, shade: INK.dark },
  },
  fonts: {
    // The game brings its own narrow letters, first in the list, so that everybody looks at the same: only a Mac has Arial Narrow, and a phone took a font 22 % wider, in which END TURN stuck out (2026-12-30; fonts/cut.py).
    faces: { display: '"Archivo Narrow", "Arial Narrow", "Helvetica Neue", Arial, sans-serif', body: BODY, card: BODY, mono: "Menlo, Consolas, monospace" },
    load(fonts) {
      if (typeof FontFace !== "undefined") for (const [family, url, weight] of [["Kalam", kalam, "400"], ["Archivo Narrow", narrow, "400"], ["Archivo Narrow", narrowBold, "700"]] as const) fonts.add(new FontFace(family, `url("${url}") format("woff2")`, { weight }));
      return loadFaces(fonts, ['400 20px "Kalam"', '400 20px "Archivo Narrow"', '700 20px "Archivo Narrow"']);
    },
  },
  // Where a card is let go, its words say. `works`: over the card's edge, clear of the sign in its corner. Regression (2026-12-28): at the shell's
  // own place the number of his cards it works with lay on that sign, on every card on offer that had one.
  card: { kind: "none", rarity: (face) => <Rung face={face} />, rarityRoom: (face) => (SIGNS[face.rarity] === undefined ? 0 : 24), works: { top: -19, right: -6 } },
  // The game's own, each read as `--game-<name>`: the plan's ground, houses, water and kerbs, the wall of his room, the mirror.
  game: { land: INK.land, list: INK.list, house: INK.house, water: INK.water, kerb: INK.kerb, wall: INK.wall, glass: INK.glass, week: INK.lawn, slate: INK.slate, moss: INK.moss, plum: INK.plum, amber: INK.amber, red: INK.red, dusk: INK.dusk, door: INK.door },
};

export const skins: SkinSet = { skins: [grey], pick: () => grey };
