// SCP-2303, the Thirsty Ink (mechanics/cage/foes/ink.ts): each card he keeps frightens it as his turn ends, before the door is judged.

import { describe, expect, it } from "vitest";
import { SHEET } from "../../mechanics/cage/foes/ink.ts";
import type { Told } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";

const blanks = (t: Pick<Told, "signs">) => t.signs.filter((x) => x.kind === "blanks");

describe("SCP-2303, the Thirsty Ink", () => {

  it("counts the cards Wait For It keeps, and each of two takes it for every card", () => {
    const kept = asShown(playIn(foeFight(["ink", "security"], ["wait_for_it", "duck", "duck"]), 0));
    expect(blanks(kept).map((x) => ("cards" in x.on ? x.on.cards.length : 0))).toEqual([2]);
    const two = asShown(foeFight(["ink", "ink"], ["duck"]));
    expect([0, 1].map((i) => lineOf(two.after, i).fright)).toEqual([SHEET, SHEET]);
  });
});
