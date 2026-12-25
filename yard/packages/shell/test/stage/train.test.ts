// Ask last-train T6-train-stage: the stage a train's fight needs, on the 2D stage the screen checks read. A figure that
// rides on another (a cow on the engine's footplate, a foe on a car's roof; StageFigure.rides) is carried by every move
// its carrier makes and never walks on its own; a figure whose defeat look is `slides` is left behind, off the stage's
// right edge, as a train runs past a beaten foe or an uncoupled car; one whose entry look is `slides` comes on from its
// edge with no step, as a car is coupled on.

import { describe, expect, it } from "vitest";
import type { Log, StageFigure, StageScene } from "../../src/game.ts";
import { Director, beat } from "../../src/stage/director.ts";
import type { Sample } from "../../src/stage/rig.ts";
import { ACT_LEAD } from "../../src/stage/weight.ts";
import type { Cast, FxEvent } from "./fixture.ts";
import { act } from "./fixture.ts";
import { mount } from "./stage-harness.ts";

const at = (m: ReturnType<typeof mount>, who: string, t: number) => {
  const r = m.driver.director.rigs.get(who)!;
  return m.driver.director.sampleOf(r, t, { now: 0, reduced: false, scale: 1, idles: false, level: "light" });
};

describe("the train's stage", () => {
  it("carries a rider with every move of the figure it stands on", () => {
    const cast: Cast[] = [
      { id: "cow", art: "blob", x: 380, y: 470, faces: "right", rides: "hero", height: 120 },
      { id: "e1", x: 1000 },
    ];
    const m = mount(cast, { motion: "full" });
    const t0 = m.now();
    const hero0 = at(m, "hero", t0);
    const cow0 = at(m, "cow", t0);
    m.play(act("hero", "e1", { amount: 4 }));
    let moved = 0;
    for (let i = 0; i < 120; i++) {
      m.run(16);
      const t = m.now();
      const h = at(m, "hero", t);
      const c = at(m, "cow", t);
      moved = Math.max(moved, Math.abs(h.x - hero0.x));
      // Where the hero is, the cow is, as far from it as it stood at rest.
      expect(c.x - h.x, `at ${Math.round(t - t0)} ms`).toBeCloseTo(cow0.x - hero0.x, 3);
      expect(c.y - h.y, `at ${Math.round(t - t0)} ms`).toBeCloseTo(cow0.y - hero0.y, 3);
    }
    expect(moved, "the hero stepped out to strike").toBeGreaterThan(40);
  });

  it("leaves a figure whose defeat slides behind, off the stage's right edge, and holds the cut that long", () => {
    const m = mount([{ id: "e1", x: 1000 }], { motion: "full", env: { looks: () => ({ hit: "flash" as const, defeat: "slides" as const }) } });
    // At the ground's pace, from where it stands to past the edge.
    const going = m.driver.director.goingMs("e1", "fall", null);
    expect(going).toBeGreaterThanOrEqual(beat.behindLeast);
    expect(going).toBeLessThanOrEqual(beat.behindMost);
    const kill: Log<FxEvent> = [{ block: "act", label: "hero", children: [{ e: "strike", who: "hero", at: ["e1"], hits: 1, swing: "blow" }, { e: "kill", who: "e1", amount: 20 }] }];
    m.play(kill);
    const xs: number[] = [];
    for (let i = 0; i < 200 && (xs.at(-1) ?? 0) <= 1440; i++) {
      m.run(16);
      const r = m.driver.director.rigs.get("e1");
      if (r === undefined) break;
      if (r.leaveAt === null) continue;
      const s = at(m, "e1", m.now());
      expect(s.alpha, "in full, never fading").toBe(1);
      xs.push(s.x);
    }
    expect(xs.at(-1)!, "off the right edge").toBeGreaterThan(1440);
    // Never back toward the hero past the blow's shake, and only rightward once the slide is under way.
    for (const x of xs) expect(x).toBeGreaterThan(1000 - 8);
    const under = xs.findIndex((x) => x > 1060);
    for (let i = under + 1; i < xs.length; i++) expect(xs[i]!).toBeGreaterThanOrEqual(xs[i - 1]! - 0.01);
  });

  it("couples a figure whose entry slides on from the right with no step", () => {
    const m = mount([{ id: "car", x: 1000 }], { motion: "full", gone: ["car"], env: { looks: () => ({ hit: "flash" as const, defeat: "fade" as const, enters: "slides" as const }) } });
    m.play([{ e: "enter", who: "car", from: "right" }]);
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i < 160; i++) {
      m.run(16);
      if (m.driver.director.rigs.get("car") === undefined) continue;
      const s = at(m, "car", m.now());
      xs.push(s.x);
      ys.push(s.y);
    }
    expect(xs[0]!).toBeGreaterThan(1440);
    expect(xs.at(-1)!).toBeCloseTo(1000, 0);
    for (let i = 1; i < xs.length; i++) expect(xs[i]!).toBeLessThanOrEqual(xs[i - 1]! + 0.01);
    // No stride: its feet never leave the floor's line.
    expect(Math.max(...ys) - Math.min(...ys)).toBeLessThan(0.5);
  });

  it("stands a train that is already running in its place from the first frame, and rolls every car to a new place in the same time", () => {
    const looks = () => ({ hit: "flash" as const, defeat: "slides" as const, enters: "stands" as const });
    const scene = (k: number): StageScene => ({ rect: { x: 0, y: 0, w: 1440, h: 900 }, backdrop: "b", acting: null, bandTop: null, figures: ["near", "far"].map((id, i): StageFigure => ({ id, art: "blob", faces: "left", feet: { x: (300 + 600 * i) * k, y: 470 }, height: 200 * k, weight: "medium", kind: "fighter", dark: false })) });
    const fresh = new Director({ poses: () => ["idle"], looks, pictured: () => true });
    fresh.enters = true;
    fresh.place(scene(1), 0);
    const o = { now: 0, reduced: false, scale: 1, idles: false, level: "light" as const };
    expect(fresh.sampleOf(fresh.rigs.get("far")!, 0, o).x, "there at once").toBe(900);
    fresh.place(scene(0.5), 1000);
    for (const t of [1000, 1200, 1350, 1500, 1699]) {
      const [a, b] = ["near", "far"].map((id) => fresh.sampleOf(fresh.rigs.get(id)!, t, o)) as [Sample, Sample];
      // Both the same share of the way, so no car runs into the next, with no step on the way; and drawn as large as it
      // was at first, coming to its new size as it goes.
      expect((300 - a.x) / 150, `at ${t}`).toBeCloseTo((900 - b.x) / 450, 6);
      expect(a.y).toBe(470);
      expect(a.sy * 100).toBeCloseTo(200 - (200 * (300 - a.x)) / 300, 3);
    }
  });

  it("rolls one to its new place when the scene says and for as long, its plate with it", () => {
    const d = new Director({ poses: () => ["idle"], looks: () => ({ hit: "flash", defeat: "slides", enters: "slides" }), pictured: () => true });
    const scene = (x: number, rolls?: StageFigure["rolls"]): StageScene => ({ rect: { x: 0, y: 0, w: 1440, h: 900 }, backdrop: "b", acting: null, bandTop: null, figures: [{ id: "diner", art: "blob", faces: "right", feet: { x, y: 700 }, height: 200, weight: "heavy", kind: "fighter", dark: false, ...(rolls === undefined ? {} : { rolls }) }] });
    d.place(scene(300), 0);
    expect(d.present(1000), "its plate shown before it goes").toEqual(["diner"]);
    d.place(scene(1100, { after: 300, ms: 1200 }), 1000);
    const x = (t: number): number => d.sampleOf(d.rigs.get("diner")!, t, { now: 0, reduced: false, scale: 1, idles: false, level: "light" }).x;
    expect([x(1000), x(1300), x(1900), x(2500)]).toEqual([300, 300, 700, 1100]);
    expect(d.away(1300).get("diner")).toEqual({ x: -800, y: 0, left: 1 });
    expect(d.away(1900).get("diner")!.left).toBeCloseTo(0.5, 6);
    // The next place is a shunt again.
    d.place(scene(900), 3000);
    expect(x(3000 + beat.shunt)).toBe(900);
  });

  it("draws one left for right while the game's scenery has it look round", () => {
    let about = false;
    const d = new Director({ poses: () => ["idle"], looks: () => ({ hit: "flash", defeat: "slides", enters: "stands" }), pictured: () => true, sway: () => ({ dx: 0, dy: 0, turn: 0, breathes: false, value: 1, ...(about ? { about: true as const } : {}) }) });
    d.place({ rect: { x: 0, y: 0, w: 1440, h: 900 }, backdrop: "b", acting: null, bandTop: null, figures: [{ id: "man", art: "blob", faces: "left", feet: { x: 600, y: 700 }, height: 200, weight: "medium", kind: "fighter", dark: false }] }, 0);
    const seen = [false, true, false].map((is) => {
      about = is;
      return d.sampleOf(d.rigs.get("man")!, 0, { now: 0, reduced: false, scale: 1, idles: true, level: "light" }).about === true;
    });
    expect(seen).toEqual([false, true, false]);
  });

  it("turns a rider with the figure it stands on, and rides each figure as the game's scenery has it", () => {
    const sway = (who: string) => (who === "car" ? { dx: 4, dy: -3, turn: 0.1, tall: -0.6, breathes: false, value: 0.5 } : null);
    const d = new Director({ poses: () => ["idle"], looks: () => ({ hit: "flash", defeat: "slides", enters: "stands" }), pictured: () => true, sway });
    const f = (id: string, x: number, y: number, rides?: string): StageFigure => ({ id, art: "blob", faces: "left", feet: { x, y }, height: 200, weight: "medium", kind: "fighter", dark: false, ...(rides === undefined ? {} : { rides }) });
    d.place({ rect: { x: 0, y: 0, w: 1440, h: 900 }, backdrop: "b", acting: null, bandTop: null, figures: [f("car", 600, 400), f("foe", 620, 300, "car")] }, 0);
    const at = (who: string, reduced = false) => d.sampleOf(d.rigs.get(who)!, 0, { now: 0, reduced, scale: 1, idles: !reduced, level: reduced ? "off" : "light" });
    const car = at("car");
    expect([car.x, car.y, car.rotation, car.value, car.tall]).toEqual([604, 397, 0.1, 0.5, -0.6]);
    expect(car.body, "an engine does not breathe").toBeNull();
    const foe = at("foe");
    // A hundred px up and twenty right of the car's foot, turned with it.
    expect(foe.x).toBeCloseTo(604 + 20 * Math.cos(0.1) + 100 * Math.sin(0.1), 6);
    expect(foe.y).toBeCloseTo(397 + 20 * Math.sin(0.1) - 100 * Math.cos(0.1), 6);
    expect(foe.rotation).toBeCloseTo(0.1, 6);
    // Motion off: everyone where the scene stands them.
    expect([at("car", true).x, at("foe", true).x]).toEqual([600, 620]);
    expect(at("foe", true).rotation).toBeCloseTo(0, 9);
  });

  // A longer train is drawn smaller, and rolled there while whoever stood on it was smaller in one frame (read off the
  // train's own layout, 2026-12-23).
  it("draws who rides smaller as what carries them is, and not before", () => {
    const d = new Director({ poses: () => ["idle"], looks: () => ({ hit: "flash", defeat: "slides", enters: "stands" }), pictured: () => true });
    const f = (id: string, x: number, y: number, height: number, rides?: string): StageFigure => ({ id, art: "blob", faces: "left", feet: { x, y }, height, weight: "medium", kind: "fighter", dark: false, ...(rides === undefined ? {} : { rides }) });
    const at = (figures: readonly StageFigure[], t: number) => d.place({ rect: { x: 0, y: 0, w: 1440, h: 900 }, backdrop: "b", acting: null, bandTop: null, figures }, t);
    // The rider is told before what carries it, as some games do.
    at([f("cow", 620, 300, 80, "car"), f("car", 600, 400, 200)], 0);
    at([f("cow", 415, 325, 60, "car"), f("car", 400, 400, 150)], 1000);
    const drawn = (who: string, t: number): number => d.whereIs(who, t)!.height;
    expect([drawn("car", 1000), drawn("cow", 1000)]).toEqual([200, 80]);
    for (let t = 1000; t < 2000; t += 16) expect(drawn("cow", t) / 60, `at ${t} ms`).toBeCloseTo(drawn("car", t) / 150, 6);
    expect([drawn("car", 2000), drawn("cow", 2000)]).toEqual([150, 60]);
  });

  // Regression (played, 2026-12-21): a dog struck, or leaping at a car, at the long of its stride was drawn where the
  // stride's own drawing lies, a body's length from its place.
  it("lays a stride's drawing over its body only while the figure does nothing else", () => {
    const d = new Director({ poses: () => ["idle", "attack", "hit"], looks: () => ({ hit: "flash", defeat: "slides", enters: "stands" }), pictured: () => true, sway: () => ({ dx: 3, dy: 0, turn: 0, breathes: false, value: 1, pose: "attack", lays: -200 }) });
    const f: StageFigure = { id: "dog", art: "blob", faces: "left", feet: { x: 600, y: 400 }, height: 200, weight: "medium", kind: "fighter", dark: false };
    d.place({ rect: { x: 0, y: 0, w: 1440, h: 900 }, backdrop: "b", acting: null, bandTop: null, figures: [f] }, 0);
    const rig = d.rigs.get("dog")!;
    const at = (t: number) => d.sampleOf(rig, t, { now: 0, reduced: false, scale: 1, idles: true, level: "light" });
    expect([at(0).pose, at(0).x, at(0).under]).toEqual(["attack", 403, 200]);
    rig.pose.place("hit");
    expect([at(0).pose, at(0).x, at(0).under]).toEqual(["hit", 603, undefined]);
  });

  /** Where the top of one 200 px tall is drawn. */
  const hat = (s: { readonly y: number; readonly sy: number }): number => s.y - 200 * s.sy;

  it("has a foe on the ground climb onto a car, never appear there", () => {
    const d = new Director({ poses: () => ["idle"], looks: () => ({ hit: "flash", defeat: "slides", enters: "slides" }), pictured: () => true });
    const f = (id: string, x: number, y: number, rides?: string): StageFigure => ({ id, art: "blob", faces: "left", feet: { x, y }, height: 200, weight: "medium", kind: "fighter", dark: false, ...(rides === undefined ? {} : { rides }) });
    const scene = (foe: StageFigure): StageScene => ({ rect: { x: 0, y: 0, w: 1440, h: 900 }, backdrop: "b", acting: null, bandTop: null, figures: [f("car", 600, 400), foe] });
    const o = { now: 0, reduced: false, scale: 1, idles: false, level: "light" as const };
    d.place(scene(f("foe", 1000, 700)), 0);
    d.place(scene(f("foe", 600, 300, "car")), 1000);
    const at = (t: number) => d.sampleOf(d.rigs.get("foe")!, t, o);
    expect([at(1000).x, at(1000).y]).toEqual([1000, 700]);
    // The scene comes again on the way (its label changed): he goes on climbing, and is not there at once.
    const midway = at(1100);
    d.place(scene(f("foe", 600, 300, "car")), 1100);
    expect([at(1100).x, at(1100).y]).toEqual([midway.x, midway.y]);
    expect(at(1100).x).toBeGreaterThan(600);
    expect([at(3000).x, at(3000).y]).toEqual([600, 300]);
    expect(Math.min(...Array.from({ length: 200 }, (_, i) => hat(at(1000 + i * 10)))), "his hat never over where it will be").toBeGreaterThanOrEqual(99);
  });

  // Regression (2026-12-23): a Rustler that had leapt at the tender and then boarded a carriage kept his leap's height as he
  // set out for its roof, and flew out over the page's top.
  // Regression (a player's look, 2026-12-23): he set out for his carriage before his blow had landed, drifted over the train at
  // the height of its rail with no foot on it, his face to the engine, and came to a stop in the air.
  it("has one a leap has taken up to the train go on from its blow over the roofs, a foot on each, never higher than it will stand", () => {
    const ROOFS = [{ x: 480, y: 300 }, { x: 560, y: 310 }];
    const d = new Director({ poses: () => ["idle", "attack"], looks: () => ({ hit: "flash", defeat: "slides", enters: "stands", leaps: true }), pictured: () => true, front: () => 90 });
    const f = (id: string, x: number, y: number, rides?: string): StageFigure => ({ id, art: "blob", faces: "left", feet: { x, y }, height: 200, weight: "medium", kind: "fighter", dark: false, ...(rides === undefined ? {} : { rides, climbs: { over: ROOFS, after: 480, leap: 300 } }) });
    const scene = (foe: StageFigure): StageScene => ({ rect: { x: 0, y: 0, w: 1440, h: 900 }, backdrop: "b", acting: null, bandTop: null, figures: [f("engine", 300, 360), f("car", 700, 360), foe] });
    const at = (t: number) => d.sampleOf(d.rigs.get("foe")!, t, { now: 0, reduced: false, scale: 1, idles: false, level: "light" as const });
    d.place(scene(f("foe", 1100, 700)), 0);
    d.attack({ beat: "attack", who: "foe", at: ["engine"], hits: 1, swing: "blow", weight: "medium" }, 1000, 1400);
    d.hit("engine", 6, false, null, 1400, 400);
    const boards = 1408;
    const was = at(boards);
    expect(was.y, "up at the engine").toBeLessThan(420);
    d.place(scene(f("foe", 700, 290, "car")), boards, true);
    expect(at(boards).x).toBeCloseTo(was.x, 0);
    expect(at(boards).y).toBeCloseTo(was.y, 0);
    expect(at(1430).pose, "his blow is held").toBe("attack");
    const way = Array.from({ length: 1000 }, (_, i) => ({ t: boards + i, ...at(boards + i) }));
    expect(Math.min(...way.map(hat)), "his hat never over where it will be").toBeGreaterThanOrEqual(Math.min(hat(was), 90) - 1);
    // Down on each roof, and up again from it.
    for (const p of ROOFS) {
      const on = way.find((s) => s.x >= p.x)!;
      expect(on.y, `on the roof at ${p.x}`).toBeCloseTo(p.y, 0);
      expect(at(on.t - 30).y).toBeLessThan(p.y - 1);
      expect(at(on.t + 30).y).toBeLessThan(p.y - 1);
      expect(on.about, "his face the way he goes").toBe(true);
    }
    // There as long after his blow as the scene says, coming down on it with his weight, and he faces the train's head again.
    expect(at(1400 + 460).y).toBeLessThan(290);
    expect([at(1880).x, at(1880).y, at(1880).about]).toEqual([700, 290, false]);
    expect(at(1930).sy).toBeLessThan(0.9);
    expect([way.at(-1)!.x, way.at(-1)!.y, way.at(-1)!.sy]).toEqual([700, 290, 1]);
  });

  it("has one who strikes as he goes aboard land his blow first, whenever the scene has him there", () => {
    const d = new Director({ poses: () => ["idle", "attack"], looks: () => ({ hit: "flash", defeat: "slides", enters: "stands", leaps: true }), pictured: () => true, front: () => 90 });
    const f = (id: string, x: number, y: number, rides?: string): StageFigure => ({ id, art: "blob", faces: "left", feet: { x, y }, height: 200, weight: "medium", kind: "fighter", dark: false, ...(rides === undefined ? {} : { rides, climbs: { over: [], after: 480, leap: 300 } }) });
    const scene = (foe: StageFigure): StageScene => ({ rect: { x: 0, y: 0, w: 1440, h: 900 }, backdrop: "b", acting: null, bandTop: null, figures: [f("engine", 300, 360), f("car", 700, 360), foe] });
    const at = (t: number) => d.sampleOf(d.rigs.get("foe")!, t, { now: 0, reduced: false, scale: 1, idles: false, level: "light" as const });
    d.place(scene(f("foe", 1100, 700)), 0);
    d.attack({ beat: "attack", who: "foe", at: ["engine"], hits: 1, swing: "blow", weight: "medium" }, 1000, 1400);
    d.place(scene(f("foe", 700, 290, "car")), 1200, true);
    d.hit("engine", 6, false, null, 1400, 400);
    expect(at(1400).x, "at the engine").toBeLessThan(450);
    expect([at(1880).x, at(1880).y]).toEqual([700, 290]);
    // A skip has him aboard at once.
    d.attack({ beat: "attack", who: "engine", at: ["foe"], hits: 1, swing: "blow", weight: "medium" }, 3000, 3400);
    d.snap();
    expect([at(3001).x, at(3001).y]).toEqual([700, 290]);
  });

  it("throws a foe that tumbles off its feet and leaves it behind on the ground nearer the eye, gone when the cut comes", () => {
    const d = new Director({ poses: () => ["idle", "hit"], looks: () => ({ hit: "flash", defeat: "tumbles", enters: "slides" }), pictured: () => true });
    d.place({ rect: { x: 0, y: 0, w: 1440, h: 900 }, backdrop: "b", acting: null, bandTop: null, figures: [{ id: "foe", art: "blob", faces: "right", feet: { x: 200, y: 350 }, height: 200, weight: "medium", kind: "fighter", dark: false }] }, 0);
    const gone = d.goingMs("foe", "fall", null);
    d.beat({ beat: "defeat", who: "foe", how: "fall", weight: "medium" }, 1000, 0);
    const at = (ms: number) => d.sampleOf(d.rigs.get("foe")!, 1000 + ms, { now: 0, reduced: false, scale: 1, idles: false, level: "light" });
    expect(at(200).y, "up").toBeLessThan(330);
    expect(at(gone - 1).y, "and down nearer the eye").toBeGreaterThan(400);
    expect(at(gone - 1).rotation, "on its back").toBeGreaterThan(1.3);
    expect(at(gone).x).toBeGreaterThan(1440);
    d.prune(1000 + gone);
    expect(d.rigs.has("foe")).toBe(false);
  });

  // Regression (played, 2026-12-21): the first fight's dogs go for the back carriage, and the one running ahead of it leapt
  // at the carriage before it, the blow's star bursting at its tail.
  it("carries a leap back onto a victim behind it, its jaws on the victim's middle as the blow lands", () => {
    const d = new Director({ poses: () => ["idle", "attack", "hit"], looks: () => ({ hit: "flash", defeat: "slides", enters: "stands", leaps: true }), pictured: () => true, front: () => 90 });
    const f = (id: string, x: number, y: number): StageFigure => ({ id, art: "blob", faces: "left", feet: { x, y }, height: 200, weight: "medium", kind: "fighter", dark: false });
    for (const dog of [600, 850, 930]) {
      d.place({ rect: { x: 0, y: 0, w: 1440, h: 900 }, backdrop: "b", acting: null, bandTop: null, figures: [f("back", 900, 350), f("dog", dog, 700)] }, 0);
      const at = (t: number) => d.sampleOf(d.rigs.get("dog")!, t, { now: 0, reduced: false, scale: 1, idles: false, level: "light" });
      d.attack({ beat: "attack", who: "dog", at: ["back"], hits: 1, swing: "bite", weight: "medium" }, 5000, 5400);
      d.hit("back", 6, false, null, 5400, 400);
      expect(at(5400).x - 90, `a dog at ${dog}`).toBeCloseTo(900, 0);
      expect(at(5400).y).toBeLessThan(500);
      expect(d.fx.find((x) => x.kind === "impact")).toMatchObject({ who: "back", by: "dog" });
      expect(at(8000).x, "and home").toBeCloseTo(dog, 0);
      d.fx = [];
    }
  });

  it("carries a blow up to a victim on higher ground where the figure leaps, and back down; one that does not leap stays on its ground", () => {
    for (const leaps of [true, false]) {
      const m = mount([{ id: "e1", x: 1000, y: 700 }], { motion: "full", env: { looks: () => ({ hit: "flash" as const, defeat: "slides" as const, ...(leaps ? { leaps: true as const } : {}) }) } });
      const home = at(m, "e1", m.now());
      const top = at(m, "hero", m.now()).y;
      expect(top).toBeLessThan(home.y - 100);
      m.play(act("e1", "hero", { amount: 4 }));
      let least = home.y;
      for (let i = 0; i < 160; i++) {
        m.run(16);
        least = Math.min(least, at(m, "e1", m.now()).y);
      }
      if (leaps) expect(least).toBeLessThan(home.y - 60);
      else expect(least).toBeGreaterThan(home.y - 40);
      expect(at(m, "e1", m.now()).y).toBeCloseTo(home.y, 0);
    }
  });

  // Regression (filmed, 2026-12-23): a dog came straight down where it had bitten, into its mate that stood there, and ran home from it.
  it("comes home from its leap in one arc, over whoever stands under its victim, its front never past its own place", () => {
    // Its blow's drawing hangs back from its feet: its front is close over them.
    const fronts = { idle: 220, attack: 40 } as Readonly<Record<string, number>>;
    const d = new Director({ poses: () => ["idle", "attack", "hit"], looks: () => ({ hit: "flash", defeat: "slides", enters: "stands", leaps: true }), pictured: () => true, front: (_who, pose) => fronts[pose] ?? 90 });
    const f = (id: string, x: number, y: number): StageFigure => ({ id, art: "blob", faces: "left", feet: { x, y }, height: 200, weight: "medium", kind: "fighter", dark: false });
    for (const [engine, home] of [[300, 1000], [300, 700], [760, 700]] as const) {
      d.place({ rect: { x: 0, y: 0, w: 1440, h: 900 }, backdrop: "b", acting: null, bandTop: null, figures: [f("engine", engine, 350), f("dog", home, 700)] }, 0);
      const at = (t: number) => d.sampleOf(d.rigs.get("dog")!, t, { now: 0, reduced: false, scale: 1, idles: false, level: "light" });
      const front = (t: number): number => at(t).x - fronts[at(t).pose]!;
      d.attack({ beat: "attack", who: "dog", at: ["engine"], hits: 1, swing: "bite", weight: "medium" }, 5000, 5400);
      d.hit("engine", 6, false, null, 5400, 400);
      const bit = front(5400);
      const name = `from ${engine} to ${home}`;
      let landed = Infinity;
      for (let t = 5400; t < 7400; t += 10) {
        const s = at(t);
        if (t > 5500 && s.y > 700 - 5) landed = Math.min(landed, t);
        if (t > 5500) expect(Math.hypot(front(t + 10) - front(t), at(t + 10).y - s.y), `${name}: no jump at ${t - 5400} ms`).toBeLessThan(60);
        expect(front(t), `${name}: between its bite and its place at ${t - 5400} ms`).toBeLessThan(Math.max(bit, home - 220) + 12);
        expect(front(t), `${name}: between its bite and its place at ${t - 5400} ms`).toBeGreaterThan(Math.min(bit, home - 220) - 12);
      }
      expect(Math.abs(front(landed) - (home - 220)), `${name}: it comes down near its place`).toBeLessThan(0.4 * Math.abs(bit - (home - 220)) + 5);
      expect([at(7400).x, at(7400).y], name).toEqual([home, 700]);
      d.fx = [];
    }
  });

  // Regression (filmed, 2026-12-25): a dog hung in one stretched picture for the whole of his way home, half a second over
  // his mates' heads, and 270 px of the way were gone in the frame his picture changed in.
  it("has one that drops let go and run home: down on the ground in the first half of his way, some of it behind him, in his own drawing, and no slower home", () => {
    const fronts = { idle: 220, attack: 40 } as Readonly<Record<string, number>>;
    const f = (id: string, x: number, y: number): StageFigure => ({ id, art: "blob", faces: "left", feet: { x, y }, height: 200, weight: "medium", kind: "fighter", dark: false });
    const film = (leaps: true | "drops", bursts?: number) => {
      const d = new Director({ poses: () => ["idle", "attack", "hit"], looks: () => ({ hit: "flash", defeat: "slides", enters: "stands", leaps, ...(bursts === undefined ? {} : { bursts }) }), pictured: () => true, front: (_who, pose) => fronts[pose] ?? 90 });
      d.place({ rect: { x: 0, y: 0, w: 1440, h: 900 }, backdrop: "b", acting: null, bandTop: null, figures: [f("engine", 300, 350), f("dog", 1000, 700)] }, 0);
      d.attack({ beat: "attack", who: "dog", at: ["engine"], hits: 1, swing: "bite", weight: "medium" }, 5000, 5400);
      d.hit("engine", 6, false, null, 5400, 400);
      return Array.from({ length: 200 }, (_, i) => ({ t: 10 * i, ...d.sampleOf(d.rigs.get("dog")!, 5400 + 10 * i, { now: 0, reduced: false, scale: 1, idles: false, level: "light" as const }) })).map((s) => ({ ...s, front: s.x - fronts[s.pose]! }));
    };
    const home = (way: ReturnType<typeof film>): number => way.find((s) => s.t > 100 && s.x > 999.9 && s.y > 699)!.t;
    const old = home(film(true));
    for (const bursts of [undefined, 120]) {
      const way = film("drops", bursts);
      const done = home(way), lands = way.find((s) => s.t > 100 && s.y > 699)!;
      expect(done, "the same length, but for how the last pixel is eased").toBeLessThanOrEqual(old + 50);
      expect(lands.t, "down").toBeLessThan(0.5 * done);
      expect(lands.x - 440, "not into whoever stands under his victim").toBeGreaterThan(0.2 * 560);
      expect(lands.x, "and not home yet").toBeLessThan(800);
      expect(lands.pose).toBe("idle");
      expect(way.find((s) => s.pose === "idle")!.t).toBeLessThan((bursts ?? 0) + 110);
      way.slice(1).forEach((s, i) => expect(Math.abs(s.front - way[i]!.front), `no jump at ${s.t}`).toBeLessThan(40));
    }
  });

  // Regression (filmed, 2026-12-25): the Gandy Dancer rose at the engine bolt upright, asleep on one leg, struck, and glided
  // back the same way: one that springs was in his picture at rest from his car to his blow and back.
  it("has one that springs in his picture of the air, where he has it, from his crouch to his blow and from his blow until he is down", () => {
    const f = (id: string, x: number, y: number): StageFigure => ({ id, art: "blob", faces: id === "man" ? "right" : "left", feet: { x, y }, height: 200, weight: "medium", kind: "fighter", dark: false });
    const film = (poses: readonly string[], hits = 1) => {
      const d = new Director({ poses: () => poses, looks: () => ({ hit: "flash", defeat: "tumbles", enters: "stands", leaps: "springs", bursts: 120 }), pictured: () => true, front: () => 90 });
      d.place({ rect: { x: 0, y: 0, w: 1440, h: 900 }, backdrop: "b", acting: null, bandTop: null, figures: [f("engine", 700, 350), f("man", 330, 700)] }, 0);
      d.attack({ beat: "attack", who: "man", at: ["engine"], hits, swing: "blow", weight: "medium" }, 5000, 5400);
      for (let i = 0; i < hits; i++) d.hit("engine", 6, false, null, 5400 + 300 * i, 300);
      return Array.from({ length: 140 }, (_, i) => ({ t: 10 * i, ...d.sampleOf(d.rigs.get("man")!, 5000 + 10 * i, { now: 0, reduced: false, scale: 1, idles: false, level: "light" as const }) }));
    };
    for (const hits of [1, 2]) {
      const last = 400 + 300 * (hits - 1);
      const way = film(["idle", "attack", "hit", "air"], hits);
      const aloft = way.filter((s) => s.y < 690);
      expect(new Set(aloft.map((s) => s.pose)), `${hits} blows`).toEqual(new Set(["air", "attack"]));
      expect(way.find((s) => s.t === 400)!.pose).toBe("attack");
      expect(way.find((s) => s.t === last + 130)!.pose).toBe("air");
      expect(way.filter((s) => s.t < 60 || s.t > last + 600).every((s) => s.pose === "idle" && s.y === 700)).toBe(true);
    }
    // Without it he goes as he stands, head first at whom he strikes.
    const bare = film(["idle", "attack", "hit"]);
    expect(new Set(bare.map((s) => s.pose))).toEqual(new Set(["idle", "attack"]));
    expect(Math.max(...bare.filter((s) => s.t < 390).map((s) => s.skew))).toBeGreaterThan(0.2);
  });

  // Regression (filmed, 2026-12-23): a beaten hound kept pace with the train and sank into the ground beside its mates.
  it("leaves one whose looks pass behind at the ground's pace from the blow, past whoever stands in its way, on the ground nearer the eye", () => {
    const d = new Director({ poses: () => ["idle", "hit"], looks: () => ({ hit: "flash", defeat: "slides", enters: "stands", passes: true }), pictured: () => true });
    const f = (id: string, x: number): StageFigure => ({ id, art: "blob", faces: "left", feet: { x, y: 700 }, height: 200, weight: "medium", kind: "fighter", dark: false });
    d.place({ rect: { x: 0, y: 0, w: 1440, h: 900 }, backdrop: "b", acting: null, bandTop: null, figures: [f("dead", 300), f("living", 700)] }, 0);
    const at = (t: number) => d.sampleOf(d.rigs.get("dead")!, t, { now: 0, reduced: false, scale: 1, idles: false, level: "light" });
    const gone = d.goingMs("dead", "fall", null);
    d.beat({ beat: "defeat", who: "dead", how: "fall", weight: "medium" }, 1000, 0);
    for (let t = 1000; t < 1000 + gone - 10; t += 10) {
      expect(at(t + 10).x, `going at ${t - 1000} ms`).toBeGreaterThan(at(t).x);
      expect(at(t).y - 200, "never into the ground").toBeLessThan(540);
      if (Math.abs(at(t).x - 700) < 150) expect(at(t).y, "nearer the eye than the living").toBeGreaterThan(715);
    }
    expect(at(1000 + gone - 1).x).toBeGreaterThan(1440);
  });

  // Regression (a player's look, 2026-12-24): a big man right under the engine was up at it in two frames, since only his way
  // out was reckoned; and the dust of a blow struck up there lay on the ground under it like three shadows of nobody.
  it("gives one that springs time for his way up, and throws no dust up under a blow struck in the air", () => {
    const f = (id: string, x: number, y: number): StageFigure => ({ id, art: "blob", faces: id === "man" ? "right" : "left", feet: { x, y }, height: 200, weight: "heavy", kind: "fighter", dark: false });
    const struck = (leaps: "springs" | "swerves" | undefined, man: number) => {
      const d = new Director({ poses: () => ["idle", "attack"], looks: () => ({ hit: "flash", defeat: "slides", enters: "stands", ...(leaps === undefined ? {} : { leaps }) }), pictured: () => true, front: () => 90 });
      d.place({ rect: { x: 0, y: 0, w: 1440, h: 900 }, backdrop: "b", acting: null, bandTop: null, figures: [f("engine", 500, 350), f("man", 330, man)] }, 0);
      const way = d.reachMs("man", "engine");
      const blow = 5000 + ACT_LEAD.heavy + way;
      d.attack({ beat: "attack", who: "man", at: ["engine"], hits: 1, swing: "blow", weight: "heavy" }, 5000, blow);
      d.hit("engine", 6, false, null, blow, 300);
      const y = (t: number) => d.sampleOf(d.rigs.get("man")!, t, { now: 0, reduced: false, scale: 1, idles: false, level: "light" }).y;
      const off = Array.from({ length: blow - 5000 }, (_, i) => 5000 + i).find((t) => y(t) < man - 4) ?? blow;
      return { way, air: blow - off, dust: d.fx.filter((x) => x.kind === "dust" && x.who === "man").length };
    };
    const up = struck("springs", 700);
    expect(up.air, "in the air").toBeGreaterThan(200);
    expect(up.dust).toBe(0);
    expect(struck(undefined, 350), "on the engine's own ground").toMatchObject({ way: 0, dust: 1 });
    expect(struck("swerves", 700).dust, "its ground goes with it").toBe(1);
  });

  // Regression (a player's look, 2026-12-22): machines on wheels struck along their own ground, so ladles poured on bare
  // ground under the train and the Hangman never reached it, and a crane went to its blow through his engine and back.
  describe("a figure on wheels, whose looks swerve", () => {
    const wheels = { hit: "flash" as const, defeat: "slides" as const, enters: "slides" as const, leaps: "swerves" as const };
    const f = (id: string, x: number, y: number, faces: "left" | "right" = "left"): StageFigure => ({ id, art: "blob", faces, feet: { x, y }, height: 200, weight: "medium", kind: "fighter", dark: false });
    const director = (figures: readonly StageFigure[]) => {
      const d = new Director({ poses: () => ["idle", "attack", "hit"], looks: () => wheels, pictured: () => true, front: () => 90 });
      d.place({ rect: { x: 0, y: 0, w: 1440, h: 900 }, backdrop: "b", acting: null, bandTop: null, figures }, 0);
      const at = (who: string, t: number) => d.sampleOf(d.rigs.get(who)!, t, { now: 0, reduced: false, scale: 1, idles: false, level: "light" });
      return { d, at };
    };

    it("goes up to its victim's line before it runs along, its shadow with it, and home the other way round, never through one beside it", () => {
      const { d, at } = director([f("engine", 300, 350), f("hangman", 700, 700), f("crane", 1100, 700)]);
      const way = d.reachMs("crane", "engine");
      expect(way).toBeGreaterThan(0);
      const blow = 5000 + way + 300;
      d.attack({ beat: "attack", who: "crane", at: ["engine"], hits: 1, swing: "blow", weight: "medium" }, 5000, blow);
      d.hit("engine", 6, false, null, blow, 300);
      const hit = at("crane", blow);
      expect(hit.y, "up at the engine's line").toBeLessThan(500);
      expect(hit.ground, "its shadow under it").toBeLessThan(500);
      expect(hit.x - 90, "its front at the engine").toBeLessThan(420);
      for (let t = 5000; t < blow + 3000; t += 10) {
        const s = at("crane", t);
        if (Math.abs(s.x - 700) < 200) expect(s.y, `beside the Hangman at ${t - blow} ms`).toBeLessThan(700 - 0.6 * 200);
      }
      expect([at("crane", blow + 3000).x, at("crane", blow + 3000).y]).toEqual([1100, 700]);
    });

    it("falls off its ground toward the eye when another stands between it and the edge it would be left behind at", () => {
      const { d, at } = director([f("dead", 300, 700), f("living", 700, 700)]);
      const gone = d.goingMs("dead", "fall", null);
      d.beat({ beat: "defeat", who: "dead", how: "fall", weight: "medium" }, 1000, 0);
      for (let t = 1000; t < 1000 + gone; t += 10) expect(at("dead", t).x + 100, `at ${t - 1000} ms`).toBeLessThan(600);
      expect(at("dead", 1000 + gone - 1).y - 200, "out of the picture below").toBeGreaterThan(780);
      // With nobody in its way it is left behind at the ground's pace.
      const last = director([f("dead", 700, 700), f("living", 300, 700)]);
      const behind = last.d.goingMs("dead", "fall", null);
      last.d.beat({ beat: "defeat", who: "dead", how: "fall", weight: "medium" }, 1000, 0);
      expect(last.at("dead", 1000 + behind - 1).x).toBeGreaterThan(1440);
    });

    it("bursts a shot's star from another line on the body, and a blow's from its own line at the front", () => {
      const { d } = director([f("cow", 900, 300), f("near", 1000, 700), f("foe", 600, 700)]);
      for (const [who, over] of [["cow", true], ["near", undefined]] as const) {
        d.fx = [];
        d.attack({ beat: "attack", who, at: ["foe"], hits: 1, swing: "shot", weight: "medium" }, 5000, 5200);
        d.hit("foe", 3, false, null, 5200, 200);
        expect((d.fx.find((x) => x.kind === "impact") as { over?: true } | undefined)?.over, who).toBe(over);
      }
    });
  });
});
