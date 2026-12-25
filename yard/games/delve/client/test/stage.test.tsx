// The fight's stage over a whole Work, with no browser: the shell's own replayer drives it, and the page places its
// figures at every step, as skin/theatre.tsx does.

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { Beat, FigureId } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { Rig } from "../../../../packages/shell/src/stage/director.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { courseIn } from "../../test/helpers/course-fixture.ts";
import { type FoePut, foeFight, type Row } from "../../test/helpers/foe-fight.ts";
import { Effects } from "../../../../packages/shell/src/stage/fx/fx.ts";
import { fightsIn } from "../../content/act2/fights.ts";
import { stage as table } from "../art.tsx";
import { numbers } from "../numbers.tsx";
import { cues } from "../beats.tsx";
import { haulsHome } from "../blow-sounds.ts";
import { HAULS } from "../gaits.ts";
import { engine } from "../engine.tsx";
import { GOLD } from "../../content/act3/index.ts";
import { KIT } from "../../content/kit.ts";
import { GOLD_CHIPS, GOLD_GILDS, GOLD_PATCHED } from "../gold-moves.ts";
import { HOUSE_DRAWS, HOUSE_HELD, HOUSE_KICKS, HOUSE_LIFTS, HOUSE_LOSES, HOUSE_MS, HOUSE_NEARS, HOUSE_RISES, HOUSE_STEPS, HOUSE_TRIPS } from "../house-moves.ts";
import { BOSS_FALLS, CALLS_ANEW, handSinksAfter, COMES_UP, TUNNELS, GEODE_FILLS, GEODE_OPENS, GEODE_SNAPS, GEODE_THROWS, KING_CALLS, KING_CRASHES, KING_DARKENS, KING_HEAVES, KING_HELD, KING_SETS, KING_STRIKES, MASON_BREAKS, MASON_CALLS, MASON_HAULS, MASON_RINGS, MASON_SPEARS, MASON_STANDS, MASON_STEPS, ROUNDS, STOPPED, TOR_GATHERS, TOR_HAILS, TOR_RAMS, TOR_SLAMS, TOR_SNAPS, WAKES_UP } from "../foe-looks.ts";
import type { DelveState, Model, Shape } from "../shape.tsx";
import { HERO, KEY, ZONE, foeFigure } from "../shape.tsx";
import { figureAspect, plain } from "../skin/cast.ts";
import { GILT, giltAt } from "../skin/gilded.ts";
import { STEP as BEAT, gutters, heardAt, stooped } from "../skin/hurt.ts";
import { unitOf } from "../skin/rooms.ts";
import { SLATE, boardAs, boardAt, boardIn } from "../skin/slate.ts";
import { REST } from "../skin/wren.ts";
import { takeBeds } from "../skin/quiet.ts";
import { FightStage } from "../skin/stage.ts";
import { courseOf, layoutOfModel, sceneOf, waitingOf } from "../table.tsx";

const STEP = 10;
/** The room The Geode lies in. */
const GEODES = fightsIn("boss").find((x) => x.foes.includes("geode"))!.id;

/** Plays the Work of `s` through and calls `at` every `STEP` ms of it. */
function played(s: DelveState, at: (stage: FightStage, t: number) => void) {
  const { stage, seen, works } = standing(s);
  return { state: works(s, at), seen, stage };
}
/** The page with `s` on it and everybody come in, which plays one Work after another. */
function standing(s: DelveState) {
  let before = engine.observe(s), after = before;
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
  /** The replay is over: the page shows her new turn. */
  const rests = (at: (stage: FightStage) => void = () => {}) => {
    before = after;
    for (let i = 0; i < 300; i++) {
      step();
      at(stage);
    }
  };
  rests();
  const works = (from: DelveState, at: (stage: FightStage, t: number) => void): DelveState => {
    const r = engine.step(from, KEY.work);
    if (!r.ok) throw new Error(r.reason);
    before = engine.observe(from);
    after = engine.observe(r.state);
    replay.play({ shown: engine.shown(r.log, before, after), panels: [], expected: engine.present(r.state), before } as never);
    for (let i = 0; i < 3000 && replay.progress() !== null; i++) {
      step();
      at(stage, now);
    }
    return r.state;
  };
  return { stage, seen, works, rests, replay, now: () => now };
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
  // and the number of its blow stayed over the Stone that had turned in at its place, unhurt. (It goes with whom it is on, like
  // every number: packages/shell/test/stage/number-goes.test.ts, by where theatre.tsx `drawnAt` has it.)
  it("passes the plate of the one struck under the others', the whole way to the back of the ring", () => {
    const f = foeFight(RING, row, { lit: true, len: 4 });
    let passed = 0, went = 0;
    const began = new Map<number, number>();
    played(lay(f), (stage) => {
      const { rigs } = stage.driver.director, off = stage.carried();
      const plates = f.foes.map((uid) => ({ x: rigs.get(foeFigure(uid))!.slot.final() + (off.get(foeFigure(uid))?.x ?? 0), under: off.get(foeFigure(uid))?.under ?? 0 }));
      for (const [i, a] of plates.entries()) for (const b of plates.slice(i + 1)) {
        // A desk's plate is some 220 px wide: nearer than this, one would hide what the other says.
        if (Math.abs(a.x - b.x) > 160) continue;
        passed++;
        expect(Math.abs(a.under - b.under)).toBeGreaterThan(0.9);
      }
      expect([...off.values()].filter((c) => c.up > 0).length).toBeLessThan(2);
      for (const [i, uid] of f.foes.entries()) {
        const { x } = plates[i]!;
        if ((off.get(foeFigure(uid))?.up ?? 0) === 0) began.set(uid, x);
        else went = Math.max(went, Math.abs(x - began.get(uid)!));
      }
    });
    expect(passed).toBeGreaterThan(5);
    expect(went).toBeGreaterThan(400);
  });
});

// 2026-12-23, as asked: "As her turn two starts one board falls, as turn three starts the other, and something looks out."
// Blows come from there from turn two since later that day, so one board is down before the fight.
describe("the hole behind her", () => {
  const eel: readonly FoePut[] = [{ key: "eel", move: "Bite" }], wall: Row = [{ stands: { kind: "wall", tier: 4, health: 200 } }];
  const on = (turn: number, opts: Parameters<typeof foeFight>[2] = {}): DelveState => ({ inner: foeFight(eel, wall, { hard: true, lit: true, before: (es) => void (es.enc.turn = turn), ...opts }).s, row: [] });

  it("has one board over it, seen to fall as her turn two starts, and then something looks out", () => {
    const page = standing(on(1));
    expect(page.stage.behindHer()).toMatchObject({ boards: 1, out: 0, reach: 0 });
    page.works(on(1), () => {});
    const looks: NonNullable<ReturnType<FightStage["behindHer"]>>[] = [];
    page.rests((stage) => looks.push(stage.behindHer()!));
    expect(looks.every((l) => l.boards === 0)).toBe(true);
    expect(looks[0]!.falls).toBeLessThan(0.1);
    expect(looks.some((l) => l.falls > 0.3 && l.falls < 0.7 && l.out === 0)).toBe(true);
    expect(looks.at(-1)).toEqual({ boards: 0, falls: 1, out: 1, reach: 0 });
  });

  it("is not there on Regular, in Act 1 or at a boss", () => {
    expect([on(3, { hard: false }), on(3, { meadow: true }), on(3, { room: game.content.acts[2]!.boss.fallback })].map((s) => standing(s).stage.behindHer())).toEqual([null, null, null]);
  });

  it("the part from behind is a second blow, that comes out of it and throws her the other way", () => {
    const blows = (turn: number) => {
      let out = 0;
      const { seen } = played(on(turn), (stage) => void (out = Math.max(out, stage.behindHer()!.reach)));
      const hit = seen.flatMap((c) => c.beats.flatMap((b) => (b.beat === "hit" && b.who === HERO ? [{ t: c.t, n: b.amount, blocked: b.blocked, toward: b.toward }] : [])));
      return { out, hit: hit.map(({ t: _, ...h }) => h), apart: hit.length < 2 ? 0 : hit[1]!.t - hit[0]!.t };
    };
    expect(blows(1)).toEqual({ out: 0, hit: [{ n: 17, blocked: true, toward: undefined }], apart: 0 });
    const second = blows(2);
    expect(second.hit).toEqual([{ n: 9, blocked: true, toward: undefined }, { n: 8, blocked: false, toward: 1 }]);
    expect(second.out).toBeGreaterThan(0.9);
    // One after the other, and read as two.
    expect(second.apart).toBeGreaterThan(200);
    expect(second.apart).toBeLessThan(600);
  });

  it("of three blows each is two, and the three are done in a little over two seconds", () => {
    const f = foeFight([{ key: "crawler", move: "Skitter" }], wall, { hard: true, lit: true, before: (es) => void (es.enc.turn = 3) });
    const { seen } = played({ inner: f.s, row: [] }, () => {});
    const hit = seen.flatMap((c) => c.beats.flatMap((b) => (b.beat === "hit" && b.who === HERO ? [{ t: c.t, n: b.amount, toward: b.toward }] : [])));
    expect(hit.map((h) => [h.n, h.toward])).toEqual([[4, undefined], [3, 1], [4, undefined], [3, 1], [4, undefined], [3, 1]]);
    expect(hit.at(-1)!.t - hit[0]!.t).toBeLessThan(2000);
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

describe("the Badger as he is woken", () => {
  it("goes down at his own place, and is at the block of the card that woke him before he strikes, clear of Wren", () => {
    const f = foeFight([{ key: "badger", move: "Sleep" }], ["pick", null, null, null], { meadow: true, before: (es, c) => void Object.assign(c.foes![es.enc.enemies[0]!.uid]!, { own: { dug: 1 }, asleep: { heals: 10, turns: 3, woken: 0 } }) });
    const who = foeFigure(f.foes[0]!), offs: number[] = [];
    let gap = Infinity;
    const { seen } = played({ inner: f.s, row: [{ uid: f.uids[0]! as unknown as number, at: 0 }] }, (stage) => {
      const { rigs } = stage.driver.director, he = rigs.get(who)!, wren = rigs.get(HERO)!, off = stage.foes.off(who, stage.driver.time.now()).x;
      offs.push(off);
      if (off < -100) gap = Math.min(gap, he.slot.final() + off - wren.slot.final() - (he.height * figureAspect(he.art) + wren.height * figureAspect(wren.art)) * .45);
    });
    expect(seen.some((c) => c.beats.some((b) => b.beat === "own" && b.move === TUNNELS))).toBe(true);
    // He walks no part of the way there: under the ground he is seen nowhere between.
    const at = offs.findIndex((x) => x < -100);
    expect(offs.slice(0, at).every((x) => x === 0)).toBe(true);
    expect(gap).toBeGreaterThanOrEqual(0);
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

describe("the pace of a turn (2026-12-24)", () => {
  type Seen = ReturnType<typeof played>["seen"];
  const card = (c: Seen[number], to: string) => c.beats.some((b) => b.beat === "card" && b.to === to), last = (seen: Seen, who: (id: string) => boolean) => hits(seen, who).at(-1)!;
  // The page stood still while the hand was let go, and again for the whole of the last blow before the deal: a turn's wait was 4.8 s, 0.9 s of it for that.
  it("lets the hand go under the last of her Work, and deals the new one under the foes' last blow, once that has had its contact", () => {
    const f = foeFight([{ key: "wolf", hp: 90, full: 90 }], ["brace", "pick", "pick"], { lit: true, len: 5 }), { seen } = played(lay(f), () => {});
    const hers = last(seen, (who) => who !== HERO), theirs = last(seen, (who) => who === HERO), goes = seen.filter((c) => card(c, ZONE.discard)).map((c) => c.t), comes = seen.filter((c) => card(c, ZONE.hand)).map((c) => c.t);
    expect(goes).toHaveLength(3);
    expect(goes[0]! - hers).toBeGreaterThanOrEqual(50);
    expect(goes[0]! - hers).toBeLessThanOrEqual(80);
    expect(hits(seen, (who) => who === HERO)[0]!, "nobody strikes her before the hand is all but gone").toBeGreaterThan(goes.at(-1)!);
    expect(comes[0]! - theirs).toBeGreaterThanOrEqual(140);
    expect(comes[0]! - theirs).toBeLessThanOrEqual(170);
  });

  it("lets the rings of a dig run on under what follows it, and a wall's stone has its contact to itself: they are heard only after that", () => {
    const f = foeFight([{ key: "stone", hp: 90, full: 90 }], ["turf", "fold", "mattock"], { meadow: true, sleeps: true }), { seen } = played(lay(f), () => {});
    const knocks = seen.flatMap((c) => c.beats.flatMap((b) => (b.beat === "sound" && b.sound === "noise.heard" ? [{ from: c.t, t: c.t + (b.after ?? 0) }] : [])));
    const dug = knocks.filter((k) => k.from === knocks.at(-1)!.from), stone = hits(seen, (who) => who !== HERO).find((t) => t > dug[0]!.from)!;
    expect(dug.length).toBeGreaterThan(2);
    expect(dug[0]!.t - stone).toBeGreaterThanOrEqual(70);
    expect(dug[0]!.t - stone).toBeLessThanOrEqual(90);
    // His eyes open once the last mark is lit.
    const opens = seen.flatMap((c) => c.beats.flatMap((b) => (b.beat === "sound" && b.sound === "noise.mark" ? [c.t + (b.after ?? 0)] : [])));
    for (const t of opens) expect(t).toBeGreaterThan(dug.at(-1)!.t);
  });
});

describe("the marks of a foe that is felled and has one last thing to do", () => {
  // Regression (2026-12-22, seen in the film): a felled foe's plate and its intent stood over the place it had left.
  it("fall with a Stair Watch, and none stands over the place he left", () => {
    const f = foeFight([{ key: "watch", hp: 2 }, { key: "stone" }], ["pick", null, null, null, "brace"], { hard: true, lit: true, len: 5 }), who = foeFigure(f.foes[0]!);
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

describe("one who steps in during her Work", () => {
  // Regression (2026-12-23, first seen as "the foes' plates gone for about 0.35 s as a new foe steps in"): his plate waited until he
  // stood, and her next blow had landed on him by then.
  it("has his plate with him before her next blow lands on him, and nobody who stands there loses his", () => {
    const f = foeFight([{ key: "hallminer", hp: 1 }, { key: "stowe", full: 300, hp: 226 }], ["pick", "pick", "pick", "pick"], { hard: true, lit: true, len: 5 });
    const shown = new Map<string, number>(), lost: string[] = [];
    const standsYet = (stage: FightStage, who: string): boolean => {
      const rig = stage.driver.director.rigs.get(who);
      return rig?.kind === "fighter" && rig.leaveAt === null;
    };
    const { seen } = played(lay(f), (stage, t) => {
      const there = new Set<string>(stage.present());
      for (const who of there) if (!shown.has(who)) shown.set(who, t);
      for (const who of shown.keys()) if (!there.has(who) && !stage.leaving().has(who) && standsYet(stage, who)) lost.push(who);
    });
    const came = seen.flatMap((c) => c.beats.flatMap((b) => (b.beat === "arrive" ? [b.who] : []))), struck = came.map((who) => hits(seen, (id) => id === who)[0]);
    expect(struck.some((t) => t !== undefined)).toBe(true);
    for (const [i, who] of came.entries()) expect(shown.get(who)!, who).toBeLessThan((struck[i] ?? Infinity) - 200);
    expect(lost).toEqual([]);
  });
});

describe("one who waited at the edge and is called in", () => {
  beforeAll(() => {
    const ctx = { createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData: () => {} };
    vi.stubGlobal("document", { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) });
  });
  afterAll(() => void vi.unstubAllGlobals());

  /** On Hard, for each kind that waits for a turn somewhere, the first fight it waits in, and on which turn it comes. */
  const waits = (): ReadonlyMap<string, { readonly s: DelveState; readonly on: number }> => {
    const out = new Map<string, { readonly s: DelveState; readonly on: number }>();
    for (const c of Object.values(game.content.cases)) {
      if (c.waves.length === 0 && c.hardWaves === undefined) continue;
      const inner = encounterState(game, { caseId: c.id, difficulty: "hard", soured: false, deck: Array.from({ length: 5 }, () => ({ card: kindId("brace") as never, upgraded: false })), relics: [], flags: [], hp: 900 }, 5);
      const s: DelveState = { inner, row: [] };
      for (const w of waitingOf({ obs: engine.observe(s), shown: null, view: null } as never)) if (w.second !== undefined && w.second.turn <= 3 && !out.has(w.enemy)) out.set(w.enemy, { s, on: w.second.turn });
    }
    return out;
  };
  /** Plays those fights until each kind has come in, and calls `at` every `STEP` ms, and `comes` as one is first there who had an outline: `x`, where he is, and the outlines of his kind a step before. */
  function called(on: { readonly at?: (stage: FightStage, fight: string) => void; readonly comes: (r: Rig, fight: string, x: number, outlines: readonly number[]) => void }) {
    const came = new Set<string>();
    for (const [kind, { s, on: turn }] of waits()) {
      // One fight brings in more than one kind: each is seen once.
      if (came.has(kind)) continue;
      const { works, rests } = standing(s), there = new Set<string>();
      let state = s, outlines: readonly { readonly art: string; readonly x: number }[] = [];
      const step = (stage: FightStage) => {
        const now = stage.driver.time.now(), rigs = [...stage.driver.director.rigs.values()];
        for (const r of rigs.filter((r) => r.kind === "fighter" && !there.has(r.who))) {
          there.add(r.who);
          const from = outlines.filter((o) => o.art === plain(r.art)).map((o) => o.x);
          if (from.length === 0) continue;
          came.add(plain(r.art).replace("enemy/", ""));
          on.comes(r, kind, r.slot.final() + (stage["comesOn"](r, now)?.x ?? r.slot.at(now) - r.slot.final()), from);
        }
        on.at?.(stage, kind);
        outlines = rigs.filter((r) => r.kind === "waiting").map((r) => ({ art: plain(r.art), x: r.slot.at(now) }));
      };
      for (let n = 1; n < turn; n++) {
        state = works(state, step);
        rests(step);
      }
    }
    expect(came.size).toBeGreaterThan(6);
  }

  // Regression (filmed, 2026-12-24): at the Foreman's the Crawler came in from beyond the stage, and his outline stood there
  // beside him and faded for 0.3 s. It was so for everybody with no gait of his own (gaits.ts).
  it("sets out from his own outline, whoever he is, and no outline is seen to go", () => {
    const wrong = new Set<string>();
    called({
      comes: (r, _, x, outlines) => {
        if (!outlines.some((o) => Math.abs(o - x) < 30)) wrong.add(`${plain(r.art)} at ${Math.round(x)}, his outline at ${outlines.map(Math.round).join(", ")}`);
      },
      at: (stage, fight) => {
        for (const r of stage.driver.director.rigs.values()) if (r.kind === "waiting" && r.leaveAt !== null) wrong.add(`${fight}'s fight: the outline of ${plain(r.art)} goes`);
      },
    });
    expect([...wrong]).toEqual([]);
  });

  // Regression (filmed, 2026-12-24): he stood there full size, twice his outline's, from one picture to the next.
  it("is as large as his outline as he sets out, grows with the way he goes, and is full size at his place", () => {
    const sizes = new Map<string, { readonly kind: string; readonly all: number[]; home: number | null }>(), wrong = new Set<string>();
    let n = 0;
    called({
      comes: (r, fight) => void sizes.set(`${fight} ${r.who}`, { kind: plain(r.art), all: [sizes.get(`${fight} ${plain(r.art)}`)!.home!], home: null }),
      at: (stage, fight) => {
        // While nobody comes a picture now and then is enough, for the outlines.
        if (n++ % ([...sizes].some(([who, his]) => who.startsWith(`${fight} `) && his.home === null) ? 5 : 40) !== 0) return;
        const { rigs } = stage.driver.director, unit = unitOf(stage["scene"].rect);
        for (const f of stage.draw(() => {}, { level: "light", frozen: false }).facts.figures) {
          const r = rigs.get(f.id as FigureId)!, kind = plain(r.art), high = f.box!.h / unit, off = Math.abs(f.x - r.slot.final());
          if (r.kind === "waiting") sizes.set(`${fight} ${kind}`, { kind, all: [], home: high });
          const his = r.kind === "waiting" ? undefined : sizes.get(`${fight} ${f.id}`), was = his?.all.at(-1);
          // One who hangs from the roof a turn later has his rope in the picture.
          if (his === undefined || was === undefined || r.art.endsWith("+hangs")) continue;
          // His legs and his head take a cell or two of it, up and down.
          if (his.home === null && (high - was > 6 || was - high > 3)) wrong.add(`${kind} is ${high} cells tall after ${was}, ${Math.round(off)} px from his place`);
          his.all.push(high);
          if (off < 1) his.home ??= high;
        }
      },
    });
    for (const { kind, all, home } of sizes.values()) {
      if (all.length === 0) continue;
      const last = all.at(-1)!;
      if (home === null || Math.abs(home - last) > 3 || last < all[0]! * 1.2) wrong.add(`${kind} is ${home} cells tall at his place, ${last} as he stands there, and his outline was ${all[0]}`);
    }
    expect([...wrong]).toEqual([]);
  });
});

describe("The King's fight", () => {
  const KINGS: readonly FoePut[] = [{ key: "hallminer" }, { key: "stowe" }];
  const own = (seen: ReturnType<typeof played>["seen"]) => seen.flatMap((c) => c.beats.flatMap((b) => (b.beat === "own" && b.move.startsWith("king-") ? [b.move] : [])));
  const whole = (s: DelveState): DelveState => ({ inner: { ...s.inner, run: { ...s.inner.run, hp: 500, maxHp: 500 } }, row: [] });

  // 2026-12-22, the coordinator: "make each of his five moves a thing of its own that is read without words".
  it("makes each of his five turns its own, with the hall dark for the one after he put its lamps out", () => {
    const f = foeFight(KINGS, [], { lit: true, len: 5 }), page = standing(lay(f)), dark: number[] = [];
    let s = lay(f), least = Infinity;
    for (let turn = 1; turn <= 5; turn++) {
      s = whole(page.works(s, (stage) => void (turn === 4 && (least = Math.min(least, 5 - stage.shaken().size)))));
      page.rests();
      dark.push(page.stage.boss.dims(page.now()));
      expect(page.stage.shaken().size, "every block lies where it lay").toBe(0);
    }
    // From his second turn each of them starts with his blow up through the block his staff has cracked, and each ends as it cracks the next (2026-12-23).
    expect(own(page.seen)).toEqual([KING_CALLS, KING_SETS, ...[KING_DARKENS, KING_STRIKES, KING_CRASHES, KING_CALLS].flatMap((move) => [KING_HEAVES, move, KING_SETS])]);
    expect(dark).toEqual([0, 3, 0, 0, 0]);
    expect(least, "the Great Blow goes under blocks of the course").toBeLessThan(5);
  });

  // A save opened in the middle of the fight has not seen the turn before, which tells the page his move by name.
  it.each([["Call the Rows", KING_CALLS], ["Stand in the Dark", KING_DARKENS], ["The Great Blow", KING_CRASHES]])("knows %s in the first turn after a save is opened", (move, is) => {
    expect(own(played(lay(foeFight([{ key: "hallminer" }, { key: "stowe", move }], [], { lit: true, len: 5 })), () => {}).seen)).toEqual([is, KING_SETS]);
  });

  // 2026-12-23, as asked: "seen on the stage a turn before it lands."
  it.each([["at her where nothing stands", [], 0, KING_HEAVES], ["under a wall that holds it", [null, { stands: { kind: "wall", health: 60 } }], 0, KING_HELD], ["through a wall that holds a part of it", [null, { stands: "wall" }], 2, KING_HEAVES]] as const)("brings his blow up through the block, %s, and strikes for the rest of his move after it", (_, row, deep, is) => {
    const f = foeFight([{ key: "stowe", move: "Blow" }], row, { hard: true, lit: true, len: 5, before: (_es, c) => void Object.assign(Object.values(c.foes!)[0]!, { at: 1, own: { deep } }) }), high: number[] = [];
    const { seen } = played({ inner: f.s, row: [] }, (stage) => void high.push(stage.shaken().get(1)?.up ?? 0));
    expect(own(seen).slice(0, 2)).toEqual([is, KING_STRIKES]);
    const beats = seen.flatMap((c) => c.beats), strikes = beats.flatMap((b) => (b.beat === "attack" && b.who === foeFigure(f.foes[0]!) ? [b.hits] : []));
    expect([strikes, beats.filter((b) => b.beat === "hit" && b.who === HERO).length]).toEqual([[1], is === KING_HEAVES ? 2 : 1]);
    expect(Math.max(...high), "the block is thrown up").toBeGreaterThan(0);
    expect(high.at(-1)).toBe(0);
  });

  it.each([["desk", 1728, 934], ["phone", 750, 340]] as const)("keeps his marks on the stage however much he has called up, on a %s", (form, w, h) => {
    const f = foeFight(KINGS, [], { lit: true, len: 5 }), s = lay(f), fits = boxFor({ w, h }, form, true);
    if (!("box" in fits)) throw new Error("no box");
    const shown = engine.observe(s), view = engine.present(s), king = view.inner.encounter!.enemies.find((e) => (e.uid as unknown as number) === f.foes[1])!;
    const markAt = (rise: number) => {
      const enemies = view.inner.encounter!.enemies.map((e) => (e === king ? { ...e, statuses: { ...e.statuses, rise } } : e));
      const m = { obs: shown, shown, view: { ...view, inner: { ...view.inner, encounter: { ...view.inner.encounter!, enemies } } }, shell: { screen: "game" } } as unknown as Model;
      const l = layoutOfModel(m, fits.box);
      return { y: l.figures.find((x) => x.id === foeFigure(king.uid))!.intent.y, top: l.stage.y };
    };
    const ys = [0, 3, 6, 9, 15, 40].map(markAt);
    for (const [i, a] of ys.entries()) if (i > 0 && i < 5) expect(a.y).toBeLessThan(ys[i - 1]!.y);
    expect(ys[5]!.y).toBeGreaterThanOrEqual(ys[5]!.top);
  });

  // Regression (2026-12-22, seen in the film): a Miner fell onto him, his bar dropped past a notch, and his plate was gone for
  // half a second while the line made room for the one who stepped in.
  it("keeps his plate in sight as a Miner steps in front of him, and it goes with him", () => {
    const f = foeFight([{ key: "hallminer", hp: 2 }, { key: "hallminer" }, { key: "stowe", full: 800, hp: 600 }], [null, null, null, null, "pick"], { lit: true, len: 5 }), king = foeFigure(f.foes[2]!);
    let was: number | null = null, most = 0, all = 0;
    const { state } = played(lay(f), (stage, t) => {
      const { director } = stage.driver;
      expect(director.present(stage.driver.time.now()), `at ${t}`).toContain(king);
      const x = director.rigs.get(king)!.slot.final() + (stage.carried().get(king)?.x ?? 0);
      if (was !== null) most = Math.max(most, Math.abs(x - was)), all += Math.abs(x - was);
      was = x;
    });
    const screen = engine.observe(state).inner.screen;
    expect(screen.view === "encounter" && screen.enemies.length, "one fell and one stepped in").toBe(3);
    expect(all).toBeGreaterThan(100);
    expect(most).toBeLessThan(20);
  });

  // Regression (2026-12-22, seen in the film): the Miner that fell onto him broke his Guard as it felled him, and the lamps
  // came on for half a second and went out again for his fall.
  it("falls in the dark he stood in, and the lamps come on once", () => {
    const f = foeFight([{ key: "hallminer", hp: 2 }, { key: "stowe", hp: 2 }], [null, null, null, null, "pick"], { lit: true, len: 5, before: (es) => void (es.enc.enemies[1]!.block = 5) });
    const dark: number[] = [];
    played(lay(f), (stage) => void dark.push(stage.boss.dims(stage.driver.time.now())));
    expect(dark[0]).toBe(3);
    expect(dark.at(-1)).toBe(0);
    for (const [i, d] of dark.entries()) if (i > 0) expect(d).toBeLessThanOrEqual(dark[i - 1]!);
  });
});

describe("The Mason's fight", () => {
  // 2026-12-22, the coordinator: "Each of their moves a thing of its own that reads without a word: what he winds up, what it does to the course".
  it("makes each of his five turns its own, and the course comes along with his heave before each blow", () => {
    const f = foeFight([{ key: "maren" }], ["wall", null, null, null, null], { lit: true, len: 5 }), page = standing(lay(f)), tugged: boolean[] = [];
    let s = lay(f);
    for (let turn = 1; turn <= 5; turn++) {
      let most = 0;
      s = { inner: { ...s.inner, run: { ...s.inner.run, hp: 70 } }, row: [] };
      if (turn === 1) s = lay(f);
      s = page.works(s, (stage) => void (most = Math.max(most, stage.shaken().size)));
      page.rests();
      tugged.push(most === 5);
      expect(page.stage.shaken().size, "every block lies where it lay").toBe(0);
    }
    const his = page.seen.flatMap((c) => c.beats.flatMap((b) => (b.beat === "own" && b.move.startsWith("mason-") ? [b.move] : [])));
    expect(his.filter((m) => m !== MASON_HAULS && m !== MASON_RINGS)).toEqual([MASON_STEPS, MASON_BREAKS, MASON_SPEARS, MASON_CALLS, MASON_STANDS]);
    expect(his.slice(0, 2), "he heaves, and then he strikes").toEqual([MASON_HAULS, MASON_STEPS]);
    expect(tugged[0]).toBe(true);
    // He rings for the Watch once the Watch is called, and for nobody else.
    expect(his.filter((m) => m === MASON_RINGS)).toHaveLength(1);
    expect(his.indexOf(MASON_RINGS)).toBe(his.indexOf(MASON_CALLS) + 1);
  });

  // 2026-12-23: his steps are trodden one by one, a blow each, and then his turn goes on as any other of his.
  it.each([["with a thing on the course to heave", ["cairn", null, null, null, null], [MASON_HAULS, MASON_BREAKS]], ["with none", [], [MASON_BREAKS]]] as const)("comes up his steps before anything else he does, each with a blow of its own, %s", (_, row, then) => {
    const f = foeFight([{ key: "maren", move: "First Step" }], row, { lit: true, len: 5 }), page = standing(lay(f));
    const s = page.works(lay(f), () => {});
    page.rests();
    const before = page.seen.length, stones = Object.keys(courseIn(s.inner, game).stones ?? {}).length;
    page.works({ inner: s.inner, row: [] }, () => {});
    const beats = page.seen.slice(before).flatMap((c) => c.beats.flatMap((b): readonly (string | number)[] => (b.beat === "attack" && b.who !== HERO ? [b.hits] : b.beat === "own" && b.move.startsWith("mason-") ? [b.move] : [])));
    expect(stones).toBeGreaterThan(1);
    // With nothing to heave the last step runs on into his Break.
    expect(beats).toEqual(row.length > 0 ? [...Array<number>(stones).fill(1), ...then, 1] : [...Array<number>(stones - 1).fill(1), ...then, 2]);
  });

  it.each([["Break", MASON_BREAKS], ["Spear", MASON_SPEARS], ["Call the Watch", MASON_CALLS], ["Stand and Jab", MASON_STANDS]])("knows %s in the first turn after a save is opened in the dark", (move, is) => {
    const { seen } = played(lay(foeFight([{ key: "maren", move }], [], { len: 5 })), () => {});
    expect(seen.flatMap((c) => c.beats.flatMap((b) => (b.beat === "own" && b.move.startsWith("mason-") && b.move !== MASON_RINGS ? [b.move] : [])))).toEqual([is]);
  });
});

describe("The Great Tor's fight", () => {
  // 2026-12-22, the coordinator: "Each of their moves a thing of its own that reads without a word: what he winds up, what it does to the course".
  it("makes each of its four turns its own, and its snap, and the course jumps under the ones that come down on it", () => {
    const f = foeFight([{ key: "tor" }], ["pick", null, null, null], { lit: true, len: 4 }), page = standing(lay(f)), jumped: boolean[] = [];
    let s = lay(f);
    for (let turn = 1; turn <= 4; turn++) {
      let most = 0;
      s = page.works(turn === 1 ? s : { inner: { ...s.inner, run: { ...s.inner.run, hp: 70 } }, row: [] }, (stage) => void (most = Math.max(most, stage.shaken().size)));
      page.rests();
      jumped.push(most > 0);
      expect(page.stage.shaken().size, "every block lies where it lay").toBe(0);
    }
    const its = page.seen.flatMap((c) => c.beats.flatMap((b) => (b.beat === "own" && b.move.startsWith("tor-") ? [b.move] : [])));
    expect(its).toEqual([TOR_SNAPS, TOR_SLAMS, TOR_GATHERS, TOR_RAMS, TOR_HAILS]);
    expect(jumped).toEqual([true, false, true, true]);
  });

  // Regression (2026-12-22, seen on its Hail behind a wall): the second blow of two was over before its number, for whatever the first did on her course came between them.
  it("brings the rocks of each blow of its Hail down as that blow's number shows, whatever comes between the two", () => {
    const f = foeFight([{ key: "tor", move: "Hail" }], ["wall", null, null, null], { lit: true, len: 4 }), jumps: number[] = [];
    let was = 0;
    const { seen } = played(lay(f), (stage, t) => {
      const n = stage.shaken().size;
      if (n > 0 && was === 0) jumps.push(t);
      was = n;
    });
    const at = hits(seen, (who) => who === HERO), late = jumps.map((t, i) => t - at[i]!);
    expect(at).toHaveLength(2);
    expect(late).toHaveLength(2);
    for (const ms of late) expect(ms >= 0 && ms <= 60, `${late}`).toBe(true);
  });

  it.each([["Gather", TOR_GATHERS], ["Batter", TOR_RAMS], ["Hail", TOR_HAILS]])("knows %s in the first turn after a save is opened in the dark", (move, is) => {
    const { seen } = played(lay(foeFight([{ key: "tor", move }], [], { len: 4 })), () => {});
    expect(seen.flatMap((c) => c.beats.flatMap((b) => (b.beat === "own" && b.move.startsWith("tor-") ? [b.move] : [])))).toEqual([is]);
  });
});

describe("The Geode's fight", () => {
  // 2026-12-24, as asked: heavy, before the next hit goes into the bowl, and no more than about 300 ms.
  it("drops The Geode's lid open as its last ore goes, before her next hit", () => {
    const f = foeFight([{ key: "geode" }], [{ kind: "pick", tier: 2 }, "drive"], { hard: true, len: 5, room: GEODES });
    const beats = played(lay(f), () => {}).seen.flatMap((c) => c.beats), at = (is: (b: (typeof beats)[number]) => boolean) => beats.findIndex(is);
    const lid = at((b) => b.beat === "own" && b.move === GEODE_OPENS), dug = at((b) => b.beat === "hit"), her = beats.findLastIndex((b) => b.beat === "hit" && b.who === foeFigure(f.foes[0]!));
    expect([lid >= 0, her > lid, dug >= 0]).toEqual([true, true, true]);
    expect((beats[lid] as { readonly ms: number }).ms).toBeLessThanOrEqual(300);
  });

  // 2026-12-24, as asked: "what is left in it flies at you", and then its lid.
  it.each([["with ore left in it", 3, [GEODE_THROWS, GEODE_SNAPS, GEODE_FILLS], [3, 1]], ["dug empty", 0, [GEODE_SNAPS, GEODE_FILLS], [1]]] as const)("has The Geode %s strike with what it has, each ore gone from it as it flies, and fill again", (_, ore, moves, strikes) => {
    const f = foeFight([{ key: "geode" }], [null, null, null, null, null], { hard: true, len: 5, room: GEODES, before: (es, c) => void ((c.seam.ore = ore), (es.enc.enemies[0]!.hp = es.enc.enemies[0]!.maxHp)) }), it = foeFigure(f.foes[0]!), held: string[] = [];
    const { seen } = played({ inner: f.s, row: [] }, (stage) => {
      const { director, time } = stage.driver, now = stage.boss.art(director.rigs.get(it)!.art, time.now()).split("+")[1]!;
      if (held.at(-1) !== now) held.push(now);
    });
    const beats = seen.flatMap((c) => c.beats);
    expect(beats.flatMap((b) => (b.beat === "own" && b.move.startsWith("geode-") ? [b.move] : []))).toEqual(moves);
    expect(beats.flatMap((b) => (b.beat === "attack" && b.who === it ? [b.hits] : []))).toEqual(strikes);
    expect(beats.filter((b) => b.beat === "hit" && b.who === HERO)).toHaveLength(ore + 1);
    // Down to none as they fly, shut once it is down on her, and up again one by one, none of them pale: no row takes them yet.
    expect(held).toEqual([...(ore === 0 ? ["open"] : ["ore-3-3", "ore-2-2", "ore-1-1", "ore-0-0"]), "shut", "ore-1-1", "ore-2-2", "ore-3-3"]);
  });
  // The ore is in the stone, and there is none at her row's end.
  it("has Wren dig at the stone itself", () => {
    const f = foeFight([{ key: "geode" }], [{ kind: "pick", tier: 2 }], { hard: true, len: 5, room: GEODES }), it = foeFigure(f.foes[0]!);
    let nearest = Infinity;
    played(lay(f), (st) => {
      const { actor, driver } = st, foe = actor.ground.foe(it), r = actor.played.at(-1);
      if (foe !== null && r !== undefined && r.plan.digs > 0) nearest = Math.min(nearest, Math.abs(foe.near - actor.x(driver.time.now())));
    });
    // Within the reach of what she holds.
    expect(nearest).toBeLessThan(26 * 9);
  });
  it("has The Geode's lid fly off it as it is felled, in three seconds at most", () => {
    const f = foeFight([{ key: "geode" }], ["pick"], { hard: true, len: 5, room: GEODES, before: (es, c) => void ((c.seam.ore = 0), (es.enc.enemies[0]!.hp = 2)) });
    let down = false;
    const { seen } = played(lay(f), (st) => void (down ||= st.boss.down(foeFigure(f.foes[0]!))));
    const fell = seen.filter((c) => c.beats.some((b) => b.beat === "own" && b.move === BOSS_FALLS)), over = seen[seen.findLastIndex((c) => c.beats.some((b) => b.beat === "defeat")) + 1]!;
    expect([down, fell.length]).toEqual([true, 1]);
    expect(over.t - fell[0]!.t).toBeLessThanOrEqual(3000);
  });
});

const GEODE_ROOM = fightsIn("boss").find((f) => f.foes.includes("geode"))!.id;
// 2026-12-22, the coordinator: "give it its own few seconds (at most three, a press skips it)"; "and his fall", of the others.
describe("A boss's fall", () => {
  it.each([["stowe", "hallminer"], ["maren", "watch"], ["tor", "wolf"], ["adder", "wolf"], ["badger", "wolf"], ["toad", "wolf"]] as const)("is %s's own, takes three seconds at most, and a press goes past it", (key, other) => {
    const f = foeFight([{ key, hp: 2 }, { key: other }], [null, null, null, null, "pick"], { lit: true, len: 5 }), boss = foeFigure(f.foes[0]!);
    let down = false;
    // His fight's music ends with the blow that fells him, once, and not before.
    const ends: boolean[] = [];
    takeBeds({ sink() {}, end: () => void ends.push(down), again() {}, play() {} });
    const { seen, stage } = played(lay(f), (st) => void (down ||= st.boss.down(boss)));
    expect(ends).toEqual([false]);
    const falls = (c: (typeof seen)[number]) => c.beats.some((b) => b.beat === "defeat"), over = seen[seen.findLastIndex(falls) + 1]!;
    const fell = seen.filter((c) => c.beats.some((b) => b.beat === "own" && b.move === BOSS_FALLS)), first = fell[0]!;
    expect(down).toBe(true);
    // Regression (a film of each boss's last blow, 2026-12-23): he stood there whole again for 300 ms and more before he fell.
    expect(fell).toHaveLength(1);
    expect(first.beats).toContainEqual(expect.objectContaining({ beat: "hit", who: boss }));
    // Regression (the joined game played through, 2026-12-23): the hand lay there until the page turned.
    expect(seen.flatMap((c) => handSinksAfter(c.beats) ?? []).filter((ms) => first.t + ms + 460 < over.t)).toHaveLength(1);
    expect(seen.find(falls)!.beats).toContainEqual(expect.objectContaining({ beat: "hold", press: "over" }));
    expect(over.t - first.t).toBeLessThanOrEqual(3000);
    // Regression (the game played by mouse, 2026-12-24): one who had long lain still stood on the page for a second more.
    if (["adder", "badger", "toad"].includes(key)) expect(over.t - first.t).toBeLessThanOrEqual(2600);
    expect(stage.leaving().size + stage.shaken().size).toBe(0);
  });

  // Regression (its end played, 2026-12-24): dug empty to its death, no blow fells it, and it lay there from one frame to the next.
  it("comes to the Geode too as the ore that was its last is dug out of it", () => {
    const f = foeFight([{ key: "geode", hp: 2 }, { key: "wolf" }], [{ kind: "pick", tier: 2 }], { lit: true, room: GEODE_ROOM, before: (_, c) => void (c.seam.ore = 1) }), boss = foeFigure(f.foes[0]!);
    let down = Infinity;
    const { seen } = played(lay(f), (st, t) => void (down = st.boss.down(boss) ? Math.min(down, t) : down)), over = seen.find((c) => c.beats.some((b) => b.beat === "defeat"))!;
    expect(seen.flatMap((c) => c.beats).filter((b) => b.beat === "own" && b.move === BOSS_FALLS)).toHaveLength(1);
    expect(down).toBeLessThanOrEqual(over.t + 2 * STEP);
  });
});

// 2026-12-23, as asked of a lost run: "Let the music go down with the blow and nothing sound until the page."
describe("The blow that takes her last health", () => {
  it("ends the music as it lands, and one she lives through does not", () => {
    const f = lay(foeFight([{ key: "wolf" }], ["brace"], { lit: true })), at = (hp: number): DelveState => ({ ...f, inner: { ...f.inner, run: { ...f.inner.run, hp } } });
    let now = 0;
    const ends: number[] = [];
    takeBeds({ sink: () => {}, end: () => void ends.push(now), again: () => {}, play: () => {} });
    const works = (s: DelveState) => played(s, (_, t) => void (now = t)).seen;
    works(at(70));
    expect(ends).toEqual([]);
    const lost = works(at(1)), blow = hits(lost, (who) => who.startsWith(HERO));
    expect(ends).toHaveLength(1);
    expect(Math.abs(ends[0]! - blow.at(-1)!)).toBeLessThanOrEqual(2 * STEP);
  });
});

// 2026-12-23, as asked of a fight won: "The music stops with the blow. He hits the ground, then the chime. The lamps flare, the hand sinks away. The page turns 1.5 s after the blow."
describe("the last foe of a fight falls", () => {
  const heardAt = (seen: ReturnType<typeof played>["seen"], sound: string) => seen.flatMap((c) => c.beats.flatMap((b) => (b.beat === "sound" && b.sound === sound ? [c.t + (b.after ?? 0)] : [])));
  const cutAt = (seen: ReturnType<typeof played>["seen"]) => seen.find((c) => c.beats.some((b) => b.beat === "cut"))!.t;
  /** The fight worked to its end: what was told, and when its music ended. */
  function won(foes: readonly FoePut[], row: Row, hard = false) {
    let now = 0;
    const ends: number[] = [];
    takeBeds({ sink: () => {}, end: () => void ends.push(now), again: () => {}, play: () => {} });
    const { state, seen } = played(lay(foeFight(foes, row, { lit: true, len: 5, hard })), (_, t) => void (now = t));
    expect(engine.observe(state).inner.screen.view).not.toBe("encounter");
    return { seen, ends };
  }
  const near = (t: number, to: number) => expect(Math.abs(t - to), `${t} beside ${to}`).toBeLessThanOrEqual(2 * STEP);

  it("ends the music with the blow, is on the ground before the one chime, and turns the page 1.5 s after the blow", () => {
    const { seen, ends } = won([{ key: "wolf", hp: 2 }], ["pick"]), [blow] = hits(seen, (who) => !who.startsWith(HERO)), chimes = heardAt(seen, "fight.won");
    expect(ends).toHaveLength(1);
    near(ends[0]!, blow!);
    expect(chimes).toHaveLength(1);
    expect(chimes[0]!).toBeGreaterThan(heardAt(seen, "foe.fall")[0]!);
    near(cutAt(seen), blow! + 1500);
  });

  it("does so for the last of several, and for none before him", () => {
    const { seen, ends } = won([{ key: "wolf", hp: 2 }, { key: "wolf", hp: 2 }], ["pick", "pick"]), blows = hits(seen, (who) => !who.startsWith(HERO));
    expect(blows).toHaveLength(2);
    expect(ends).toHaveLength(1);
    near(ends[0]!, blows[1]!);
    expect(heardAt(seen, "fight.won")).toHaveLength(1);
    near(cutAt(seen), blows[1]! + 1500);
  });

  // Found 2026-12-23 in a film: she walked off, and the number of a wound stayed hanging in the air. Asked for: "gone before she takes the first step".
  it.each([["a wolf", [{ key: "wolf", hp: 2 }], ["pick"]], ["two wolves", [{ key: "wolf", hp: 2 }, { key: "wolf", hp: 2 }], ["pick", "brace", "pick"]], ["one who strikes her first", [{ key: "eel", hp: 2 }, { key: "wolf", hp: 2 }], ["pick", null, null, "pick"]], ["a boss", [{ key: "tor", hp: 2 }], ["pick"]], ["a Watch who hurls his spear as he falls", [{ key: "watch", hp: 2 }], ["pick", null, null, null, "brace"], true]] as const)("has no number hang over the stage as she walks off from %s, and has her home as the page turns", (_, foes, row, strikes: boolean = false) => {
    const s = lay(foeFight(foes, row, { lit: true, len: 5, hard: strikes })), page = standing(s), home = page.stage.actor.ground.home;
    const fx = new Effects(page.replay as never, { now: page.now, loop: () => {}, frozen: () => false } as never, { level: () => "light", numbers: { stands: numbers.stands, then: numbers.then!, place: (said) => (said.n > 0 ? { x: 0, y: 0, w: 1, h: 1 } : null) }, locate: (what) => (what.includes("card") ? null : { x: 0, y: 0, w: 9, h: 9 }) });
    const told: { readonly t: number; readonly x: number; readonly hang: number }[] = [];
    page.works(s, ({ actor }, t) => void told.push({ t, x: actor.x(page.stage.driver.time.now()), hang: fx.active().length }));
    const blow = hits(page.seen, (who) => !who.startsWith(HERO)).at(-1)!, after = told.filter((x) => x.t > blow + STEP), out = after[0]!.x;
    const cut = page.seen.find((c) => c.beats.some((b) => b.beat === "cut"))!.t;
    // It is on Hard alone that a foe strikes as it falls.
    expect(hits(page.seen, (who) => who.startsWith(HERO)).some((t) => t > blow)).toBe(strikes);
    expect(told.some((x) => x.hang > 0)).toBe(true);
    expect(Math.abs(out - home)).toBeGreaterThan(100);
    const sets = after.find((x) => x.x !== out)!;
    expect(sets.hang, `${sets.t - blow} ms after the blow`).toBe(0);
    expect(after.filter((x) => x.t >= sets.t && x.t < cut && x.hang > 0)).toEqual([]);
    expect(told.findLast((x) => x.t < cut)!.x).toBe(home);
  });

  it("lets a Stair Watch strike her as he falls before the chime, and turns the page 1.5 s after that blow", () => {
    const { seen, ends } = won([{ key: "watch", hp: 2 }], ["pick", null, null, null, "brace"], true), blow = hits(seen, (who) => !who.startsWith(HERO)).at(-1)!, chimes = heardAt(seen, "fight.won");
    near(ends[0]!, blow);
    expect(ends).toHaveLength(1);
    expect(chimes).toHaveLength(1);
    const [struck] = hits(seen, (who) => who.startsWith(HERO));
    expect(struck).toBeGreaterThan(blow);
    expect(chimes[0]!).toBeGreaterThan(struck!);
    expect(Math.abs(cutAt(seen) - struck! - 1515)).toBeLessThanOrEqual(15 + STEP);
    expect(cutAt(seen) - blow).toBeLessThanOrEqual(2600);
  });
});

// 2026-12-23, as asked: "Under a third she stoops, her helmet lamp gutters." Before: 9 of 70 looked like 70.
describe("Wren with little health left", () => {
  // No canvas in Node: a picture holds nothing.
  beforeAll(() => {
    const ctx = { createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData: () => {} };
    vi.stubGlobal("document", { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) });
  });
  afterAll(() => void vi.unstubAllGlobals());
  /** How high she stands and what is drawn of her, over a breath and more. */
  function stands(hp: number) {
    const f = lay(foeFight([{ key: "wolf" }], ["brace"], { lit: true })), { stage, rests } = standing({ ...f, inner: { ...f.inner, run: { ...f.inner.run, hp } } });
    const high: number[] = [];
    rests((s) => {
      const her = s.draw(() => {}, { level: "light", frozen: false } as never).facts.figures.find((x) => x.id === HERO)!;
      high.push(her.box!.h);
    });
    return { stage, high };
  }
  it("stoops under a third of it, and at a third stands as ever", () => {
    const most = engine.observe(lay(foeFight([{ key: "wolf" }], ["brace"]))).inner.run.maxHp, third = Math.ceil(most / 3);
    const whole = stands(most).high, low = stands(third - 1).high;
    expect(stands(third).high).toEqual(whole);
    expect(Math.max(...low)).toBeLessThan(Math.min(...whole));
  });

  it("has her lamp low, and at times out, but never dark for a whole second", () => {
    const at = Array.from({ length: 6000 }, (_, i) => gutters(i * 10));
    expect(new Set(at)).toEqual(new Set([0.5, 0, 1]));
    for (let i = 0; i + 100 <= at.length; i += 10) expect(at.slice(i, i + 100).some((x) => x < 1)).toBe(true);
  });

  // 2026-12-23, as asked: "Near death it is breath and lamp, no heart".
  it("is heard as she is seen: a breath in as her chest begins to rise, one out before the next, and the flame as her lamp begins to flicker", () => {
    const bowed = (t: number) => stooped(REST, 1, t).lean, steps = Array.from({ length: 240 }, (_, n) => n), when = (sound: string, moves = true) => steps.filter((n) => heardAt(n, moves).includes(sound as never));
    const lowest = steps.filter((n) => bowed(n * BEAT) > bowed(n * BEAT - 50) && bowed(n * BEAT) > bowed(n * BEAT + 50));
    expect(when("hero.breath.in")).toEqual(lowest);
    expect(when("hero.breath.out")).toEqual(lowest.map((n) => n + 1));
    const flickers = steps.filter((n) => Array.from({ length: 50 }, (_, i) => gutters(n * BEAT + i * 10)).some((x) => x !== 0.5));
    expect(when("hero.lamp").length).toBeGreaterThan(20);
    expect(new Set(when("hero.lamp").flatMap((n) => [n, n + 1]))).toEqual(new Set(flickers));
    expect(when("hero.lamp", false)).toEqual([]);
    expect(when("hero.breath.in", false)).toEqual(lowest);
  });
});

// 2026-12-24, as asked: the Foreman "comes home the same way after his blows. Nobody's turn gets longer".
describe("the Foreman after his blow", () => {
  beforeAll(() => {
    const ctx = { createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData: () => {} };
    vi.stubGlobal("document", { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) });
  });
  afterAll(() => void vi.unstubAllGlobals());

  it("goes home once, each thing he does on the way heard once at its moment, and nothing waits for it", () => {
    const heard: { readonly t: number; readonly sound: string }[] = [], at: { readonly t: number; readonly off: number }[] = [];
    const f = lay(foeFight([{ key: "foreman" }], ["pick"], { lit: true, len: 4 })), { stage, works, rests } = standing(f), now = () => stage.driver.time.now();
    let from = NaN;
    const looks = (s: FightStage) => {
      const he = s.draw(() => {}, { level: "light", frozen: false } as never).facts.figures.find((x) => x.id !== HERO)!, rig = s.driver.director.rigs.get(he.id)!;
      from = rig.homeFrom;
      at.push({ t: now(), off: he.x - rig.slot.final() });
    };
    takeBeds({ sink: () => {}, end: () => {}, again: () => {}, play: (a) => void heard.push({ t: now(), sound: a.sound }) });
    works(f, looks);
    expect(now()).toBeLessThan(from + HAULS.home.ms);
    rests(looks);
    const way = at.filter((x) => x.t >= from);
    expect(way[0]!.off).toBeLessThan(-300);
    for (const [i, x] of way.slice(1).entries()) expect(x.off, `${x.t - from}`).toBeGreaterThanOrEqual(way[i]!.off);
    const home = way.find((x) => x.off > -1)!;
    expect(Math.abs(home.t - from - HAULS.home.lands)).toBeLessThanOrEqual(3 * STEP);
    // His board after it, once he stands there (below).
    expect(heard.map((h) => h.sound)).toEqual([...haulsHome().map((a) => a.sound), "foe.chalk"]);
    for (const [i, a] of haulsHome().entries()) expect(Math.abs(heard[i]!.t - from - a.after!), a.sound).toBeLessThanOrEqual(2 * STEP);
  });

  // 2026-12-24, as asked: "The board goes down and comes up with the new number on a knock of chalk, under the deal."
  it("calls the next number by his board as her turn starts, wiped while it is down, and the replay waits for none of it", () => {
    const f = lay(foeFight([{ key: "foreman" }], ["pick"], { lit: true, len: 4 })), { state, seen } = played(f, () => {}), n = (s: DelveState) => courseOf(engine.observe(s))!.foes[0]!.n;
    expect(n(state)).not.toBe(n(f));
    expect(seen.flatMap((c) => c.beats.filter((b) => b.beat === "own" && b.move === CALLS_ANEW))).toEqual([{ beat: "own", move: CALLS_ANEW, who: expect.anything(), n: n(state), ms: 0 }]);
    const way = Array.from({ length: SLATE.ms + 1 }, (_, t) => boardIn(boardAt(3, 2, t))!), runs = way.map((x) => x.n).filter((x, i, all) => x !== all[i - 1]);
    expect(runs).toEqual([3, 0, 2]);
    expect(way.findIndex((x) => x.n === 2)).toBe(SLATE.knock);
    expect([way[0]!.low, way.at(-1)!.low]).toEqual([0, 0]);
    // The number goes and comes where it is lowest.
    const lowest = Math.max(...way.map((x) => x.low));
    expect(way.filter((x) => x.n === 0).every((x) => x.low === lowest)).toBe(true);
    expect(boardAt(3, 2, SLATE.ms)).toBe(boardAs(2));
  });
});

describe("the King's walking house in the replay", () => {
  const PLAIN = { lit: true, len: 5 } as const;
  const steps = (row: Row, { past = 0, warm = false, ...more }: { readonly past?: number; readonly warm?: boolean; readonly hp?: number } = {}) =>
    foeFight([{ key: "kinghouse", move: "Step" }], row, { ...PLAIN, before: (es, c) => { es.run.hp = es.run.maxHp = 300; if (warm) es.run.flags.push(KIT.warmth); Object.assign(Object.values(c.foes!)[0]!, { at: 0, next: 2, own: { past, stepped: 0 } }); Object.assign(es.enc.enemies[0]!, more); } });
  const own = (seen: ReturnType<typeof played>["seen"]) => seen.flatMap((c) => c.beats.flatMap((b) => (b.beat === "own" && b.move.startsWith("house-") ? [[b.move, b.n ?? null]] : [])));

  it("comes nearer on turn one, lifts a foot as her turn starts, and comes down with one and then the other, each blow landing with its foot", () => {
    const f = foeFight([{ key: "kinghouse" }], [], PLAIN), page = standing(lay(f));
    const s = page.works(lay(f), () => {});
    page.rests();
    expect(own(page.seen)).toEqual([[HOUSE_NEARS, null], [HOUSE_LIFTS, null]]);
    expect(page.seen.flatMap((c) => c.beats).some((b) => b.beat === "attack" && b.who === foeFigure(f.foes[0]!))).toBe(false);
    const from = page.seen.length;
    page.works({ ...s, inner: { ...s.inner, run: { ...s.inner.run, hp: 300, maxHp: 300 } }, row: [] }, () => {});
    const turn = page.seen.slice(from);
    expect(own(turn)).toEqual([[HOUSE_STEPS, 0], [HOUSE_STEPS, 2], [HOUSE_LIFTS, null]]);
    const down = turn.filter((c) => c.beats.some((b) => b.beat === "own" && b.move === HOUSE_STEPS)).map((c) => c.t), struck = hits(turn, (who) => who === HERO);
    expect(struck).toHaveLength(2);
    expect(struck[0]! - down[0]!).toBeGreaterThanOrEqual(HOUSE_MS.steps);
    expect(struck[1]! - down[1]!).toBeGreaterThanOrEqual(HOUSE_MS.then);
    expect(down[1]!).toBeGreaterThanOrEqual(struck[0]!);
  });

  // As asked, 2026-12-24: "on Hard one foot comes down on turn one".
  it("comes down on turn one on Hard with its left foot alone, and falls over then where a wall holds that", () => {
    const on = (row: Row) => {
      const f = foeFight([{ key: "kinghouse" }], row, { ...PLAIN, hard: true }), { seen } = played({ inner: f.s, row: [] }, () => {});
      return [own(seen), seen.flatMap((c) => c.beats).some((b) => b.beat === "attack" && b.who === foeFigure(f.foes[0]!))];
    };
    expect(on([])).toEqual([[[HOUSE_STEPS, 0], [HOUSE_LIFTS, null]], false]);
    expect(on([{ stands: { kind: "wall", health: 90 } }])).toEqual([[[HOUSE_HELD, 0], [HOUSE_TRIPS, 1], [HOUSE_DRAWS, null]], false]);
  });

  it("falls over where a wall holds a foot, draws back the leg that is free, kicks with it, and then gets up", () => {
    const f = steps([null, null, { stands: { kind: "wall", health: 60 } }]), from = { inner: f.s, row: [] }, page = standing(from), s = page.works(from, () => {});
    expect(own(page.seen)).toEqual([[HOUSE_STEPS, 0], [HOUSE_HELD, 2], [HOUSE_TRIPS, 0], [HOUSE_DRAWS, null]]);
    page.rests();
    const from2 = page.seen.length;
    page.works({ ...s, row: [] }, () => {});
    page.rests();
    const turn = page.seen.slice(from2), at = turn.find((c) => c.beats.some((b) => b.beat === "own" && b.move === HOUSE_KICKS))!.t, struck = hits(turn, (who) => who === HERO);
    expect(own(turn)).toEqual([[HOUSE_KICKS, 0], [HOUSE_RISES, null], [HOUSE_LIFTS, null]]);
    // Her health goes as the foot lands, and it gets up after that.
    expect(struck).toHaveLength(1);
    expect(struck[0]! - at).toBeGreaterThanOrEqual(HOUSE_MS.kicks);
    expect(turn.find((c) => c.beats.some((b) => b.beat === "own" && b.move === HOUSE_RISES))!.t).toBeGreaterThanOrEqual(struck[0]!);
  });

  it("loses a piece onto her blocks at each notch her Work takes it past, before its feet come down", () => {
    const f = steps(["pick"], { past: 1, hp: 501 }), { seen } = played(lay(f), () => {});
    expect(own(seen)).toEqual([[HOUSE_LOSES, 2], [HOUSE_STEPS, 0], [HOUSE_HELD, 2], [HOUSE_TRIPS, 0], [HOUSE_DRAWS, null]]);
  });

  it("has the left foot held where the wall is under that one, and goes over only once the right one is down", () => {
    const { seen } = played({ inner: steps([{ stands: { kind: "wall", health: 60 } }]).s, row: [] }, () => {}), at = (move: string) => seen.find((c) => c.beats.some((b) => b.beat === "own" && b.move === move))!.t;
    expect(own(seen)).toEqual([[HOUSE_HELD, 0], [HOUSE_STEPS, 2], [HOUSE_TRIPS, 1], [HOUSE_DRAWS, null]]);
    expect(at(HOUSE_TRIPS) - at(HOUSE_STEPS)).toBeGreaterThanOrEqual(HOUSE_MS.then);
  });

  it("has its first foot held by the shield of the Shield-bearer, with no blow of it", () => {
    const { seen } = played(lay(steps([], { warm: true })), () => {});
    expect(own(seen)).toEqual([[HOUSE_HELD, 0], [HOUSE_STEPS, 2], [HOUSE_TRIPS, 1], [HOUSE_DRAWS, null]]);
    expect(hits(seen, (who) => who === HERO)).toHaveLength(1);
  });
});

// 2026-12-24, as asked: "a hit which "did nothing" is seen to have done something".
describe("the King in gold in the replay", () => {
  const he = (move: string, row: Row, n: number, more: { readonly hp?: number } = {}, whole = n) =>
    foeFight([{ key: "kinggold", move }], row, { lit: true, len: 5, before: (es, c) => { es.run.hp = es.run.maxHp = 300; Object.assign(Object.values(c.foes!)[0]!, { n, whole }); Object.assign(es.enc.enemies[0]!, more); } });
  const beats = (f: ReturnType<typeof foeFight>) => played(lay(f), () => {}).seen.flatMap((c) => c.beats);
  const own = (all: ReturnType<typeof beats>, his: string) => all.flatMap((b) => (b.beat === "own" && b.move.startsWith(his) ? [[b.move, b.n ?? null]] : []));

  it("has gold knocked off him by each hit too small, goes to her and strikes, and hangs more on", () => {
    const all = beats(he("Two Blows", ["pick", "pick"], 24));
    expect(own(all, "gold-")).toEqual([[GOLD_CHIPS, giltAt(19, 24)], [GOLD_CHIPS, giltAt(14, 24)], [GOLD_GILDS, giltAt(14 + GOLD.each[0], 24 + GOLD.each[0])]]);
    expect(all.filter((b) => b.beat === "own" && b.move === STOPPED)).toHaveLength(2);
    expect(all.flatMap((b) => (b.beat === "attack" && b.who !== HERO ? [b.swing] : []))).not.toContain("sweep");
  });

  it("has his gold back on him in her Work where it takes him to a notch, and crashes down for his Great Blow", () => {
    const all = beats(he("The Great Blow", ["pick"], 1, { hp: GOLD.hp[0] - GOLD.hp[0] / GOLD.parts + 1 }, 40));
    expect(own(all, "gold-")).toEqual([[GOLD_PATCHED, GILT.length], [GOLD_GILDS, GILT.length]]);
    expect(own(all, "king-")).toEqual([[KING_CRASHES, null]]);
  });
});
