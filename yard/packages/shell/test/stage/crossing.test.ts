// Blows from across the stage, through a real replayer (the owner's staging, BRIEF 5.4: a blow reaches the one it
// hits). A figure too far to reach its victim steps out, strikes so its drawing's far end lands in the victim as drawn
// on the number's frame, and walks home in front of those it passes; the next striker passes in front of it; one that
// falls on its way home falls where it stands; a skip stands everyone back in place.

import { describe, expect, it } from "vitest";
import type { FigureId } from "../../src/game.ts";
import { depthOf } from "../../src/stage/actors.ts";
import { sample } from "../../src/stage/rig.ts";
import type { Cast } from "./fixture.ts";
import { act } from "./fixture.ts";
import { mount } from "./stage-harness.ts";

/** A row of five facing the hero, the far ones well out of reach. */
const ROW: readonly Cast[] = [760, 900, 1040, 1180, 1320].map((x, i) => ({ id: `e${i + 1}`, x, art: i % 2 === 0 ? "duelist" : "blob", weight: i === 2 ? "heavy" : "medium", height: i === 2 ? 388 : 340 }));

/**
 * The drawings' reach as a figure's own share of its height: its front 0.3 ahead, its far end 0.62 up, the hero's front
 * 0.25.
 */
const front = (who: FigureId) => (who === "hero" ? 0.25 * 340 : 0.3 * (ROW.find((c) => c.id === who)?.height ?? 340));
const ENV = { front: (who: FigureId) => front(who), endUp: (who: FigureId) => 0.62 * (ROW.find((c) => c.id === who)?.height ?? 340) };

describe("a blow from across the stage", () => {
  it("lands its far end in its victim's body on its number's frame, from every place in the row", () => {
    for (const c of ROW) {
      const m = mount(ROW, { env: ENV });
      m.play(act(c.id, "hero", { amount: 8 }));
      m.settle();
      const t = m.cues.find((x) => x.d.beats.some((b) => b.beat === "hit"))!.t;
      const a = m.look(c.id, t)!;
      const v = m.look("hero", t)!;
      // As the stage draws them: the attacker's far end (its front, leaned with its stretch), the hero's front.
      const end = a.x - front(c.id) * a.sx + Math.sin(a.skew) * 0.62 * c.height! * a.sy;
      expect(v.x + front("hero") * v.sx - end, c.id).toBeCloseTo(24, 1);
    }
  });

  it("leaves a shot and a throw where they stand, their attacks no longer", () => {
    for (const swing of ["shot", "throw"] as const) {
      const m = mount(ROW, { env: ENV });
      const slot = m.look("e5", 0)!.x;
      m.play(act("e5", "hero", { swing }));
      m.settle();
      const t = m.cues.find((x) => x.d.beats.some((b) => b.beat === "hit"))!.t;
      const start = m.cues.find((x) => x.d.beats.some((b) => b.beat === "attack"))!.t;
      expect(t - start, swing).toBe(100);
      for (let u = start; u < t + 300; u += 16) expect(m.look("e5", u)!.x, `${swing} ${u}`).toBeGreaterThanOrEqual(slot - 30);
    }
  });

  // Regression (filmed in one game, 2026-12-25): one with a rope in his hand went out to his victim as if he struck with it, over
  // whoever stood between.
  it("leaves one that stays in its place, with a short lunge at its blow, and has it go out again for its next", () => {
    const m = mount(ROW, { env: ENV });
    const slot = m.look("e5", 0)!.x;
    const blow = (stays: boolean) => {
      const n = m.cues.length;
      m.play(act("e5", "hero", stays ? { stays } : {}));
      m.settle();
      const now = m.cues.slice(n);
      const [start, t] = (["attack", "hit"] as const).map((beat) => now.find((x) => x.d.beats.some((b) => b.beat === beat))!.t) as [number, number];
      m.run(600);
      return { takes: t - start, start, t };
    };
    const from = blow(true);
    expect(from.takes).toBe(100);
    for (let u = from.start; u < from.t + 600; u += 16) expect(slot - m.look("e5", u)!.x, `${u}`).toBeLessThan((ROW[4]!.x! - ROW[3]!.x!) / 2);
    expect(slot - m.look("e5", from.t)!.x).toBeGreaterThan(20);
    expect(m.look("e5", from.t + 600)!.x).toBeCloseTo(slot, 1);
    const out = blow(false);
    expect(out.takes).toBeGreaterThan(200);
    expect(slot - m.look("e5", out.t)!.x).toBeGreaterThan(300);
  });
});

describe("two blows in a row", () => {
  it("passes the next striker in front of the one walking home, and never swaps two that overlap mid-pass", () => {
    for (const motion of ["full", "lively"] as const) {
      const m = mount(ROW, { motion, env: ENV });
      const d = m.driver.director;
      m.play(ROW.flatMap((c) => [...act(c.id, "hero", { amount: 3 })]));
      const order = new Map<string, number>();
      let homeward = 0;
      let passed = 0;
      for (let f = 0; f < 900 && (m.replayer.busy() || f < 60); f++) {
        m.run(16);
        const t = m.now();
        const lit = d.lit();
        const foes = [...d.rigs.values()].filter((r) => r.who !== "hero" && r.leaveAt === null);
        const at = new Map(foes.map((r) => [r.who, sample(r, t, { now: 0, reduced: false, idles: false, level: motion === "lively" ? "lively" : "light", scale: 1 })]));
        const depth = (who: FigureId) => depthOf(at.get(who)!.ground, who === lit, t < d.rigs.get(who)!.homing);
        for (const r of foes) if (t < r.homing && r.who !== lit) homeward++;
        for (const a of foes)
          for (const b of foes) {
            if (a.who >= b.who) continue;
            const sa = at.get(a.who)!;
            const sb = at.get(b.who)!;
            const key = `${a.who}-${b.who}`;
            const overlap = Math.abs(sa.x - sb.x) < 0.2 * (a.height + b.height);
            const moving = !a.lunge.still(t) || !b.lunge.still(t);
            if (!overlap || !moving) {
              order.delete(key);
              continue;
            }
            const sign = Math.sign(depth(a.who) - depth(b.who));
            expect(sign, `${motion} ${key} at ${Math.round(t)}: drawn at one depth while they pass`).not.toBe(0);
            if (a.who === lit || b.who === lit) expect(sign, `${motion} ${key} at ${Math.round(t)}`).toBe(a.who === lit ? 1 : -1);
            const was = order.get(key);
            if (was !== undefined) expect(sign, `${motion} ${key} at ${Math.round(t)}: drawn the other way round mid-pass`).toBe(was);
            order.set(key, sign);
            passed++;
          }
      }
      expect(homeward, motion).toBeGreaterThan(20);
      expect(passed, motion).toBeGreaterThan(5);
    }
  });

  // Found while building the first game's step out: a striker felled on its way home slid on home while it drained.
  it("drops a striker that falls away from its place where it stands", () => {
    const m = mount(ROW, { env: ENV });
    const d = m.driver.director;
    m.play([...act("e5", "hero"), { e: "fall", who: "e5", how: "fall" }]);
    for (let f = 0; f < 600 && !(d.rigs.get("e5")!.leaveAt !== null); f++) m.run(16);
    const r = d.rigs.get("e5")!;
    const t = m.now();
    const out = r.lunge.at(t);
    expect(out).toBeGreaterThan(50);
    for (let u = t; u < r.leaveAt!; u += 16) expect(r.lunge.at(u), String(u)).toBeCloseTo(out, 3);
  });

  it("stands every figure back in place on a skip, out of its step and off its walk home", () => {
    const m = mount(ROW, { env: ENV });
    m.play(ROW.flatMap((c) => act(c.id, "hero")));
    for (let f = 0; f < 200 && !m.driver.director.rigs.get("e5")!.lunge.at(m.now()); f++) m.run(16);
    m.run(200);
    m.replayer.skip();
    m.replayer.skip();
    m.run(16);
    for (const [who, r] of m.driver.director.rigs) {
      const s = m.look(who, m.now())!;
      expect(s.x, who).toBeCloseTo(r.slot.final(), 5);
      expect(r.walk, who).toBeNull();
      expect(m.now() < r.homing, who).toBe(false);
    }
  });
});
