// The page's inks and type. The inks are the book's (book/manner.ts). The type is Texturina for names and numbers, which has
// a pen's edge, and Alegreya for words, with its heaviest figures (both under the Open Font License, whose texts lie beside
// the files). Neither is set in capitals.

import type { Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";
import { INK } from "./inks.ts";
import { MANNER } from "./book/manner.ts";
import book from "./fonts/alegreya-500.woff2";
import bookBold from "./fonts/alegreya-700.woff2";
import bookFigures from "./fonts/alegreya-figures.woff2";
import pen from "./fonts/texturina-500.woff2";
import penBold from "./fonts/texturina-700.woff2";

export { INK };

type Cut = { readonly family: string; readonly url: string; readonly weight: string; readonly sizeAdjust: string; readonly unicodeRange?: string; /** Its lines set closer than the face asks: over the line and under it. */ readonly room?: readonly [string, string] };
/** Sized so that the small letters of the two stand as tall at the same size. */
const FACES: readonly Cut[] = (["400 600", "700 900"] as const).flatMap((weight, i): Cut[] => [
  { family: "Moult Pen", url: i === 0 ? pen : penBold, weight, sizeAdjust: "104%", room: ["92%", "25%"] },
  ...["Moult Book", "Moult Rules"].flatMap((family): Cut[] => [
    { family, url: i === 0 ? book : bookBold, weight, sizeAdjust: family === "Moult Rules" ? "121%" : "113%", room: family === "Moult Rules" ? ["68%", "23%"] : ["72%", "25%"] },
    { family, url: bookFigures, weight, sizeAdjust: family === "Moult Rules" ? "126%" : "118%", unicodeRange: "U+30-39", room: family === "Moult Rules" ? ["65%", "22%"] : ["70%", "23%"] },
  ]),
]);

/** The faces as a stylesheet: a page drawn before the script has come has its type too (look.ts). */
export const FACES_CSS = FACES.map((f) => `@font-face{font-family:"${f.family}";src:url("${f.url}") format("woff2");font-weight:${f.weight};size-adjust:${f.sizeAdjust};font-display:block${f.room === undefined ? "" : `;ascent-override:${f.room[0]};descent-override:${f.room[1]};line-gap-override:0%`}${f.unicodeRange === undefined ? "" : `;unicode-range:${f.unicodeRange}`}}`).join("\n");

const DISPLAY = `"${MANNER.book.display}", "Iowan Old Style", Georgia, serif`;
const BODY = `"${MANNER.book.body}", "Iowan Old Style", Georgia, serif`;

export const plain: Skin = {
  id: "plain",
  title: "Plate",
  tokens: {
    // The shell's names are for a dark page: `ink` is what lies behind, `paper` what is written on it.
    ink: INK.flake,
    paper: INK.iron,
    onPaper: INK.flake,
    ground: INK.chalk,
    line: INK.line,
    shadow: INK.cast,
    focus: INK.sky,
    hot: { fill: INK.horn, text: INK.iron },
    button: { fill: INK.flake, text: INK.iron, frame: INK.iron },
    tip: { fill: INK.iron, text: INK.flake },
    chip: { fill: INK.flake, text: INK.iron, frame: INK.line },
    plate: { fill: INK.flake, text: INK.iron, frame: INK.line, trough: INK.hollow, back: INK.flake, health: { hero: INK.sky, enemy: INK.chafer, boss: INK.umber } },
    card: { fill: INK.flake, text: INK.iron, frame: INK.iron, back: { fill: INK.lobster, text: INK.flake }, rarity: { starter: INK.line, common: INK.iron, uncommon: INK.verdigris, rare: INK.hornDark, special: INK.line } },
    stage: { keyline: null, flash: INK.flake, pool: INK.cast, dark: INK.iron, rim: INK.line, shade: INK.cast },
  },
  card: { rarity: () => null, rarityRoom: () => 0, frame: "game", upgrade: { w: 168, h: 235 } },
  fonts: {
    faces: { display: DISPLAY, body: BODY, card: `"Moult Rules", ${BODY}`, mono: BODY },
    load: (fonts) => loadFaces(fonts, [...new Set(FACES.map((f) => `${f.weight.slice(-3) === "900" ? 700 : f.weight.slice(-3)} 18px "${f.family}"`))]),
  },
  game: {
    cast: INK.cast, hollow: INK.hollow, lobster: INK.lobster, sky: INK.sky, verdigris: INK.verdigris, horn: INK.horn, "horn-dark": INK.hornDark, chafer: INK.chafer, umber: INK.umber, flake: INK.flake, iron: INK.iron,
    wall: INK.hollow, floor: INK.chalk, block: INK.hollow, deep: INK.cast, lit: INK.flake,
  },
};

/** The drawing inks of the stand-ins (art.tsx), from the skin. */
export const DRAW = { ground: INK.chalk, wall: INK.flake, line: INK.line, paper: INK.flake, ink: INK.iron, hero: INK.lobster, enemy: INK.umber, boss: INK.iron, light: INK.horn, green: INK.verdigris, cast: INK.cast } as const;

export const skins: SkinSet = { skins: [plain], pick: () => plain };
