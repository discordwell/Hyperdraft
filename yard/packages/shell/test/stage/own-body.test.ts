// A body that goes and falls by itself (cinema/figure/) is told of it by the stage, on the stage's own times: its blow
// lands when it always did, and it is gone when it always was.

import { describe, expect, it } from "vitest";
import type { Told } from "../../src/stage/director.ts";
import type { Cast } from "./fixture.ts";
import { act } from "./fixture.ts";
import type { Mounted } from "./stage-harness.ts";
import { mount } from "./stage-harness.ts";

const CAST: readonly Cast[] = [{ id: "foe", art: "blob", x: 1100 }];
const BODY = { gait: () => ({ stride: 90, jolt: 4 }), falls: () => [{ at: 320, hard: 1 }] };
const KILL = { e: "kill", who: "foe", amount: 20 } as const;

/** What it is told at each moment, for as long as it is on the stage. */
const toldEach = (m: Mounted, ms: number): readonly (Told | null)[] => Array.from({ length: Math.ceil(ms / 8) }, () => {
  m.run(8, 8);
  const r = m.driver.director.rigs.get("foe");
  return r === undefined ? [] : [m.driver.director.toldOf(r, m.now())];
}).flat();

describe("a body that goes and falls by itself", () => {
  it("is told of whole strides out to its blow and of whole strides home, and its blow lands when any other's does", () => {
    const lands = [{}, BODY].map((env) => {
      const m = mount(CAST, { env });
      m.play(act("foe", "hero", { amount: 5 }));
      const all = toldEach(m, 2400), steps = all.flatMap((t) => t?.steps ?? []);
      if (env === BODY) {
        const out = steps.filter((s) => s.way === -1), home = steps.filter((s) => s.way === 1);
        expect(out.length).toBeGreaterThan(5);
        expect(home.length).toBeGreaterThan(5);
        for (const s of steps) {
          expect(s.at).toBeLessThanOrEqual(s.of);
          expect(Number.isInteger(s.of)).toBe(true);
        }
        // It winds up, is held in its blow where it landed, and lets go of it bit by bit, not at a stroke.
        const swing = all.map((t) => (t?.swing === undefined ? 0 : t.swing.at < 1 ? -t.swing.at : t.swing.left)), landed = swing.indexOf(1);
        expect(Math.min(...swing)).toBeLessThan(-0.8);
        expect(swing.slice(landed, landed + 5)).toEqual([1, 1, 1, 1, 1]);
        for (let i = landed + 1; i < swing.length; i++) expect(swing[i - 1]! - swing[i]!, `at ${i * 8} ms`).toBeLessThan(0.1);
      } else expect(steps).toEqual([]);
      return m.cues.map((c) => Math.round(c.t));
    });
    expect(lands[1]).toEqual(lands[0]);
  });

  it("is told how long it has been falling, and is gone from the stage no later than any other", () => {
    const gone = [{}, BODY].map((env) => {
      const m = mount(CAST, { env, prune: true });
      m.play([{ block: "act", label: "hero", children: [KILL] }]);
      const all = toldEach(m, 4000), felled = all.flatMap((t) => t?.felled ?? []);
      if (env === BODY) {
        expect(felled.length).toBeGreaterThan(20);
        expect(felled.every((f, i) => i === 0 || f.ms > felled[i - 1]!.ms)).toBe(true);
      } else expect(felled).toEqual([]);
      return all.length * 8;
    });
    expect(gone[1]!).toBeLessThan(4000);
    expect(gone[1]!).toBeLessThanOrEqual(gone[0]! + 160);
  });

  it("may take its own time to go over, and nobody waits for it", () => {
    const [quick, slow] = [320, 580].map((at) => {
      const m = mount(CAST, { env: { ...BODY, falls: () => [{ at, hard: 1 }] }, prune: true });
      m.play([{ block: "act", label: "hero", children: [KILL] }, ...act("hero", "foe", { amount: 1 })]);
      const all = toldEach(m, 4000);
      return { cues: m.cues.map((c) => Math.round(c.t)), lies: Math.max(...all.flatMap((t) => t?.felled?.ms ?? [])) };
    });
    expect(slow!.cues).toEqual(quick!.cues);
    expect(slow!.lies).toBeGreaterThan(580);
  });

  it("lies at once with motion off, and takes no strides", () => {
    const m = mount(CAST, { env: BODY, motion: "reduced" });
    m.play([...act("foe", "hero", { amount: 5 }), { block: "act", label: "hero", children: [KILL] }]);
    const all = toldEach(m, 2400);
    expect(all.flatMap((t) => t?.steps ?? [])).toEqual([]);
    for (const f of all.flatMap((t) => t?.felled ?? [])) expect(f.ms).toBe(Number.POSITIVE_INFINITY);
  });
});
