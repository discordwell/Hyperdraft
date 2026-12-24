// What the chart says a fight will about cost.

import { expect, test } from "vitest";
import { CHART } from "../client/words.ts";
import { book } from "../content/index.ts";
import type { Cost } from "../fight/cost.ts";
import { DICE, costOf, leftOf } from "../fight/cost.ts";
import type { Door } from "../fight/door.ts";
import { playOut, strong } from "../fight/players.ts";
import { meetingOf } from "../rules/reckon.ts";
import type { RunState } from "../rules/types.ts";
import { begin, find, must, otherDice, quick } from "./quick.ts";

const meets = (s: RunState) => quick.observe(s).chart.stops.flatMap((x) => (x.meets === null ? [] : [{ id: x.id, meeting: x.meets }]));
/** What stands on the card; behind the stroke what is red. */
const line = (cost: Cost): string => { const [says, warns] = CHART.costs(cost); return warns === "" ? says : `${says} / ${warns}`.trim(); };
const says = (s: RunState, kind: string, blood: number): string | null => {
  const m = meets(s).find((x) => x.meeting.rank === kind)?.meeting;
  return m === undefined ? null : line(costOf(blood, Array.from({ length: DICE }, (_, i) => leftOf(book.door as Door, { ...m, blood }, i + 1))));
};

/** Sixteen fights that took this much of 70 blood; `null` was her end. */
const took = (...paid: readonly (number | null)[]): string => line(costOf(70, paid.map((n) => (n === null ? 0 : 70 - n))));
test("the card says what the middle one of sixteen fights took, in fives, and nothing more where the bad ones took hardly more", () => {
  expect(took(4, 5, 6, 7, 8, 8, 9, 9, 10, 11, 12, 13, 16, 40, 60, null)).toBe("About 10 blood.");
  expect(took(null, 60, 40, 16, 13, 12, 11, 10, 9, 9, 8, 8, 7, 6, 5, 4)).toBe("About 10 blood.");
  expect(took(0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 2, 2, 3, 30, 30, 30)).toBe("Hardly any blood.");
});
test("where the fourth worst took ten or more above the middle one, it says that too", () => {
  expect(took(10, 12, 15, 20, 22, 25, 27, 28, 30, 33, 36, 41, 44, 50, null, null)).toBe("About 30 blood, 45 if it goes badly.");
  expect(took(0, 0, 0, 0, 0, 0, 0, 1, 1, 5, 9, 9, 11, 12, 20, 30)).toBe("Hardly any blood, 10 if it goes badly.");
});
test("where the fourth worst was her end, it says that it kills her if it goes badly", () => {
  expect(took(10, 12, 15, 20, 22, 25, 27, 28, 30, 33, 36, 41, null, null, null, null)).toBe("About 30 blood. / If it goes badly, it kills you.");
  expect(took(10, 12, 15, 20, 22, 25, 27, 28, 30, 33, 36, 41, 69, 69, 69, null)).toBe("About 30 blood. / If it goes badly, it kills you.");
});
test("where the middle one was her end, it says that it may kill her", () => {
  expect(took(10, 12, 15, 20, 22, 25, 27, 28, null, null, null, null, null, null, null, null)).toBe("/ This fight may kill you.");
});

test("before the hard fights of the first act it says more than the best player pays there", () => {
  const door = book.door as Door, s = begin(3);
  for (const [id, g] of Object.entries(book.groups)) if (g.act === 1 && g.rank === "hard") {
    const meeting = meetingOf(book, s, g.rank, id), said = costOf(s.blood, Array.from({ length: DICE }, (_, i) => leftOf(door, meeting, i + 1)));
    const best = Array.from({ length: 5 }, (_, i) => s.blood - playOut(door.known, door.start({ ...meeting, seed: i + 1 }), strong, i + 1).blood).sort((a, b) => a - b)[2] as number;
    expect(said === "dies" ? s.blood : said.about, id).toBeGreaterThan(best);
  }
}, 60_000);

test("the same fight costs a whole her some blood, and is said to be her death with nearly none", () => {
  const s = find((x, page) => "at" in page && page.at === "chart" && meets(x).some((m) => m.meeting.rank === "hard" && m.meeting.group === "ifEveryoneDidThat"));
  expect(says(s, "hard", 70)).toMatch(/^(?:About \d+|Hardly any) blood[.,]/);
  expect(says(s, "hard", 2)).toBe("/ This fight may kill you.");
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
