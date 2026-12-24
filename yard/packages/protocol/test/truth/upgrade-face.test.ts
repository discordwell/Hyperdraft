// Rule 11 in an encounter: a card's upgrade (the peek's two faces; the owner, 2026-12-06: "when I right-click on a
// card, I should be able to see the upgraded version or what it would look like upgraded") reads the way the card reads
// now. Its "before" is the card's own text and cost, and its "after" is what the same card upgraded would read in the
// same state. Regression (peek look, defect 1): the peek printed the card's printed numbers, so a Jab that read 7 in
// hand showed a struck 6.

import { describe, expect, it } from "vitest";
import type { CardView, EncounterView, GameState } from "@yard/core";
import { legalActions, step } from "@yard/core";
import { edit, encounterOf, noir, rand, randomAction, randomSetup, screen, start } from "./helpers.ts";

type Where = "hand" | "discard" | "exhausted" | "habits" | "window";
const WHERE: readonly Where[] = ["hand", "discard", "exhausted", "habits", "window"];

function viewsOf(v: EncounterView): { where: Where; card: CardView }[] {
  return WHERE.flatMap((where) => (v[where] as readonly CardView[]).map((card) => ({ where, card })));
}

/** The view of `uid` in the same state with only that card upgraded. */
function upgradedView(s: GameState, where: Where, uid: number): CardView {
  const up = edit(s, (c) => {
    const deck = c.run.deck as Record<number, (typeof c.run.deck)[keyof typeof c.run.deck]>;
    deck[uid] = { ...deck[uid]!, tier: 1 };
  });
  return (screen(noir, up)[where] as readonly CardView[]).find((c) => c.uid === uid)!;
}

function checkAll(s: GameState): number {
  let n = 0;
  for (const { where, card } of viewsOf(screen(noir, s))) {
    if (card.upgrade === null) continue;
    expect(card.upgrade.from, `${where} ${card.card} before`).toEqual({ cost: card.cost, text: card.text });
    const up = upgradedView(s, where, card.uid);
    const foot = up.symbols.join() === card.symbols.join() ? {} : { symbols: up.symbols };
    expect(card.upgrade.to, `${where} ${card.card} after`).toEqual({ cost: up.cost, text: up.text, ...foot });
    n++;
  }
  return n;
}

describe("a card's upgrade in an encounter reads as the card reads now", () => {
  // Tune-cards (2026-12-06): Hit Him with Everything hits once more for each different symbol among the other cards (boot, lens, key).
  it("Hit Him with Everything in hand counts the other cards' symbols: its upgrade's before is its own 'Deal 4 damage 4 times.'", () => {
    const s = start(noir, { case: "ninth_street_shakedown", deck: ["theory", "jab", "snoop", "duck", "jab"] });
    const theory = screen(noir, s).hand.find((h) => h.uid === 1)!;
    expect(theory.text).toBe("Deal 4 damage 4 times (once, and again for each different symbol among the other cards in your hand).");
    expect(theory.upgrade!.from.text).toBe("Deal 4 damage 4 times (once, and again for each different symbol among the other cards in your hand).");
    expect(theory.upgrade!.to.text).toBe("Deal 4 damage 4 times (once, and again for each different symbol among the other cards in your hand). If this defeats the target, get a Hunch.");
    expect(checkAll(s)).toBeGreaterThan(0);
  });

  it("on random encounters played at random, every card in every pile", () => {
    let checked = 0;
    for (let k = 0; k < 6; k++) {
      const r = rand(9100 + k);
      let s = encounterOf(noir, randomSetup(noir, r), 9100 + k);
      for (let i = 0; i < 30 && s.screen.screen === "encounter"; i++) {
        if (i % 5 === 0) checked += checkAll(s);
        const res = step(noir, s, randomAction(r, legalActions(noir, s)).action, { events: false });
        if (!res.ok) throw new Error("a legal action was rejected");
        s = res.state;
      }
    }
    expect(checked).toBeGreaterThan(20);
  });
});
