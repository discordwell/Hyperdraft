// The fight log (src/fight-log.ts) reads each fight from the events `step`
// returns. Each test checks it against something it does not read: the
// harness's own books, the screen's intents and bill, the engine stepping a
// copy without Heat, or two arms built to differ by a known amount.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { Action, ActionKey, CaseDef, Game, GameState } from "@yard/core";
import { SCHEMA, cloneState, contentHash, createLog, encSim, initialRun, observe, opsIn, runEffect, seed, startEncounter, step } from "@yard/core";
import { FightLog, applyOverrides, fightTable, flat, makeBot, newStats, pairFights, playMeasuredRun, seedsOf } from "../src/index.ts";
import type { BotSpec, Decision, FightRow, FightRunRow, StepSeen, Stats } from "../src/index.ts";

function logRuns(game: Game, seeds: readonly number[], spec: BotSpec, watch?: (s: StepSeen) => void): { rows: FightRunRow[]; stats: Stats; offDuty: Record<string, number> } {
  const log = new FightLog(game);
  const stats = newStats();
  const bot = makeBot(game, spec);
  const offDuty: Record<string, number> = {};
  const onStep = (s: StepSeen) => {
    log.onStep(s);
    if (s.action.t === "offDuty") offDuty[s.action.what] = (offDuty[s.action.what] ?? 0) + 1;
    watch?.(s);
  };
  const rows = seeds.map((sd) => {
    log.begin();
    const row = playMeasuredRun(game, sd, bot, stats, { difficulty: "regular", cap: 20_000, tier0: "off", onStep });
    const r = log.finish(row);
    expect(r.bossHp, `seed ${sd}`).toBe(row.bossHp);
    expect(r.fights.map((f) => f.hpEnd), `seed ${sd}`).toEqual(row.fightHp);
    return r;
  });
  return { rows, stats, offDuty };
}

const sumOf = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const dmgOf = (f: FightRow) => sumOf(Object.values(f.dmg));

describe("the fight log on whole T2 runs", () => {
  const { rows, stats, offDuty } = logRuns(noir, seedsOf("dev", 3), { bot: "t2" });
  const fights = rows.flatMap((r) => r.fights);

  it("books every fight the harness books, with the same deaths, HP, turns and turns without progress", () => {
    for (const [id, e] of Object.entries(stats.encounters)) {
      const mine = fights.filter((f) => f.case === id);
      expect(mine.length, id).toBe(e.played);
      expect(mine.filter((f) => f.result === "lost").length, id).toBe(e.deaths);
      expect(sumOf(mine.map((f) => f.hpStart - f.hpEnd)), id).toBe(e.hpLost);
      expect(sumOf(mine.map((f) => Math.max(1, f.turns))), id).toBe(e.turns);
      expect(sumOf(mine.map((f) => f.zeroTurns)), id).toBe(e.zeroProgressTurns);
    }
    expect(fights.length).toBe(sumOf(Object.values(stats.encounters).map((e) => e.played)));
  });

  it("splits each fight's damage into sources that add up to the HP it cost", () => {
    for (const f of fights) expect(dmgOf(f) - f.healed, f.case).toBe(f.hpStart - f.hpEnd);
    expect(sumOf(fights.map(dmgOf))).toBeGreaterThan(0);
  });

  it("fills a won fight's steps in order, by the turn it ended", () => {
    for (const f of fights.filter((x) => x.result === "won")) {
      const turns = f.steps.map((k) => f.filled[k]);
      expect(turns.every((t) => t !== undefined && t <= f.turns), f.case).toBe(true);
      expect([...turns].sort((a, b) => a! - b!), f.case).toEqual(turns);
    }
  });

  it("counts the off-duty days taken", () => {
    expect(sumOf(rows.map((r) => r.offDuty.study))).toBe(offDuty["study"] ?? 0);
    expect(sumOf(rows.map((r) => r.offDuty.rest))).toBe(offDuty["rest"] ?? 0);
    expect(sumOf(rows.map((r) => r.offDuty.fence))).toBe(offDuty["fence"] ?? 0);
  });

  it("pairs an arm with itself to no difference anywhere", () => {
    const p = pairFights(rows, rows);
    expect(p.pairs).toBe(rows.length);
    for (const m of [p.won, p.bossHp, p.bossEndHp, ...Object.values(p.actDamage), ...p.kinds.flatMap((k) => [k.hpPerRun, k.fightsPerRun])]) expect([m.mean, m.lo, m.hi]).toEqual([0, 0, 0]);
    for (const c of p.cases) expect([c.hpLost.mean, c.turns.mean, c.died.mean, c.hpLost.n], c.key).toEqual([0, 0, 0, c.a.fights]);
  });
});

// Every point of Drunk is a bill and any bill makes the turn Reeling; a T2 that does not mind the bill drinks into it.
describe("the fight log's bill", () => {
  it("counts the Reeling turns, Blurred cards and misses the screen shows", () => {
    const game = applyOverrides(noir, { tuning: [{ path: ["drunkFree"], value: 0 }, { path: ["blurPerPoint"], value: 3000 }, { path: ["reelPerPoint"], value: 10000 }], content: [] });
    const seen = { reelingTurns: 0, blurred: 0, misses: 0 };
    let last = "";
    const watch = ({ before, action }: StepSeen) => {
      if (before.screen.screen !== "encounter") return;
      const obs = observe(game, before).screen;
      if (obs.view !== "encounter") return;
      const turn = `${before.screen.enc.key}/${before.screen.enc.turn}`;
      if (turn !== last) {
        last = turn;
        if (obs.bill.reeling) seen.reelingTurns++;
        seen.blurred += obs.hand.filter((h) => h.blurred).length;
      }
      if (action.t === "play" && obs.hand.find((h) => h.uid === action.card)?.text.includes("Miss.") === true) seen.misses++;
    };
    const { rows } = logRuns(game, seedsOf("dev", 1), { bot: "t2", eval: { drunkOver: 0 } }, watch);
    const bill = rows.flatMap((r) => r.fights).map((f) => f.bill);
    expect(seen.reelingTurns).toBeGreaterThan(0);
    expect(sumOf(bill.map((b) => b.reelingTurns))).toBe(seen.reelingTurns);
    expect(sumOf(bill.map((b) => b.billTurns))).toBe(seen.reelingTurns);
    expect(sumOf(bill.map((b) => b.blurred))).toBe(seen.blurred);
    expect(seen.misses).toBeGreaterThan(0);
    expect(sumOf(bill.map((b) => b.misses))).toBe(seen.misses);
    expect(sumOf(bill.map((b) => b.missLost))).toBeGreaterThan(0);
  }, 60_000);
});

// ---------------------------------------------------------------------------
// One encounter where you play nothing and spend nothing, so every hit lands as its intent showed it (rule 47).

type Idle = { readonly log: FightLog; readonly game: Game; state: GameState };

const NOTHING: Action = { t: "endTurn", spend: [], optionalFirst: false };
const NO_DECISION: Decision = { key: "" as ActionKey, steps: 0, search: null };

function idleStart(game: Game, c: CaseDef, hp: number): Idle {
  const run = initialRun(game, { seed: seed(7), difficulty: "regular", forced: {}, hp, gold: 99, relics: [], flags: [] });
  const board: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  const state = cloneState(board);
  const sim = { game, state, log: createLog(true) };
  startEncounter(sim, { caseId: c.id, soured: false, street: c.street ? { act: 1, day: 2 } : null });
  const log = new FightLog(game);
  log.begin();
  log.onStep({ before: board, action: NOTHING, after: state, events: sim.log.take(), decision: NO_DECISION });
  return { log, game, state };
}

/** Ends one turn with nothing played or spent; returns the step's events, or null once the fight is over. */
function idleTurn(x: Idle): Extract<ReturnType<typeof step>, { ok: true }> | null {
  if (x.state.screen.screen !== "encounter") return null;
  const before = x.state;
  const r = step(x.game, before, NOTHING, { events: true });
  if (!r.ok) throw new Error("ending the turn was rejected");
  x.log.onStep({ before, action: NOTHING, after: r.state, events: r.events, decision: NO_DECISION });
  x.state = r.state;
  return r;
}

const playerLost = (r: { readonly events: Parameters<typeof flat>[0] }) => sumOf(flat(r.events).map((e) => (e.e === "hp" && e.unit.unit === "player" && e.cause === "damage" && e.delta < 0 ? -e.delta : 0)));

describe("the fight log's sources, against the screen and the engine", () => {
  // Heat never comes in these fights.
  const noHeat = applyOverrides(noir, { tuning: [{ path: ["heatTurnOffset"], value: 40 }], content: [] });

  it("books each enemy's hits to the intent the screen showed, all of it to what Incoming showed, and counts the turns on a Defeat step and on a step that takes no symbols", () => {
    let checked = 0;
    for (const c of Object.values(noHeat.content.cases)) {
      const x = idleStart(noHeat, c, 999);
      const shown: Record<string, number> = {};
      let incoming = 0;
      let noSymbolTurns = 0;
      let defeatTurns = 0;
      for (let t = 0; t < 8 && x.state.screen.screen === "encounter"; t++) {
        const v = observe(noHeat, x.state).screen;
        if (v.view !== "encounter") break;
        const cur = v.steps.find((s) => s.current);
        if (cur?.size === null) {
          noSymbolTurns++;
          if (c.steps.find((s) => s.key === cur.key)!.goals.some((g) => g.goal === "defeat")) defeatTurns++;
        }
        incoming += v.incoming.total;
        for (const e of v.enemies) {
          if (e.intent?.attack == null) continue;
          const k = `${noHeat.content.enemies[e.enemy]!.name}: ${e.intent.name}`;
          shown[k] = (shown[k] ?? 0) + e.intent.attack.perHit * e.intent.attack.hits;
        }
        idleTurn(x);
      }
      const row = x.state.screen.screen === "encounter" ? x.log.openFight()! : x.log.finish({ seed: 0, result: "won", act: 1, day: 1, encounters: 1, hpCurve: [], fightHp: [], bossHp: null, botSeconds: 0, seconds: 0 }).fights[0]!;
      const enemyHits = Object.fromEntries(Object.entries(row.dmg).filter(([k]) => !["Stalling", "Bleeding"].includes(k) && !k.startsWith("Scene: ")));
      expect(enemyHits, c.id).toEqual(Object.fromEntries(Object.entries(shown).filter(([, v]) => v > 0)));
      expect(dmgOf(row) - (row.dmg["Bleeding"] ?? 0), c.id).toBe(incoming);
      expect(row.noSymbolTurns, c.id).toBe(noSymbolTurns);
      expect(row.defeatTurns, c.id).toBe(defeatTurns);
      checked += Object.keys(shown).length;
    }
    expect(checked).toBeGreaterThan(20);
  }, 60_000);

  // A case whose enemies gain Grit only from Heat (none of their actions applies it, none summons) and with no Scene.
  const heatOnly = Object.values(noir.content.cases).find((c) => {
    const ops = c.enemies.flatMap((s) => noir.content.enemies[s.enemy]!.pattern.actions.flatMap((a) => opsIn(a.effect)));
    return c.enemies.length > 0 && c.scene.pattern === null && ops.some((o) => o.op === "attack") && !ops.some((o) => o.op === "summon" || (o.op === "applyStatus" && o.status === "grit"));
  });

  // Shaken (3/4) is the one factor that can give one hit from two bases (8 and 9 both hit for 6); the log then takes the
  // attack's printed number. Heat from turn 2 puts an odd Grit on the even turns, where such a pair falls here.
  it.each([["", 0, 1], [", its enemies Shaken", 40, 2]] as const)("books to Heat the HP an enemy turn costs beyond the same turn with no Heat%s", (_name, shaken, heatTurn) => {
    expect(heatOnly, "a case whose enemies gain Grit only from Heat").toBeDefined();
    const c = heatOnly!;
    // Heat from `heatTurn`, and the same enemy turns played again on a copy where Heat gives no Grit and none has been given.
    const heat = applyOverrides(noir, { tuning: [{ path: ["heatTurnOffset"], value: heatTurn - c.heatTurn }], content: [] });
    const cold = applyOverrides(heat, { tuning: [], content: [{ path: ["economy", "heatGrit"], value: 0 }] });
    const x = idleStart(heat, c, 999);
    if (shaken > 0) {
      const before = x.state;
      const sim = { game: heat, state: cloneState(before), log: createLog(true) };
      sim.log.open("play", "test");
      runEffect(encSim(sim), [{ op: "applyStatus", status: "shaken", stacks: shaken, target: { sel: "allEnemies" } }], { source: { src: "case" }, target: null, subject: null, paired: false }, null);
      sim.log.close();
      x.log.onStep({ before, action: NOTHING, after: sim.state, events: sim.log.take(), decision: NO_DECISION });
      x.state = sim.state;
    }
    let beyond = 0;
    for (let t = 0; t < 10 && x.state.screen.screen === "encounter"; t++) {
      const copy = cloneState(x.state);
      if (copy.screen.screen === "encounter") for (const e of copy.screen.enc.enemies) e.statuses.grit = 0;
      const r = idleTurn(x)!;
      const without = step(cold, copy, NOTHING, { events: true });
      if (!without.ok) throw new Error("rejected");
      beyond += playerLost(r) - playerLost(without);
    }
    const row = x.log.openFight()!;
    expect(beyond).toBeGreaterThan(0);
    expect(row.dmg["Heat"]).toBe(beyond);
    expect(row.heatTurn).toBe(heatTurn);
  });
});

describe("a run's time and Habits", () => {
  it("books each run's wall time and each Habit's draws and plays as the run's own stats count them, and the table sums them", () => {
    const game = noir;
    const log = new FightLog(game);
    const bot = makeBot(game, { bot: "t2" });
    const rows: FightRunRow[] = [];
    const total = newStats();
    for (const sd of seedsOf("dev", 2, 900)) {
      log.begin();
      const stats = newStats();
      // Two Habits in every starting deck, so each run draws them.
      const row = playMeasuredRun(game, sd, bot, stats, { difficulty: "regular", cap: 20_000, tier0: "off", onStep: log.onStep, cards: ["filing_system", "mean_drunk"] });
      const r = log.finish(row, stats);
      expect(r.seconds).toBe(row.seconds);
      for (const id of ["filing_system", "mean_drunk"]) expect(r.habits[id], id).toEqual({ drawn: stats.cards[id]!.drawn, played: stats.cards[id]!.played });
      expect(Object.keys(r.habits).every((id) => game.content.cards[id as keyof typeof game.content.cards]!.type === "habit")).toBe(true);
      playMeasuredRun(game, sd, makeBot(game, { bot: "t2" }), total, { difficulty: "regular", cap: 20_000, tier0: "off", cards: ["filing_system", "mean_drunk"] });
      rows.push(r);
    }
    const t = fightTable(rows);
    const fs = t.runs.habits.find(([id]) => id === "filing_system")![1];
    expect(fs).toEqual({ drawn: total.cards["filing_system"]!.drawn, played: total.cards["filing_system"]!.played });
    expect(fs.drawn).toBeGreaterThan(0);
    expect(t.runs.seconds.max).toBe(Math.max(...rows.map((r) => r.seconds)));
  }, 60_000);
});

describe("pairing two arms", () => {
  const fight = (k: string, lost: number, turns: number, died = false): FightRow => ({
    case: k, tier: "elite", act: 1, day: 2, hpStart: 70, hpEnd: died ? 0 : 70 - lost, result: died ? "lost" : "won", turns, heatTurn: 7,
    steps: [], filled: {}, dmg: { x: died ? 70 : lost }, healed: 0, zeroTurns: 0, defeatTurns: 0, noSymbolTurns: 0, bill: { billTurns: 0, blurred: 0, reelingTurns: 0, misses: 0, missLost: 0 },
    play: { plays: 0, spent: 0, habits: 0, drinks: 0, kills: {} },
  });
  const run = (sd: number, fights: FightRow[]): FightRunRow => ({ seed: sd, result: fights.some((f) => f.result === "lost") ? "lost" : "won", act: 1, day: 12, bossHp: null, bossEndHp: null, offDuty: { rest: 0, study: 1, fence: 0 }, follows: 6, fights, picks: [], fence: [], seconds: 0, habits: {} });

  it("pairs each case's fights by seed and gives B minus A", () => {
    const a = [run(1, [fight("sal", 10, 7)]), run(2, [fight("sal", 20, 9), fight("peacoat", 5, 5)]), run(3, [fight("peacoat", 8, 6)])];
    const b = [run(1, [fight("sal", 12, 6)]), run(2, [fight("sal", 22, 8)]), run(3, [fight("peacoat", 8, 6, true)])];
    const p = pairFights(a, b);
    const sal = p.cases.find((c) => c.key === "sal")!;
    expect([sal.hpLost.mean, sal.hpLost.lo, sal.hpLost.hi, sal.hpLost.n]).toEqual([2, 2, 2, 2]);
    expect([sal.turns.mean, sal.turns.n]).toEqual([-1, 2]);
    const peacoat = p.cases.find((c) => c.key === "peacoat")!;
    // Seed 2's Peacoat was played by A alone, so it is not paired; seed 3's killed B.
    expect([peacoat.hpLost.mean, peacoat.died.mean, peacoat.hpLost.n]).toEqual([62, 1, 1]);
    expect(p.won.mean).toBeCloseTo(-1 / 3, 10);
    expect(p.actDamage["1"]!.mean).toBeCloseTo((2 + (22 - 25) + (70 - 8)) / 3, 10);
    expect(fightTable(a).cases.find((c) => c.key === "sal")!.hpLost).toEqual({ mean: 15, median: 15, p90: 20 });
  });

  it("refuses rows that are not the same seeds", () => {
    expect(() => pairFights([run(1, [])], [run(2, [])])).toThrow(/seeds 1 and 2/);
  });
});
