// The site of the wiki in the game's own inks (packages/wiki/src/site/look.ts), all of them from the table the game's page
// takes its own from (client/book/manner.ts): vellum, brown-black words, blue for what may be pressed, red for a blow.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { WikiLook } from "../../../packages/wiki/src/site/look.ts";
import { MANNER } from "../client/book/manner.ts";

const { ink, book } = MANNER;

/** A file as an address that carries it. */
const held = (url: string | URL, type: string): string => `data:${type};base64,${readFileSync(fileURLToPath(url)).toString("base64")}`;

/** "Moult" as the title page writes it (client/pages/style.ts `.m-name`), in its own pen; and the box it fills at 100 px. */
const NAME = { w: 274, h: 86, foot: 82 };
const name = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${NAME.w} ${NAME.h}"><style>@font-face{font-family:P;src:url(${held(new URL("../client/fonts/texturina-700.woff2", import.meta.url), "font/woff2")})}</style><text x="0" y="${NAME.foot}" font-family="P, Georgia, serif" font-size="100" letter-spacing="-1.5" textLength="271.4" fill="${ink.lobster}">Moult</text></svg>`;

const FACE = '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif';
const words = { text: ink.iron, head: ink.iron, mark: ink.lobster, soft: "#6b5238", line: ink.line };

export const LOOK: WikiLook = {
  page: { ...words, fill: ink.chalk, foot: ink.chalk },
  box: { ...words, fill: ink.flake },
  // A card's cost stands in its mark, written in its line.
  card: { ...words, fill: ink.flake, mark: ink.horn, line: ink.iron },
  foe: ink.hornDark,
  // The gold of a rare card's window, as dark as a line on vellum wants it.
  rarity: { uncommon: { ink: ink.verdigris, name: "green" }, rare: { ink: book.fillet.low, name: "gold" } },
  behind: `${ink.vellum} url("${held(book.vellum.url, "image/webp")}") 0 0 / ${book.vellum.px}px`,
  shape: { card: "5 / 3", foe: "4 / 3" },
  name: { svg: name, shape: NAME.w / NAME.h },
  front: "hero/idle",
  faces: { display: FACE, text: FACE, label: FACE },
};
