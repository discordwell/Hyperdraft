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
