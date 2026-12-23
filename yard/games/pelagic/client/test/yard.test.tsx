// Where a card is practised (yard.tsx): her gang on its stones, and the pair of the one pointed at. On a phone the pairs slide.
// That every key has its control there on both is shop.test's and stops.test's.

import { describe, expect, it } from "vitest";
import { moveOf } from "../turns.ts";
import { faceOf } from "../cards.tsx";
import type { Learner } from "../yard.tsx";
import { kindsOf, yardLay } from "../yard.tsx";

describe("the yard", () => {
  // The owner, 2026-12-23: every card of a list is read at once, none smaller for being many; what is pointed at stands beside them.
  it("lays every stone wide enough for its words, and the two cards beside them, never over them", () => {
    for (const [w, h] of [[1560, 690], [1300, 660], [1160, 480]] as const)
      for (const cards of [1, 2] as const)
        for (let n = 1; n <= 40; n++) {
          const lay = yardLay(n, w, h, { cards });
          expect(lay.every, `${n} in ${w}`).toBeGreaterThanOrEqual(286);
          expect(lay.high, `${n} in ${w}`).toBeGreaterThanOrEqual(320);
          expect(lay.across * lay.every + lay.high * cards * (152 / 212), `${n} in ${w}`).toBeLessThan(w);
        }
  });

  it("has one of each kind on its stones, and of its kind the one that goes down", () => {
    const card = (uid: number, name: string): Learner["was"] => ({ uid, card: name, tier: 0, name, type: "pel:follower", rarity: "common", cost: null, symbols: [], upgraded: false, tierMark: null, text: name, upgrade: null }) as unknown as Learner["was"];
    const deck = [card(4, "rockfish"), card(5, "bosun"), card(6, "rockfish"), card(7, "rockfish")];
    const all = deck.map((was) => ({ was, up: faceOf(was, 0), k: null }));
    const seen = (some: typeof all) => kindsOf(some, deck, (uid) => uid === 4).map((k) => [k.was.name, k.was.uid, k.n]).sort();
    expect(seen(all)).toEqual([["bosun", 5, 1], ["rockfish", 6, 3]]);
    // Regression (2026-12-23): the cleaners name one of each kind, and the page said nothing of the two others.
    expect(seen(all.slice(1, 3))).toEqual([["bosun", 5, 1], ["rockfish", 6, 3]]);
  });

  it("is come to and gone from as every other page is, and a card practised there goes on as before", () => {
    for (const stop of ["rest", "service:fence", "service:unknown"]) {
      expect(moveOf(stop, `${stop}:yard`)).toBe("yard");
      expect(moveOf(`${stop}:yard`, stop)).toBe("back");
      expect(moveOf(`${stop}:yard`, "run")).toBe("out");
      expect(moveOf("run", stop)).toBe("into");
    }
    expect(moveOf("rest", "rest")).toBeNull();
  });
});
