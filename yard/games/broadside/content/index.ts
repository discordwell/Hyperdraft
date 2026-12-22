// What the players, the tests and the tools import: the game, and what its handbook says (wiki/pages.ts). The page imports
// game.ts instead: the shell's file of the handbook's words is written beside it (`ask`).

import { createHash } from "node:crypto";
import { TITLE } from "./names.ts";
import { askPages } from "../wiki/pages.ts";
import type { AskFile } from "../../../packages/wiki/src/registry.ts";

export * from "./game.ts";

/** What the shell's Rules panel and the site read, written beside the page as it is built. */
export const ask: AskFile = { v: 1, game: "broadside", title: TITLE, build: createHash("sha256").update(JSON.stringify(askPages)).digest("hex").slice(0, 16), pages: askPages };
