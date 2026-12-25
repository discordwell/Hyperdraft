// A hit figure's drawing stays inside the stage (stage/director.ts `knockFit`). Regression (ask T7-knock-edge, the
// second game's slice, 2026-12-09): the director knocked and leaned a hit figure with no regard to the stage's edge; at
// 1024 by 768 a foe's two blows knocked Wren 43 px back and her hit pose's pick left the window, and at lively the knock
// and lean are half as much again. The plant: a figure whose hit pose reaches far behind its feet, stood near the edge
// behind it, struck by one blow, several in one attack and several attackers in a row, at every width the shell is
// drawn at and every motion level with moves. On every frame its drawing (its pose's reach behind its feet, its lean
// about its feet, its shake and squash) stands inside the stage.

import { describe, expect, it } from "vitest";
import type { FigureId, Log, MotionSetting } from "../../src/game.ts";
import type { Cast, FxEvent } from "./fixture.ts";
import { act } from "./fixture.ts";
import { mount } from "./stage-harness.ts";

/** The widths the shell draws the stage at: the design box's from 1024 to 1440, and scaled past it. */
const WIDTHS = [1024, 1280, 1440, 1920, 2560] as const;
const H = 340;
/** How far the drawing reaches behind its feet, as a share of its height: a pick held back in its hit pose. */
const BACK: Readonly<Record<string, number>> = { hit: 0.42, stagger: 0.42, guard: 0.3 };
const backOf = (pose: string) => BACK[pose] ?? 0.22;

type Strikes = { readonly name: string; readonly log: (at: FigureId) => Log<FxEvent> };
const STRIKES: readonly Strikes[] = [
  { name: "one blow of 30", log: (at) => act("e1", at, { amount: 30 }) },
  { name: "an attack of three blows", log: (at) => act("e1", at, { hits: 3, amount: 9 }) },
  { name: "an attack of six blows", log: (at) => act("e1", at, { hits: 6, amount: 14 }) },
  { name: "three attackers in a row", log: (at) => [...act("e1", at, { amount: 12 }), ...act("e2", at, { amount: 12 }), ...act("e3", at, { amount: 12 })] },
  { name: "a blow Block took whole", log: (at) => act("e1", at, { amount: 6, blocked: true }) },
];

/** The furthest the drawing stands past the stage's edge behind it over the whole replay, in px (0: inside). */
function worstOut(width: number, motion: MotionSetting, strikes: Strikes, side: "left" | "right"): number {
  const k = width / 1440;
  const env = { back: (_who: FigureId, pose: string) => backOf(pose) * H * k };
  // The struck figure stands so its hit pose, where it stands, has 6 px to spare; the attackers in front of it. (Scene
  // places are in the 1440-wide design's units.)
  const near = backOf("hit") * H * 1.04 + 6 / k;
  const struck: Cast = side === "left" ? { id: "hero", art: "duelist", weight: "medium", x: near, faces: "right" } : { id: "e9", art: "duelist", weight: "medium", x: 1440 - near, faces: "left" };
  const foes: Cast[] = ["e1", "e2", "e3"].map((id, i) => ({ id, art: "duelist", weight: "heavy", x: side === "left" ? 700 + 180 * i : 300 + 180 * i, faces: side === "left" ? "left" : "right" }));
  const m = mount(side === "left" ? foes : [...foes, struck], { motion, width, env, ...(side === "left" ? { hero: struck } : {}) });
  const who = struck.id;
  m.play(strikes.log(who));
  let worst = 0;
  for (let i = 0; i < 400 && m.replayer.busy(); i++) {
    m.run(16);
    const r = m.driver.director.rigs.get(who)!;
    const s = m.look(who, m.now())!;
    const h = H * k * s.sy;
    const back = backOf(s.pose) * H * k * s.sx;
    // The drawing's back edge at its feet, and at its top as its lean and turn carry it.
    const atFeet = s.x - r.side * back;
    const atTop = atFeet + Math.sin(s.skew) * h + Math.sin(s.rotation) * h;
    const out = r.side === 1 ? -Math.min(atFeet, atTop) : Math.max(atFeet, atTop) - width;
    worst = Math.max(worst, out);
  }
  return worst;
}

describe("a hit figure near the stage's edge", () => {
  for (const width of WIDTHS)
    for (const motion of ["full", "lively"] as const)
      it(`stays inside the stage at ${width} wide, at ${motion === "full" ? "light" : motion}, whatever strikes it`, () => {
        for (const strikes of STRIKES)
          for (const side of ["left", "right"] as const) expect(worstOut(width, motion, strikes, side), `${strikes.name}, standing at the ${side} edge`).toBeLessThanOrEqual(0);
      });

  // Regression (2026-12-23): on a window wider than the scene, one that stood in what is drawn past its side was stepped in
  // by all of that at every blow, though it stood whole on the page.
  it("has what is drawn past the scene's sides for room too", () => {
    const m = mount([{ id: "e1", art: "duelist", weight: "heavy", x: 900, faces: "left" }], { motion: "full", env: { back: (_who, pose) => backOf(pose) * H }, hero: { id: "hero", art: "duelist", weight: "medium", x: 40, faces: "right" } });
    m.driver.director.bleed = { left: 200, right: 200 };
    m.play(act("e1", "hero", { amount: 12 }));
    let [most, least] = [0, 0];
    for (let i = 0; i < 200 && m.replayer.busy(); i++) {
      m.run(16);
      const at = m.driver.director.rigs.get("hero")!.knock.at(m.now());
      [most, least] = [Math.max(most, at), Math.min(least, at)];
    }
    expect(most).toBeGreaterThan(15);
    expect(least).toBe(0);
  });

  // Regression (a player's look at the second game, 2026-12-25): a scenery that throws something at one told itself how far
  // the blow would knock him, without the step in from the edge, and the thing hopped 100 px sideways as it landed.
  it("tells the scenery beforehand where a blow will have it", () => {
    const back = (pose: string) => backOf(pose) * H;
    for (const [x, faces] of [[60, "right"], [1380, "left"], [500, "right"]] as const) {
      const m = mount([{ id: "e1", art: "duelist", weight: "heavy", x: 760, faces: "left" }], { motion: "full", env: { back: (_who, pose) => back(pose) }, hero: { id: "hero", art: "duelist", weight: "medium", x, faces } });
      const d = m.driver.director;
      const home = d.rigs.get("hero")!.slot.at(m.now());
      m.play(act("e1", "hero", { amount: 9 }));
      let said = Number.NaN;
      for (let i = 0; i < 200 && d.rigs.get("hero")!.knock.at(m.now()) === 0; i++) {
        said = d.knocks("hero", Number.POSITIVE_INFINITY, false, m.now());
        m.run(8);
      }
      const now = m.now(), off = m.look("hero", now)!.x - home;
      expect(Math.abs(off), `standing at ${x}`).toBeGreaterThan(15);
      expect(Math.abs(said - off), `standing at ${x}: ${said} said, ${off} drawn`).toBeLessThan(8);
      expect(d.knocks("hero", now - 8, false, now)).toBeCloseTo(-d.rigs.get("hero")!.side * d.rigs.get("hero")!.knock.at(now));
    }
  });

  it("still gives ground where it has room", () => {
    // Stood mid-stage, a blow knocks it back as before.
    const m = mount([{ id: "e1", art: "duelist", weight: "heavy", x: 900, faces: "left" }], { motion: "full" });
    m.play(act("e1", "hero", { amount: 12 }));
    let most = 0;
    for (let i = 0; i < 200 && m.replayer.busy(); i++) {
      m.run(16);
      most = Math.max(most, m.driver.director.rigs.get("hero")!.knock.at(m.now()));
    }
    expect(most).toBeGreaterThan(15);
  });
});
