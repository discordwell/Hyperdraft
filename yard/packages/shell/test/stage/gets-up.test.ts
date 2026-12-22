// A figure that fell and is back on the board where it lay (the shell's `arrive` from the floor: a boss with a second part)
// gets up there, whether its going was still running or over, at each of the three motion levels.

import { describe, expect, it } from "vitest";
import type { MotionSetting } from "../../src/game.ts";
import { GETS_UP_MS } from "../../src/stage/timing.ts";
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
