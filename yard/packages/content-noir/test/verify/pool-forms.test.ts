// The doubled pool's engine forms (the plan's section 5, F1 to F6), each played through the real rules on cards and
// relics planted here from the plan's data: no card or relic file holds them yet. Form F0 is reaim-70.test.ts.

import { describe, expect, it } from "vitest";
import type { Condition, GameState, RelicDef, StaticMod } from "@yard/core";
import { observe, relicId } from "@yard/core";
import { POST, caseOf, edit, enc, gameWith, play, setHand, start, symbolsGoal } from "./helpers.ts";

const ALL = ["boot", "lens", "lips", "key", "book"] as const;
const relic = (id: string, statics: StaticMod[]): RelicDef => ({ id: relicId(id), name: id, rarity: "common", passives: { triggers: [], statics } });
const atLeast = (of: Extract<Condition, { cond: "compare" }>["of"], n: number): Condition => ({ cond: "compare", of, atLeast: n });

/** A case that never ends while a test plays: one enemy that never acts, and a step no turn fills. */
const POST_CASE = caseOf("forms_post", { enemies: [POST], steps: [{ key: "big", goals: [symbolsGoal(40, ...ALL)] as never }] });

const NONE = Array<string>(10).fill("jab");
const deck = (...first: string[]) => [...first, ...NONE.slice(first.length)];
const revealed = (s: GameState): number => {
  const p = enc(s).pending;
  return p?.choice.choice === "scryPlace" ? p.choice.revealed.length : 0;
};
const handText = (game: ReturnType<typeof gameWith>, s: GameState, uid: number) => {
  const v = observe(game, s).screen;
  return v.view === "encounter" ? v.hand.find((h) => h.uid === uid)?.text : undefined;
};
const drunk = (s: GameState, n: number) => edit(s, (c) => void (enc(c).player.drunk = n));

describe("F1: a scry bonus that holds only while its condition does", () => {
  /** Shot Glass, from the plan: "If your Drunk is 2 or more, whenever you scry, scry 2 more." */
  const SHOT_GLASS = relic("f1_shot_glass", [{ mod: "scryBonus", n: 2, when: atLeast({ count: "drunk" }, 2) }]);
  /** Shiner, from the plan: "If 3 or more cards in your hand are Paired, whenever you scry, scry 2 more." */
  const SHINER = relic("f1_shiner", [{ mod: "scryBonus", n: 2, when: atLeast({ count: "pairedInHand" }, 3) }]);
  const g = gameWith({ cases: [POST_CASE], relics: [SHOT_GLASS, SHINER] });
  const withGlass = () => start(g, { case: "forms_post", deck: deck("snoop", "shot_of_rye"), relics: ["f1_shot_glass"] });

  it("Shot Glass: Snoop scries 3 below Drunk 2 and 5 at Drunk 2, and the hand says so", () => {
    for (const [d, n] of [[0, 3], [1, 3], [2, 5], [6, 5]] as const) {
      const s = drunk(withGlass(), d);
      expect(handText(g, s, 1), `Drunk ${d}`).toBe(`Scry ${n}. Draw 1 card.`);
      expect(revealed(play(g, s, 1)), `Drunk ${d}`).toBe(n);
    }
  });

  it("Shot Glass: the condition is read as the scry begins, so a drink played first counts", () => {
    const s = play(g, drunk(withGlass(), 1), 2);
    expect(enc(s).player.drunk).toBe(2);
    expect(revealed(play(g, s, 1))).toBe(5);
  });

  it("Shiner: Snoop scries 2 more while 3 cards left in the hand are Paired, and only then", () => {
    const base = start(g, { case: "forms_post", deck: deck("snoop"), relics: ["f1_shiner"] });
    expect(revealed(play(g, setHand(base, [1, 2, 3, 4, 5], [2, 3, 4]), 1))).toBe(5);
    expect(revealed(play(g, setHand(base, [1, 2, 3, 4, 5], [2, 3]), 1))).toBe(3);
    // Snoop itself Paired is out of the hand as it scries (rule 16), so it does not count.
    expect(revealed(play(g, setHand(base, [1, 2, 3, 4, 5], [1, 2, 3]), 1))).toBe(3);
  });
});
