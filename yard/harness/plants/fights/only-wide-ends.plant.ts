// A control for `fights.every-fight-ends` (ledger B5.29-fights-end): a fight the strongest player stalls in and a player
// five times as wide ends. It is the player's to mend, never the game's: the gate lists it and passes. The reading is
// written as the sim's reader would write it (`FightEnds`), since the narrow player's stall is a property of a search,
// not of the fixture's content.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { contentHash } from "../../../packages/core/src/index.ts";
import type { FightEnds } from "../../../packages/sim/src/index.ts";
import type { Ctx, Game, Plant } from "../../checks/types.ts";

/** A reading of `game` with these long fights, written where the gate reads it under the plant's own run folder. */
export function plantEnds(game: Game, ctx: Ctx, plant: string, long: FightEnds["long"]): Ctx {
  const verdict = long.some((f) => f.fault === "game") ? "game" : long.length > 0 ? "player" : "ends";
  const r: FightEnds = {
    tool: "fight-ends",
    game: ctx.gameId,
    contentHash: contentHash(game.content),
    arm: "the strongest player, hard, planted",
    player: { bot: "t2" },
    wider: { bot: "t2" },
    width: 5,
    fights: 40,
    fence: { from: "ordinary", fights: 40, q1: 3, median: 4, q3: 5, far: 11, cap: 100 },
    long,
    verdict,
    reasons: long.map((f) => f.says),
  };
  const runs = join(ctx.root, "loops", ".cache", "plants", plant, "runs");
  rmSync(runs, { recursive: true, force: true });
  const file = join(runs, ctx.gameId, "lab", "fight-ends.json");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(r));
  return { ...ctx, plant, runs };
}

/** One long fight in the first act's cold open. */
export function longFight(game: Game, fault: "game" | "player", o: { readonly turns?: number; readonly wider?: number } = {}): FightEnds["long"][number] {
  const id = game.content.acts[0].coldOpens[0]!;
  const c = game.content.cases[id]!;
  const turns = o.turns ?? 100;
  const wider = o.wider ?? (fault === "game" ? 100 : 6);
  return {
    seed: 1000003,
    fight: 0,
    case: id,
    name: c.name,
    tier: c.tier,
    act: c.act,
    player: { turns, end: "capped", hpLost: 0, foeHpLost: 0 },
    wider: { turns: wider, end: fault === "game" ? "capped" : "won", hpLost: 0, foeHpLost: 30 },
    fault,
    why: fault === "game" ? [{ why: "no-health", turns: 20 }] : [{ why: "player-waits", turns: 20 }],
    board: "turn 100: the foes stand at full health behind their Block; the hand holds only Block",
    says: `${c.name} ran ${turns} turns`,
  };
}

const plant: Plant = {
  id: "fights.only-wide-ends",
  rows: ["B5.29-fights-end"],
  what: "a fight the strongest player stalls in and a player five times as wide wins in six turns: the player's, listed and passed",
  async make(game, ctx) {
    return { game, ctx: plantEnds(game, ctx, plant.id, [longFight(game, "player")]) };
  },
};

export default plant;
