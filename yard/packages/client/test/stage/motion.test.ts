// The fight stage's motion (notes/motion-design.md; the owner, 2026-12-07, BRIEF 5.16: "I'd like better animations for
// the detective game that I have: some light idle animations and reaction animations for when they're being hit. Make
// it feel a little bit more alive, and the same for attacking."). Every move is a pure function of time, so these read
// the rigs at chosen moments: the idles by class and level, the contact on the cue, the reactions by class, the marks,
// and three defects the measure found (the row collapsing for an arrival, knocks in raw pixels, and, in gfx:input, a
// cue drawn a frame late).

import { describe, expect, it } from "vitest";
import { Texture } from "pixi.js";
import type { HowDone } from "@yard/core";
import { rowFit } from "../../src/shared/layout/encounter.ts";
import type { Weight } from "../../src/shared/theme/weight.ts";
import { ACT_LEAD, BOSS_LANDS_MS, stopOf, weightOf, joltOf, lossSize } from "../../src/shared/theme/weight.ts";
import type { Blow } from "../../src/shared/timeline/blows.ts";
import { blockTiming, eventTiming } from "../../src/shared/timeline/durations.ts";
import type { PoseArt } from "../../src/stage/actors.ts";
import { ActorView, MESH, depthOf, inRow, meshPositions } from "../../src/stage/actors.ts";
import type { Rig, Who } from "../../src/stage/director.ts";
import { BLEND, CLASS, COIL, Director, HOLD_GAP, OVERLAP_PX, RAISE_MS, REACH, STRIDE, beat, own, walkMs } from "../../src/stage/director.ts";
import type { Body, MotionLevel, Sample } from "../../src/stage/rig.ts";
import { IDLES, RETURN_MS, REST_BODY, deformAt, sample } from "../../src/stage/rig.ts";
import type { StageScene } from "../../src/stage/scene.ts";
import { NO_LOOK } from "../../src/stage/look.ts";
import { motionLevel } from "../../src/stage/level.ts";
import { stageFit } from "../../src/stage/fit.ts";
import type { RelicId } from "@yard/core";
import { referenceSession } from "../../src/shared/hooks/fixtures.ts";
import { referenceGame, referenceState } from "../../src/shared/hooks/reference.ts";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { testStore } from "../shared/store-runs.ts";
import { endTurnEmpty, mount } from "./stage-harness.ts";

const DEG = Math.PI / 180;

type Cast = { readonly uid: number; readonly id: string; readonly role?: string; readonly height?: number; readonly x?: number };

function env(how: HowDone | null = "fist", playTarget: number | null = null, hits = 1) {
  return { playPose: () => "boot" as const, attackOf: () => ({ how, hits }), playTarget: () => playTarget, hasArt: () => true };
}

function scene(cast: readonly Cast[], o: { readonly width?: number; readonly people?: boolean } = {}): StageScene {
  const k = (o.width ?? 1440) / 1440;
  return {
    width: 1440 * k,
    height: 900 * k,
    act: 1,
    caseId: "c",
    plateKey: "bg/case/c",
    raining: false,
    picture: { x: 0, y: 0, w: 1440 * k, h: 810 * k },
    unit: 810 * k,
    bandTop: 654 * k,
    mirror: false,
    floor: 590 * k,
    augie: { feet: { x: 400 * k, y: 590 * k }, height: 340 * k, pose: "idle" },
    enemies: cast.map((c, i) => ({ uid: c.uid, id: c.id, role: c.role ?? "minion", feet: { x: (c.x ?? 900 + 160 * i) * k, y: 590 * k }, height: (c.height ?? 340) * k, slotWidth: 160 * k })),
    people: o.people === true ? [{ key: "p:dot", who: "dot", drawn: "dot", name: "Dot", feet: { x: 1250 * k, y: 520 * k }, height: 260 * k, clip: null, face: null }] : [],
    waiting: [],
    look: NO_LOOK,
    reducedMotion: false,
  };
}

function stage(cast: readonly Cast[], o: { readonly how?: HowDone | null; readonly level?: "light" | "lively"; readonly width?: number; readonly people?: boolean; readonly target?: number | null; readonly hits?: number } = {}): Director {
  const d = new Director(env(o.how ?? "fist", o.target ?? null, o.hits ?? 1));
  d.level = o.level ?? "light";
  d.place(scene(cast, o), 0);
  return d;
}

const rig = (d: Director, who: Who): Rig => d.rigs.get(who)!;
const look = (d: Director, who: Who, t: number, o: { readonly now?: number; readonly level?: MotionLevel; readonly idles?: boolean; readonly scale?: number } = {}): Sample =>
  sample(rig(d, who), t, { now: o.now ?? 0, reduced: o.level === "off", drunk: 0, idles: o.idles ?? false, level: o.level ?? "light", scale: o.scale ?? 1 });

/** Where a point `up` of the way up a figure `h` tall is drawn, in px up from the feet, under a body. */
const heightAt = (up: number, h: number, b: Body | null): number => deformAt(0, up * h, h, b ?? REST_BODY).y;

/** A series of a figure's chest and head heights (px from the feet, the breath alone) on the client's clock. */
function breathSeries(d: Director, who: Who, from: number, to: number, level: MotionLevel = "light"): { chest: number[]; head: number[]; feet: number[]; t: number[] } {
  const r = rig(d, who);
  const out = { chest: [] as number[], head: [] as number[], feet: [] as number[], t: [] as number[] };
  for (let now = from; now <= to; now += 16) {
    const s = look(d, who, 0, { now, level, idles: true });
    out.chest.push(heightAt(0.6, r.height, s.body) - 0.6 * r.height);
    out.head.push(heightAt(0.95, r.height, s.body) - 0.95 * r.height);
    out.feet.push(heightAt(0, r.height, s.body));
    out.t.push(now);
  }
  return out;
}

const span = (xs: readonly number[]) => Math.max(...xs) - Math.min(...xs);

/** The period of a series from its upward crossings of its middle. */
function periodOf(xs: readonly number[], ts: readonly number[]): number {
  const mid = (Math.max(...xs) + Math.min(...xs)) / 2;
  const ups: number[] = [];
  for (let i = 1; i < xs.length; i++) if (xs[i - 1]! < mid && xs[i]! >= mid) ups.push(ts[i]!);
  return (ups[ups.length - 1]! - ups[0]!) / Math.max(1, ups.length - 1);
}

function correlation(a: readonly number[], b: readonly number[]): number {
  const n = a.length;
  const ma = a.reduce((x, y) => x + y, 0) / n;
  const mb = b.reduce((x, y) => x + y, 0) / n;
  let ab = 0;
  let aa = 0;
  let bb = 0;
  for (let i = 0; i < n; i++) {
    ab += (a[i]! - ma) * (b[i]! - mb);
    aa += (a[i]! - ma) ** 2;
    bb += (b[i]! - mb) ** 2;
  }
  return ab / Math.sqrt(aa * bb);
}

/** One of each class: a man (Augie), a rat, Big Sal and the Ragman, at their story sizes. */
const CLASSES: readonly (Cast & { readonly w: Weight })[] = [
  { uid: 1, id: "sewer_rat", role: "swarm", height: 85, w: "small" },
  { uid: 2, id: "goon", height: 340, w: "medium" },
  { uid: 3, id: "big_sal", role: "elite", height: 388, w: "heavy" },
  { uid: 4, id: "ragman", role: "boss", height: 340, w: "boss" },
];

describe("the idles", () => {
  it("breathe each class at its own depth and rate, the chest over planted feet and the head with it", () => {
    const d = stage(CLASSES);
    for (const c of CLASSES) {
      const r = rig(d, c.uid);
      expect(r.weight, c.id).toBe(c.w);
      const p = IDLES[c.w];
      const s = breathSeries(d, c.uid, 0, p.period * 2.4);
      // The chest's rise, peak to peak: a 340 px man 6.8 px, a rat 3.4, Big Sal 6.2, the Ragman 6.1.
      expect(span(s.chest), c.id).toBeCloseTo(p.rise * c.height!, 0);
      expect(span(s.chest), c.id).toBeGreaterThan(3);
      expect(Math.max(...s.feet.map(Math.abs)), c.id).toBeLessThan(0.01);
      // The head moves with the chest, by at most the nod's size more.
      expect(Math.abs(span(s.head) - span(s.chest)), c.id).toBeLessThanOrEqual(p.nod * c.height! + 0.5);
      const period = periodOf(s.chest, s.t);
      expect(period / p.period, c.id).toBeGreaterThan(0.88);
      expect(period / p.period, c.id).toBeLessThan(1.12);
    }
  });

  it("lets the head of a man lag his chest by a quarter of a breath", () => {
    const d = stage([]);
    const r = rig(d, "augie");
    const nodAt = (now: number) => {
      const b = look(d, "augie", 0, { now, idles: true }).body!;
      return b.nod;
    };
    const riseAt = (now: number) => look(d, "augie", 0, { now, idles: true }).body!.rise;
    // Where the chest peaks, the nod is still on its way up; a quarter-breath later it peaks.
    let peak = 0;
    for (let now = 0; now < r.seed.period; now += 4) if (riseAt(now) > riseAt(peak)) peak = now;
    const q = r.seed.period / 4;
    expect(nodAt(peak + q)).toBeGreaterThan(nodAt(peak) + 0.001);
  });

  it("sways a fighter about its feet, and leans every straight line the same way (a skew)", () => {
    const d = stage([{ uid: 2, id: "goon" }]);
    let most = 0;
    for (let now = 0; now < 30000; now += 50) most = Math.max(most, Math.abs(look(d, 2, 0, { now, idles: true }).skew));
    // ±0.7° at light: ±4 px at a 340 px man's head.
    expect(most).toBeGreaterThan(0.6 * DEG);
    expect(most).toBeLessThan(0.8 * DEG);
    expect(look(d, 2, 0, { now: 1234, idles: true }).x).toBe(rig(d, 2).slot.final());
  });

  it("is deeper at lively, still at off, and still on a frozen page at any time", () => {
    const d = stage([{ uid: 2, id: "goon" }]);
    const light = span(breathSeries(d, 2, 0, 9000, "light").chest);
    const lively = span(breathSeries(d, 2, 0, 9000, "lively").chest);
    expect(lively).toBeGreaterThanOrEqual(1.25 * light);
    // The motion look (2026-12-07) measured a man's head at 6 to 7 px at light, missed at a glance, and 9 to 10 at lively:
    // light now moves it at least as far as lively did.
    expect(span(breathSeries(d, 2, 0, 9000, "light").head)).toBeGreaterThanOrEqual(9.5);
    for (const now of [0, 777, 5000, 123456]) {
      for (const s of [look(d, 2, 0, { now, level: "off", idles: true }), look(d, 2, 0, { now, idles: false }), look(d, 2, 0, { now, idles: false, level: "lively" })]) {
        expect(s.body).toBeNull();
        expect(s.skew).toBe(0);
        expect(s.sy).toBe(1);
        expect(s.x).toBe(rig(d, 2).slot.final());
        expect(s.y).toBe(rig(d, 2).feetY);
      }
    }
  });

  it("never breathes a room in step: five Goons, Augie and a bystander", () => {
    const d = stage(
      [1, 2, 3, 4, 5].map((uid) => ({ uid, id: "goon" })),
      { people: true },
    );
    const who: Who[] = [1, 2, 3, 4, 5, "augie", "p:dot"];
    const series = who.map((w) => breathSeries(d, w, 0, 30000).head);
    for (let i = 0; i < who.length; i++) for (let j = i + 1; j < who.length; j++) expect(correlation(series[i]!, series[j]!), `${String(who[i])} ${String(who[j])}`).toBeLessThan(0.8);
    const periods = who.map((w) => rig(d, w).seed.period);
    expect(new Set(periods.map((p) => Math.round(p))).size).toBe(who.length);
  });

  // Regression (motion look, defect 8): the breath ran on the client's clock alone, so two figures could start a fight in
  // step (Augie and a Goon correlated 0.95 over the hallway's first 6 s). It runs from when each was first drawn.
  it("starts every room out of step whenever the fight starts", () => {
    for (const at of [0, 4321, 77777, 1234567]) {
      const d = stage([1, 2, 3, 4, 5].map((uid) => ({ uid, id: uid === 2 ? "pickpocket" : "goon" })), { people: true });
      const who: Who[] = ["augie", 1, 2, 3, 4, 5, "p:dot"];
      for (const w of who) rig(d, w).born = at;
      const series = who.map((w) => breathSeries(d, w, at, at + 6000).head);
      for (let i = 0; i < who.length; i++) for (let j = i + 1; j < who.length; j++) expect(correlation(series[i]!, series[j]!), `${at}: ${String(who[i])} ${String(who[j])}`).toBeLessThan(0.8);
    }
  });

  it("breathes a bystander as a man, and shifts its weight now and then at light", () => {
    const d = stage([{ uid: 2, id: "goon" }], { people: true });
    const dot = rig(d, "p:dot");
    expect(span(breathSeries(d, "p:dot", 0, 9000).chest)).toBeCloseTo(IDLES.medium.rise * dot.height, 0);
    let most = 0;
    for (let now = 0; now < 30000; now += 50) most = Math.max(most, Math.abs(look(d, "p:dot", 0, { now, idles: true }).skew));
    expect(most).toBeGreaterThan(IDLES.medium.sway + 0.3 * DEG);
  });

  // Her Mark 4b (W13): a thing content stands in the picture as a bystander (the strikers' can of coffee on the scabs'
  // wagon) neither breathes nor sways, at any level.
  it("stands a thing still: the strikers' coffee can has no breath, no sway and no weight shift", () => {
    const d = new Director(env());
    d.level = "lively";
    const sc = scene([{ uid: 2, id: "goon" }]);
    d.place({ ...sc, people: [{ key: "p:coffee_wagon", who: "coffee_wagon", drawn: "coffee_wagon", name: "The strikers' coffee", feet: { x: 1250, y: 520 }, height: 260, clip: null, face: null }] } as StageScene, 0);
    for (const level of ["light", "lively"] as const)
      for (let now = 0; now < 30000; now += 250) {
        const s = look(d, "p:coffee_wagon", 0, { now, level, idles: true });
        expect(s.body, `${level} ${now}`).toBeNull();
        expect(s.skew).toBe(0);
        expect(s.rotation).toBe(0);
        expect(s.x).toBe(rig(d, "p:coffee_wagon").slot.final());
      }
  });

  it("keeps every head within 3% of its height of where it is painted at lively, so a chip above it stays clear", () => {
    const d = stage(CLASSES);
    for (const c of CLASSES) {
      const r = rig(d, c.uid);
      let up = 0;
      let hop = 0;
      for (let now = 0; now < 40000; now += 20) {
        const s = look(d, c.uid, 0, { now, level: "lively", idles: true });
        up = Math.max(up, heightAt(1, r.height * s.sy, s.body) - r.height);
        hop = Math.max(hop, r.feetY - s.y);
      }
      expect(up / r.height, c.id).toBeLessThanOrEqual(0.03);
      // Only a rat leaves the floor, its fidget a 6 px hop now and then.
      expect(hop, c.id).toBeLessThanOrEqual(c.w === "small" ? 6.01 : 0);
    }
  });
});

describe("the mesh", () => {
  it("pins the feet, keeps vertical lines vertical under the breath, and at rest is the painting's own grid", () => {
    const w = 400;
    const h = 600;
    const out = new Float32Array(MESH.cols * MESH.rows * 2);
    meshPositions(out, w, h, 200, 560, 500, REST_BODY);
    for (let i = 0; i < out.length; i += 2) {
      const col = (i / 2) % MESH.cols;
      const row = Math.floor(i / 2 / MESH.cols);
      expect(out[i]).toBeCloseTo((col / (MESH.cols - 1)) * w, 3);
      expect(out[i + 1]).toBeCloseTo((row / (MESH.rows - 1)) * h, 3);
    }
    meshPositions(out, w, h, 200, 560, 500, { rise: 0.03, nod: 0.01, waist: 0, hem: 0 });
    for (let i = 0; i < out.length; i += 2) {
      const col = (i / 2) % MESH.cols;
      expect(out[i]).toBeCloseTo((col / (MESH.cols - 1)) * w, 3);
      // At and below the feet nothing moves.
      const row = Math.floor(i / 2 / MESH.cols);
      if ((row / (MESH.rows - 1)) * h >= 560) expect(out[i + 1]).toBeCloseTo((row / (MESH.rows - 1)) * h, 3);
    }
  });

  it("draws the sprite at rest (a frozen page draws exactly as before) and the mesh while the body moves", () => {
    const art: PoseArt = { texture: Texture.WHITE, top: 0, bottom: 200, left: 0, right: 80, feetX: 40, headLeft: 20, headRight: 60, ends: { left: 100, right: 100 }, width: 80, height: 200, mask: null, placed: null, poseScale: 1, status: "real" };
    const v = new ActorView();
    const inner = v as unknown as { arts: Map<string, PoseArt>; idle: PoseArt | null; mesh: { visible: boolean } | null };
    inner.arts.set("idle", art);
    inner.idle = art;
    const r = { who: 1, kind: "fighter", height: 200, clip: null } as unknown as Rig;
    const at = (body: Body | null): Sample => ({ x: 500, y: 600, ground: 600, rotation: 0, skew: 0, body, sx: 1, sy: 1, pose: "idle", from: null, ink: false, flash: false, drain: 0, pool: 0, value: 1, rim: 0, alpha: 1, lie: 0 });
    v.draw(r, at(null), { flash: null, ink: null }, 0);
    expect(v.body.renderable).toBe(true);
    expect(inner.mesh).toBeNull();
    v.draw(r, at({ rise: 0.01, nod: 0, waist: 0, hem: 0 }), { flash: null, ink: null }, 0);
    expect(v.body.renderable).toBe(false);
    expect(inner.mesh?.visible).toBe(true);
    v.draw(r, at(null), { flash: null, ink: null }, 0);
    expect(v.body.renderable).toBe(true);
    expect(inner.mesh?.visible).toBe(false);
  });
});

/**
 * Where a figure stands to strike Augie (at 400) from its slot, its blow's lunge just reaching him: no step out of the row
 * (the heights' reach, with no paintings measured: a fifth less than a third of its height ahead, a quarter of his).
 */
function within(c: Cast, level: "light" | "lively" = "light"): number {
  const full = REACH * CLASS[weightOf(c.id, c.role ?? "")].reach * own({ who: c.uid }, 9) * (level === "lively" ? 1.15 : 1);
  return 400 + 0.3 * (c.height ?? 340) + 0.25 * 340 - OVERLAP_PX + full;
}

/** An enemy's act with one blow on Augie, standing within reach of him: the wind-up through the lead, the hit on its cue. */
function blow(cast: Cast, o: { readonly how?: HowDone | null; readonly amount?: number; readonly absorbed?: number; readonly level?: "light" | "lively" } = {}) {
  const d = stage([{ ...cast, x: cast.x ?? within(cast, o.level) }], { how: o.how ?? "fist", level: o.level ?? "light" });
  const r = rig(d, cast.uid);
  const lead = ACT_LEAD[r.weight];
  d.actStart(cast.uid, 0);
  const amount = o.amount ?? 12;
  const dur = 220 + stopOf(amount, r.weight);
  d.hit("augie", amount, o.absorbed ?? 0, cast.uid, lead, dur);
  return { d, r, t: lead, dur, slot: r.slot.final(), augie: rig(d, "augie").slot.final() };
}

describe("an attack", () => {
  /** Where a blow by `r` reaches at light, px at 1440 wide: its class's share of a man's, and its own. */
  const reachOf = (r: Rig) => REACH * CLASS[r.weight].reach * own(r, 9);

  it("lands its contact on the hit's cue: the attack painting and the full reach on the frame the number shows", () => {
    for (const c of [CLASSES[1]!, CLASSES[0]!, CLASSES[2]!, CLASSES[3]!]) {
      const { d, r, t, slot } = blow(c);
      const at = look(d, c.uid, t);
      expect(at.pose, c.id).toMatch(/^attack/);
      expect(slot - at.x, c.id).toBeCloseTo(reachOf(r), 0);
      expect(slot - look(d, c.uid, t - 1).x, c.id).toBeLessThan(reachOf(r) - 5);
    }
  });

  // The motion look (2026-12-07): at light a regular lunged 90 px as at the start and the heavies 65 against 90; every
  // class now reaches further than the start's (a man and a heavy 90, a rat 54 to 59).
  it("reaches further than before the classes for every class, and each figure by its own share", () => {
    for (const c of CLASSES) {
      const { d, r, t, slot } = blow(c);
      expect(slot - look(d, c.uid, t).x, c.id).toBeGreaterThan(c.w === "small" ? 60 : 95);
      expect(own(r, 9), c.id).toBeGreaterThanOrEqual(0.9);
    }
    // Two Goons never lunge alike (defect 9: 95 and 96 px).
    const two = stage([{ uid: 1, id: "goon" }, { uid: 2, id: "goon", x: 1100 }]);
    expect(Math.abs(reachOf(rig(two, 1)) - reachOf(rig(two, 2)))).toBeGreaterThan(2);
  });

  // The fix stage's own find: with the classes' longer reach the Ragman, a few steps from Augie in a painting that
  // already lunges, drove through him to his back. From close by a blow reaches until its painting meets its victim.
  it("reaches from close by only until its painting meets its victim, never under two fifths of its class's reach", () => {
    const near = blow({ uid: 4, id: "ragman", role: "boss", x: 660 });
    const full = REACH * CLASS.boss.reach * own(near.r, 9);
    const contact = 660 - 400 - 0.3 * 340 - 0.25 * 340 + OVERLAP_PX;
    expect(near.slot - look(near.d, 4, near.t).x).toBeCloseTo(Math.max(0.4 * full, contact), 3);
    expect(near.slot - look(near.d, 4, near.t).x).toBeLessThan(full - 20);
    // With the paintings measured (actors.ts front, endUp): his attack painting reaches 191 px ahead of his feet, 200 px
    // up, Augie's 80. On the number's frame its end stands so far into Augie as he is drawn then (his knock, his stretch, his lean),
    // where two fifths of the boss's reach drove it 31 px further, and the blow still travels in from its wind-up.
    const d = new Director({ ...env(), front: (who: Who) => (who === "augie" ? 80 : 191), endUp: () => 200 });
    d.place(scene([{ uid: 4, id: "ragman", role: "boss", x: 691 }]), 0);
    d.actStart(4, 0);
    const t = ACT_LEAD.boss;
    d.hit("augie", 10, 0, 4, t, 360);
    const a = look(d, 4, t);
    const v = look(d, "augie", t);
    expect(a.x - 191 * a.sx + Math.sin(a.skew) * 200 * a.sy - (v.x + 80 * v.sx + Math.sin(v.skew) * (v.y - a.y + 200 * a.sy))).toBeCloseTo(-OVERLAP_PX, 3);
    expect(look(d, 4, t - 41).x - a.x).toBeGreaterThan(40);
  });

  // The join's look (defect 5): the Bootlegger, the last of a row of eight at the picture's right edge, drew his bottle
  // back half out of the picture. A wind-up has only the room behind its figure.
  it("keeps a thrower's wind-up inside the picture at its edge, and draws it back as before with room", () => {
    for (const level of ["light", "lively"] as const) {
      for (const inside of [20, -30]) {
        const c = { uid: 1, id: "bootlegger", role: "elite", height: 360 };
        // Its back (0.3 of its height behind its feet without its painting) `inside` px inside the picture's right edge.
        const x = 1440 - inside - 0.3 * 360;
        const d = stage([{ ...c, x }], { how: "bottle", level });
        const r = rig(d, 1);
        d.actStart(1, 0);
        const lead = ACT_LEAD[r.weight];
        const back = (t: number) => {
          const s = look(d, 1, t);
          return s.x + 0.3 * 360 + Math.max(0, Math.tan(s.skew)) * 360 * 0.8;
        };
        for (let t = 0; t <= lead; t += 5) expect(back(t), `${level} ${inside} at ${t}`).toBeLessThanOrEqual(Math.max(1440, back(0)) + 0.5);
      }
    }
    // With room it draws back its whole way, as before.
    const d = stage([{ uid: 1, id: "bootlegger", role: "elite", height: 360, x: 1000 }], { how: "bottle" });
    d.actStart(1, 0);
    expect(Math.min(...[20, 40, 60, 80].map((t) => rig(d, 1).lunge.at(t)))).toBeLessThan(-20);
  });

  /** The last moment he is drawn back, before he comes at his man for the blow at `t`: a boss is seen on his way. */
  const coiled = (r: Rig, t: number): number => t - (r.weight === "boss" ? 150 : 40) - 1;

  it("winds up through the act's lead by class: drawn back, still moving, then the travel at the last", () => {
    for (const c of [CLASSES[1]!, CLASSES[2]!, CLASSES[3]!]) {
      const { d, r, t, slot } = blow(c);
      const back = COIL[r.weight].pull * own(r, 12);
      expect(look(d, c.uid, coiled(r, t)).x - slot, c.id).toBeCloseTo(back, 0);
      expect(look(d, c.uid, coiled(r, t)).pose, c.id).toBe("idle");
      // Never held still before the blow (defect 5: the Peacoat stood 230 ms drawn back): it creeps the last of the way.
      for (let u = 17; u < coiled(r, t); u += 17) expect(Math.abs(look(d, c.uid, u).x - look(d, c.uid, u - 17).x), `${c.id} ${u}`).toBeGreaterThan(0.05);
    }
    expect(blockTiming("enemyAct", { weight: "heavy", points: 6 }).lead).toBe(240);
    expect(blockTiming("enemyAct", { weight: "boss", points: 6 }).lead).toBe(300);
  });

  it("rises up, draws back and trembles before a heavy or a boss blow: more than a man, and never a pause", () => {
    for (const c of [CLASSES[2]!, CLASSES[3]!]) {
      const { d, r, t, slot } = blow(c);
      const top = look(d, c.uid, coiled(r, t));
      expect(top.x - slot, c.id).toBeGreaterThan(40);
      expect(r.feetY - top.y, c.id).toBeGreaterThan(12);
      expect(Math.abs(top.skew), c.id).toBeGreaterThan(6 * DEG);
      // Coiled at the top: it trembles until the travel.
      expect(r.shake?.amp ?? 0, c.id).toBeGreaterThan(1);
      expect(r.shake!.t0 + r.shake!.ms, c.id).toBeLessThanOrEqual(t);
    }
  });

  it("stands in its idle until its wind-up when the blow lands later than the act's lead, and travels in on it", () => {
    const d = stage([{ ...CLASSES[2]!, x: within(CLASSES[2]!) }]);
    const r = rig(d, 3);
    const slot = r.slot.final();
    // The Peacoat's case: a word before the swing puts the blow 334 ms into the act, not 240.
    d.blowAt = 334;
    d.actStart(3, 0);
    d.hit("augie", 4, 0, 3, 334, 300);
    expect(look(d, 3, 60).x).toBe(slot);
    expect(look(d, 3, 200).pose).toBe("idle");
    expect(look(d, 3, 334 - 41).x - slot).toBeCloseTo(COIL.heavy.pull * own(r, 12), 0);
    expect(slot - look(d, 3, 333).x).toBeGreaterThan(20);
    expect(slot - look(d, 3, 334).x).toBeCloseTo(reachOf(r), 0);
  });

  it("shoots from its slot: no lunge, a kick back and a flash at the gun's mouth", () => {
    const { d, t, slot } = blow({ uid: 1, id: "torpedo" }, { how: "gun" });
    for (let u = 0; u < 400; u += 10) expect(look(d, 1, u).x).toBeGreaterThanOrEqual(slot - 0.01);
    expect(look(d, 1, t).x - slot).toBeCloseTo(16, 0);
    expect(d.fx.some((f) => f.kind === "muzzle" && f.t0 === t)).toBe(true);
  });

  it("throws a bottle that lands on the cue", () => {
    const { d, t } = blow({ uid: 1, id: "bootlegger" }, { how: "bottle" });
    const bottle = d.fx.find((f) => f.kind === "bottle");
    expect(bottle).toMatchObject({ who: 1, to: "augie", t1: t });
  });

  it("shows a raise painting through the wind-up and chops down at contact; Dunne's raise is attack1 and his blow attack2", () => {
    const bull = blow({ uid: 1, id: "yard_bull" }, { how: "club" });
    expect(look(bull.d, 1, 10).pose).toBe("attack");
    // An enemy faces left: its chop leans 10 degrees toward Augie, to the left on screen.
    expect(look(bull.d, 1, bull.t).skew).toBeCloseTo(-10 * DEG, 3);
    const dunne = blow({ uid: 1, id: "dunne", role: "boss" }, { how: "club" });
    expect(look(dunne.d, 1, 10).pose).toBe("attack1");
    expect(look(dunne.d, 1, dunne.t).pose).toBe("attack2");
  });

  // The motion merge, 2026-12-08: Hale's Shadow wore Hale's raised gavel, so it was a raise painter; the trunk draws it
  // in its own figure (art top-up 4), whose first attack reaches out at full stretch. As a raise it showed that reach
  // through the wind-up, drawn back and leaning away. It blows as the Ragman does: its idle through the wind-up.
  it("winds Ashworth's Reflection up in its idle and shows its attack painting on the blow, as the Ragman", () => {
    for (const id of ["ashworths_reflection", "ragman"]) {
      const { d, r, t } = blow({ uid: 1, id, role: "boss" }, { how: "club" });
      expect(look(d, 1, coiled(r, t)).pose, id).toBe("idle");
      expect(look(d, 1, t).pose, id).toBe("attack1");
    }
  });

  // Regression (motion look, defect 4): Hale's act opened on a Bleeding tick, so his blow came 600 ms in; he showed his
  // raised gavel the whole 600 ms and the -5 drew no flinch. The tick now flinches him in his hurt painting, he stands in
  // his idle until his wind-up, and the raise shows for that alone.
  it("flinches a raise painter at a tick before its blow, then winds up and raises only for the blow", () => {
    // Act 2's Mayor Hale, in Hale's paintings (the hale kind went with Act 3's old boss, Her Mark 4c).
    const d = stage([{ uid: 1, id: "mayor_hale", role: "boss", x: within({ uid: 1, id: "mayor_hale", role: "boss" }) }], { how: "club" });
    const r = rig(d, 1);
    const slot = r.slot.final();
    d.blowAt = 700;
    d.actStart(1, 0);
    d.hp(1, "bleeding", 200, 100);
    expect(look(d, 1, 150).pose).toBe("hit");
    expect(Math.abs(look(d, 1, 150).skew)).toBeGreaterThan(2 * DEG);
    expect(look(d, 1, 300).pose).toBe("idle");
    expect(look(d, 1, 700 - RAISE_MS - 1).pose).toBe("idle");
    expect(look(d, 1, 700 - RAISE_MS).pose).toMatch(/^attack/);
    expect(look(d, 1, coiled(r, 700)).x - slot).toBeGreaterThan(30);
    d.hit("augie", 19, 2, 1, 700, 360);
    expect(slot - look(d, 1, 700).x).toBeCloseTo(reachOf(r), 0);
  });

  // Regression (the motion merge, 2026-12-08; paintings.spec on the trunk's frames): the Bookkeeper's Bleeding tick came
  // 150 ms before his blow, and he went from his hurt painting to a frame of idle to his contact, never raising. A wince
  // that leaves no time to stand at rest goes on into the raise.
  it("goes from a tick's wince straight into the raise when its blow follows close behind", () => {
    const d = stage([{ uid: 1, id: "yard_bull" }], { how: "club" });
    d.blowAt = 150;
    d.actStart(1, 0);
    d.hp(1, "bleeding", 20, 0);
    d.hit("augie", 12, 0, 1, 150, 300);
    expect(look(d, 1, 10).pose).toBe("hit");
    for (let u = 0; u < 150; u += 4) expect(look(d, 1, u).pose, String(u)).not.toBe("idle");
    expect(look(d, 1, 149).pose).toBe("attack");
  });

  it("strikes several times without going home, landing high and low by turns, the knock building 1, 1.5, 2", () => {
    const d = stage([{ uid: 1, id: "peacoat", role: "elite" }], { hits: 3 });
    d.actStart(1, 0);
    const lead = ACT_LEAD.heavy;
    const dur = 220 + stopOf(6, "heavy");
    const a = rig(d, "augie");
    const knocks: number[] = [];
    for (let i = 0; i < 3; i++) {
      d.hit("augie", 6, 0, 1, lead + i * dur, dur);
      knocks.push(a.knock.at(lead + i * dur));
    }
    expect(knocks[1]! / knocks[0]!).toBeCloseTo(1.5, 5);
    expect(knocks[2]! / knocks[0]!).toBeCloseTo(2, 5);
    const highs = d.fx.filter((f) => f.kind === "impact").map((f) => (f as { high: number }).high);
    expect(highs[1]).not.toBe(highs[2]);
    // Between blows the Peacoat never goes back to its slot, and Augie holds his hurt painting and gives ground, never
    // back toward his slot and never still (the paintings stage): one recovery, after the last.
    const slot = rig(d, 1).slot.final();
    for (let u = lead; u < lead + 2 * dur; u += 8) {
      expect(slot - look(d, 1, u).x).toBeGreaterThan(20);
      expect(look(d, "augie", u).pose, String(u)).toBe("hurt");
    }
    expect(a.knock.at(lead + dur - 1)).toBeGreaterThan(knocks[0]! * 1.15);
    for (let u = lead + stopOf(6, "heavy") + 17; u < lead + dur - 60; u += 17) expect(a.knock.at(u), String(u)).toBeGreaterThan(a.knock.at(u - 17) + 0.05);
    expect(a.knock.at(lead + 2 * dur + stopOf(6, "heavy") + CLASS.medium.recover + 20)).toBeLessThan(1);
  });

  it("jolts the stage toward a heavy blow and shakes it back, more at lively; a man's small blow none", () => {
    const heavy = blow(CLASSES[2]!);
    expect(heavy.d.punchAt(heavy.t)).toBeCloseTo(-CLASS.heavy.punch, 5);
    expect(heavy.d.punchDownAt(heavy.t)).toBeCloseTo(CLASS.heavy.punch / 2, 5);
    // It swings back past where it started before it settles, and is gone by 260 ms.
    let most = 0;
    for (let u = 0; u < 260; u += 10) most = Math.max(most, heavy.d.punchAt(heavy.t + u));
    expect(most).toBeGreaterThan(1);
    expect(heavy.d.punchAt(heavy.t + 260)).toBe(0);
    const lively = blow(CLASSES[2]!, { level: "lively" });
    expect(lively.d.punchAt(lively.t)).toBeCloseTo(-CLASS.heavy.punch * 1.8, 5);
    expect(blow(CLASSES[1]!, { amount: 12 }).d.punchAt(blow(CLASSES[1]!, { amount: 12 }).t)).toBeCloseTo(-4, 5);
    const man = blow(CLASSES[1]!, { amount: 7 });
    expect(man.d.punchAt(man.t)).toBe(0);
  });

  // Regression (motion look, defect 3): on a Jab Augie dashed about 190 px in 100 ms, then stood 170 ms in his idle
  // painting before the punch came. He now walks in until the blow's wind-up and is still moving when it lands.
  it("sends Augie at one enemy in two steps, winds him up from the plant, and walks him back after the blow at once", () => {
    const d = stage([{ uid: 1, id: "goon" }], { target: 1 });
    const t = 330;
    d.blowAt = t;
    d.playCard(7, 0);
    const a = rig(d, "augie");
    expect(a.approach).toBeGreaterThan(100);
    // Two steps: the feet leave the floor twice in the approach.
    const lifts = [20, 50, 80, 110, 140, 170, 200].map((u) => look(d, "augie", u).y - a.feetY);
    expect(Math.min(...lifts)).toBeLessThan(-2);
    // Never standing: from the press to the blow he moves every frame, drawn back at last and then on his way into it.
    for (let u = 17; u < t; u += 17) expect(Math.abs(look(d, "augie", u).x - look(d, "augie", u - 17).x) + Math.abs(look(d, "augie", u).skew - look(d, "augie", u - 17).skew) * 340, String(u)).toBeGreaterThan(0.3);
    expect(look(d, "augie", t - 41).x).toBeLessThan(a.slot.final() + a.approach - 18);
    expect(look(d, "augie", t - 1).x).toBeGreaterThan(a.slot.final() + a.approach);
    const dur = 220 + stopOf(6, "medium");
    d.hit(1, 6, 0, "augie", t, dur);
    expect(look(d, "augie", t).pose).toBe("boot");
    // Back home by the end of the walk back, with no standing at the target.
    expect(look(d, "augie", t + dur + 1).x).toBeLessThan(look(d, "augie", t + dur).x + 0.01);
    const back = walkMs(a.approach, 1440);
    expect(look(d, "augie", t + dur + back).x).toBeCloseTo(a.slot.final(), 3);
    // Regression (art top-up 5's stage, 2026-12-07): ui-v2's 200 ms back took him up to 150 px in a 60 Hz frame, gone
    // from the target in one picture and home in the next. He walks back at his walk's pace, in steps, in his walking
    // painting, and takes his step's pose as he arrives.
    let most = 0;
    for (let u = t + dur; u < t + dur + back; u += 1000 / 60) most = Math.max(most, Math.abs(look(d, "augie", u + 1000 / 60).x - look(d, "augie", u).x));
    expect(most).toBeLessThan((1.6 * a.approach) / (back / (1000 / 60)));
    expect(look(d, "augie", t + dur + back / 2).pose).toBe("idle");
    expect(Math.min(...[0.2, 0.4, 0.6, 0.8].map((k) => look(d, "augie", t + dur + back * k).y - a.feetY))).toBeLessThan(-1);
  });

  // Regression (art top-up 5's stage, 2026-12-07): figures on one floor line were drawn in the order they were placed,
  // so Augie walked behind Dunne to punch the Sandhog and a Goon lunging from the back of the row went behind the
  // Mugger: the move was hidden by the man it passed. The figure acting is drawn in front of its line.
  it("draws the figure acting in front of anyone on its floor line, never in front of one nearer the camera", () => {
    const d = stage([{ uid: 1, id: "goon" }, { uid: 2, id: "goon", x: 1100 }], { target: 2 });
    d.blowAt = 330;
    d.playCard(7, 0);
    expect(d.lampHolder()).toBe("augie");
    const ground = look(d, "augie", 200).ground;
    expect(ground).toBe(look(d, 1, 200).ground);
    expect(depthOf(ground, false, 590, true)).toBeGreaterThan(depthOf(ground, false, 590, false));
    expect(depthOf(ground, false, 590, true)).toBeLessThan(depthOf(ground + 1, false, 590, false));
    expect(depthOf(ground, true, 590, true)).toBeLessThan(depthOf(590, false, 590, false));
  });

  it("walks Augie back only after a play's last blow on the enemy he went to", () => {
    const d = stage([{ uid: 1, id: "goon" }], { target: 1 });
    d.blowAt = 330;
    d.playCard(7, 0);
    const dur = 220 + stopOf(4, "medium");
    d.hit(1, 4, 0, "augie", 330, dur);
    d.hit(1, 4, 0, "augie", 330 + dur, dur);
    const a = rig(d, "augie");
    // At the second blow he is still at the enemy, not bobbing off on the first blow's walk back.
    expect(a.walk!.t0).toBe(330 + 2 * dur);
    expect(look(d, "augie", 330 + dur).pose).toBe("boot");
  });
});

describe("a hit taken", () => {
  it("knocks and leans each class by its own size, holds through the pause, and recovers to rest", () => {
    for (const c of CLASSES) {
      const d = stage([c, { uid: 9, id: "goon", x: 1400 }]);
      const v = rig(d, c.uid);
      const hs = stopOf(12, "medium");
      d.hit(c.uid, 12, 0, 9, 500, 220 + hs);
      const want = CLASS[v.weight].knock;
      // Away from him who struck, who stands on their right.
      expect(-v.knock.at(500), c.id).toBeCloseTo(want, 3);
      expect(-v.knock.at(500 + hs - 1), c.id).toBeCloseTo(want, 3);
      expect(Math.abs(look(d, c.uid, 500).x - v.slot.final()), c.id).toBeGreaterThan(want - CLASS[v.weight].shake - 0.5);
      expect(Math.abs(v.knock.at(500 + hs + CLASS[v.weight].recover + 20)), c.id).toBeLessThan(1);
      expect(look(d, c.uid, 500).pose, c.id).toBe("hit");
      expect(look(d, c.uid, 500 + hs + CLASS[v.weight].hold - 1).pose, c.id).toBe("hit");
      expect(look(d, c.uid, 500 + hs + CLASS[v.weight].hold).pose, c.id).toBe("idle");
      expect(look(d, c.uid, 500).flash, c.id).toBe(true);
      expect(look(d, c.uid, 548).flash, c.id).toBe(false);
      expect(d.fx.some((f) => f.kind === "impact" && f.who === c.uid && f.t0 === 500), c.id).toBe(true);
    }
  });

  it("scales the knock by the damage and by the canvas: a man's whole knock at 1440, scaled at 1024 wide", () => {
    const k = CLASS.medium.knock;
    const wide = stage([{ uid: 9, id: "goon" }]);
    wide.hit("augie", 12, 0, 9, 500, 300);
    expect(rig(wide, "augie").knock.at(500)).toBeCloseTo(k, 3);
    const narrow = stage([{ uid: 9, id: "goon" }], { width: 1024 });
    narrow.hit("augie", 12, 0, 9, 500, 300);
    expect(rig(narrow, "augie").knock.at(500)).toBeCloseTo((k * 1024) / 1440, 1);
    const shake = rig(narrow, "augie").shake!;
    expect(shake.amp).toBeCloseTo((CLASS.medium.shake * 1024) / 1440, 3);
    const light = stage([{ uid: 9, id: "goon" }]);
    light.hit("augie", 2, 0, 9, 500, 300);
    expect(rig(light, "augie").knock.at(500)).toBeLessThan(k * 0.8);
  });

  // The motion look (2026-12-07): the commonest blow, a regular's 7 on Augie, knocked him 18 px at light against 24 at
  // the start, and lively added 1.3 times. Light now knocks further than the start and lively half as far again.
  it("knocks Augie further under a regular's blow than before the classes, and lively a real step further", () => {
    const light = stage([{ uid: 9, id: "mugger" }]);
    light.hit("augie", 7, 0, 9, 500, 300);
    const lively = stage([{ uid: 9, id: "mugger" }], { level: "lively" });
    lively.hit("augie", 7, 0, 9, 500, 300);
    const k = rig(light, "augie").knock.at(500);
    expect(k).toBeGreaterThan(28);
    expect(rig(lively, "augie").knock.at(500)).toBeCloseTo(k * 1.5, 3);
    expect(Math.abs(look(light, "augie", 500).skew)).toBeGreaterThan(4.5 * DEG);
    const star = light.fx.find((f) => f.kind === "impact") as { size: number; t1: number; t0: number };
    expect(star.size).toBeGreaterThan(24);
    expect(star.t1 - star.t0).toBeGreaterThanOrEqual(150);
  });

  // Regression (art top-up 5's stage, 2026-12-07): a 3% squash cut in on the change back to idle, to hide the pop, was
  // itself a 10 px drop of the head in one frame. The change is blended instead, with nothing cut in on top of it.
  it("comes back into idle with no squash cut in on the change", () => {
    const d = stage([{ uid: 9, id: "goon" }]);
    const hs = stopOf(7, "medium");
    d.hit("augie", 7, 0, 9, 500, 220 + hs);
    // As the Goon turns for home.
    const back = 500 + hs + 220;
    expect(Math.abs(rig(d, "augie").squash.at(back) - rig(d, "augie").squash.at(back - 1))).toBeLessThan(0.001);
    expect(look(d, "augie", back).from).toMatchObject({ pose: "hurt", left: 1 });
  });

  // Regression (motion look, defect 7): a painting cut back to rest jumped (Augie's head 30 px from hurt to idle in one
  // frame). The rest painting now starts leaned and stretched so its head is where the hurt painting's was, and comes
  // home over the blend, slow at both ends (art top-up 5's stage: the fast start moved a head 20 to 40 px in a frame), a
  // page that prunes every frame included; a cut into a hit stays a cut.
  it("brings a figure back into its rest painting from where the painting it left had its head", () => {
    const d = stage([{ uid: 9, id: "goon" }]);
    const hs = stopOf(7, "medium");
    d.hit("augie", 7, 0, 9, 500, 220 + hs);
    // As the Goon turns for home.
    const back = 500 + hs + 220;
    expect(look(d, "augie", 500).from).toBeNull();
    expect(look(d, "augie", back - 1).pose).toBe("hurt");
    expect(look(d, "augie", back)).toMatchObject({ pose: "idle", from: { pose: "hurt", left: 1 } });
    d.prune(back + 30);
    // Slow to start: a sixth of the way in, nearly all of it left; halfway, half.
    expect(look(d, "augie", back + BLEND.unknown / 6).from!.left).toBeGreaterThan(0.9);
    expect(look(d, "augie", back + BLEND.unknown / 2).from!.left).toBeCloseTo(0.5, 3);
    expect(look(d, "augie", back + BLEND.unknown).from).toBeNull();
    expect(look(d, "augie", back + 10, { level: "off" }).from).toBeNull();
    // As drawn: the hurt painting's head 30 px further back and 30 px lower than the idle's (both 340 px figures). On the
    // change the idle painting's head is drawn where the hurt painting's was, his own lean included.
    const idle: PoseArt = { ...ROW_ART, top: 0, bottom: 340, headLeft: 70, headRight: 110, feetX: 90 };
    const hurt: PoseArt = { ...idle, top: 30, headLeft: 40, headRight: 80 };
    const v = new ActorView();
    const inner = v as unknown as { arts: Map<string, PoseArt>; idle: PoseArt | null };
    inner.arts.set("idle", idle).set("hurt", hurt);
    inner.idle = idle;
    const s = look(d, "augie", back);
    expect(Math.abs(s.skew)).toBeGreaterThan(0.2 * DEG);
    const was = v.crown({ ...s, pose: "hurt", from: null }, rig(d, "augie"))!;
    const now = v.crown(s, rig(d, "augie"))!;
    expect(Math.hypot(now.x - was.x, now.y - was.y)).toBeLessThan(0.01);
    const at = (left: number) => v.returning({ ...s, from: { pose: "hurt", left, fall: false } }, idle, 1);
    expect(Math.abs(at(0).lean)).toBeLessThan(1e-12);
    expect(at(0).sy).toBe(1);
  });

  // Regression (art top-up 5's stage, 2026-12-07): an act's end cut its attacker to rest again 80 ms after its blow's
  // return to rest began, and the return started over from rest: its head jumped the rest of the way in one frame.
  it("lets an attacker's return to rest run on through its act's end", () => {
    const d = stage([{ uid: 9, id: "goon" }]);
    d.actStart(9, 0);
    const t = ACT_LEAD.medium;
    const dur = 220 + stopOf(7, "medium");
    d.hit("augie", 7, 0, 9, t, dur);
    d.actEnd(9, t + dur);
    expect(look(d, 9, t + dur)).toMatchObject({ pose: "idle", from: { pose: "attack", left: 1 } });
    let was = 1;
    for (let u = t + dur + 10; u < t + dur + BLEND.unknown; u += 10) {
      const left = look(d, 9, u).from?.left ?? 0;
      expect(left, String(u - t - dur)).toBeGreaterThan(0);
      expect(left, String(u - t - dur)).toBeLessThan(was);
      was = left;
    }
    expect(look(d, 9, t + dur + BLEND.unknown).from).toBeNull();
  });

  it("braces into a blow Block stops whole: no hurt painting, no flash, a small knock, a guard mark, the attacker bounced off", () => {
    const d = stage([{ uid: 9, id: "goon" }]);
    d.actStart(9, 0);
    d.hit("augie", 7, 7, 9, 100, 300);
    const a = rig(d, "augie");
    expect(look(d, "augie", 100).pose).toBe("idle");
    expect(look(d, "augie", 100).flash).toBe(false);
    // With no guard painting (this test's Augie has none) the brace is firm: twice the knock and squash, a lean into it.
    expect(a.squash.at(100)).toBeCloseTo(0.1, 4);
    expect(a.knock.at(100)).toBeCloseTo(2 * CLASS.medium.blocked, 3);
    // The join's look (defect 8): an enemy has no guard painting, and the Peacoat stood in his idle under "-12 · BLOCKED
    // 12", knocked 6 px. A heavy's brace is now 12 px and leans 4 degrees into the blow.
    const sal = stage([{ uid: 3, id: "big_sal", role: "elite", height: 388 }], { target: 3 });
    sal.hit(3, 12, 12, "augie", 100, 300);
    expect(rig(sal, 3).knock.at(100)).toBeCloseTo(2 * CLASS.heavy.blocked, 3);
    expect(rig(sal, 3).tilt.at(100)).toBeCloseTo(4 * DEG, 4);
    expect(d.fx.some((f) => f.kind === "guard")).toBe(true);
    expect(d.fx.some((f) => f.kind === "impact")).toBe(false);
    const open = stage([{ uid: 9, id: "goon" }]);
    open.actStart(9, 0);
    open.hit("augie", 7, 0, 9, 100, 300);
    const slot = rig(d, 9).slot.final();
    // Repelled: back further and sooner than from a blow that landed.
    expect(slot - look(d, 9, 160).x).toBeLessThan(slot - look(open, 9, 160).x);
  });

  it("flinches at a Bleeding tick on its number: its hurt painting a moment, a lean forward, a squash and a step back", () => {
    const d = stage([{ uid: 1, id: "goon" }]);
    d.hp(1, "bleeding", 5, 500);
    const r = rig(d, 1);
    expect(r.tilt.at(500)).toBe(0);
    expect(r.tilt.at(501)).toBeGreaterThan(0);
    expect(r.tilt.at(590)).toBeCloseTo(4 * DEG, 3);
    expect(r.knock.at(590)).toBeCloseTo(8, 3);
    expect(look(d, 1, 500).pose).toBe("hit");
    expect(look(d, 1, 640).pose).toBe("idle");
    expect(look(d, 1, 550).flash).toBe(false);
    const lively = stage([{ uid: 1, id: "goon" }], { level: "lively" });
    lively.hp(1, "bleeding", 5, 500);
    expect(look(lively, 1, 650).pose).toBe("hit");
  });

  it("makes a killing blow bigger, then crumples, inks, drains and raises dust; a boss and the last man of a fight stay lying as the light goes off them", () => {
    const d = stage([{ uid: 1, id: "goon" }, { uid: 9, id: "goon", x: 1400 }]);
    d.hit(1, 12, 0, 9, 500, 300);
    d.hp(1, "damage", 0, 500);
    expect(-rig(d, 1).knock.at(500)).toBeCloseTo(CLASS.medium.knock * 1.5, 3);
    expect(d.fx.find((f) => f.kind === "impact")).toMatchObject({ kill: true });
    d.defeat(1, "killed", 1000);
    const r = rig(d, 1);
    expect(r.squash.at(1280)).toBeCloseTo(0.12, 3);
    expect(look(d, 1, 1099).ink).toBe(false);
    expect(look(d, 1, 1100).ink).toBe(true);
    expect(r.drain.at(1400)).toBe(1);
    expect(d.fx.some((f) => f.kind === "dust" && f.who === 1 && f.t0 === 1160)).toBe(true);
    const b = stage([{ uid: 4, id: "ragman", role: "boss" }]);
    b.defeat(4, "killed", 1000, false, true);
    // He is beaten and hangs a moment before he goes down.
    expect(look(b, 4, 1300).pose).toBe("hit");
    expect(look(b, 4, 1000 + BOSS_LANDS_MS).pose).toBe("defeat");
    expect(look(b, 4, 3000)).toMatchObject({ pose: "defeat", ink: false, drain: 0 });
    expect(rig(b, 4).value.at(1000 + BOSS_LANDS_MS)).toBe(1);
    expect(rig(b, 4).value.at(3000)).toBeLessThan(0.5);
    // Where the fight goes on he lies there all the same, and is as dark as the last man once it ends.
    const c = stage([{ uid: 4, id: "ragman", role: "boss" }]);
    c.defeat(4, "killed", 1000);
    c.prune(60_000);
    expect(look(c, 4, 60_000)).toMatchObject({ pose: "defeat", alpha: 1 });
    expect(c.moving(60_000)).toBe(false);
    c.encounterEnded("victory", 60_000);
    expect(rig(c, 4).value.at(62_000)).toBe(rig(b, 4).value.at(3000));
  });

  it("tells a buff, a brace, a stagger and a tremble apart", () => {
    const d = stage([1, 2, 3, 4].map((uid) => ({ uid, id: "goon" })));
    d.status(1, "grit", 1, 0);
    d.block(2, 5, 120);
    d.status(3, "exposed", 1, 0);
    d.status(4, "shaken", 1, 0);
    const at = 240;
    // The buff stretches up and lifts; Block braces down; Exposed staggers back; Shaken trembles in place.
    expect(rig(d, 1).squash.at(at)).toBeLessThan(-0.03);
    expect(rig(d, 1).lift.at(at)).toBeLessThan(-3);
    expect(rig(d, 2).squash.at(210)).toBeCloseTo(0.04, 3);
    expect(rig(d, 2).lift.at(210)).toBeCloseTo(4, 3);
    expect(rig(d, 3).knock.at(180)).toBeCloseTo(10, 3);
    expect(rig(d, 3).tilt.at(180)).toBeCloseTo(-3 * DEG, 3);
    // Exposed's stagger lasts 280 ms, Shaken's tremble 420.
    expect(rig(d, 3).knock.at(120 + 270)).toBeGreaterThan(0);
    expect(rig(d, 3).knock.at(120 + 290)).toBe(0);
    const s4 = rig(d, 4).shake!;
    expect(s4.ms).toBe(420);
    expect(s4.amp).toBeCloseTo(2, 5);
  });

  // Regressions: off the Jungle's viaduct a Yard Bull walked down through the air into the row; before that he was there in under
  // 200 ms, his way timed by its sideways part alone; and then he dropped with his shadow on the wall behind him, as large as
  // he was near (a film of a whole run, 2026-12-24).
  it("has one who comes in from up high crouch there and jump once, over the spot he lands on, and walk in from it", () => {
    const d = new Director(env());
    const high = { key: "w:0:0", wave: 0, id: "ragpicker", role: "minion", name: "Ragpicker", cast: null, feet: { x: 1250, y: 250 }, height: 110, due: true, clip: null, face: null };
    d.place({ ...scene([]), waiting: [high] }, 0);
    d.waveIn(0, 100);
    d.arrive(1, null, 100);
    d.place(scene([{ uid: 1, id: "ragpicker", x: 1000 }]), 100);
    const r = rig(d, 1);
    expect(look(d, 1, 100)).toMatchObject({ x: 1250, crouch: 1 });
    expect(look(d, 1, 100).y).toBeCloseTo(250, 0);
    const lands = 100 + 240;
    // His shadow is on the floor from the first moment, and never larger than he stands there.
    for (let t = 100; t <= lands; t += 20) expect(look(d, 1, t).ground, `at ${t}`).toBe(r.feetY);
    for (let t = 100; t <= lands; t += 20) expect(r.grow.at(t)).toBeLessThanOrEqual(1);
    expect(look(d, 1, lands).y).toBeCloseTo(r.feetY, 0);
    // He sets off when he has landed, not before: nobody walks on air.
    expect(Math.abs(r.slot.at(lands) - 1250)).toBeLessThan(80);
    expect(r.walk!.t0).toBeGreaterThanOrEqual(lands);
    expect(r.walk!.t1 - r.walk!.t0).toBeCloseTo(walkMs(r.slot.at(lands) - 1000, 1440), 3);
    expect(d.foot(1, r.walk!.t1 - 1)).toMatchObject({ comes: true });
    expect(d.foot(1, r.walk!.t1)).toEqual({ off: 0, comes: false, light: 1 });
    // The dark he waited in goes off him as he jumps.
    expect(look(d, 1, 100).value).toBeLessThan(0.3);
    expect(look(d, 1, lands).value).toBe(1);
  });

  it("has one who comes from far back in the room walk forward out of the dark, his feet on the floor all the way", () => {
    const d = new Director(env());
    d.place(scene([]), 0);
    d.arrive(1, { x: 0.8, lift: 0.35, comes: { how: "walks" } }, 100);
    d.place(scene([{ uid: 1, id: "yard_bull", x: 1000 }]), 100);
    const r = rig(d, 1);
    const [first, last] = [look(d, 1, 100), look(d, 1, r.walk!.t1)];
    expect(first.value).toBeLessThan(0.3);
    expect(last).toMatchObject({ x: 1000, value: 1, crouch: 0 });
    let from = first;
    for (let t = 120; t <= r.walk!.t1; t += 20) {
      const to = look(d, 1, t);
      expect(r.lift.at(t)).toBe(0);
      expect(to.ground).toBeGreaterThanOrEqual(from.ground);
      expect(to.value).toBeGreaterThanOrEqual(from.value);
      from = to;
    }
  });

  // Regression (a film of a whole run, 2026-12-24): men who were run off slid out as shapes of blue paper, still facing you.
  it("has one who is run off turn round and run out in his own colours, or back through the door he came by", () => {
    const d = new Director(env());
    d.place(scene([{ uid: 1, id: "pickpocket", x: 900 }]), 0);
    d.defeat(1, "fled", 1000);
    const r = rig(d, 1);
    const gone = r.leaveAt!;
    expect(look(d, 1, 1000).mirrored).toBe(false);
    let [x, yaw] = [900, 0];
    for (let t = 1000; t < gone; t += 1000 / 60) {
      const s = look(d, 1, t);
      expect(s).toMatchObject({ ink: false, drain: 0, value: 1, alpha: 1 });
      expect(s.x).toBeGreaterThanOrEqual(x - 1);
      expect(Math.abs(s.yaw! - yaw), "he turns, he is not turned").toBeLessThan(0.7);
      [x, yaw] = [s.x, s.yaw!];
    }
    expect(look(d, 1, 1200)).toMatchObject({ mirrored: true, yaw: 0, stride: { runs: true } });
    expect(x).toBeGreaterThan(1440);
    // His bar goes out as he turns.
    expect(d.foot(1, 1000)!.light).toBe(1);
    expect(d.foot(1, 1300)!.light).toBe(0);

    const inBy = new Director(env());
    inBy.place(scene([]), 0);
    inBy.arrive(2, { x: 0.97, lift: 0.12 }, 100);
    inBy.place(scene([{ uid: 2, id: "goon", x: 900 }]), 100);
    inBy.defeat(2, "fled", 2000);
    const out = look(inBy, 2, rig(inBy, 2).leaveAt!);
    expect(out.x).toBeLessThan(1440);
    expect(out.y).toBeLessThan(rig(inBy, 2).feetY - 20);
    expect(out.alpha).toBe(0);
  });

  it("closes the row on foot when the light has gone off the one who fell, and says how far each still has to go", () => {
    const d = new Director(env());
    const [a, b] = [{ uid: 1, id: "ragpicker", x: 900 }, { uid: 2, id: "yard_bull", x: 1100 }];
    d.place(scene([a, b]), 0);
    d.defeat(1, "killed", 1000);
    d.place(scene([{ ...b, x: 950 }]), 1000);
    const gone = rig(d, 1).leaveAt!;
    expect(d.foot(1, 1000)!.light).toBe(1);
    expect(d.foot(1, gone)!.light).toBeCloseTo(0, 3);
    expect(d.foot(2, 1000)!.off).toBe(150);
    expect(d.foot(2, gone)!.off).toBe(150);
    expect(d.foot(2, rig(d, 2).walk!.t1)!.off).toBe(0);
  });

  it("puts out the bar of one who stays lying with his light, though his body stays", () => {
    const d = new Director({ ...env(), painted: () => true });
    d.place(scene([{ uid: 1, id: "goon", x: 900 }]), 0);
    d.defeat(1, "killed", 1000, false, true);
    expect(d.foot(1, 1000)!.light).toBe(1);
    expect(d.foot(1, 600 + 1000)?.light ?? 0).toBeCloseTo(0, 3);
    expect(d.foot(1, 2100)).toBeNull();
    expect(look(d, 1, 2100).alpha).toBe(1);
  });

  it("walks each class in with its own stride and lands it with a settle", () => {
    for (const c of CLASSES) {
      const d = new Director(env());
      d.place(scene([]), 0);
      d.arrive(c.uid, null, 100);
      d.place(scene([c]), 100);
      const r = rig(d, c.uid);
      // A rat scurries at its bob's pace; the rest stride (director.ts `STRIDE`), each landing with a squash.
      const each = c.w === "small" ? CLASS.small.bob.period : STRIDE.ms;
      const steps = Math.max(1, Math.round(beat.walk / each));
      expect(r.walk, c.id).toMatchObject({ period: beat.walk / steps, amp: STRIDE.bob[c.w] });
      expect(r.walk!.squash, c.id).toBeGreaterThan(0);
      const land = r.walk!.t1;
      expect(r.squash.at(land), c.id).toBeCloseTo(0.04, 3);
      expect(r.squash.at(land + 220), c.id).toBeCloseTo(0, 3);
    }
  });
});

/** A test art box for a figure: 180 px wide at 340 px tall, its feet in the middle, so a row of six at 127 px apart must shrink. */
const ROW_ART: PoseArt = { texture: Texture.WHITE, top: 0, bottom: 340, left: 0, right: 180, feetX: 90, headLeft: 60, headRight: 120, ends: { left: 170, right: 170 }, width: 180, height: 340, mask: null, placed: null, poseScale: 1, status: "real" };

/** The row's fit as app.ts reads it each frame: every figure in the row by its view, fitted, and eased by the director. */
function rowReader(d: Director): (t: number) => { readonly end: number; readonly k: number } {
  const views = new Map<Who, ActorView>();
  return (t) => {
    const row = [];
    for (const r of d.rigs.values()) {
      if (!inRow(r)) continue;
      let v = views.get(r.who);
      if (v === undefined) {
        v = new ActorView();
        (v as unknown as { idle: PoseArt }).idle = ROW_ART;
        views.set(r.who, v);
      }
      const f = v.rowFigure(r);
      if (f !== null) row.push(f);
    }
    const end = rowFit(row);
    return { end, k: d.fitRow(end, t) };
  };
}

describe("defects", () => {
  // Regression (notes/motion-design.md defect 1, BRIEF 5.13 "awkwardly pops in"): Big Sal walked from behind his desk to
  // his slot through the Goon, the row fit read both at one x, and the whole row shrank to 5% and back over 200 ms.
  it("never shrinks the row for an arrival walking through it", () => {
    const d = stage([{ uid: 1, id: "goon", x: 893 }]);
    const read = rowReader(d);
    const start = read(0).k;
    d.arrive(2, { x: 0.3, lift: 0 } as never, 0);
    d.place(scene([{ uid: 1, id: "goon", x: 893 }, { uid: 2, id: "big_sal", role: "elite", x: 1109, height: 388 }]), 0);
    const sal = rig(d, 2);
    expect(sal.walk).not.toBeNull();
    const ks: number[] = [];
    for (let t = 0; t <= sal.walk!.t1 + 400; t += 16) ks.push(read(t).k);
    const end = ks[ks.length - 1]!;
    for (const k of ks) expect(k).toBeGreaterThanOrEqual(Math.min(start, end) - 1e-9);
  });

  // Regression (motion look, defects 1 and 10): a wave of three walked in from behind Augie across the row while the
  // three already there slid left to make room. Every enemy shrank to 17 px, swelled back and shrank again for 1.7 s,
  // the intents fell to the floor line and climbed back, and the row kept creeping for seconds after input opened. The
  // fit now reads where the row ends, the drawn scale eases to it once, and the page is told the end alone.
  it("shrinks the row once, smoothly, when a wave walks in across it, and tells the page only where it ends", () => {
    const three: Cast[] = [{ uid: 1, id: "mugger", x: 760 }, { uid: 2, id: "pickpocket", x: 960 }, { uid: 3, id: "goon", x: 1160 }];
    const waiting = [0, 1, 2].map((i) => ({ key: `w:1:${i}`, wave: 1, id: "goon", role: "minion", name: "Goon", cast: null, feet: { x: 120 + 80 * i, y: 560 }, height: 220, due: true, clip: null, face: null }));
    const d = new Director(env());
    d.place({ ...scene(three), waiting }, 0);
    const read = rowReader(d);
    const start = read(0);
    expect(start.k).toBe(1);
    // The enemy turn ends: the wave comes in, its three walk to the row's right end, the three there slide left.
    const t0 = 1000;
    d.waveIn(1, t0);
    for (const uid of [4, 5, 6]) d.arrive(uid, null, t0);
    const xs = [0.48, 0.568, 0.656, 0.744, 0.832, 0.92].map((u) => u * 1440);
    d.place({ ...scene([1, 2, 3, 4, 5, 6].map((uid, i) => ({ uid, id: "goon", x: xs[i]! }))), waiting }, t0);
    expect(rig(d, 4).walk).not.toBeNull();
    const told = new Set<number>();
    const ks: number[] = [];
    for (let t = t0; t <= t0 + 2000; t += 16) {
      const r = read(t);
      told.add(r.end);
      ks.push(r.k);
    }
    const end = ks[ks.length - 1]!;
    expect(end).toBeLessThan(0.95);
    // Never under where it ends, never shrinking and swelling: one move from the start to the end.
    for (let i = 0; i < ks.length; i++) {
      expect(ks[i], String(t0 + 16 * i)).toBeGreaterThanOrEqual(end - 1e-9);
      if (i > 0) expect(ks[i]!, String(t0 + 16 * i)).toBeLessThanOrEqual(ks[i - 1]! + 1e-9);
    }
    // At its end within the slide's length, and the page told one scale for the whole walk.
    expect(ks[Math.ceil(beat.slide / 16) + 1]).toBeCloseTo(end, 6);
    expect([...told]).toEqual([end]);
  });

  // Regression (motion look, defect 10): after a wave walked in, the page's scale for the row flipped between 0.86 and
  // 0.87 several times a frame (the page lays the row out for the scale it reads, which moves the slots the scale is
  // fitted at), and every flip restarted each figure's eased slide, so the row crept on for 20 s after input opened.
  it("lets a fit on a hundredth's edge settle the page once, and a row laid out again by a hair arrive on time", () => {
    const fit = stageFit({});
    let told = 0;
    fit.subscribe(() => told++);
    for (let i = 0; i < 40; i++) fit.set(i % 2 === 0 ? 0.8649 : 0.8664);
    expect(told).toBe(1);
    fit.set(0.84);
    expect(told).toBe(2);
    const d = stage([{ uid: 1, id: "goon", x: 900 }]);
    d.place(scene([{ uid: 1, id: "goon", x: 760 }]), 1000);
    for (let t = 1000; t < 1000 + beat.slide + 40; t += 16) d.place(scene([{ uid: 1, id: "goon", x: Math.floor(t / 16) % 2 === 0 ? 760 : 761 }]), t);
    expect(Math.abs(look(d, 1, 1000 + beat.slide + 40).x - 760.5)).toBeLessThan(1);
  });

  // Regression (motion look, defect 9): the cellar's rats bit one after another and Augie cut between his hurt and idle
  // paintings every 400 ms. A blow on him that follows soon after another holds his hurt painting through to it.
  it("holds Augie's hurt painting from one rat's bite to the next in the cellar's enemy turn", () => {
    const m = mount();
    m.store.load(referenceSession("v2-cellar"));
    m.run(400);
    endTurnEmpty(m);
    m.settle();
    const bites = m.cues.filter((c) => c.d.cue.t === "event" && c.d.cue.event.e === "hit" && c.d.cue.event.target.unit === "player" && c.d.cue.event.amount > c.d.cue.event.absorbed).map((c) => c.t);
    expect(bites.length).toBeGreaterThanOrEqual(2);
    let held = 0;
    for (let i = 1; i < bites.length; i++) {
      if (bites[i]! - bites[i - 1]! > 100 + CLASS.medium.hold + HOLD_GAP) continue;
      held++;
      for (let u = bites[i - 1]!; u < bites[i]!; u += 8) expect(m.look("augie", u)!.pose, String(u)).toBe("hurt");
    }
    expect(held).toBeGreaterThanOrEqual(1);
  });

  // Regression (the motion merge, 2026-12-08; paintings.spec on the trunk's frames): the stage read an act's attack off the
  // intent the screen shows, so under the Smoked Glasses (a boss relic: every intent hidden, V34f) each enemy's blow came
  // with no wind-up, no raise and no contact painting. The act's own hits on the timeline say it strikes.
  it("winds an enemy's blow up as before when the Smoked Glasses hide its intent", () => {
    const play = (glasses: boolean) => {
      const m = mount();
      const s = referenceState("v2-sal");
      const state = glasses ? { ...s, run: { ...s.run, relics: [...s.run.relics, "smoked_glasses" as RelicId] } } : s;
      m.store.load(new Session(referenceGame("v2-sal"), state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
      m.run(400);
      const o = m.store.getSnapshot().obs!;
      if (o.screen.view !== "encounter") throw new Error("not in a fight");
      expect(o.screen.enemies.every((e) => e.intent === null)).toBe(glasses);
      endTurnEmpty(m);
      m.settle();
      const act = m.cues.find((c) => c.d.cue.t === "block" && c.d.cue.block === "enemyAct" && c.d.cue.edge === "start")!.t;
      const blow = m.cues.find((c) => c.d.cue.t === "event" && c.d.cue.event.e === "hit" && c.d.cue.event.target.unit === "player")!.t;
      const uids = [...m.driver()!.director.rigs.keys()].filter((w) => w !== "augie");
      return { m, act, blow, uids };
    };
    const shown = play(false);
    const hidden = play(true);
    expect(hidden.blow - hidden.act).toBe(shown.blow - shown.act);
    let moved = 0;
    for (const uid of shown.uids)
      for (let u = 0; u <= shown.blow - shown.act; u += 8) {
        const a = shown.m.look(uid, shown.act + u)!;
        const b = hidden.m.look(uid, hidden.act + u)!;
        expect([b.x, b.y, b.pose], `${uid} ${u}`).toEqual([a.x, a.y, a.pose]);
        if (a.x !== shown.m.look(uid, shown.act)!.x) moved++;
      }
    expect(moved).toBeGreaterThan(5);
  });

  // Regression (motion look, defect 3) through the real store: the play's first blow, read off the timeline, ends Augie's
  // approach and wind-up, so he never stands at the enemy before a Jab lands.
  it("moves Augie every frame from a Jab's press to its blow in a real play", () => {
    const m = mount();
    m.store.load(referenceSession("v2-sal"));
    m.run(400);
    const o = m.store.getSnapshot().obs!;
    if (o.screen.view !== "encounter") throw new Error("not in a fight");
    const jab = o.screen.hand.find((h) => h.card === "jab")!;
    const play = o.legal.find((l) => l.action.t === "play" && l.action.card === jab.uid && (l.action as { target: number | null }).target !== null)!;
    expect(m.store.press(play.key)).toBeNull();
    m.settle();
    const t0 = m.cues.find((c) => c.d.cue.t === "block" && c.d.cue.block === "play" && c.d.cue.edge === "start")!.t;
    const t1 = m.cues.find((c) => c.d.cue.t === "event" && c.d.cue.event.e === "hit")!.t;
    expect(t1 - t0).toBeGreaterThan(150);
    for (let u = t0 + 17; u < t1; u += 17) {
      const a = m.look("augie", u)!;
      const b = m.look("augie", u - 17)!;
      expect(Math.abs(a.x - b.x) + Math.abs(a.skew - b.skew) * 340, String(u - t0)).toBeGreaterThan(0.3);
    }
    expect(m.look("augie", t1)!.pose).toBe("boot");
  });

  // Regression (the paintings stage's captures, notes/motion-tools/anim/flow.py): a Goon whose blow Block stopped stood
  // 200 ms at the end of its recoil before going home, Augie stood 100 ms at the enemy after a Haymaker, and Augie stood
  // 200 ms still in his hurt painting between the boss's men's blows. Each now moves on every frame until it goes on.
  it("never stands an attacker at the end of its recoil, nor a victim held for the next blow", () => {
    const moving = (d: Director, who: Who, from: number, to: number) => {
      for (let u = from + 17; u < to; u += 17) expect(Math.abs(look(d, who, u).x - look(d, who, u - 17).x), `${String(who)} ${u}`).toBeGreaterThan(0.1);
    };
    const blocked = stage([{ uid: 9, id: "goon" }]);
    blocked.actStart(9, 0);
    const hs = stopOf(7, "medium", { whole: true });
    blocked.hit("augie", 7, 7, 9, 100, 220 + stopOf(7, "medium"));
    moving(blocked, 9, 100 + hs, 100 + 220 + stopOf(7, "medium") - 20);
    const open = stage([{ uid: 9, id: "goon" }]);
    open.actStart(9, 0);
    open.hit("augie", 7, 0, 9, 100, 302);
    moving(open, 9, 100 + stopOf(7, "medium") + 40, 100 + 302 - 20);
    const held = stage([{ uid: 9, id: "goon" }, { uid: 8, id: "goon", x: 1200 }]);
    held.nextOn = 100 + 530;
    held.hit("augie", 6, 0, 9, 100, 300);
    expect(look(held, "augie", 100 + 529).pose).toBe("hurt");
    moving(held, "augie", 100 + stopOf(6, "medium"), 100 + 530 - 60);
  });

  // Regression (the paintings stage's captures): at a step whose pose is not his idle (Sweet Talk's lips), Augie cut
  // to his idle painting to walk to a Gumshoe's blow, a 47 px jump of his head in one frame. He comes into it from there.
  it("brings Augie into his idle painting from his step's pose when he walks to a blow", () => {
    const d = new Director(env("fist", 1));
    d.place({ ...scene([{ uid: 1, id: "goon" }]), augie: { feet: { x: 400, y: 590 }, height: 340, pose: "lips" } }, 0);
    d.blowAt = 330;
    d.playCard(7, 0);
    expect(look(d, "augie", 0)).toMatchObject({ pose: "idle", from: { pose: "lips", left: 1 } });
    expect(look(d, "augie", RETURN_MS).from).toBeNull();
  });

  it("clears every move, mark, punch and pause on a skip, and the idle carries on without a jump", () => {
    const d = stage([CLASSES[2]!, { uid: 1, id: "goon" }]);
    d.actStart(3, 0);
    d.hit("augie", 12, 0, 3, 180, 360);
    d.defeat(1, "killed", 200);
    d.arrive(5, null, 150);
    d.place(scene([CLASSES[2]!, { uid: 5, id: "goon" }]), 150);
    d.snap();
    for (const [who, r] of d.rigs) {
      const s = look(d, who, 250);
      expect(s.x, String(who)).toBe(r.slot.final());
      expect(s.y, String(who)).toBe(r.feetY);
      expect(s.skew, String(who)).toBe(0);
      expect(s.sx * s.sy, String(who)).toBe(1);
    }
    expect(d.fx.filter((f) => f.kind !== "iris")).toEqual([]);
    expect(d.punchAt(185)).toBe(0);
    expect(d.pausedAt(185)).toBe(false);
    expect(d.moving(250)).toBe(false);
    const before = look(d, "augie", 250, { now: 5000, idles: true });
    const after = look(d, "augie", 250, { now: 5016, idles: true });
    expect(Math.abs((after.body!.rise - before.body!.rise) * 340)).toBeLessThan(0.5);
  });
});

describe("the off level", () => {
  it("moves nothing: every sample of every move is the rest, only paintings and ink cut", () => {
    const d = stage([CLASSES[2]!, { uid: 1, id: "goon" }]);
    d.reduced = true;
    d.actStart(3, 0);
    d.hit("augie", 12, 0, 3, 180, 360);
    d.status(1, "exposed", 1, 0);
    d.hp(1, "bleeding", 3, 50);
    d.defeat(1, "killed", 400);
    for (const [who, r] of d.rigs)
      for (let t = 0; t < 900; t += 16) {
        const s = look(d, who, t, { level: "off", now: t, idles: true });
        expect(s.x).toBe(r.slot.final());
        expect(s.y).toBe(r.feetY);
        expect(s.skew + s.rotation).toBe(0);
        expect(s.sx * s.sy).toBe(1);
        expect(s.body).toBeNull();
      }
    expect(d.fx.filter((f) => f.kind !== "stamp" && f.kind !== "drip")).toEqual([]);
    expect(d.punchAt(180)).toBe(0);
  });
});

describe("the beats", () => {
  const ctx = { prev: null, afterHit: false, within: [] as const };
  const inAct = (w: Weight | null) => ({ prev: null, afterHit: false, within: ["enemyTurn", "enemyAct"] as const, actor: 7 as never, weight: () => w });
  it("stop longer the harder the blow, longest for the one that ends the fight or fells Augie", () => {
    const hit = (amount: number, w: Weight | null, blow?: Blow, absorbed = 0) => eventTiming({ e: "hit", target: { unit: "player" }, amount, absorbed } as never, { ...inAct(w), blow });
    expect([1, 6, 9, 14].map((n) => hit(n, "medium").gap - 220)).toEqual([80, 80, 94, 100]);
    expect([15, 39, 40].map((n) => hit(n, "medium").gap - 220)).toEqual([130, 140, 200]);
    expect([3, 30].map((n) => hit(n, "heavy").gap - 220)).toEqual([120, 140]);
    expect(hit(3, "boss").gap - 220).toBe(140);
    // One Block takes whole is shorter, and never no stop at all.
    expect(hit(9, "medium", undefined, 9).gap - 220).toBe(80);
    // A blow that fells holds for its stop alone: the fall runs on under the next deed.
    const fells = (f: "foe" | "last" | "augie") => hit(6, "medium", { fells: f, by: "you", nth: 0, of: 1 }).gap;
    expect([fells("foe"), fells("last"), fells("augie")]).toEqual([120, 200, 220]);
  });

  it("jolts the picture more the harder the blow, and says what it took as large as it was", () => {
    expect([6, 12, 15, 40, 70].map((n) => joltOf(n, "medium"))).toEqual([0, 4, 8, 16, 16]);
    expect(joltOf(6, "boss")).toBe(10);
    expect([6, 70].map((n) => lossSize(n))).toEqual([43, 110]);
    // His own is a third larger.
    expect(lossSize(4, true) / lossSize(4)).toBeCloseTo(1.35);
  });

  it("close up a row of blows, each sooner than the one before, down to half, and leave the last its whole window", () => {
    const row = Array.from({ length: 7 }, (_, nth) => eventTiming({ e: "hit", target: { unit: "player" }, amount: 6, absorbed: 0 } as never, { ...inAct("medium"), blow: { fells: null, by: "actor", nth, of: 7 } }).gap);
    expect(row[0]).toBe(300);
    expect(row[1]).toBeCloseTo(255, 5);
    expect(row[5]).toBe(150);
    expect(row[6]).toBe(300);
  });

  it("wind up by class and by how hard the blow is; an act with nothing in it takes no time", () => {
    const lead = (weight: Weight | null, points: number | null) => blockTiming("enemyAct", { weight, points }).lead;
    expect([lead(null, 6), lead("small", 3), lead("medium", 6), lead("medium", 15), lead("heavy", 6), lead("boss", 6)]).toEqual([160, 160, 160, 240, 240, 300]);
    expect(blockTiming("enemyAct", null)).toMatchObject({ lead: 0, tail: 0, min: 0 });
  });
});

describe("the beats at off", () => {
  // Regression (motion look, defect 6): with motion off, elite and boss turns still ran 133 ms longer than before (held
  // clock: 4400 to 4533 ms, 4300 to 4433), a wind-up no one could see. The named beats run only when the stage moves.
  it("times a boss's turn and an elite's like any man's when motion is off", () => {
    for (const ref of ["v2-boss", "v2-elite"] as const) {
      const total = (motion: "reduced" | "full", classless = false): number => {
        const { store } = testStore();
        store.setSettings({ speed: "normal", motion });
        if (classless) {
          const play = store.timeline.play.bind(store.timeline);
          store.timeline.play = ({ weight: _, ...r }) => play(r);
        }
        store.load(referenceSession(ref));
        expect(store.press(store.endTurnKey()!)).toBeNull();
        return store.timeline.progress().total;
      };
      expect(total("reduced"), ref).toBe(total("full", true));
    }
  });
});

describe("the level", () => {
  // The owner, 2026-12-07 (BRIEF 5.16; 5.11: the step asked for and one beyond, both playable): light by default, lively
  // one choice away, and reduced motion still off. A saved "full" (from before the levels) reads as light.
  it("reads the setting: light by default and from a saved full, lively when chosen, off when reduced", () => {
    expect(motionLevel("system", false)).toBe("light");
    expect(motionLevel("full", false)).toBe("light");
    expect(motionLevel("lively", false)).toBe("lively");
    expect(motionLevel("reduced", false)).toBe("off");
    expect(motionLevel("system", true)).toBe("off");
    expect(motionLevel("lively", true)).toBe("lively");
  });
});
