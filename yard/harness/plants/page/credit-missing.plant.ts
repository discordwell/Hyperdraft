// A source the game's data names and its pages do not credit (B5.26-licence): the frame fixture with a bible whose
// `credits/` strings hold one line (games/stub-frame/client/planted/credit.ts), as the third game's names SCP-3125, and
// a client and a wiki that credit only what they credited before. `page.credits-shown` must fail on both.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Ctx, Plant } from "../../checks/types.ts";
import { game as scaffold } from "../../scaffold/content/index.ts";
import { FIXTURE, plantedRoot } from "./base.ts";

/** Writes a bible under a planted root whose `credits/` strings hold `line`, as a game's story stage writes one. */
export function plantBible(ctx: Ctx, line: string): void {
  const dir = join(ctx.root, "games", FIXTURE, "bible");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "story.ts"), `export const story = { strings: [{ path: "credits/entries/scp-0000", text: ${JSON.stringify(line)}, story: false }] };\n`);
}

const plant: Plant = {
  id: "page.credit-missing",
  rows: ["B5.26-licence"],
  what: "the frame fixture's bible names a source its credits page and its wiki do not credit",
  async make(_game, ctx) {
    const { LINE } = await import("../../../games/stub-frame/client/planted/credit.ts");
    const planted = plantedRoot(ctx, plant.id, "yard/games/stub-frame/client/index.tsx");
    plantBible(planted, LINE);
    return { game: scaffold, ctx: planted };
  },
};

export default plant;
