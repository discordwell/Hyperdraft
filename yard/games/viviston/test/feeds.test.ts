// A part that was made better gets 1 stronger every ten days: what time buys on the road (asked for so by the lead, 2026-12-26).

import { expect, it } from "vitest";
import { faceOf } from "../client/face.ts";
import { book, run } from "../content/index.ts";
import type { State } from "../fight/types.ts";
import { FEEDS } from "../rules/plus.ts";
import { meetingOf } from "../rules/reckon.ts";
import type { RunState } from "../rules/types.ts";

const press = (s: RunState, key: string): RunState => { const r = run.step(s, key); if (!r.ok) throw new Error(`${key}: ${r.why}`); return r.state; };

it("it counts the days on the way to a stop too, and has the same grip on the page, in what the chart reckons and in the fight", () => {
  const s0 = run.newRun({ seed: 3, difficulty: "hard" }), to = s0.chart.stops.find((x) => x.kind === "fight" && run.legal(s0).some((l) => l.key === `go:${x.id}`))!;
  // One day short of it as she sets out.
  const s: RunState = { ...s0, deck: s0.deck.map((c, i) => (i === 0 ? { ...c, level: 1, way: "metal", fed: FEEDS - 1 } : c)) }, card = s.deck[0]!, full = faceOf(card).grip;
  const there = press(s, `go:${to.id}`), late = there.deck.find((c) => c.uid === card.uid)!;
  expect(faceOf(late).grip).toBe(full + 1);
  expect(meetingOf(book, s, "fight", to.group!, { blood: s.blood, lights: there.lights, day: there.day }).deck.find((c) => c.uid === card.uid)?.plus).toBe(1);
  const f = (there.place.at === "fight" ? there.place.fight : null) as State, all = [...f.arms, ...f.deck];
  expect(all.filter((c) => c.plus === 1).map((c) => c.uid)).toEqual([card.uid]);
  // One that was not made better gets no stronger, however long it waits.
  expect(there.deck.filter((c) => c.fed !== undefined).map((c) => c.uid)).toEqual([card.uid]);
});
