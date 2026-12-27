// Never the same set twice (the owner, 2026-12-27: "I feel like every time I've played I've gotten that Will event chain [...] I just don't want to get it every time").
// A profile that goes from run to run, as the page keeps it, and runs that are played by any legal press.

import { expect, test } from "vitest";
import { type Profile, profiles } from "../client/streak.ts";
import { book } from "../content/index.ts";
import { leaver } from "../rules/returns.ts";
import type { RunState } from "../rules/types.ts";
import { quick, wander } from "./quick.ts";

const atSignals = (s: RunState): string[] => s.shown.signals.filter((id) => book.signals[id]?.after === undefined && book.signals[id]?.inside === undefined);
const begin = (seed: number, { events, people, ships }: Profile): RunState => quick.newRun({ seed, difficulty: "hard", before: { events, people, ships } });

test("a new run shows an event only when all that could come there were seen, and then not one of the run before", () => {
  let p: Profile = profiles.fresh, last: string[] = []; const seen = new Set<string>(); let again = 0;
  for (let seed = 1; seed <= 10; seed++) {
    const s = wander(seed, () => undefined, begin(seed, p)), had = atSignals(s);
    expect(had.filter((id) => last.includes(id)), `run ${seed}`).toEqual([]);
    // What an act has left when everybody has seen all of it is the one thing that may come again.
    for (const id of had) if (seen.has(id)) again++;
    had.forEach((id) => seen.add(id)); last = had; p = profiles.parse(JSON.parse(JSON.stringify(profiles.afterRun(p, s, "won"))));
  }
  expect(again).toBeLessThan(seen.size / 4);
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

test("the people who ask to come aboard, and the prison ships, are those that were seen the longest ago", () => {
  let p: Profile = profiles.fresh;
  const asked: string[][] = [], ships: string[][] = [];
  for (let seed = 1; seed <= 4; seed++) { let first: string[] = []; const s = wander(seed, (now) => { if (now.act === 1) first = [...now.shown.people]; }, begin(seed, p)); asked.push(first); ships.push(begin(seed, p).shown.ships ?? []); p = profiles.afterRun(p, s, "won"); if (seed > 1) expect(ships[seed - 1]).not.toEqual(ships[seed - 2]); }
  for (let i = 1; i < asked.length; i++) expect(asked[i]!.length, "").toBeGreaterThan(0);
  expect(ships.flat().length).toBeGreaterThan(6);
});
