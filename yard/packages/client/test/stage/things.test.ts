// What Augie strikes with where it is not his fist (shared/theme/poses.ts `THING_OF`, stage/things.ts): the thing whose
// sound the card has is the thing in his hand, a gun is fired from where he stands, and any other meets the man.

import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CARD_BLOWS } from "../../src/audio/blows.ts";
import { THING_OF } from "../../src/shared/theme/poses.ts";
import type { ThingId } from "../../src/shared/theme/poses.ts";
import { Director } from "../../src/stage/director.ts";
import { sample } from "../../src/stage/rig.ts";
import type { StageScene } from "../../src/stage/scene.ts";
import { USES, struckIn } from "../../src/stage/things.ts";
import { NO_LOOK } from "../../src/stage/look.ts";

const SOUNDS_AS: Readonly<Record<ThingId, string>> = { gun: "gun", sap: "club", plank: "club", chair: "club", candlestick: "club", leg: "club", cue: "club", stick: "blast", bottle: "bottle", book: "book" };

const scene = (x: number): StageScene => ({
  width: 1440, height: 900, act: 1, caseId: "c", plateKey: "bg/case/c", raining: false, picture: { x: 0, y: 0, w: 1440, h: 810 }, unit: 810, bandTop: 654, mirror: false, floor: 590,
  augie: { feet: { x: 300, y: 590 }, height: 340, pose: "idle" },
  enemies: [{ uid: 1, id: "goon", role: "minion", feet: { x, y: 590 }, height: 340, slotWidth: 160 }],
  people: [], waiting: [], look: NO_LOOK, reducedMotion: false,
});

/** Augie at 300 and one man at `x`, 340 px high both; he plays an Attack with `thing` in his hand, whose blow is at 500. */
function plays(thing: ThingId, o: { readonly x?: number; readonly blow?: boolean; readonly reduced?: boolean } = {}) {
  const d = new Director({ playPose: () => "boot", attackOf: () => null, playTarget: () => 1, hasArt: () => true, painted: (who) => who === "augie", strikesWith: () => thing });
  d.place(scene(o.x ?? 1000), 0);
  d.reduced = o.reduced === true;
  if (o.blow !== false) d.blowAt = 500;
  d.playCard(7, 100);
  if (o.blow !== false) d.hit(1, 9, 0, "augie", 500, 300);
  d.playEnd(1000);
  const at = (t: number) => sample(d.rigs.get("augie")!, t, { now: 0, reduced: o.reduced === true, drunk: 0, idles: false, level: d.level, scale: 1 });
  return { d, at, kinds: d.fx.map((f) => f.kind) };
}

describe("what he strikes with", () => {
  it("is what his card is heard to strike with, and has a body", () => {
    for (const [card, doer] of Object.entries(CARD_BLOWS)) {
      expect(THING_OF[card], card).toBeDefined();
      expect(SOUNDS_AS[THING_OF[card]!], card).toBe(doer);
    }
    expect(Object.keys(THING_OF).filter((c) => CARD_BLOWS[c] === undefined)).toEqual([]);
    for (const thing of Object.keys(USES)) for (const kind of ["bin", "webp"]) expect(existsSync(new URL(`../../public/things/${thing}.${kind}`, import.meta.url)), `${thing}.${kind}`).toBe(true);
  });

  it("is in his hand from the card to the blow, and gone when he is home", () => {
    for (const thing of Object.keys(USES) as ThingId[]) {
      const { at } = plays(thing);
      expect(at(300).holds, thing).toEqual({ thing, out: 1 });
      if (USES[thing].flies !== undefined) continue;
      expect(at(500).holds, thing).toEqual({ thing, out: 1 });
      expect(at(500).pose, thing).toBe("boot");
      expect(at(2500).holds, thing).toBeNull();
    }
  });

  // Regression (2026-12-24): the Smoking Gun sounded like a gun and was a run and a punch.
  it("a gun is fired from where he stands: level and still before it speaks, and the marks of a shot", () => {
    const { at, kinds } = plays("gun");
    for (let t = 100; t <= 500; t += 20) expect(Math.abs(at(t).x - 300), `at ${t}`).toBeLessThan(30);
    expect(at(420).pose).toBe("boot");
    expect(at(499).x).toBeCloseTo(at(440).x, 0);
    expect(kinds).toEqual(expect.arrayContaining(["muzzle", "tracer", "smoke", "glare"]));
  });

  it("a lit stick is thrown, and goes off on the man", () => {
    const { at, kinds, d } = plays("stick");
    expect(at(480).holds).toBeNull();
    expect(Math.abs(at(500).x - 300)).toBeLessThan(40);
    expect(kinds).toEqual(expect.arrayContaining(["bottle", "blast", "glare"]));
    expect(d.fx.find((f) => f.kind === "bottle")).toMatchObject({ to: 1, t1: 500 });
  });

  it("the longer it is, the further off he stands as it lands", () => {
    const [sap, chair] = [plays("sap").at(500).x, plays("chair").at(500).x];
    expect(sap).toBeGreaterThan(chair + 30);
    expect(chair).toBeGreaterThan(500);
  });

  it("a bottle and a chair go to pieces on the man, and a sap does not", () => {
    for (const thing of ["bottle", "chair"] as const) {
      const { at, kinds } = plays(thing);
      expect(kinds, thing).toContain("shards");
      expect(at(600).holds, thing).toBeNull();
    }
    const { at, kinds } = plays("sap");
    expect(kinds).not.toContain("shards");
    expect(at(600).holds?.thing).toBe("sap");
  });

  it("a cue whose blow comes a turn later is pointed at the man, and he does not run to him", () => {
    const { at, d } = plays("cue", { blow: false });
    expect(at(700).pose).toBe("boot");
    expect(Math.abs(at(700).x - 300)).toBeLessThan(30);
    expect(d.rigs.get("augie")!.pose.final()).toBe(d.rigs.get("augie")!.rest);
  });

  // Regression (2026-12-24): with motion off he stood with the gun pointing backwards from the hand that hangs by his side.
  it("with motion off is seen in the body of its blow and in no other, and nothing flies", () => {
    for (const thing of Object.keys(USES) as ThingId[]) {
      for (const blow of [true, false]) {
        const { at, kinds } = plays(thing, { reduced: true, blow });
        for (let t = 100; t < 2000; t += 10) if (at(t).holds !== null) expect([thing, t, struckIn(at(t).pose)]).toEqual([thing, t, "out"]);
        expect(at(510).holds, thing).toEqual(USES[thing].flies !== undefined || (!blow && USES[thing].aims !== true) ? null : { thing, out: 1 });
        expect(kinds).not.toContain("shards");
        expect(kinds).not.toContain("bottle");
      }
    }
  });
});
