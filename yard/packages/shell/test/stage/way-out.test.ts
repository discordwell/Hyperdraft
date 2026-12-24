// A figure that steps out of a way open on another's body (game.ts `WayOut`; the beast game's Doorman, 2026-12-22), and
// one that names none, which walks in from the stage's edge as every arrival did before.

import { describe, expect, it } from "vitest";
import type { OwnMove, StageFigure, WayOut } from "../../src/game.ts";
import { Director } from "../../src/stage/director.ts";
import { DOORWAY, beatTimings } from "../../src/stage/timing.ts";
import { scene, tableEnv } from "./fixture.ts";

const DOOR = 900;
const PLACE = 1180;
const OUT = { of: "e1", ahead: 0.2, up: 0.25, fits: 0.3 } satisfies WayOut;

/** `e1` stands, and `e2` comes in beside it. */
function comes(out?: WayOut): Director {
  const d = new Director(tableEnv());
  d.enters = true;
  d.place(scene([{ id: "e1", x: DOOR }]), 0);
  for (let t = 0; t <= 3000; t += 16) d.present(t);
  d.beat({ beat: "arrive", who: "e2", from: "right", ...(out === undefined ? {} : { out }) }, 3000, 350, []);
  d.place(scene([{ id: "e1", x: DOOR }, { id: "e2", x: PLACE }]), 3016, true);
  return d;
}

// The beast game's last room (2026-12-23): a star tears open where it stands, a spider comes out of it, and it closes.
describe("a move of its own in, and out", () => {
  const BY: OwnMove = { pose: "tears", ms: 900, waits: 700 };
  for (const kind of ["fighter", "bystander"] as const) {
    it(`draws a ${kind} from the first moment of it in its own place, and counts it as standing once it is over`, () => {
      const d = new Director(tableEnv());
      d.enters = true;
      d.place(scene([{ id: "e1", x: DOOR }]), 0);
      d.beat({ beat: "arrive", who: "e2", from: "right", by: BY }, 3000, 900, []);
      const both = scene([{ id: "e1", x: DOOR }, { id: "e2", x: PLACE }]);
      d.place({ ...both, figures: both.figures.map((f): StageFigure => (f.id === "e2" ? { ...f, kind } : f)) }, 3016, true);
      const r = d.rigs.get("e2")!;
      for (let t = 3000; t < 3900; t += 16) {
        expect([r.slot.at(t), r.alpha.at(t), d.actAt(r, t)?.name]).toEqual([PLACE, 1, "tears"]);
        expect(d.present(t)).not.toContain("e2");
      }
      expect(d.actAt(r, 3450)?.at).toBeCloseTo(0.5);
      expect(d.present(3901)).toContain("e2");
      d.beat({ beat: "defeat", who: "e2", how: "flee", weight: "medium", by: BY }, 5000, 900, []);
      expect([r.slot.at(5600), r.alpha.at(5600), d.actAt(r, 5600)?.name, r.leaveAt]).toEqual([PLACE, 1, "tears", 5900]);
    });
  }

  it("holds the replay for as much of it as it says", () => {
    const at = { level: "light" } as Parameters<typeof beatTimings.arrive>[1];
    expect(beatTimings.arrive({ beat: "arrive", who: "e2", from: "right", by: BY }, at)).toEqual({ dur: 900, gap: 700 });
    expect(beatTimings.defeat({ beat: "defeat", who: "e2", how: "flee", weight: "medium", by: { pose: "tears", ms: 900 } }, at)).toEqual({ dur: 900, gap: 900 });
  });
});

describe("a way in out of another's body", () => {
  it("comes out small in the opening, stands there, and walks to its place at its own size", () => {
    const d = comes(OUT);
    const [door, r] = [d.rigs.get("e1")!, d.rigs.get("e2")!];
    const stands = 3000 + DOORWAY.out + DOORWAY.blinks / 2;
    const opening = DOOR + door.side * OUT.ahead * door.height;
    expect(r.whole.at(3000)).toBeCloseTo(0);
    expect(r.slot.at(stands)).toBeCloseTo(opening);
    expect(r.lift.at(stands)).toBeCloseTo(-OUT.up * door.height);
    expect(r.whole.at(stands) * r.height).toBeCloseTo(OUT.fits * door.height);
    expect(d.present(stands)).not.toContain("e2");
    const there = r.slot.endsAt();
    expect([r.slot.at(there), r.whole.at(there), r.lift.at(there)]).toEqual([PLACE, 1, 0]);
    expect(d.present(there)).toContain("e2");
  });

  // The beast game's SCP-3199 (2026-12-24): half of its number goes over to its egg, so the two plates may not lie on each other.
  it("comes out at once along the floor where it is laid, at its own size, its parts with it all the way", () => {
    const d = comes({ of: "e1", laid: true });
    const r = d.rigs.get("e2")!, there = r.slot.endsAt();
    expect([r.slot.at(3000), d.away(3000).get("e2")]).toEqual([DOOR, { x: DOOR - PLACE, y: 0, left: 1 }]);
    const soon = d.away(3000 + (there - 3000) / 4).get("e2")!;
    expect(soon.left).toBeLessThan(0.5);
    expect(soon.x).toBeCloseTo(soon.left * (DOOR - PLACE));
    for (let t = 3000; t <= there; t += 16) expect(r.lift.at(t)).toBeCloseTo(0);
    expect([r.whole.at(there), d.away(there).has("e2"), d.present(there).includes("e2")]).toEqual([1, false, true]);
    const at = { level: "light" } as Parameters<typeof beatTimings.arrive>[1];
    const ms = (out: WayOut): number => beatTimings.arrive({ beat: "arrive", who: "e2", from: "right", out }, at).dur;
    expect(ms(OUT) - ms({ of: "e1", laid: true })).toBe(DOORWAY.blinks);
  });

  it("changes nothing for one that names no way, or a way on one who is not there", () => {
    for (const out of [undefined, { ...OUT, of: "nobody" }]) {
      const r = comes(out).rigs.get("e2")!;
      for (let t = 3000; t < 5000; t += 16) expect([r.whole.at(t), r.lift.at(t)]).toEqual([1, 0]);
      expect(r.slot.at(3000)).toBeGreaterThan(PLACE + 200);
      expect(r.slot.final()).toBe(PLACE);
    }
    const at = { level: "light" } as Parameters<typeof beatTimings.arrive>[1];
    expect(beatTimings.arrive({ beat: "arrive", who: "e2", from: "right" }, at)).toMatchObject({ dur: 350 });
    expect(beatTimings.arrive({ beat: "arrive", who: "e2", from: "right", out: OUT }, at).dur).toBeGreaterThan(350);
  });
});

// Last Train's bosses (2026-12-23): the game's scenery draws one coming up from behind, and the stage has him in his place.
describe("one the game's own drawing brings to its place", () => {
  /** `e1` is on the stage alone, then `e2` is in the scene too, for `ms` still on its way there. */
  const brings = (ms: number, reduced = false): { readonly d: Director; readonly at: (t: number, comes?: number) => void } => {
    const d = new Director(tableEnv());
    d.enters = true;
    d.reduced = reduced;
    const both = scene([{ id: "e1", x: DOOR }, { id: "e2", x: PLACE }]);
    d.place(scene([{ id: "e1", x: DOOR }]), 0);
    const at = (t: number, comes?: number): void => d.place({ ...both, figures: both.figures.map((f): StageFigure => (f.id === "e2" && comes !== undefined ? { ...f, comes } : f)) }, t, true);
    at(3000, ms);
    return { d, at };
  };

  it("never moves on the stage, and stands there only once it has been brought", () => {
    const { d } = brings(2000);
    const r = d.rigs.get("e2")!;
    for (let t = 3000; t < 5000; t += 16) expect([r.slot.at(t), r.alpha.at(t), d.present(t).includes("e2")]).toEqual([PLACE, 1, false]);
    expect(d.present(5001)).toContain("e2");
  });

  // Regression (filmed in Last Train, 2026-12-23): his crane came to the scene after him and moved his place, and his plates stood there two seconds before he did.
  it("is there no sooner for another that comes after it and moves its place, and that one is there with it", () => {
    const { d } = brings(2000);
    const all = scene([{ id: "e1", x: DOOR }, { id: "e2", x: PLACE - 90 }, { id: "e3", x: PLACE + 60 }]);
    d.place({ ...all, figures: all.figures.map((f): StageFigure => (f.id === "e1" ? f : { ...f, comes: 2000 })) }, 3400, true);
    for (let t = 3400; t < 5000; t += 16) expect([d.rigs.get("e2")!.slot.at(t), d.present(t)]).toEqual([PLACE - 90, ["e1", "hero"]]);
    expect(d.present(5001)).toEqual(["e1", "e2", "e3", "hero"]);
  });

  it("stands there at once when the scene says no more that it comes", () => {
    const { d, at } = brings(2000);
    expect(d.present(3500)).not.toContain("e2");
    at(3500);
    expect(d.present(3516)).toContain("e2");
  });

  // Regression (filmed on a phone in Last Train, 2026-12-23): its chart hides the stage, and a boss was told as standing there before he had come.
  it("is on its way on a stage that is shown again with it, and is there after a snap of any other kind", () => {
    const { d } = brings(2000);
    d.snap(false, 3000);
    for (let t = 3000; t < 5000; t += 16) expect(d.present(t)).not.toContain("e2");
    expect(d.present(5001)).toContain("e2");
    const { d: skipped } = brings(2000);
    skipped.snap();
    expect(skipped.present(3016)).toContain("e2");
  });

  // Regression (films of Last Train, 2026-12-23): the edge that keeps a struck one's drawing on the page held one who was
  // still behind it, and he stood in the picture for two seconds before he came.
  it("is held by the stage's edge only once the scenery has brought it in", () => {
    let past: { readonly past?: true } = { past: true };
    const d = new Director({ ...tableEnv(), sway: () => ({ dx: 900, dy: 0, turn: 0, breathes: true, value: 1, ...past }) });
    d.place(scene([{ id: "e1", x: DOOR }]), 0);
    const r = d.rigs.get("e1")!;
    expect(d.sampleOf(r, 5000, { now: 0, reduced: false }).past).toBe(true);
    past = {};
    expect(d.sampleOf(r, 5000, { now: 0, reduced: false }).past).toBeUndefined();
  });

  it("stands there from the first with the motion off", () => {
    expect(brings(2000, true).d.present(3000)).toContain("e2");
  });
});
