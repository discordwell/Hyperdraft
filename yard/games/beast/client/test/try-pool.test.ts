// The start for a look at a wave of the pool's changed cards (client/try-pool.ts): a run on Hard that holds each of them.

import { describe, expect, it } from "vitest";
import { kindId } from "../../mechanics/cage/cards.ts";
import { engine } from "../engine.tsx";
import type { BeastState } from "../shape.tsx";
import { encounterOf } from "../table.tsx";
import { POOL_STARTS, WAVES } from "../try-pool.ts";

describe("a start with a wave of the pool's cards", () => {
  it.each(Object.keys(POOL_STARTS))("%s is one of the engine's, on Hard, with every card of the wave in the deck", (name) => {
    const s = engine.starts![name]!(3) as BeastState;
    expect(s.run.difficulty).toBe("hard");
    const deck = Object.values(s.run.deck).map((c) => c.card);
    expect(WAVES[name as keyof typeof WAVES].filter((k) => !deck.includes(kindId(k)))).toEqual([]);
    expect(engine.legal(engine.observe(s)).length).toBeGreaterThan(0);
  });
  it.each(["try-pool-2", "try-pool-3"] as const)("%s has its cards in the first two hands", (name) => {
    const named = (o: ReturnType<typeof engine.observe>) => encounterOf(o)!.hand.map((h) => (h.card as string).slice(6));
    const start = engine.starts![name]!(1), first = engine.observe(start);
    const next = engine.step(start, engine.legal(first).find((l) => l.action.t === "endTurn")!.key);
    if (!next.ok) throw new Error("the first turn does not end");
    const hands = [named(first), named(engine.observe(next.state))];
    expect(hands.map((h) => h.length)).toEqual([5, 5]);
    expect(hands.flat()).toEqual(expect.arrayContaining([...WAVES[name]]));
  });
});
