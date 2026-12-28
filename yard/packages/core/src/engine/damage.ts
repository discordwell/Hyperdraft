// The one damage function (rules 64-67, 72). Statuses change numbers at named
// points here and nowhere else. Unit: engine (U1).

import type { EncSim } from "../rules.ts";
import type { EnemyUid } from "../ids.ts";
import type { EffectSource, EnemyState, RunState } from "../state.ts";
import type { StatusStacks, StatusTable } from "../statuses.ts";
import { CLASSIC_STATUSES, statusKit, statusTableOf } from "../statuses.ts";
import type { Tuning } from "../content.ts";
import type { UnitRef } from "../events.ts";
import type { Sel } from "../ops.ts";
import type { Bps } from "../math.ts";
import { mulBps } from "../math.ts";
import { hasStatic } from "./in-force.ts";
import { enemyByUid, enemyDef, isHurt } from "./lookup.ts";
import { settle } from "./encounter.ts";
import { feelLater, feelsLate, takeLate } from "./late.ts";
import { applyStatus } from "./statuses.ts";
import { firstHit } from "./triggers.ts";
import { provoke } from "./second.ts";
import type { HitAnswer } from "../mechanic.ts";
import { blockComing, mechFoeTakes, mechHitBonus, runAfterFoeHit, runAfterHit, runBeforeBlock, runBlockGained, runFoeHit, runFoeHurt, runFoeStruck } from "../mechanic.ts";

/**
 * Rule 65's factors in basis points. Shaken cuts a third (rule 75; 2026-12-06, BRIEF 5.8, the owner: "Weaken, the
 * status effect, should probably do a little bit more"): 6667, which with the one rounding at the end gives exactly
 * two thirds of every hit this game can deal, and an Exposed and Shaken hit exactly its number (15000 x 6667 rounds to
 * 10000).
 */
const EXPOSED_BPS = 15000;
const SHAKEN_BPS = 6667;
const ONE_BPS = 10000;

/** Rules 74 and 75's factors in basis points: a takes-more status's (Exposed's) and a deals-less status's (Shaken's); `half`: whoever hits does it half as hard. */
export type HitFactors = { readonly exposed: Bps; readonly shaken: Bps; readonly half?: true };

export const RULE_FACTORS: HitFactors = { exposed: EXPOSED_BPS, shaken: SHAKEN_BPS };

/** The factors a game plays: the rules' unless its tuning states a probe (Tuning.exposedBps, shakenBps). */
export function hitFactors(tuning: Tuning): HitFactors {
  if (tuning.exposedBps === undefined && tuning.shakenBps === undefined) return RULE_FACTORS;
  return { exposed: tuning.exposedBps ?? EXPOSED_BPS, shaken: tuning.shakenBps ?? SHAKEN_BPS };
}

/** The factors of a hit of this one's as things stand: the game's, and an enemy's half where your `hurtHitHalf` holds him to it. */
export function factorsOf(es: EncSim, by: UnitRef | null): HitFactors {
  const f = hitFactors(es.game.content.tuning);
  if (by?.unit !== "enemy" || !hasStatic(es, "hurtHitHalf")) return f;
  const e = enemyByUid(es, by.uid);
  return e !== null && isHurt(e) ? { ...f, half: true } : f;
}

/**
 * Rule 65 (attacks) / 66 (anything else), before Block: base, plus the
 * attacker's stacks of each status that adds to hits (Grit), times the
 * takes-more factor (3/2) for each takes-more status on the target (Exposed),
 * times the deals-less factor (2/3) for each deals-less status on the
 * attacker (Shaken), rounded down ONCE at the end (math.ts mulBps on the
 * product of the factors, not each; halving what that leaves comes to the same). Not an attack: base unchanged. Never
 * below 0. Pure, so intents (rule 47) and text use it too. `table` is the
 * game's statuses (statuses.ts); a caller without a game reads the classic four.
 */
export function computeHit(base: number, attacker: StatusStacks | null, target: StatusStacks, attack: boolean, f: HitFactors = RULE_FACTORS, table: StatusTable = CLASSIC_STATUSES): number {
  if (!attack) return Math.max(0, base);
  const by = statusKit(table).byBehaviour;
  let withGrit = base;
  if (attacker !== null) for (const id of by.hitBonus) withGrit += attacker[id] ?? 0;
  // 15000 x 6667 / 10000 = 10000.5, floored to 10000: the two factors cancel, and the one rounding is at the end.
  let factor = ONE_BPS;
  for (const id of by.takesMore) if ((target[id] ?? 0) > 0) factor = mulBps(factor, f.exposed);
  if (attacker !== null) for (const id of by.dealsLess) if ((attacker[id] ?? 0) > 0) factor = mulBps(factor, f.shaken);
  const hit = Math.max(0, mulBps(withGrit, factor));
  return f.half === true ? Math.floor(hit / 2) : hit;
}

/**
 * Whether damage from this source with this operation kind is an attack (rule 64): an enemy's `attack` on you, an Attack
 * card's damage, and an enemy's damage to another it names (two men swinging at each other), so Grit, Shaken and Exposed
 * count there as they do on you.
 */
export function isAttack(source: EffectSource, op: "damage" | "attack", target?: Sel): boolean {
  if (op === "attack") return source.src === "enemy";
  return source.src === "enemy" ? target?.sel === "named" : source.src === "card" && source.attack;
}

/** The live enemy a unit ref names, or null for the player. Throws for a removed enemy. */
function enemyOrNull(es: EncSim, unit: UnitRef): EnemyState | null {
  if (unit.unit === "player") return null;
  const e = enemyByUid(es, unit.uid);
  if (e === null) throw new Error(`enemy ${unit.uid} is not on the board`);
  return e;
}

function isGone(es: EncSim, unit: UnitRef): boolean {
  return unit.unit === "enemy" && enemyByUid(es, unit.uid) === null;
}

function statusesOfUnit(es: EncSim, unit: UnitRef): StatusStacks {
  const e = enemyOrNull(es, unit);
  return e === null ? es.enc.player.statuses : e.statuses;
}

/** The others who are the same man as this one (EnemyDef.shares), left to right. */
export function twinsOf(es: EncSim, unit: UnitRef): UnitRef[] {
  if (unit.unit === "player") return [];
  const e = enemyByUid(es, unit.uid);
  if (e === null || enemyDef(es.game.content, e.enemy).shares !== true) return [];
  return es.enc.enemies.filter((x) => x.enemy === e.enemy && x.uid !== e.uid).map((x) => ({ unit: "enemy", uid: x.uid }));
}

/** Takes up to `n` HP from a unit, never below 0, and emits `hp` (with `by` where the loss names its source). Returns the HP lost. */
function takeHp(es: EncSim, unit: UnitRef, n: number, cause: "damage" | "bleeding" | "late", by?: EffectSource): number {
  if (n <= 0) return 0;
  const e = enemyOrNull(es, unit);
  const before = e === null ? es.run.hp : e.hp;
  const after = Math.max(0, before - n);
  if (e === null) es.run.hp = after;
  else e.hp = after;
  const lost = before - after;
  if (lost > 0) es.log.emit(by === undefined ? { e: "hp", unit, delta: -lost, after, cause } : { e: "hp", unit, delta: -lost, after, cause, by });
  return lost;
}

/** Who your hit on this one lands on: whoever he keeps in front of him (content EnemyDef `behind`), or himself. */
export function inFrontOf(es: EncSim, unit: UnitRef): UnitRef {
  const e = unit.unit === "player" ? null : enemyByUid(es, unit.uid);
  const behind = e === null ? undefined : enemyDef(es.game.content, e.enemy).behind;
  if (e === null || behind === undefined || ((e.statuses as StatusStacks)[behind.unless] ?? 0) > 0) return unit;
  const front = es.enc.enemies.find((x) => x.enemy === behind.enemy);
  return front === undefined ? unit : { unit: "enemy", uid: front.uid };
}

/** What a hit worked out at `amount` comes to on whom it meets: less where the fight has a rule for him (mechanic.ts `FoeRules.takes`), and only from you. */
export function hitOn(es: EncSim, attacker: UnitRef | null, target: UnitRef, amount: number, source: EffectSource | null): number {
  return attacker?.unit === "player" && target.unit === "enemy" ? mechFoeTakes(es, target.uid, amount, source) : amount;
}

/** What a module adds to a hit of yours on whomever it meets, for a number told before anybody is aimed at: 0 where it is not the same for all. */
function onAnybody(es: EncSim, source: EffectSource): number {
  const [first, ...rest] = es.enc.enemies.map((e) => mechHitBonus(es, e.uid, source));
  return first === undefined || rest.some((n) => n !== first) ? 0 : first;
}

/** What a hit of `base` comes to on a unit before a module's `foeHit` and its Block: `computeHit` with what the fight's rules and modules make of it, and no more than `most`. It writes nothing. */
function comesTo(es: EncSim, source: EffectSource, attacker: UnitRef | null, target: UnitRef, base: number, attack: boolean, most: number): number {
  const attackerStatuses = attacker === null || isGone(es, attacker) ? null : statusesOfUnit(es, attacker);
  const e = enemyOrNull(es, target);
  const more = !attack ? 0 : e !== null ? mechHitBonus(es, e.uid, source) : attacker?.unit === "player" ? onAnybody(es, source) : 0;
  return Math.min(most, hitOn(es, attacker, target, computeHit(base + more, attackerStatuses, statusesOfUnit(es, target), attack, factorsOf(es, attacker), statusTableOf(es.game)), source));
}

/** Whether your hit of `base` (as `dealHit` takes it) would fell an enemy as it stands, past its Block: what a module asks before it deals one. A `foeHit` that lets less of it land is not asked. */
export function wouldFell(es: EncSim, source: EffectSource, uid: EnemyUid, base: number, attack: boolean, most = Infinity): boolean {
  const e = enemyByUid(es, uid);
  const unit: UnitRef = { unit: "enemy", uid };
  if (e === null || e.hp <= 0 || (attack && inFrontOf(es, unit) !== unit)) return false;
  return comesTo(es, source, { unit: "player" }, unit, base, attack, most) >= e.hp + e.block;
}

/**
 * One hit: computeHit; on the player, each module's step before Block
 * (mechanic.ts runBeforeBlock, ask T3-contract 1), which may take part of it,
 * with the attack's `flags`, or send it past Block; on a foe, each module's
 * `foeHit`, which says what of it lands; Block absorbs the rest
 * (rule 72); HP lost, events
 * `hit`/`block`/`hp`, then encounter.settle (rule 69). Returns the HP lost. The hit lands for no more than `most`,
 * whatever the statuses made of it (delve's Lake Serpent, 2026-12-22).
 */
export function dealHit(es: EncSim, source: EffectSource, attacker: UnitRef | null, aim: UnitRef, base: number, attack: boolean, flags: readonly string[] = [], most = Infinity): number {
  if (es.enc.outcome !== null) return 0;
  const target = attacker?.unit === "player" && attack ? inFrontOf(es, aim) : aim;
  // Rule 70: a target that is gone takes nothing.
  if (isGone(es, target)) return 0;
  const yours = attacker?.unit === "player" && target.unit === "enemy";
  const e = enemyOrNull(es, target);
  const thrown = comesTo(es, source, attacker, target, base, attack, most);
  const foe = e === null || thrown <= 0 ? null : { foe: e.uid, attack, source };
  const amount = foe === null ? thrown : runFoeHit(es, { ...foe, amount: thrown });
  if (e === null && amount > 0) firstHit(es);
  const answer: HitAnswer = e === null && amount > 0 ? runBeforeBlock(es, { amount, attack, flags, source }) : { pass: amount, block: true };
  if (answer.to !== undefined) return dealHit(es, source, null, { unit: "enemy", uid: answer.to }, answer.pass, false, flags);
  const passed = answer.pass;
  const dealt = answer.amount ?? amount;
  const block = e === null ? es.enc.player.block : e.block;
  // Half Block (HitAnswer `half`): each 2 of it stop 1, and both are spent.
  const half = answer.half === true;
  const absorbed = answer.block ? Math.min(half ? Math.floor(block / 2) : block, passed, answer.stops ?? Infinity) : 0;
  const spent = half ? absorbed * 2 : absorbed;
  const through = passed - absorbed;
  const late = e === null && attack && attacker?.unit !== "player" && through > 0 && feelsLate(es) ? { late: true as const } : null;
  if (dealt > 0 || amount === 0) es.log.emit({ e: "hit", target, amount: dealt, attack, absorbed, ...(passed === dealt ? {} : { taken: dealt - passed, ...(answer.gold === undefined ? {} : { gold: answer.gold }) }), ...late });
  if (absorbed > 0) {
    if (e === null) es.enc.player.block -= spent;
    else e.block -= spent;
    es.log.emit({ e: "block", unit: target, delta: -spent, after: block - spent });
  }
  const lost = late === null ? takeHp(es, target, through, "damage") : feelLater(es, through);
  // Counted only while an enemy makes its move (enemy-turn.ts), so a hit outside one leaves nothing on the fight.
  if (e === null && attack && es.enc.turnState.tookFromYou !== undefined) es.enc.turnState.tookFromYou += lost;
  if (yours && source.src === "card") {
    const t = es.enc.turnState;
    t.dealt = (t.dealt ?? 0) + amount;
    if (e !== null && e.hp <= 0) t.over ??= passed - absorbed - lost;
  }
  if (e !== null && attacker?.unit === "player" && attack) provoke(es, { hit: e.uid });
  // The other of the two feels it as a blow of his own, past any Block: the log and the screen show it land on both.
  if (lost > 0)
    for (const twin of twinsOf(es, target)) {
      es.log.emit({ e: "hit", target: twin, amount: lost, attack, absorbed: 0 });
      takeHp(es, twin, lost, "damage");
    }
  if (e === null && amount > 0) runAfterHit(es, { amount, attack, flags, source, absorbed, lost });
  if (foe !== null) runAfterFoeHit(es, { ...foe, amount, lost });
  if (yours) runFoeStruck(es, target.uid, source);
  if (e !== null && lost > 0 && e.hp > 0) runFoeHurt(es, e.uid, source);
  settle(es);
  if (target !== aim) flinch(es, aim, source);
  return lost;
}

/** Whoever stood behind another as your hit came may flinch at it (content EnemyDef `behind`). */
function flinch(es: EncSim, unit: UnitRef, source: EffectSource): void {
  const e = enemyOrNull(es, unit);
  const behind = e === null ? undefined : enemyDef(es.game.content, e.enemy).behind;
  if (behind?.flinch !== undefined) applyStatus(es, unit, behind.unless, behind.flinch, { source, target: null, subject: null, paired: false });
}

/** Your turn ends, and what blows took of you a turn ago comes off your health (engine/late.ts). */
export function feelLate(es: EncSim): void {
  const n = takeLate(es);
  if (n <= 0) return;
  takeHp(es, { unit: "player" }, n, "late");
  settle(es);
}

/**
 * HP loss that Block does not stop (rule 77's Bleeding; a module's loss that is no hit). Settles afterwards. `by` names
 * what made it, a module's card above all, so the log credits the loss to it (the `hp` event's `by`): a module's loss
 * named by nothing reads as Bleeding to every reader that credits damage.
 */
export function loseHp(es: EncSim, unit: UnitRef, n: number, by?: EffectSource): void {
  if (es.enc.outcome !== null || isGone(es, unit)) return;
  const lost = takeHp(es, unit, n, "bleeding", by);
  for (const twin of twinsOf(es, unit)) takeHp(es, twin, lost, "bleeding", by);
  settle(es);
}

/** `from`: whose it was, where it was somebody else's (the `block` event's `from`). */
export function addBlock(es: EncSim, unit: UnitRef, n: number, by?: EffectSource, from?: UnitRef): void {
  if (n <= 0 || isGone(es, unit)) return;
  const e = enemyOrNull(es, unit);
  const was = from === undefined ? {} : { from };
  if (e !== null) {
    e.block += n;
    es.log.emit({ e: "block", unit, delta: n, after: e.block, ...was });
    return;
  }
  const mine = blockComing(es, n);
  if (mine <= 0) return;
  es.enc.player.block += mine;
  es.log.emit({ e: "block", unit, delta: mine, after: es.enc.player.block, ...was });
  runBlockGained(es, mine, by);
}

/**
 * Takes up to `n` Block off a unit, a foe's or the hero's (ask delve A3-block-strip), with its `block` event; returns
 * what it took. Settles nothing: Block lost changes no health.
 */
/** `to`: whose it is from now on, where it goes to somebody else (the `block` event's `to`). */
export function loseBlock(es: EncSim, unit: UnitRef, n: number, to?: UnitRef): number {
  if (n <= 0 || isGone(es, unit)) return 0;
  const e = enemyOrNull(es, unit);
  const has = e === null ? es.enc.player.block : e.block;
  const took = Math.min(has, n);
  if (took <= 0) return 0;
  if (e === null) es.enc.player.block -= took;
  else e.block -= took;
  es.log.emit({ e: "block", unit, delta: -took, after: has - took, ...(to === undefined ? {} : { to }) });
  return took;
}

/**
 * Moves a foe to place `to` in the line, the others keeping their order (ask delve A3-move-foe: the farthest to the
 * front), and says so (`moved`); the board's order is where it stands, as each foe's rolls and a card's "front" read it.
 * Nothing for a foe no longer on the board, or there already.
 */
export function moveEnemy(es: EncSim, uid: EnemyUid, to: number): void {
  const from = es.enc.enemies.findIndex((x) => x.uid === uid);
  const at = Math.max(0, Math.min(to, es.enc.enemies.length - 1));
  if (from === -1 || from === at) return;
  const [e] = es.enc.enemies.splice(from, 1);
  es.enc.enemies.splice(at, 0, e!);
  es.log.emit({ e: "moved", enemy: uid, at });
}

/**
 * Heals the player up to max HP (rule 98). Usable in and out of encounters.
 * Returns the HP gained. It has no log, so the caller emits `hp` with cause "heal".
 */
/** An enemy on the board mends `n`, never above its max HP (X4c), with its `hp` event; returns what it mended. */
export function healEnemy(es: EncSim, uid: EnemyUid, n: number): number {
  const e = es.enc.enemies.find((x) => x.uid === uid);
  if (e === undefined || n <= 0) return 0;
  const mended = Math.min(n, Math.max(0, e.maxHp - e.hp));
  if (mended > 0) {
    e.hp += mended;
    es.log.emit({ e: "hp", unit: { unit: "enemy", uid }, delta: mended, after: e.hp, cause: "heal" });
    es.game.rules.goals.renew(es);
  }
  return mended;
}

export function healPlayer(run: RunState, n: number): number {
  if (n <= 0) return 0;
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + n);
  return run.hp - before;
}
