// What has no table of turns: a fight that is told as the event it is (entries-own.ts `toldIn`), since nobody trades blows
// there, and a foe whose blows hang on what is played (`OwnFoe.turns`).

import { expect, it } from "vitest";
import { probe1 } from "../../../content-probe/src/index.ts";
import type { Entries } from "../../src/entries.ts";
import { entryFaults, noEntries } from "../../src/entries.ts";
import type { FoesFrom } from "../../src/made/foes.ts";
import { fightsOf } from "../../src/made/foes.ts";
import { markerOf } from "../../src/made/mark.ts";
import { straysOf } from "../../src/made/strays.ts";

const from: FoesFrom = { game: probe1, own: {}, read: { signs: () => [{ glyph: "hit", n: 1, times: 1, say: "Hits you for 1." }], unhidden: (s) => s }, unsaid: new Set(), comesBack: {} };
const m = markerOf([], new Map());

it("gives no turns to a fight that is told as an event, and leads to that event", () => {
  const plain = fightsOf(from, m), fight = plain[0]!;
  const told = fightsOf({ ...from, own: { toldIn: { [fight.id]: "well" } } }, m), its = told[0]!;
  expect(fight.rows.some((r) => r.regular.turns.length > 0)).toBe(true);
  expect(its.event).toBe("well");
  expect(its.rows.map((r) => r.foe)).toEqual(probe1.content.cases[fight.id as never]!.enemies.map((x: { readonly enemy: string }) => x.enemy));
  expect(its.rows.flatMap((r) => [...r.regular.turns, ...(r.hard?.turns ?? [])])).toEqual([]);
  expect(told.slice(1)).toEqual(plain.slice(1));

  const e: Entries = { ...noEntries({ id: "probe", title: "Probe" }), fights: [{ ...its, rows: [] , lines: ["A well."] }], eventKinds: [{ id: "road", name: "On the road" }], events: [{ id: "well", name: "The Well", kind: "road", text: "It is deep." }] };
  expect(entryFaults(e)).toEqual([]);
  expect(entryFaults({ ...e, events: [] })).toContain(`fight ${fight.id}: nothing stands at v:well`);
  expect(straysOf({ own: { toldIn: { no_such: "well" } } }, e)).toContain("toldIn speaks of the fight no_such, which is not there");
});

it("gives no turns to a foe that is said to have none, and leaves it in its fights", () => {
  const plain = fightsOf(from, m), foe = plain.flatMap((f) => f.rows).find((r) => r.regular.turns.length > 0)!.foe;
  const rows = fightsOf({ ...from, own: { foes: { [foe]: { turns: false } } } }, m).map((f) => f.rows);
  expect(rows.map((some) => some.map((r) => r.foe))).toEqual(plain.map((f) => f.rows.map((r) => r.foe)));
  const its = rows.flat().filter((r) => r.foe === foe);
  expect(its.length).toBeGreaterThan(0);
  expect(its.flatMap((r) => [...r.regular.turns, ...(r.hard?.turns ?? [])])).toEqual([]);
  expect(rows.flat().filter((r) => r.foe !== foe)).toEqual(plain.flatMap((f) => f.rows).filter((r) => r.foe !== foe));
});
