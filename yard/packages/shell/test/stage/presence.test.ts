// A fight's start (the X5 check, 2026-12-08: the hero appeared a frame after the backdrop with no entry, and a foe's
// plate stood over an empty spot until its figure walked in, because the stage told the page nothing): on the page,
// each fighter of the first scene walks in from its side, the hero from the left, and the stage tells who stands in
// their place once each has come in, and from then on whatever it does. At motion off, and on a frozen page, every
// figure stands there at once.

import { describe, expect, it } from "vitest";
import { Director } from "../../src/stage/director.ts";
import { StageDriver } from "../../src/stage/driver.ts";
import { CLEARS } from "../../src/stage/timing.ts";
import { HERO, scene, tableEnv } from "./fixture.ts";

const fight = () => scene([{ id: "e1" }, { id: "e2" }]);

function staged(o: { readonly reduced?: boolean } = {}): Director {
  const d = new Director(tableEnv());
  d.enters = true;
  d.reduced = o.reduced ?? false;
  d.place(fight(), 0);
  return d;
}

/** Where a figure is drawn at `t`: its place along the floor. */
const xAt = (d: Director, who: string, t: number): number => d.rigs.get(who)!.slot.at(t);

describe("a fight's start on the stage", () => {
  it("walks each fighter in from its side, the hero from the left, and none is present until it stands in its place", () => {
    const d = staged();
    expect(d.present(0)).toEqual([]);
    expect(xAt(d, "hero", 0)).toBeLessThan(0);
    expect(xAt(d, "e1", 0)).toBeGreaterThan(1440);
    let t = 0;
    const seen: string[][] = [];
    for (; t < 5000 && d.present(t).length < 3; t += 16) {
      const p = d.present(t);
      if (seen.at(-1)?.join() !== p.join()) seen.push(p);
      // A figure counted present stands where the scene stands it.
      for (const who of p) expect(Math.abs(xAt(d, who, t) - d.rigs.get(who)!.slot.final())).toBeLessThan(0.5);
    }
    expect(d.present(t)).toEqual(["e1", "e2", "hero"]);
    expect(xAt(d, "hero", t)).toBe(HERO.x);
  });

  it("has him stand there who stood in the picture before it, and only the others walk in", () => {
    const d = new Director(tableEnv());
    d.enters = true;
    d.there = ["hero"];
    d.place(fight(), 0);
    expect([xAt(d, "hero", 0), d.present(0)]).toEqual([HERO.x, ["hero"]]);
    expect(xAt(d, "e1", 0)).toBeGreaterThan(1440);
  });

  // Regression (filmed, 2026-12-23): on CONTINUE in the middle of a turn everybody walked in again, one straight through another.
  it("has nobody come in where the fight was long under way, and one who comes later still does", () => {
    let now = 0;
    const clock = { now: () => now } as unknown as ConstructorParameters<typeof StageDriver>[0];
    const s = new StageDriver(clock, { progress: () => null }, tableEnv()), d = s.director;
    d.enters = s.stands = true;
    s.place(fight(), false, false);
    for (const who of ["hero", "e1", "e2"]) expect(xAt(d, who, 0), who).toBe(d.rigs.get(who)!.slot.final());
    expect([...d.present(0)].sort()).toEqual(["e1", "e2", "hero"]);
    now = 1000;
    d.beat({ beat: "arrive", who: "e3", from: "right" }, now, 350, []);
    s.place(scene([{ id: "e1" }, { id: "e2" }, { id: "e3", x: 1200 }]), false, true);
    expect(xAt(d, "e3", now)).toBeGreaterThan(1440);
    expect(d.present(now)).not.toContain("e3");
  });

  // Regression (played, 2026-12-23): a run's first foes came in behind the introduction's pictures.
  it("comes in once the introduction over it is gone, whoever stood there under it", () => {
    let now = 0;
    const clock = { now: () => now } as unknown as ConstructorParameters<typeof StageDriver>[0];
    const s = new StageDriver(clock, { progress: () => null }, tableEnv()), d = s.director;
    d.enters = true;
    s.place(fight(), false, false, true);
    now = 5000;
    s.place(fight(), false, false, true);
    expect(d.present(s.time.now())).toEqual(["e1", "e2", "hero"]);
    s.place(fight(), false, false);
    expect(d.present(s.time.now())).toEqual([]);
    expect(xAt(d, "hero", 5000)).toBeLessThan(0);
    expect(xAt(d, "e1", 5000)).toBeGreaterThan(1440);
    now = 10000;
    s.place(fight(), false, false);
    expect(d.present(s.time.now())).toEqual(["e1", "e2", "hero"]);
  });

  // Regression (the look at last-train's stops, 2026-12-23): the chart's train hung for 600 ms in the arches of the shed she had gone into.
  it("has nobody of the place before in another one, from its first frame, on their way out or not", () => {
    const d = staged({ reduced: true });
    d.reduced = false;
    d.place(scene([{ id: "e1" }]), 1000);
    expect(d.rigs.get("e2")!.alpha.at(1001)).toBeGreaterThan(0.9);
    d.place({ ...scene([]), figures: [], elsewhere: true }, 1010);
    expect([...d.rigs.keys()]).toEqual([]);
  });

  // Regression (seen on a phone, 2026-12-24): on last-train's title the Devil rides in while HARD is held. A tap took him away
  // and asked for him again within a tenth of a second, and he was gone for good.
  it("keeps one the scene takes away and has again before it is gone", () => {
    const d = staged({ reduced: true });
    d.reduced = false;
    d.place(scene([{ id: "e1" }]), 1000);
    expect(d.rigs.get("e2")!.alpha.at(1060)).toBeLessThan(1);
    d.place(fight(), 1060);
    for (let t = 1060; t < 4000; t += 16) d.present(t);
    const back = d.rigs.get("e2")!;
    expect([back.leaveAt, back.alpha.at(4000), back.slot.at(4000)]).toEqual([null, 1, fight().figures.find((f) => f.id === "e2")!.feet.x]);
  });

  // As the first lesson ends (StageProps.clears): its foes run off in 300 ms, and only the hero, who stays, is there.
  it("runs whoever leaves off its edge as the lesson's things clear, and he stands", () => {
    let now = 0;
    const clock = { now: () => now } as unknown as ConstructorParameters<typeof StageDriver>[0];
    const s = new StageDriver(clock, { progress: () => null }, tableEnv()), d = s.director;
    s.place(fight(), false, false);
    now = 5000;
    const alone = scene([]);
    s.place(alone, false, false, false, true);
    now += CLEARS.offMs - 1;
    expect(xAt(d, "e1", now)).toBeGreaterThan(1400);
    expect(d.rigs.get("e1")!.alpha.at(now)).toBeLessThan(0.1);
    now += 2;
    expect(xAt(d, "hero", now)).toBe(HERO.x);
    // His first foe has the id of one of them, and no frame came since that one went: it walks in as its own.
    d.arrive("e1", "right", now);
    s.place(scene([{ id: "e1" }]), false, true);
    expect(xAt(d, "e1", now)).toBeGreaterThan(1440);
    expect(d.rigs.get("e1")!.alpha.at(now + 1)).toBe(1);
    expect(d.rigs.get("e1")!.leaveAt).toBeNull();
  });

  // Regression (ask T7-presence-walk, the second game's slice, 2026-12-09): a figure stayed present through a walk to a
  // new place, so its plate, intent and statuses jumped there at once while it walked for 0.35 to 0.9 s.
  it("keeps a figure present through what it does in its place, leaves it out on its way to a new one, and drops it once it is gone", () => {
    const d = staged();
    for (let t = 0; t < 5000; t += 16) d.present(t);
    expect(d.present(5000)).toEqual(["e1", "e2", "hero"]);
    // e2 falls and e1 closes up to a new place.
    d.place(scene([{ id: "e1", x: 1100 }]), 5000);
    let back = -1;
    for (let t = 5016; t < 9000; t += 16) {
      d.prune(t);
      const p = d.present(t);
      const walking = !d.rigs.get("e1")!.slot.still(t);
      if (walking) expect(p, `at ${t} ms, on its way`).not.toContain("e1");
      if (back < 0 && p.includes("e1")) back = t;
      // Counted again only where it stands now.
      if (p.includes("e1")) expect(Math.abs(xAt(d, "e1", t) - d.rigs.get("e1")!.slot.final())).toBeLessThan(0.5);
    }
    expect(back).toBeGreaterThan(5016);
    expect(d.present(9000)).toContain("e1");
    expect(d.present(9000)).not.toContain("e2");
    // A blow struck from its place leaves it counted: the hero steps out and home again.
    d.beat({ beat: "attack", who: "hero", at: ["e1"], hits: 1, swing: "blow", weight: "medium" }, 9000, 300);
    d.beat({ beat: "hit", who: "e1", amount: 5, blocked: false, by: "medium" }, 9300, 300);
    for (let t = 9000; t < 11000; t += 16) expect(d.present(t), `at ${t} ms`).toContain("hero");
  });

  it("keeps the plate of a foe carried off as it falls where it stood for as long as its look asks, and no longer", () => {
    const until = (plateStays?: number): number => {
      const d = new Director({ ...tableEnv(), looks: () => ({ hit: "flash", defeat: "tumbles", ...(plateStays === undefined ? {} : { plateStays }) }) });
      d.enters = true;
      d.place(fight(), 0);
      for (let t = 0; t < 5000; t += 16) d.present(t);
      d.beat({ beat: "defeat", who: "e2", how: "fall", weight: "medium" }, 5000, 0);
      let t = 5000;
      while (t < 6000 && d.present(t).includes("e2")) t += 10;
      expect(d.present(t + 10)).not.toContain("e2");
      return t - 5000;
    };
    expect(until()).toBeLessThan(120);
    expect(until(355)).toBe(360);
  });

  // Regression (filmed in the fourth game, 2026-12-23): at every kill the plates and the intents of the foes who closed up
  // went out for 0.7 to 1.1 s, for they waited at the new place while the figure walked there.
  it("says how far a fighter on its way from one place to another still is from it, until it counts as standing there", () => {
    const d = staged();
    for (let t = 0; t < 5000; t += 16) {
      d.present(t);
      expect(d.away(t).size, "who walks in for the first time brings nothing along").toBe(0);
    }
    const old = xAt(d, "e1", 5000);
    d.place(scene([{ id: "e1", x: 1100 }]), 5000);
    let left = 1, came = -1;
    for (let t = 5000; t < 9000; t += 16) {
      d.prune(t);
      const away = d.away(t).get("e1"), stands = d.present(t).includes("e1");
      // Its parts are on their way with it, or stand with it: never neither.
      expect(away !== undefined, `at ${t} ms`).toBe(!stands);
      if (away === undefined) {
        if (came < 0) came = t;
        continue;
      }
      expect(came, "once there it stays").toBe(-1);
      expect(away.x).toBeCloseTo(xAt(d, "e1", t) - 1100, 6);
      expect(away.left).toBeCloseTo((xAt(d, "e1", t) - 1100) / (old - 1100), 6);
      expect(away.left).toBeLessThanOrEqual(left + 1e-9);
      left = away.left;
    }
    expect(came).toBeGreaterThan(5100);
    expect(left).toBeLessThan(0.1);
  });

  it("brings nothing along where a figure changes place unseen or at once", () => {
    const off = staged({ reduced: true });
    off.present(0);
    off.place(scene([{ id: "e1", x: 1100 }]), 100);
    expect(off.away(100).size).toBe(0);
    expect(off.present(100)).toContain("e1");
  });

  it("at motion off stands every figure there at once", () => {
    const d = staged({ reduced: true });
    expect(d.present(0)).toEqual(["e1", "e2", "hero"]);
  });

  // Regression (played on a slow machine, 2026-12-24): last-train's Devil gets up and climbs onto a carriage. The page
  // stood still from the one to the other, so the first frame with him had him up there, and his plate, his health and
  // what he meant to do never came.
  it("counts one who came in and climbed onto another before a frame was drawn", () => {
    const d = staged();
    for (let t = 0; t <= 3000; t += 16) d.present(t);
    d.beat({ beat: "arrive", who: "e3", from: "right" }, 3000, 350, []);
    d.place(scene([{ id: "e1" }, { id: "e2" }, { id: "e3", x: 1200, rides: "e2" }]), 4000, true);
    expect(d.present(4016)).toContain("e3");
  });

  it("goes on walking a figure in when its own arrival lands mid-walk, never sending it back to the edge", () => {
    const d = staged();
    const mid = xAt(d, "e1", 300);
    d.arrive("e1", "right", 300);
    expect(xAt(d, "e1", 316)).toBeLessThanOrEqual(mid);
  });
});
