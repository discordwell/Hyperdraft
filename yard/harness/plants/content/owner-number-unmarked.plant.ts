// An owner's number built with nothing marking it (P8, the owner: "mark it in the code with a dated comment"): the
// game's ledger holds a kept owner number of its own, and its code and its test hold the value with no dated comment that
// names the row or quotes him. `content.owner-numbers` must fail it.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";

export const PLANTED_ROW = {
  id: "P8-plant",
  date: "2026-12-04",
  quote: "You refuse to drink any more once you've hit ten.",
  rule: "At ten drinks the hero refuses another.",
  mark: "owner-number",
  binding: "kept",
  holder: { kind: "pending", unit: "harness", then: "check:gate:content.owner-numbers" },
  proposed: [],
} as const;

/**
 * A root holding the real ledger and one more row, the game's owner number, and the game's code and test with the value.
 * `marked`: each with the dated comment that quotes the owner, as the first game marks its drink cap.
 */
export function ownerNumberRoot(root: string, gameId: string, plant: string, marked: boolean): string {
  const dir = join(root, "loops", ".cache", "plants", plant);
  rmSync(dir, { recursive: true, force: true });
  const rows = JSON.parse(readFileSync(join(import.meta.dirname, "..", "..", "ledger", "rows.json"), "utf8")) as unknown[];
  mkdirSync(join(dir, "harness", "ledger"), { recursive: true });
  writeFileSync(join(dir, "harness", "ledger", "rows.json"), JSON.stringify([...rows, { ...PLANTED_ROW, scope: `game:${gameId}` }]));
  const comment = marked ? `// 2026-12-04, the owner: "${PLANTED_ROW.quote}"\n` : "";
  mkdirSync(join(dir, "games", gameId, "src"), { recursive: true });
  mkdirSync(join(dir, "games", gameId, "test"), { recursive: true });
  writeFileSync(join(dir, "games", gameId, "src", "economy.ts"), `${comment}export const drunkCap = 10;\n`);
  writeFileSync(join(dir, "games", gameId, "test", "economy.test.ts"), `import { drunkCap } from "../src/economy.ts";\n${comment}if (drunkCap !== 10) throw new Error("cap");\n`);
  return dir;
}

const plant: Plant = {
  id: "content.owner-number-unmarked",
  rows: ["P8"],
  what: "a game's own owner number, built and tested with no dated comment that names it",
  async make(game, ctx) {
    return { game, ctx: { ...ctx, root: ownerNumberRoot(ctx.root, ctx.gameId, plant.id, false), plant: plant.id } };
  },
};

export default plant;
