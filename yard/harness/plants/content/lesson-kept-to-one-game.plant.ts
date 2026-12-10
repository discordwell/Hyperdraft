// A lesson kept to one game (BRIEF 5.27, the owner: "take all of the iterations that I've done on both this and her mark
// and use that"): a ledger of one row, the first game's, held by a check that runs on every game and carried in that
// game's briefs alone. `content.iterations-carried-census` must list it. `ledgerRoot(..., [])` is a ledger with
// nothing to list.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";

export const KEPT_TO_ONE = {
  id: "B5.14-tease",
  date: "2026-12-06",
  quote: "a turn is teased",
  rule: "A turn in the story's genre or tone is teased by hints that rise act by act.",
  mark: "instruction",
  binding: "kept",
  scope: "game:four-dollars",
  holder: { kind: "check", id: "story.turn-teased" },
  proposed: [],
} as const;

/** A root whose harness holds these rows and carried lines, and nothing else. */
export function ledgerRoot(root: string, plant: string, rows: readonly unknown[], carry: Readonly<Record<string, unknown>>): string {
  const dir = join(root, "loops", ".cache", "plants", plant);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(join(dir, "harness", "ledger"), { recursive: true });
  mkdirSync(join(dir, "harness", "intake"), { recursive: true });
  writeFileSync(join(dir, "harness", "ledger", "rows.json"), JSON.stringify(rows));
  writeFileSync(join(dir, "harness", "intake", "carry.json"), JSON.stringify(carry));
  return dir;
}

const plant: Plant = {
  id: "content.lesson-kept-to-one-game",
  rows: ["LN20"],
  what: "the first game's row, held by a check that runs on every game and carried in that game's briefs alone",
  async make(game, ctx) {
    return { game, ctx: { ...ctx, root: ledgerRoot(ctx.root, plant.id, [KEPT_TO_ONE], { [KEPT_TO_ONE.id]: ["T2", "A4"] }), plant: plant.id } };
  },
};

export default plant;
