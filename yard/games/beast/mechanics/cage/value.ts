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
// - Bars standing for what is loose: an empty cage keeps its bars, so they stand into the next turn. Each covers half a
//   point of what a loose thing would push, since the leaf cannot know which the next hand brings in (bars built over
//   turns for a big thing, 12.4).
// - A Cornered thing by its worse hits: its next move's extra, which the leaf's flat price does not see.
// - The Stick of Chalk ready for his next card: its Fright on each loose thing, as far as the thing's nerve, as the leaf
//   would price it had it landed at the door (T5 r6).
// - Hype by the readers the deck holds: what its best reader makes of it, held at the share of a hand a card is drawn
//   in, and never more than the room can still take.
// - A power down, by the turns the room has left.
//
// The search reads this once a line has ended the turn and the things' turn has run (core `Mechanic.value`; ask
// T5-leaf-after-end, LN354): the hand is discarded and the cage is empty, so no term prices a card in hand or a cage the
// turn's end has not judged. T5 r7 took out the three that did (the door as the turn's end would leave it, the Fright the
// hand could land, the big noise and Megaphone by the readers in hand): no leaf ever read them.

import type { CardUid, EncSim, EnemyState, Game, RelicId } from "../../../../packages/core/src/index.ts";
import { caseDef, enemyDef, faceOf } from "../../../../packages/core/src/index.ts";
import { CORNERED, trophyId } from "../../content/keys.ts";
import { DARE_TROPHIES, TROPHY_KEYS } from "../types.ts";
import type { TrophyKey } from "../types.ts";
import type { CageState, Cell, RuleCtx, ThingView } from "../types.ts";
import { cageOps, trophiesOf } from "./data.ts";
import { cagePort, stacksOf } from "./port.ts";
import { inCage, pushOf } from "./rules.ts";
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
/** The share of a loose thing's push a standing bar is worth for it: the leaf cannot know which the next hand brings in. */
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

/** The cage's operations on a card's face, or none for junk. */
function opsOf(es: EncSim, uid: CardUid): ReturnType<typeof cageOps> {
  const face = faceOf(es.game, es.run, uid);
  return face === null ? [] : cageOps(face.effect);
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

  const things = cagePort(es, null).things();
  const loose = things.filter((th) => !inCage(s, th.uid));
  const byUid = new Map<number, EnemyState>(es.enc.enemies.map((e) => [e.uid, e]));

  // Bars standing for what is loose.
  const need = loose.reduce((n, th) => n + pushOf(s, th, ctx) * LATER, 0);
  v += BAR * Math.min(s.bars, need);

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

  // A power down, for the turns the room has left.
  const p = s.powers;
  const powers = (p.scaffold ? POWER_WORTH.scaffold : 0) + (POWER_WORTH.echoAt25 * p.echo) / 25 + POWER_WORTH.wildEach * p.wild + (p.amp ? POWER_WORTH.amp : 0);
  if (powers > 0) v += powers * Math.min(1, turnsLeft(es, loose) / POWER_TURNS);
  return v;
}

// ---- what a trophy is worth to a run (core `Mechanic.relicWorth`) ----------------------------------------------------

/**
 * The fight the worths below are sized on: the probe's ordinary room, as the gate's readings play it (fight-ends: half
 * the fights end by turn 2, the quartiles 2 and 3), and the starter it is met with (2.2). Each number is the rules' and
 * the pack's, never a win rate's.
 */
const A_FIGHT = {
  /** Turns a fight lasts. */
  turns: 3,
  /** Things loose when a card lands, on the average turn. */
  loose: 1.5,
  /** Doors a fight shuts, and the share of them on two or more. */
  doors: 2,
  doorsOfTwo: 0.35,
  /** Holds and bursts a fight, and the bars short at a hold. */
  holds: 0.5,
  short: 3,
  bursts: 0.3,
  /** A thing's hit, the starter's Surprise! (the card a drawn card stands for), and its loud cards a turn after a run-in. */
  hit: 5,
  card: 5,
  loudInCage: 2,
  /** The share of a hand a card of the deck is drawn in, and the share of decks that hold a Hype reader. */
  drawn: 0.5,
  reader: 0.5,
  /** The best Hype reader's Fright a point (The Unboxing, 3.2). */
  perHype: 3,
  /** Dares a fight takes, the share lost and the share won. */
  dares: 0.3,
} as const;

/**
 * What a trophy the cage reads by its id is worth to a run, in health a fight (the leaf's unit), from its rule and the
 * fight above (ask T5-relic-value; T5 r7, looker-rules finding 6: every trophy scored 0, so no run took or bought one by
 * its worth, and Nan's three went by the offer's order). 0 for a relic the cage does not read: the dare's two are the
 * dare's (`dareRelicWorth`).
 */
export function cageRelicWorth(game: Game, relic: RelicId): number {
  const found = TROPHY_KEYS.find((k) => trophyId(k) === relic);
  if (found === undefined || DARE_TROPHIES.includes(found)) return 0;
  const key = found as Exclude<TrophyKey, "stunt_mat" | "double">;
  const t = cageTuning(game);
  const f = A_FIGHT;
  const hype = (n: number): number => n * f.perHype * FOE_HP * f.drawn * f.reader;
  const worth: Readonly<Record<Exclude<TrophyKey, "stunt_mat" | "double">, number>> = {
    // Louder by `bullhorn` once a turn on everything not shut in: a loose thing's Fright, the cage's panic against it.
    bullhorn: t.bullhorn * FOE_HP * f.turns * Math.max(0, f.loose - 1) + t.bullhorn * FOE_HP * f.turns * 0.5,
    // A Loud 1 card is silent: the starter's four Surprise! no longer panic the cage, nor frighten what is loose.
    indoor: f.loudInCage * BAR * f.turns * 0.5,
    // Noise never reaches the cage: the panic of the loud cards after a run-in, at a bar's price.
    earplugs: f.loudInCage * f.card * BAR * f.turns * 0.25,
    // The first door keeps the bars past its push, standing for what is loose.
    padlock: f.card * BAR * LATER,
    // A held door at the key's price a bar short in place of the door's.
    spare_key: (t.doorPrice - t.spareKey) * f.short * f.holds,
    // The first burst corners nothing: Cornered's half again on the hit it lets out.
    padded: f.hit * (t.cornerBps / BPS_FULL) * f.bursts,
    // A door of two or more readies its Fright on every loose thing.
    chalk: t.chalk * FOE_HP * f.loose * f.doors * f.doorsOfTwo,
    // A card drawn each turn, at the starter's Surprise!.
    popper: f.card * FOE_HP * f.turns,
    // Hype, at the best reader's rate, where a deck holds a reader and draws it.
    biscuit: hype(t.tin),
    ring_light: hype(t.ringLight * f.doors),
    confetti: hype(1),
    pleaser: hype(t.pleaser * f.dares),
    // A cell of two classes or more pays twice: four more prize money on a cell of two, at the game's card price.
    mixed_bag: 4 * f.doorsOfTwo * (CHASSIS_DOLLAR * CHASSIS_COMMON) / Math.max(1, game.content.economy.cardPrice.common),
  };
  return Math.round(worth[key] * 10) / 10;
}

/** Basis points of a whole. */
const BPS_FULL = 10000;
