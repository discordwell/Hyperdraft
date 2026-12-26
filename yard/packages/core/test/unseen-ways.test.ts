// Regression (Pelagic, 2026-12-25): with two kinds of unseen cards left and two to draw, every way a preview tried drew one
// of each, and the page told a guess as a fact. So too with three kinds and three to draw.
import { expect, it } from "vitest";
import { cardId, caseId, createLog, legalAction, newRun, redrawOtherwise, seed, startEncounter, step, waysUnseen } from "../src/index.ts";
import { game } from "../../../harness/scaffold/content/index.ts";

it.each([["look", "strike guard"], ["look brace", "strike guard heavy"]])("what %s draws from %s is neither the same in every way tried nor always two alike", (plays, kinds) => {
  const deck = [plays, kinds, kinds, kinds, kinds].join(" ").split(" ").map((k) => ({ card: cardId(`scaffold_${k}`), upgraded: false }));
  const s = newRun(game, { seed: seed(3), difficulty: "regular", deck }), uids = Object.values(s.run.deck).map((c) => c.uid), hand = uids.splice(0, plays.split(" ").length);
  startEncounter({ game, state: s, log: createLog(false) }, { caseId: caseId("scaffold_first"), soured: false, street: null });
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  Object.assign(s.screen.enc.piles, { unseen: uids, hand: hand.map((uid) => ({ uid, paired: false })) });
  const drawn = Array.from({ length: waysUnseen(s) }, (_, way) => {
    let at = structuredClone(s);
    redrawOtherwise(at, way);
    for (const uid of hand) at = (step(game, at, legalAction(game, at, `play:${uid}`)!.action) as { readonly state: typeof at }).state;
    return at.screen.screen !== "encounter" ? [] : at.screen.enc.piles.hand.map((h) => at.run.deck[h.uid]!.card).sort();
  });
  expect(new Set(drawn.map(String)).size).toBeGreaterThan(1);
  expect(drawn.some((cards) => new Set(cards).size === cards.length)).toBe(true);
});
