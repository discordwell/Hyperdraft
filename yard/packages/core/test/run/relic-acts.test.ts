// A relic offered only at some acts (RelicDef `acts`; pelagic's boss keepsakes, the T4 fixer, 2026-12-19): each boss
// gave either boss's keepsake, where Bill Chip is Broadbill's, Act 1's boss, and the Scrap of Glim's Light Act 2's. Every
// roll of relics reads `relicPool`, the boss's choice of its own included, so a relic that names its acts is in the pool
// at those acts alone. A relic that names none is in it at every act, as every game played before.

import { describe, expect, it } from "vitest";
import type { ActNo, Game, RelicId } from "../../src/index.ts";
import { cloneState, newRun, relicPool, seed } from "../../src/index.ts";
import { noir } from "../../../content-noir/src/index.ts";

const game = noir as unknown as Game;
const bosses = Object.values(game.content.relics).filter((r) => r.rarity === "boss").map((r) => r.id);
const [first, second] = bosses as [RelicId, RelicId];
/** Noir with its first boss relic its Act 1 boss's own and its second its Act 2 boss's. */
const owned: Game = {
  ...game,
  content: { ...game.content, relics: { ...game.content.relics, [first]: { ...game.content.relics[first]!, acts: [1] }, [second]: { ...game.content.relics[second]!, acts: [2] } } },
};

const poolAt = (g: Game, act: ActNo): RelicId[] => {
  const run = cloneState(newRun(g, { seed: seed(3), difficulty: "regular" })).run;
  run.act = act;
  return relicPool(g, run, ["boss"]);
};

describe("a relic offered only at some acts", () => {
  it("is in the boss's pool at its own act alone", () => {
    expect(poolAt(owned, 1)).toContain(first);
    expect(poolAt(owned, 1)).not.toContain(second);
    expect(poolAt(owned, 2)).toContain(second);
    expect(poolAt(owned, 2)).not.toContain(first);
  });

  it("a relic that names no act is in the pool at every act, as before", () => {
    for (const act of [1, 2, 3] as const) expect(poolAt(game, act)).toEqual(bosses);
  });
});
