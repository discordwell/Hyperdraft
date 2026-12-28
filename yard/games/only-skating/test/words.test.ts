// Regression (2026-12-24): the Dumpster Key said "you can throw one of yours away for 30 coin", and two people who had never seen it
// each believed that they would be paid 30. Every sentence with a sum of coin says who pays it.

import { expect, it } from "vitest";
import { cardTextAt, observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { PART_KEYS, STARTER, fight } from "../content/keys.ts";
import { partWords } from "../mechanics/line/parts.ts";
import { spotKeys, spotSays } from "../mechanics/line/spots.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { edit, fightOf } from "./helpers/fight.ts";
import { AT_PLAIN } from "./helpers/proof.ts";

const WAYS = /\b(?:pay|pays|paying|costs?|takes?|lose|get|gain|leaves|you have|you hold|for you|there are|comes down with)\b/i;

it("every sum of coin on a part, a card or a place says whether she pays it or gets it", () => {
  const said = [
    ...PART_KEYS.map((k) => partWords(k, lineTuning(game))),
    ...Object.values(game.content.cards).flatMap((c) => [0, 1].map((tier) => cardTextAt({ game, combat: null }, c, tier))),
    ...spotKeys().flatMap((k) => [true, false].flatMap((hard) => { const x = spotSays(k, hard); return x === null ? [] : [x.says, x.rule]; })),
  ].flatMap((text) => text.split(/(?<=[.!?])\s+/)).filter((x) => /\d+ (?:more )?coin/.test(x));
  expect(said.length).toBeGreaterThan(20);
  expect(said.filter((x) => !WAYS.test(x))).toEqual([]);
});

// Regression (played by hand, 2026-12-27): with Razor Tail the Ollies of her deck had 1 in their coin beside the Snap that the same
// part gives them, and cost nothing as she played them.
it.each(["razor_tail", "flat_bar"] as const)("under %s a card of her deck has the cost in its coin that it has in her hand", (key) => {
  // Its second turn: on the first Razor Tail takes more off, for that turn alone.
  const at = observe(game, edit(game, fightOf(game, fight(AT_PLAIN), [...STARTER, "gazelle_flip"], { parts: [key] }), (es) => void (es.enc.turn = 2)));
  const hand = (at.screen as unknown as { readonly hand: readonly { readonly uid: number; readonly cost: number | null }[] }).hand;
  expect(hand.length).toBeGreaterThan(3);
  expect(hand.map((h) => at.run.deck.find((c) => (c.uid as number) === h.uid)!.cost)).toEqual(hand.map((h) => h.cost));
});
