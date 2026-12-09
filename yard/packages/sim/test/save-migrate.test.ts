// X4: a save of schema 12 (cards and offers with `upgraded`) reads as this build's state (core run/save.ts migrateSave).
// The schema-12 saves here are this build's states written back the old way, at the screens that hold cards or offers:
// a board after Study upgraded a card, a card reward, the Fence. Each reads back equal to the state it was made from.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { SCHEMA, legalActions, migrateSave, newRun, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { greedyPolicy, rand } from "../src/index.ts";

/** This build's state written as schema 12 wrote it: `upgraded` in place of `tier`, in the same place. */
function asSchema12(state: GameState): unknown {
  const old = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).map(([k, v]) => (k === "tier" ? ["upgraded", (v as number) > 0] : [k, v])));
  const json = JSON.parse(JSON.stringify(state)) as Record<string, unknown> & { run: { deck: Record<string, Record<string, unknown>> }; screen: Record<string, unknown> };
  json["schema"] = 12;
  json.run.deck = Object.fromEntries(Object.entries(json.run.deck).map(([u, c]) => [u, old(c)]));
  const sc = json.screen as { screen: string; queue?: { choice: string; options: Record<string, unknown>[] }[]; stock?: { cards: { offer: Record<string, unknown> }[] } };
  if (sc.screen === "reward") for (const q of sc.queue!) if (q.choice === "card") q.options = q.options.map(old);
  if (sc.screen === "fence") for (const c of sc.stock!.cards) c.offer = old(c.offer);
  return json;
}

/** States of seeded runs the greedy bot plays, until a card reward, the Fence and a board with an upgraded card have each been seen. */
function screens(): Map<string, GameState> {
  const seen = new Map<string, GameState>();
  for (let run = 1; run <= 20 && seen.size < 3; run++) {
    const r = rand(run);
    let s = newRun(noir, { seed: seed(run), difficulty: "regular" });
    for (let i = 0; i < 6000 && s.screen.screen !== "over" && seen.size < 3; i++) {
      const legal = legalActions(noir, s);
      // The Fence and Study when the board offers them, so both are visited; otherwise the greedy bot's choice.
      const off = legal.find((l) => l.action.t === "offDuty" && l.action.what === (seen.has("fence") ? "study" : "fence"));
      const pick = off ?? greedyPolicy(r, legal, s, noir);
      const next = step(noir, s, pick.action);
      if (!next.ok) throw new Error("rejected");
      s = next.state;
      if (s.screen.screen === "reward" && s.screen.queue[0]?.choice === "card") seen.set("reward", s);
      if (s.screen.screen === "fence") seen.set("fence", s);
      if (s.screen.screen === "board" && Object.values(s.run.deck).some((c) => c.tier > 0)) seen.set("upgraded", s);
    }
  }
  return seen;
}

describe("a schema-12 save is migrated (X4, card tiers)", () => {
  const states = screens();

  it("reaches a reward, the Fence and a board with an upgraded card", () => {
    expect([...states.keys()].sort()).toEqual(["fence", "reward", "upgraded"]);
  });

  for (const name of ["reward", "fence", "upgraded"]) {
    it(`${name}: the old save reads back as the state it was written from`, () => {
      const state = states.get(name)!;
      const back = migrateSave(asSchema12(state));
      expect(back.schema).toBe(SCHEMA);
      expect(JSON.stringify(back)).toBe(JSON.stringify(state));
    });
  }

  it("a save of this build's schema reads as it is; another schema is refused by name", () => {
    const state = states.get("fence")!;
    expect(migrateSave(JSON.parse(JSON.stringify(state)))).toEqual(state);
    expect(() => migrateSave({ ...state, schema: 11 })).toThrow("schema 11");
    expect(() => migrateSave({ run: {} })).toThrow("no schema");
  });
});
