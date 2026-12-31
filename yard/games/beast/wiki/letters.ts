// The letters of the wiki's pages: the two of the game (../client/faces.ts), the loud one for headings and names, the plain one for all that is read.

import { fileURLToPath } from "node:url";
import type { Letters } from "../../../packages/wiki/src/site/letters.ts";

const PLAIN = '"Beast Plain", Arial, sans-serif';
export const letters: Letters = {
  from: fileURLToPath(new URL("../client/fonts", import.meta.url)),
  files: [
    // As wide as the face the site's headings were set for.
    { family: "Beast Loud", file: "beast-loud.woff2", weight: "100 900", size: 82 },
    { family: "Beast Plain", file: "beast-plain.woff2", weight: "100 640" },
    { family: "Beast Plain", file: "beast-plain-bold.woff2", weight: "650 900" },
  ],
  licences: ["Anton-OFL.txt", "Plex-OFL.txt"],
  faces: { display: '"Beast Loud", "Arial Narrow", Arial, sans-serif', text: PLAIN, label: PLAIN },
};
