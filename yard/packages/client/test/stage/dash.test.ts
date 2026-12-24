// Augie's Attack goes to the man it hits (ui-v2 section 9), at a running pace: the store lays the play's first blow no
// sooner than his dash there allows (director.ts `dash`, timeline.ts `Replay.dash`). The join's look (defect 2): his
// Haymaker+ on the man at the wine cellar's far end crossed 902 px in 150 ms, 238 px in one frame, over the rats. And
// an Attack at every enemy goes into the row, from the first man it hits on to each in turn (defect 4: Bar Brawl punched
// the air from his place while men 300 to 700 px away reeled).

import { describe, expect, it } from "vitest";
import { legalOf } from "../../src/shared/app/legal.ts";
import { referenceSession } from "../../src/shared/hooks/fixtures.ts";
import { DASH, Director } from "../../src/stage/director.ts";
import { sample } from "../../src/stage/rig.ts";
import type { StageScene } from "../../src/stage/scene.ts";
import { NO_LOOK } from "../../src/stage/look.ts";
import { stageReach } from "../../src/stage/reach.ts";
import { mount } from "./stage-harness.ts";

/** Augie's feet as drawn at stage time `t` (idles left out). */
function feetOf(d: Director, t: number): number {
  return sample(d.rigs.get("augie")!, t, { now: 0, reduced: false, drunk: 0, idles: false, level: d.level, scale: 1 }).x;
}

/** Plays the Jab at enemy `uid` in the reference fight `id` and reads Augie's dash: the card leaving the hand, the blow, his feet. */
function jabAt(id: "v2-cellar" | "v2-first-turn", uid: number, o: { readonly dash?: boolean } = {}) {
  const m = mount({ prune: false });
  m.store.setSettings({ motion: "full" });
  m.store.load(referenceSession(id));
  m.run(400);
  const d = m.driver()!.director;
  // Without the dash's timing, as the starting build laid a play.
  const reach = stageReach(m.store).get()!;
  if (o.dash === false) stageReach(m.store).set({ ...reach, dash: () => 0 });
  const from = m.cues.length;
  const obs = m.store.getSnapshot().obs!;
  const hand = obs.screen.view === "encounter" ? obs.screen.hand : [];
  const jab = legalOf(obs, "play").find((l) => l.action.target === uid && hand.find((c) => c.uid === l.action.card)?.card === "jab");
  if (jab === undefined) throw new Error(`no Jab at ${uid} in ${id}`);
  const need = d.dash(uid);
  const home = d.rigs.get("augie")!.slot.final();
  expect(m.store.press(jab.key)).toBeNull();
  m.settle();
  const cues = m.cues.slice(from);
  const left = cues.find((c) => c.d.cue.t === "event" && c.d.cue.event.e === "cardMoved" && c.d.cue.event.from === "hand" && c.d.cue.event.to === "resolving")!;
  const blow = cues.find((c) => c.d.cue.t === "event" && c.d.cue.event.e === "hit")!;
  return { d, need, home, left: left.t, blow: blow.t };
}

describe("Augie's dash", () => {
  it("gives a far blow the time to run there, never jumping across the room in a frame", () => {
    const { d, need, home, left, blow } = jabAt("v2-cellar", 5);
    // The cellar's far man stands about 1100 px from him: the dash needs most of half a second.
    expect(need).toBeGreaterThan(400);
    expect(blow - left).toBeGreaterThanOrEqual(need - 1);
    const far = d.rigs.get(5)!.slot.final() - home;
    let most = 0;
    for (let t = left; t < blow; t += 1000 / 60) most = Math.max(most, Math.abs(feetOf(d, t + 1000 / 60) - feetOf(d, t)));
    // At 60 frames a second no frame moves him more than 90 px (the starting build: 238 px), and he gets there.
    expect(most).toBeLessThan(90);
    expect(feetOf(d, blow) - home).toBeGreaterThan(far - 400);
    // His mean pace stays a run's.
    const go = blow - left - Math.min(120, Math.max(70, (blow - left) * 0.4));
    expect((feetOf(d, left + go) - home) / go).toBeLessThanOrEqual(DASH.pace * 1.01);
  });

  it("leaves a near blow as quick as it was: no time added", () => {
    const now = jabAt("v2-first-turn", 1);
    const was = jabAt("v2-first-turn", 1, { dash: false });
    expect(now.need).toBeGreaterThan(0);
    // The play's own events before the blow already hold the dash.
    expect(now.blow - now.left).toBeCloseTo(was.blow - was.left, 3);
    // The far one did not: the starting build gave it no more time than a near one.
    const far = jabAt("v2-cellar", 4, { dash: false });
    expect(far.blow - far.left).toBeLessThan(far.need);
  });
});

const scene = (xs: readonly number[]): StageScene => ({
  width: 1440,
  height: 900,
  act: 1,
  caseId: "c",
  plateKey: "bg/case/c",
  raining: false,
  picture: { x: 0, y: 0, w: 1440, h: 810 },
  unit: 810,
  bandTop: 654,
  mirror: false,
  floor: 590,
  augie: { feet: { x: 300, y: 590 }, height: 340, pose: "idle" },
  enemies: xs.map((x, i) => ({ uid: i + 1, id: "goon", role: "minion", feet: { x, y: 590 }, height: 340, slotWidth: 160 })),
  people: [],
  waiting: [],
  look: NO_LOOK,
  reducedMotion: false,
});

describe("an Attack at every enemy", () => {
  it("goes into the row: to the first man it hits, on to each in turn on his blow, and home after the last", () => {
    for (const level of ["light", "lively"] as const) {
      const d = new Director({ playPose: () => "boot", attackOf: () => null, playTarget: () => null, hasArt: () => true });
      d.level = level;
      const xs = [800, 1000, 1200];
      d.place(scene(xs), 0);
      // As the driver reads the timeline: the play's first blow on enemy 1 at 500, then one on each in turn 300 apart.
      const blows = xs.map((_, i) => ({ t: 500 + 300 * i, on: i + 1 }));
      d.blowAt = blows[0]!.t;
      d.blowOn = 1;
      d.playCard(7, 100);
      blows.forEach((b, i) => {
        d.nextBlow = blows[i + 1] ?? null;
        d.hit(b.on, 6, 0, "augie", b.t, 280);
      });
      const augie = d.rigs.get("augie")!;
      // On each blow his front (a third of his height ahead of his feet) is at the man it hits, not 300 to 700 px short.
      for (const b of blows) {
        const front = feetOf(d, b.t) + 0.3 * augie.height;
        const man = d.rigs.get(b.on)!.slot.final() - 0.3 * 340;
        expect(Math.abs(front - man), `${level} blow on ${b.on}`).toBeLessThan(80);
      }
      // And home after the last.
      expect(augie.lunge.final()).toBe(0);
      expect(feetOf(d, 1200 + 280 + 2000)).toBeCloseTo(300, 0);
    }
  });

  it("winds up where he stands when the first man it hits stands close by", () => {
    const d = new Director({ playPose: () => "boot", attackOf: () => null, playTarget: () => null, hasArt: () => true });
    d.place(scene([480]), 0);
    d.blowAt = 400;
    d.blowOn = 1;
    d.playCard(7, 100);
    expect(d.rigs.get("augie")!.approach).toBe(0);
    expect(d.rigs.get("augie")!.lunge.at(200)).toBeLessThan(0);
  });
});

describe("an Attack that strikes more than once", () => {
  const flurry = (on: readonly number[], painted: (pose: string) => boolean = () => true) => {
    const d = new Director({ playPose: () => "boot", attackOf: () => null, playTarget: () => 1, hasArt: () => true, painted: (who, pose) => who === "augie" && painted(pose) });
    d.place(scene([800, 1150]), 0);
    const blows = on.map((uid, i) => ({ t: 500 + 200 * i, on: uid }));
    d.blowAt = 500;
    d.blowOn = 1;
    d.playCard(7, 100);
    blows.forEach((b, i) => {
      d.nextBlow = blows[i + 1] ?? null;
      d.hit(b.on, 3, 0, "augie", b.t, 190);
    });
    const at = (t: number) => sample(d.rigs.get("augie")!, t, { now: 0, reduced: false, drunk: 0, idles: false, level: d.level, scale: 1 });
    return { d, blows, at };
  };

  it("is thrown with one fist and then the other, each drawn back for: he steps away from one blow and into the next", () => {
    const { d, blows, at } = flurry([1, 1, 1, 1]);
    expect(blows.map((b) => at(b.t).pose)).toEqual(["boot", "other", "boot", "other"]);
    for (const b of blows.slice(1)) {
      const before = at(b.t - 50);
      expect(before.pose).toBe("idle");
      expect(at(b.t).x - before.x).toBeGreaterThan(30);
      expect(at(b.t).skew - before.skew).toBeGreaterThan(0.1);
    }
    // The arm goes back before every blow, the first while he still runs.
    expect(d.rigs.get("augie")!.arm).toBeNull();
    expect(d.rigs.get("augie")!.lunge.final()).toBe(0);
  });

  it("keeps to the one fist where the other has no body", () => {
    const { blows, at } = flurry([1, 1], (pose) => pose !== "other");
    expect(blows.map((b) => at(b.t).pose)).toEqual(["boot", "boot"]);
  });

  // Regression (2026-12-24): with the first man down, the rest of a Flurry was punched at the air where he had stood.
  it("goes on to the man the next blow is on", () => {
    const { d, blows, at } = flurry([1, 2, 2, 2]);
    for (const b of blows) {
      const front = at(b.t).x + 0.3 * 340;
      expect(Math.abs(front - (d.rigs.get(b.on)!.slot.final() - 0.3 * 340)), `blow at ${b.t}`).toBeLessThan(80);
    }
  });
});
