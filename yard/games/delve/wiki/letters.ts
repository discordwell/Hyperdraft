// The letters of the wiki's pages: the two of the game (../client/typefaces.ts), the cut ones for headings and names, the plain narrow ones for all that is read.

import { fileURLToPath } from "node:url";
import type { Letters } from "../../../packages/wiki/src/site/letters.ts";
import { NAMES, WORDS } from "../client/type.ts";

const READ = `"${WORDS}", Arial, sans-serif`;
export const letters: Letters = {
  from: fileURLToPath(new URL("../client/fonts", import.meta.url)),
  files: [
    // As wide as the face the site's headings were set for.
    { family: NAMES, file: "delve-names.woff2", weight: "100 900", size: 78 },
    { family: WORDS, file: "delve-words.woff2", weight: "100 640" },
    { family: WORDS, file: "delve-strong.woff2", weight: "650 900" },
  ],
  licences: ["LondrinaSolid-OFL.txt", "FiraSansCondensed-OFL.txt"],
  faces: { display: `"${NAMES}", "Arial Narrow", Arial, sans-serif`, text: READ, label: READ },
};
