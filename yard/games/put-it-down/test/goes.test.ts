// The number on whatever is offered (content/goes.ts), as its page asks for it. The owner, 28 December 2026 (BRIEF 5.237): "It shows
// you at a glance how many cards in your deck interact with it", and "I do like my "unstated combos" where you kind of have to figure it out."

import { describe, expect, it } from "vitest";
import { together } from "../content/goes.ts";
import { words } from "../content/words.ts";
import { CARDS } from "../fight/cards.ts";
import { comesTo } from "../fight/door.ts";

const key = (id: string) => ({ card: id, tier: 0 }), ids = Object.keys(CARDS);

describe("what is on offer", () => {
  it("counts every key of the deck that it is paid for", () => {
    const counts = ids.filter((id) => /in your deck/.test(words.card(id, 0).text));
    expect(counts.length).toBeGreaterThan(0);
    for (const id of counts) {
      // Two of them, since the first is never paid.
      const paid = ids.filter((x) => comesTo(id, 0, [{ id: x, level: 0 }, { id: x, level: 0 }])! > comesTo(id, 0, [])!);
      expect(paid.filter((x) => !together(key(id), key(x))), id).toEqual([]);
    }
  });

  it("tells nothing that no sentence says: As We Were is better with one more throw, and does not speak of it", () => {
    expect(words.reads(words.face("aswere", 0).does)).toContain("tip");
    expect(together(key("aswere"), key("geton"))).toBe(false);
    // Good for anybody, and what goes with them best is said nowhere (content/artifacts.ts).
    for (const thing of ["cushion", "chair"]) expect(ids.filter((id) => together({ thing }, key(id))), thing).toEqual([]);
  });
});
