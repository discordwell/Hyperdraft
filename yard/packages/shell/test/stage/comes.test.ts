// Who comes onto the stage, and who the page may give his plate and his intent: nobody who is not there yet.

import { expect, it } from "vitest";
import type { StageFigure, StageScene } from "../../src/game.ts";
import { Director } from "../../src/stage/director.ts";
import { StageDriver } from "../../src/stage/driver.ts";
import { HERO, scene, tableEnv } from "./fixture.ts";

const fight = (...more: Parameters<typeof scene>[0]): StageScene => scene([{ id: "e1", x: 900 }, { id: "e2", x: 1060 }, ...more]);
const change = (s: StageScene, id: string, o: Partial<StageFigure>): StageScene => ({ ...s, figures: s.figures.map((f) => (f.id === id ? { ...f, ...o } : f)) });
const xAt = (d: Director, who: string, t: number): number => d.rigs.get(who)!.slot.at(t);

/** A stage whose fight has begun, and the time by which everybody stands. */
function begun(): Director {
  const d = new Director(tableEnv());
  d.enters = true;
  d.place(fight(), 0);
  for (let t = 0; t <= 3000; t += 16) d.present(t);
  return d;
}

/** A stage as the page has it, on a clock moved by hand. */
function page() {
  const clock = { at: 0 }, s = new StageDriver({ now: () => clock.at } as unknown as ConstructorParameters<typeof StageDriver>[0], { progress: () => null }, tableEnv());
  s.director.enters = true;
  return { clock, s, d: s.director, present: () => [...s.director.present(s.time.now())].sort() };
}

// Regression (2026-12-08): the hero appeared with no entry, and a foe's plate stood over an empty spot until he walked in.
it("as a fight begins each walks in from his side, and is told as standing there only in his place", () => {
  const d = new Director(tableEnv());
  d.enters = true;
  d.place(fight(), 0);
  expect(d.present(0)).toEqual([]);
  expect(xAt(d, "hero", 0)).toBeLessThan(0);
  expect(xAt(d, "e1", 0)).toBeGreaterThan(1440);
  for (let t = 0; t < 5000; t += 16) for (const who of d.present(t)) expect(xAt(d, who, t), `${who} at ${t} ms`).toBeCloseTo(d.rigs.get(who)!.slot.final(), 0);
  expect(d.present(5000)).toEqual(["e1", "e2", "hero"]);

  const off = new Director(tableEnv());
  Object.assign(off, { enters: true, reduced: true });
  off.place(fight(), 0);
  expect(off.present(0), "with motion off").toEqual(["e1", "e2", "hero"]);
});

// Regression (filmed, 2026-12-23): on CONTINUE in the middle of a turn everybody walked in again, one straight through another.
it("nobody walks in where the fight was long under way, and one who comes later still does", () => {
  const { clock, s, d, present } = page();
  s.stands = true;
  s.place(fight(), false, false);
  expect(present()).toEqual(["e1", "e2", "hero"]);
  clock.at = 1000;
  d.beat({ beat: "arrive", who: "e3", from: "right" }, 1000, 350, []);
  s.place(fight({ id: "e3", x: 1200 }), false, true);
  expect(xAt(d, "e3", 1000)).toBeGreaterThan(1440);
  expect(present()).not.toContain("e3");
});

// Regression (played, 2026-12-23): a run's first foes came in behind the introduction's pictures.
it("they come in once the introduction over them is gone, whoever stood there under it", () => {
  const { clock, s, d, present } = page();
  s.place(fight(), false, false, true);
  clock.at = 5000;
  s.place(fight(), false, false, true);
  s.place(fight(), false, false);
  expect(present()).toEqual([]);
  expect(xAt(d, "e1", 5000)).toBeGreaterThan(1440);
  clock.at = 10_000;
  s.place(fight(), false, false);
  expect(present()).toEqual(["e1", "e2", "hero"]);
});

// Regression (seen on a phone, 2026-12-24): one was taken away and asked for again within a tenth of a second, and was gone for good.
it("one the scene takes away and has again before he is gone stays", () => {
  const d = begun();
  d.place(scene([{ id: "e1", x: 900 }]), 4000);
  d.place(fight(), 4060);
  for (let t = 4060; t < 7000; t += 16) d.present(t);
  const back = d.rigs.get("e2")!;
  expect([back.leaveAt, back.alpha.at(7000), back.slot.at(7000)]).toEqual([null, 1, 1060]);
});

// Regression (2026-12-23): what stood in one place hung for 600 ms in the next.
it("nobody of the place before is in another one, on his way out or not", () => {
  const d = begun();
  d.place(scene([{ id: "e1", x: 900 }]), 4000);
  d.place({ ...scene([]), figures: [], elsewhere: true }, 4010);
  expect([...d.rigs.keys()]).toEqual([]);
});

// Regression (2026-12-22): a thing still to come stood dark in its place, and as it came in its dark figure slid off beside a second one.
it("one who comes in as somebody who stood there is that one, in his place all the time", () => {
  const d = new Director(tableEnv());
  d.enters = true;
  d.place(change(fight({ id: "later", x: 1220 }), "later", { kind: "waiting", dark: true }), 0);
  for (let t = 0; t <= 3000; t += 16) d.present(t);
  d.beat({ beat: "arrive", who: "e3", from: "right" }, 3000, 350, []);
  d.place(change(fight({ id: "e3", x: 1220 }), "e3", { was: "later" }), 3016, true);
  expect([...d.rigs.keys()].sort()).toEqual(["e1", "e2", "e3", "hero"]);
  const r = d.rigs.get("e3")!;
  for (let t = 3016; t < 4000; t += 16) expect([r.slot.at(t), r.alpha.at(t), d.present(t).includes("e3")]).toEqual([1220, 1, true]);
  expect([r.value.at(3016) < 1, r.value.at(4000)], "and steps into the light").toEqual([true, 1]);
});

// Regressions (filmed, 2026-12-23): a boss's plates stood there two seconds before the game's crane had brought him, for another came after
// him and moved his place, or for the page had hidden the stage meanwhile.
it("one the game's own drawing brings is there only once it has brought him, whatever comes meanwhile, and at once with motion off or skipped", () => {
  const brings = (then: (d: Director) => void = () => {}, reduced = false): Director => {
    const d = begun();
    d.reduced = reduced;
    d.place(change(fight({ id: "e3", x: 1220 }), "e3", { comes: 2000 }), 4000, true);
    then(d);
    return d;
  };
  const both = change(change(fight({ id: "e3", x: 1130 }, { id: "e4", x: 1280 }), "e3", { comes: 2000 }), "e4", { comes: 2000 });
  for (const then of [() => {}, (d: Director) => d.place(both, 4000, true), (d: Director) => d.snap(false, 4000)]) {
    const d = brings(then);
    for (let t = 4000; t < 6000; t += 16) expect(d.present(t)).not.toContain("e3");
    expect(d.present(6001)).toContain("e3");
  }
  expect(brings((d) => d.snap()).present(4016)).toContain("e3");
  expect(brings(undefined, true).present(4000)).toContain("e3");
});

// Regressions: his plate jumped to his new place while he walked there (2026-12-09), then went out until he was there (2026-12-23).
it("the plate of one on his way to a new place goes with him or stands with him, never neither", () => {
  const d = begun();
  d.place(scene([{ id: "e1", x: 1100 }]), 5000);
  let on = 0;
  for (let t = 5000; t < 9000; t += 16) {
    d.prune(t);
    const away = d.away(t).get("e1");
    expect(away !== undefined, `at ${t} ms`).toBe(!d.present(t).includes("e1"));
    if (away === undefined) continue;
    on++;
    expect(away.x).toBeCloseTo(xAt(d, "e1", t) - 1100, 6);
  }
  expect(on).toBeGreaterThan(5);
  expect(d.present(9000)).toContain("e1");
});

// Regression (played on a slow machine, 2026-12-24): one who got up and climbed onto another before a frame was drawn never had his plate.
it("one who came in and climbed onto another before a frame was drawn is told as standing there", () => {
  const d = begun();
  d.beat({ beat: "arrive", who: "e3", from: "right" }, 4000, 350, []);
  d.place(fight({ id: "e3", x: 1200, rides: "e2" }), 5000, true);
  expect(d.present(5016)).toContain("e3");
});
