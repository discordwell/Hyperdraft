// Appeal, asked for so on 2026-12-23: the three ships that took most blood from her in the run come back, the worst one last.

import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { book } from "../content/index.ts";
import { start } from "../fight/engine.ts";
import { fullHull, type State } from "../fight/types.ts";
import { KINDS } from "../content/foes.ts";
import { broughtUp } from "../rules/older.ts";
import { comesBack, meetingOf } from "../rules/reckon.ts";
import type { RunState } from "../rules/types.ts";
import { begin } from "./quick.ts";
import { end, K } from "./board.ts";

const group = book.groups["appeal"]!;
/** The fight against it, for whom these ships cost so much. Her hands are strong enough for anything, and hold nothing yet. */
const meet = (cost: Record<string, number>): State => {
  const s = start(K, { ...meetingOf(book, { ...begin(3), act: 3, cost }, "boss", "appeal"), city: 0, blood: 20, places: ["plain", "plain", "plain", "plain", "plain"], deck: Array.from({ length: 12 }, (_, i) => ({ uid: `c${i}`, id: "palm", way: null })), people: [], hits: 0, hulls: 1, carry: {} } as unknown as Parameters<typeof start>[1]);
  return { ...s, max: 999 };
};
const holds = (s: State, ...on: readonly string[]): State => ({ ...s, arms: s.arms.map((a, i) => (on[i] === undefined ? a : { ...a, on: on[i]!, grip: 99 })) });
const kinds = (s: State): string[] => s.foes.map((f) => f.kind), named = (s: State, kind: string) => s.foes.find((f) => f.kind === kind)!;

it("the three that took most come one after the other, the worst last, each with that blood on its hull; broken they give half of it back, and it breaks with the last", () => {
  let s = meet({ greaser: 3, seenAndNotHeard: 34, picket: 14, kettle: 21 });
  expect([kinds(s), s.comes?.map((x) => [x.kind, x.in, x.blood])]).toEqual([["appeal", "picket"], [["kettle", 3, 21], ["seenAndNotHeard", 6, 34]]]);
  expect([named(s, "appeal").hull, named(s, "picket").hull]).toEqual([3, fullHull(KINDS["picket"]!, 1) + 14]);
  // While hands hold it, it mends nobody and nobody comes nearer.
  const hurt: State = { ...s, foes: s.foes.map((f) => (f.kind === "picket" ? { ...f, hull: 5 } : f)) };
  const held = end(holds(hurt, "f1"));
  expect([named(held, "picket").hull, held.comes?.map((x) => x.in)]).toEqual([5, [3, 6]]);
  const free = end(hurt);
  expect([named(free, "picket").hull, free.comes?.map((x) => x.in)]).toEqual([5 + KINDS["appeal"]!.n["mend"]!, [2, 5]]);
  // Where nobody is left out there, the next is there as the next turn begins.
  s = end(holds(s, named(s, "picket").id));
  expect([s.blood, kinds(s), named(s, "appeal").hull]).toEqual([20 + 7, ["appeal", "kettle"], 2]);
  s = end(holds(s, named(s, "kettle").id));
  expect([kinds(s), named(s, "appeal").hull]).toEqual([["appeal", "seenAndNotHeard"], 1]);
  s = end(holds(s, named(s, "seenAndNotHeard").id));
  expect([s.over, s.blood]).toEqual(["won", 20 + 7 + 11 + 17]);
});

it("a run saved before it was remembered what a ship cost finds three of those she has beaten there", () => {
  const { saves } = JSON.parse(readFileSync(new URL("./fixtures/saves-493ad4aca.json", import.meta.url), "utf8")) as { saves: Record<string, RunState> }, old = saves["3 port"]!;
  expect(old.cost).toBeUndefined();
  const s = broughtUp(book, old), back = comesBack(book, s, group), beaten = old.story.flatMap((l) => (l.what === "won" ? book.groups[l.id]?.foes ?? [] : []));
  expect(back.length).toBe(3);
  for (const { kind, blood } of back) { expect(blood).toBeGreaterThan(0); expect(beaten).toContain(kind); }
  expect(back.map((x) => x.blood)).toEqual(back.map((x) => x.blood).sort((a, b) => a - b));
});
