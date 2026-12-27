// Never the same set twice (the owner, 2026-12-27: "I feel like every time I've played I've gotten that Will event chain [...] I just don't want to get it every time").
// A profile that goes from run to run, as the page keeps it, and runs that are played by any legal press.

import { expect, test } from "vitest";
import { type Profile, profiles } from "../client/streak.ts";
import { book } from "../content/index.ts";
import { leaver } from "../rules/returns.ts";
import type { RunState } from "../rules/types.ts";
import { quick, wander } from "./quick.ts";

/** An event that a signal may show: no page of one, and nobody who comes back. */
const isEvent = (id: string): boolean => book.signals[id]?.after === undefined && book.signals[id]?.inside === undefined;
/** What any ship may meet at a signal of this act, whatever else is going on: it asks for nothing, and brings nobody back. */
const always = (act: number): string[] => Object.keys(book.signals).filter((id) => { const x = book.signals[id]!; return isEvent(id) && (x.acts?.includes(act) ?? true) && x.needs === undefined && x.day === undefined && !x.choices.some((c) => c.gain.some((u) => u.v === "promise")); });
const begin = (seed: number, { events, people, ships }: Profile): RunState => quick.newRun({ seed, difficulty: "hard", before: { events, people, ships } });

test("a signal shows what no run before had as long as there is any, and in ten runs never what the run before had", () => {
  let p: Profile = profiles.fresh, last: readonly string[] = []; const seen = new Set<string>(); let met = 0;
  for (let seed = 1; seed <= 10; seed++) {
    const had: string[] = [];
    const s = wander(seed, (now, events) => {
      if (now.place.at !== "signal" || !isEvent(now.place.id) || !events.some((e) => e.e === "stop" || e.e === "sailed")) return;
      const { id } = now.place; met++;
      if (seen.has(id)) expect(always(now.act).filter((x) => !seen.has(x) && !had.includes(x)), `${id}, run ${seed}`).toEqual([]);
      had.push(id);
    }, begin(seed, p));
    expect(had.filter((id) => last.includes(id)), `run ${seed}`).toEqual([]);
    had.forEach((id) => seen.add(id)); last = had; p = profiles.parse(JSON.parse(JSON.stringify(profiles.afterRun(p, s, "won"))));
  }
  expect(met).toBeGreaterThan(20);
});

test("six runs have six others who go home first, and an old save still has Wilf", () => {
  let p: Profile = profiles.fresh; const all = Object.keys(book.signals).filter((id) => book.signals[id]?.orHome === true), wrote: string[] = [];
  for (let seed = 1; seed <= all.length; seed++) { const s = begin(seed, p), id = leaver(book, s); wrote.push(id); p = profiles.afterRun(p, { ...s, promises: [{ id, act: 1 }] }, "lost"); }
  expect(all.length).toBeGreaterThan(5); expect(wrote.toSorted()).toEqual(all.toSorted());
  const { before: _, leaver: _who, ...older } = begin(1, p);
  expect(leaver(book, older as RunState)).toBe("wilfWrites");
  // Whoever has played an older build has met him in every run.
  for (let seed = 1; seed <= 20; seed++) expect(leaver(book, begin(seed, profiles.parse({ runs: 3, won: 1 })))).not.toBe("wilfWrites");
});

test("whoever asks to come aboard, and which prison ships stand on the chart, is not what the run before had while there is anybody else", () => {
  let p: Profile = profiles.fresh, last: { readonly boat: readonly string[]; readonly ships: readonly string[] } = { boat: [], ships: [] };
  for (let seed = 1; seed <= 5; seed++) {
    const from = begin(seed, p), { people } = p, ships = from.shown.ships ?? []; let boat: readonly string[] = [];
    wander(seed, (now) => { const [ask] = now.asks; if (boat.length === 0 && ask?.ask === "aboard" && ask.from === "lifeboat") boat = ask.who; return boat.length > 0 ? "stop" : undefined; }, from);
    expect(ships).not.toEqual(last.ships);
    // The first boat of a run has nobody out of the run before, for more people are left than sit in one.
    if (people.length > 0) expect(boat.filter((id) => people.at(-1)!.split(" ").includes(id)), `run ${seed}`).toEqual([]);
    last = { boat, ships }; p = profiles.afterRun(p, { ...from, shown: { ...from.shown, people: [...boat] } }, "lost");
  }
});
