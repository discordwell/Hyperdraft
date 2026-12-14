// An owner's rule of the game's mechanic that no promise of the plan names (harness unit HY-b; last-train's LN214, LN215
// and LN218, only-skating's LN262 and LN263): in a scratch root, the ledger holds one game row bound to
// `engine.promise-examples`, the plan's one promise names nothing, and a test shows that promise. The check must fail it.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";

export const RULE = "LN9001";

/** A scratch root whose ledger binds `rule` of `gameId` to the check, with a test naming promise 1. */
export function ruleRoot(root: string, gameId: string, rule: string): string {
  const dir = join(root, "loops", ".cache", "plants", "engine.rule-unpromised", "root");
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(join(dir, "harness", "ledger"), { recursive: true });
  mkdirSync(join(dir, "games", gameId, "test"), { recursive: true });
  writeFileSync(join(dir, "harness", "ledger", "rows.json"), JSON.stringify([{ id: rule, rule: "A card in hand is played or installed.", scope: `game:${gameId}`, holder: { kind: "check", id: "engine.promise-examples" } }]));
  writeFileSync(join(dir, "games", gameId, "test", "promise.test.ts"), "// promise 1\n");
  return dir;
}

const plant: Plant = {
  id: "engine.rule-unpromised",
  rows: ["L52-examples"],
  what: "an owner's rule of the game's mechanic is bound to the check, and no promise of the plan names it",
  async make(game, ctx) {
    return { game, ctx: { ...ctx, root: ruleRoot(ctx.root, ctx.gameId, RULE), plan: { ...ctx.plan, promises: ["Cards are drawn five at a time."] }, plant: plant.id } };
  },
};

export default plant;
