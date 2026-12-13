// The cage's worth at a search's leaf (13.1 `value`; X4-contract "A module's value at the search's leaf", HR-A's note,
// LN38), in the leaf's unit, one point of the Beast's health. Owned by the T4 unit "worth".
//
// The leaf (packages/sim/src/eval.ts `evaluate`) already counts his health after the things' turn, and each standing
// thing at `FOE_HP` a point of nerve left and `FOE_STANDS` for standing at all. So Fright on a loose thing is already
// priced by its share of its nerve, and a thing caged has shed its standing price. What lies past the leaf is the
// cage's to price, each part sized from the game's own rules and never fitted to a win rate:
//
// - The cells' prize money, by the square of their heads (12.2), twice for a mixed cell under Mixed Bag: the one term
//   that is carried into the run, so the one multiplied by `runWorth` (HS-a).
// - A room that walked in because a door cleared the one before (a wave that comes only as the room is cleared, as the
//   routes measure's stress fills it again): credited at more than the leaf charges for it, so a cage is worth more
//   than the room that walks in after it and a searching player shuts the last door (LN38). Only such a room is
//   credited: a cell worth a whole room everywhere would make a held door worth any price (sim.py met the same and
//   capped the door in its pilot, `HOLDK`; the harness's players have no such cap).
// - The cage as the turn's end will leave it: a door whose bars hold sheds the things' standing price and pays its
//   cell; a short door costs its price in health while it may be held, so its worth falls a little for each bar short
//   and not off an edge (19, decision 3); past that the burst, which lets the things out at half their nerve, Cornered
//   once more, and hitting this turn.
// - Bars, as far as they will stand after the turn's end and cover the push of what is loose: whole for a thing this
//   hand can bring to its nerve, half for a thing it cannot (bars built over turns for a big thing, 12.4).
// - A Cornered thing by its worse hits: its next move's extra, which the leaf's flat price does not see.
// - The Stick of Chalk ready for his next card: its Fright on each loose thing, as far as the thing's nerve, as the leaf
//   would price it had it landed at the door (T5 r6).
// - Hype by the readers the deck holds: what its best reader makes of it, held at the share of a hand a card is drawn
//   in, and never more than the room can still take.
// - The turn's big noise and Megaphone by the readers in hand this turn, which play them before the turn ends.
// - A power down, by the turns the room has left.

import type { CardUid, EncSim, EnemyState } from "../../../../packages/core/src/index.ts";
import { caseDef, enemyDef, faceOf } from "../../../../packages/core/src/index.ts";
import { CORNERED } from "../../content/keys.ts";
import type { CageState, Cell, RuleCtx, ThingView } from "../types.ts";
import { key } from "../types.ts";
import { cageOps, trophiesOf } from "./data.ts";
import { cagePort, stacksOf } from "./port.ts";
import { cagePush, canHold, corneredStacks, holdPrice, inCage, pushOf, short } from "./rules.ts";
import { cageTuning } from "./tuning.ts";

/** The leaf's price of a point of a thing's nerve left, and of a thing standing (eval.ts `EVAL_WEIGHTS.enemyHp`, `enemyAlive`). */
export const FOE_HP = 0.6;
export const FOE_STANDS = 4;
/** A bar, at a point of Fright's price: `sim.py` `value` prices a bar at 0.6 as far as the bars hold what is coming. */
export const BAR = 0.6;
/** A point of Block, at a point of Fright's price: `sim.py` `cardWorth` weighs Block and Fright alike. */
export const BLOCK = 0.6;
/**
 * The chassis's money at the leaf's price (eval.ts `EVAL_WEIGHTS.optionalGold`, a dollar a tenth of a point of health)
 * and its common card's price (50, in delve's and last-train's economy): a point of prize money is worth what it buys of
 * a common card at the game's own price, so the pack's money, priced at a fifth of the chassis's, is worth five times
 * a dollar (content/index.ts `economy`).
 */
const CHASSIS_DOLLAR = 0.1;
const CHASSIS_COMMON = 50;
/** Basis points: the tuning's shares are of 10000. */
const BPS = 10000;
/** A thing the hand cannot bring to its nerve: the share of its push the bars are worth for it. */
const LATER = 0.5;
/** A power down, at `sim.py`'s `POWER_WORTH`, whole while the room has this many turns left or more. */
const POWER_TURNS = 2;
const POWER_WORTH = { scaffold: 5, echoAt25: 8, wildEach: 4, amp: 8 } as const;

/** A point of prize money, in health, at the game's own card price. */
export function prizeWorth(es: EncSim): number {
  const common = es.game.content.economy.cardPrice.common;
  return common > 0 ? (CHASSIS_DOLLAR * CHASSIS_COMMON) / common : 0;
}

/** What a cell pays as the fight is won (12.2, promise 22): the square of its heads, twice under Mixed Bag for two classes or more. */
export function cellPay(cell: Pick<Cell, "heads" | "classes">, mixedBag: boolean): number {
  return cell.heads * cell.heads * (mixedBag && new Set(cell.classes).size >= 2 ? 2 : 1);
}

/**
 * The rooms that walked in because a door cleared the one before: each wave that comes only as the room is cleared and
 * has come, at what the leaf charges for its things standing whole, and a thing's standing price more (LN38).
 */
export function roomsBrought(es: EncSim): number {
  const { content } = es.game;
  const written = caseDef(content, es.enc.caseId).waves;
  let v = 0;
  es.enc.waves.forEach((w, i) => {
    if (w.due !== null || w.came <= 0) return;
    const room = (written[i]?.enemies ?? [])
      .filter((slot) => slot.ifFlag === undefined || es.run.flags.includes(slot.ifFlag))
      .reduce((n, slot) => n + FOE_HP * enemyDef(content, slot.enemy).hp + FOE_STANDS, 0);
    v += w.came * (room + FOE_STANDS);
  });
  return v;
}

/** A thing's hits on its shown move, with `stacks` of Cornered on each. */
const hitsOf = (th: ThingView, stacks: number): number => (th.hit + stacks) * th.times;

/** The cage's operations on a card's face, or none for junk. */
function opsOf(es: EncSim, uid: CardUid): ReturnType<typeof cageOps> {
  const face = faceOf(es.game, es.run, uid);
  return face === null ? [] : cageOps(face.effect);
}

/** The Fright the hand in hand can land on one loose thing: every Loud number, and every scare. */
function reachOf(es: EncSim): number {
  let n = 0;
  for (const h of es.enc.piles.hand)
    for (const o of opsOf(es, h.uid)) if (o.ev === "loud" || o.ev === "scare" || o.ev === "scareLoose") n += Number.isFinite(o.n) ? o.n : 0;
  return n;
}

/**
 * What the turn's end does with the cage as it stands, at the player's better end of a short cage, beside the leaf's own
 * price of the things in it (each at its nerve, standing): and the bars that stand after it.
 */
function turnEnd(es: EncSim, s: CageState, inside: readonly ThingView[], ctx: RuleCtx, prize: number): { readonly v: number; readonly bars: number } {
  if (inside.length === 0) return { v: 0, bars: s.bars };
  const port = cagePort(es, null);
  const shut = inside.length * FOE_STANDS + prize * cellPay({ heads: inside.length, classes: inside.map((th) => th.cls) }, ctx.r.mixed_bag);
  if (short(s, port, ctx) === 0) {
    const needed = ctx.t.cellBars === "needed" || s.powers.scaffold || (ctx.r.padlock && !s.spent.padlock);
    return { v: shut, bars: needed ? Math.max(0, s.bars - cagePush(s, port, ctx)) : 0 };
  }
  const padded = ctx.r.padded && !s.spent.padded;
  const burst = -inside.reduce((n, th) => {
    const left = th.nerve - Math.floor((th.nerve * ctx.t.burstBps) / BPS);
    const stacks = padded ? 0 : corneredStacks(th, (s.cornered[key(th.uid)] ?? 0) + 1, ctx);
    // It is out at `left` of its nerve, and hits Cornered this turn and on its next move.
    return n + FOE_HP * left + hitsOf(th, stacks) + stacks * th.times;
  }, 0);
  const held = canHold(s, port, ctx) ? shut - holdPrice(s, port, ctx) : null;
  return { v: held === null ? burst : Math.max(held, burst), bars: 0 };
}

/** What a point of Hype is worth to the best reader the fight's deck holds (3.2), in health; 0 with none. */
function hypeRate(es: EncSim, ctx: RuleCtx, looseCount: number): number {
  const p = es.enc.piles;
  let best = 0;
  for (const uid of [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen, ...p.discard]) {
    let per = 0;
    for (const o of opsOf(es, uid)) {
      const n = Number.isFinite(o.n) ? o.n : 0;
      if (o.ev === "scareByHype") per += n * FOE_HP;
      else if (o.ev === "barsByHype") per += n * BAR;
      else if (o.ev === "reveal") per += n * FOE_HP * looseCount;
      else if (o.ev === "cooldown") per += n * BLOCK;
      else if (o.ev === "megaphone") per += FOE_HP;
      else if (o.ev === "aimed" && ctx.t.hypeRule === "aimed") per += FOE_HP;
    }
    best = Math.max(best, per);
  }
  return best;
}

/** The share of a hand a card of the fight's deck is drawn in. */
function drawShare(es: EncSim): number {
  const p = es.enc.piles;
  const cards = p.hand.length + p.window.length + p.unseen.length + p.discard.length;
  return cards === 0 ? 0 : Math.min(1, es.game.content.tuning.draw / cards);
}

/** The turns the room has left: its nerve left over the Fright the deck lands a turn, at least one while anything is loose. */
function turnsLeft(es: EncSim, loose: readonly ThingView[]): number {
  if (loose.length === 0) return 0;
  const p = es.enc.piles;
  const uids = [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen, ...p.discard];
  let fright = 0;
  for (const uid of uids)
    for (const o of opsOf(es, uid)) {
      const n = Number.isFinite(o.n) ? o.n : 0;
      if (o.ev === "loud" || o.ev === "scareLoose") fright += n * loose.length;
      else if (o.ev === "scare") fright += n;
    }
  const aTurn = uids.length === 0 ? 0 : (fright * Math.min(uids.length, es.game.content.tuning.draw)) / uids.length;
  const left = loose.reduce((n, th) => n + th.left, 0);
  return aTurn <= 0 ? POWER_TURNS : Math.max(1, Math.ceil(left / aTurn));
}

/** The cage's fight state's worth to the player at a leaf, in health. Reads and writes nothing else. */
export function cageValue(es: EncSim, s: CageState, runWorth: number): number {
  const ctx: RuleCtx = { t: cageTuning(es.game), r: trophiesOf(es) };
  const prize = prizeWorth(es) * runWorth;
  let v = prize * s.cells.reduce((n, c) => n + cellPay(c, ctx.r.mixed_bag), 0) + roomsBrought(es);
  if (es.enc.outcome !== null) return v;

  const port = cagePort(es, null);
  const things = port.things();
  const inside = things.filter((th) => inCage(s, th.uid));
  const loose = things.filter((th) => !inCage(s, th.uid));
  const byUid = new Map<number, EnemyState>(es.enc.enemies.map((e) => [e.uid, e]));

  // The cage at the turn's end, and the bars it leaves standing.
  const end = turnEnd(es, s, inside, ctx, prize);
  v += end.v;

  // Bars for what is loose: whole for a thing this hand can bring to its nerve, half for one it cannot.
  const reach = reachOf(es);
  const need = loose.reduce((n, th) => n + pushOf(s, th, ctx) * (th.left <= reach ? 1 : LATER), 0);
  v += BAR * Math.min(end.bars, need);

  // The Stick of Chalk's Fright, landing with his next card.
  if (s.chalk.ready > 0) for (const th of loose) v += FOE_HP * Math.min(s.chalk.ready, th.left);

  // A Cornered thing's worse hits on its next move.
  for (const th of loose) {
    const e = byUid.get(th.uid);
    if (e !== undefined) v -= stacksOf(e, CORNERED) * th.times;
  }

  // Hype, by the readers the deck holds, never more than the room can still take.
  const room = loose.reduce((n, th) => n + FOE_HP * th.left + BAR * pushOf(s, th, ctx), 0);
  if (s.hype > 0) v += Math.min(room, s.hype * hypeRate(es, ctx, loose.length)) * drawShare(es);

  // This turn only: the big noise by the noise readers in hand, Megaphone by the aimed cards in hand.
  if (s.noise > 0 || (s.megaphone && s.hype > 0)) {
    let turn = 0;
    for (const h of es.enc.piles.hand) {
      const ops = opsOf(es, h.uid);
      for (const o of ops) {
        const n = Number.isFinite(o.n) ? o.n : 0;
        if (o.ev === "scareByNoise") turn += n * s.noise * FOE_HP * loose.length;
        else if (o.ev === "barsByNoise") turn += n * s.noise * BAR;
      }
      if (s.megaphone && ops.some((o) => o.ev === "aimed")) turn += s.hype * FOE_HP;
    }
    v += Math.min(room, turn);
  }

  // A power down, for the turns the room has left.
  const p = s.powers;
  const powers = (p.scaffold ? POWER_WORTH.scaffold : 0) + (POWER_WORTH.echoAt25 * p.echo) / 25 + POWER_WORTH.wildEach * p.wild + (p.amp ? POWER_WORTH.amp : 0);
  if (powers > 0) v += powers * Math.min(1, turnsLeft(es, loose) / POWER_TURNS);
  return v;
}
