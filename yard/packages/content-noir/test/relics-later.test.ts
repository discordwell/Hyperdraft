// The two pieces of a pair that breaks the game are met far apart (the owner, 2026-12-23): one half waits for Act 2, and
// most of those that wait are always on the table of one of its hard fights.

import { describe, expect, it } from "vitest";
import type { GameState, RelicDef, RunState } from "@yard/core";
import { SCHEMA, caseDef, contentHash, initialRun, legalActions, relicPool, rngKeys, seed, step } from "@yard/core";
import { noir } from "../src/index.ts";

const { content } = noir;
const ORDINARY = ["common", "uncommon", "rare"] as const;
const waits: readonly RelicDef[] = Object.values(content.relics).filter((r) => r.acts !== undefined);

const runIn = (act: number, relics: readonly string[] = [], s = 4): RunState =>
  ({ ...initialRun(noir, { seed: seed(s), difficulty: "regular", forced: {}, flags: [] } as never), act, relics } as unknown as RunState);

/** The table a hard fight lays, as it comes up after a choice left alone. */
function tableOf(run: RunState, id: string): readonly string[] {
  const at = caseDef(content, id as never).id;
  const first = { choice: "eliteRelic", options: ["umbrella"] };
  const state = { schema: SCHEMA, contentHash: contentHash(content), run, screen: { screen: "reward", queue: [first], later: [{ choice: "eliteRelic", key: rngKeys.relic({ act: run.act, day: 3, case: at } as never), of: at }], followUps: [], bossClosed: false } } as unknown as GameState;
  const r = step(noir, state, legalActions(noir, state).find((l) => l.action.t === "leaveRelic")!.action);
  if (!r.ok || r.state.screen.screen !== "reward") throw new Error("no table");
  const [now] = r.state.screen.queue;
  return now?.choice === "eliteRelic" ? now.options : [];
}

describe("the half of a pair that waits", () => {
  it("is in no offer of Act 1, and in every later act's", () => {
    expect(waits.length).toBeGreaterThan(5);
    const ids = waits.map((r) => r.id);
    expect(relicPool(noir, runIn(1), ORDINARY).filter((r) => ids.includes(r))).toEqual([]);
    for (const act of [2, 3]) expect(relicPool(noir, runIn(act), ORDINARY)).toEqual(expect.arrayContaining(ids));
  });

  it("lies on the table of its hard fight in Act 2 beside another, until it is held", () => {
    const placed = waits.flatMap((r) => (r.place?.at === "case" ? r.place.cases.map((c) => [r.id, c] as const) : []));
    expect(placed.length).toBeGreaterThan(5);
    for (const [relic, at] of placed) {
      const def = caseDef(content, at);
      expect([def.act, def.tier], at).toEqual([2, "elite"]);
      for (const s of [1, 2, 3]) {
        expect(tableOf(runIn(2, [], s), at), at).toContain(relic);
        expect(tableOf(runIn(2, [], s), at).length, at).toBe(content.economy.eliteRelicOffer);
        expect(tableOf(runIn(2, [relic], s), at), at).not.toContain(relic);
      }
    }
    // One of a table's two at the most is fixed: the other is dealt.
    expect(new Set(placed.map(([, at]) => at)).size).toBe(placed.length);
  });
});
