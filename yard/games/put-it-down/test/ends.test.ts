// What is done at an end of the piano is seen at that end: he who hangs from it, he who ties it, and the end that comes down when a run is lost.

import { expect, test } from "vitest";
import type { FightAct } from "../../../packages/run/src/index.ts";
import { type Fight, type Shown } from "../fight/beam.ts";
import { door } from "../fight/door.ts";
import { type Two, layIn, movesOf, onLid, yOf } from "../fight/moves.ts";
import { scenes } from "../fight/scenes.ts";
import { when } from "../fight/times.ts";
import { act, landing } from "./landing.ts";

const l = layIn({ x: 0, y: 0, w: 1440, h: 520 } as never);
/** The moments of an act, each with the fight as it was before it. */
function moments(f: Fight, key: string): readonly { readonly was: Fight; readonly m: Shown }[] {
  const all = door.step(f, door.read(f, key) as FightAct).events as unknown as readonly Shown[];
  return all.map((m, i) => ({ was: i === 0 ? f : all[i - 1]!.fight, m }));
}
const poses = (was: Fight, m: Shown, uid: string): ((t: number) => { readonly x: number; readonly y: number }) => {
  const moves = movesOf(l, was, was.h as Two, m);
  return (t) => moves.body(m.fight.who.find((w) => w.uid === uid)!, t);
};

test("whoever hangs from an end is at that end in every moment, and goes nowhere else to pull at it", () => {
  const f = act(landing([7, 7], [["keeper", 1, 90], ["sitter", 6, 100]]), "end"), who = f.who.find((w) => w.id === "keeper")!;
  expect([who.hung, who.side]).toEqual([true, 0]);
  const all = moments(f, "end");
  expect(all.length).toBeGreaterThan(1);
  for (const { was, m } of all) {
    const at = poses(was, m, who.uid), then = m.fight.who.find((w) => w.uid === who.uid)!;
    for (const t of [0, m.ms / 2, m.ms]) expect(Math.abs(at(t).x - l.x[0]), `${m.ev?.t} ${t}`).toBeLessThan(120);
    expect(scenes(then, m.ev, was.who.find((w) => w.uid === who.uid)).every((s) => s.ways[0] === "hangs")).toBe(true);
  }
});

test("the other end pulled down, he is seen to get on before anybody slides", () => {
  const f = act(landing([7, 7], [["keeper", 1, 90], ["sitter", 6, 100]]), "end"), who = f.who.find((w) => w.id === "keeper")!;
  const all = moments(f, "lift:1=3"), on = all.findIndex(({ m }) => m.ev?.t === "act" && m.ev.uid === who.uid && m.ev.does === "on");
  expect(on).toBeGreaterThanOrEqual(0);
  expect(all.findIndex(({ m }) => m.ev?.t === "slide")).toBeGreaterThan(on);
  const { was, m } = all[on]!, at = poses(was, m, who.uid), now = m.fight.who.find((w) => w.uid === who.uid)!;
  expect(Math.abs(at(m.ms).y - onLid(l, m.fight.h, now.place).y)).toBeLessThan(8);
  expect(at(0).y).toBeGreaterThan(at(m.ms).y);
});

test("the sailor turns to the end he ties, and stays on the lid", () => {
  for (const [place, end] of [[1, 0], [6, 1]] as const) {
    const f = landing([7, 7], [["sailor", place, 90], ["night", 4, 100]]), who = f.who[0]!;
    const { was, m } = moments(f, "end").find(({ m }) => m.ev?.t === "act" && m.ev.does === "tie")!;
    const old = was.who.find((w) => w.uid === who.uid)!, now = m.fight.who.find((w) => w.uid === who.uid)!, at = poses(was, m, who.uid), { wind } = when(m.ev);
    expect([m.fight.tied, scenes(now, m.ev, old).find((s) => s.ways[0] === "ties")?.to]).toEqual([end, end === 1 ? 1 : -1]);
    expect(Math.sign(at(wind).x - at(0).x)).toBe(end === 1 ? 1 : -1);
    for (const t of [0, wind, m.ms]) expect(at(t).x > l.x[0] && at(t).x < l.x[1]).toBe(true);
    expect(at(m.ms).x).toBeCloseTo(at(0).x, 0);
  }
});

test("a run that is lost ends with that end on the floor", () => {
  const f = { ...landing([7, 7], [["sitter", 6, 100], ["night", 7, 100]]), reach: [0, 1] as [number, number] };
  const { was, m } = moments(f, "end").at(-1)!, moves = movesOf(l, was, was.h as Two, m);
  expect([m.fight.down, m.fight.h[1]]).toEqual([1, 0]);
  expect(yOf(l, moves.h(m.ms)[1])).toBeGreaterThan(yOf(l, moves.h(0)[1]) + 100);
});
