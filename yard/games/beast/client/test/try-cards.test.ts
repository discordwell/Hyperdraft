// The pages that open on a new card in the first hand (client/try-cards.ts).

import { describe, expect, it } from "vitest";
import { engine } from "../engine.tsx";
import { TRY_STARTS } from "../try-cards.ts";
import { encounterOf } from "../table.tsx";

describe("a start for a look at a card", () => {
  it.each(Object.keys(TRY_STARTS).filter((name) => !name.includes("the-eight")))("%s has it in the first hand of five, and it can be played", (name) => {
    for (const n of [1, 2]) {
      const o = engine.observe(engine.starts![name]!(n) as never), enc = encounterOf(o)!;
      const first = enc.hand[0]!;
      expect([enc.turn, enc.hand.length, `try-${(first.card as string).slice(6).replaceAll("_", "-")}${first.tier > 0 ? "-better" : ""}`]).toEqual([1, 5, name]);
      const plays = engine.legal(o).filter((l) => l.action.t === "play");
      // Just a Rehearsal waits for a card to have been played.
      expect(plays.some((l) => l.action.t === "play" && l.action.card === first.uid)).toBe(!name.includes("rehearsal"));
      expect(plays.length).toBeGreaterThan(3);
    }
  });

  it.each(["try-the-eight", "try-the-eight-better"])("%s has the eight in the first two hands", (name) => {
    const named = (o: ReturnType<typeof engine.observe>) => encounterOf(o)!.hand.map((h) => `${(h.card as string).slice(6)}${h.tier}`);
    const tier = name.endsWith("better") ? 1 : 0;
    const start = engine.starts![name]!(1);
    expect(named(engine.observe(start)).sort()).toEqual(["crowd_barrier", "monster_vents", "stage_dive", "trick_or_treat", "turn_it_up"].map((k) => `${k}${tier}`));
    const next = engine.step(start, engine.legal(engine.observe(start)).find((l) => l.action.t === "endTurn")!.key);
    if (!next.ok) throw new Error("the first turn does not end");
    expect(named(engine.observe(next.state)).sort()).toEqual([`dinner_gong${tier}`, `final_round${tier}`, "hello0", "help_me_out0", `reaction_shot${tier}`]);
  });
});
