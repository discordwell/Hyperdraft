// Cracks are damage that waits (2026-12-22): before Work, a foe's tag says what its Cracks take as its turn starts, before
// it moves, and the number is what the foes' turn then takes.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { payloadOf } from "../../mechanics/course/row.ts";
import { afterLine } from "../fight.tsx";
import type { Laid } from "../shape.tsx";
import { turnOf } from "../turn.tsx";

/** The meadow's first fight, its foes with `hp` health, and a row that lays `kinds` from the first block. */
function laid(kinds: readonly KindKey[], hp: number): { readonly s: GameState; readonly row: readonly Laid[] } {
  const case1 = Object.values(game.content.cases).find((c) => c.act === 1)!.id as CaseId;
  const deck = [...kinds, "brace", "brace", "brace"].map((k) => ({ card: kindId(k as KindKey) as never, upgraded: false, tier: 1 }));
  const s = cloneState(encounterState(game, { caseId: case1, difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 90 }, 3));
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  for (const e of s.screen.enc.enemies) e.hp = hp;
  const uid = (k: KindKey): number => Object.entries(s.run.deck).find(([, c]) => c.card === kindId(k))![0] as unknown as number;
  return { s, row: kinds.map((k, at) => ({ uid: Number(uid(k)), at })) };
}

describe("what a foe's Cracks take before it moves is on its tag before Work", () => {
  it("a Wedge's Cracks: the tag's number is the health the foe loses at its turn's start", () => {
    const { s, row } = laid(["wedge"], 50);
    const [front, ...rest] = turnOf(game, s, row)!.after.foes;
    expect([front!.hp, front!.bite]).toEqual([50, 5]);
    expect(rest.map((f) => f.bite)).toEqual(rest.map(() => 0));
    expect(afterLine(front!)).toContain("Its Cracks take 5 more (−5) as its turn starts, before it moves.");
    const r = step(game, s, { t: "endTurn", payload: payloadOf(row) });
    if (!r.ok || r.state.screen.screen !== "encounter") throw new Error("the fight went on");
    expect(r.state.screen.enc.enemies.find((e) => (e.uid as unknown as number) === front!.uid)!.hp).toBe(front!.hp - front!.bite!);
  });

  it("Cracks that take the last of its health: it falls before it moves, and the tag says so", () => {
    const { s, row } = laid(["wedge"], 4);
    const front = turnOf(game, s, row)!.after.foes[0]!;
    expect([front.hp, front.bite, front.down]).toEqual([4, 4, false]);
    expect(afterLine(front)).toBe("4 health left. Its Cracks take the last 4 as its turn starts, so it falls before it moves.");
  });

  // 2026-12-22: read off the foes' turn itself, since what the first leaves behind it bites the next in the same turn.
  it("a foe that falls so leaves its Cracks to the next with Fault Line standing, and they are on the next one's tag", () => {
    const { s, row } = laid(["wedge", "faultline"], 8);
    const [front, next] = turnOf(game, s, row)!.after.foes;
    expect([front!.hp, front!.bite, next!.hp, next!.bite]).toEqual([8, 8, 8, 8]);
    const { s: s0, row: alone } = laid(["wedge"], 5);
    expect(turnOf(game, s0, alone)!.after.foes[1]!.bite).toBe(0);
  });
});
