// SCP-173 and SCP-096 (mechanics/cage/foes/famous.ts): what each says is what the cage does with a card aimed at it.

import { describe, expect, it } from "vitest";
import { asShown, foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";

describe("SCP-173", () => {
  it("makes no move after a card aimed at it, and its move after one that was only loud", () => {
    const f = foeFight(["scp_173", "moth"], ["surprise", "hello"]);
    expect(lineOf(f, 0).foe?.says).toContain("aim a card at it, and it loses its next move");
    const [none, seen, heard] = [f, playIn(f, 0, 0), playIn(f, 1)].map((g) => asShown(g).lost);
    expect(none! - seen!).toBe(6);
    expect(heard).toBe(none);
  });
});

describe("SCP-096", () => {
  it("hits as much harder as it says for each card aimed at it, and no harder for a noise", () => {
    const f = foeFight(["scp_096"], ["surprise", "surprise", "hello"]);
    const more = Number(/its hits (\d+) harder/.exec(lineOf(f, 0).foe!.says)![1]);
    const lost = (g: typeof f): number => asShown(g).lost;
    const once = playIn(f, 0, 0);
    expect([lost(once), lost(playIn(once, 1, 0)), lost(playIn(f, 2))].map((n) => n - lost(f))).toEqual([more, 2 * more, 0]);
  });
});
