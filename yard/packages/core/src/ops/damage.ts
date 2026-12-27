// The `damage` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Deal N damage (to all enemies) (N times). Rule 64: an attack only from an Attack card (ctx.source.attack); Habit, relic and Scene damage is not. Each hit separately (rule 67); several targets left to right per hit (rule 68); each hit through damage.dealHit.
// Text, for example: deal 6 damage; deal 3 damage 3 times; deal 4 damage to all enemies twice; deal 3 damage for each card in your window;
// deal 4 damage once for each card you played this turn (V10; in combat, "deal 4 damage 3 times", and at a count of 0 the words);
// in hand, hits a trigger changed as they land: deal 4, 5 and 5 damage to all enemies, then 5 and 6;
// in hand, an Attack card marked to miss reads "miss" for its damage (rules 167, 170), or, where a miss hits the whole room
// (the static `drunkSweep`), the damage it does there: deal 6 damage to all enemies twice
//
// Several hits or several targets become one frame per (hit, target): hits are
// the outer loop and targets the inner one (DESIGN.md section 5.1), and the
// targets are the ones on the board when the operation starts. A frame aimed
// at an enemy that has died does nothing (rule 70), unless the game re-aims
// (Tuning.repeatHitsRetarget, LN447): a frame aimed at the chosen enemy, once
// it is gone, lands on the leftmost enemy standing as that frame runs, and a
// later damage part of the card does the same, hit by hit. The card's context
// keeps the enemy first chosen, so a count or condition on the target reads
// it, and a status aimed at it does nothing. A counted number of hits (V10)
// is read once, as the operation starts; 0 hits deal nothing, and a counted
// amount that comes to no damage lands no hit.

import type { EncSim, LandedHit, OpModule, TextCtx } from "../rules.ts";
import type { Amount, DamageOp, Sel } from "../ops.ts";
import type { EffectCtx } from "../state.ts";
import type { UnitRef } from "../events.ts";
import { noStatuses, statusTableOf } from "../statuses.ts";
import { touchable } from "../engine/lookup.ts";
import { statusesOf } from "../engine/statuses.ts";
import { computeHit, dealHit, hitFactors, hitOn, isAttack } from "../engine/damage.ts";
import { actorOf, aimedAt, evalAmount, pushInOrder, selectUnits } from "../engine/interpreter.ts";
import { EACH_ENEMY, andList, hitsPhrase, quantity, saysEqual, shownAmount, times, unitPhrase, voiceOf, words } from "../text/grammar.ts";

export const damage: OpModule<"damage"> = {
  execute(op, ctx, es) {
    // Rule 167 (2026-12-04, the owner: "a percentage chance for any attack to miss"): a card that misses deals no
    // damage, and the rest of its text happens.
    if (ctx.misses === true) {
      if (ctx.sweeps !== undefined) damage.execute(swept(op, ctx.sweeps), landing(ctx), es);
      return;
    }
    const hits = evalAmount(es, op.times, ctx);
    const targets = selectUnits(es, op.target, ctx);
    const only = targets[0];
    if (only !== undefined && targets.length === 1 && hits === 1) {
      // The amount aimed at the one target, as the many-target path reads it (rule 68).
      const aim = aimedAt(ctx, only).ctx;
      land(es, op, aim, only, evalAmount(es, op.amount, aim));
      return;
    }
    const next = targets.length === 0 ? reaimed(es, op, ctx) : null;
    if (next !== null) {
      // The amount is read with the card's own context, so a count on the target reads the enemy first chosen.
      if (hits === 1) land(es, op, ctx, next, evalAmount(es, op.amount, ctx));
      // One frame a hit, each still aimed at the enemy first chosen, so each lands on whoever stands leftmost as it comes.
      else pushInOrder(es, Array.from({ length: hits }, () => ({ op: { ...op, times: 1 }, ctx })));
      return;
    }
    // Where the game re-aims, a hit of a part on all enemies (or any enemy but the chosen one) keeps its aim (rule 70).
    const fixed = op.target.sel !== "chosen" && es.game.content.tuning.repeatHitsRetarget === true;
    const parts = [];
    for (let hit = 0; hit < hits; hit++) {
      for (const unit of targets) {
        const aim = aimedAt(ctx, unit);
        parts.push({ op: { ...op, times: 1, target: aim.sel }, ctx: fixed ? { ...aim.ctx, fixedAim: true as const } : aim.ctx });
      }
    }
    pushInOrder(es, parts);
  },
  text(op, tc) {
    // Rule 170: a hand card's text comes from a copy of its play, so a play that will miss says so.
    if (tc.combat?.ctx.misses === true) {
      const { ctx, landedBy } = tc.combat;
      if (ctx.sweeps === undefined) return "miss";
      const wide = swept(op, ctx.sweeps);
      return damage.text(wide, { ...tc, combat: { ...tc.combat, ctx: landing(ctx), ...(landedBy === op ? { landedBy: wide } : {}) } });
    }
    const said = hitsPhrase(tc, op.times);
    // "Deal damage equal to the target's Bleeding, 3 times": the comma keeps the count off the words before it.
    const hits = said !== "" && !said.startsWith(",") && saysEqual(tc, op.amount) ? `, ${said}` : said;
    const fix = (n: number) => shownHit(tc, op.target, n);
    if (voiceOf(tc) === "it") {
      const to = op.target.sel === "player" ? "to you" : `to ${unitPhrase(tc, op.target)}`;
      return words(quantity(tc, op.amount, () => "damage", { fix, after: to }), hits);
    }
    const to = op.target.sel === "chosen" ? "" : `to ${unitPhrase(tc, op.target)}`;
    // "Deal 8 damage to all enemies twice, plus 10 for each symbol": the hits stand by what they repeat.
    const grows = typeof op.amount !== "number" && op.amount.base !== 0 && op.amount.per !== 0;
    const all = landedText(tc, op, to) ?? (grows ? words("deal", quantity(tc, op.amount, () => "damage", { fix, after: words(to, hits) })) : words("deal", quantity(tc, op.amount, () => "damage", { fix, after: to }), hits));
    if (op.target.sel !== "allEnemies") return all;
    // "Deal 4 damage to all enemies, and again for each of them.", so what else was "them" is named.
    return typeof op.amount !== "number" && op.amount.of.count === "torn" ? all.replace("for each of them", "for each circle") : all.replace(EACH_ENEMY, "for each of them");
  },
};

/** What a damage part of an attack that misses does where a miss hits the whole room: the same blows, at every enemy, `times` over. */
export const swept = (op: DamageOp, times: 1 | 2): DamageOp => ({ ...op, target: { sel: "allEnemies" }, times: scaled(op.times, times) });

const scaled = (n: Amount, by: number): Amount => (typeof n === "number" ? n * by : { ...n, base: n.base * by, per: n.per * by });

/** The play's context for blows that land after all. */
function landing(ctx: EffectCtx): EffectCtx {
  const { misses: _misses, sweeps: _sweeps, ...rest } = ctx;
  return rest;
}

/**
 * One hit of the operation. A counted amount that comes to no damage at all lands no hit and says nothing, as a count of
 * 0 hits deals nothing (the doubled pool's review, 2026-12-20: Last Man Standing at 0 Block, Casing the Joint at an
 * empty window and Up in Smoke at 0 Exhausted each told "takes 0" of every enemy at every firing). An attack's count of
 * 0 still hits for its Grit (Stiff-Arm at 0 Block).
 */
function land(es: EncSim, op: DamageOp, ctx: EffectCtx, target: UnitRef, amount: number): void {
  const attack = isAttack(ctx.source, "damage", op.target);
  const attacker = actorOf(ctx);
  if (typeof op.amount !== "number" && amount <= 0) {
    const you = attack && attacker !== null ? statusesOf(es, attacker) : null;
    if (computeHit(amount, you, statusesOf(es, target), attack, hitFactors(es.game.content.tuning), statusTableOf(es.game)) === 0) return;
  }
  dealHit(es, ctx.source, attacker, target, amount, attack);
}

/**
 * Rule 70 where the game re-aims (Tuning.repeatHitsRetarget; 2026-12-18, the owner, LN447: "Things that promise firing
 * twice should, if the first fire would mine the ore out, fire after that as well"): the enemy a hit aimed at the
 * card's chosen enemy lands on once that enemy is gone, the leftmost standing whom you could have aimed at. Null where the game keeps rule 70 as
 * written, where the aim is not the chosen enemy (all enemies, a trigger's subject: EffectCtx.fixedAim), and where none
 * stands.
 */
function reaimed(es: EncSim, op: DamageOp, ctx: EffectCtx): UnitRef | null {
  if (es.game.content.tuning.repeatHitsRetarget !== true || op.target.sel !== "chosen" || ctx.target === null || ctx.fixedAim === true) return null;
  const next = touchable(es).find((e) => e.hp > 0);
  return next === undefined ? null : { unit: "enemy", uid: next.uid };
}

/**
 * A hand card's damage part whose copy of the play landed a hit other than
 * the plain text says, because something between two hits changed it (Lead
 * Pipe's Grit on a kill) or it moved on to another enemy (rule 70's re-aim):
 * the hits as they landed, each round over the targets left to right, as
 * "deal 4, 5 and 5 damage to all enemies, then 5 and 6". Null when every hit
 * landed as the plain text says (rule 65).
 */
function landedText(tc: TextCtx, op: DamageOp, to: string): string | null {
  const combat = tc.combat;
  // The hits are this operation's: the part's own, or those of the one damage operation in the branch an `if` ran.
  const landed = combat?.landedBy === op ? combat.landed : undefined;
  const base = shownAmount(tc, op.amount);
  if (combat === null || landed === undefined || base === null) return null;
  const attacker = actorOf(combat.ctx);
  const you = attacker === null ? null : statusesOf(combat.es, attacker);
  const attack = isAttack(combat.ctx.source, "damage", op.target);
  const table = statusTableOf(combat.es.game);
  // A hit re-aimed after the chosen enemy fell (rule 70, where the game re-aims) is the plain text's only at the number
  // it prints for that enemy.
  const reaims = combat.es.game.content.tuning.repeatHitsRetarget === true && op.target.sel === "chosen";
  const aims = selectUnits(combat.es, op.target, combat.ctx), [only] = aims;
  const plain = (h: LandedHit): number => {
    if (reaims && h.target !== combat.ctx.target) return shownHit(tc, op.target, base);
    const hit = computeHit(base, you, h.on, attack, hitFactors(combat.es.game.content.tuning), table);
    // The plain text has the rule of a foe that is aimed at alone in its number (`shownHit`).
    return only !== undefined && aims.length === 1 ? hitOn(combat.es, attacker, only, hit, combat.ctx.source) : hit;
  };
  if (landed.every((h) => h.amount === plain(h))) return null;
  // Hits go round by round over the targets the part started with (rule 68), so a round ends where the order starts again.
  const order = aims.map((u) => (u.unit === "enemy" ? u.uid : null));
  const rounds: number[][] = [];
  let prev = -1;
  for (const h of landed) {
    const at = order.indexOf(h.target);
    if (rounds.length === 0 || at <= prev) rounds.push([]);
    rounds[rounds.length - 1]!.push(h.amount);
    prev = at;
  }
  // Rounds alike in a row are counted: "deal 4 damage 5 times, then 3 twice", never the 4 five times over.
  const runs: { readonly hit: string; n: number }[] = [];
  for (const hit of rounds.map((r) => andList(r.map(String)))) {
    const last = runs.at(-1);
    if (last?.hit === hit) last.n += 1;
    else runs.push({ hit, n: 1 });
  }
  const often = (n: number): string => (n === 1 ? "" : times(n));
  const [first, ...rest] = runs;
  return [words("deal", first!.hit, "damage", to, often(first!.n)), ...rest.map((r) => words(r.hit, r.n > 2 ? "damage" : "", often(r.n)))].join(", then ");
}

/** Rule 47: in combat, the number a hit would deal now, before Block. */
function shownHit(tc: TextCtx, target: Sel, n: number): number {
  const combat = tc.combat;
  if (combat === null) return n;
  const { es, ctx } = combat;
  const attacker = actorOf(ctx);
  const targets = selectUnits(es, target, ctx);
  const only = targets[0];
  const table = statusTableOf(es.game);
  const targetStatuses = only !== undefined && targets.length === 1 ? statusesOf(es, only) : noStatuses(table);
  const hit = computeHit(n, attacker === null ? null : statusesOf(es, attacker), targetStatuses, isAttack(ctx.source, "damage", target), hitFactors(es.game.content.tuning), table);
  return only !== undefined && targets.length === 1 ? hitOn(es, attacker, only, hit, ctx.source) : hit;
}
