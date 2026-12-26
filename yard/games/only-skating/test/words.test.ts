// Regression (2026-12-24): the Dumpster Key said "you can throw one of yours away for 30 coin", and two people who had never seen it
// each believed that they would be paid 30. Every sentence with a sum of coin says who pays it.

import { expect, it } from "vitest";
import { cardTextAt } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { PART_KEYS } from "../content/keys.ts";
import { partWords } from "../mechanics/line/parts.ts";
import { spotKeys, spotSays } from "../mechanics/line/spots.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";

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
