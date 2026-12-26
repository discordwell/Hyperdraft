// The stage driven by a real replayer on a clock moved by hand, the scene placed after every frame as React renders: fights made
// from a seed, with blows by every kind of swing and weight on either side, statuses, braces, arrivals and falls.
// Ruling 5.4: a blow reaches the one it hits. Ruling 5.16: a figure idles, reacts when it is struck and moves as it strikes.

import { expect, it } from "vitest";
import type { FigureId, Log, MotionSetting, Speed } from "../../src/game.ts";
import { sample } from "../../src/stage/rig.ts";
import type { Cast, FxEvent } from "./fixture.ts";
import { act } from "./fixture.ts";
import type { Mounted } from "./stage-harness.ts";
import { mount } from "./stage-harness.ts";

const isHit = (c: Mounted["cues"][number]): boolean => c.d.beats.some((b) => b.beat === "hit");

/** A fight out of `seed`: its cast (`e3` is still to come) and what happens in it. */
function fight(seed: number): { readonly cast: readonly Cast[]; readonly log: Log<FxEvent>; readonly rand: () => number } {
  let at = seed * 7919 + 7;
  const rand = (): number => (at = (at * 1103515245 + 12345) % 2147483648) / 2147483648;
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(rand() * xs.length)]!;
  const cast = [0, 1, 2, 3].map((i): Cast => ({ id: `e${i}`, art: pick(["duelist", "blob"] as const), weight: pick(["small", "medium", "heavy", "boss"] as const), x: 760 + 170 * i, height: 200 + Math.round(rand() * 180) }));
  const standing: FigureId[] = ["hero", "e0", "e1", "e2"], log: Log<FxEvent>[number][] = [];
  for (let k = 0; k < 4 && standing.length > 1; k++) {
    const who = pick(standing), on = who === "hero" ? pick(standing.slice(1)) : "hero", then = rand();
    log.push(...act(who, on, { hits: 1 + Math.floor(rand() * 3), amount: 2 + Math.floor(rand() * 18), swing: pick(["blow", "raise", "bite", "shot", "throw", "sweep"] as const), blocked: rand() < 0.2 }));
    if (then < 0.15) log.push({ e: "mark", who: on, glyph: "mark", n: 1 });
    else if (then < 0.3) log.push({ e: "brace", who, n: 5 });
    else if (then < 0.5 && on !== "hero") {
      log.push({ e: "fall", who: on, how: rand() < 0.8 ? "fall" : "flee" });
      standing.splice(standing.indexOf(on), 1);
    }
  }
  if (seed % 2 === 0) log.push({ e: "enter", who: "e3", from: pick(["left", "right"] as const) });
  return { cast, log, rand };
}

// Regressions (2026-12-03): a skip left figures in the middle of their moves, and an attacker's head jumped the rest of its way home.
it.each<MotionSetting>(["full", "lively", "reduced"])("a fight moves nobody by a jump, and leaves everybody in his place, played or skipped: motion %s", (motion) => {
  for (let seed = 0; seed < 24; seed++) {
    const { cast, log, rand } = fight(seed), m = mount(cast, { prune: true, gone: ["e3"], motion }), d = m.driver.director;
    const skipAt = seed % 3 === 0 ? 200 + rand() * 1500 : Infinity, was = new Map<string, number>();
    m.play(log);
    for (let ms = 0; ms < 60_000 && (m.replayer.busy() || d.moving(m.now())); ms += 16) {
      if (ms >= skipAt && m.replayer.busy()) m.replayer.skip();
      m.run(16);
      // The last of a strike is quick; a step across the stage in one frame is a jump.
      const far = ms >= skipAt ? Infinity : motion === "reduced" ? 0 : 220;
      for (const who of d.rigs.keys()) {
        const { x } = m.look(who, m.now())!;
        if (d.rigs.get(who)!.leaveAt === null) expect(Math.abs(x - (was.get(who) ?? x)), `${seed} ${who} at ${ms} ms`).toBeLessThanOrEqual(far);
        was.set(who, x);
      }
    }
    m.run(1500);
    expect(d.lit(), `${seed}`).toBe("hero");
    for (const [who, r] of d.rigs) expect([m.look(who, m.now())!.pose, Math.round(m.look(who, m.now())!.x), m.look(who, m.now())!.alpha, r.leaveAt], `${seed} ${who}`).toEqual([r.rest, Math.round(r.slot.final()), 1, null]);
    expect(d.moving(m.now())).toBe(false);
  }
});

// Regression (the first game, 2026-12-03): at Fast the moves went by another time than the numbers.
it.each<Speed>(["normal", "fast"])("a blow lands in the one it hits on the frame its number shows, from every place in the row, at %s", (speed) => {
  const row = [760, 900, 1040, 1180, 1320].map((x, i): Cast => ({ id: `e${i}`, x, art: i % 2 === 0 ? "duelist" : "blob", weight: i === 2 ? "heavy" : "medium" }));
  const front = (who: FigureId): number => (who === "hero" ? 85 : 100), up = 210;
  for (const { id } of row) {
    const m = mount(row, { env: { front, endUp: () => up } });
    m.replayer.setSpeed(speed);
    m.play(act(id, "hero"));
    while (!m.cues.some(isHit)) m.run(4, 4);
    const [a, v] = [m.look(id, m.now())!, m.look("hero", m.now())!];
    const into = v.x + front("hero") * v.sx - (a.x - front(id) * a.sx + Math.sin(a.skew) * up * a.sy);
    expect(into, `${id}: how far its blow's end is in him`).toBeGreaterThan(0);
    expect(into, id).toBeLessThan(front("hero"));
    expect([a.pose, v.pose], id).toEqual(["attack", "hit"]);
  }
});

// Regression (a stranger's film, 2026-12-23): the third of three went through the two who stood before him.
it("one who strikes past another goes before him on the way there and behind him on the way home, and one with nobody before him goes straight", () => {
  const ways = (who: FigureId): readonly (readonly number[])[] => {
    const m = mount([{ id: "e1", x: 900 }, { id: "e2", x: 1300 }]), d = m.driver.director, seen: number[][] = [];
    m.play(act(who, "hero"));
    for (; m.replayer.busy(); m.run(16)) seen.push(["e1", "e2"].map((id) => d.lane(d.rigs.get(id)!, m.now())));
    return [0, 1].map((i) => [...new Set(seen.map((s) => s[i]!).filter((lane) => lane !== 0))]);
  };
  expect(ways("e2")).toEqual([[], [1, -1]]);
  expect(ways("e1")).toEqual([[-1], []]);
});

it("everybody idles, each in his own time, and nobody with motion off or on a frozen page", () => {
  const m = mount([{ id: "e0" }, { id: "e1", art: "blob" }]);
  const breath = (who: FigureId, o: object = {}): string => JSON.stringify(Array.from({ length: 20 }, (_, i) => sample(m.driver.director.rigs.get(who)!, 0, { now: 5000 + 200 * i, reduced: false, idles: true, scale: 1, level: "light", ...o }).body));
  const all = ["hero", "e0", "e1"].map((who) => breath(who));
  expect(new Set(all).size).toBe(3);
  for (const one of all) expect(new Set(JSON.parse(one).map((b: unknown) => JSON.stringify(b))).size).toBeGreaterThan(10);
  for (const still of [{ level: "off" }, { idles: false }]) expect(new Set(JSON.parse(breath("hero", still)).map((b: unknown) => JSON.stringify(b))).size).toBe(1);
});

// Regression (2026-12-09): at 1024 by 768 a foe's two blows knocked the hero 43 px back, and what she held left the window.
it("one who is struck near the stage's edge stays inside it, and gives ground where there is room", () => {
  const H = 340, reach: Readonly<Record<string, number>> = { hit: 0.42, stagger: 0.42, guard: 0.3 }, behind = (pose: string): number => (reach[pose] ?? 0.22) * H;
  const knocked = (width: number, motion: MotionSetting, x: number, blow: { readonly hits: number; readonly amount: number }): { readonly out: number; readonly back: number } => {
    const k = width / 1440, m = mount([{ id: "e0", weight: "heavy", x: 760 }], { motion, width, env: { back: (_, pose) => behind(pose) * k }, hero: { id: "hero", art: "duelist", weight: "medium", x, faces: "right" } });
    let out = -Infinity, back = 0;
    m.play(act("e0", "hero", blow));
    while (m.replayer.busy()) {
      m.run(16);
      const s = m.look("hero", m.now())!, feet = s.x - behind(s.pose) * k * s.sx;
      out = Math.max(out, -feet, -(feet + (Math.sin(s.skew) + Math.sin(s.rotation)) * H * k * s.sy));
      back = Math.max(back, x * k - s.x);
    }
    return { out, back };
  };
  const near = behind("hit") * 1.04 + 8;
  for (const width of [1024, 1440, 2560]) for (const motion of ["full", "lively"] as const) for (const blow of [{ hits: 1, amount: 30 }, { hits: 6, amount: 14 }]) expect(knocked(width, motion, near, blow).out, `${width} ${motion} ${blow.hits}`).toBeLessThanOrEqual(0);
  expect(knocked(1440, "full", 400, { hits: 1, amount: 12 }).back).toBeGreaterThan(15);
});
