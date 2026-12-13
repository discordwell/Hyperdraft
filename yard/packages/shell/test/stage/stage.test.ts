// The stage driven by a real replayer: a fixture log laid out by the shell's timings, delivered on a manual clock, the
// scene placed after every frame as React renders. What the first game's stage tests held through its store, held here
// through beats on the fixture's two figure kinds.

import { describe, expect, it } from "vitest";
import type { Delivered, FigureId, Log } from "../../src/game.ts";
import { beat } from "../../src/stage/director.ts";
import type { Cast, FxEvent } from "./fixture.ts";
import { act } from "./fixture.ts";
import { mount } from "./stage-harness.ts";

const isHit = (d: Delivered<FxEvent>) => d.beats.some((b) => b.beat === "hit");
const isArrival = (d: Delivered<FxEvent>) => d.beats.some((b) => b.beat === "arrive");
const startOf = (cues: readonly { readonly d: Delivered<FxEvent>; readonly t: number }[], label: string) => cues.find((c) => c.d.cue.t === "block" && c.d.cue.edge === "start" && c.d.cue.block.label === label)!.t;
const endOf = (cues: readonly { readonly d: Delivered<FxEvent>; readonly t: number }[], label: string) => cues.find((c) => c.d.cue.t === "block" && c.d.cue.edge === "end" && c.d.cue.block.label === label)!.t;

/** A figure too far from the hero to reach him from where it stands, and a blob beside it. */
const FAR: readonly Cast[] = [{ id: "e1", x: 1150 }, { id: "e2", art: "blob", x: 1310 }];

describe("the stage", () => {
  it("plays a far attacker's hit as a step out, a wind-up, the strike, the impact with its pause, and the walk home", () => {
    const m = mount(FAR);
    const slot = m.look("e1", m.now())!.x;
    const heroAt = m.look("hero", m.now())!.x;
    m.play(act("e1", "hero"));
    m.settle();
    const hit = m.cues.find((c) => isHit(c.d))!;
    const t = hit.t;
    const start = startOf(m.cues, "e1");
    expect(m.look("e1", start)!.x).toBeCloseTo(slot, 3);
    // Out toward the hero first (BRIEF 5.4: a blow reaches the one it hits), then drawn back from there, at rest.
    let out = slot;
    for (let u = start; u < t - 45; u += 8) out = Math.min(out, m.look("e1", u)!.x);
    expect(out).toBeLessThan(slot - 40);
    const windUp = m.look("e1", t - 45)!;
    expect(windUp.x).toBeGreaterThan(out + 10);
    expect(windUp.x).toBeLessThan(slot);
    // In its pictured attack pose from its step out (ask T7-attack-hold).
    expect(windUp.pose).toBe("attack");
    // The travel in ends on the blow the replay laid.
    expect(m.look("e1", t - 5)!.x).toBeLessThan(windUp.x - 20);
    const attacker = m.look("e1", t + 40)!;
    const hero = m.look("hero", t + 40)!;
    expect(attacker.pose).toBe("attack");
    expect(slot - attacker.x).toBeGreaterThan(60);
    expect(hero.pose).toBe("hit");
    expect(hero.flash).toBe(true);
    expect(heroAt - hero.x).toBeGreaterThan(10);
    // The pause: the attacker holds its lunge through it.
    expect(m.look("e1", t + 30)!.x).toBe(m.look("e1", t)!.x);
    // Home at rest once it has walked back; the hero stands where he stood.
    const end = endOf(m.cues, "e1");
    const after = m.look("e1", Math.max(end + beat.ret, t + hit.d.dur + beat.walkMax) + 10)!;
    expect(after.pose).toBe("idle");
    expect(Math.abs(after.x - slot)).toBeLessThan(1);
    expect(Math.abs(m.look("hero", end + 600)!.x - heroAt)).toBeLessThan(1);
    expect(m.look("hero", end + 600)!.pose).toBe("idle");
  });

  // The first game's regression (2026-12-03): the arrival's cue lands before React places the new figure, so the stage
  // found no figure and arrivals never moved.
  it("walks an arriving figure in from its edge, out of the dark", () => {
    const m = mount([...FAR, { id: "e3", art: "blob", x: 1000 }], { gone: ["e3"] });
    m.play([{ e: "enter", who: "e3", from: "right" }]);
    m.settle();
    const arrival = m.cues.find((c) => isArrival(c.d))!;
    const landed = m.look("e3", arrival.t + beat.walkMax + 50)!;
    const walking = m.look("e3", arrival.t + 60)!;
    expect(walking.x).toBeGreaterThan(landed.x + 100);
    expect(walking.value).toBeLessThan(0.5);
    expect(landed.value).toBe(1);
    expect(landed.x).toBeCloseTo(1000, 3);
  });

  // The first game's regression (2026-12-03): a skip delivers the rest of the replay as snaps, and a stage that ignored
  // snaps left its figures mid-move.
  it("leaves no one mid-move after a skip", () => {
    const m = mount(FAR);
    m.play([...act("e1", "hero", { hits: 2 }), ...act("e2", "hero")]);
    for (let i = 0; i < 200 && !m.cues.some((c) => isHit(c.d)); i++) m.run(16);
    m.run(40);
    expect(m.look("e1", m.now())!.pose).toMatch(/^attack/);
    m.replayer.skip();
    m.replayer.skip();
    m.run(16);
    expect(m.replayer.busy()).toBe(false);
    const t = m.now();
    for (const [who, r] of m.driver.director.rigs) {
      const s = m.look(who, t)!;
      expect(s.pose, who).toBe(r.rest);
      expect(s.x, who).toBeCloseTo(r.slot.final(), 5);
      expect(s.ink, who).toBe(false);
    }
  });

  // The first game's regression (2026-12-03): a stage timed on the page's clock fell behind the replay at Fast and on a
  // skip. Its time is the replay's: Fast doubles it, a skip quadruples it.
  it("runs the stage at the replay's speed: Fast doubles it, a skip quadruples it", () => {
    const m = mount(FAR, { speed: "fast" });
    m.play([...act("e1", "hero", { hits: 3 }), ...act("e2", "hero", { hits: 3 })]);
    m.run(16);
    const a = m.now();
    m.run(96);
    expect(m.now() - a).toBeCloseTo(192, 0);
    m.replayer.skip();
    const b = m.now();
    m.run(48);
    expect(m.now() - b).toBeCloseTo(48 * 4 * 2, 0);
  });

  it("keeps every cut and drops every move under reduced motion", () => {
    const m = mount(FAR, { motion: "reduced" });
    const slot = m.look("e1", m.now())!.x;
    const heroAt = m.look("hero", m.now())!.x;
    m.play(act("e1", "hero"));
    for (let i = 0; i < 300 && !m.cues.some((c) => isHit(c.d)); i++) m.run(8);
    m.run(40);
    const attacker = m.look("e1", m.now())!;
    const hero = m.look("hero", m.now())!;
    expect(attacker.pose).toBe("attack");
    expect(attacker.x).toBe(slot);
    expect(hero.pose).toBe("hit");
    expect(hero.x).toBe(heroAt);
    expect(hero.flash).toBe(false);
    expect(hero.rotation).toBe(0);
  });

  it("ends every replay with each figure at rest and the light back where the scene stands it", () => {
    // Many logs, made from a seed: blows by every kind of swing and weight on either side, statuses, braces, arrivals
    // and falls, in the order a fight might give them.
    let seed = 7;
    const rand = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
    const pick = <T>(xs: readonly T[]): T => xs[Math.floor(rand() * xs.length)]!;
    let checked = 0;
    for (let n = 0; n < 60; n++) {
      const cast: Cast[] = [0, 1, 2, 3].map((i) => ({ id: `e${i}`, art: pick(["duelist", "blob"] as const), weight: pick(["small", "medium", "heavy", "boss"] as const), x: 760 + 170 * i, height: 200 + Math.round(rand() * 180) }));
      const m = mount(cast, { prune: true, gone: ["e3"], ...(n % 4 === 3 ? { motion: "lively" as const } : {}) });
      const standing: FigureId[] = ["hero", "e0", "e1", "e2"];
      const log: Log<FxEvent>[number][] = [];
      for (let k = 0; k < 4; k++) {
        const who = pick(standing);
        const at = who === "hero" ? pick(standing.filter((s) => s !== "hero")) : "hero";
        if (at === undefined) break;
        log.push(...act(who, at, { hits: 1 + Math.floor(rand() * 3), amount: 2 + Math.floor(rand() * 18), swing: pick(["blow", "raise", "bite", "shot", "throw", "sweep"] as const), blocked: rand() < 0.2 }));
        const roll = rand();
        if (roll < 0.15) log.push({ e: "mark", who: at, glyph: "mark", n: 1 });
        else if (roll < 0.3) log.push({ e: "brace", who, n: 5 });
        else if (roll < 0.5 && at !== "hero") {
          log.push({ e: "fall", who: at, how: rand() < 0.8 ? "fall" : "flee" });
          standing.splice(standing.indexOf(at), 1);
        }
      }
      if (n % 2 === 0) log.push({ e: "enter", who: "e3", from: pick(["left", "right"] as const) });
      m.play(log);
      m.settle();
      m.run(1500);
      const d = m.driver.director;
      const t = m.now();
      expect(d.lit(), String(n)).toBe("hero");
      for (const [who, r] of d.rigs) {
        const s = m.look(who, t)!;
        const at = `${n} ${who}`;
        expect(r.leaveAt, at).toBeNull();
        expect(s.pose, at).toBe(r.rest);
        expect(s.x, at).toBeCloseTo(r.slot.final(), 3);
        expect(s.y, at).toBeCloseTo(r.feetY, 3);
        expect(s.ink, at).toBe(false);
        expect(s.drain, at).toBe(0);
        expect(s.alpha, at).toBe(1);
        expect(s.pool, at).toBeCloseTo(who === "hero" ? 1 : 0.55, 3);
      }
      expect(d.fx.filter((f) => f.t1 > t)).toEqual([]);
      expect(d.moving(t)).toBe(false);
      checked++;
    }
    expect(checked).toBe(60);
  });
});
