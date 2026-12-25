// What Augie does as a card that is no blow is played (stage/gestures.ts): the ones played most do not look alike, every
// body a gesture takes is one of his, and he is back in his place and out of the gesture when the play is over.

import { existsSync } from "node:fs";
import { needsTarget } from "@yard/core";
import type { CardId } from "@yard/core";
import { noir } from "@yard/content-noir";
import { describe, expect, it } from "vitest";
import { playPose } from "../../src/shared/theme/poses.ts";
import { AWAY } from "../../src/stage/actors.ts";
import { Director } from "../../src/stage/director.ts";
import { GESTURES, gestureOf } from "../../src/stage/gestures.ts";
import type { Gesture } from "../../src/stage/gestures.ts";
import { NO_LOOK } from "../../src/stage/look.ts";
import { sample } from "../../src/stage/rig.ts";
import type { StageScene } from "../../src/stage/scene.ts";

/** The ones played most in 14 played runs, most first. */
const MOST = ["duck", "snoop", "case_file", "sweet_talk", "the_big_picture", "absinthe", "shot_of_rye", "crime_scene", "the_long_con", "fire_escape", "rope_a_dope", "lead_with_your_chin", "buy_him_a_drink", "run_for_it"];

const scene: StageScene = {
  width: 1440, height: 900, act: 1, caseId: "c", plateKey: "bg/case/c", raining: false, picture: { x: 0, y: 0, w: 1440, h: 810 }, unit: 810, bandTop: 654, mirror: false, floor: 590,
  augie: { feet: { x: 300, y: 590 }, height: 340, pose: "idle" },
  enemies: [{ uid: 1, id: "goon", role: "minion", feet: { x: 900, y: 590 }, height: 340, slotWidth: 160 }],
  people: [], waiting: [], look: NO_LOOK, reducedMotion: false,
};

function does(gesture: Gesture, reduced = false) {
  const d = new Director({ playPose: () => "book", attackOf: () => null, playTarget: () => null, hasArt: () => true, painted: (who) => who === "augie", gesture: () => gesture });
  d.place(scene, 0);
  d.reduced = reduced;
  d.playCard(7, 100);
  d.playEnd(900);
  return (t: number) => sample(d.rigs.get("augie")!, t, { now: 0, reduced, drunk: 0, idles: false, level: d.level, scale: 1 });
}

describe("what he does as a card is played", () => {
  it("is another thing for each of the most played that are no blow", () => {
    const seen = MOST.map((id) => {
      const def = noir.content.cards[id as CardId]!;
      return gestureOf(def) ?? playPose(def, def.type !== "junk" && needsTarget(def.base));
    });
    expect(new Set(seen).size).toBe(MOST.length);
  });

  it("is done in bodies he has, and is over with the play", () => {
    for (const [name, gesture] of Object.entries(GESTURES) as [string, Gesture][]) {
      for (const [, body] of gesture.bodies) if (body !== AWAY) expect(existsSync(new URL(`../../public/bodies/char.augie.${body}.bin`, import.meta.url)), `${name}: ${body}`).toBe(true);
      const at = does(gesture);
      expect(Math.abs(at(250).bends?.by ?? 0) + Math.abs(at(400).x - 300) + Math.abs(at(500).bends?.by ?? 0), name).toBeGreaterThan(0.2);
      expect(at(1600), name).toMatchObject({ pose: "idle", bends: null });
      expect(at(1600).x, name).toBeCloseTo(300, 0);
    }
  });

  it("with motion off is its last body, and nothing moves", () => {
    const at = does(GESTURES.runs, true);
    expect(at(200)).toMatchObject({ pose: "guard", x: 300 });
    expect(at(200).bends ?? null).toBeNull();
  });

  // Regression (2026-12-24): The Big Picture's blow on a Hunch: he slid at the man with his hand at his chin, and the man fell back from nothing.
  it("goes and strikes with his fist when the play has a blow though the card is no Attack", () => {
    const plays = (pose: "boot" | "book", gesture: Gesture | null, reduced: boolean) => {
      const d = new Director({ playPose: () => pose, attackOf: () => null, playTarget: () => null, hasArt: () => true, painted: (who) => who === "augie", gesture: () => gesture });
      d.place(scene, 0);
      d.reduced = reduced;
      d.blowAt = 700;
      d.blowOn = 1;
      d.playCard(7, 100);
      const said = d.rigs.get("augie")!.pose.at(250);
      for (let t = 116; t < 700; t += 16) d.work(t);
      d.hit(1, 10, 0, "augie", 700, 300);
      d.playEnd(1000);
      const at = (t: number) => sample(d.rigs.get("augie")!, t, { now: 0, reduced, drunk: 0, idles: false, level: d.level, scale: 1 });
      return { said, pose: at(705).pose, x: at(705).x, home: at(2500).x, rests: at(2500).pose };
    };
    for (const reduced of [false, true]) {
      const attack = plays("boot", null, reduced);
      for (const g of [null, ...Object.values(GESTURES)]) {
        const he = plays("book", g, reduced);
        expect({ ...he, said: "" }).toEqual({ ...attack, said: "" });
        if (g !== null && !reduced) expect(he.said).toBe(g.bodies.filter(([t]) => t <= 150).at(-1)![1]);
      }
    }
  });
});
