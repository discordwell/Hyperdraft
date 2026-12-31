// The letters of the wiki's pages: Archivo in the game's two cuts (../client/letters.ts), the one that leans for headings and names, the upright one for all that is read.

import { fileURLToPath } from "node:url";
import type { Letters } from "../../../packages/wiki/src/site/letters.ts";

const READ = '"Archivo Words", Arial, sans-serif';
export const letters: Letters = {
  from: fileURLToPath(new URL("../client/fonts", import.meta.url)),
  files: [
    // As wide as the face the site's headings were set for.
    { family: "Archivo Cut", file: "archivo-cut.woff2", weight: "100 900", stretch: "62% 68%", size: 74 },
    { family: "Archivo Words", file: "archivo-words.woff2", weight: "450 700", stretch: "83% 90%" },
  ],
  licences: ["Archivo-OFL.txt"],
  faces: { display: '"Archivo Cut", "Arial Narrow", Arial, sans-serif', text: READ, label: READ },
  // As the game parts them (../client/kit.tsx `.display`), and a little more on the site's smaller names.
  apart: 0.14,
};
