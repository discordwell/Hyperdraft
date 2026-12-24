// A figure that fell and is back on the board where it lay (the shell's `arrive` from the floor: a boss with a second part)
// gets up there, whether its going was still running or over, at each of the three motion levels.

import { describe, expect, it } from "vitest";
import type { MotionSetting } from "../../src/game.ts";
import { GETS_UP_MS, GOES_DOWN } from "../../src/stage/timing.ts";
import type { Cast, FxEvent } from "./fixture.ts";
import { act } from "./fixture.ts";
import { mount } from "./stage-harness.ts";

const CAST = (art: "duelist" | "blob"): Cast[] => [{ id: "boss", art, x: 900 }, { id: "other", art: "duelist", x: 1150 }];

describe("a figure that fell and gets up", () => {
  for (const motion of ["reduced", "full", "lively"] as readonly MotionSetting[])
    for (const art of ["duelist", "blob"] as const)
      for (const waits of [0, 4000])
        it(`stands again in its place, whole and in its rest pose (${art}, ${motion}, ${waits === 0 ? "at once" : "once its going is over"})`, () => {
          const m = mount(CAST(art), { motion, prune: true });
          const stood = m.look("boss", m.now())!.x;
          m.play([{ e: "kill", who: "boss", amount: 30 }, ...(waits === 0 ? [] : [{ e: "count", ms: waits } as const]), { e: "enter", who: "boss", from: "floor" }]);
          m.settle();
          m.run(GETS_UP_MS + 600);
          const s = m.look("boss", m.now())!;
          expect(m.driver.director.rigs.get("boss")!.leaveAt).toBeNull();
          expect([s.pose, s.alpha, Math.round(s.x)]).toEqual(["idle", 1, Math.round(stood)]);
          for (const c of ["drain", "split", "squash", "tilt", "spin", "knock"] as const) expect(m.driver.director.rigs.get("boss")![c].at(m.now()), c).toBeCloseTo(0, 5);
          expect(m.driver.director.present(m.now())).toContain("boss");
          // It fights on: a blow of its own plays, and it can fall again.
          m.play(act("boss", "hero") as readonly FxEvent[]);
          m.settle();
          m.play([{ e: "kill", who: "boss", amount: 30 }]);
          m.settle();
          m.run(4000);
          expect(m.driver.director.rigs.get("boss")).toBeUndefined();
        });

  // 2026-12-22: a boss's second part read as a flicker: he faded and was back within half a second, never seen to fall.
  for (const art of ["duelist", "blob"] as const)
    it(`goes over, lies in the dark in its place, and only then heaves itself up into the light (${art})`, () => {
      const m = mount(CAST(art), { prune: false });
      const stood = m.look("boss", m.now())!;
      m.play([{ e: "hurt", who: "boss", amount: 30 }, { e: "down", who: "boss" }, { e: "enter", who: "boss", from: "floor" }]);
      m.settle();
      const at = (beat: string): number => m.cues.find((c) => c.d.beats.some((b) => b.beat === beat))!.t;
      const fell = at("defeat");
      const up = at("arrive");
      expect(up - fell).toBe(GOES_DOWN.fall + GOES_DOWN.lies);
      // It lies still for a held moment: over on its back or in its own fallen drawing, dark, and never faded.
      for (const t of [fell + GOES_DOWN.fall + 170, up - 1]) {
        const s = m.look("boss", t)!;
        expect(s.alpha).toBe(1);
        expect(s.value).toBeLessThan(0.5 * stood.value);
        if (art === "duelist") expect(s.pose).toBe("defeat");
        else expect(Math.abs(s.rotation)).toBeGreaterThan(1.2);
      }
      expect(m.driver.director.present(up - 1)).toContain("boss");
      m.run(GETS_UP_MS + 600);
      const s = m.look("boss", up + GETS_UP_MS + 300)!;
      expect([s.pose, s.alpha, s.value, s.low]).toEqual(["idle", 1, stood.value, false]);
      expect(s.rotation).toBeCloseTo(0, 5);
      expect(s.x).toBeCloseTo(stood.x, 3);
    });

  it("lies on a while where it went over, and fades there, when it is to go after all", () => {
    const m = mount(CAST("blob"), { prune: false });
    m.play([{ e: "down", who: "boss" }, { e: "fall", who: "boss", how: "fall" }]);
    m.settle();
    const goes = m.cues.filter((c) => c.d.beats.some((b) => b.beat === "defeat"))[1]!.t;
    const [lying, late] = [m.look("boss", goes + 500)!, m.look("boss", goes + 1050)!];
    expect([lying.alpha, Math.abs(lying.rotation) > 1.2]).toEqual([1, true]);
    expect([late.alpha < 0.5, Math.abs(late.rotation) > 1.2]).toEqual([true, true]);
  });

  // Regression (a game filmed, 2026-12-23): the next one in stood in the body of the one before him for three quarters of a second.
  it("makes room at once when another comes in", () => {
    const m = mount(CAST("blob"), { prune: false });
    m.play([{ e: "down", who: "boss" }, { e: "fall", who: "boss", how: "fall" }, { e: "enter", who: "other", from: "right" }]);
    m.settle();
    const comes = m.cues.find((c) => c.d.beats.some((b) => b.beat === "arrive"))!.t;
    expect(m.look("boss", comes)!.alpha).toBe(1);
    expect(m.driver.director.rigs.get("boss")!.leaveAt).toBeLessThanOrEqual(comes + 250);
  });

  it("lies with its whole length on the stage, however near the edge it stood", () => {
    const m = mount([{ id: "boss", art: "blob", x: 1400 }], { prune: false });
    m.play([{ e: "down", who: "boss" }]);
    m.settle();
    const r = m.driver.director.rigs.get("boss")!;
    const s = m.look("boss", m.now() + 1000)!;
    expect(s.x + r.height * Math.sin(s.rotation)).toBeLessThanOrEqual(1440.5);
  });

  it("is seen to lie and then to rise", () => {
    const m = mount(CAST("duelist"));
    m.play([{ e: "kill", who: "boss", amount: 30 }, { e: "enter", who: "boss", from: "floor" }]);
    m.settle();
    const up = m.cues.find((c) => c.d.beats.some((b) => b.beat === "arrive"))!.t;
    expect(m.look("boss", up + 40)!.pose).toBe("defeat");
    m.run(GETS_UP_MS);
    expect(m.look("boss", up + GETS_UP_MS)!.pose).toBe("idle");
  });
});
