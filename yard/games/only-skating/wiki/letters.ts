// The letters of the wiki's names and labels, League Gothic out of the game's own folder and as large as the game draws it (../client/skin.tsx): a phone has none.

import { fileURLToPath } from "node:url";
import type { Letters } from "../../../packages/wiki/src/site/letters.ts";

export const letters: Letters = {
  from: fileURLToPath(new URL("../client/fonts", import.meta.url)),
  files: [{ family: "League Gothic", file: "league-gothic-400.woff2", weight: "100 900", size: 125 }],
  licences: ["OFL.txt"],
};
