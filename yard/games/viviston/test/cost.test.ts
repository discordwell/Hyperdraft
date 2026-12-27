// What the chart says a fight will about cost.

import { expect, test } from "vitest";
import { CHART } from "../client/words.ts";
import { book } from "../content/index.ts";
import type { Cost } from "../fight/cost.ts";
import { DICE, costOf, leftOf } from "../fight/cost.ts";
import type { Door } from "../fight/door.ts";
import type { RunState } from "../rules/types.ts";
import { begin, find, must, otherDice, quick } from "./quick.ts";

const meets = (s: RunState) => quick.observe(s).chart.stops.flatMap((x) => (x.meets === null ? [] : [{ id: x.id, meeting: x.meets }]));
/** What stands on the card; behind the stroke what is red. */
const line = (cost: Cost): string => { const [says, warns] = CHART.costs(cost); return warns === "" ? says : `${says} / ${warns}`.trim(); };
/** What is left of her in each trial; null: there is no such fight, or one of them ends otherwise than wanted, and the others are not tried. */
const trials = (s: RunState, kind: string, blood: number, want = (_left: number): boolean => true): readonly number[] | null => {
  const m = meets(s).find((x) => x.meeting.rank === kind)?.meeting, all: number[] = []; if (m === undefined) return null;
  for (let i = 1; i <= DICE; i++) { const left = leftOf(book.door as Door, { ...m, blood }, i); if (!want(left)) return null; all.push(left); } return all;
};

test("the same fight costs a whole her some blood, and is said to be her death with nearly none", () => {
  // A prison ship that lets a whole her go, but never for less than the little she has then: wherever the maps have one.
  const some = /^(?:About \d+|Hardly any|Up to \d+|\d+ to \d+) blood\./, s = find((x, page) => { const left = "at" in page && page.at === "chart" ? trials(x, "hard", 70, (n) => n > 0 && n <= 68) : null; return left !== null && some.test(line(costOf(70, left))); }, /* looked for from here on: from the first run on it takes a minute */ 45);
  expect(line(costOf(2, trials(s, "hard", 2)!))).toBe("/ Every second time, this fight kills you.");
});

// 2026-12-27: half of all fights after the first act said "it kills you", one in eight of them did, and two of four new players no longer believed it, one of them just before it came true.
test("that a fight kills her is said where nearly all of its trials ended so, and not where some did", () => {
  const with_ = (lost: number): string => line(costOf(60, Array.from({ length: DICE }, (_, i) => (i < lost ? 0 : 30))));
  expect([with_(4), with_(8), with_(12), with_(13)]).toEqual(["About 30 blood.", "30 blood or more.", "30 blood or more.", "/ Every second time, this fight kills you."]);
});

test("it is said of every fight she can go to now, of what she then comes there with, and tells nothing of the dice", () => {
  for (const seed of [3, 4, 5]) {
    const s = begin(seed), known = meets(s);
    expect(known.map((m) => m.id)).toEqual(s.chart.stops.filter((x) => x.group !== null && quick.legal(s).some((a) => a.key === `go:${x.id}`)).map((x) => x.id));
    expect(meets(otherDice(s))).toEqual(known);
    for (const { id, meeting } of known) {
      const { state } = must(s, `go:${id}`);
      const { seed: _, ...setup } = (state.place as { fight: { setup: { seed: number } } }).fight.setup;
      expect(setup).toEqual(meeting);
    }
  }
});
