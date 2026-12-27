// A part that was made better gets 1 stronger every ten days: what time buys on the road (asked for so by the lead, 2026-12-26).

import { expect, it } from "vitest";
import { becomes, faceOf } from "../client/face.ts";
import { ROAD_STARTS } from "../client/road-starts.ts";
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

// A part of 9 that had been fed for long was shown with the 5 that it had when it was new, as what it would become (seen 2026-12-26).
it("what a part is shown to become where it is asked which way is what it is then, also one that was fed", () => {
  const quiet = ROAD_STARTS["road-quiet"]!(), asks = press(press(quiet, `go:${quiet.chart.stops.at(-1)!.id}`), "further"), fed = asks.deck.filter((c) => (c.fed ?? 0) > 0); let n = 0; expect(fed.length).toBeGreaterThan(0);
  for (const card of [...fed, asks.deck.find((c) => c.way === null)!]) {
    const at = press(asks, `pick:${card.uid}`), page = run.observe(at).page as { readonly days: number };
    for (const way of ["own", "metal"] as const) { if (card.way === way || card.both === true) continue; n++; expect(faceOf(becomes(card, way, page.days)), `${card.id} ${way}`).toEqual(faceOf(press(at, `way:${way}`).deck.find((c) => c.uid === card.uid)!)); }
  }
  expect(n).toBeGreaterThan(3);
});
