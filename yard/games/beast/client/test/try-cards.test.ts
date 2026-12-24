// The pages that open on a new card in the first hand (client/try-cards.ts).

import { describe, expect, it } from "vitest";
import { engine } from "../engine.tsx";
import { TRY_STARTS } from "../try-cards.ts";
import { encounterOf } from "../table.tsx";

describe("a start for a look at a card", () => {
  it.each(Object.keys(TRY_STARTS))("%s has it in the first hand of five, and it can be played", (name) => {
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
});
