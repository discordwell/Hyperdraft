// The reading of fights that cannot end (fight-ends.ts holds its shape and says what it is for). Two passes on the
// worker pool: the strongest player's whole runs, each fight's turns and end kept; then every fight past the fence or
// cut at the cap played again from its start, by the strongest player (its own play, step for step: the players are
// deterministic) and by the player `width` times as wide, each turn's health, counts and board kept for the reasons.

import type { Action, Difficulty, Game, GameEvent, GameState } from "@yard/core";
import { cloneState, createLog, encSim, legalAction, mechState, modulesOf, newRun, observe, payloadsOf, seed as toSeed, step } from "@yard/core";
import { renderObservation } from "@yard/protocol";
import type { Bot } from "./bots.ts";
import { flat } from "./bot.ts";
import type { FightEnd, FightEnds, FightEndsOptions, FightEndsVerdict, FightPlay, LongFight, LongFightFault, StallWhy, TurnFence } from "./fight-ends.ts";
import { FIGHT_ENDS_WIDTH, STALL_WINDOW } from "./fight-ends.ts";
import { STALL_QUIET, STALL_TURNS, endAtCap, playMeasuredRun } from "./harness.ts";
import { countRefs, readCount } from "./counts.ts";
import { newStats } from "./metrics.ts";
import { publicModel } from "./model.ts";
import type { Overrides } from "./overrides.ts";
import { applyOverrides } from "./overrides.ts";
import type { RunsArm } from "./player-cause-runs.ts";
import { widerSpec } from "./player-cause.ts";
import { runJobs } from "./pool.ts";
import type { BotSpec, GameRef } from "./task.ts";
import { loadGame, makeBot } from "./task.ts";

/** A count's value summed over its foes, 0 out of a fight. */
const total = (v: ReturnType<typeof readCount>): number => (v === null ? 0 : typeof v === "number" ? v : Object.values(v).reduce((a, b) => a + b, 0));

// ---------------------------------------------------------------------------
// Pass 1: every fight of the strongest player's runs

/** One fight of a run as pass 1 keeps it. */
export type FightTurns = { readonly fight: number; readonly case: string; readonly tier: string; readonly act: number; readonly turns: number; readonly end: FightEnd };

export type FightEndsRunsJob = { readonly game: GameRef; readonly spec: BotSpec; readonly seeds: readonly number[]; readonly difficulty: Difficulty; readonly overrides: Overrides; readonly cap: number };

/** The fights of one run, in order; a run cut inside a fight ends with that fight, its end "stalled" or "capped". */
export function runFights(game: Game, runSeed: number, bot: Bot, difficulty: Difficulty, cap: number): FightTurns[] {
  const fights: FightTurns[] = [];
  let open: { case: string; tier: string; act: number; turns: number } | null = null;
  const start = (s: GameState): void => {
    if (s.screen.screen === "encounter" && open === null) open = { case: s.screen.enc.caseId, tier: s.screen.enc.tier, act: s.run.act, turns: 1 };
  };
  let first = true;
  const row = playMeasuredRun(game, runSeed, bot, newStats(), {
    difficulty,
    cap: 20_000,
    tier0: "off",
    fightTurns: cap,
    onStep: (seen) => {
      if (first) start(seen.before);
      first = false;
      for (const e of flat(seen.events)) {
        if (e.e === "encounterStarted") open = { case: e.case, tier: seen.after.screen.screen === "encounter" ? seen.after.screen.enc.tier : "normal", act: seen.after.run.act, turns: 1 };
        else if (e.e === "turnStarted" && open !== null) open.turns = Math.max(open.turns, e.turn);
        else if (e.e === "encounterEnded" && open !== null) {
          fights.push({ fight: fights.length, ...open, end: e.result === "victory" ? "won" : "lost" });
          open = null;
        }
      }
    },
  });
  const o = open as { case: string; tier: string; act: number; turns: number } | null;
  if (o !== null && (row.result === "stalled" || row.result === "capped")) fights.push({ fight: fights.length, ...o, end: row.result });
  return fights;
}

export async function fightEndsRunsJob(job: FightEndsRunsJob): Promise<{ readonly seed: number; readonly fights: readonly FightTurns[] }[]> {
  const game = applyOverrides(await loadGame(job.game), job.overrides);
  const bot = makeBot(game, job.spec);
  return job.seeds.map((s) => ({ seed: s, fights: runFights(game, s, bot, job.difficulty, job.cap) }));
}

// ---------------------------------------------------------------------------
// The fence

const quantile = (sorted: readonly number[], q: number): number => {
  if (sorted.length === 0) return 0;
  const i = (sorted.length - 1) * q;
  const lo = Math.floor(i);
  const hi = Math.ceil(i);
  return sorted[lo]! + (sorted[hi]! - sorted[lo]!) * (i - lo);
};

/** Tukey's far-out fence over the ordinary fights' turns (all fights' when the arm met no ordinary one). */
export function turnFence(fights: readonly FightTurns[], cap: number): TurnFence {
  const ended = fights.filter((f) => f.end === "won" || f.end === "lost");
  const ordinary = ended.filter((f) => f.tier !== "boss" && f.tier !== "elite");
  const from = ordinary.length > 0 ? "ordinary" : "all";
  const turns = (from === "ordinary" ? ordinary : ended).map((f) => f.turns).sort((a, b) => a - b);
  const q1 = quantile(turns, 0.25);
  const q3 = quantile(turns, 0.75);
  return { from, fights: turns.length, q1, median: quantile(turns, 0.5), q3, far: Math.ceil(q3 + 3 * Math.max(q3 - q1, 1)), cap };
}

/** Whether a fight is read: past the fence, or cut at the cap. */
export const isLong = (f: Pick<FightTurns, "turns" | "end">, fence: TurnFence): boolean => f.end === "stalled" || f.end === "capped" || f.turns > fence.far;

// ---------------------------------------------------------------------------
// Pass 2: a long fight played again from its start, by both players

/** One turn of a fight as the log shows it: health and counts at its start, what moved in it, what the player laid. */
export type TurnLog = {
  readonly turn: number;
  /**
   * Each count a module declares (core `CountDef`, summed over foes): its value at the turn's start and as the player
   * ends the turn, after his plays. Absent for a game whose modules declare none.
   */
  readonly work?: Readonly<Record<string, readonly [number, number]>>;
  /** Every count at the turn's start: "health of X", "block of X", "<status> on X". */
  readonly counts: Readonly<Record<string, number>>;
  /**
   * The modules' progress at the turn's start (core mechanic.ts `progress`, summed): what the player's work has come to.
   * Absent for a game whose modules state none.
   */
  readonly progress?: number;
  /** Units whose health moved in the turn (by any hp event with a change). */
  readonly moved: ReadonlySet<string>;
  /** Cards played or laid by the player in the turn. */
  readonly laid: number;
  /** The board at the turn's start, its turn left out. */
  readonly board: string;
};

/** A fight played from `start` to its end or past `cap` turns, with its log. */
export type Played = { readonly play: FightPlay; readonly log: readonly TurnLog[]; readonly last: GameState };

const foeLabel = (game: Game, s: GameState, uid: number): string => {
  if (s.screen.screen !== "encounter") return `foe #${uid}`;
  const e = s.screen.enc.enemies.find((x) => x.uid === uid);
  const name = e === undefined ? `foe #${uid}` : (game.content.enemies[e.enemy]?.name ?? String(e.enemy));
  const same = s.screen.screen === "encounter" ? s.screen.enc.enemies.filter((x) => x.enemy === e?.enemy).length : 1;
  return same > 1 ? `${name} #${uid}` : name;
};

function countsOf(game: Game, s: GameState): { counts: Record<string, number>; board: string } {
  const counts: Record<string, number> = {};
  if (s.screen.screen !== "encounter") return { counts, board: "" };
  const enc = s.screen.enc;
  counts["your health"] = s.run.hp;
  counts["your block"] = enc.player.block;
  for (const [k, n] of Object.entries(enc.player.statuses ?? {})) if (typeof n === "number") counts[`${k} on you`] = n;
  for (const e of enc.enemies) {
    const who = foeLabel(game, s, e.uid);
    counts[`the ${who}'s health`] = e.hp;
    counts[`the ${who}'s block`] = e.block;
    for (const [k, n] of Object.entries(e.statuses ?? {})) if (typeof n === "number") counts[`${k} on the ${who}`] = n;
  }
  const obs = observe(game, s);
  const view = obs.screen.view === "encounter" ? { ...obs.screen, turn: 0, hand: [], piles: null, legal: null } : obs.screen;
  return { counts, board: JSON.stringify({ counts, mech: (view as { mech?: unknown }).mech ?? null, enemies: enc.enemies.map((e) => ({ e: e.enemy, hp: e.hp, b: e.block, st: e.statuses, i: e.intent })) }) };
}

/** The modules' progress in the fight, summed (core mechanic.ts `progress`), or undefined where none states one. */
function progressIn(game: Game, s: GameState): number | undefined {
  if (s.screen.screen !== "encounter") return undefined;
  const mods = modulesOf(game).filter((m) => m.progress !== undefined);
  if (mods.length === 0) return undefined;
  const es = encSim({ game, state: s, log: createLog(false) });
  return mods.reduce((sum, m) => sum + m.progress!(es, mechState(es, m) as never), 0);
}

/** Plays the fight on `start` with `bot` (already set for it) until it ends or turn `cap + 1` starts. */
export function playFightLog(game: Game, start: GameState, bot: Bot, cap: number): Played {
  return playFightBy(game, start, cap, (s) => {
    const d = bot.decide(observe(game, s), publicModel(game, s));
    const legal = legalAction(game, s, d.key);
    if (legal === null) throw new Error(`fight-ends: ${bot.name} chose ${d.key}, which is not legal`);
    return legal.action;
  });
}

/**
 * Plays the fight on `start` by `next` until it ends, turn `cap + 1` starts, or `next` has no action left (a recorded
 * run that stops inside the fight: the fight is cut where its player left it).
 */
export function playFightBy(game: Game, start: GameState, cap: number, next: (s: GameState) => Action | null): Played {
  let s = start;
  if (s.screen.screen !== "encounter") throw new Error("playFightLog: the state is not in a fight");
  const caseId = s.screen.enc.caseId;
  const hp0 = s.run.hp;
  let foeLost = 0;
  const log: TurnLog[] = [];
  const hpByTurn: number[] = [s.run.hp];
  // A count the module empties at each turn's end by rule is back every turn whatever the player did: not his work
  // undone (ask beast T5-loss-read-as-lock: the cage's push and bars read so on every fight a thing ran into it).
  const refs = countRefs(game).filter((c) => c.def.empties !== "turn-end");
  const declared = (st: GameState): Record<string, number> => Object.fromEntries(refs.map((c) => [c.def.name, total(readCount(game, st, c))]));
  const open = (st: GameState, turn: number) => {
    const progress = progressIn(game, st);
    return { turn, ...countsOf(game, st), ...(progress === undefined ? {} : { progress }), moved: new Set<string>(), laid: 0, ...(refs.length === 0 ? {} : { started: declared(st), work: {} as Record<string, readonly [number, number]> }) };
  };
  let cur: { turn: number; counts: Record<string, number>; progress?: number; board: string; moved: Set<string>; laid: number; started?: Record<string, number>; work?: Record<string, readonly [number, number]> } = open(s, s.screen.enc.turn);
  let end: FightEnd | null = null;
  for (let i = 0; i < 40_000; i++) {
    if (s.screen.screen !== "encounter" || s.screen.enc.caseId !== caseId) break;
    if (s.screen.enc.turn > cap) {
      end = endAtCap(hpByTurn, s.run.hp);
      break;
    }
    const action = next(s);
    if (action === null) break;
    if (action.t === "play") cur.laid++;
    if (action.t === "endTurn") cur.laid += payloadsOf(game).cards(action.payload).length;
    if (action.t === "endTurn" && cur.started !== undefined) {
      const now = declared(s);
      cur.work = Object.fromEntries(Object.entries(cur.started).map(([k, v]) => [k, [v, now[k] ?? 0] as const]));
    }
    const before = s;
    const r = step(game, s, action, { events: true });
    if (!r.ok) throw new Error(`fight-ends: ${action.t} was refused`);
    s = r.state;
    // A new turn's counts are read on the state after the whole step, so every move of the step, those after its
    // `turnStarted` too (a train's pass, a bleed, a hook at the turn's start), happened before that reading: they are the
    // turn the step began in (ask last-train A1-pass-read-as-heal: the pass's hits sat in both the new turn's opening
    // count and its moves, and a turn whose hits all met Block read as health that came back).
    const mover = cur;
    for (const e of flat(r.events) as GameEvent[]) {
      if (e.e === "hp" && e.delta !== 0) {
        mover.moved.add(e.unit.unit === "player" ? "you" : foeLabel(game, before, e.unit.uid));
        if (e.unit.unit === "enemy" && e.delta < 0) foeLost -= e.delta;
      } else if (e.e === "turnStarted" && e.turn > cur.turn) {
        log.push(cur);
        hpByTurn.push(s.run.hp);
        cur = open(s, e.turn);
      } else if (e.e === "encounterEnded") end = e.result === "victory" ? "won" : "lost";
    }
    if (end !== null) break;
  }
  log.push(cur);
  const turns = Math.min(cur.turn, cap);
  const done: FightEnd = end ?? endAtCap(hpByTurn, s.run.hp);
  const hpLost = done === "lost" ? hp0 : Math.max(0, hp0 - s.run.hp);
  return { play: { turns, end: done, hpLost, foeHpLost: foeLost }, log, last: s };
}

/** Why a fight does not end, read from its log's last turns (past the fence, at most STALL_WINDOW). */
export function stallWhy(log: readonly TurnLog[], from: number): StallWhy[] {
  const w = log.filter((t) => t.turn > from).slice(-STALL_WINDOW);
  if (w.length < Math.min(STALL_QUIET, 3)) return [];
  const why: StallWhy[] = [];
  if (w.every((t) => t.moved.size === 0)) why.push({ why: "no-health", turns: w.length });
  // A count that comes back: at a turn's start it holds a value it held at an earlier turn's start of the window, having
  // moved in between (health that moved and is back, a status that climbs and drops).
  let best: { count: string; low: number; high: number; times: number } | null = null;
  const names = new Set(w.flatMap((t) => Object.keys(t.counts)));
  for (const name of names) {
    // Each reading with the turn it was read at the start of, so the turn between two readings is the one whose moves
    // are read (A3 r2, 2026-12-17: the readings were filtered first and then read beside the window's turns by place, so
    // a count absent on some turns was read against another turn's moves, and the second game's lost fights at the Great
    // Tor were read as soft locks).
    const at = w.map((t, i) => [i, t.counts[name]] as const).filter((x): x is readonly [number, number] => x[1] !== undefined);
    const xs = at.map(([, x]) => x);
    if (xs.length < 3) continue;
    const isHealth = name.endsWith("health");
    // The unit the count is the health of, as the log names a unit whose health moved ("you", or a foe's label).
    const unit = name === "your health" ? "you" : name.startsWith("the ") && name.endsWith("'s health") ? name.slice(4, -"'s health".length) : null;
    let times = 0;
    for (let i = 1; i < xs.length; i++) {
      // The turn that ran from the earlier reading to this one: its own unit's health moved in it, read by its whole label
      // (a lone "Starving Wolf" is no part of "Starving Wolf #3").
      const between = w[at[i]![0] - 1]!;
      const movedHealth = isHealth && unit !== null && at[i]![0] - at[i - 1]![0] === 1 && between.moved.has(unit);
      const back = xs[i] === xs[i - 1] && movedHealth;
      const cycled = xs[i] !== xs[i - 1] && xs.slice(0, i - 1).includes(xs[i]!) && !name.endsWith("block");
      if (back || cycled) times++;
    }
    if (times >= 2 && (best === null || times > best.times)) best = { count: name, low: Math.min(...xs), high: Math.max(...xs), times };
  }
  if (best !== null) why.push({ why: "count-resets", ...best });
  // A board already seen.
  const seenAt = new Map<string, number>();
  for (const t of w) {
    const at = seenAt.get(t.board);
    if (at !== undefined) {
      why.push({ why: "state-kept", since: at, period: t.turn - at });
      break;
    }
    seenAt.set(t.board, t.turn);
  }
  if (w.every((t) => t.laid === 0)) why.push({ why: "player-waits", turns: w.length });
  // The player's work undone (LN154): a count he raised in his turn stands, at the next turn's start, no higher than at
  // this turn's, every turn he raised it, at least twice (the third game's bars: built each turn, burst each press). A
  // turn whose work the fight's progress took (a door shut on what he brought into the cage, a step filled) spent the
  // count and did not undo it, and is not read (ask beast T5-loss-read-as-lock: the cage's push falls to none at every
  // shut door, by rule, and lost fights were read as soft locks).
  let undone: { count: string; times: number; high: number } | null = null;
  for (const name of new Set(w.flatMap((t) => Object.keys(t.work ?? {})))) {
    let raised = 0;
    let times = 0;
    let high = 0;
    for (let i = 0; i + 1 < w.length; i++) {
      const at = w[i]!.work?.[name];
      const next = w[i + 1]!.work?.[name];
      if (at === undefined || next === undefined || at[1] <= at[0]) continue;
      if ((w[i + 1]!.progress ?? 0) > (w[i]!.progress ?? 0)) continue;
      raised++;
      high = Math.max(high, at[1]);
      if (next[0] <= at[0]) times++;
    }
    if (times >= 2 && times === raised && (undone === null || times > undone.times)) undone = { count: name, times, high };
  }
  if (undone !== null) why.push({ why: "work-undone", ...undone });
  return why;
}

export type FightEndsReplayJob = {
  readonly game: GameRef;
  readonly spec: BotSpec;
  readonly wider: BotSpec;
  readonly difficulty: Difficulty;
  readonly overrides: Overrides;
  readonly seed: number;
  readonly fight: number;
  readonly cap: number;
  readonly far: number;
};

export type FightEndsReplay = Omit<LongFight, "fault" | "says" | "name" | "tier" | "act" | "case"> & { readonly case: string; readonly name: string; readonly tier: string; readonly act: number };

/** The run played again by the strongest player to fight `fight`'s start; the state there and the player, set as it was. */
export function runTo(game: Game, runSeed: number, bot: Bot, difficulty: Difficulty, fight: number): GameState {
  bot.reset();
  let s = newRun(game, { seed: toSeed(runSeed), difficulty });
  let seen = s.screen.screen === "encounter" ? 0 : -1;
  if (seen === fight) return s;
  for (let i = 0; i < 40_000 && s.screen.screen !== "over"; i++) {
    const d = bot.decide(observe(game, s), publicModel(game, s));
    const legal = legalAction(game, s, d.key);
    if (legal === null) throw new Error(`fight-ends: ${d.key} is not legal on the replay`);
    const r = step(game, s, legal.action, { events: true });
    if (!r.ok) throw new Error(`fight-ends: ${d.key} was refused on the replay`);
    s = r.state;
    for (const e of flat(r.events)) if (e.e === "encounterStarted") seen++;
    if (seen === fight && s.screen.screen === "encounter") return s;
  }
  throw new Error(`fight-ends: seed ${runSeed} never reached fight ${fight}`);
}

export async function fightEndsReplayJob(job: FightEndsReplayJob): Promise<FightEndsReplay> {
  const game = applyOverrides(await loadGame(job.game), job.overrides);
  const narrow = makeBot(game, job.spec);
  const at = runTo(game, job.seed, narrow, job.difficulty, job.fight);
  const start = cloneState(at);
  const mine = playFightLog(game, at, narrow, job.cap);
  const wide = makeBot(game, job.wider);
  wide.reset();
  const theirs = playFightLog(game, start, wide, job.cap);
  if (start.screen.screen !== "encounter") throw new Error("fight-ends: the replay's start is not a fight");
  const enc = start.screen.enc;
  return {
    seed: job.seed,
    fight: job.fight,
    case: enc.caseId,
    name: game.content.cases[enc.caseId]?.name ?? enc.caseId,
    tier: enc.tier,
    act: start.run.act,
    player: mine.play,
    wider: theirs.play,
    why: stallWhy(mine.log, job.far),
    board: mine.last.screen.screen === "encounter" ? renderObservation(observe(game, mine.last)) : "",
  };
}

// ---------------------------------------------------------------------------
// The reading

const ended = (p: FightPlay): boolean => p.end === "won" || p.end === "lost";

/** Whose a long fight is (fight-ends.ts LongFightFault). */
export function faultOf(player: FightPlay, wider: FightPlay, far: number): LongFightFault {
  if (!ended(player) && !ended(wider)) return "game";
  if (!ended(player)) return "player";
  return ended(wider) && wider.turns <= far ? "player" : "slow";
}

const FAULT_ORDER: Readonly<Record<LongFightFault, number>> = { game: 0, slow: 1, player: 2 };
const worstFirst = (a: LongFight, b: LongFight): number => FAULT_ORDER[a.fault] - FAULT_ORDER[b.fault] || b.player.turns - a.player.turns;

function whyWords(w: StallWhy): string {
  switch (w.why) {
    case "no-health":
      return `no one's health moved in its last ${w.turns} turns`;
    case "count-resets":
      return `${w.count} keeps coming back (between ${w.low} and ${w.high}, ${w.times} times)`;
    case "state-kept":
      return `the board at turn ${w.since + w.period} is the board at turn ${w.since}: a rule keeps it`;
    case "player-waits":
      return `the player laid nothing in its last ${w.turns} turns`;
    case "work-undone":
      return `${w.count} the player raised each turn (to ${w.high}) was back where it started by the next, ${w.times} times`;
  }
}

const endWords = (p: FightPlay): string => (p.end === "stalled" ? `still going at turn ${p.turns}, no health lost` : p.end === "capped" ? `still going at turn ${p.turns}` : `${p.end === "won" ? "won" : "lost"} in ${p.turns} turns`);

/** A long fight judged: whose it is, and its sentence. */
export function judgeLongFight(r: FightEndsReplay, fence: TurnFence, width: number): LongFight {
  const fault = faultOf(r.player, r.wider, fence.far);
  const why = r.why.length === 0 ? "" : `: ${r.why.map(whyWords).join("; ")}`;
  const where = `${r.name} (act ${r.act}, seed ${r.seed})`;
  const both = `the strongest player was ${endWords(r.player)}, and a player ${width} times as wide was ${endWords(r.wider)}`;
  const says =
    fault === "game"
      ? `${where} cannot end: ${both}${why}`
      : fault === "slow"
        ? `${where} ends far beyond the game's ordinary fights, which end by turn ${fence.far}: ${both}${why}`
        : `${where} ran ${r.player.turns} turns for the strongest player (${endWords(r.player)}); a player ${width} times as wide was ${endWords(r.wider)}, so the player dawdles${why}`;
  return { ...r, fault, says };
}

export function judgeFightEnds(long: readonly LongFight[]): { verdict: FightEndsVerdict; reasons: string[] } {
  const order = [...long].sort(worstFirst);
  const verdict: FightEndsVerdict = order[0]?.fault ?? "ends";
  return { verdict, reasons: order.slice(0, 10).map((f) => f.says) };
}

/** The reading on an arm of whole runs (player-cause-runs.ts RunsArm: the strongest player's spec, the seeds). */
export async function readFightEnds(a: RunsArm, o: FightEndsOptions & { readonly cap?: number }): Promise<FightEnds & { readonly runs: readonly { readonly seed: number; readonly fights: readonly FightTurns[] }[] }> {
  const width = o.width ?? FIGHT_ENDS_WIDTH;
  const cap = o.cap ?? STALL_TURNS;
  const wider = widerSpec(a.spec, width);
  const size = 5;
  const jobs: FightEndsRunsJob[] = [];
  for (let i = 0; i < a.seeds.length; i += size) jobs.push({ game: a.game, spec: a.spec, seeds: a.seeds.slice(i, i + size), difficulty: a.difficulty, overrides: a.overrides, cap });
  const runs = (o.workers === 0 ? await Promise.all(jobs.map((j) => fightEndsRunsJob(j))) : await runJobs("fightEndsRuns", jobs, o.workers)).flatMap((r) => r ?? []);
  const all = runs.flatMap((r) => r.fights);
  const fence = turnFence(all, cap);
  const longOnes = runs.flatMap((r) => r.fights.filter((f) => isLong(f, fence)).map((f) => ({ seed: r.seed, fight: f.fight })));
  const replays: FightEndsReplayJob[] = longOnes.map((l) => ({ game: a.game, spec: a.spec, wider, difficulty: a.difficulty, overrides: a.overrides, seed: l.seed, fight: l.fight, cap, far: fence.far }));
  const played = (o.workers === 0 ? await Promise.all(replays.map((j) => fightEndsReplayJob(j))) : await runJobs("fightEndsReplay", replays, o.workers)).flatMap((r) => (r === undefined ? [] : [r]));
  const long = played.map((r) => judgeLongFight(r, fence, width));
  const { verdict, reasons } = judgeFightEnds(long);
  const sorted = [...long].sort(worstFirst);
  return { tool: "fight-ends", game: a.gameId, arm: a.arm, player: a.spec, wider, width, fights: all.length, fence, long: sorted, verdict, reasons, runs };
}
