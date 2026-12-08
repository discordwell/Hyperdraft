// Two enemies striking one after the other never cross through each other in a muddle (the owner's staging, BRIEF 5.4):
// a striker steps out in front of its row (the figure acting is drawn in front of its floor line, actors.ts `depthOf`)
// and walks home in front of it (director.ts `walkHome`), so no two figures that overlap swap places while they pass,
// and the next striker stepping out passes in front of the one going home. Read on the director's rigs while the real
// store plays the five-on-the-board reference fight (each of the five strikes Augie, the back ones past the front ones).
// Regression: a first build sent the striker home a step upstage, behind the row; Big Sal, out past the front Goon,
// swapped to behind him the frame his act ended, mid-pass.

import { describe, expect, it } from "vitest";
import { referenceSession } from "../../src/shared/hooks/fixtures.ts";
import type { Who } from "../../src/stage/director.ts";
import { depthOf } from "../../src/stage/actors.ts";
import { sample } from "../../src/stage/rig.ts";
import { endTurnEmpty, mount } from "./stage-harness.ts";

describe("two blows in a row", () => {
  it("passes the next striker in front of the one walking home, which goes behind the row, and never swaps two that overlap", () => {
    for (const level of ["light", "lively"] as const) {
      const m = mount();
      m.store.setSettings({ motion: level === "lively" ? "lively" : "full" });
      m.store.load(referenceSession("v2-crowd5"));
      m.run(400);
      const d = m.driver()!.director;
      d.level = level;
      endTurnEmpty(m);
      const floor = d.rigs.get(1)!.feetY;
      const order = new Map<string, number>();
      let homeward = 0;
      let passed = 0;
      for (let f = 0; f < 900 && (m.store.getSnapshot().busy || f < 60); f++) {
        m.run(16);
        const t = m.now();
        const lamp = d.lampHolder();
        const enemies = [...d.rigs.values()].filter((r) => typeof r.who === "number" && r.kind === "fighter" && r.leaveAt === null);
        const at = new Map(enemies.map((r) => [r.who, sample(r, t, { now: 0, reduced: false, drunk: 0, idles: false, level, scale: 1 })]));
        const depth = (who: Who) => depthOf(at.get(who)!.ground, false, floor, who === lamp, t < d.rigs.get(who)!.homing);
        for (const r of enemies) if (t < r.homing && r.who !== lamp) homeward++;
        for (const a of enemies)
          for (const b of enemies) {
            if (a.who >= b.who) continue;
            const sa = at.get(a.who)!;
            const sb = at.get(b.who)!;
            const key = `${String(a.who)}-${String(b.who)}`;
            // Their bodies overlap (a fifth of a figure's height either side of its feet).
            const overlap = Math.abs(sa.x - sb.x) < 0.2 * (a.height + b.height);
            const moving = !a.lunge.still(t) || !b.lunge.still(t);
            if (!overlap || !moving) {
              order.delete(key);
              continue;
            }
            const sign = Math.sign(depth(a.who) - depth(b.who));
            expect(sign, `${level} ${key} at ${Math.round(t)}: drawn at one depth while they pass`).not.toBe(0);
            // The one acting in front of any it passes; one going home in front of those standing.
            if (a.who === lamp || b.who === lamp) expect(sign, `${level} ${key} at ${Math.round(t)}`).toBe(a.who === lamp ? 1 : -1);
            const was = order.get(key);
            if (was !== undefined) expect(sign, `${level} ${key} at ${Math.round(t)}: drawn the other way round mid-pass`).toBe(was);
            order.set(key, sign);
            passed++;
          }
      }
      expect(homeward, level).toBeGreaterThan(20);
      expect(passed, level).toBeGreaterThan(5);
    }
  });

  // Found while building the step out: a striker killed on its way home (a blow back in its own act) slid on home while it
  // drained. It falls where it stands.
  it("drops a striker killed out of the row where it stands", () => {
    const m = mount();
    m.store.setSettings({ motion: "full" });
    m.store.load(referenceSession("v2-crowd5"));
    m.run(400);
    const d = m.driver()!.director;
    endTurnEmpty(m);
    for (let f = 0; f < 600 && !(d.rigs.get(5)!.homing > m.now()); f++) m.run(16);
    const r = d.rigs.get(5)!;
    const t = m.now();
    expect(r.homing, "the Mugger walking home").toBeGreaterThan(t);
    const out = r.lunge.at(t);
    expect(out).toBeGreaterThan(50);
    d.defeat(5, "killed", t);
    for (let u = t; u < t + 400; u += 16) expect(r.lunge.at(u), String(u - t)).toBeCloseTo(out, 6);
    expect(r.homing).toBe(Number.NEGATIVE_INFINITY);
  });

  // The join's look (defect 1): a striker stepped out and walked home at one even pace with its feet planted and a 4 px
  // bob, and its walk home read as a figure sliding backwards. It goes in strides: still at each landing, off the floor
  // between, both ways.
  it("steps a striker out of the row and walks it home in strides, still at each landing", () => {
    for (const level of ["light", "lively"] as const) {
      const m = mount({ prune: false });
      m.store.setSettings({ motion: level === "lively" ? "lively" : "full" });
      m.store.load(referenceSession("v2-crowd5"));
      m.run(400);
      const d = m.driver()!.director;
      d.level = level;
      endTurnEmpty(m);
      // Every walk a striker took out of the row and home, as laid on its rig.
      const walks = new Map<string, { readonly who: Who; readonly t0: number; readonly t1: number; readonly period: number; readonly amp: number }>();
      for (let f = 0; f < 900 && (m.store.getSnapshot().busy || f < 60); f++) {
        m.run(16);
        for (const r of d.rigs.values()) if (typeof r.who === "number" && r.kind === "fighter" && r.approach > 0 && r.walk !== null) walks.set(`${String(r.who)}@${r.walk.t0}`, { who: r.who, ...r.walk });
      }
      let landings = 0;
      for (const w of walks.values()) {
        const r = d.rigs.get(w.who);
        if (r === undefined) continue;
        const x = (t: number) => sample(r, t, { now: 0, reduced: false, drunk: 0, idles: false, level, scale: 1 }).x;
        const steps = Math.round((w.t1 - w.t0) / w.period);
        const mean = Math.abs(x(w.t1) - x(w.t0)) / (w.t1 - w.t0);
        // Lifted a man's 9 px (at light) mid-stride, not the old 4.
        expect(w.amp, `${level} ${String(w.who)}`).toBeGreaterThanOrEqual(5);
        for (let k = 1; k < steps; k++) {
          const land = w.t0 + k * w.period;
          // Within 4 ms of a landing it covers under a fifth of what its mean pace would.
          expect(Math.abs(x(land + 4) - x(land - 4)), `${level} ${String(w.who)} landing ${k}`).toBeLessThan(0.2 * mean * 8);
          landings++;
        }
      }
      expect(walks.size, level).toBeGreaterThanOrEqual(4);
      expect(landings, level).toBeGreaterThan(6);
    }
  });

  it("clears a step out and a walk home on a skip: every figure stands in its slot", () => {
    const m = mount();
    m.store.setSettings({ motion: "full" });
    m.store.load(referenceSession("v2-crowd5"));
    m.run(400);
    const d = m.driver()!.director;
    endTurnEmpty(m);
    // Into the second Goon's step out, while the first walks home.
    for (let f = 0; f < 600 && !(d.rigs.get(2)!.approach > 0 && d.rigs.get(2)!.lunge.at(m.now()) > 20); f++) m.run(16);
    expect(d.rigs.get(2)!.lunge.at(m.now())).toBeGreaterThan(20);
    m.store.skip();
    m.store.skip();
    m.run(16);
    const t = m.now();
    for (const r of d.rigs.values()) {
      if (r.kind !== "fighter") continue;
      expect(r.lunge.at(t), String(r.who)).toBe(0);
      expect(r.approach, String(r.who)).toBe(0);
      expect(r.walk, String(r.who)).toBeNull();
      expect(r.homing, String(r.who)).toBe(Number.NEGATIVE_INFINITY);
    }
  });
});

