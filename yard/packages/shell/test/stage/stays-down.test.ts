// Ask T6-cage-stays: a game whose defeat is no death (the third game cages its foes, its defeat pose the figure sat in its
// cage) had only looks that take a felled figure away (ink, split, stone, fade). A game declares the look
// `stays` (StageTable.looks) and names the figure `down` in its scene from then on: it falls into its defeat pose, or
// crumples in its hit pose with none, and stays on the stage in colour for the rest of the fight, at each of the three
// motion levels. It stays in what the stage shows (its probe), so what reads the stage's figures still counts it on a
// crowded stage; a save opened mid-fight draws it down from the first frame; and a cut waits only until it lies still.

import { describe, expect, it } from "vitest";
import type { FigureId, Log, MotionSetting } from "../../src/game.ts";
import { Director, beat } from "../../src/stage/director.ts";
import { sample } from "../../src/stage/rig.ts";
import type { Cast, FxEvent } from "./fixture.ts";
import { act, fixtureTable, scene, tableEnv } from "./fixture.ts";
import { mount } from "./stage-harness.ts";

const STAYS = { looks: () => ({ hit: "flash" as const, defeat: "stays" as const }) };
const MOTIONS: readonly MotionSetting[] = ["reduced", "full", "lively"];

/** The hero's killing blow on `foe`, then a blow on the next foe: the fight goes on with the caged one on the stage. */
function cageThenFight(foe: FigureId, next: FigureId): Log<FxEvent> {
  const [blow] = act("hero", foe, { amount: 20 });
  const kids = (blow as { readonly children: readonly FxEvent[] }).children.slice(0, 1);
  return [{ block: "act", label: "hero", children: [...kids, { e: "kill", who: foe, amount: 20 }] }, ...act("hero", next, { amount: 4 })];
}

describe("a figure whose defeat stays", () => {
  for (const motion of MOTIONS)
    for (const art of ["duelist", "blob"] as const)
      it(`goes down and stays in ${art === "duelist" ? "its defeat pose" : "its hit pose, crumpled"} for the rest of the fight, at ${motion}`, () => {
        const cast: Cast[] = [
          { id: "caged", art, x: 760 },
          { id: "other", art: "duelist", x: 1000 },
        ];
        const m = mount(cast, { motion, env: STAYS, stays: ["caged"], prune: true });
        m.play(cageThenFight("caged", "other"));
        m.settle();
        m.run(3000);
        const rig = m.driver.director.rigs.get("caged");
        expect(rig, "still on the stage after its defeat's beat and the next act").toBeDefined();
        expect(rig!.leaveAt).toBeNull();
        expect(rig!.kind).toBe("down");
        const s = sample(rig!, m.now(), { now: 0, reduced: motion === "reduced", scale: 0, idles: false, level: motion === "lively" ? "lively" : motion === "reduced" ? "off" : "light" });
        expect(s.pose).toBe(art === "duelist" ? "defeat" : "hit");
        expect(s.alpha).toBe(1);
        expect(rig!.drain.at(m.now())).toBe(0);
        // The fight went on around it: the other foe took its blow, and the light never came to the caged one.
        expect(m.driver.director.lit()).not.toBe("caged");
      });

  // 2026-12-22: a fall a game built up to lights the stage and pushes it in, as a hit with force does, and not at reduced motion.
  it("goes down with the whole stage where its beat says so, and with none of it otherwise", () => {
    const jolts = (force: number | undefined, reduced = false): readonly number[] => {
      const d = new Director(tableEnv(fixtureTable({ looks: { duelist: { hit: "flash", defeat: "stays" } } })));
      d.reduced = reduced;
      d.place(scene([{ id: "e1", x: 1000 }]), 0);
      d.beat({ beat: "defeat", who: "e1", how: "fall", weight: "medium", ...(force === undefined ? {} : { force }) }, 100, 400);
      return d.fx.flatMap((f) => (f.kind === "jolt" ? [f.force] : []));
    };
    expect([jolts(undefined), jolts(0.75), jolts(0.75, true)]).toEqual([[], [0.75], []]);
  });

  it("is drawn down from the first frame when the scene names it down (a save opened mid-fight)", () => {
    const d = new Director(tableEnv(fixtureTable({ looks: { duelist: { hit: "flash", defeat: "stays" }, blob: { hit: "flash", defeat: "stays" } } })));
    d.place(scene([{ id: "caged", x: 760, kind: "down" }, { id: "blob", art: "blob", x: 1000, kind: "down" }, { id: "e1", x: 1200 }]), 0);
    const at = (who: FigureId) => sample(d.rigs.get(who)!, 0, { now: 0, reduced: false, scale: 0, idles: false, level: "light" });
    expect(at("caged").pose).toBe("defeat");
    expect(at("blob").pose).toBe("hit");
    expect(at("e1").pose).toBe("idle");
    expect([...d.rigs.values()].filter((r) => r.kind === "down").map((r) => r.who)).toEqual(["caged", "blob"]);
  });

  // Regression (ask beast T7-snap-down, 2026-12-11): a frozen page snaps every rig to its rest pose, and a figure the
  // scene names down stood in its idle on every frozen frame (the gfx frames, the composed screens, the lookers').
  it("stays down when the page is frozen and snaps after the place", () => {
    const d = new Director(tableEnv(fixtureTable({ looks: { duelist: { hit: "flash", defeat: "stays" }, blob: { hit: "flash", defeat: "stays" } } })));
    d.place(scene([{ id: "caged", x: 760, kind: "down" }, { id: "blob", art: "blob", x: 1000, kind: "down" }, { id: "e1", x: 1200 }]), 0);
    d.snap();
    const at = (who: FigureId) => sample(d.rigs.get(who)!, 0, { now: 0, reduced: false, scale: 0, idles: false, level: "light" });
    expect([at("caged").pose, at("blob").pose, at("e1").pose]).toEqual(["defeat", "hit", "idle"]);
  });

  it("holds a cut only until it lies still, where a figure that goes holds it until it is gone", () => {
    const d = new Director(tableEnv(fixtureTable({ looks: { duelist: { hit: "flash", defeat: "stays" } } })));
    d.place(scene([{ id: "caged", x: 760 }]), 0);
    const g = new Director(tableEnv());
    g.place(scene([{ id: "goes", x: 760 }]), 0);
    expect(d.goingMs("caged", "fall", null)).toBeGreaterThan(0);
    expect(d.goingMs("caged", "fall", null)).toBeLessThan(g.goingMs("goes", "fall", null));
  });

  // 2026-12-22: those a game's door shut on walked off to their cell with a step in it, each over a time of its own.
  it("lies where it fell a moment before the scene's new place takes it there, as long for one as for another", () => {
    const d = new Director(tableEnv(fixtureTable({ looks: { duelist: { hit: "flash", defeat: "stays" } } })));
    d.place(scene([{ id: "near", x: 700 }, { id: "far", x: 300 }]), 0);
    const xs = (t: number) => ["near", "far"].map((who) => d.rigs.get(who as FigureId)!.slot.at(t));
    const t0 = 2000;
    d.defeat("near" as FigureId, "fall", t0);
    d.defeat("far" as FigureId, "fall", t0);
    d.place(scene([{ id: "near", x: 900, kind: "down" }, { id: "far", x: 1200, kind: "down" }]), t0);
    expect(xs(t0 + beat.lies)).toEqual([700, 300]);
    const [near, far] = xs(t0 + beat.lies + beat.carried / 2) as [number, number];
    expect((near - 700) / 200).toBeCloseTo((far - 300) / 900, 5);
    expect(xs(t0 + beat.lies + beat.carried)).toEqual([900, 1200]);
    expect(d.rigs.get("far" as FigureId)!.walk).toBeNull();
  });
});
