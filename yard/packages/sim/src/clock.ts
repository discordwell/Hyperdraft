// What time costs in a fight that has gone on too long. A leaf (eval.ts) prices health, foes and steps, and time not at
// all, so where nothing can hurt the player and a module of the game says the rest of the fight costs nothing, hitting the
// foe was worth no more than waiting: the search ended its turn with a hand of attacks, for ninety turns (2026-12-22).
//
// Past an ordinary length each turn owes the end its share of what still stands before it: as much as would end the fight
// by the turn a run is cut off. A leaf pays for what its turn fell short of that, more with every turn. A turn that brings
// the end nearer by itself (a slow burn) owes nothing, so a player who is right to wait goes on waiting. Before that
// length nothing here is read.
//
// What a turn brought nearer is counted on the foes that stood as it began, and one who comes in as the last of them has
// fallen was on his way whatever the player did: the leaf's price of him is given back, but for what the game's modules had
// counted for him before he came. A helper of 2 health whose fall brings in his master of 139 was left standing for
// seventy turns while his fall read as so much more to do. But where somebody comes for each who falls and others still
// stand, felling him is no way on.
//
// Where one foe's fall alone ends the fight, that foe is all that stands before the end. With his helpers counted too, a
// boss who builds a bigger helper for each one felled was further from his end after every hit than after none.

import type { EncSim, EnemyUid } from "@yard/core";
import * as core from "@yard/core";
import { healthLeft } from "./health-left.ts";
import type { EvalWeights, LeafContext } from "./eval.ts";
import { simOf } from "./model.ts";

/** Turns that are an ordinary length: of the fights won in seven games, 99 of 100 had ended by turn 14. */
export const ORDINARY = 15;

/** The turn after which the sim cuts a run off (harness.ts `STALL_TURNS`), and the fewest turns what is left is spread over. */
const CUT = 100;
const FEWEST = 10;
/** What a turn that brings the end no nearer costs, in the player's health, for each turn past the ordinary. */
const EACH = 0.5;
/** What a point of the foes' health left costs at any such leaf: of two turns otherwise alike, the one that hits. */
const TIE = 0.03;
/** What a symbol still to be placed weighs, in a foe's health. */
const SYMBOL = 15;

/** What stands before the end, in the foes' health: each foe that must fall, and the symbols the steps still ask. */
type Left = { readonly foes: ReadonlyMap<EnemyUid, number>; readonly symbols: number };

/** A fight past its ordinary length, as the search of a turn begins. */
export type Clock = {
  /** Turns past the ordinary length. */
  readonly late: number;
  /** The foes any one of whose falls ends the fight; none where all that is left must be done. */
  readonly last: readonly EnemyUid[];
  readonly from: Left;
  /** What this turn owes the end, less what the start of the next one brings by itself: a leaf stands before that start. */
  readonly owes: number;
  /** What the game's modules said the fight was worth (core `mechValue`), whoever is still to come counted. */
  readonly told: number;
};

/** What a search that begins at `es` knows at its root, with the fight's clock where the fight is past an ordinary length. */
export function clocked(ctx: LeafContext, es: EncSim): LeafContext {
  const { turn } = es.enc;
  if (turn <= ORDINARY) return ctx;
  const last = lastFoes(es);
  const from = leftAt(es, last);
  const owes = sum(from, last) / Math.max(FEWEST, CUT - turn) - atNextStart(es, last);
  return { ...ctx, clock: { late: turn - ORDINARY, last, from, owes, told: core.mechValue(es) } };
}

/** How much nearer the start of the next turn brings the end after a turn of nothing: a burn that works then is seen in no leaf. */
function atNextStart(es: EncSim, last: readonly EnemyUid[]): number {
  const copy = simOf(es.game, es.state);
  core.endTurnThroughEnemyTurn(copy, core.payloadsOf(es.game).none(copy));
  if (copy.enc.outcome !== null) return 0;
  const before = leftAt(copy, last);
  core.startPlayerTurn(copy);
  return copy.enc.outcome === null ? broughtNearer(before, leftAt(copy, last), last) : 0;
}

/** What a leaf of a search begun with `clock` pays for the time: nothing where the fight has ended. */
export function timeCost(clock: Clock | undefined, es: EncSim): number {
  if (clock === undefined || es.enc.outcome !== null) return 0;
  const { late, last, from, owes } = clock;
  const nearer = broughtNearer(from, leftAt(es, last), last);
  const short = owes <= 0 ? 0 : Math.min(1, Math.max(0, 1 - nearer / owes));
  return EACH * late * short + TIE * Math.max(0, sum(from, last) - nearer);
}

/**
 * What an open leaf is given back for the foes who came in as the last of those who stood fell: the prices `w` it paid for
 * them, less what the modules no longer hold against it for their coming.
 */
export function cameAnyway(clock: Clock | undefined, es: EncSim, w: Pick<EvalWeights, "enemyHp" | "enemyAlive">): number {
  if (clock === undefined || clock.last.length > 0) return 0;
  const now = leftAt(es, clock.last);
  if (now.foes.size === 0 || !cleared(clock.from, now)) return 0;
  const paid = [...now.foes.values()].reduce((n, hp) => n + w.enemyHp * hp + w.enemyAlive, 0);
  return Math.max(0, paid - Math.max(0, core.mechValue(es) - clock.told));
}

/** Whether all the foes who stood have fallen. */
const cleared = (from: Left, now: Left): boolean => from.foes.size > 0 && [...from.foes.keys()].every((uid) => !now.foes.has(uid));

function leftAt(es: EncSim, last: readonly EnemyUid[]): Left {
  const { enemies, progress } = es.enc;
  // Two who are one man (EnemyDef.shares) are not there to be beaten.
  const must = enemies.filter((e) => (last.length > 0 ? last.includes(e.uid) : !sharesHealth(es, e)));
  const foes = new Map(must.map((e) => [e.uid, Math.max(0, healthLeft(progress, e) + e.block / 2 - (e.statuses.bleeding ?? 0))]));
  if (last.length > 0) return { foes, symbols: 0 };
  const asked = core.progressSteps(progress).reduce((n, s) => n + (s.filled ? 0 : s.def.goals.reduce((m, g) => (g.goal === "symbols" && g.worth === undefined ? Math.max(0, g.count - s.placed) : m), 0)), 0);
  return { foes, symbols: SYMBOL * Math.max(0, asked - progress.held.symbols.length - progress.held.wilds) };
}

/** All of it; or of those who alone end the fight the nearest to his fall, and nothing once one is gone. */
const sum = ({ foes, symbols }: Left, last: readonly EnemyUid[]): number => (last.length === 0 ? [...foes.values()].reduce((a, b) => a + b, symbols) : foes.size < last.length ? 0 : Math.min(...foes.values()));

function broughtNearer(from: Left, now: Left, last: readonly EnemyUid[]): number {
  if (last.length > 0) return sum(from, last) - sum(now, last);
  let [hurt, fell, came] = [0, 0, 0];
  for (const [uid, hp] of from.foes) {
    hurt += hp - (now.foes.get(uid) ?? 0);
    if (!now.foes.has(uid)) fell += hp;
  }
  for (const [uid, hp] of now.foes) if (!from.foes.has(uid)) came += hp;
  return hurt - (cleared(from, now) ? 0 : Math.min(came, fell)) + from.symbols - now.symbols;
}

const sharesHealth = (es: EncSim, e: EncSim["enc"]["enemies"][number]): boolean => core.enemyDef(es.game.content, e.enemy).shares === true;

/** Core's `mechFellToWin`, which an older hosted build's core lacks. */
const mechFellToWin = (core as { readonly mechFellToWin?: typeof core.mechFellToWin }).mechFellToWin;

/**
 * The foes whose fall alone would win the fight as it stands: those a module names (its helpers may leave only later in the
 * turn), or else each felled on a copy. Health off one of two who share it is no way on.
 */
function lastFoes(es: EncSim): readonly EnemyUid[] {
  const told = mechFellToWin?.(es) ?? [];
  if (told.length > 0) return told;
  const wins = (uid: EnemyUid, hp: number): boolean => {
    const copy = simOf(es.game, es.state);
    core.loseHp(copy, { unit: "enemy", uid }, hp);
    return copy.enc.outcome === "victory";
  };
  return es.enc.enemies.filter((e) => !sharesHealth(es, e) && wins(e.uid, e.hp)).map((e) => e.uid);
}
