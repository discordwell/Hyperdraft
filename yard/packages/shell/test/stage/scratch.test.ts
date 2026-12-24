// A blow by its size, told by the game (game.ts Beat "hit"): a scratch (`light`) leaves the one struck in the drawing it is
// in, does not paint it white and knocks it less, and the replay goes on sooner; a blow of nothing that nothing held writes no number.

import { describe, expect, it } from "vitest";
import type { Beat, Rect } from "../../src/game.ts";
import { ManualClock } from "../../src/stage/clock.ts";
import { Director } from "../../src/stage/director.ts";
import { Effects } from "../../src/stage/fx/fx.ts";
import { beatTimings } from "../../src/stage/timing.ts";
import { createReplayer } from "../../src/stage/timeline.ts";
import type { FxShape } from "./fixture.ts";
import { fixtureEngine, fixtureTable, scene, tableEnv, view } from "./fixture.ts";

type Hit = Extract<Beat, { readonly beat: "hit" }>;
const hit = (o: Partial<Hit> = {}): Hit => ({ beat: "hit", who: "e1", amount: 3, blocked: false, by: "medium", ...o });

describe("a scratch", () => {
  const struck = (b: Hit): { readonly pose: string; readonly knock: number; readonly flash: boolean } => {
    const d = new Director(tableEnv(fixtureTable()));
    d.place(scene([{ id: "e1", x: 1000 }]), 0);
    d.beat(b, 100, 300);
    const rig = d.rigs.get("e1")!;
    return { pose: rig.pose.at(110), knock: Math.abs(rig.knock.at(110)), flash: rig.flash !== null };
  };

  it("leaves the one struck in its own drawing and its own colours, knocked less than any other blow of its number", () => {
    const [scratch, blow] = [struck(hit({ light: true })), struck(hit())];
    expect([scratch.pose, blow.pose]).toEqual(["idle", "hit"]);
    expect([scratch.flash, blow.flash]).toEqual([false, true]);
    expect(scratch.knock).toBeGreaterThan(0);
    expect(scratch.knock).toBeLessThan(blow.knock / 2);
  });

  it("lets the replay go on sooner", () => {
    const window = (b: Hit): number => beatTimings.hit(b, { level: "light", reach: () => 0 }).gap;
    expect(window(hit()) - window(hit({ light: true }))).toBe(70);
  });
});

describe("a blow of nothing", () => {
  // Regression (last-train, filmed 2026-12-23): a carriage hooked off the train had a "-0" standing over it.
  it("writes no number, where one that Block held whole says so", () => {
    const numbers = (b: Hit): number => {
      const clock = new ManualClock();
      const V = view([{ id: "e1" }]);
      const r = createReplayer<FxShape>({ clock, engine: fixtureEngine, cues: { beats: () => [b] } as never, obs: () => V, motion: () => "full", strict: true });
      r.reset(V);
      const fx = new Effects(r, clock, { locate: (): Rect => ({ x: 0, y: 0, w: 100, h: 20 }), capture: () => null, level: () => "light" });
      r.play({ shown: [{ e: "hurt", who: "e1", amount: 0 }], expected: V, kind: "other", panels: [] });
      return fx.active().filter((it) => it.kind === "pop").length;
    };
    expect([numbers(hit({ amount: 0 })), numbers(hit({ amount: 6, blocked: true }))]).toEqual([0, 1]);
  });
});
