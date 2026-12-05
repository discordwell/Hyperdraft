// The fight log (src/fight-log.ts) reads each fight from the events `step`
// returns. Each test checks it against something it does not read: the
// harness's own books, the screen's intents and bill, or two arms built to
// differ by a known amount.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { Action, ActionKey, CaseDef, Game, GameState } from "@yard/core";
import { SCHEMA, caseSteps, cloneState, contentHash, createLog, initialRun, observe, seed, startEncounter, step } from "@yard/core";
import { FightLog, applyOverrides, caseLines, fightBuild, fightTable, flat, growthForDay, growthOf, lethalOnTheLast, makeBot, newStats, pairFights, playMeasuredRun, rulingLines, seedsOf } from "../src/index.ts";
import { edit, enc, start } from "../../content-noir/test/verify/helpers.ts";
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
  // What the game said: each fight's way as its `encounterEnded` gave it, and each turn's board as its enemy turn began.
  const ways: (string | null)[] = [];
  const boards: number[] = [];
  // Each fight's turns that ended with a card spent, as the actions sent them, by the encounter they were sent in.
  const spends = new Map<string, number>();
  // Each fight's turns in which symbols were lost (rule 28), as the events said, each turn once.
  const lost = new Map<string, Set<number>>();
  const { rows, stats, offDuty } = logRuns(noir, seedsOf("dev", 3), { bot: "t2" }, (s) => {
    if (s.before.screen.screen === "encounter") {
      const k = `${s.before.run.seed}/${s.before.screen.enc.key}`;
      spends.set(k, (spends.get(k) ?? 0) + (s.action.t === "endTurn" && s.action.spend.length > 0 ? 1 : 0));
      if (!lost.has(k)) lost.set(k, new Set());
      if (flat(s.events).some((e) => e.e === "symbolsLost")) lost.get(k)!.add(s.before.screen.enc.turn);
    }
    for (const e of flat(s.events)) if (e.e === "encounterEnded") ways.push(e.way);
    if (s.action.t !== "endTurn" || s.before.screen.screen !== "encounter") return;
    let board = s.before.screen.enc.enemies.length;
    for (const block of s.events) {
      if (block.block === "enemyTurn") {
        boards.push(board);
        break;
      }
      for (const e of flat([block])) board += e.e === "arrived" ? 1 : e.e === "defeated" ? -1 : 0;
    }
  });
  const fights = rows.flatMap((r) => r.fights);

  // Encounter v2's A2: cracked against passed, and ruling 8's count of turns that end with one enemy standing.
  it("books each fight's way, and the turns whose enemy turn began with one enemy standing, as the game gave them", () => {
    expect(fights.map((f) => f.waves.way)).toEqual(ways);
    const withEnemies = fights.filter((f) => noir.content.cases[f.case as keyof typeof noir.content.cases]!.waves.length > 0);
    // A case with enemies never starts an enemy turn on an empty board (rule 180), so its turn ends are the boards with someone on them.
    expect(sumOf(withEnemies.map((f) => f.waves.turnEnds))).toBe(boards.filter((b) => b > 0).length);
    expect(sumOf(fights.map((f) => f.waves.oneLeft))).toBe(boards.filter((b) => b === 1).length);
    for (const f of fights) {
      expect(f.waves.waveDmg, f.case).toBeLessThanOrEqual(dmgOf(f));
      if (f.waves.lastWave !== null) expect(f.waves.lastWave.turn, f.case).toBeLessThanOrEqual(f.turns);
    }
  });

  it("books every fight the harness books, with the same deaths, HP, turns and turns without progress", () => {
    for (const [id, e] of Object.entries(stats.encounters)) {
      const mine = fights.filter((f) => f.case === id);
      expect(mine.length, id).toBe(e.played);
      expect(mine.filter((f) => f.result === "lost").length, id).toBe(e.deaths);
      // Both books count a fight that healed more than it cost as 0 lost (Coffee in the Jungle's coffee, met once the Jungle Buzzard poured).
      expect(sumOf(mine.map((f) => Math.max(0, f.hpStart - f.hpEnd))), id).toBe(e.hpLost);
      expect(sumOf(mine.map((f) => Math.max(1, f.turns))), id).toBe(e.turns);
      expect(sumOf(mine.map((f) => f.zeroTurns)), id).toBe(e.zeroProgressTurns);
    }
    expect(fights.length).toBe(sumOf(Object.values(stats.encounters).map((e) => e.played)));
  });

  // A3's measures: the play-or-spend choice, and turns that put nothing on the case (a turn with no progress at all is one of them).
  it("counts the turns that spent a card as the actions did, and the turns that put nothing on the case", () => {
    expect(fights.map((f) => f.spendTurns)).toEqual([...spends.values()]);
    for (const f of fights) {
      expect(f.idleCaseTurns, f.case).toBeGreaterThanOrEqual(f.zeroTurns);
      expect(f.idleCaseTurns, f.case).toBeLessThanOrEqual(Math.max(1, f.turns));
    }
    expect(sumOf(fights.map((f) => f.spendTurns))).toBeGreaterThan(0);
  });

  // Ruling 10's measure (2026-12-04): turns that lose a spend, before and after held symbols.
  it("counts the turns in which symbols were lost as the events did", () => {
    expect(fights.map((f) => f.lostTurns)).toEqual([...lost.values()].map((t) => t.size));
    expect(sumOf(fights.map((f) => f.lostTurns))).toBeGreaterThan(0);
  });

  it("splits each fight's damage into sources that add up to the HP it cost", () => {
    for (const f of fights) expect(dmgOf(f) - f.healed, f.case).toBe(f.hpStart - f.hpEnd);
    expect(sumOf(fights.map(dmgOf))).toBeGreaterThan(0);
  });

  it("fills a won fight's beats in order (rule 183), by the turn it ended", () => {
    for (const f of fights.filter((x) => x.result === "won" && x.waves.way === "cracked")) {
      const turns = f.steps.map((k) => f.filled[k]);
      expect(turns.every((t) => t !== undefined && t <= f.turns), f.case).toBe(true);
      // Every step of a beat fills no earlier than every step of the beat before it; within a beat, in any order.
      const beats = noir.content.cases[f.case as keyof typeof noir.content.cases]!.beats.map((b) => b.steps.map((st) => f.filled[st.key]!));
      for (let i = 1; i < beats.length; i++) expect(Math.min(...beats[i]!), f.case).toBeGreaterThanOrEqual(Math.max(...beats[i - 1]!));
    }
  });

  it("counts the off-duty days taken", () => {
    expect(sumOf(rows.map((r) => r.offDuty.study))).toBe(offDuty["study"] ?? 0);
    expect(sumOf(rows.map((r) => r.offDuty.rest))).toBe(offDuty["rest"] ?? 0);
    expect(sumOf(rows.map((r) => r.offDuty.fence))).toBe(offDuty["fence"] ?? 0);
    // Each off-duty day with its day and the run's HP as it was taken.
    for (const r of rows) {
      expect(r.offDutyDays.length).toBe(r.offDuty.study + r.offDuty.rest + r.offDuty.fence);
      for (const d of r.offDutyDays) expect(d.hp).toBeGreaterThan(0);
    }
  });

  it("pairs an arm with itself to no difference anywhere", () => {
    const p = pairFights(rows, rows);
    expect(p.pairs).toBe(rows.length);
    for (const m of [p.won, p.bossHp, p.bossEndHp, ...Object.values(p.actDamage), ...p.kinds.flatMap((k) => [k.hpPerRun, k.fightsPerRun])]) expect([m.mean, m.lo, m.hi]).toEqual([0, 0, 0]);
    for (const c of p.cases) expect([c.hpLost.mean, c.turns.mean, c.died.mean, c.hpLost.n], c.key).toEqual([0, 0, 0, c.a.fights]);
  });
});

// Every point of Drunk marks every Attack card to miss and half the cards dead; a T2 that does not mind the costs drinks into them.
describe("the fight log's drinking", () => {
  it("counts the turns by the Drunk they read, the cards with dead symbols and the misses the screen shows", () => {
    const ones = (bps: number) => [0, ...Array<number>(10).fill(bps)];
    const game = applyOverrides(noir, { tuning: [{ path: ["missByDrunk"], value: ones(10000) }, { path: ["deadByDrunk"], value: ones(5000) }], content: [] });
    const seen = { turns: 0, read: 0, dead: 0, misses: 0 };
    let last = "";
    const watch = ({ before, action }: StepSeen) => {
      if (before.screen.screen !== "encounter") return;
      const obs = observe(game, before).screen;
      if (obs.view !== "encounter") return;
      const turn = `${before.screen.enc.key}/${before.screen.enc.turn}`;
      if (turn !== last) {
        last = turn;
        seen.turns++;
        if (obs.drinking.thisTurn.drunk > 0) seen.read++;
        seen.dead += obs.hand.filter((h) => h.deadSymbols.length > 0).length;
      }
      if (action.t === "play" && obs.hand.find((h) => h.uid === action.card)?.miss === "misses") seen.misses++;
    };
    const { rows } = logRuns(game, seedsOf("dev", 1), { bot: "t2", eval: { missScale: 0, deadCard: 0 } }, watch);
    const drink = rows.flatMap((r) => r.fights).map((f) => f.drink);
    const byRead = (pick: (d: (typeof drink)[number]) => readonly number[], from = 0) => sumOf(drink.map((d) => sumOf(pick(d).slice(from))));
    expect(seen.read).toBeGreaterThan(0);
    expect(byRead((d) => d.turns)).toBe(seen.turns);
    expect(byRead((d) => d.turns, 1)).toBe(seen.read);
    expect(byRead((d) => d.deadCards)).toBe(seen.dead);
    expect(seen.misses).toBeGreaterThan(0);
    expect(byRead((d) => d.misses)).toBe(seen.misses);
    expect(byRead((d) => d.missLost)).toBeGreaterThan(0);
    expect(sumOf(drink.map((d) => d.drankPast))).toBeGreaterThan(0);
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
  it("books each enemy's hits to the intent the screen showed, all of it to what Incoming showed, and counts the turns on a Defeat step and on a step that takes no symbols", () => {
    let checked = 0;
    for (const c of Object.values(noir.content.cases)) {
      const x = idleStart(noir, c, 999);
      const shown: Record<string, number> = {};
      let incoming = 0;
      let noSymbolTurns = 0;
      let defeatTurns = 0;
      for (let t = 0; t < 8 && x.state.screen.screen === "encounter"; t++) {
        const v = observe(noir, x.state).screen;
        if (v.view !== "encounter") break;
        // Rule 183: the open beat's unfilled steps, as the screen shows them.
        const open = v.beats.find((b) => b.state === "open")?.steps.filter((s) => !s.filled) ?? [];
        if (open.length > 0 && open.every((s) => s.size === null)) noSymbolTurns++;
        if (open.some((s) => s.size === null && caseSteps(c).find((d) => d.key === s.key)!.goals.some((g) => g.goal === "defeat"))) defeatTurns++;
        incoming += v.incoming.total;
        for (const e of v.enemies) {
          const hit = e.intent?.parts.find((p) => p.part === "hit");
          if (e.intent == null || hit === undefined || hit.part !== "hit" || hit.hits === 0) continue;
          const k = `${noir.content.enemies[e.enemy]!.name}: ${e.intent.name}`;
          shown[k] = (shown[k] ?? 0) + hit.perHit * hit.hits;
        }
        idleTurn(x);
      }
      const row = x.state.screen.screen === "encounter" ? x.log.openFight()! : x.log.finish({ seed: 0, result: "won", act: 1, day: 1, encounters: 1, hpCurve: [], fightHp: [], bossHp: null, botSeconds: 0, seconds: 0 }).fights[0]!;
      const enemyHits = Object.fromEntries(Object.entries(row.dmg).filter(([k]) => k !== "Bleeding" && !k.startsWith("Scene: ")));
      expect(enemyHits, c.id).toEqual(Object.fromEntries(Object.entries(shown).filter(([, v]) => v > 0)));
      expect(dmgOf(row) - (row.dmg["Bleeding"] ?? 0), c.id).toBe(incoming);
      expect(row.noSymbolTurns, c.id).toBe(noSymbolTurns);
      expect(row.defeatTurns, c.id).toBe(defeatTurns);
      checked += Object.keys(shown).length;
    }
    expect(checked).toBeGreaterThan(20);
  }, 60_000);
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
    case: k, tier: "elite", act: 1, day: 2, hpStart: 70, hpEnd: died ? 0 : 70 - lost, result: died ? "lost" : "won", turns,
    steps: [], filled: {}, dmg: { x: died ? 70 : lost }, healed: 0, zeroTurns: 0, idleCaseTurns: 0, spendTurns: 0, defeatTurns: 0, noSymbolTurns: 0, lostTurns: 0,
    lingering: { afterLethal: { turns: 0, hp: 0, fromIt: 0 }, byAct: {} }, hunches: 0,
    drink: { turns: [turns], deadCards: [0], deadSymbols: [0], misses: [0], missLost: [0], placed: [0], dealt: [0], drankPast: 0, burstWin: false, lastRead: 0 },
    waves: { way: died ? null : "cracked", turnEnds: turns, oneLeft: 0, oneLeftWaveToCome: 0, lethalLeft: 0, waveDmg: 0, lastWave: null },
    play: { plays: 0, spent: 0, habits: 0, drinks: 0, kills: {} },
    build: { cards: 10, upgraded: 0, relics: 0, home: null },
  });
  const run = (sd: number, fights: FightRow[]): FightRunRow => ({ seed: sd, result: fights.some((f) => f.result === "lost") ? "lost" : "won", act: 1, day: 12, bossHp: null, bossEndHp: null, offDuty: { rest: 0, study: 1, fence: 0 }, offDutyDays: [{ what: "study", day: 3, hp: 70 }], follows: 6, fights, picks: [], fence: [], seconds: 0, habits: {}, leadsSeen: [] });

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

// The maintainer's ruling 9 (2026-12-04): "Keep the measure 'lethal left standing at the end of a turn' in the fight
// tool and look again if it passes 15%."
// The lead board (act1-rulings item 18): which leads a run met.
describe("the leads a run saw", () => {
  it("lists every lead that was on the board, each once, as the states show them", () => {
    const seen = new Set<string>();
    const rows = logRuns(noir, seedsOf("dev", 1), { bot: "greedy" }, (st) => {
      for (const l of st.after.run.leads) seen.add(l.lead);
    }).rows;
    expect(new Set(rows[0]!.leadsSeen)).toEqual(seen);
    expect(rows[0]!.leadsSeen.length).toBe(seen.size);
    expect(seen.size).toBeGreaterThan(3);
  });
});

describe("lethal left standing (ruling 9)", () => {
  // Her Room opens on one Ragpicker, 14 HP.
  const room = (deck: string[], energy = 3) => edit(start(noir, { case: "somebodys_been_in_her_room", deck: [...deck, ...Array<string>(10).fill("duck")] }), (c) => void (enc(c).player.energy = energy));

  it("is a turn's end where the hand's plays within the energy left kill the last enemy", () => {
    expect(lethalOnTheLast(noir, room(["jab", "jab", "jab", "duck", "duck"]))).toBe(true);
  });

  it("is not when the hand cannot, for want of damage or of energy, or when two enemies stand", () => {
    expect(lethalOnTheLast(noir, room(["duck", "duck", "duck", "duck", "duck"]))).toBe(false);
    expect(lethalOnTheLast(noir, room(["jab", "jab", "jab", "duck", "duck"], 2))).toBe(false);
    const two = edit(room(["jab", "jab", "jab", "duck", "duck"]), (c) => void enc(c).enemies.push({ ...enc(c).enemies[0]!, uid: 9 as never }));
    expect(lethalOnTheLast(noir, two)).toBe(false);
  });

  it("is booked by the fight log fight by fight, once at each turn end it holds", () => {
    const seen = new Map<string, number>();
    const fights = logRuns(noir, seedsOf("dev", 2), { bot: "t2" }, (st) => {
      if (st.before.screen.screen !== "encounter") return;
      const k = `${st.before.run.seed}/${st.before.screen.enc.key}`;
      seen.set(k, (seen.get(k) ?? 0) + (st.action.t === "endTurn" && lethalOnTheLast(noir, st.before) ? 1 : 0));
    }).rows.flatMap((r) => r.fights);
    expect(fights.map((f) => f.waves.lethalLeft)).toEqual([...seen.values()]);
    expect(fights.reduce((a, f) => a + f.waves.turnEnds, 0)).toBeGreaterThan(0);
  }, 60_000);
});

// The maintainer's ruling 17 (2026-12-04): "Leaving the last enemy standing is a decision, and it must cost something
// ... The retuning reports, for turns after a kill was left, the HP they cost." Ruling 28: "the retuning measures the
// share of spends that earn a Hunch by deck".
describe("what leaving the last enemy costs (ruling 17), and the Hunches (ruling 28)", () => {
  type Seen = { lethal: number; hpAfter: number; hunches: number; acts: number };
  const seen = new Map<string, Seen>();
  const fights = logRuns(noir, seedsOf("dev", 3), { bot: "t2" }, (st) => {
    if (st.before.screen.screen !== "encounter" || st.action.t !== "endTurn") return;
    const k = `${st.before.run.seed}/${st.before.screen.enc.key}`;
    const e = seen.get(k) ?? { lethal: 0, hpAfter: 0, hunches: 0, acts: 0 };
    const events = flat(st.events);
    e.hunches += events.filter((x) => x.e === "hunch").length;
    // Until the next turn starts: the HP the enemy turn after this turn end took.
    const upTo = events.findIndex((x) => x.e === "turnStarted");
    const window = upTo === -1 ? events : events.slice(0, upTo);
    if (lethalOnTheLast(noir, st.before)) {
      e.lethal++;
      e.hpAfter += window.reduce((a, x) => a + (x.e === "hp" && x.unit.unit === "player" && x.delta < 0 ? -x.delta : 0), 0);
    }
    seen.set(k, e);
  }).rows.flatMap((r) => r.fights);

  it("books the enemy turns after a kill was left in hand, and the HP they cost, as the events give them", () => {
    const booked = fights.map((f) => [f.lingering.afterLethal.turns, f.lingering.afterLethal.hp]);
    const mine = [...seen.values()].map((s) => [s.lethal, s.hpAfter]);
    // The cold open starts inside newRun, before any step; its fight is first in both.
    expect(booked.slice(-mine.length)).toEqual(mine);
    expect(fights.every((f) => f.lingering.afterLethal.fromIt <= f.lingering.afterLethal.hp)).toBe(true);
    expect(fights.reduce((a, f) => a + f.lingering.afterLethal.turns, 0)).toBeGreaterThan(0);
  }, 60_000);

  it("books each enemy's acts by the turn of its life, and the HP they took is the HP the enemies' acts cost", () => {
    const notActs = (k: string) => /^(Scene|relic|self): |^(habit|Bleeding|other)$|: trigger$/.test(k);
    for (const f of fights) {
      const byAct = Object.values(f.lingering.byAct).reduce((a, b) => a + b.hp.reduce((x, y) => x + y, 0), 0);
      const fromDmg = Object.entries(f.dmg).filter(([k]) => !notActs(k)).reduce((a, [, v]) => a + v, 0);
      expect(byAct, f.case).toBe(fromDmg);
      // An enemy acts a first time before a second: the acts never grow with the turn of life.
      for (const b of Object.values(f.lingering.byAct)) for (let i = 1; i < b.acts.length - 1; i++) expect(b.acts[i]!).toBeLessThanOrEqual(b.acts[i - 1]!);
    }
  });

  it("counts the spends that earned a Hunch as the events did", () => {
    expect(fights.slice(-seen.size).map((f) => f.hunches)).toEqual([...seen.values()].map((s) => s.hunches));
    expect(fights.reduce((a, f) => a + f.hunches, 0)).toBeGreaterThan(0);
  });
});

describe("ordinary fights against the rulings' lines", () => {
  const ord = (lost: number, turns: number, growth: number, home: string, way: "cracked" | "passed" = "cracked", k = "a", spends = 0, hunches = 0): FightRow => ({
    case: k, tier: "normal", act: 1, day: 2, hpStart: 70, hpEnd: 70 - lost, result: "won", turns,
    steps: [], filled: {}, dmg: { x: lost }, healed: 0, zeroTurns: 0, idleCaseTurns: 0, spendTurns: spends, defeatTurns: 0, noSymbolTurns: 0, lostTurns: 0,
    lingering: { afterLethal: { turns: 0, hp: 0, fromIt: 0 }, byAct: {} }, hunches,
    drink: { turns: [turns], deadCards: [0], deadSymbols: [0], misses: [0], missLost: [0], placed: [0], dealt: [0], drankPast: 0, burstWin: false, lastRead: 0 },
    waves: { way, turnEnds: turns, oneLeft: 0, oneLeftWaveToCome: 0, lethalLeft: 0, waveDmg: 0, lastWave: null },
    play: { plays: 0, spent: 0, habits: 0, drinks: 0, kills: {} },
    build: { cards: 10 + growth, upgraded: 0, relics: 0, home },
  });

  it("reads the clean share, the spread, the length, one-turn closes, the growth thirds within each case and passing by home symbol", () => {
    // Case a: the least grown decks pay 12, the middle 6, the most grown 0; case b alike at 9, 3, 0.
    const fights = [ord(12, 4, 0, "boot", "passed"), ord(6, 3, 3, "lens"), ord(0, 1, 6, "lens"), ord(9, 3, 1, "boot", "passed", "b"), ord(3, 3, 4, "lens", "cracked", "b"), ord(0, 2, 8, "key", "cracked", "b")];
    const l = rulingLines(fights)!;
    expect(l.fights).toBe(6);
    expect(l.clean).toBeCloseTo(2 / 6, 9);
    expect(l.eleven).toBeCloseTo(1 / 6, 9);
    expect(l.oneTurn).toBeCloseTo(1 / 6, 9);
    expect(l.turnsMean).toBeCloseTo(16 / 6, 9);
    expect(l.thirds.map((t) => t.mean)).toEqual([10.5, 4.5, 0]);
    expect(l.passedByHome["boot"]).toEqual({ won: 2, passed: 2 });
    expect(l.passedByHome["lens"]).toEqual({ won: 3, passed: 0 });
  });

  // tune-attrition (2026-12-05): growth is ranked against the decks that met their fights on the same day.
  it("ranks growth for the day: a deck is measured against the median growth of the fights met that day", () => {
    const on = (day: number, growth: number, lost: number): FightRow => ({ ...ord(lost, 3, 0, "boot"), day, build: { cards: 10, upgraded: growth, relics: 0, home: "boot", added: 0, removed: 0 } });
    // Day 2's decks grew 0, 1, 2 and day 9's 6, 7, 8: each day's least grown deck is the bottom of its day.
    const fights = [on(2, 0, 9), on(2, 1, 3), on(2, 2, 0), on(9, 6, 9), on(9, 7, 3), on(9, 8, 0)];
    const g = growthForDay(fights);
    expect(fights.map((f) => g.get(f))).toEqual([-1, 0, 1, -1, 0, 1]);
    // Ranked by growth alone, both of day 2's decks would sit below day 9's; for the day, each third holds one of each.
    expect(rulingLines(fights)!.thirds.map((t) => t.mean)).toEqual([9, 3, 0]);
    expect(caseLines(fights)[0]!.thirds.map((t) => t.mean)).toEqual([9, 3, 0]);
  });

  it("scores growth as cards gained, starting cards removed, upgrades and relics, a point each", () => {
    expect(growthOf({ ...ord(0, 3, 0, "boot"), build: { cards: 11, upgraded: 2, relics: 1, home: null, added: 3, removed: 2 } })).toBe(8);
    // A row written before the gains and removals were booked reads its cards past the starter's 10.
    expect(growthOf({ ...ord(0, 3, 0, "boot"), build: { cards: 13, upgraded: 2, relics: 1, home: null } })).toBe(6);
  });

  it("reads each case against the rulings' lines: its spread, length, one- and two-turn closes, and cracked against passed", () => {
    const fights = [ord(12, 4, 0, "boot", "passed"), ord(6, 2, 3, "lens"), ord(0, 1, 6, "lens"), ord(2, 3, 1, "boot", "cracked", "b")];
    const [a, b] = caseLines(fights);
    expect(a!.key).toBe("a");
    expect(a!.fights).toBe(3);
    expect(a!.clean).toBeCloseTo(1 / 3, 9);
    expect(a!.hp).toEqual({ mean: 6, median: 6, p90: 12 });
    expect(a!.eleven).toBeCloseTo(1 / 3, 9);
    expect([a!.turnsMedian, a!.turnsMean]).toEqual([2, 7 / 3]);
    expect([a!.oneTurn, a!.twoTurns]).toEqual([1 / 3, 2 / 3]);
    expect(a!.passed).toBeCloseTo(1 / 3, 9);
    expect([a!.hpCracked.mean, a!.hpPassed.mean]).toEqual([3, 12]);
    expect(a!.thirds.map((t) => t.mean)).toEqual([12, 6, 0]);
    expect(b!.key).toBe("b");
    expect(b!.thirds.every((t) => Number.isNaN(t.mean))).toBe(true);
  });

  // Ruling 28 (2026-12-04): the share of spends that earn a Hunch by deck, and two-turn closes with and without one.
  it("reads the share of spends that earned a Hunch by home symbol, and the two-turn closes with and without one", () => {
    const fights = [ord(0, 2, 0, "lens", "cracked", "a", 2, 1), ord(0, 3, 0, "lens", "cracked", "a", 3, 1), ord(0, 2, 0, "boot", "cracked", "a", 2, 0), ord(0, 4, 0, "boot", "cracked", "a", 4, 0)];
    const l = rulingLines(fights)!;
    expect(l.hunchByHome).toEqual({ lens: { spends: 5, hunches: 2 }, boot: { spends: 6, hunches: 0 } });
    expect(l.twoTurns).toEqual({ withHunch: { fights: 2, share: 0.5 }, without: { fights: 2, share: 0.5 } });
  });
});
