// LN55 (2026-12-10, the maintainer): every fight ends. The balance read's stall (yard/notes/delve-balance/READ.md D7;
// Hard, seed 1000927, fight 10, the sim expert drafting the owner's picks) was mending walls and ringing spikes against
// arrivals that grow each level: two Folds and a Cairn on the course, Temper and Light the Room beside it, three
// spikes ringing a heavier eel in nearly every Work, Wren at 3 health behind walls that held, for 19,000 Works.
//
// What it stood on is gone from the rules: a Fold reads the walls standing and never grows with the Works that pass
// (promise 12), so its mend stays put while each arrival hits 2 harder a level (noise.level); a second Fold is a wall
// and rings nothing (T5 r10, LN111), and Temper rings only in a Work it lifts an edge, so that board rang 2 a Work
// where it rang 3. A3 r1 (cap 5, LN167 R3: copies add, 2026-12-12): every Fold standing counts and rings again, so the
// board rings 3 a Work: two Folds and Light the Room. These tests hold both ends: the seed's own run ends, and the board, built as the rules build it now,
// ends under the strongest player and under one that lays nothing, at every noise level: light arrivals fall to the
// standing spikes, and heavy ones outgrow the mend.

import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, Game, GameState, Mechanic } from "../../../packages/core/src/index.ts";
import { addEnemy, arrivalOrigin, changeStacks, cloneState, createLog, encSim, enemyId, legalAction, observe, step, toExhausted } from "../../../packages/core/src/index.ts";
import type { Bot, StepSeen } from "../../../packages/sim/src/index.ts";
import { encounterState, flat, makeBot, newStats, parseFlags, playMeasuredRun, publicModel } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { STARTER, kindId } from "../mechanics/course/kinds.ts";
import { LIFT, stepsAt } from "../mechanics/course/tiers.ts";
import { RISE, weightOf } from "../mechanics/noise/index.ts";
import type { CourseState, NoiseState } from "../mechanics/types.ts";
import { plantedCopy } from "./helpers/planted.ts";
import { testDir } from "../../../packages/tmp/src/test.ts";

/** The read's player: the sim expert taking the owner's picks, on Hard (notes/delve-balance/players-probes.sh, owner-line). */
const OWNER_LINE = ["--game", "delve", "--skill", "expert", "--hard", ...["prop", "fold", "temper", "lode", "lightroom", "drive", "swing"].flatMap((k) => ["--prefer", `delve_${k}`])];
/** It raises these first at the forge, as the owner did (notes/delve-balance/salt-probe.ts --forge-first). */
const FORGE_FIRST = ["drive", "mattock", "fold", "temper"].map((k) => `delve_${k}`);

/** The bot, except that between fights it takes the forge's raise of the first kind of `FORGE_FIRST` offered. */
function forgeFirst(inner: Bot): Bot {
  return {
    name: inner.name,
    reset: () => inner.reset(),
    decide(obs, model) {
      const raise = obs.legal
        .filter((l) => l.action.t === "mech")
        .map((l) => ({ l, at: FORGE_FIRST.indexOf(obs.run.deck.find((c) => c.uid === Number(/^raise:(\d+)$/.exec(l.action.t === "mech" ? l.action.payload : "")?.[1]))?.card ?? "") }))
        .filter((x) => x.at >= 0)
        .sort((a, b) => a.at - b.at)[0];
      return raise !== undefined ? { key: raise.l.key, steps: 0, search: null } : inner.decide(obs, model);
    },
  };
}

describe("LN55: every fight ends", () => {
  it("LN55: Hard seed 1000927, the owner's picks: the run ends, and no fight in it is cut off", () => {
    const flags = parseFlags(OWNER_LINE);
    const works = new Map<string, number>();
    const onStep = ({ before, action }: StepSeen): void => {
      if (before.screen.screen !== "encounter" || action.t !== "endTurn") return;
      const key = `${before.run.act}/${before.screen.enc.caseId}`;
      works.set(key, (works.get(key) ?? 0) + 1);
    };
    const row = playMeasuredRun(game, 1000927, forgeFirst(makeBot(game, flags.spec)), newStats(), { difficulty: flags.difficulty, cap: 20_000, tier0: "off", onStep });
    expect(flags.difficulty).toBe("hard");
    expect(["won", "lost"]).toContain(row.result);
    expect(works.size).toBeGreaterThan(0);
    // The read's stall ran 19,000 Works in one fight; the owner-line's longest fight over 200 dev seeds runs 47.
    expect(Math.max(...works.values())).toBeLessThan(100);
  }, 120_000);

  /**
   * The stall's board as the rules build it now, on the caves' Crawlers (fight 10) on Hard: Raise the Fold, a Cairn and
   * Raise the Fold on blocks 1 to 3 with their walls standing, Temper beside the course and Struck Lode grown to 5 on the
   * last block, Wren at 3 health, the fight at noise level `level` with two eels of that level in and the Crawlers gone.
   * A3 r1 (the integrator, 2026-12-12): Light the Room stood here, grown to 5 and striking every foe; the pool's Light the
   * Room strikes nothing (it lifts the cards to its right by the lights set), so Struck Lode is the spike that grows here.
   */
  function stallBoard(level: number, runSeed: number, wall = false): GameState {
    const kinds: KindKey[] = [...STARTER, "fold", "fold", "cairn", "temper", "lode", ...(wall ? (["wall", "wall"] as const) : [])];
    const s = encounterState(game, { caseId: fightId(10), difficulty: "hard", soured: false, deck: kinds.map((k) => ({ card: kindId(k), upgraded: true, tier: 2 })), relics: [], flags: [], hp: 70 }, runSeed);
    const es = encSim({ game, state: s, log: createLog(false) });
    const c = es.enc.mech!["course"] as unknown as CourseState;
    const n = es.enc.mech!["noise"] as unknown as NoiseState;
    const uids = (k: KindKey) => (Object.keys(es.run.deck).map(Number) as CardUid[]).filter((u) => es.run.deck[u]!.card === kindId(k)).sort((a, b) => a - b);
    const [fold1, fold2] = uids("fold");
    const stand = (uid: CardUid, at: number, health: number, nn = 0, lift = 0): void => {
      const inst = es.run.deck[uid]!;
      toExhausted(es, uid);
      c.built.push({ uid, card: inst.card, tier: inst.tier, at, width: at < 0 ? 0 : 1, health, flat: false, n: nn, ...(lift > 0 ? { lift } : {}) });
    };
    c.len = Math.max(c.len, 6);
    stand(fold1!, 0, 20);
    stand(uids("cairn")[0]!, 1, 0);
    // It has fired beside this Cairn before: a tier as a card to its right, and what the next card gains.
    stand(fold2!, 2, 20, 0, 1 + stepsAt(LIFT, 2));
    stand(uids("temper")[0]!, -1, 0);
    stand(uids("lode")[0]!, 5, 0, 5);
    if (wall) for (const [i, u] of uids("wall").slice(-2).entries()) stand(u, 3 + i, 16);
    c.built.sort((a, b) => a.at - b.at);
    es.run.hp = 3;
    n.marks = Math.max(0, level - n.level0);
    es.enc.enemies = [];
    for (let i = 0; i < 2; i++) eelIn(es, n, level);
    return cloneState(s);
  }

  function eelIn(es: EncSim, n: NoiseState, level: number): void {
    const w = weightOf(game, es.run, n.sends, level);
    const kind = enemyId(n.sends);
    const uid = addEnemy(es, kind, { origin: arrivalOrigin(es, kind), cast: null, ownStep: null, from: null, hp: w.hp });
    if (w.rise > 0) changeStacks(es, { unit: "enemy", uid }, RISE, w.rise);
  }

  /** Plays a fight to its end or to `most` Works: how it ended and its Works. */
  function playOut(start: GameState, decide: (s: GameState) => string, most: number): { readonly end: string; readonly works: number } {
    let s = start;
    let works = 0;
    while (s.screen.screen === "encounter" && works < most) {
      const l = legalAction(game, s, decide(s));
      if (l === null) throw new Error("the player chose an action that is not legal");
      const r = step(game, s, l.action);
      if (!r.ok) throw new Error(r.rejected.reason);
      if (l.action.t === "endTurn") works++;
      s = r.state;
    }
    return { end: s.screen.screen === "encounter" ? "not ended" : s.run.lastEncounter!.result, works };
  }

  const lays = (_s: GameState): string => "endTurn:";
  const strongest = (): ((s: GameState) => string) => {
    const bot = makeBot(game, { bot: "t2", t2: { beam: 60 } });
    bot.reset();
    return (s) => bot.decide(observe(game, s), publicModel(game, s)).key;
  };

  it("LN55, the cause: the stall's board ends at every noise level under the strongest player and under one that lays nothing", () => {
    const byNothing: string[] = [];
    for (const level of [3, 10, 25])
      for (const runSeed of [1, 2, 3]) {
        const board = stallBoard(level, runSeed);
        const nothing = playOut(board, lays, 40);
        const best = playOut(board, strongest(), 40);
        expect([level, runSeed, nothing.end, best.end]).not.toContain("not ended");
        byNothing.push(nothing.end);
      }
    // Laying nothing, light arrivals fall to the standing spikes and heavy ones outgrow the walls' mend: both ends happen.
    expect(new Set(byNothing)).toEqual(new Set(["victory", "loss"]));
  }, 120_000);

  /** What each Fold mended in each of the board's first two Works at level 10, laying nothing, on `g`'s rules. */
  function mendsByWork(g: Game): string[] {
    let s = stallBoard(10, 1);
    const mends: string[] = [];
    for (let w = 0; w < 2; w++) {
      const r = step(g, s, legalAction(g, s, "endTurn:")!.action, { events: true });
      if (!r.ok) throw new Error(r.rejected.reason);
      mends.push(flat(r.events).flatMap((e) => (e.e === "mech" && e.by === "course" && e.ev === "mended" ? [e.n] : [])).join(","));
      s = r.state;
    }
    return mends;
  }

  /** The Folds mend alike at every Work they stand, both Folds in both Works. */
  function mendsHold(g: Game): void {
    const mends = mendsByWork(g);
    expect(mends[0]!.split(",")).toHaveLength(2);
    expect(mends[1]).toBe(mends[0]);
  }

  it("the arrivals outgrow the mend: an arrival hits 2 harder a level, and the Folds mend the same at every Work they stand", () => {
    const board = stallBoard(10, 1);
    const n = encSim({ game, state: board, log: createLog(false) }).enc.mech!["noise"] as unknown as NoiseState;
    expect([1, 10, 25].map((l) => weightOf(game, board.run, n.sends, l).rise)).toEqual([0, 18, 48]);
    mendsHold(game);
  });

  /**
   * The stall board at level 10 played `works` Works laying nothing on `g`'s rules, Wren, the foes and the walls kept
   * standing so the board stays the read's: each Work's rings, each wall's mend, and what Temper beside the course holds.
   */
  function boardWorks(g: Game, works: number, wall = false): { readonly rang: number[]; readonly mends: ReadonlyMap<number, Set<number>>; readonly temper: number[] } {
    let s = stallBoard(10, 1, wall);
    const out = { rang: [] as number[], mends: new Map<number, Set<number>>(), temper: [] as number[] };
    for (let w = 0; w < works; w++) {
      s = cloneState(s);
      const es = encSim({ game: g, state: s, log: createLog(false) });
      es.run.hp = 999;
      for (const e of es.enc.enemies) e.hp = 999;
      // No wall falls, so the walls that stand, and the Fold's count of them, are the board's at every Work.
      for (const b of (es.enc.mech!["course"] as unknown as CourseState).built) if (b.health > 0) b.health = 999;
      const r = step(g, s, legalAction(g, s, "endTurn:")!.action, { events: true });
      if (!r.ok) throw new Error(r.rejected.reason);
      const evs = flat(r.events).flatMap((e) => (e.e === "mech" && e.by === "course" ? [e] : []));
      out.rang.push(evs.filter((e) => e.ev === "rang").reduce((n, e) => n + e.n, 0));
      for (const e of evs.filter((x) => x.ev === "mended")) {
        const card = Number(e.about?.card);
        out.mends.set(card, new Set([...(out.mends.get(card) ?? []), e.n]));
      }
      const c = encSim({ game: g, state: r.state, log: createLog(false) }).enc.mech!["course"] as unknown as CourseState;
      out.temper.push(c.built.find((b) => b.card === kindId("temper"))?.n ?? -1);
      s = r.state;
    }
    return out;
  }

  // Regression (A1 r1 verifier finding 5): this file passed with each of LN55's causes put back in work.ts (a second Fold
  // that rings, a Temper that rings at every Work, walls whose mend grows with the Works, Temper's lift growing with the
  // Works), since the seed's run now ends in Act 1 and the board's ends held either way. The board itself says what each
  // Work does: three rings (both Folds, which count alike since cap 5, and Struck Lode; Temper lifts no edge), the
  // same mend at every Work, and a Temper that holds nothing it did not read this Work.
  it("LN55, the causes: on the stall's board each Work rings 3, the walls mend the same, and Temper holds nothing, Work after Work", () => {
    const b = boardWorks(game, 5);
    expect(b.rang).toEqual([3, 3, 3, 3, 3]);
    expect(b.mends.size).toBe(2);
    for (const [card, mends] of b.mends) expect([card, mends.size]).toEqual([card, 1]);
    expect(b.temper).toEqual([0, 0, 0, 0, 0]);
    // With two drystone walls beside the Folds, the Fold counts a step: every wall's mend holds Work after Work all the same.
    const w = boardWorks(game, 5, true);
    expect(w.mends.size).toBe(4);
    for (const [card, mends] of w.mends) expect([card, mends.size]).toEqual([card, 1]);
  });

  // The read's own board grew its Folds by the Works: a Fold's step rose by one at each fire, so its walls mended more
  // at every Work, as fast as each arrival grew. The course module rebuilt on a work.ts with that rule planted.
  it("break: a Fold whose step grows with the Works that pass (the read's board), caught by the mend example", async () => {
    const dir = testDir("delve-d7-");
    try {
      const WORK_TS = new URL("../mechanics/course/work.ts", import.meta.url);
      let src = readFileSync(WORK_TS, "utf8");
      for (const [find, replace] of [
        ["self.n += s.data.spike.grows;", "self.n += s.data.spike.grows + (foldOf(s.data) === undefined ? 0 : 1);"],
        ["const more = foldSteps(op, c, r.data, t) * magnitudeAt(t, standingTier(f));", "const more = (foldSteps(op, c, r.data, t) + f.n) * magnitudeAt(t, standingTier(f));"],
      ] as const) {
        expect(src.split(find).length - 1, find).toBe(1);
        src = src.replace(find, () => replace);
      }
      const work = join(dir, "work.ts");
      writeFileSync(work, src.replace(/from "(\.{1,2}\/[^"]+)"/g, (_, rel: string) => `from ${JSON.stringify(fileURLToPath(new URL(rel, WORK_TS)))}`));
      const { course } = await plantedCopy<{ readonly course: Mechanic }>(new URL("../mechanics/course/index.ts", import.meta.url), [`from "./work.ts"`, `from ${JSON.stringify(work)}`]);
      const grown: Game = { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining: course } } };
      const [first, second] = mendsByWork(grown);
      expect(first!.split(",")).toHaveLength(2);
      expect(second).not.toBe(first);
      expect(() => mendsHold(grown)).toThrow(/expected/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
