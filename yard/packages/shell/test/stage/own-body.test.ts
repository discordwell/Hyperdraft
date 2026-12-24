// A body that goes and falls by itself (cinema/figure/) is told of it by the stage, on the stage's own times: its blow
// lands when it always did, and it is gone when it always was.

import { describe, expect, it } from "vitest";
import type { Told } from "../../src/stage/director.ts";
import { Director } from "../../src/stage/director.ts";
import type { Cast } from "./fixture.ts";
import { act, fixtureTable, scene, tableEnv } from "./fixture.ts";
import type { Mounted } from "./stage-harness.ts";
import { mount } from "./stage-harness.ts";

const CAST: readonly Cast[] = [{ id: "foe", art: "blob", x: 1100 }];
const BODY = { gait: () => ({ stride: 90, jolt: 4 }), falls: () => [{ at: 320, hard: 1 }] };
const KILL = { e: "kill", who: "foe", amount: 20 } as const;

/** What it is told at each moment, for as long as it is on the stage. */
const toldEach = (m: Mounted, ms: number): readonly (Told | null)[] => Array.from({ length: Math.ceil(ms / 8) }, () => {
  m.run(8, 8);
  const r = m.driver.director.rigs.get("foe");
  return r === undefined ? [] : [m.driver.director.toldOf(r, m.now())];
}).flat();

describe("a body that goes and falls by itself", () => {
  it("is told of whole strides out to its blow and of whole strides home, and its blow lands when any other's does", () => {
    const lands = [{}, BODY].map((env) => {
      const m = mount(CAST, { env });
      m.play(act("foe", "hero", { amount: 5 }));
      const all = toldEach(m, 2400), steps = all.flatMap((t) => t?.steps ?? []);
      if (env === BODY) {
        const out = steps.filter((s) => s.way === -1), home = steps.filter((s) => s.way === 1);
        expect(out.length).toBeGreaterThan(5);
        expect(home.length).toBeGreaterThan(5);
        for (const s of steps) {
          expect(s.at).toBeLessThanOrEqual(s.of);
          expect(Number.isInteger(s.of)).toBe(true);
        }
        // It winds up, is held in its blow where it landed, and lets go of it bit by bit, not at a stroke.
        const swing = all.map((t) => (t?.swing === undefined ? 0 : t.swing.at < 1 ? -t.swing.at : t.swing.left)), landed = swing.indexOf(1);
        expect(Math.min(...swing)).toBeLessThan(-0.8);
        expect(swing.slice(landed, landed + 5)).toEqual([1, 1, 1, 1, 1]);
        for (let i = landed + 1; i < swing.length; i++) expect(swing[i - 1]! - swing[i]!, `at ${i * 8} ms`).toBeLessThan(0.1);
      } else expect(steps).toEqual([]);
      return m.cues.map((c) => Math.round(c.t));
    });
    expect(lands[1]).toEqual(lands[0]);
  });

  // Regression (a stranger's film, 2026-12-23): she was thrown back on the very frame a bayonet landed, which so ended in
  // the air before her.
  it("has what it struck with on a body that answers for a moment, two pictures at the least at either pace, and only then throws it, who is home when it always was", () => {
    for (const speed of ["normal", "fast"] as const) {
      const runs = [{ ...BODY }, { ...BODY, strikes: () => true, answers: () => true }].map((env) => {
        const m = mount(CAST, { env, speed });
        m.play(act("foe", "hero", { amount: 5 }));
        const shoved: number[] = [], on: (number | undefined)[] = [];
        let lands = -1, home = -1;
        for (let t = 0; t < 3000; t += 8) {
          m.run(8, 8);
          const hero = m.driver.director.rigs.get("hero")!, at = m.now();
          if (hero.took === null) continue;
          if (lands < 0) lands = hero.took.t;
          shoved.push(Math.abs(hero.knock.at(at)));
          on.push(m.driver.director.toldOf(hero, at)?.struck?.on);
          if (home < 0 && at > lands + 100 && hero.knock.at(at) === 0) home = at - lands;
        }
        return { shoved, on, lands, home, cues: m.cues.map((c) => Math.round(c.t)) };
      }), [other, own] = runs as [(typeof runs)[number], (typeof runs)[number]];
      expect(own.cues, speed).toEqual(other.cues);
      expect(other.shoved[0], speed).toBeGreaterThan(5);
      const still = own.shoved.findIndex((by) => by > 0) * 8;
      expect(still, speed).toBeGreaterThanOrEqual(speed === "fast" ? 48 : 80);
      expect(still, speed).toBeLessThan(130);
      expect(Math.max(...own.shoved), speed).toBeGreaterThan(0.8 * Math.max(...other.shoved));
      expect(own.on[0], speed).toBeGreaterThanOrEqual(still - 8);
      expect(own.home, speed).toBeLessThanOrEqual(other.home + 8);
    }
  });

  it("has hold of one that answers where its attack says it pulls: brought to it, let go, and in its place again no later than one that is thrown", () => {
    const [thrown, pulled] = [false, true].map((pulls) => {
      const d = new Director({ ...tableEnv(), ...BODY, strikes: () => true, answers: () => true });
      d.place(scene(CAST), 0);
      for (let t = 0; t <= 800; t += 16) d.present(t);
      const lands = 1200, foe = d.rigs.get("foe")!, hero = d.rigs.get("hero")!;
      d.beat({ beat: "attack", who: "foe", at: ["hero"], hits: 1, swing: "blow", weight: "medium", ...(pulls ? { pulls: true } : {}) }, 800, lands - 800, []);
      d.beat({ beat: "hit", who: "hero", amount: 6, blocked: false, by: "medium" }, lands, 296, []);
      const all = Array.from({ length: 80 }, (_, i) => lands + 8 * i).map((t) => ({ t: t - lands, by: hero.knock.at(t), foe: foe.lunge.at(t), told: d.toldOf(hero, t)?.struck ?? null }));
      return { all, home: all.findLast((a) => Math.abs(a.by) > 0.5)!.t };
    }) as [{ all: { t: number; by: number; foe: number; told: Told["struck"] }[]; home: number }, { all: { t: number; by: number; foe: number; told: Told["struck"] }[]; home: number }];
    const most = (of: typeof pulled, sign: 1 | -1): number => Math.max(...of.all.map((a) => sign * a.by));
    expect(most(thrown, 1)).toBeGreaterThan(10);
    expect(most(pulled, 1)).toBeLessThan(1);
    expect(most(pulled, -1)).toBeGreaterThan(10);
    expect(pulled.all[1]!.told).toMatchObject({ pulled: true });
    expect(thrown.all[1]!.told).not.toHaveProperty("pulled");
    // It goes back with whom it has, so that neither goes through the other.
    const at = pulled.all.find((a) => a.by === -most(pulled, -1))!;
    expect(pulled.all[0]!.foe - at.foe).toBeGreaterThan(0.6 * most(pulled, -1));
    expect(pulled.home).toBeLessThanOrEqual(thrown.home);
  });

  it("does not go home from the blow that ends one: it comes up to them where that has thrown them, and looks down at them", () => {
    const WAY = 1250, lands = 1200, blows = { near: "blow", far: "shot" } as const;
    const [near, far, plain] = [[blows.near, true], [blows.far, true], [blows.near, false]].map(([swing, ends]) => {
      const d = new Director({ ...tableEnv(), ...BODY, strikes: () => true, answers: () => true });
      d.place(scene(CAST), 0);
      for (let t = 0; t <= 800; t += 16) d.present(t);
      d.beat({ beat: "attack", who: "foe", at: ["hero"], hits: 1, swing: swing as "blow" | "shot", weight: "medium" }, 800, lands - 800, []);
      d.beat({ beat: "hit", who: "hero", amount: 2, blocked: false, by: "medium", ...(ends ? { ends: true as const, pause: 200 } : {}) }, lands, ends ? WAY : 300, []);
      const foe = d.rigs.get("foe")!, hero = d.rigs.get("hero")!;
      const x = (t: number) => foe.slot.at(t) + foe.side * foe.lunge.at(t), lies = (t: number) => hero.slot.at(t) - hero.side * hero.knock.at(t);
      return { far: (t: number) => Math.abs(x(lands + t) - lies(lands + t)) / foe.height, thrown: hero.knock.at(lands + WAY), head: lies(lands + WAY) - hero.height, home: foe.slot.final() - x(lands + WAY), told: (t: number) => ({ hero: d.toldOf(hero, lands + t)!, foe: d.toldOf(foe, lands + t) }) };
    }) as [Over, Over, Over];
    type Over = { far(t: number): number; thrown: number; head: number; home: number; told(t: number): { hero: Told; foe: Told | null } };
    for (const over of [near, far]) {
      expect(over.far(WAY)).toBeLessThan(0.6);
      expect(over.far(WAY - 100)).toBeCloseTo(over.far(WAY), 1);
      expect(over.thrown).toBeGreaterThan(5);
      // All of whoever lies there is on the stage.
      expect(over.head).toBeGreaterThan(0);
      expect(over.told(WAY).foe?.over).toBe(1);
      expect(over.told(20).foe?.over).toBeUndefined();
      expect(over.told(20).hero.struck?.hard).toBe(1);
    }
    expect(plain.told(20).hero.struck!.hard).toBeLessThan(0.3);
    expect(plain.told(WAY).foe?.over).toBeUndefined();
    expect(Math.abs(plain.home)).toBeLessThan(1);
  });

  // Regression: the second of two stabs went up into the air over her, as the first had, which her Block had thrown off.
  it("has its blow thrown up by the Block that met it, and not the next one of the same attack, which goes through", () => {
    const table = fixtureTable(), looks = (art: string) => ({ ...table.looks(art), ...(art === "duelist" ? { blocks: "stands" as const } : {}) });
    const off = [[true, true], [true, false], [false, true]].map((met) => {
      const d = new Director({ ...tableEnv({ ...table, looks }), ...BODY, strikes: () => true, answers: () => true });
      d.place(scene(CAST), 0);
      for (let t = 0; t <= 800; t += 16) d.present(t);
      const foe = d.rigs.get("foe")!, lands = 1200, apart = 500;
      d.beat({ beat: "attack", who: "foe", at: ["hero"], hits: 2, swing: "blow", weight: "medium" }, 800, lands - 800, []);
      for (const [i, blocked] of met.entries()) d.beat({ beat: "hit", who: "hero", amount: 6, blocked, by: "medium" }, lands + apart * i, apart, []);
      return Math.max(...Array.from({ length: 30 }, (_, i) => d.toldOf(foe, lands + apart + 8 * i)?.swing?.off ?? 0));
    });
    expect(off[0]).toBeGreaterThan(0.5);
    expect(off[1]).toBe(0);
    expect(off[2]).toBeGreaterThan(0.5);
  });

  it("stands on over them where it has come to, on the page that says so, without a step", () => {
    const d = new Director({ ...tableEnv(), ...BODY, strikes: () => true, answers: () => true }), lands = 1200, END = lands + 1250;
    d.place(scene(CAST), 0);
    d.beat({ beat: "attack", who: "foe", at: ["hero"], hits: 1, swing: "blow", weight: "medium" }, 800, lands - 800, []);
    d.beat({ beat: "hit", who: "hero", amount: 2, blocked: false, by: "medium", ends: true, pause: 200 }, lands, 1250, []);
    const foe = d.rigs.get("foe")!, x = (t: number) => foe.slot.at(t) + foe.side * foe.lunge.at(t), there = x(END), then = scene(CAST);
    d.place({ ...then, figures: then.figures.map((f) => (f.id === "foe" ? { ...f, feet: { ...f.feet, x: there }, over: true as const } : f)) }, END);
    for (const t of [0, 100, 400, 2000]) {
      expect(x(END + t)).toBeCloseTo(there, 0);
      expect(d.toldOf(foe, END + t)).toMatchObject({ over: 1 });
      expect(d.toldOf(foe, END + t)?.steps).toBeUndefined();
    }
  });

  it("is told how long it has been falling, and is gone from the stage no later than any other", () => {
    const gone = [{}, BODY].map((env) => {
      const m = mount(CAST, { env, prune: true });
      m.play([{ block: "act", label: "hero", children: [KILL] }]);
      const all = toldEach(m, 4000), felled = all.flatMap((t) => t?.felled ?? []);
      if (env === BODY) {
        expect(felled.length).toBeGreaterThan(20);
        expect(felled.every((f, i) => i === 0 || f.ms > felled[i - 1]!.ms)).toBe(true);
      } else expect(felled).toEqual([]);
      return all.length * 8;
    });
    expect(gone[1]!).toBeLessThan(4000);
    expect(gone[1]!).toBeLessThanOrEqual(gone[0]! + 160);
  });

  // Regression (2026-12-24): a boss nobody's blow fells, Velvet as the Receiver takes her, stood upright and faded out.
  it("goes down as it does where it is a boss that no blow has felled", () => {
    const m = mount([{ ...CAST[0]!, weight: "boss" }], { env: BODY, prune: true });
    m.play([{ block: "act", label: "hero", children: [KILL] }]);
    const felled = toldEach(m, 4000).flatMap((t) => t?.felled ?? []);
    expect(Math.max(...felled.map((f) => f.ms))).toBeGreaterThan(BODY.falls()[0]!.at);
  });

  it("may take its own time to go over, and nobody waits for it", () => {
    const [quick, slow] = [320, 580].map((at) => {
      const m = mount(CAST, { env: { ...BODY, falls: () => [{ at, hard: 1 }] }, prune: true });
      m.play([{ block: "act", label: "hero", children: [KILL] }, ...act("hero", "foe", { amount: 1 })]);
      const all = toldEach(m, 4000);
      return { cues: m.cues.map((c) => Math.round(c.t)), lies: Math.max(...all.flatMap((t) => t?.felled?.ms ?? [])) };
    });
    expect(slow!.cues).toEqual(quick!.cues);
    expect(slow!.lies).toBeGreaterThan(580);
  });

  // Regression (filmed 2026-12-24): thrown by her last blow, Lord Alabaster knelt down in the air over his own shadow, for as long as he took to go down.
  it("is thrown off its feet by a blow built up to and is soon on the ground again, however long it takes to go down", () => {
    const m = mount(CAST, { env: { ...BODY, falls: () => [{ at: 500, hard: 1 }, { at: 1400, hard: 1 }] }, prune: false });
    m.play([{ block: "act", label: "hero", children: [{ e: "fell", who: "foe", amount: 12, force: 1 }, { e: "fall", who: "foe", how: "fall" }] }]);
    m.settle();
    const r = m.driver.director.rigs.get("foe")!, fell = r.fellAt!, off = (ms: number) => -r.lift.at(fell + ms);
    expect(off(240)).toBeGreaterThan(20);
    expect([600, 900, 1400].map(off)).toEqual([0, 0, 0].map(() => expect.closeTo(0, 3)));
  });

  it("is seen until it lies, though another comes in while it goes over, and then makes room", () => {
    const m = mount(CAST, { env: { ...BODY, falls: () => [{ at: 580, hard: 1 }] }, prune: true });
    m.play([{ block: "act", label: "hero", children: [KILL] }, { e: "enter", who: "other", from: "right" }]);
    const seen: { readonly ms: number; readonly alpha: number }[] = [];
    let fell = 0;
    for (let i = 0; i < 400; i++) {
      m.run(8, 8);
      const d = m.driver.director, r = d.rigs.get("foe"), ms = r === undefined ? undefined : d.toldOf(r, m.now())?.felled?.ms;
      if (ms === undefined) continue;
      fell = m.now() - ms;
      seen.push({ ms, alpha: m.look("foe", m.now())?.alpha ?? 0 });
    }
    const comes = m.cues.find((c) => c.d.beats.some((b) => b.beat === "arrive"))!.t;
    expect(comes - fell).toBeLessThan(580);
    expect(seen.filter((x) => x.ms < 580 && x.alpha < 1)).toEqual([]);
    expect(Math.max(...seen.map((x) => x.ms))).toBeLessThanOrEqual(580 + 250);
  });

  it("is told how far its blow has carried it for as long as the blow is on it, on a page that forgets what is over", () => {
    // Home from a kick a Bailiff's hoof stood out behind him at his hip: of a way that was forgotten he was told that he was still going forward, by all of it.
    const [kept, forgets] = [false, true].map((prune) => {
      const m = mount(CAST, { env: { ...BODY, strikes: () => true }, prune });
      m.play(act("foe", "hero", { amount: 5 }));
      return toldEach(m, 2400).map((t) => [t?.swing?.went ?? null, t?.swing?.gone ?? null].map((n) => n === null ? null : Math.round(n * 1000) / 1000));
    });
    expect(kept!.some(([, gone]) => gone! < -0.05)).toBe(true);
    expect(forgets).toEqual(kept);
  });

  it("is told of its blow where somebody on it gives the order for that, on the stage's own times, and goes on moving as any other", () => {
    for (const swing of ["shot", "sweep"] as const) {
      const runs = [{}, { manned: () => true }].map((env) => {
        const m = mount(CAST, { env });
        m.play(act("foe", "hero", { amount: 5, swing }));
        const swings: (NonNullable<Told["swing"]> | undefined)[] = [], leans: number[] = [];
        for (let t = 0; t < 2400; t += 8) {
          m.run(8, 8);
          const r = m.driver.director.rigs.get("foe")!;
          swings.push(m.driver.director.toldOf(r, m.now())?.swing);
          leans.push(Math.round(r.lunge.at(m.now()) * 10), Math.round(r.tilt.at(m.now()) * 1000));
        }
        return { swings, leans, cues: m.cues.map((c) => Math.round(c.t)) };
      }), [other, own] = runs as [(typeof runs)[number], (typeof runs)[number]];
      expect(other.swings.every((s) => s === undefined), swing).toBe(true);
      expect(own.swings.some((s) => s !== undefined && s.at < 0.5), swing).toBe(true);
      expect(own.swings.filter((s) => s?.at === 1).length, swing).toBeGreaterThan(4);
      expect(own.swings.at(-1), swing).toBeUndefined();
      expect(own.leans, swing).toEqual(other.leans);
      expect(own.cues, swing).toEqual(other.cues);
    }
  });

  it("lies at once with motion off, and takes no strides", () => {
    const m = mount(CAST, { env: BODY, motion: "reduced" });
    m.play([...act("foe", "hero", { amount: 5 }), { block: "act", label: "hero", children: [KILL] }]);
    const all = toldEach(m, 2400);
    expect(all.flatMap((t) => t?.steps ?? [])).toEqual([]);
    for (const f of all.flatMap((t) => t?.felled ?? [])) expect(f.ms).toBe(Number.POSITIVE_INFINITY);
  });

  it("strikes as it comes in, where it is to: from the edge up to whom it strikes in one way, drawn back before it is there", () => {
    const d = new Director({ ...tableEnv(), ...BODY, strikes: () => true });
    d.enters = true;
    d.place(scene([]), 0);
    for (let t = 0; t <= 3000; t += 16) d.present(t);
    const [came, there, lands] = [3000, 3350, 3450];
    d.beat({ beat: "arrive", who: "foe", from: "right" }, came, 350, []);
    d.beat({ beat: "attack", who: "foe", at: ["hero"], hits: 1, swing: "blow", weight: "medium", raises: 350 }, came, lands - came, []);
    d.place(scene(CAST), came + 8, true);
    const r = d.rigs.get("foe")!, all = Array.from({ length: (lands - came) / 8 }, (_, i) => came + 8 * (i + 1)).map((t) => ({ t, x: r.slot.at(t) - r.lunge.at(t), told: d.toldOf(r, t) }));
    for (let i = 1; i < all.length; i++) expect(all[i]!.x, `at ${all[i]!.t}`).toBeLessThanOrEqual(all[i - 1]!.x + 0.01);
    expect(all[0]!.x).toBeGreaterThan(1200);
    expect(all.at(-1)!.x).toBeLessThan(700);
    const on = all.filter((a) => a.t > came + 16 && a.t < there - 16);
    expect(on.every((a) => a.told?.steps?.way === -1)).toBe(true);
    const swing = (t: number): number => all.find((a) => a.t >= t)!.told?.swing?.at ?? 0;
    expect([swing(came + 100), swing(there), swing(lands - 1 - 8)].map((n) => Math.round(n * 10) / 10)).toEqual([0, 0.5, expect.closeTo(1, 0)]);
  });
});
