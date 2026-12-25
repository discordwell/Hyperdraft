// 2026-12-08: a save of schema 12, from before cards had tiers, opens as this build's state (core run/save.ts migrateSave),
// and one that cannot be opened is refused by name.

import { expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { SCHEMA, legalActions, migrateSave, newRun, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { greedyPolicy, rand } from "../src/index.ts";

type Raw = Record<string, unknown>;

/** This build's state as schema 12 wrote it: `upgraded` in place of `tier`, in the deck, a card reward and the Fence's stock. */
function asSchema12(state: GameState): unknown {
  const old = (o: Raw): Raw => Object.fromEntries(Object.entries(o).map(([k, v]) => (k === "tier" ? ["upgraded", (v as number) > 0] : [k, v])));
  const json = JSON.parse(JSON.stringify(state)) as { schema: number; run: { deck: Record<string, Raw> }; screen: { queue?: { choice: string; options: Raw[] }[]; stock?: { cards: { offer: Raw }[] } } };
  json.schema = 12;
  json.run.deck = Object.fromEntries(Object.entries(json.run.deck).map(([u, c]) => [u, old(c)]));
  for (const q of json.screen.queue ?? []) if (q.choice === "card") q.options = q.options.map(old);
  for (const c of json.screen.stock?.cards ?? []) c.offer = old(c.offer);
  return json;
}

/** States of runs the greedy player plays: a card reward, the Fence, and a board with an upgraded card. */
function screens(): Map<string, GameState> {
  const seen = new Map<string, GameState>();
  for (let run = 1; run <= 20 && seen.size < 3; run++) {
    let s = newRun(noir, { seed: seed(run), difficulty: "regular" });
    for (const r = rand(run); s.screen.screen !== "over" && seen.size < 3; ) {
      const legal = legalActions(noir, s);
      const off = legal.find((l) => l.action.t === "offDuty" && l.action.what === (seen.has("fence") ? "study" : "fence"));
      const next = step(noir, s, (off ?? greedyPolicy(r, legal, s, noir)).action);
      if (!next.ok) throw new Error("rejected");
      s = next.state;
      if (s.screen.screen === "reward" && s.screen.queue[0]?.choice === "card") seen.set("reward", s);
      if (s.screen.screen === "fence") seen.set("fence", s);
      if (s.screen.screen === "board" && Object.values(s.run.deck).some((c) => c.tier > 0)) seen.set("upgraded", s);
    }
  }
  return seen;
}

it("an old save reads back as the state it was written from, at every screen that holds cards; another schema is refused by name", () => {
  const states = screens();
  expect([...states.keys()].sort()).toEqual(["fence", "reward", "upgraded"]);
  for (const [name, state] of states) {
    const back = migrateSave(asSchema12(state));
    expect(back.schema).toBe(SCHEMA);
    expect(JSON.stringify(back), name).toBe(JSON.stringify(state));
    expect(migrateSave(JSON.parse(JSON.stringify(state)))).toEqual(state);
  }
  expect(() => migrateSave({ ...states.get("fence")!, schema: 11 })).toThrow("schema 11");
  expect(() => migrateSave({ run: {} })).toThrow("no schema");
});
