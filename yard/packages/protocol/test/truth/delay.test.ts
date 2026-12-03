// V11: every effect stored for a turn happens at the start of that turn, in
// the order stored, even when one of them stops for a choice (review R4).

import { describe, expect, it } from "vitest";
import { legalActions } from "@yard/core";
import { POST, act, caseOf, enc, end, gameWith, play, skill, start } from "./helpers.ts";

const later = skill("truth_later", ["boot"], [
  { op: "delay", effect: [{ op: "scry", n: 1 }] },
  { op: "delay", effect: [{ op: "block", amount: 5 }] },
]);
const g = gameWith({
  cards: [later],
  cases: [caseOf("truth_delay", { enemies: [POST], steps: [{ key: "s1", goals: [{ goal: "symbols", accepts: ["boot"], count: 20 }] as never }] })],
});

describe("effects stored for next turn (V11)", () => {
  it("a stored effect that stops for a scry keeps the stored effects after it: they happen once the scry is answered", () => {
    let s = start(g, { case: "truth_delay", deck: ["truth_later", ...Array<string>(11).fill("jab")] });
    s = play(g, s, 1);
    expect(enc(s).delayed).toHaveLength(2);
    s = end(g, s);
    expect(enc(s).pending?.choice.choice).toBe("scryPlace");
    while (enc(s).pending !== null) s = act(g, s, legalActions(g, s)[0]!.action).state;
    expect(enc(s).player.block).toBe(5);
    expect(enc(s).delayed).toEqual([]);
  });
});
