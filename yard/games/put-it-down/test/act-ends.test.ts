// How the last fight of the act ends, both ways (../fight/moves.ts): it can be seen, within the moment there is for it, and it stays as it is until the next page.

import { expect, test } from "vitest";
import type { Ev, Fight, Shown } from "../fight/beam.ts";
import { TRIPS } from "../fight/foes.ts";
import { cabinIn, isStuck, layIn, movesOf } from "../fight/moves.ts";
import { JAMS, ROLLS, setsDown, when } from "../fight/times.ts";
import { engine } from "../client/engine.ts";

const l = layIn({ x: 16, y: 56, w: 1408, h: 450 });
const begun = (group: string): Fight => {
  const s = engine.starts![group]!(1), r = engine.step(s, engine.legal(engine.observe(s))[0]!.key);
  if (!r.ok) throw new Error(r.reason);
  const { page } = engine.observe(r.state);
  if (page === undefined || !("at" in page) || page.at !== "fight") throw new Error("no fight");
  return page.fight as Fight;
};
const plays = (was: Fight, fight: Fight, ev: Ev) => movesOf(l, was, was.h, { fight, ev, ms: when(ev).ms } as Shown, () => null, new Map());

test("the lift goes down with its last load, jams a little under the landing, and hangs there crooked and dark", () => {
  const was = begun("lift"), goes = (gone: number) => plays(was, { ...was, who: [], lift: { ...was.lift!, gone, here: false } }, { t: "lift", does: "goes", uids: [], ...(gone >= TRIPS.length ? { last: true as const } : {}) });
  const last = goes(TRIPS.length), end = last.cabin(when({ t: "lift", does: "goes", uids: [], last: true }).ms);
  expect(end).toMatchObject({ shut: 1, dark: 1 });
  expect([end.down > 0.05 && end.down < 0.35, end.lean > 2]).toEqual([true, true]);
  expect(last.cabin(JAMS.at - 60).dark).toBe(0);
  // Every trip before that one it is out of sight, and hangs straight.
  expect(goes(1).cabin(1560)).toEqual({ down: 1, shut: 1, lean: 0, dark: 0 });
  // Whoever was still up here goes home after it has jammed, and it hangs there all the while.
  const after = { ...was, who: [], lift: { ...was.lift!, gone: TRIPS.length, here: false } };
  expect(isStuck(after)).toBe(true);
  expect(plays(after, after, { t: "go", uids: [], last: true }).cabin(500)).toEqual(end);
});

test("with the last square lit the piano is rolled into the cage, both go in with it, the gates shut and the lamps go out before the page changes", () => {
  const was = begun("step"), ev: Ev = { t: "go", uids: [], last: true }, m = plays(was, { ...was, who: [] }, ev), down = setsDown(ev)!.to, c = cabinIn(l);
  expect(m.rolls(down).by).toEqual([0, 0]);
  const { by } = m.rolls(down + ROLLS.to);
  for (const x of [l.x[0] + by[0], l.x[1] + by[1]]) expect([x > c.x, x < c.x + c.w]).toEqual([true, true]);
  expect(m.rolls(down + ROLLS.to).dark).toBe(0);
  expect(m.rolls(when(ev).ms - 400)).toMatchObject({ shut: 1, dark: 1 });
  // On any other landing it stays where it was put down.
  const other = begun("lunch");
  expect(plays(other, { ...other, who: [] }, ev).rolls(3000)).toEqual({ by: [0, 0], shut: 0, dark: 0 });
});
