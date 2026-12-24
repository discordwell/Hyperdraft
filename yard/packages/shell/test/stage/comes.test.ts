// A figure that comes for its victim on legs of its own (cinema/scene.tsx `Cast.gait`; game.ts Beat "attack" `raises`,
// `holds`, `there` and `home`): what stands when, from the moment it draws back until it is home.

import { describe, expect, it } from "vitest";
import type { Beat, FigureId } from "../../src/game.ts";
import { Director } from "../../src/stage/director.ts";
import { cueTiming } from "../../src/stage/timing.ts";
import { fixtureTable, scene, tableEnv } from "./fixture.ts";

const E1 = "e1" as FigureId, HERO = "hero" as FigureId;
type Attack = Extract<Beat, { readonly beat: "attack" }>;
const attack = (more: Partial<Attack> = {}): Attack => ({ beat: "attack", who: E1, at: [HERO], hits: 1, swing: "blow", weight: "medium", ...more });
const stage = (): Director => {
  const d = new Director({ ...tableEnv(fixtureTable()), gait: (who) => (who === E1 ? { stride: 90, jolt: 0 } : null) });
  d.place(scene([{ id: E1, x: 1300 }]), 0);
  return d;
};
/** The attack begun at `t`, and when its blow lands. */
const comes = (d: Director, t: number, more: Partial<Attack> = {}): number => {
  const b = attack(more), at = t + cueTiming([b], { level: "light", reach: (a, v) => d.reachMs(a, v) }).dur;
  d.beat(b, t, at - t);
  return at;
};
const lands = (d: Director, t: number): void => d.beat({ beat: "hit", who: HERO, amount: 6, blocked: false, by: "medium" }, t, 296);
const x = (d: Director, t: number): number => { const r = d.rigs.get(E1)!; return r.slot.at(t) + r.side * r.lunge.at(t); };
const told = (d: Director, t: number) => d.toldOf(d.rigs.get(E1)!, t);

describe("one that comes on legs of its own", () => {
  // The regression (the polish of the whole run, 2026-12-23): 230 px of the way were gone 75 ms after it began.
  it("draws back on its own spot before it sets out, and is told it is drawn back all the way to its victim", () => {
    const d = stage(), rest = x(d, 0), blow = comes(d, 1000, { raises: 150 });
    for (let t = 1000; t <= 1150; t += 10) expect(x(d, t), String(t)).toBeGreaterThanOrEqual(rest);
    expect([1010, 1100].map((t) => told(d, t)?.steps ?? null)).toEqual([null, null]);
    expect(told(d, 1075)!.swing!.at).toBeCloseTo(0.25);
    const out = told(d, 1250)!;
    expect(out.steps).toMatchObject({ way: -1 });
    expect(out.swing).toEqual({ at: 0.5, left: 1 });
    expect(told(d, blow)!.swing).toEqual({ at: 1, left: 1, rises: 0, tall: 1 });
  });

  // The regression (found while this was made, 2026-12-23): the blow was off its body on the very frame it landed.
  it("still has the blow on its body once it has landed, for a moment", () => {
    const d = stage(), blow = comes(d, 1000, { raises: 150 });
    lands(d, blow);
    const left = [0, 150, 250, 500].map((ms) => told(d, blow + ms)?.swing?.left ?? 0);
    expect(left[0]).toBe(1);
    expect(left[1]).toBeGreaterThan(left[2]!);
    expect(left[2]).toBeGreaterThan(0);
    expect(left[3]).toBe(0);
  });

  it("stands beside its victim for the blow it has still to come, strikes from there, and only then goes home", () => {
    const d = stage(), rest = x(d, 0), first = comes(d, 1000, { raises: 90, holds: 1600 });
    lands(d, first);
    const stand = x(d, first + 300);
    expect(stand).toBeLessThan(rest - 300);
    expect(x(d, first + 440)).toBeCloseTo(stand, 0);
    const second = comes(d, first + 450, { there: true, raises: 60, home: 380 });
    for (let t = first + 450; t <= second; t += 10) expect(told(d, t)?.steps ?? null, String(t)).toBeNull();
    lands(d, second);
    expect(x(d, second + 380)).toBeCloseTo(rest, 0);
  });

  it("whose next blow never comes does not stand there for ever", () => {
    const d = stage(), rest = x(d, 0), blow = comes(d, 1000, { raises: 90, holds: 600 });
    lands(d, blow);
    expect(x(d, blow + 3000)).toBeCloseTo(rest, 0);
  });
});
