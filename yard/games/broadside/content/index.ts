// The pack as the tools take it (game.json): the run, and what the game says of itself in its rules (wiki/pages.ts). The
// client takes run.ts instead: the pages stand in a file of their own beside it.

import { createHash } from "node:crypto";
import type { AskFile } from "../../../packages/wiki/src/registry.ts";
import manifest from "../game.json" with { type: "json" };
import { askPages } from "../wiki/pages.ts";

export { fight, run } from "./run.ts";
export const ask: AskFile = { v: 1, game: "broadside", title: manifest.title, relic: ["part", "parts"], build: createHash("sha256").update(JSON.stringify(askPages)).digest("hex").slice(0, 16), pages: askPages };
