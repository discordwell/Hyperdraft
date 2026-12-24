// A figure that answers a blow with its own body (game.ts HitLook `own`; 2026-12-22): the stage shoves it, tells it of the
// blow, and leaves its lean, its hop and its turn to it.

import { describe, expect, it } from "vitest";
import type { FigureId } from "../../src/game.ts";
import { Director } from "../../src/stage/director.ts";
import { fixtureTable, scene, tableEnv } from "./fixture.ts";

const E = (n: number): FigureId => `e${n}` as FigureId;
const stage = (hit: "own" | "flash", n = 1): Director => {
  const d = new Director(tableEnv(fixtureTable({ looks: { duelist: { hit, defeat: "stays" } } })));
  d.place(scene(Array.from({ length: n }, (_, i) => ({ id: `e${i}`, x: 700 + 90 * i, weight: "small" as const }))), 0);
  return d;
};

describe("a figure that answers a blow with its own body", () => {
  it("is shoved by the stage, which neither leans, hops nor turns it", () => {
    const [own, other] = [stage("own"), stage("flash")];
    for (const d of [own, other]) d.hit(E(0), 8, false, null, 1000, 200);
    const at = (d: Director) => { const r = d.rigs.get(E(0))!; return { shoved: r.knock.at(1000) !== 0, moved: [r.tilt, r.squash, r.lift, r.spin].some((c) => c.at(1050) !== 0) }; };
    expect(at(other)).toEqual({ shoved: true, moved: true });
    expect(at(own)).toEqual({ shoved: true, moved: false });
  });

  it("is told how long ago, which way and how hard, and only while it lasts", () => {
    const told = (amount: number, t: number) => { const d = stage("own"); d.hit(E(0), amount, false, null, 1000, 200); return d.toldOf(d.rigs.get(E(0))!, t)?.struck ?? null; };
    expect(told(8, 1080)).toEqual({ ms: 80, toward: 1, hard: 0.5, big: 0.5, flash: true });
    expect(told(4, 1080)!.hard).toBeLessThan(told(12, 1080)!.hard);
    expect([told(8, 999), told(8, 1900)]).toEqual([null, null]);
  });

  // Regression (filmed, 2026-12-24): with motion off nothing on the one who was hit said so but the number.
  it("stands in the blow, half lit, as long as its number does with motion off, and moves nowhere for it", () => {
    const d = stage("own");
    d.reduced = true;
    d.hit(E(0), 4, false, null, 1000, 400);
    const r = d.rigs.get(E(0))!, at = (t: number) => ({ struck: d.toldOf(r, t)?.struck ?? null, light: d.bentAt(r, t).light, x: r.knock.at(t) });
    expect(at(999)).toEqual({ struck: null, light: 0, x: 0 });
    expect(at(1000).struck).not.toBeNull();
    expect(at(1390)).toEqual(at(1000));
    expect(at(1000)).toMatchObject({ light: 0.5, x: 0 });
    expect(at(1400)).toEqual(at(999));
  });

  it("does not flash as one of a ripple, each at its own moment, nor as a fourth blow in a second", () => {
    const d = stage("own", 5);
    for (let i = 0; i < 3; i++) d.beat({ beat: "hit", who: E(i), amount: 3, blocked: false, by: null, after: 60 * i }, 1000, 200);
    const flash = (i: number, t: number) => d.toldOf(d.rigs.get(E(i))!, t)?.struck?.flash ?? null;
    expect([flash(1, 1050), flash(2, 1050)]).toEqual([null, null]);
    expect([0, 1, 2].map((i) => flash(i, 1130))).toEqual([false, false, false]);
    const blows = [0, 1, 2, 3].map((i) => { d.hit(E(i), 8, false, null, 3000 + 100 * i, 100); return flash(i, 3000 + 100 * i); });
    expect(blows).toEqual([true, true, true, false]);
  });

  it("is told of the moves of the one it faces while they last, where it watches, and what it is to stand ready for", () => {
    const table = fixtureTable({ looks: { duelist: { hit: "own", defeat: "stays" } } }), d = new Director({ ...tableEnv(table), watches: (who) => who === E(0) });
    d.place(scene([{ id: "e0", x: 700, weight: "small", ready: "claw" }, { id: "e1", x: 800, weight: "small" }]), 0);
    d.beat({ beat: "pose", who: "hero" as FigureId, pose: "ollie", ms: 400 }, 1000, 400);
    const told = (n: number, t: number) => d.toldOf(d.rigs.get(E(n))!, t);
    expect(told(0, 1100)).toMatchObject({ ready: "claw", saw: { name: "ollie", began: 1000, ms: 100 } });
    expect(told(0, 1500)?.saw).toBeUndefined();
    expect(told(1, 1100)?.saw).toBeUndefined();
  });

  it("is told of the way it is on, and that it has just come to the end of it", () => {
    const d = stage("own");
    const at = (x: number, t: number) => d.place(scene([{ id: "e0", x, weight: "small" }]), t);
    at(300, 1000);
    const told = (t: number) => d.toldOf(d.rigs.get(E(0))!, t)?.walked ?? null;
    const { of } = told(1100)!;
    expect(told(1100)).toEqual({ ms: 100, of });
    expect(d.rigs.get(E(0))!.slot.at(1000 + of)).toBe(300);
    expect(told(1000 + of + 200)).toEqual({ ms: of + 200, of });
    expect(told(1000 + of + 900)).toBeNull();
  });
});
