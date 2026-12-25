// How each foe strikes (BRIEF 5.99, 2026-12-22: "a foe goes to the hero and does its own thing"): the table in
// skin/foes.ts, and a blow on its own clock.

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { blowsOf } from "../skin/cast.ts";
import { BLOW, BOSS_BLOWS, FOE_BLOWS, Foes, OWN_MOVES, REELS, RING, STILL, fallsBy, passes, takesBlow, type Blow } from "../skin/foes.ts";
import { Gap } from "../skin/gap.ts";
import { poseAt } from "../skin/motions.ts";
import { FALLS_FOR } from "../foe-looks.ts";

const foes = Object.keys(game.content.enemies);

/** What each foe does as it is struck, and as it is felled, which begins on the frame of the blow and not from its stand; one that is felled lies there. */
const TAKEN = new Set<string>(Object.values(FOE_BLOWS).map(([strikes]) => takesBlow(strikes, 10, false).blow)), FALLEN = new Set<string>(Object.values(FOE_BLOWS).map(([strikes]) => fallsBy(strikes)));

/** What begins where the picture before it left off, as the picture changes with it: the Geode's lid falls open from where it lay on the ore, and comes up from shut (geode.test.tsx holds both); and the Badger is woken as he lies. */
const CHANGED = new Set<string>(["gapes", "fills", "rouses"]);

describe("the foes' blows", () => {
  it("has a row for every foe of the game, and uses every blow", () => {
    expect(foes.filter((id) => !Object.hasOwn(FOE_BLOWS, id.replace("delve_", ""))), "foes with no blow in client/skin/foes.ts").toEqual([]);
    const used = new Set<string>([...Object.values(FOE_BLOWS).flat(), ...Object.values(BOSS_BLOWS).flat(), ...Object.values(OWN_MOVES).map((m) => m.blow), RING.struck.blow, RING.next.blow, REELS.blow, ...TAKEN, ...FALLEN]);
    expect(Object.keys(BLOW).filter((b) => !used.has(b))).toEqual([]);
  });

  it("begins and ends each blow standing still, so that no foe jumps as it takes its idle picture again", () => {
    // An arm that has gone round once hangs where it hung.
    const seen = (b: Blow): Blow => ({ ...b, arm: (b.arm % 360) + 0 });
    for (const [name, m] of Object.entries(BLOW)) for (const at of FALLEN.has(name) ? [] : TAKEN.has(name) || CHANGED.has(name) ? [1] : [0, 1]) expect(seen(poseAt(m, at, 0, STILL)), `${name} at ${at}`).toEqual(STILL);
  });

  it("is at its blow on the frame the hit lands, is drawn back for the next, and stands idle once it is home", () => {
    const wolf = blowsOf("enemy/delve_wolf"), hit = poseAt(BLOW[wolf[0]], .5, 0, STILL);
    const f = new Foes();
    f.begin("e1", wolf, [1280, 1680], 1000);
    expect(f.body("e1", 1270, 0)).not.toEqual(hit);
    f.landed(1280);
    expect(f.body("e1", 1280, 0)).toEqual(hit);
    expect(f.body("e1", 1500, 0)!.nod).toBeGreaterThan(hit.nod + 20);
    f.landed(1680);
    expect(f.body("e1", 1680, 0)).toEqual(hit);
    // Its legs still go while it has ground to cover.
    expect(f.body("e1", 2400, 9)!.stride).not.toBe(0);
    expect(f.body("e1", 2400, 0)).toBeNull();
    expect(f.moving()).toBe(false);
  });

  // Regression (2026-12-24): The Geode goes to her with its lid as the last of its ore lands, and that ore's hit was taken for its lid's: it came down half a second before she was struck.
  it("does not take for its own the blow that lands as its attack begins", () => {
    const wolf = blowsOf("enemy/delve_wolf"), f = new Foes();
    f.begin("e1", wolf, [1500], 1000);
    f.landed(1000);
    expect(f.body("e1", 1200, 0)).toEqual(poseAt(BLOW[wolf[0]], .2, 0, STILL));
    f.landed(1500);
    expect(f.body("e1", 1500, 0)).toEqual(poseAt(BLOW[wolf[0]], .5, 0, STILL));
  });

  it("rolls to where it is going, is there as the beat ends, and is home again as it stops", () => {
    const f = new Foes();
    f.takes("e1", "tumble", 1000, 800, { x: -300, y: 20, stays: .56 });
    expect(f.off("e1", 1000).x).toBeCloseTo(0);
    expect(f.off("e1", 1200).x).toBeGreaterThan(-150);
    expect(f.off("e1", 1400)).toEqual({ x: -300, y: 20 });
    expect(f.body("e1", 1400, 60)!.spin % 360).toBeCloseTo(0);
    // A blow struck back at it does not put it home at once.
    f.struck("e1", 1410, null);
    expect(f.off("e1", 1500).x).toBeLessThan(-200);
    expect(f.off("e1", 1800).x).toBeCloseTo(0);
    expect(f.body("e1", 1800, 0)).toBeNull();
  });

  it("never waits for a blow that does not come", () => {
    const f = new Foes();
    f.begin("e1", blowsOf("enemy/delve_bear"), [], 0);
    const seen: (Blow | null)[] = [];
    for (let t = 0; t <= 1000; t += 20) seen.push(f.body("e1", t, 0));
    expect(Math.max(...seen.map((b) => b?.tilt ?? 0))).toBeGreaterThan(40);
    expect(seen.at(-1)).toBeNull();
  });
});

// Regression (2026-12-22, seen as the Toll-taker went by the Miner): the two stood on one line as they crossed, and their bodies ran into one.
describe("a foe that goes by another", () => {
  const at = (who: string, x: number, home: number) => ({ who, x, home, wide: 100 });
  it("steps nearer the viewer while they overlap, and the one it goes by does not", () => {
    const { steps, passed } = passes([at("miner", 400, 400), at("toll", 390, 520)]);
    expect([...steps]).toEqual([["toll", 1]]);
    expect([...passed]).toEqual([["miner", 1]]);
  });
  it("stays on the line where it stands, and where nobody is in its way", () => {
    expect(passes([at("miner", 400, 400), at("toll", 480, 480)]).steps.size).toBe(0);
    expect(passes([at("miner", 400, 400), at("toll", 200, 520)]).steps.size).toBe(0);
  });
  it("of two on their way, only the one further from its place steps", () => {
    expect([...passes([at("a", 400, 430), at("b", 410, 600)]).steps.keys()]).toEqual(["b"]);
  });
});

// 2026-12-24 (Burn That Bridge): a foe that ran over the gap at her stood beside her for the rest of the fight, since nothing sent him home.
describe("a foe that falls into a burnt block's gap", () => {
  const into = (blows: number) => {
    const gap = new Gap();
    gap.lights(2, 400, 120, 0);
    gap.runs("e2", 2, 900, 500, 540);
    gap.drops("e2", 1040);
    let t = 1040+FALLS_FOR;
    for (let i = 1; i < blows; i++, t += 440) gap.again("e2", t, 440);
    return { gap, t };
  };
  it("stands over it as his first blow falls in, is under as each does, and is home in his own place after the last", () => {
    for (const blows of [1, 3]) {
      const { gap, t } = into(blows);
      expect([gap.off("e2", t, 200)!.x, gap.under("e2", t)], `${blows}`).toEqual([-500, 1]);
      gap.prune(t+2000, () => true);
      expect([gap.off("e2", t+2000, 200), gap.has("e2")], `${blows}`).toEqual([null, false]);
    }
    expect([into(1).gap.off("e2", 1030, 200)!.x, into(1).gap.under("e2", 1030)]).toEqual([-500, 0]);
  });
  it("does not come up where the fall fells him", () => {
    const { gap, t } = into(1);
    gap.keeps("e2");
    gap.prune(t+2000, () => true);
    expect(gap.under("e2", t+2000)).toBe(1);
  });
});
