// SCP-096 (mechanics/cage/foes/scp_096.ts): it only sobs until he aims a card at it, and then runs at him every turn.

import { describe, expect, it } from "vitest";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, moveOf, playIn } from "../helpers/foe-fight.ts";

const HAND = ["surprise", "surprise", "hello", ["prize", 0]] as const;
const [AIMED, AGAIN, NOISE, PRIZE] = [0, 1, 2, 3];
const lost = (f: FoeFight): number => asShown(f).lost;

describe("SCP-096", () => {
  it("sobs for what it says until a card is aimed at it, and then runs at him for what it says, that turn and every turn after", () => {
    const f = foeFight(["scp_096"], HAND, { pile: ["duck"] });
    const [sobs, runs] = /sobs for (\d+)\..* for (\d+) every turn/.exec(lineOf(f, 0).foe!.says)!.slice(1).map(Number);
    const [seen, heard] = [playIn(f, AIMED, 0), playIn(f, NOISE)];
    expect([f, heard, seen, playIn(seen, AGAIN, 0)].map(lost)).toEqual([sobs, sobs, runs, runs]);
    const next = asShown(seen).after;
    expect([moveOf(next, 0), lost(next), lost(asShown(next).after)]).toEqual([`Run at You ${runs}`, runs, runs]);
    expect(lineOf(next, 0).foe!.says).toBe(`You aimed a card at it, so it runs at you for ${runs} every turn.`);
  });

  it("loses the move he takes with a prize, and runs at him the turn after, for the prize was aimed at it", () => {
    const held = playIn(foeFight(["scp_096"], HAND, { pile: ["duck"] }), PRIZE, 0);
    expect([moveOf(held, 0), lost(held), moveOf(asShown(held).after, 0)]).toEqual(["Hesitate", 0, "Run at You 12"]);
  });
});
