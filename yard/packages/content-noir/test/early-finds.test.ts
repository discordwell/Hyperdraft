// Nothing is held back until a later act (the owner, 2026-12-27: "if you find a combo enabler early you can build your run
// around it. I mean you still have to earn that dead branch or ice cream win"). What lies with one man of a later act lies
// there every time, and is dealt from the first day too.

import { describe, expect, it } from "vitest";
import type { GameState, RelicDef, RunState } from "@yard/core";
import { SCHEMA, caseDef, contentHash, initialRun, legalActions, relicPool, rngKeys, seed, step } from "@yard/core";
import { noir } from "../src/index.ts";

const { content } = noir;
const ORDINARY = ["common", "uncommon", "rare"] as const;
const dealt: readonly RelicDef[] = Object.values(content.relics).filter((r) => (ORDINARY as readonly string[]).includes(r.rarity) && (r.place === undefined || r.place.at === "case"));

const runIn = (act: number, relics: readonly string[] = [], s = 4): RunState =>
  ({ ...initialRun(noir, { seed: seed(s), difficulty: "regular", forced: {}, flags: [] } as never), act, relics } as unknown as RunState);

/** The table a hard fight lays, as it comes up after a choice left alone. */
function tableOf(run: RunState, id: string): readonly string[] {
  const at = caseDef(content, id as never).id;
  const first = { choice: "eliteRelic", options: ["umbrella"] };
  const state = { schema: SCHEMA, contentHash: contentHash(content), run, screen: { screen: "reward", queue: [first], later: [{ choice: "eliteRelic", key: rngKeys.relic(at as never), of: at }], followUps: [], bossClosed: false } } as unknown as GameState;
  const r = step(noir, state, legalActions(noir, state).find((l) => l.action.t === "leaveRelic")!.action);
  if (!r.ok || r.state.screen.screen !== "reward") throw new Error("no table");
  const [now] = r.state.screen.queue;
  return now?.choice === "eliteRelic" ? now.options : [];
}

describe("a find", () => {
  it("of any later act can come in the first", () => {
    const first = relicPool(noir, runIn(1), ORDINARY);
    for (const act of [2, 3]) expect(relicPool(noir, runIn(act), ORDINARY).filter((r) => !first.includes(r)), `Act ${act}`).toEqual([]);
    expect(dealt.map((r) => r.id).filter((r) => !first.includes(r)), "lies with one man and nowhere else").toEqual([]);
  });

  it("that a hard fight has of its own lies on its table every time, beside another, until it is held", () => {
    const placed = dealt.flatMap((r) => (r.place?.at === "case" && r.place.too === true ? r.place.cases.map((c) => [r.id, c] as const) : []));
    expect(placed.length).toBeGreaterThan(5);
    for (const [relic, at] of placed) {
      const { act } = caseDef(content, at);
      for (const s of [1, 2, 3]) {
        expect(tableOf(runIn(act, [], s), at), at).toContain(relic);
        expect(tableOf(runIn(act, [], s), at).length, at).toBe(content.economy.eliteRelicOffer);
        expect(tableOf(runIn(act, [relic], s), at), at).not.toContain(relic);
      }
    }
    // One of a table's two at the most is fixed: the other is dealt.
    expect(new Set(placed.map(([, at]) => at)).size).toBe(placed.length);
  });

  it("that a boss has can lie on a hard fight's table before the first boss: seldom, and one in a run", () => {
    const hard = Object.values(content.cases).filter((c) => c.act === 1 && c.tier === "elite").map((c) => c.id);
    const RUNS = 60; let tables = 0, laid = 0;
    for (let s = 1; s <= RUNS; s++) {
      const finds = hard.flatMap((at) => { const t = tableOf(runIn(1, [], s), at); tables++; return t.filter((r) => content.relics[r as never]!.rarity === "boss"); });
      laid += finds.length;
      expect(new Set(finds).size, `seed ${s}`).toBeLessThan(2);
    }
    expect(laid).toBeGreaterThan(0);
    expect(laid / tables).toBeLessThan(0.1);
  });
});
