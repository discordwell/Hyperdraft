// A pictured attack pose is held through the wind-up into the blow and the blow's window (stage/director.ts
// `pictureAttack`). Regression (ask T7-attack-hold, the third game's slice, 2026-12-11): the stage swapped
// to the Counting Man's pictured attack only round contact, about one frame in ten of its move, so the pose a game draws
// as its worst was hardly seen. A stand-in keeps its rest pose until contact, as before.

import { describe, expect, it } from "vitest";

import { act, fixtureTable, tableEnv } from "./fixture.ts";
import { mount } from "./stage-harness.ts";

/** The share of a foe's move, from its attack's start until the replay ends, drawn in an attack pose; and its first frame in one. */
function attackShare(art: "duelist" | "blob", motion: "full" | "lively"): { readonly share: number; readonly first: number; readonly hit: number } {
  const m = mount([{ id: "e1", art, weight: "heavy" }], { motion });
  m.run(3000);
  const t0 = m.now();
  m.play(act("e1", "hero", { amount: 6 }));
  let frames = 0;
  let inPose = 0;
  let first = Number.NaN;
  for (let i = 0; i < 1000 && m.replayer.busy(); i++) {
    m.run(16);
    const t = m.now();
    const pose = m.driver.director.rigs.get("e1")!.pose.at(t);
    frames++;
    if (pose === "attack" || pose === "attack2") {
      inPose++;
      if (Number.isNaN(first)) first = t - t0;
    }
  }
  const hit = m.cues.find((c) => c.d.beats.some((b) => b.beat === "hit"))!.t;
  return { share: inPose / Math.max(1, frames), first, hit: hit - t0 };
}

describe("a pictured attack", () => {
  for (const motion of ["full", "lively"] as const)
    it(`is held through the wind-up into the blow, at ${motion === "full" ? "light" : motion}`, () => {
      const r = attackShare("duelist", motion);
      expect(r.first, "the pose shows before the blow lands").toBeLessThan(r.hit - 100);
      expect(r.share, "of the move drawn in the attack").toBeGreaterThan(0.35);
    });

  it("is never a stand-in's: a figure with no pictured attack keeps its rest pose until contact", () => {
    const r = attackShare("blob", "full");
    expect(Number.isNaN(r.first) || r.first >= r.hit - 20).toBe(true);
  });
});

/** When a foe's attack picture stands, by its hit's moment, and how far it is ever out of its place. */
function stands(o: { readonly bursts?: number; readonly own?: number }): { readonly from: number; readonly to: number; readonly far: number } {
  const table = fixtureTable({ looks: { duelist: { hit: "flash", defeat: "ink", ...(o.bursts === undefined ? {} : { bursts: o.bursts }) } } });
  const m = mount([{ id: "e1", art: "duelist" }], { env: tableEnv(table) });
  m.run(3000);
  m.play(act("e1", "hero", { amount: 6, ...(o.own === undefined ? {} : { own: o.own, swing: "shot" }) }));
  const drawn: number[] = [];
  let far = 0;
  while (m.replayer.busy()) {
    m.run(4, 4);
    const r = m.driver.director.rigs.get("e1")!;
    if (r.pose.at(m.now()) !== "idle") drawn.push(m.now());
    far = Math.max(far, Math.abs(r.lunge.at(m.now())));
  }
  const hit = m.cues.find((c) => c.d.beats.some((b) => b.beat === "hit"))!.t;
  return { from: drawn[0]! - hit, to: drawn.at(-1)! - hit, far };
}

describe("a picture of the blow as it lands (`bursts`)", () => {
  it("stands from the contact for as long as it says; the way there and home are gone in the rest picture", () => {
    const { from, to, far } = stands({ bursts: 120 });
    expect(from).toBeGreaterThanOrEqual(0);
    expect(from).toBeLessThanOrEqual(20);
    expect(to).toBeGreaterThan(80);
    expect(to).toBeLessThanOrEqual(124);
    expect(far).toBeGreaterThan(10);
  });

  it("bursts at the striker's own weapon's end where its star is painted there (`star`), and on the victim where not", () => {
    for (const star of [true, false]) {
      const m = mount([{ id: "e1", art: "duelist" }], { env: tableEnv(fixtureTable({ looks: { duelist: { hit: "flash", defeat: "ink", bursts: 120, ...(star ? { star } : {}) } } })) });
      m.run(3000);
      m.play(act("e1", "hero", { amount: 6 }));
      let landed: { readonly by?: string; readonly painted?: true } | undefined;
      while (m.replayer.busy()) {
        m.run(8);
        landed ??= (m.driver.director.fx.find((f) => f.kind === "impact") as typeof landed);
      }
      expect([landed?.by, landed?.painted]).toEqual(star ? ["e1", true] : [undefined, undefined]);
    }
  });
});

describe("an attack the game moves itself (`own`)", () => {
  it("moves nothing, and shows its picture from the moment what it strikes with leaves it", () => {
    const { from, to, far } = stands({ bursts: 120, own: 90 });
    expect(from).toBeGreaterThanOrEqual(-90);
    expect(from).toBeLessThanOrEqual(-70);
    expect(to).toBeLessThanOrEqual(124);
    expect(far).toBe(0);
  });
});
