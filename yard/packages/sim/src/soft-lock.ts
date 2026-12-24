// A fight a player has been driven into and that no play wins from (BRIEF 5.32; rows LN154, ask beast T7-abandoned-run).
// The owner frightened a thing past its nerve in his second fight, it burst the pen every turn from then on, and he
// stopped playing: a person who meets a soft lock stops, so his run ends short, inside the fight, and a reading that
// takes only fights past the fence or cut at the cap never reads it. Two ways in:
//
// - **Where a recorded run stops inside a fight**, the strongest player and one `width` times as wide each play on from
//   the very state the run left.
// - **The first-time player** (first-timer.ts: every card it can play) plays whole runs; from the start of its second
//   turn of every fight it does not win (the state its first turn of plain play drove the fight into), the strongest
//   player and the wider one each play on.
//
// Judged from there: either one wins, and the state is not a trap (listed); neither wins and the fight goes on to the
// cap, or both lose with the board repeating (a state a rule keeps, a count that comes back, the player's work undone
// every turn), or both lose a fight the strongest player wins from its start while the hero still had half his most
// health, and the state is a soft lock: the game's, which fails the gate with the run named. Both lose and
// none of that holds: a lost position (a person at 1 health before a boss), listed.
//
// Before a state is called a soft lock, the harness tries its own lines from it (`triedLines`): the strongest player
// with every aimed play turned on one foe while that foe stands, for each foe; and each first action the state allows,
// the strongest player playing on after it. A line that wins shows a way out the strongest player missed: the state is
// no trap, listed with the line (ask last-train A1-hook-car-blind: from the Hangman Express's turn 2 on dev seeds
// 1000052 and 1000192, a Headbutt at the engine first and then the strongest player's own play wins, where its own
// first play loses).

import type { Action, Difficulty, EnemyUid, Game, GameState } from "@yard/core";
import { cloneState, legalAction, legalActions, newRun, observe, seed as toSeed, step } from "@yard/core";
import { renderObservation } from "@yard/protocol";
import type { Bot } from "./bots.ts";
import { flat } from "./bot.ts";
import type { FightPlay, StallWhy } from "./fight-ends.ts";
import type { Played } from "./fight-ends-read.ts";
import { playFightBy, playFightLog, stallWhy } from "./fight-ends-read.ts";
import { playMeasuredRun } from "./harness.ts";
import { newStats } from "./metrics.ts";
import { publicModel } from "./model.ts";

/** Whose a state no player wins from is: a soft lock (the game's), a lost position, or none (a player wins from it). */
export type TrapFault = "soft-lock" | "lost" | "none";

/** One state played on from: where it came from, what each player did from it, and the judgement. */
export type Trap = {
  /** "the run r-….jsonl" or "the first-time player's run, seed 1001". */
  readonly run: string;
  readonly seed: number;
  readonly fight: number;
  readonly case: string;
  readonly name: string;
  readonly tier: string;
  readonly act: number;
  /** The turn of the fight it was played on from. */
  readonly turn: number;
  readonly player: FightPlay;
  readonly wider: FightPlay;
  readonly fault: TrapFault;
  readonly why: readonly StallWhy[];
  readonly board: string;
  readonly says: string;
  /** The line the harness tried that wins from the state the strongest player lost (`triedLines`), where one did. */
  readonly line?: string;
};

const won = (p: FightPlay): boolean => p.end === "won";
const repeats = (why: readonly StallWhy[]): boolean => why.some((w) => w.why === "state-kept" || w.why === "count-resets" || w.why === "work-undone");

/**
 * The judgement of a state played on from by the strongest player (`mine`) and the wider one. `start`: the strongest
 * player's play of the same fight from its own start, and `healthy`: whether the hero still had half his most health
 * (healthyAt). A state neither wins from is a soft lock when the fight goes on to the cap, when both lose with
 * the board repeating or the player's work undone every turn, or when the strongest player wins the fight from its start
 * and the hero was still healthy: the plays that led there, not the hero's health, made it unwinnable.
 */
export function trapOf(mine: Played, theirs: Played, start?: Played, healthy = false): { readonly fault: TrapFault; readonly why: readonly StallWhy[] } {
  const why = [...stallWhy(mine.log, 0), ...stallWhy(theirs.log, 0).filter((w) => !stallWhy(mine.log, 0).some((x) => x.why === w.why))];
  if (won(mine.play) || won(theirs.play)) return { fault: "none", why };
  const bothLost = mine.play.end === "lost" && theirs.play.end === "lost";
  if (!bothLost || repeats(why)) return { fault: "soft-lock", why };
  if (start !== undefined && won(start.play) && healthy) return { fault: "soft-lock", why };
  return { fault: "lost", why };
}

/**
 * Whether the hero still stood at half his most health or more where a fight was played on from: then the plays that
 * led there, not his health, lost it. Ask beast T5-lock-healthy: read against the health he began the fight with, a hero
 * who began it at 13 of 70 and lost in two turns to a blow of 14 read healthy, and his lost position a soft lock.
 */
export const healthyAt = (from: GameState): boolean => from.run.hp * 2 >= from.run.maxHp;

const endSaid = (p: FightPlay): string => (p.end === "won" ? `won in ${p.turns} turns` : p.end === "lost" ? `lost in ${p.turns} turns` : `still going at turn ${p.turns}`);

/**
 * Plays on from `from` (a state inside a fight) by `strongest` and `wider`, and judges it; `start`, the same fight's
 * start, is played by the strongest player too, to tell a trap from a fight lost from its first turn.
 */
export function playOn(game: Game, from: GameState, strongest: Bot, wider: Bot, cap: number, where: { readonly run: string; readonly seed: number; readonly fight: number; readonly width: number }, start?: GameState): Trap {
  if (from.screen.screen !== "encounter") throw new Error("soft-lock: the state is not in a fight");
  const enc = from.screen.enc;
  strongest.reset();
  const mine = playFightLog(game, cloneState(from), strongest, cap + enc.turn);
  wider.reset();
  const theirs = playFightLog(game, cloneState(from), wider, cap + enc.turn);
  let fromStart: Played | undefined;
  if (start !== undefined && !won(mine.play) && !won(theirs.play)) {
    strongest.reset();
    fromStart = playFightLog(game, cloneState(start), strongest, cap);
  }
  const healthy = healthyAt(from);
  const judged = trapOf(mine, theirs, fromStart, healthy);
  const line = judged.fault === "soft-lock" ? triedLines(game, from, strongest, cap + enc.turn) : null;
  const { fault, why } = line === null ? judged : { fault: "none" as const, why: judged.why };
  const name = game.content.cases[enc.caseId]?.name ?? enc.caseId;
  const both = `from its turn ${enc.turn}${start === undefined ? "" : ` (the hero at ${from.run.hp} of the ${start.run.hp} health he began it with)`} the strongest player ${endSaid(mine.play)}, and a player ${where.width} times as wide ${endSaid(theirs.play)}${fromStart === undefined ? "" : `; from the fight's start the strongest player ${endSaid(fromStart.play)}`}`;
  const says =
    fault === "soft-lock"
      ? `${name} (act ${from.run.act}, ${enc.tier}) in ${where.run}, its fight ${where.fight + 1}: ${both}. No play wins it from there`
      : fault === "lost"
        ? `${name} in ${where.run}, its fight ${where.fight + 1}: ${both}, nothing repeating: a lost position`
        : `${name} in ${where.run}, its fight ${where.fight + 1}: ${both}${line === null ? "" : `; the harness's line ${line.line} ${endSaid(line.play)}: a way out the strongest player missed`}`;
  return {
    run: where.run,
    seed: where.seed,
    fight: where.fight,
    case: enc.caseId,
    name,
    tier: enc.tier,
    act: from.run.act,
    turn: enc.turn,
    player: mine.play,
    wider: theirs.play,
    fault,
    why,
    board: renderObservation(observe(game, from)),
    says,
    ...(line === null ? {} : { line: line.line }),
  };
}

/** The foe's name on `s`, its uid after it where two share a name. */
function foeName(game: Game, s: GameState, uid: EnemyUid): string {
  if (s.screen.screen !== "encounter") return `foe #${uid}`;
  const e = s.screen.enc.enemies.find((x) => x.uid === uid);
  return e === undefined ? `foe #${uid}` : (game.content.enemies[e.enemy]?.name ?? String(e.enemy));
}

/**
 * The strongest player's action on `s`, each aimed play turned on `focus` while it stands and the same card can be aimed
 * at it, in the way it named where the card has that way there, else in its first. Null where the player names an action
 * the state does not take (its own plan, broken by a turned aim): the line stops there.
 */
const focused =
  (game: Game, bot: Bot, focus: EnemyUid) =>
  (s: GameState): Action | null => {
    const d = bot.decide(observe(game, s), publicModel(game, s));
    const a = legalAction(game, s, d.key)?.action ?? null;
    if (a === null || a.t !== "play" || a.target === null || a.target === focus) return a;
    if (s.screen.screen !== "encounter" || !s.screen.enc.enemies.some((e) => e.uid === focus)) return a;
    const turned = legalActions(game, s).flatMap((l) => (l.action.t === "play" && l.action.card === a.card && l.action.target === focus ? [l.action] : []));
    return turned.find((x) => x.how === a.how) ?? turned[0] ?? a;
  };

/**
 * The lines the harness tries from a state the strongest player lost, in order, until one wins: for each foe standing,
 * the strongest player with every aimed play turned on that foe while it stands; then each first action the state allows,
 * the strongest player playing on after it. The first that wins, named, or null.
 */
export function triedLines(game: Game, from: GameState, strongest: Bot, cap: number): { readonly line: string; readonly play: FightPlay } | null {
  if (from.screen.screen !== "encounter") return null;
  const won = (p: Played): boolean => p.play.end === "won";
  for (const foe of from.screen.enc.enemies) {
    strongest.reset();
    const p = playFightBy(game, cloneState(from), cap, focused(game, strongest, foe.uid));
    if (won(p)) return { line: `of every aimed play at the ${foeName(game, from, foe.uid)} while it stands`, play: p.play };
  }
  const own = (s: GameState): Action | null => legalAction(game, s, strongest.decide(observe(game, s), publicModel(game, s)).key)?.action ?? null;
  for (const first of legalActions(game, from)) {
    strongest.reset();
    let forced = true;
    const p = playFightBy(game, cloneState(from), cap, (s) => {
      if (!forced) return own(s);
      forced = false;
      return first.action;
    });
    if (won(p)) return { line: `"${first.key}", then the strongest player's`, play: p.play };
  }
  return null;
}

/**
 * The first-time player's whole runs: for every fight it does not win, the state at the start of its second turn (or
 * its first, in a fight it lost on the first), played on from by `strongest` and `wider`.
 */
export function firstTimerTraps(game: Game, first: Bot, strongest: Bot, wider: Bot, seeds: readonly number[], difficulty: Difficulty, cap: number, width: number): { readonly runs: number; readonly fights: number; readonly traps: readonly Trap[] } {
  const traps: Trap[] = [];
  let fights = 0;
  for (const seed of seeds) {
    const at: { fight: number; second: GameState | null; first: GameState | null } = { fight: -1, second: null, first: null };
    // A run that opens on a fight starts it with no event.
    const opening = newRun(game, { seed: toSeed(seed), difficulty });
    if (opening.screen.screen === "encounter") {
      at.fight = fights++;
      at.first = cloneState(opening);
    }
    const lostOrLeft: { fight: number; state: GameState; start: GameState }[] = [];
    const row = playMeasuredRun(game, seed, first, newStats(), {
      difficulty,
      cap: 20_000,
      tier0: "off",
      fightTurns: cap,
      onStep: (seen) => {
        for (const e of flat(seen.events)) {
          if (e.e === "encounterStarted") {
            at.fight = fights++;
            at.first = seen.after.screen.screen === "encounter" ? cloneState(seen.after) : null;
            at.second = null;
          } else if (e.e === "turnStarted" && e.turn === 2 && seen.after.screen.screen === "encounter") at.second = cloneState(seen.after);
          else if (e.e === "encounterEnded" && e.result !== "victory") {
            const s = at.second ?? at.first;
            if (s !== null && at.first !== null) lostOrLeft.push({ fight: at.fight, state: s, start: at.first });
          }
        }
      },
    });
    // A run cut inside a fight (the cap): that fight too.
    if ((row.result === "stalled" || row.result === "capped") && at.first !== null) lostOrLeft.push({ fight: at.fight, state: at.second ?? at.first, start: at.first });
    for (const l of lostOrLeft) traps.push(playOn(game, l.state, strongest, wider, cap, { run: `the first-time player's run, seed ${seed}`, seed, fight: l.fight, width }, l.start));
  }
  return { runs: seeds.length, fights, traps };
}

/** The state a recorded run's fight stops in: its start, its own actions taken to the end of the log. */
export function whereItStops(game: Game, start: GameState, actions: readonly Action[]): GameState {
  let s = start;
  for (const a of actions) {
    const r = stepOrNull(game, s, a);
    if (r === null) break;
    s = r;
  }
  return s;
}

function stepOrNull(game: Game, s: GameState, a: Action): GameState | null {
  const r = step(game, s, a, { events: false });
  return r.ok ? r.state : null;
}

/** The lane's name for the same rule (its T5 r5), as its test reads it: half his most health. */
export const stillHealthy = (from: GameState, _start: GameState): boolean => healthyAt(from);
