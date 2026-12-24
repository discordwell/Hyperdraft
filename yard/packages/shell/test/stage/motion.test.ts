// The stage's motion (the owner, 2026-12-07, BRIEF 5.16: "some light idle animations and reaction animations for when
// they're being hit. Make it feel a little bit more alive, and the same for attacking"). Every move is a pure function
// of time, so these read the rigs at chosen moments: the idles by class and level, the contact on the cue, the
// reactions by class, the marks. Copied from the first game's client and run on the fixture's two figure kinds: a
// duelist with a picture of every pose and a blob drawn as one stand-in, which still idles, flinches and lunges.

import { describe, expect, it } from "vitest";
import type { Beat, FigureId, Swing, Weight } from "../../src/game.ts";
import type { DirectorEnv, Rig } from "../../src/stage/director.ts";
import { CLASS } from "../../src/stage/classes.ts";
import { TURNED } from "../../src/stage/light.ts";
import { BLEND, COIL, Director, RAISE_MS, REACH, STRIDE, beat, own, walkMs } from "../../src/stage/director.ts";
import { motionLevel } from "../../src/stage/level.ts";
import type { Body, MotionLevel, Sample } from "../../src/stage/rig.ts";
import { IDLES, REST_BODY, STAND_IN_LEAN, deformAt, sample } from "../../src/stage/rig.ts";
import { ACT_LEAD, defeatMs, hitStop, windowPause } from "../../src/stage/weight.ts";
import type { Cast } from "./fixture.ts";
import { fixtureTable, scene, tableEnv } from "./fixture.ts";

const DEG = Math.PI / 180;

type Opts = { readonly level?: "light" | "lively"; readonly width?: number; readonly env?: Partial<DirectorEnv>; readonly poses?: Readonly<Record<string, readonly string[]>> };

function stage(cast: readonly Cast[], o: Opts = {}): Director {
  const d = new Director({ ...tableEnv(fixtureTable(o.poses === undefined ? {} : { poses: o.poses })), ...o.env });
  d.level = o.level ?? "light";
  d.place(scene(cast, o.width === undefined ? {} : { width: o.width }), 0);
  return d;
}

const rig = (d: Director, who: FigureId): Rig => d.rigs.get(who)!;
const look = (d: Director, who: FigureId, t: number, o: { readonly now?: number; readonly level?: MotionLevel; readonly idles?: boolean; readonly scale?: number } = {}): Sample =>
  sample(rig(d, who), t, { now: o.now ?? 0, reduced: o.level === "off", idles: o.idles ?? false, level: o.level ?? "light", scale: o.scale ?? 1 });

const attack = (who: FigureId, at: readonly FigureId[], o: { readonly hits?: number; readonly swing?: Swing; readonly weight?: Weight } = {}): Beat => ({ beat: "attack", who, at, hits: o.hits ?? 1, swing: o.swing ?? "blow", weight: o.weight ?? "medium" });
const hit = (who: FigureId, amount: number, o: { readonly blocked?: boolean; readonly by?: Weight | null } = {}): Beat => ({ beat: "hit", who, amount, blocked: o.blocked ?? false, by: o.by ?? null });

/** Where a point `up` of the way up a figure `h` tall is drawn, in px up from the feet, under a body. */
const heightAt = (up: number, h: number, b: Body | null): number => deformAt(0, up * h, h, b ?? REST_BODY).y;

/** A series of a figure's chest and head heights (px from the feet, the breath alone) on the page's clock. */
function breathSeries(d: Director, who: FigureId, from: number, to: number, level: MotionLevel = "light"): { chest: number[]; head: number[]; feet: number[]; t: number[] } {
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

/** One of each class, the two kinds of figure between them: a small blob, a man, a heavy duelist and a boss blob. */
const CLASSES: readonly (Cast & { readonly w: Weight; readonly height: number })[] = [
  { id: "e1", art: "blob", weight: "small", height: 85, w: "small" },
  { id: "e2", art: "duelist", weight: "medium", height: 340, w: "medium" },
  { id: "e3", art: "duelist", weight: "heavy", height: 388, w: "heavy" },
  { id: "e4", art: "blob", weight: "boss", height: 340, w: "boss" },
];

/** A blow's reach at light, px at 1440 wide: its class's share of a man's, and its own. */
const reachOf = (r: Rig) => REACH * CLASS[r.weight].reach * own(r, 9);

/**
 * Where a figure stands to strike the hero (at 400) from its place, its blow's lunge just reaching him, with no step
 * out.
 */
function within(c: Cast & { readonly height: number }, level: "light" | "lively" = "light"): number {
  const full = REACH * CLASS[c.weight ?? "medium"].reach * own({ who: c.id }, 9) * (level === "lively" ? 1.15 : 1);
  return 400 + 0.3 * c.height + 0.25 * 340 - 24 + full;
}

/** An attack with one blow on the hero by a figure within reach: the wind-up through its lead, the hit on its cue. */
function blow(cast: Cast & { readonly height: number }, o: { readonly swing?: Swing; readonly amount?: number; readonly blocked?: boolean; readonly level?: "light" | "lively"; readonly poses?: Readonly<Record<string, readonly string[]>> } = {}) {
  const d = stage([{ ...cast, x: cast.x ?? within(cast, o.level) }], { level: o.level ?? "light", ...(o.poses === undefined ? {} : { poses: o.poses }) });
  const r = rig(d, cast.id);
  const lead = ACT_LEAD[r.weight];
  d.beat(attack(cast.id, ["hero"], { swing: o.swing ?? "blow", weight: r.weight }), 0, lead);
  const amount = o.amount ?? 12;
  const dur = 220 + windowPause(amount, r.weight);
  d.beat(hit("hero", amount, { blocked: o.blocked ?? false, by: r.weight }), lead, dur);
  return { d, r, t: lead, dur, slot: r.slot.final(), hero: rig(d, "hero").slot.final() };
}

describe("a figure that has acted (StageFigure.turned)", () => {
  it("lies over the way it faces with its light lower, eased in while the scene moves and at once with motion off, and stands up again", () => {
    const d = stage([{ id: "foe", turned: false }]);
    expect([look(d, "foe", 0).rotation, look(d, "foe", 0).value].map(Math.abs)).toEqual([0, 1]);
    d.place(scene([{ id: "foe", turned: true }]), 100);
    // It faces left, so it leans that way; the hero beside it stands.
    const over = look(d, "foe", 5000);
    expect([over.rotation, over.value]).toEqual([-TURNED.lean, TURNED.light]);
    expect(Math.abs(look(d, "foe", 110).rotation)).toBeLessThan(TURNED.lean / 2);
    expect(Math.abs(look(d, "hero", 5000).rotation)).toBe(0);
    expect(look(d, "foe", 110, { level: "off" }).rotation).toBe(-TURNED.lean);
    d.place(scene([{ id: "foe", turned: false }]), 6000);
    expect([look(d, "foe", 9000).rotation, look(d, "foe", 9000).value].map(Math.abs)).toEqual([0, 1]);
  });
});

describe("the idles", () => {
  it("breathe each class at its own depth and rate, the chest over planted feet and the head with it", () => {
    const d = stage(CLASSES);
    for (const c of CLASSES) {
      const r = rig(d, c.id);
      expect(r.weight, c.id).toBe(c.w);
      const p = IDLES[c.w];
      const s = breathSeries(d, c.id, 0, p.period * 2.4);
      expect(span(s.chest), c.id).toBeCloseTo(p.rise * c.height, 0);
      expect(span(s.chest), c.id).toBeGreaterThan(3);
      expect(Math.max(...s.feet.map(Math.abs)), c.id).toBeLessThan(0.01);
      expect(Math.abs(span(s.head) - span(s.chest)), c.id).toBeLessThanOrEqual(p.nod * c.height + 0.5);
      const period = periodOf(s.chest, s.t);
      expect(period / p.period, c.id).toBeGreaterThan(0.88);
      expect(period / p.period, c.id).toBeLessThan(1.12);
    }
  });

  it("lets the head of a man lag his chest by a quarter of a breath", () => {
    const d = stage([]);
    const r = rig(d, "hero");
    const nodAt = (now: number) => look(d, "hero", 0, { now, idles: true }).body!.nod;
    const riseAt = (now: number) => look(d, "hero", 0, { now, idles: true }).body!.rise;
    let peak = 0;
    for (let now = 0; now < r.seed.period; now += 4) if (riseAt(now) > riseAt(peak)) peak = now;
    expect(nodAt(peak + r.seed.period / 4)).toBeGreaterThan(nodAt(peak) + 0.001);
  });

  it("sways a fighter about its feet, and leans every straight line the same way (a skew)", () => {
    const d = stage([{ id: "e2" }]);
    let most = 0;
    for (let now = 0; now < 30000; now += 50) most = Math.max(most, Math.abs(look(d, "e2", 0, { now, idles: true }).skew));
    expect(most).toBeGreaterThan(0.6 * DEG);
    expect(most).toBeLessThan(0.8 * DEG);
    expect(look(d, "e2", 0, { now: 1234, idles: true }).x).toBe(rig(d, "e2").slot.final());
  });

  it("is deeper at lively, still at off, and still on a frozen page at any time", () => {
    const d = stage([{ id: "e2" }]);
    const light = span(breathSeries(d, "e2", 0, 9000, "light").chest);
    const lively = span(breathSeries(d, "e2", 0, 9000, "lively").chest);
    expect(lively).toBeGreaterThanOrEqual(1.25 * light);
    expect(span(breathSeries(d, "e2", 0, 9000, "light").head)).toBeGreaterThanOrEqual(9.5);
    for (const now of [0, 777, 5000, 123456]) {
      for (const s of [look(d, "e2", 0, { now, level: "off", idles: true }), look(d, "e2", 0, { now, idles: false }), look(d, "e2", 0, { now, idles: false, level: "lively" })]) {
        expect(s.body).toBeNull();
        expect(s.skew).toBe(0);
        expect(s.sy).toBe(1);
        expect(s.x).toBe(rig(d, "e2").slot.final());
        expect(s.y).toBe(rig(d, "e2").feetY);
      }
    }
  });

  it("never breathes a room in step: five fighters, the hero and a bystander", () => {
    const d = stage([...["e1", "e2", "e3", "e4", "e5"].map((id): Cast => ({ id })), { id: "by", kind: "bystander", x: 1250, y: 520, height: 260 }]);
    const who = ["e1", "e2", "e3", "e4", "e5", "hero", "by"];
    const series = who.map((w) => breathSeries(d, w, 0, 30000).head);
    for (let i = 0; i < who.length; i++) for (let j = i + 1; j < who.length; j++) expect(correlation(series[i]!, series[j]!), `${who[i]} ${who[j]}`).toBeLessThan(0.8);
    expect(new Set(who.map((w) => Math.round(rig(d, w).seed.period))).size).toBe(who.length);
  });

  // Regression (the first game's motion look, defect 8): the breath ran on the page's clock alone, so two figures could
  // start a fight in step. It runs from when each was first drawn.
  it("starts every room out of step whenever the fight starts", () => {
    for (const at of [0, 4321, 77777, 1234567]) {
      const d = stage([...["e1", "e2", "e3", "e4", "e5"].map((id): Cast => ({ id, art: id === "e2" ? "blob" : "duelist" })), { id: "by", kind: "bystander", x: 1250, y: 520, height: 260 }]);
      const who = ["hero", "e1", "e2", "e3", "e4", "e5", "by"];
      for (const w of who) rig(d, w).born = at;
      const series = who.map((w) => breathSeries(d, w, at, at + 6000).head);
      for (let i = 0; i < who.length; i++) for (let j = i + 1; j < who.length; j++) expect(correlation(series[i]!, series[j]!), `${at}: ${who[i]} ${who[j]}`).toBeLessThan(0.8);
    }
  });

  it("breathes a bystander as a man, and shifts its weight now and then at light", () => {
    const d = stage([{ id: "e2" }, { id: "by", kind: "bystander", x: 1250, y: 520, height: 260 }]);
    const by = rig(d, "by");
    expect(span(breathSeries(d, "by", 0, 9000).chest)).toBeCloseTo(IDLES.medium.rise * by.height, 0);
    let most = 0;
    for (let now = 0; now < 30000; now += 50) most = Math.max(most, Math.abs(look(d, "by", 0, { now, idles: true }).skew));
    expect(most).toBeGreaterThan(IDLES.medium.sway + 0.3 * DEG);
  });

  it("keeps every head within 3% of its height of where it is drawn at lively, so a chip above it stays clear", () => {
    const d = stage(CLASSES);
    for (const c of CLASSES) {
      const r = rig(d, c.id);
      let up = 0;
      let hop = 0;
      for (let now = 0; now < 40000; now += 20) {
        const s = look(d, c.id, 0, { now, level: "lively", idles: true });
        up = Math.max(up, heightAt(1, r.height * s.sy, s.body) - r.height);
        hop = Math.max(hop, r.feetY - s.y);
      }
      expect(up / r.height, c.id).toBeLessThanOrEqual(0.03);
      expect(hop, c.id).toBeLessThanOrEqual(c.w === "small" ? 6.01 : 0);
    }
  });
});

describe("an attack", () => {
  it("lands its contact on the hit's cue: the attack pose and the full reach on the frame the number shows", () => {
    for (const c of [CLASSES[1]!, CLASSES[0]!, CLASSES[2]!, CLASSES[3]!]) {
      const { d, r, t, slot } = blow(c);
      const at = look(d, c.id, t);
      expect(at.pose, c.id).toMatch(/^attack/);
      expect(slot - at.x, c.id).toBeCloseTo(reachOf(r), 0);
      expect(slot - look(d, c.id, t - 1).x, c.id).toBeLessThan(reachOf(r) - 5);
    }
  });

  it("reaches further for a heavier class, and each figure by its own share", () => {
    for (const c of CLASSES) {
      const { d, r, t, slot } = blow(c);
      expect(slot - look(d, c.id, t).x, c.id).toBeGreaterThan(c.w === "small" ? 60 : 95);
      expect(own(r, 9), c.id).toBeGreaterThanOrEqual(0.9);
    }
    const two = stage([{ id: "e1" }, { id: "e2", x: 1100 }]);
    expect(Math.abs(reachOf(rig(two, "e1")) - reachOf(rig(two, "e2")))).toBeGreaterThan(2);
  });

  // The first game's fix stage: with the classes' longer reach a boss a few steps from its victim drove through him.
  // From close by a blow reaches until its drawing meets its victim.
  it("reaches from close by only until its drawing meets its victim, never under two fifths of its class's reach", () => {
    const near = blow({ ...CLASSES[3]!, x: 660 });
    const full = REACH * CLASS.boss.reach * own(near.r, 9);
    const contact = 660 - 400 - 0.3 * 340 - 0.25 * 340 + 24;
    expect(near.slot - look(near.d, "e4", near.t).x).toBeCloseTo(Math.max(0.4 * full, contact), 3);
    expect(near.slot - look(near.d, "e4", near.t).x).toBeLessThan(full - 20);
    // With the drawings measured (actors.ts front, endUp): its attack drawing reaches 191 px ahead of its feet, 200 up,
    // the hero's 80. On the number's frame its end stands 24 px into the hero as he is drawn then (his knock, his
    // stretch).
    const d = stage([{ ...CLASSES[3]!, art: "duelist", x: 691 }], { env: { front: (who) => (who === "hero" ? 80 : 191), endUp: () => 200 } });
    const t = ACT_LEAD.boss;
    d.beat(attack("e4", ["hero"], { weight: "boss" }), 0, t);
    d.beat(hit("hero", 10, { by: "boss" }), t, 360);
    const a = look(d, "e4", t);
    const v = look(d, "hero", t);
    expect(a.x - 191 * a.sx + Math.sin(a.skew) * 200 * a.sy - (v.x + 80 * v.sx)).toBeCloseTo(-24, 3);
    expect(look(d, "e4", t - 41).x - a.x).toBeGreaterThan(40);
  });

  // The first game's join look (defect 5): a thrower at the right end of a full row drew back half out of the picture.
  it("keeps a thrower's wind-up inside the stage at its edge, and draws it back as before with room", () => {
    for (const level of ["light", "lively"] as const) {
      for (const inside of [20, -30]) {
        const x = 1440 - inside - 0.3 * 360;
        const d = stage([{ id: "e1", weight: "heavy", height: 360, x }], { level });
        const lead = ACT_LEAD.heavy;
        d.beat(attack("e1", ["hero"], { swing: "throw", weight: "heavy" }), 0, lead);
        const back = (t: number) => {
          const s = look(d, "e1", t);
          return s.x + 0.3 * 360 + Math.max(0, Math.tan(s.skew)) * 360 * 0.8;
        };
        for (let t = 0; t <= lead; t += 5) expect(back(t), `${level} ${inside} at ${t}`).toBeLessThanOrEqual(Math.max(1440, back(0)) + 0.5);
      }
    }
    const d = stage([{ id: "e1", weight: "heavy", height: 360, x: 1000 }]);
    d.beat(attack("e1", ["hero"], { swing: "throw", weight: "heavy" }), 0, ACT_LEAD.heavy);
    expect(Math.min(...[20, 40, 60, 80].map((t) => rig(d, "e1").lunge.at(t)))).toBeLessThan(-20);
  });

  it("winds up through its lead by class: drawn back, still moving, then the travel in its last 40 ms", () => {
    for (const c of [CLASSES[1]!, CLASSES[2]!, CLASSES[3]!]) {
      const { d, r, t, slot } = blow(c);
      expect(look(d, c.id, t - 41).x - slot, c.id).toBeCloseTo(COIL[r.weight].pull * own(r, 12), 0);
      // In its pictured attack pose through the wind-up where it has one, at rest where it is a stand-in (ask T7-attack-hold).
      expect(look(d, c.id, t - 41).pose, c.id).toBe(r.pictured.has("attack") ? "attack" : "idle");
      for (let u = 17; u < t - 40; u += 17) expect(Math.abs(look(d, c.id, u).x - look(d, c.id, u - 17).x), `${c.id} ${u}`).toBeGreaterThan(0.2);
    }
  });

  it("rises up, draws back and trembles before a heavy or a boss blow: more than a man, and never a pause", () => {
    for (const c of [CLASSES[2]!, CLASSES[3]!]) {
      const { d, r, t, slot } = blow(c);
      const top = look(d, c.id, t - 41);
      expect(top.x - slot, c.id).toBeGreaterThan(40);
      expect(r.feetY - top.y, c.id).toBeGreaterThan(12);
      expect(Math.abs(top.skew), c.id).toBeGreaterThan(6 * DEG);
      expect(r.shake?.amp ?? 0, c.id).toBeGreaterThan(1);
      expect(r.shake!.t0 + r.shake!.ms, c.id).toBeLessThanOrEqual(t);
    }
  });

  it("stands at rest until its wind-up when the blow lands later than its lead, and travels in on it", () => {
    const d = stage([{ ...CLASSES[2]!, x: within(CLASSES[2]!) }]);
    const r = rig(d, "e3");
    const slot = r.slot.final();
    // Something before the swing puts the blow 274 ms after the attack's cue, not 180.
    d.beat(attack("e3", ["hero"], { weight: "heavy" }), 0, 274);
    d.beat(hit("hero", 4, { by: "heavy" }), 274, 300);
    expect(look(d, "e3", 60).x).toBe(slot);
    expect(look(d, "e3", 60).pose).toBe("idle");
    // From its wind-up, in its pictured attack pose (ask T7-attack-hold).
    expect(look(d, "e3", 200).pose).toBe("attack");
    expect(look(d, "e3", 274 - 41).x - slot).toBeCloseTo(COIL.heavy.pull * own(r, 12), 0);
    expect(slot - look(d, "e3", 273).x).toBeGreaterThan(20);
    expect(slot - look(d, "e3", 274).x).toBeCloseTo(reachOf(r), 0);
  });

  it("a hit told to land on another's body bursts there, and whoever feels it is knocked all the same", () => {
    const { d, t } = blow({ id: "e1", height: 340 });
    const from = look(d, "hero", t).x;
    d.beat({ ...hit("hero", 14), on: "e1" } as Beat, t + 400, 300);
    expect(d.fx.filter((f) => f.kind === "impact").map((f) => [f.who, f.t0])).toEqual([["hero", t], ["e1", t + 400]]);
    // At its front, as a blow that comes along the line does.
    expect(d.fx.find((f) => f.kind === "impact" && f.who === "e1")).not.toHaveProperty("over");
    expect(Math.abs(look(d, "hero", t + 410).x - from)).toBeGreaterThan(0);
  });

  it("shoots from where it stands: no lunge, a kick back and a flash at the gun's mouth", () => {
    const { d, t, slot } = blow({ id: "e1", height: 340 }, { swing: "shot" });
    for (let u = 0; u < 400; u += 10) expect(look(d, "e1", u).x).toBeGreaterThanOrEqual(slot - 0.01);
    expect(look(d, "e1", t).x - slot).toBeCloseTo(16, 0);
    expect(d.fx.some((f) => f.kind === "muzzle" && f.t0 === t)).toBe(true);
  });

  // Only Skating's guns took health and nothing was seen to leave them (a player's film of it, 2026-12-23).
  it("shoots what is seen on its way: it leaves as long before the blow as it flies, and lands on it", () => {
    const d = stage([{ id: "e1", height: 340 }]);
    const lead = ACT_LEAD.medium + 150;
    d.beat({ ...(attack("e1", ["hero"], { swing: "shot" }) as Extract<Beat, { beat: "attack" }>), flies: 150 }, 0, lead);
    const kick = (since: number) => look(d, "e1", ACT_LEAD.medium + since).x - rig(d, "e1").slot.final();
    expect(d.fx.filter((f) => f.kind === "shot")).toMatchObject([{ who: "e1", to: "hero", t0: ACT_LEAD.medium, lands: lead }]);
    expect(kick(0), "the gun lies as it was aimed on the picture of the shot").toBeCloseTo(kick(-1), 0);
    expect(kick(60), "and kicks after it").toBeCloseTo(16, 0);
    d.beat(hit("hero", 12, { by: "medium" }), lead, 400);
    expect(d.fx.filter((f) => f.kind === "shot"), "the blow it lands with shoots no second one").toHaveLength(1);
    expect(d.fx.some((f) => f.kind === "muzzle" || f.kind === "tracer")).toBe(false);
  });

  it("jolts the whole picture by the px a blow asks for, dying away, and moves no figure beside it", () => {
    const d = stage([{ id: "e1", height: 340 }]);
    d.beat({ ...(hit("hero", 14, { by: "medium" }) as Extract<Beat, { beat: "hit" }>), jolt: 8 }, 0, 400);
    expect(Math.abs(d.quakeAt(0)[0])).toBeCloseTo(8, 0);
    expect(d.punchAt(0)).toBe(0);
    expect(d.quakeAt(1000)).toEqual([0, 0]);
    const off = stage([{ id: "e1", height: 340 }]);
    off.reduced = true;
    off.beat({ ...(hit("hero", 14, { by: "medium" }) as Extract<Beat, { beat: "hit" }>), jolt: 8 }, 0, 400);
    expect(off.quakeAt(0).map(Math.abs)).toEqual([0, 0]);
  });

  // Regression (a stranger's film, 2026-12-23): the third of three went through two who stood there, and one going home and
  // the next one coming crossed in one spot.
  it("has one who goes by another go by: before him on the way to its blow, behind him on the way home, and in the row where it stands", () => {
    const d = stage([{ id: "e1", x: 900 }, { id: "e2", x: 1300 }]), OVER = 60;
    const goes = d.reachMs("e2", "hero"), t = ACT_LEAD.medium + goes, dur = 220 + windowPause(6, "medium");
    d.beat(attack("e2", ["hero"]), 0, t);
    const [e1, e2] = [rig(d, "e1"), rig(d, "e2")], out = e2.walk!;
    expect(d.lane(e2, out.t0 + 10, OVER), "past the one who stands before it").toBe(1);
    expect([out.t1 - OVER / 2, t].map((at) => d.lane(e2, at, OVER)), "it is there, and strikes").toEqual([0, 0]);
    expect(d.lane(e1, out.t0 + 10, OVER)).toBe(0);
    d.beat(hit("hero", 6, { by: "medium" }), t, dur);
    const back = Math.max(beat.back, walkMs(e2.approach, 1440)), home = [0.1, 0.5].map((k) => t + dur + back * k);
    expect(home.map((at) => d.lane(e2, at, OVER))).toEqual([-1, -1]);
    expect([t + dur + back - OVER / 2, t + dur + back + 1].map((at) => d.lane(e2, at, OVER))).toEqual([0, 0]);
    expect(home.map((at) => d.lane(e1, at, OVER))).toEqual([0, 0]);
  });

  it("has one with nobody before it go straight to its blow", () => {
    const d = stage([{ id: "e1", x: 900 }, { id: "e2", x: 1300 }]);
    d.beat(attack("e1", ["hero"]), 0, ACT_LEAD.medium + d.reachMs("e1", "hero"));
    const { t0, t1 } = rig(d, "e1").walk!;
    expect([0.1, 0.5, 0.9].map((k) => d.lane(rig(d, "e1"), t0 + (t1 - t0) * k))).toEqual([0, 0, 0]);
  });

  it("throws a thing that lands on the cue", () => {
    const { d, t } = blow({ id: "e1", height: 340 }, { swing: "throw" });
    expect(d.fx.find((f) => f.kind === "throw")).toMatchObject({ who: "e1", to: "hero", t1: t });
  });

  it("shows a raise pose through the wind-up and chops down at contact, or strikes in its contact pose where it has one", () => {
    const chop = blow({ id: "e1", height: 340 }, { swing: "raise", poses: { duelist: ["idle", "attack", "hit"] } });
    expect(look(chop.d, "e1", 10).pose).toBe("attack");
    // A figure that faces left chops leaning 10 degrees toward the hero, to the left on screen.
    expect(look(chop.d, "e1", chop.t).skew).toBeCloseTo(-10 * DEG, 3);
    const contact = blow({ id: "e1", height: 340 }, { swing: "raise" });
    expect(look(contact.d, "e1", 10).pose).toBe("attack");
    expect(look(contact.d, "e1", contact.t).pose).toBe("contact");
  });

  // Regression (ask T7-attack-hold, the third game's slice, 2026-12-11): a pictured attack showed only round contact.
  it("winds a figure that blows (no raise) up in its pictured attack pose, a stand-in at rest, and strikes in it on the blow", () => {
    const { d, t } = blow(CLASSES[2]!);
    expect(look(d, "e3", t - 41).pose).toBe("attack");
    expect(look(d, "e3", t).pose).toBe("attack");
    const stand = blow(CLASSES[3]!);
    expect(look(stand.d, "e4", stand.t - 41).pose).toBe("idle");
  });

  // The first game's motion look (defect 4): a tick at an act's start drew no flinch and the raise showed for 600 ms. A
  // jolt before a blow plays first, the figure stands at rest until its wind-up, and the raise shows 220 ms at most.
  it("jolts a raiser at a status before its blow, then winds up and raises only for the blow", () => {
    const c = { ...CLASSES[3]!, art: "duelist" as const };
    const d = stage([{ ...c, x: within(c) }]);
    const r = rig(d, "e4");
    const slot = r.slot.final();
    d.beat(attack("e4", ["hero"], { swing: "raise", weight: "boss" }), 0, 600);
    d.beat({ beat: "status", who: "e4", glyph: "mark", delta: 1 }, 100, 460);
    expect(Math.abs(r.knock.at(250))).toBeGreaterThan(2);
    expect(look(d, "e4", 600 - RAISE_MS - 1).pose).toBe("idle");
    expect(look(d, "e4", 600 - RAISE_MS).pose).toBe("attack");
    expect(look(d, "e4", 559).x - slot).toBeGreaterThan(30);
    d.beat(hit("hero", 19, { by: "boss" }), 600, 360);
    expect(look(d, "e4", 600).pose).toBe("contact");
  });

  it("strikes several times without going home, landing high and low by turns, the knock building 1, 1.5, 2", () => {
    // The hero has no recover pose here: his knock comes home with his class's recovery.
    const d = stage([{ id: "e3", weight: "heavy" }], { poses: { duelist: ["idle", "attack", "hit"] } });
    const lead = ACT_LEAD.heavy;
    d.beat(attack("e3", ["hero"], { hits: 3, weight: "heavy" }), 0, lead);
    const dur = 220 + windowPause(6, "heavy");
    const a = rig(d, "hero");
    const knocks: number[] = [];
    for (let i = 0; i < 3; i++) {
      d.beat(hit("hero", 6, { by: "heavy" }), lead + i * dur, dur);
      knocks.push(a.knock.at(lead + i * dur));
    }
    expect(knocks[1]! / knocks[0]!).toBeCloseTo(1.5, 5);
    expect(knocks[2]! / knocks[0]!).toBeCloseTo(2, 5);
    const highs = d.fx.filter((f) => f.kind === "impact").map((f) => (f as { high: number }).high);
    expect(highs[1]).not.toBe(highs[2]);
    // Between blows the attacker never goes home, and the hero holds his hit pose and gives ground, never still.
    const slot = rig(d, "e3").slot.final();
    for (let u = lead; u < lead + 2 * dur; u += 8) {
      expect(slot - look(d, "e3", u).x).toBeGreaterThan(20);
      expect(look(d, "hero", u).pose, String(u)).toBe("hit");
    }
    expect(a.knock.at(lead + dur - 1)).toBeGreaterThan(knocks[0]! * 1.15);
    for (let u = lead + windowPause(6, "heavy") + 17; u < lead + dur - 60; u += 17) expect(a.knock.at(u), String(u)).toBeGreaterThan(a.knock.at(u - 17) + 0.05);
    expect(a.knock.at(lead + 2 * dur + windowPause(6, "heavy") + CLASS.medium.recover + 20)).toBeLessThan(1);
  });

  it("jolts the stage toward a heavy blow and shakes it back, more at lively; a man's small blow none", () => {
    const heavy = blow(CLASSES[2]!);
    expect(heavy.d.punchAt(heavy.t)).toBeCloseTo(-CLASS.heavy.punch, 5);
    expect(heavy.d.punchDownAt(heavy.t)).toBeCloseTo(CLASS.heavy.punch / 2, 5);
    let most = 0;
    for (let u = 0; u < 260; u += 10) most = Math.max(most, heavy.d.punchAt(heavy.t + u));
    expect(most).toBeGreaterThan(1);
    expect(heavy.d.punchAt(heavy.t + 260)).toBe(0);
    const lively = blow(CLASSES[2]!, { level: "lively" });
    expect(lively.d.punchAt(lively.t)).toBeCloseTo(-CLASS.heavy.punch * 1.8, 5);
    const twelve = blow(CLASSES[1]!, { amount: 12 });
    expect(twelve.d.punchAt(twelve.t)).toBeCloseTo(-4, 5);
    const man = blow(CLASSES[1]!, { amount: 7 });
    expect(man.d.punchAt(man.t)).toBe(0);
  });

  // The first game's motion look (defect 3) and its dash: a blow from across the stage dashed there and stood, or
  // struck the air. Now a figure too far to reach steps out in strides, winds up from there, never stands, and walks
  // home after.
  it("steps out to a far victim in strides, winds up from the plant, and walks home after its blow", () => {
    const d = stage([{ id: "e1", x: 1300 }]);
    const r = rig(d, "e1");
    const want = d.reachMs("e1", "hero");
    expect(want).toBeGreaterThan(150);
    const t = ACT_LEAD.medium + want;
    d.beat(attack("e1", ["hero"]), 0, t);
    expect(r.approach).toBeGreaterThan(300);
    const lifts = [20, 50, 80, 110, 140, 170, 200].map((u) => look(d, "e1", u).y - r.feetY);
    expect(Math.min(...lifts)).toBeLessThan(-2);
    for (let u = 17; u < t; u += 17) expect(Math.abs(look(d, "e1", u).x - look(d, "e1", u - 17).x) + Math.abs(look(d, "e1", u).skew - look(d, "e1", u - 17).skew) * 340, String(u)).toBeGreaterThan(0.3);
    const dur = 220 + windowPause(6, "medium");
    d.beat(hit("hero", 6, { by: "medium" }), t, dur);
    expect(look(d, "e1", t).pose).toMatch(/^attack/);
    // Its blow lands on the hero: from where it stepped to, its class's reach.
    expect(r.slot.final() - look(d, "e1", t).x).toBeGreaterThan(r.approach);
    const back = Math.max(beat.back, walkMs(r.approach, 1440));
    expect(look(d, "e1", t + dur + back).x).toBeCloseTo(r.slot.final(), 3);
    // In strides at its walk's pace: never faster in a 60 Hz frame than 1.6 times the walk's mean.
    const way = r.slot.final() - look(d, "e1", t + dur).x;
    let most = 0;
    for (let u = t + dur; u < t + dur + back; u += 1000 / 60) most = Math.max(most, Math.abs(look(d, "e1", u + 1000 / 60).x - look(d, "e1", u).x));
    expect(most).toBeLessThan((1.6 * way) / (back / (1000 / 60)));
    expect(Math.min(...[0.1, 0.3, 0.5, 0.7, 0.9].map((k) => look(d, "e1", t + dur + back * k).y - r.feetY))).toBeLessThan(-1);
  });

  it("walks home only after its attack's last blow", () => {
    const d = stage([{ id: "e1", x: 1300 }]);
    const t = ACT_LEAD.medium + d.reachMs("e1", "hero");
    d.beat(attack("e1", ["hero"], { hits: 2 }), 0, t);
    const dur = 220 + windowPause(4, "medium");
    d.beat(hit("hero", 4, { by: "medium" }), t, dur);
    d.beat(hit("hero", 4, { by: "medium" }), t + dur, dur);
    expect(rig(d, "e1").walk!.t0).toBe(t + 2 * dur);
    expect(look(d, "e1", t + dur).pose).toMatch(/^attack/);
  });

  it("sweeps from where it stands: a pull back, one swing forward on the first hit, home after the last", () => {
    const d = stage([{ id: "e1" }, { id: "e2" }]);
    d.beat(attack("hero", ["e1", "e2"], { hits: 2, swing: "sweep" }), 0, 120);
    const a = rig(d, "hero");
    expect(a.lunge.at(100)).toBeLessThan(-15);
    const dur = 300;
    d.beat(hit("e1", 5), 120, dur);
    expect(a.lunge.at(120)).toBeCloseTo(40, 3);
    d.beat(hit("e2", 5), 120 + dur, dur);
    expect(a.lunge.at(120 + dur + 10)).toBeCloseTo(40, 3);
    expect(a.lunge.at(120 + 2 * dur + BLEND.unknown + 1)).toBeCloseTo(0, 3);
  });
});

describe("a figure with one drawing", () => {
  it("idles, flinches back when hit and leans into its lunge, blended over each change of pose", () => {
    const d = stage([{ id: "b", art: "blob", x: within({ id: "b", height: 340 }) }]);
    const r = rig(d, "b");
    expect(r.pictured.size).toBe(0);
    expect(span(breathSeries(d, "b", 0, 9000).chest)).toBeGreaterThan(5);
    d.beat(attack("b", ["hero"]), 0, 100);
    d.beat(hit("hero", 8), 100, 300);
    // Its lunge leans it forward (a stand-in in its attack pose), toward the hero: to the left on screen.
    const lunge = look(d, "b", 100);
    expect(lunge.pose).toBe("attack");
    expect(r.slot.final() - lunge.x).toBeGreaterThan(80);
    expect(lunge.skew).toBeLessThan(-STAND_IN_LEAN["attack"]! * 0.99);
    // Hit, it flinches back, knocked, its lean coming in over the cut and not on one frame.
    d.beat(attack("hero", ["b"]), 600, 100);
    d.beat(hit("b", 8), 700, 300);
    const flinch = look(d, "b", 760);
    expect(flinch.pose).toBe("hit");
    expect(flinch.x - r.slot.final()).toBeGreaterThan(20);
    expect(Math.abs(look(d, "b", 701).skew - look(d, "b", 700).skew)).toBeLessThan(2 * DEG);
  });
});

describe("a hit taken", () => {
  it("knocks and leans each class by its own size, holds through the pause, and recovers to rest", () => {
    for (const c of CLASSES) {
      const d = stage([c, { id: "x", x: 1400 }]);
      const v = rig(d, c.id);
      const hs = windowPause(12, "medium");
      d.beat(attack("x", [c.id]), 400, 100);
      d.beat(hit(c.id, 12, { by: "medium" }), 500, 220 + hs);
      const want = CLASS[v.weight].knock;
      expect(v.knock.at(500), c.id).toBeCloseTo(want, 3);
      expect(v.knock.at(500 + hs - 1), c.id).toBeCloseTo(want, 3);
      expect(Math.abs(look(d, c.id, 500).x - v.slot.final()), c.id).toBeGreaterThan(want - CLASS[v.weight].shake - 0.5);
      expect(v.knock.at(500 + hs + CLASS[v.weight].recover + 20), c.id).toBeLessThan(1);
      expect(look(d, c.id, 500).pose, c.id).toBe("hit");
      expect(look(d, c.id, 500 + hs + CLASS[v.weight].hold - 1).pose, c.id).toBe("hit");
      expect(look(d, c.id, 500 + hs + CLASS[v.weight].hold).pose, c.id).not.toBe("hit");
      expect(look(d, c.id, 500).flash, c.id).toBe(true);
      expect(look(d, c.id, 548).flash, c.id).toBe(false);
      expect(d.fx.some((f) => f.kind === "impact" && f.who === c.id && f.t0 === 500), c.id).toBe(true);
    }
  });

  it("scales the knock by the damage and by the stage: a man's whole knock at 1440, scaled at 1024 wide", () => {
    const k = CLASS.medium.knock;
    const wide = stage([{ id: "e1" }]);
    wide.beat(hit("hero", 12), 500, 300);
    expect(rig(wide, "hero").knock.at(500)).toBeCloseTo(k, 3);
    const narrow = stage([{ id: "e1" }], { width: 1024 });
    narrow.beat(hit("hero", 12), 500, 300);
    expect(rig(narrow, "hero").knock.at(500)).toBeCloseTo((k * 1024) / 1440, 1);
    expect(rig(narrow, "hero").shake!.amp).toBeCloseTo((CLASS.medium.shake * 1024) / 1440, 3);
    const light = stage([{ id: "e1" }]);
    light.beat(hit("hero", 2), 500, 300);
    expect(rig(light, "hero").knock.at(500)).toBeLessThan(k * 0.8);
  });

  it("knocks further at lively, a real step further, and marks the blow with a star big enough to see", () => {
    const light = stage([{ id: "e1" }]);
    light.beat(hit("hero", 7), 500, 300);
    const lively = stage([{ id: "e1" }], { level: "lively" });
    lively.beat(hit("hero", 7), 500, 300);
    const k = rig(light, "hero").knock.at(500);
    expect(k).toBeGreaterThan(28);
    expect(rig(lively, "hero").knock.at(500)).toBeCloseTo(k * 1.5, 3);
    expect(Math.abs(look(light, "hero", 500).skew)).toBeGreaterThan(4.5 * DEG);
    const star = light.fx.find((f) => f.kind === "impact") as { size: number; t1: number; t0: number };
    expect(star.size).toBeGreaterThan(24);
    expect(star.t1 - star.t0).toBeGreaterThanOrEqual(200);
  });

  // Regression (the first game's art top-up 5): a squash cut in on the change back to idle was a 10 px drop of the head
  // in one frame. The change is blended instead, with nothing cut in on top of it.
  it("comes back to rest with no squash cut in on the change, from where the pose it left had its head", () => {
    const d = stage([{ id: "e1" }]);
    const hs = windowPause(7, "medium");
    d.beat(hit("hero", 7), 500, 220 + hs);
    // The duelist has a recover pose: hit, then recover, then rest.
    const back = 500 + hs + CLASS.medium.hold;
    expect(Math.abs(rig(d, "hero").squash.at(back) - rig(d, "hero").squash.at(back - 1))).toBeLessThan(0.001);
    expect(look(d, "hero", 500).from).toBeNull();
    expect(look(d, "hero", back - 1).pose).toBe("hit");
    expect(look(d, "hero", back)).toMatchObject({ pose: "recover", from: { pose: "hit", left: 1 } });
    d.prune(back + 30);
    expect(look(d, "hero", back + BLEND.unknown / 6).from!.left).toBeGreaterThan(0.9);
    expect(look(d, "hero", back + BLEND.unknown / 2).from!.left).toBeCloseTo(0.5, 3);
    expect(look(d, "hero", back + BLEND.unknown).from).toBeNull();
    expect(look(d, "hero", back + 10, { level: "off" }).from).toBeNull();
    const rest = back + BLEND.unknown + 60;
    expect(look(d, "hero", rest)).toMatchObject({ pose: "idle", from: { pose: "recover" } });
  });

  // Regression (the first game's art top-up 5): an act's end cut its attacker to rest again just after its return
  // began, and the return started over: its head jumped the rest of the way in one frame. The return runs on.
  it("lets an attacker's return to rest run on after its blow", () => {
    const d = stage([{ id: "e1" }]);
    const t = ACT_LEAD.medium;
    d.beat(attack("e1", ["hero"]), 0, t);
    const dur = 220 + windowPause(7, "medium");
    d.beat(hit("hero", 7), t, dur);
    expect(look(d, "e1", t + dur)).toMatchObject({ pose: "idle", from: { pose: "attack", left: 1 } });
    let was = 1;
    for (let u = t + dur + 10; u < t + dur + BLEND.unknown; u += 10) {
      const left = look(d, "e1", u).from?.left ?? 0;
      expect(left, String(u - t - dur)).toBeGreaterThan(0);
      expect(left, String(u - t - dur)).toBeLessThan(was);
      was = left;
    }
    expect(look(d, "e1", t + dur + BLEND.unknown).from).toBeNull();
  });

  it("braces into a blow Block stops whole: no hurt pose, no flash, a small knock, a guard mark, the attacker bounced off", () => {
    // A hero with no guard pose braces firmly: twice the knock and squash, and a lean into it.
    const bare = { poses: { duelist: ["idle", "attack", "hit"] } };
    const d = stage([{ id: "e1" }], bare);
    d.beat(attack("e1", ["hero"]), 0, 100);
    d.beat(hit("hero", 7, { blocked: true }), 100, 300);
    const a = rig(d, "hero");
    expect(look(d, "hero", 100).pose).toBe("idle");
    expect(look(d, "hero", 100).flash).toBe(false);
    expect(a.squash.at(100)).toBeCloseTo(0.1, 4);
    expect(a.knock.at(100)).toBeCloseTo(2 * CLASS.medium.blocked, 3);
    const heavy = stage([{ id: "e3", weight: "heavy", height: 388 }], bare);
    heavy.beat(hit("e3", 12, { blocked: true }), 100, 300);
    expect(rig(heavy, "e3").knock.at(100)).toBeCloseTo(2 * CLASS.heavy.blocked, 3);
    expect(rig(heavy, "e3").tilt.at(100)).toBeCloseTo(4 * DEG, 4);
    expect(d.fx.some((f) => f.kind === "guard")).toBe(true);
    expect(d.fx.some((f) => f.kind === "impact")).toBe(false);
    // One with a guard pose shows it and braces lightly.
    const guarded = stage([{ id: "e1" }]);
    guarded.beat(hit("hero", 7, { blocked: true }), 100, 300);
    expect(look(guarded, "hero", 100).pose).toBe("guard");
    const open = stage([{ id: "e1" }], bare);
    open.beat(attack("e1", ["hero"]), 0, 100);
    open.beat(hit("hero", 7), 100, 300);
    const slot = rig(d, "e1").slot.final();
    expect(slot - look(d, "e1", 160).x).toBeLessThan(slot - look(open, "e1", 160).x);
  });

  it("makes a falling blow bigger, then crumples, inks, drains and raises dust; a boss holds its pose first", () => {
    const d = stage([{ id: "e1", art: "blob" }, { id: "x", x: 1400 }]);
    d.beat(hit("e1", 12), 500, 300);
    d.beat({ beat: "defeat", who: "e1", how: "fall", weight: "medium" }, 500, 400);
    expect(rig(d, "e1").knock.at(500)).toBeCloseTo(CLASS.medium.knock * 1.5, 3);
    expect(d.fx.find((f) => f.kind === "impact")).toMatchObject({ kill: true });
    // The fall follows the killing blow's pause.
    expect(look(d, "e1", 600).alpha).toBe(1);
    const inkTable = new Director(tableEnv(fixtureTable({ looks: { blob: { hit: "flash", defeat: "ink" } } })));
    inkTable.place(scene([{ id: "e1", art: "blob" }]), 0);
    inkTable.beat({ beat: "defeat", who: "e1", how: "fall", weight: "medium" }, 1000, 400);
    const r = rig(inkTable, "e1");
    expect(r.squash.at(1280)).toBeCloseTo(0.12, 3);
    expect(look(inkTable, "e1", 1099).ink).toBe(false);
    expect(look(inkTable, "e1", 1100).ink).toBe(true);
    expect(r.drain.at(1400)).toBe(1);
    expect(inkTable.fx.some((f) => f.kind === "dust" && f.who === "e1" && f.t0 === 1160)).toBe(true);
    const boss = stage([{ id: "e4", weight: "boss" }]);
    boss.beat({ beat: "defeat", who: "e4", how: "fall", weight: "boss" }, 1000, 800);
    expect(look(boss, "e4", 1300).pose).toBe("defeat");
    expect(look(boss, "e4", 1300).ink).toBe(false);
    expect(look(boss, "e4", 1500).ink).toBe(true);
    expect(rig(boss, "e4").drain.at(1799)).toBeLessThan(1);
    expect(rig(boss, "e4").leaveAt).toBe(1800);
    expect(defeatMs("fall", "boss")).toBe(800);
  });

  it("goes by its own defeat look: ink drains, stone greys and crumbles, split copies part and fade, fade fades", () => {
    const go = (defeat: "ink" | "stone" | "split" | "fade") => {
      const d = new Director(tableEnv(fixtureTable({ looks: { blob: { hit: "none", defeat } }, poses: { blob: ["idle"] } })));
      d.place(scene([{ id: "b", art: "blob" }]), 0);
      d.beat({ beat: "defeat", who: "b", how: "fall", weight: "medium" }, 1000, 400);
      return { d, r: rig(d, "b"), at: (t: number) => look(d, "b", t) };
    };
    const ink = go("ink");
    expect([ink.at(1150).ink, ink.at(1150).stone, ink.at(1399).drain > 0.9]).toEqual([true, false, true]);
    const stone = go("stone");
    expect([stone.at(1150).ink, stone.at(1150).stone, stone.at(1399).drain > 0.9]).toEqual([false, true, true]);
    const split = go("split");
    expect(split.at(1060).split).toBe(0);
    expect(split.at(1300).split).toBeGreaterThan(0.2);
    expect(split.at(1399).alpha).toBeLessThan(0.1);
    expect(split.at(1300).ink).toBe(false);
    const fade = go("fade");
    expect(fade.at(1399).alpha).toBeLessThan(0.05);
    expect(fade.at(1399).split + fade.at(1399).drain).toBe(0);
    for (const g of [ink, stone, split, fade]) expect(g.r.leaveAt).toBe(1400);
    // A figure whose look takes no flash never flashes.
    const none = go("fade");
    none.d.beat(hit("b", 9), 200, 300);
    expect(none.at(200).flash).toBe(false);
  });

  it("flees off the stage away from where it faces, fading, still facing the fight", () => {
    const d = stage([{ id: "e1" }]);
    d.beat({ beat: "defeat", who: "e1", how: "flee", weight: "medium" }, 100, 350);
    const r = rig(d, "e1");
    expect(r.slot.final()).toBeGreaterThan(1440);
    expect(r.side).toBe(-1);
    expect(look(d, "e1", 449).alpha).toBeLessThan(0.1);
    expect(r.leaveAt).toBe(450);
  });

  it("tells a status, a brace and a heal apart", () => {
    const d = stage([{ id: "e1" }, { id: "e2" }, { id: "e3" }]);
    d.beat({ beat: "status", who: "e1", glyph: "mark", delta: 1 }, 0, 460);
    d.beat({ beat: "guard", who: "e2", amount: 5 }, 120, 180);
    d.beat({ beat: "heal", who: "e3", amount: 4 }, 0, 300);
    // The status jolts back as its stamp lands; Block braces down; a heal stretches up.
    expect(rig(d, "e1").knock.at(180)).toBeCloseTo(6, 3);
    expect(rig(d, "e2").squash.at(210)).toBeCloseTo(0.045, 3);
    expect(rig(d, "e2").lift.at(210)).toBeCloseTo(4, 3);
    expect(rig(d, "e3").squash.at(120)).toBeCloseTo(-0.04, 3);
    // A status lost moves nothing.
    d.beat({ beat: "status", who: "e1", glyph: "mark", delta: -1 }, 1000, 460);
    expect(rig(d, "e1").knock.at(1180)).toBe(0);
  });

  it("walks each class in from its edge with its own stride and lands it with a settle", () => {
    for (const c of CLASSES) {
      const d = new Director(tableEnv());
      d.place(scene([]), 0);
      d.beat({ beat: "arrive", who: c.id, from: "right" }, 100, 350);
      d.place(scene([c]), 100);
      const r = rig(d, c.id);
      const each = c.w === "small" ? CLASS.small.bob.period : STRIDE.ms;
      const ms = Math.max(beat.walk, walkMs(r.slot.final() - (1440 + c.height * 0.6), 1440));
      const steps = Math.max(1, Math.round(ms / each));
      expect(r.walk, c.id).toMatchObject({ period: ms / steps, amp: STRIDE.bob[c.w] });
      expect(r.walk!.squash, c.id).toBeGreaterThan(0);
      expect(look(d, c.id, 100).x, c.id).toBeGreaterThan(1440);
      const land = r.walk!.t1;
      expect(r.squash.at(land), c.id).toBeCloseTo(0.04, 3);
      expect(r.squash.at(land + 220), c.id).toBeCloseTo(0, 3);
    }
  });
});

describe("defects", () => {
  // Regression (the first game's drawings stage): an attacker whose blow Block stopped stood 200 ms at the end of its
  // recoil before going home. It moves on every frame until it goes on.
  it("never stands an attacker at the end of its recoil", () => {
    const moving = (d: Director, who: FigureId, from: number, to: number) => {
      for (let u = from + 17; u < to; u += 17) expect(Math.abs(look(d, who, u).x - look(d, who, u - 17).x), `${who} ${u}`).toBeGreaterThan(0.1);
    };
    const blocked = stage([{ id: "e1" }]);
    blocked.beat(attack("e1", ["hero"]), 0, 100);
    const hs = 0.7 * windowPause(7, "medium");
    blocked.beat(hit("hero", 7, { blocked: true }), 100, 220 + windowPause(7, "medium"));
    moving(blocked, "e1", 100 + hs, 100 + 220 + windowPause(7, "medium") - 20);
    const open = stage([{ id: "e1" }]);
    open.beat(attack("e1", ["hero"]), 0, 100);
    open.beat(hit("hero", 7), 100, 302);
    moving(open, "e1", 100 + windowPause(7, "medium") + 40, 100 + 302 - 20);
  });

  it("brings a figure back to rest from a pose a beat gave it, blended, never cut", () => {
    const d = stage([{ id: "e1" }]);
    d.beat({ beat: "pose", who: "hero", pose: "guard" }, 0, 500);
    expect(look(d, "hero", 10).pose).toBe("guard");
    expect(look(d, "hero", 699).pose).toBe("guard");
    expect(look(d, "hero", 700)).toMatchObject({ pose: "idle", from: { pose: "guard", left: 1 } });
  });

  it("clears every move, mark, punch and pause on a skip, and the idle carries on without a jump", () => {
    const d = stage([CLASSES[2]!, { id: "e1" }]);
    d.beat(attack("e3", ["hero"], { weight: "heavy" }), 0, 180);
    d.beat(hit("hero", 12, { by: "heavy" }), 180, 360);
    d.beat({ beat: "defeat", who: "e1", how: "fall", weight: "medium" }, 200, 400);
    d.beat({ beat: "arrive", who: "e5", from: "right" }, 150, 350);
    d.place(scene([CLASSES[2]!, { id: "e5" }]), 150);
    d.snap();
    for (const [who, r] of d.rigs) {
      const s = look(d, who, 250);
      expect(s.x, who).toBe(r.slot.final());
      expect(s.y, who).toBe(r.feetY);
      expect(s.skew, who).toBe(0);
      expect(s.sx * s.sy, who).toBe(1);
    }
    expect(d.rigs.has("e1")).toBe(false);
    expect(d.fx).toEqual([]);
    expect(d.punchAt(185)).toBe(0);
    expect(d.pausedAt(185)).toBe(false);
    expect(d.moving(250)).toBe(false);
    expect(d.lit()).toBe("hero");
    const before = look(d, "hero", 250, { now: 5000, idles: true });
    const after = look(d, "hero", 250, { now: 5016, idles: true });
    expect(Math.abs((after.body!.rise - before.body!.rise) * 340)).toBeLessThan(0.5);
  });

  it("moves the light to who acts and back, and stands everyone else in a little of it", () => {
    const d = stage([{ id: "e1" }, { id: "e2" }]);
    expect(d.lit()).toBe("hero");
    expect(rig(d, "hero").pool.at(0)).toBe(1);
    expect(rig(d, "e1").pool.at(0)).toBeCloseTo(0.55, 5);
    d.beat({ beat: "turn", who: "e1" }, 100, 120);
    expect(rig(d, "e1").pool.at(220)).toBeCloseTo(1, 5);
    expect(rig(d, "hero").pool.at(400)).toBeCloseTo(0.55, 5);
    // A replay moves the light; the scene's `acting` takes it back only when none plays.
    d.place(scene([{ id: "e1" }, { id: "e2" }]), 300, true);
    expect(d.lit()).toBe("e1");
    d.place(scene([{ id: "e1" }, { id: "e2" }]), 300, false);
    expect(d.lit()).toBe("hero");
  });
});

describe("the off level", () => {
  it("moves nothing: every sample of every move is the rest, only poses and ink cut", () => {
    const d = stage([CLASSES[2]!, { id: "e1" }]);
    d.reduced = true;
    d.beat(attack("e3", ["hero"], { weight: "heavy" }), 0, 180);
    d.beat(hit("hero", 12, { by: "heavy" }), 180, 360);
    d.beat({ beat: "status", who: "e1", glyph: "mark", delta: 1 }, 0, 460);
    d.beat({ beat: "defeat", who: "e1", how: "fall", weight: "medium" }, 400, 400);
    for (const [who, r] of d.rigs)
      for (let t = 0; t < 900; t += 16) {
        const s = look(d, who, t, { level: "off", now: t, idles: true });
        expect(s.x).toBe(r.slot.final());
        expect(s.y).toBe(r.feetY);
        expect(s.skew + s.rotation).toBe(0);
        expect(s.sx * s.sy).toBe(1);
        expect(s.body).toBeNull();
      }
    expect(d.fx).toEqual([]);
    expect(d.punchAt(180)).toBe(0);
  });
});

describe("the hit pause", () => {
  it("is hitStop for every blow but a heavy one, which holds up to 140 ms (40 more at most)", () => {
    for (const amount of [0, 1, 6, 10, 14]) for (const w of ["small", "medium"] as const) expect(Math.max(hitStop(amount), windowPause(amount, w))).toBe(hitStop(amount));
    for (const amount of [1, 6, 14, 15, 30]) {
      const heavy = windowPause(amount, "heavy");
      expect(heavy).toBeGreaterThanOrEqual(hitStop(amount));
      expect(heavy).toBeLessThanOrEqual(140);
      expect(heavy - hitStop(amount)).toBeLessThanOrEqual(40);
    }
    expect(defeatMs("fall", "medium")).toBe(400);
    expect(defeatMs("flee", "boss")).toBe(350);
  });
});

describe("the level", () => {
  it("reads the setting: light by default and from a saved full, lively when chosen, off when reduced", () => {
    expect(motionLevel("system", false)).toBe("light");
    expect(motionLevel("full", false)).toBe("light");
    expect(motionLevel("lively", false)).toBe("lively");
    expect(motionLevel("reduced", false)).toBe("off");
    expect(motionLevel("system", true)).toBe("off");
    expect(motionLevel("lively", true)).toBe("lively");
  });
});
