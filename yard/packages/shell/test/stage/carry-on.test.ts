// A figure that comes into the fight as the one who already stood there (StageFigure.was). Regression (the beast game,
// 2026-12-22): a thing still to come stood dark in its place, and as it came in its dark figure slid off and faded
// beside a second one that stood up in the same spot.

import { describe, expect, it } from "vitest";
import type { StageFigure, StageScene } from "../../src/game.ts";
import { Director } from "../../src/stage/director.ts";
import type { DirectorEnv } from "../../src/stage/director.ts";
import { scene, tableEnv } from "./fixture.ts";

const X = 1060;
/** The room before the step: e1 stands, and one still to come stands dark in its place. */
const before = (): StageScene => change(scene([{ id: "e1" }, { id: "later", x: X }]), "later", { kind: "waiting", dark: true });
/** And after: it has come in, as `e2`. */
const after = (o: Partial<StageFigure> = { was: "later" }): StageScene => change(scene([{ id: "e1" }, { id: "e2", x: X }]), "e2", o);
const change = (s: StageScene, id: string, o: Partial<StageFigure>): StageScene => ({ ...s, figures: s.figures.map((f) => (f.id === id ? { ...f, ...o } : f)) });

function room(env: Partial<DirectorEnv> = {}): Director {
  const d = new Director({ ...tableEnv(), ...env });
  d.enters = true;
  d.place(before(), 0);
  for (let t = 0; t <= 3000; t += 16) d.present(t);
  expect([...d.present(3000)].sort()).toEqual(["e1", "hero", "later"]);
  return d;
}

/** The step: the arrival's beat lands, then React renders the scene it is in. */
function comes(d: Director, s: StageScene, t = 3000): void {
  d.beat({ beat: "arrive", who: "e2", from: "right" }, t, 350, []);
  d.place(s, t + 16, true);
}

describe("one who stood there under another id", () => {
  it("steps into the light where it stands: nobody slides off, nobody walks in, and it is counted as standing at once", () => {
    const renamed: string[] = [];
    const d = room({ renamed: (was, who) => void renamed.push(`${was} ${who}`) });
    comes(d, after());
    expect([...d.rigs.keys()].sort()).toEqual(["e1", "e2", "hero"]);
    expect(renamed, "what is drawn of it goes with it").toEqual(["later e2"]);
    const r = d.rigs.get("e2")!;
    expect(r.who).toBe("e2");
    expect(r.kind).toBe("fighter");
    expect(r.value.at(3016), "still dark").toBeLessThan(0.3);
    for (let t = 3016; t < 4000; t += 16) {
      expect(r.slot.at(t), `its place at ${t} ms`).toBe(X);
      expect(r.alpha.at(t), `whole at ${t} ms`).toBe(1);
      expect(d.present(t)).toContain("e2");
    }
    expect(r.value.at(3500), "in full colour").toBe(1);
    // The scene goes on naming who it was: it has come in, and no more is made of it.
    d.place(after(), 3600, true);
    expect(d.rigs.get("e2")).toBe(r);
    expect(renamed).toHaveLength(1);
  });

  it("is new to the stage without that word, or where the other still stands: it walks in", () => {
    for (const s of [after({}), { ...after(), figures: [...after().figures, before().figures.find((f) => f.id === "later")!] }]) {
      const d = room();
      comes(d, s);
      expect(d.rigs.get("e2")!.slot.at(3016), "at the stage's edge").toBeGreaterThan(X + 100);
      expect(d.rigs.has("later")).toBe(true);
    }
  });

  // 2026-12-23 (the beast game): a boss that lets himself out of his cell grows as he comes, and his cue is read before he is there.
  it("makes the move its own cue names for it, though the scene places it only after", () => {
    const d = room();
    d.beat({ beat: "pose", who: "e2", pose: "grows", as: "attack", ms: 900 }, 3000, 900, []);
    d.place(after(), 3016, true);
    expect(d.rigs.get("e2")!.acts.map((a) => [a.name, a.t0, a.t1])).toEqual([["grows", 3000, 3900]]);
    // Once.
    d.place(after(), 4000, true);
    expect(d.rigs.get("e2")!.acts.filter((a) => a.t1 > 4000)).toEqual([]);
  });

  it("stands in the light at once at motion off", () => {
    const d = room();
    d.reduced = true;
    comes(d, after());
    const r = d.rigs.get("e2")!;
    expect([r.value.at(3016), r.slot.at(3016), r.squash.at(3016)]).toEqual([1, X, 0]);
  });
});

describe("one who goes a long way up the floor", () => {
  it("is as big as it was at its first step, and as small as it is drawn there once it has come there", () => {
    const d = room();
    const from = d.rigs.get("hero")!, { height } = from, x = from.slot.final();
    d.place(change(before(), "hero", { feet: { x: X, y: 300 }, height: height / 2 }), 3000, true);
    const r = d.rigs.get("hero")!;
    const tall = (t: number): number => r.height * r.grow.at(t);
    expect(tall(3000)).toBeCloseTo(height, 3);
    const half = Array.from({ length: 200 }, (_, i) => 3000 + 16 * i).find((t) => Math.abs(r.slot.at(t) - x) >= Math.abs(X - x) / 2)!;
    expect(tall(half)).toBeLessThan(0.95 * height);
    expect(tall(half)).toBeGreaterThan(0.55 * height);
    expect(tall(6000)).toBeCloseTo(height / 2, 3);
  });
});
