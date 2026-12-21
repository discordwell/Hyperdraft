// The hunt's strikes meeting the floor (T4 unit fall-round; 6.1 `beforeBlock`, promises 10 and 11). A foe's strike goes
// to the guards set against it (`orders`), smallest first by size; with nobody set, Beckon pulls the smallest untapped
// follower with no strike to guard in front of it (one that struck, ate or tended is tapped and cannot guard). It deals
// its damage to them, killing what it can: Shell lowers what each takes, a kin's sting kills with any damage, and Gape
// swallows a guard it kills, which leaves nothing in the fall (promise 6). Through carries what the guards do not stop
// to Maren; without it a strike that met a guard stops there. Each
// guard deals its power back to a kin that struck it, and never to the hunter, which is no creature. A kin that strikes
// is tapped until the hunt's next turn begins (floor.ts `tapKin`), so it cannot block in her next turn. Away then stops the first hit that
// still reaches her this round and draws its `awayDraws`. An At glow strike does nothing while the floor is not
// Glowing. It lowers and routes, never raises; the ink's halving is the ink's own `beforeBlock`, after this one.

import type { CardUid, EncSim, EnemyUid, HitAnswer, IncomingHit } from "../../../../packages/core/src/index.ts";
import { actionDef, computeHit, dealHit, drawCards, evalAmount, hitFactors, intentHidden, opsIn, patternOf, statusTableOf } from "../../../../packages/core/src/index.ts";
import type { FallState, Follower, StrikeRef } from "../types.ts";
import { FALL_EV } from "../types.ts";
import { fireTriggers, sinkNow } from "./cardop.ts";
import { foeOf } from "./data.ts";
import { followerDies, powerOf, setAway, sizeOf, tapKin } from "./floor.ts";
import { FALL_SOURCE, emitFall, followerById, keywordN, smallest, stings, takesBlow, toughLeft } from "./round.ts";
import { fallTuning } from "./tuning.ts";

/** Whether the fight has run long (the tuning's `late`): from its turn, the hunter's strikes grow and go Through. */
export function lateNow(es: EncSim): boolean {
  const late = fallTuning(es.game).late;
  return late !== null && es.enc.turn >= late.from;
}

/** A strike the hunt shows this turn, as it would land now before the fall's step (its Grown included). */
export type ShownStrike = { readonly ref: StrikeRef; readonly foe: EnemyUid; readonly amount: number; readonly times: number; readonly flags: readonly string[] };

/** The strike ref a foe's strike is guarded by: the hunter's `h`, a kin's uid. */
export const strikeRefOf = (es: EncSim, foe: EnemyUid): StrikeRef => {
  const e = es.enc.enemies.find((x) => x.uid === foe);
  return e !== undefined && foeOf(es.game, e.enemy)?.role === "hunter" ? "h" : (foe as number);
};

/** The strikes the hunt shows now, foe by foe from the left; a hidden intent shows none (promise 24). */
export function shownStrikes(es: EncSim): readonly ShownStrike[] {
  const out: ShownStrike[] = [];
  const t = es.game.content.tuning;
  for (const e of es.enc.enemies) {
    if (e.intent === null || e.intent.hesitate || intentHidden(es, e.uid)) continue;
    const action = actionDef(patternOf(es.game, es, { actor: "enemy", uid: e.uid }), e.intent.action, es.run.difficulty);
    const ctx = { source: { src: "enemy", enemy: e.uid } as const, target: null, subject: null, paired: false };
    for (const op of opsIn(action.effect)) {
      if (op.op !== "attack") continue;
      const amount = computeHit(evalAmount(es, op.amount, ctx), e.statuses, es.enc.player.statuses, true, hitFactors(t), statusTableOf(es.game));
      out.push({ ref: strikeRefOf(es, e.uid), foe: e.uid, amount, times: evalAmount(es, op.times, ctx), flags: op.flags ?? [] });
    }
  }
  return out;
}

/** The guards set against a strike, smallest first by size (a tie, the first to join). */
export function guardsOn(es: EncSim, s: FallState, ref: StrikeRef): Follower[] {
  const set = s.orders.filter((o) => o.kind === "g" && o.guards === ref).flatMap((o) => followerById(s, o.follower) ?? []);
  return set.sort((a, b) => sizeOf(es, s, a) - sizeOf(es, s, b) || a.joined - b.joined);
}

export function fallBeforeBlock(es: EncSim, s: FallState, hit: IncomingHit): HitAnswer {
  s.hpAtHit = es.run.hp;
  if (hit.source.src !== "enemy") return { pass: hit.amount, block: true };
  const foe = hit.source.enemy;
  tapKin(es, s, foe);
  if (hit.flags.includes("atGlow") && !s.glowing) return { pass: 0, block: true };
  const ref = strikeRefOf(es, foe);
  let guards = guardsOn(es, s, ref);
  if (guards.length === 0 && hit.flags.includes("beckon")) {
    const guarding = new Set(s.orders.filter((o) => o.kind === "g").map((o) => o.follower));
    const free = smallest(es, s, s.followers.filter((f) => !f.tapped && !guarding.has(f.id)));
    if (free !== undefined) guards = [free];
  }
  // A fight that runs long: from the tuning's turn the hunter's strikes go Through as well as growing, so a guard set
  // to take a strike it cannot hold no longer stops all of it (the turn.ts growth alone left a chump each turn holding).
  const through = hit.flags.includes("through") || (ref === "h" && lateNow(es));
  // Every guard's power is read before the strike lands on any of them: they meet it together.
  const back = guards.map((g) => powerOf(es, s, g));
  const striker = es.enc.enemies.find((e) => e.uid === foe);
  const sting = striker !== undefined && stings(es, striker);
  let left = hit.amount;
  for (const g of guards) {
    if (left <= 0) break;
    const shell = keywordN(es.game, g, "shell");
    const room = toughLeft(es, s, g);
    const takes = Math.max(0, left - shell);
    // What of the strike this guard uses up as it dies: its toughness left, or with a sting a single point.
    const kills = sting ? 1 : room;
    emitFall(es, FALL_EV.guard, Math.min(takes, room), g.card === null ? { block: g.id, foe } : { block: g.id, card: g.card as CardUid, foe });
    takesBlow(es, s, g, takes, sting);
    if (takes >= kills) {
      left -= kills + shell;
      // Gape swallows a guard it kills whole: it dies and leaves nothing in the fall (promise 6).
      if (hit.flags.includes("gape")) followerDies(es, s, g, "swallowed", (f) => fireTriggers(es, s, f, "dies"));
    } else left = 0;
  }
  // A guard deals its power back to a kin that struck it, never to the hunter (promise 10; LN141).
  if (ref !== "h") guards.forEach((_, i) => dealHit(es, FALL_SOURCE, null, { unit: "enemy", uid: foe }, back[i]!, false));
  let pass = guards.length === 0 ? hit.amount : through ? Math.max(0, left) : 0;
  if (pass > 0 && s.away) {
    pass = 0;
    setAway(es, s, false);
    if (s.awayDraws > 0) drawCards(es, s.awayDraws);
    s.awayDraws = 0;
  }
  return { pass, block: true };
}

/** After a hit lands: whether it took her health (`touched`), and the guards it killed, and a kin a guard's power killed, sink (`sinkTheDead`). */
export function fallAfterHit(es: EncSim, s: FallState, _hit: IncomingHit): void {
  // What reached her after the guards and the ink's halving: a strike halved to 0, or stopped by Away, took nothing.
  if (es.run.hp < s.hpAtHit) s.touched = true;
  sinkNow(es, s);
}
