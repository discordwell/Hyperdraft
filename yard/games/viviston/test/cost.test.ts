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
const says = (s: RunState, kind: string, blood: number): string | null => {
  const m = meets(s).find((x) => x.meeting.rank === kind)?.meeting;
  return m === undefined ? null : line(costOf(blood, Array.from({ length: DICE }, (_, i) => leftOf(book.door as Door, { ...m, blood }, i + 1))));
};

test("the same fight costs a whole her some blood, and is said to be her death with nearly none", () => {
  // Not every prison ship lets a whole her go: the first that does, wherever the maps have it.
  const some = /^(?:About \d+|Hardly any|Up to \d+|\d+ to \d+) blood\./, s = find((x, page) => "at" in page && page.at === "chart" && some.test(says(x, "hard", 70) ?? ""));
  expect(says(s, "hard", 2)).toBe("/ Every second time, this fight kills you.");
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
