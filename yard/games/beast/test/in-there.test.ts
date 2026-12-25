// What he is told of SCP-3125 before he goes in is what stands there. Regression (a reader, 2026-12-25): nothing told how much
// Fright it takes or how hard it hits, and two took the W for it. From yard/:
//   node_modules/.bin/vitest run games/beast/test/in-there.test.ts

import { describe, expect, it } from "vitest";
import type { CaseId, GameEvent, GameState } from "../../../packages/core/src/index.ts";
import { createLog, encSim, legalAction, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { SCP_3125_FIGHTS } from "../content/act3/index.ts";
import { game } from "../content/index.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { inThere } from "../mechanics/cage/gate.ts";

const [FIRST, AGAIN] = SCP_3125_FIGHTS.map((c) => c.id) as [CaseId, CaseId];
const leaves = (xs: readonly unknown[]): GameEvent[] => xs.flatMap((x) => ("children" in (x as object) ? leaves((x as { children: unknown[] }).children) : [x as GameEvent]));

/** A fight he only stands through: the nerve of each of the things with this name, in the order they come, and what he is hit for each turn. */
function stoodThrough(kase: CaseId, name: string, difficulty: "regular" | "hard", turns: number): { readonly nerve: readonly number[]; readonly hits: readonly number[] } {
  const deck = Array.from({ length: 10 }, () => ({ card: kindId("duck"), upgraded: false, tier: 0 }));
  let s: GameState = encounterState(game, { caseId: kase, difficulty, soured: false, deck, relics: [], flags: [], hp: 70 }, 1);
  s.run.act = 3;
  const nerve = new Map<number, number>(), hits: number[] = [];
  for (let n = 0; n < turns; n++) {
    s = structuredClone(s);
    s.run.hp = s.run.maxHp = 9999;
    for (const e of encSim({ game, state: s, log: createLog(false) }).enc.enemies) if (game.content.enemies[e.enemy]!.name === name) nerve.set(e.uid, e.maxHp);
    const r = step(game, s, legalAction(game, s, "endTurn:press")!.action);
    if (!r.ok) throw new Error("the turn does not end");
    hits.push(leaves(r.events).reduce((sum, e) => sum + (e.e === "hit" && e.target.unit === "player" ? e.amount : 0), 0));
    s = r.state;
  }
  return { nerve: [...nerve.values()], hits };
}

describe("what the way in to SCP-3125 says", () => {
  it.each(["regular", "hard"] as const)("is how much Fright each takes and how hard it hits there, on %s", (difficulty) => {
    const first = stoodThrough(FIRST, "SCP-3125", difficulty, 4), second = stoodThrough(AGAIN, "Giant Limb", difficulty, 6);
    expect([first.nerve.length, second.nerve.length]).toEqual([1, 5]);
    const said = inThere(game, { difficulty }).match(/\d+/g)!.map(Number);
    expect(said).toEqual([first.nerve[0], Math.max(...first.hits), second.nerve[0], second.nerve.at(-1), second.hits.find((n) => n > 0)]);
  });
});
