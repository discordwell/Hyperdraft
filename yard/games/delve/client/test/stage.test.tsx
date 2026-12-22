// The fight's stage over a whole Work, with no browser: the shell's own replayer drives it, and the page places its
// figures at every step, as skin/theatre.tsx does.

import { describe, expect, it } from "vitest";
import type { Beat } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { type FoePut, foeFight, type Row } from "../../test/helpers/foe-fight.ts";
import { stage as table } from "../art.tsx";
import { cues } from "../beats.tsx";
import { engine } from "../engine.tsx";
import { COMES_UP, ROUNDS, WAKES_UP } from "../foe-looks.ts";
import type { DelveState, Model, Shape } from "../shape.tsx";
import { HERO, KEY, foeFigure } from "../shape.tsx";
import { figureAspect } from "../skin/cast.ts";
import { FightStage } from "../skin/stage.ts";
import { sceneOf } from "../table.tsx";

const STEP = 10;

/** Plays the Work of `s` through and calls `at` every `STEP` ms of it. */
function played(s: DelveState, at: (stage: FightStage, t: number) => void) {
  const r = engine.step(s, KEY.work);
  if (!r.ok) throw new Error(r.reason);
  const before = engine.observe(s), after = engine.observe(r.state);
  let now = 1000, loop: (() => unknown) | null = null;
  const clock = { now: () => now, loop: (f: () => unknown) => void (loop = f), frozen: () => false } as never;
  const replay = createReplayer<Shape>({ clock, engine, cues, obs: () => after, motion: () => "light" } as never);
  replay.reset(engine.present(s));
  const fits = boxFor({ w: 1728, h: 934 }, "desk", true);
  if (!("box" in fits)) throw new Error("no box");
  const scene = () => sceneOf({ obs: after, shown: before, view: replay.view(), shell: { screen: "game" } } as unknown as Model, fits.box)!;
  const stage = new FightStage(clock, replay as never, table, scene());
  const seen: { readonly t: number; readonly beats: readonly Beat[] }[] = [];
  const step = () => {
    now += STEP;
    loop?.();
    stage.place(scene(), "light", replay.progress() !== null, false);
  };
  replay.subscribe((d) => {
    seen.push({ t: now, beats: d.beats });
    stage.cue(d as never);
  });
  // Everybody has come in.
  for (let i = 0; i < 300; i++) step();
  replay.play({ shown: engine.shown(r.log, before, after), panels: [], expected: engine.present(r.state), before } as never);
  for (let i = 0; i < 3000 && replay.progress() !== null; i++) {
    step();
    at(stage, now);
  }
  return { state: r.state, seen };
}
const lay = (f: ReturnType<typeof foeFight>): DelveState => ({ inner: f.s, row: f.uids.flatMap((uid, at) => (uid === null ? [] : [{ uid: uid as unknown as number, at }])) });
const hits = (seen: ReturnType<typeof played>["seen"], who: (id: string) => boolean) => seen.filter((c) => c.beats.some((b) => b.beat === "hit" && who(b.who))).map((c) => c.t);

describe("the ring of Standing Stones as it turns", () => {
  const RING: readonly FoePut[] = [{ key: "ringstone" }, { key: "ringstone" }, { key: "ringstone" }];
  const row: Row = ["pick", "pick", "pick"];

  // Regression (2026-12-22, seen on the page): each Stone's plate was gone while it walked to its new place, and each hit held the Work a third of a second more.
  it("keeps every plate, which goes with its Stone, and costs the Work no time", () => {
    const f = foeFight(RING, row, { lit: true, len: 4 }), at = new Map<string, number>();
    let most = 0, moved = 0;
    const { seen } = played(lay(f), (stage, t) => {
      const { director } = stage.driver, there = director.present(stage.driver.time.now()), off = stage.carried();
      for (const uid of f.foes) {
        const who = foeFigure(uid);
        expect(there, `${who} at ${t}`).toContain(who);
        const x = director.rigs.get(who)!.slot.final() + (off.get(who)?.x ?? 0), was = at.get(who);
        if (was !== undefined) most = Math.max(most, Math.abs(x - was));
        if (was !== undefined && Math.abs(x - was) > 0) moved++;
        at.set(who, x);
      }
    });
    expect(seen.filter((c) => c.beats.some((b) => b.beat === "own" && b.move === ROUNDS))).toHaveLength(3);
    // It goes there, and never jumps: the ring is some 600 px wide.
    expect(moved).toBeGreaterThan(60);
    expect(most).toBeLessThan(60);
    // The same three with no ring to turn.
    const still = played(lay(foeFight(RING, row, { lit: true, len: 4, before: (_, c) => void (c.foes = {}) })), () => {}).seen;
    const apart = (s: typeof seen) => hits(s, (who) => who !== HERO).map((t, _, all) => t - all[0]!);
    expect(apart(seen)).toEqual(apart(still));
  });

  // Regression (2026-12-22, seen in the film): the plate of the one struck went behind the others' for a sixth of a second,
  // and the number of its blow stayed over the Stone that had turned in at its place, unhurt.
  it("passes the plate of the one struck under the others', and says where it has gone from its blow", () => {
    const f = foeFight(RING, row, { lit: true, len: 4 });
    let passed = 0, went = 0;
    played(lay(f), (stage) => {
      const { rigs } = stage.driver.director, off = stage.carried();
      const plates = f.foes.map((uid) => ({ x: rigs.get(foeFigure(uid))!.slot.final() + (off.get(foeFigure(uid))?.x ?? 0), under: off.get(foeFigure(uid))?.under ?? 0 }));
      for (const [i, a] of plates.entries()) for (const b of plates.slice(i + 1)) {
        // A desk's plate is some 220 px wide: nearer than this, one would hide what the other says.
        if (Math.abs(a.x - b.x) > 160) continue;
        passed++;
        expect(Math.abs(a.under - b.under)).toBeGreaterThan(0.9);
      }
      const struck = [...off.values()].filter((c) => c.struck);
      expect(struck.length).toBeLessThan(2);
      for (const c of struck) went = Math.max(went, c.went);
    });
    expect(passed).toBeGreaterThan(5);
    expect(went).toBeGreaterThan(400);
  });
});

describe("the Great Digger as it comes up", () => {
  // Regression (2026-12-22, seen on the page): at block 2 it came up half over Wren.
  it.each([0, 1])("stands clear of Wren at block %i", (block) => {
    const f = foeFight([{ key: "delver" }], [null, null, null, null], { lit: true, len: 4, before: (es, c) => void (c.foes = { [es.enc.enemies[0]!.uid]: { ask: "delver", at: block, under: true } } as never) });
    const who = foeFigure(f.foes[0]!);
    let gap = Infinity;
    const { seen } = played({ inner: f.s, row: [] }, (stage) => {
      const { rigs } = stage.driver.director, digger = rigs.get(who)!, wren = rigs.get(HERO)!, off = stage.foes.off(who, stage.driver.time.now()).x;
      if (off < -100) gap = Math.min(gap, digger.slot.final() + off - wren.slot.final() - (digger.height * figureAspect(digger.art) + wren.height * figureAspect(wren.art)) * .45);
    });
    expect(seen.some((c) => c.beats.some((b) => b.beat === "own" && b.move === COMES_UP))).toBe(true);
    expect(gap).toBeGreaterThanOrEqual(0);
    expect(gap).toBeLessThan(400);
  });
});

describe("the one the noise wakes", () => {
  // 2026-12-22: it sleeps in the rock by the seam, so it comes up out of the ground at the front, and never walks in.
  it("comes up at the front as the Work that woke it ends, and its plate stands once it is out", () => {
    const f = foeFight([{ key: "stone" }], ["brace", "brace", "mattock"], { meadow: true, sleeps: true });
    const r = engine.step(lay(f), KEY.work);
    if (!r.ok || r.state.inner.screen.screen !== "encounter") throw new Error("the fight goes on");
    const [woken, stone] = r.state.inner.screen.enc.enemies.map((e) => foeFigure(e.uid as unknown as number));
    expect(stone).toBe(foeFigure(f.foes[0]!));
    let walked = 0, bare = 0;
    const plates: boolean[] = [];
    const { seen } = played(lay(f), (stage) => {
      const now = stage.driver.time.now(), rig = stage.driver.director.rigs.get(woken!);
      if (rig === undefined) return;
      walked = Math.max(walked, Math.abs(rig.slot.at(now) - rig.slot.final()));
      if (stage.comesUp(woken!)) bare++;
      plates.push(stage.present().includes(woken!));
    });
    expect(seen.flatMap((c) => c.beats).filter((b) => (b.beat === "own" && b.move === WAKES_UP) || b.beat === "arrive")).toEqual([expect.objectContaining({ beat: "own", who: woken })]);
    expect(walked).toBe(0);
    expect(bare).toBeGreaterThan(20);
    expect(plates[0]).toBe(false);
    expect(plates.at(-1)).toBe(true);
  });
});

describe("the marks of a foe that is felled and has one last thing to do", () => {
  // Regression (2026-12-22, seen in the film): a Crawler was up its thread and an Eel in the water while its plate and its
  // intent stood over the place each had left.
  it.each([["crawler", [null, null, null, "pick"]], ["eel", [null, "brace", "brace", "pick"]], ["watch", ["pick", null, null, null, "brace"]]] as const)("fall with a %s, and none stands over the place it left", (key, laid) => {
    const f = foeFight([{ key, hp: 2 }, { key: "stone" }], laid, { hard: true, lit: true, len: 5 }), who = foeFigure(f.foes[0]!);
    let felled: number | null = null, whole = 0, gone = 0;
    played(lay(f), (stage, t) => {
      const left = stage.leaving().get(who);
      expect(stage.leaving().size, "nobody else's").toBeLessThan(2);
      if (left === undefined) return void (felled === null ? whole++ : expect(stage.driver.director.rigs.has(who), `at ${t - felled} ms`).toBe(false));
      felled ??= t;
      if (t - felled >= 200) expect(left, `at ${t - felled} ms`).toBe(1), gone++;
    });
    expect(whole).toBeGreaterThan(20);
    expect(gone).toBeGreaterThan(20);
  });
});
