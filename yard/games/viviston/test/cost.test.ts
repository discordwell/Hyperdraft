// What the chart says a fight will about cost.

import { expect, test } from "vitest";
import { CHART } from "../client/words.ts";
import { book } from "../content/index.ts";
import { DICE, costOf, leftOf } from "../fight/cost.ts";
import type { Door } from "../fight/door.ts";
import type { RunState } from "../rules/types.ts";
import { begin, find, must, otherDice, quick } from "./quick.ts";

const meets = (s: RunState) => quick.observe(s).chart.stops.flatMap((x) => (x.meets === null ? [] : [{ id: x.id, meeting: x.meets }]));
const says = (s: RunState, kind: string, blood: number): string | null => {
  const m = meets(s).find((x) => x.meeting.rank === kind)?.meeting;
  return m === undefined ? null : CHART.costs(costOf(blood, Array.from({ length: DICE }, (_, i) => leftOf(book.door as Door, { ...m, blood }, i + 1))));
};

test("the card says what the middle one of the fights took, in fives, and that she would die where most of them end so", () => {
  expect(CHART.costs(costOf(70, [21, 30, 27, 25, 0]))).toBe("About 45 blood.");
  expect(CHART.costs(costOf(70, [70, 69, 68, 40]))).toBe("Hardly any blood.");
  expect(CHART.costs(costOf(70, [0, 0, 0, 12, 20]))).toBe("She would most likely die there.");
});

test("the same fight costs a whole her some blood, and is said to be her death with nearly none", () => {
  const s = find((x, page) => "at" in page && page.at === "chart" && meets(x).some((m) => m.meeting.rank === "hard"));
  expect(says(s, "hard", 70)).toMatch(/^About \d+ blood\.$/);
  expect(says(s, "hard", 2)).toBe("She would most likely die there.");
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
