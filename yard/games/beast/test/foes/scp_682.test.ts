// SCP-682 (mechanics/cage/foes/scp_682.ts): hurt enough in one turn, it grows back in place of its bite.

import { describe, expect, it } from "vitest";
import { GROWS } from "../../mechanics/cage/foes/scp_682.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, moveOf, playIn } from "../helpers/foe-fight.ts";

/** Hatred, its hardest bite, and a hand of cards that each scare it. */
const fight = (opts: Parameters<typeof foeFight>[2] = {}): FoeFight => foeFight([{ key: "scp_682", move: "Hatred" }], Array.from({ length: 12 }, () => "surprise" as const), opts);
const fright = (f: FoeFight): number => lineOf(f, 0).fright;
/** Card after card at it until its sign changes. */
function hurt(f: FoeFight): { readonly before: FoeFight; readonly after: FoeFight } {
  let g = f;
  for (let i = 0; i < f.hand.length; i++) {
    const next = playIn(g, i, 0);
    if (moveOf(next, 0) !== moveOf(f, 0)) return { before: g, after: next };
    g = next;
  }
  throw new Error("its sign never changed");
}

describe("SCP-682", () => {
  it("changes its sign as the turn's Fright on it reaches the number it says, and then mends and does not bite", () => {
    const { before, after } = hurt(fight());
    expect(fright(before)).toBeLessThan(GROWS.at);
    expect(fright(after)).toBeGreaterThanOrEqual(GROWS.at);
    expect(moveOf(after, 0)).toBe(`Grow It Back: mends ${GROWS.back}`);
    const turn = asShown(after);
    expect([turn.lost, fright(turn.after)]).toEqual([0, fright(after) - GROWS.back]);
  });

  it("bites, and mends nothing, on a turn that gave it less", () => {
    const { before } = hurt(fight());
    const turn = asShown(before);
    expect([turn.lost, fright(turn.after)]).toEqual([16, fright(before)]);
  });

  it("counts each turn's Fright by itself, and goes on with its own order after it", () => {
    const { before, after } = hurt(fight({ pile: Array.from({ length: 20 }, () => "surprise" as const) }));
    const next = asShown(before).after;
    const goesOn = moveOf(next, 0);
    expect(goesOn).toBe("Hard to Destroy 10");
    expect(moveOf(asShown(after).after, 0)).toBe(goesOn);
    const hand = [...next.s.screen.screen === "encounter" ? next.s.screen.enc.piles.hand : []].map((h) => h.uid);
    expect(moveOf(playIn({ ...next, hand }, 0, 0), 0)).toBe(goesOn);
  });
});
