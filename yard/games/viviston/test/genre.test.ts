// The player who knows such games and has never seen this one (`players/run.ts --taste genre`; players/genre.ts).

import { expect, it } from "vitest";
import { book } from "../content/index.ts";
import { newcomer } from "../players/genre.ts";
import type { RunState } from "../rules/types.ts";
import { begin } from "./quick.ts";

// 2026-12-25: it read what the ships of the act's boss do out of the book the moment the chart named them, and liked the
// parts that answer them. The chart shows their names.
it("thinks as much of a part whoever waits at the end of the act", () => {
  const s = begin(5), deck = ["greatArm", "niceGun", "tantrum", "cargoVise", "stillTicking", "fatLip"];
  const worths = (group: string): readonly number[] => {
    const at = { ...s, deck: [...s.deck, ...deck.map((id, i) => ({ ...s.deck[0]!, id, way: null, uid: `new${i}` }))], chart: { ...s.chart, stops: s.chart.stops.map((x) => (x.kind === "boss" ? { ...x, group } : x)) } } as RunState;
    const head = newcomer();
    head.see(at);
    return Object.keys(book.cards).map((id) => head.habits.judge!.part(at, { id, way: null }));
  };
  const bosses = Object.keys(book.groups).filter((id) => book.groups[id]!.rank === "boss");
  expect(bosses.length).toBeGreaterThan(3);
  for (const id of bosses) expect(worths(id), id).toEqual(worths(bosses[0]!));
});
