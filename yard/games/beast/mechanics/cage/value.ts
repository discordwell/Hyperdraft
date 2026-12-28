// The cage's worth at a search's leaf (13.1 `value`; X4-contract "A module's value at the search's leaf", HR-A's note,
// LN38), in the leaf's unit, one point of the Beast's health. Owned by the T4 unit "worth".
//
// The leaf (packages/sim/src/eval.ts `evaluate`) already counts his health after the things' turn, and each standing
// thing at `FOE_HP` a point of nerve left and `FOE_STANDS` for standing at all. So Fright on a loose thing is already
// priced by its share of its nerve, and a thing caged has shed its standing price. What lies past the leaf is the
// cage's to price, each part sized from the game's own rules and never fitted to a win rate:
//
// - The cells' prize money, by the square of their heads (12.2): the one term
//   that is carried into the run, so the one multiplied by `runWorth` (HS-a).
// - A room that walked in because a door cleared the one before (a wave that comes only as the room is cleared, as the
//   routes measure's stress fills it again): credited at more than the leaf charges for it, so a cage is worth more
//   than the room that walks in after it and a searching player shuts the last door (LN38). Only such a room is
//   credited: a cell worth a whole room everywhere would make a held door worth any price (sim.py met the same and
//   capped the door in its pilot, `HOLDK`; the harness's players have no such cap).
// - Bars standing for what is loose: an empty cage keeps its bars, so they stand into the next turn. They hold the push
//   of what the next hand brings in, which the leaf cannot know (bars built over turns for a big thing, 12.4): a thing
//   at half its nerve or more comes in, any other with a chance of a half, and the bars are worth what they hold on
//   average over those sets (`barsHeld`).
// - A Cornered thing by its worse hits: its next move's extra, which the leaf's flat price does not see.
// - A blow put off by a turn, for its wind-up was lost: half of it, for the next hands may shut the thing in before it comes.
// - The Stick of Chalk ready for his next card: its Fright on each loose thing, as far as the thing's nerve, as the leaf
//   would price it had it landed at the door (T5 r6).
// - Hype by the readers the deck holds: what its best reader makes of it, held at the share of a hand a card is drawn
//   in, and never more than the room can still take.
// - A power down, while anything is loose: never by the turns the room has left, which Fright shortens.
// - Who waits in the cage behind Foot in the Door, by the next door, as far as the bars up hold it: what the leaf charges
//   for its standing, and one cell of it and of who comes in beside it. Those bars are taken, and hold nobody loose.
// - Who has moved out, by what it is in his next fight (`putOff`): a won fight's leaf counts it too.
//
// The search reads this once a line has ended the turn and the things' turn has run (core `Mechanic.value`; ask
// T5-leaf-after-end, LN354): the hand is discarded and the cage is empty but for who waits in it, so no term prices a card in hand or a cage the
// turn's end has not judged. T5 r7 took out the three that did (the door as the turn's end would leave it, the Fright the
// hand could land, the turn's Loud and Star Power by the readers in hand): no leaf ever read them.

import type { CardFace, CardId, CardUid, EncSim, EnemyState, Game, RelicId } from "../../../../packages/core/src/index.ts";
import { cardOf, caseHere, defOf, enemyDef, enemyId, faceOf } from "../../../../packages/core/src/index.ts";
import { CORNERED, trophyId } from "../../content/keys.ts";
import { BUILT_TROPHY_KEYS, CAGE, DARE_TROPHIES, TROPHY_KEYS } from "../types.ts";
import type { CageTrophyKey } from "./words.ts";
import { ajarNow, barsWaiting, doorBars } from "./ops/build.ts";
import { familyOf, poolHypeWorth, poolValue, trophyRule } from "./ops/index.ts";
import type { CageState, Cell, MadeCard, RuleCtx, ThingView } from "../types.ts";
import { cageOps, ruleCtx, thingDataOf } from "./data.ts";
import { isLetIn } from "./let-in.ts";
import { madeFace, madeSeen } from "./made.ts";
import { plainWorth } from "./plain.ts";
import { foeStays } from "./foes/index.ts";
import { scriptAhead } from "./gate.ts";
import { cagePort, largestHit, riledMore, stacksOf } from "./port.ts";
import { frightOf, headsOf, inCage, pushOf } from "./rules.ts";
import { barsComing } from "./ops/turn.ts";
import { CAGE_POOL, cageTuning } from "./tuning.ts";
import { videoValue } from "./videos.ts";

/** The leaf's price of a point of a thing's nerve left, and of a thing standing (eval.ts `EVAL_WEIGHTS.enemyHp`, `enemyAlive`). */
export const FOE_HP = 0.6;
const FOE_STANDS = 4;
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
/** The chance a loose thing short of half its nerve comes in on the next hand (`barsHeld`): the leaf cannot know which the next hand brings in. The Perfect Lock's worth reads it as the share of a later door's cost its bars spare. */
const LATER = 0.5;
/** A blow that comes a turn later than it was to, of what it would take. */
const PUT_OFF = 0.5;
/** A power down, at `sim.py`'s `POWER_WORTH`, whole while anything is loose. */
const POWER_WORTH = { scaffold: 5, echoAt25: 8, wildEach: 4, amp: 8 } as const;

/** A point of prize money, in health, at the game's own card price. */
export function moneyWorth(game: Game): number {
  const common = game.content.economy.cardPrice.common;
  return common > 0 ? (CHASSIS_DOLLAR * CHASSIS_COMMON) / common : 0;
}

/** A point of prize money, in health, at the game's own card price, in this fight's game. */
const prizeWorth = (es: EncSim): number => moneyWorth(es.game);

/** The heads of a cell that are paid for: all but those of whom his own card let in (FREE PIZZA!, 2026-12-24). */
export const paidHeads = (cell: Pick<Cell, "heads" | "letIn">): number => cell.heads - (cell.letIn?.heads ?? 0);

/** What a cell pays as the fight is won (12.2, promise 22): the square of its heads. */
export const cellPay = (cell: Pick<Cell, "heads" | "letIn">): number => paidHeads(cell) ** 2;

/**
 * The rooms that walked in because a door cleared the one before: each wave that comes only as the room is cleared and
 * has come, at what the leaf charges for its things standing whole, and a thing's standing price more (LN38). A4 r3:
 * and what the cage's own `cleared` brought (`CageState.brought`: the front gate's chain), priced the same, with the
 * bars its door spent on the push it shut in: bars standing for a loose thing are worth up to its push at a leaf, so a
 * door that spends them read as a loss next to holding him (the greedy player kept the Doorman at 2 nerve behind 80
 * bars, the leaf 40.8 held against 29.5 shut in).
 */
export function roomsBrought(es: EncSim): number {
  const { content } = es.game;
  const written = caseHere(es).waves;
  let v = 0;
  const s = es.enc.mech?.[CAGE] as unknown as CageState | undefined;
  for (const room of s?.brought ?? []) v += room.came.reduce((n, e) => n + FOE_HP * enemyDef(content, e as never).hp + FOE_STANDS, 0) + FOE_STANDS + BAR * room.bars;
  es.enc.waves.forEach((w, i) => {
    if (w.due !== null || w.came <= 0) return;
    const room = (written[i]?.enemies ?? [])
      .filter((slot) => slot.ifFlag === undefined || es.run.flags.includes(slot.ifFlag))
      .reduce((n, slot) => n + FOE_HP * enemyDef(content, slot.enemy).hp + FOE_STANDS, 0);
    v += w.came * (room + FOE_STANDS);
  });
  return v;
}

/**
 * What those who moved out of this fight ask of him in his next (You Won a House!, 2026-12-24), at the leaf's own prices:
 * each stands there with its whole nerve, or in the cage with its push, and is one more behind a door with another. A thing
 * gone costs a leaf nothing, so a searching player would send away whatever he could. One who came for a pizza pays nothing there.
 */
function putOff(es: EncSim, s: CageState, prize: number): number {
  const more = cellPay({ heads: 2 }) - cellPay({ heads: 1 });
  return (s.movedOut ?? []).reduce((n, who) => n + (who.caged === true ? BAR * (thingDataOf(es.game, who.enemy)?.push ?? 0) : FOE_HP * enemyDef(es.game.content, enemyId(who.enemy)).hp + FOE_STANDS) - (who.free === true ? 0 : prize * more), 0);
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
      else if (o.ev === "cooldown") per += n * BLOCK;
      else if (o.ev === "megaphone") per += FOE_HP;
      else if (o.ev === "aimed" && ctx.t.hypeRule === "aimed") per += FOE_HP;
      // A3 r1's integrator: a pool word that reads Hype (Premiere Night, Thumbnail Face), at its family's rate.
      else per += poolHypeWorth(o.ev, n, looseCount);
    }
    best = Math.max(best, per);
  }
  return best;
}

/** Whether a card of the fight's deck still to play (hand and piles, not used up) has a cage operation `is` holds for. */
function deckHolds(es: EncSim, is: (o: ReturnType<typeof cageOps>[number]) => boolean): boolean {
  const p = es.enc.piles;
  return [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen, ...p.discard].some((uid) => opsOf(es, uid).some(is));
}

/** The share of a hand a card of the fight's deck is drawn in. */
function drawShare(es: EncSim): number {
  const p = es.enc.piles;
  const cards = p.hand.length + p.window.length + p.unseen.length + p.discard.length;
  return cards === 0 ? 0 : Math.min(1, es.game.content.tuning.draw / cards);
}

/** Loose things past which `barsHeld` prices the rest as one: the sets it reads double with each thing. */
const HELD_THINGS = 10;

/**
 * The bars standing bars hold, on average over the loose things the next hand may bring in (A2 r1): each comes in with
 * its chance, `runs` (a thing at half its nerve or more, Last One In's line and the rules' own for a thing about to
 * run, surely; any other at `LATER`), and the bars hold the push of those that come, as far as they go. So each bar is
 * worth the chance that a set of things that needs it comes in, falling bar by bar, and none past the push of
 * everything loose. Until A2 the bars were capped at half of every loose push: six bars stood for the Thing with a
 * Thousand Eyes two from its nerve with a push of 11, so the searching player left Put Up Bars in hand and held the door
 * short the turn after; and bars past that half were worth nothing, so Duck before the noise lost four bars the Old
 * Padlock's door would have left standing.
 */
function barsHeld(bars: number, loose: readonly { readonly push: number; readonly runs: number }[]): number {
  if (bars <= 0) return 0;
  const things = loose.slice(0, HELD_THINGS);
  const rest = loose.slice(HELD_THINGS).reduce((n, th) => n + th.push * th.runs, 0);
  let held = 0;
  const walk = (i: number, chance: number, push: number): void => {
    if (chance <= 0) return;
    if (i === things.length) {
      held += chance * Math.min(bars, push + rest);
      return;
    }
    const th = things[i]!;
    walk(i + 1, chance * th.runs, push + th.push);
    walk(i + 1, chance * (1 - th.runs), push);
  };
  walk(0, 1, 0);
  return held;
}

/** What a loose thing hits him for in `turns` more turns of its hardest move, each harder by its count than the last. */
function hitsIn(es: EncSim, th: ThingView, turns: number): number {
  const hardest = Math.max(0, ...enemyDef(es.game.content, enemyId(th.enemy)).pattern.actions.map((a) => { const { hit, times } = largestHit(a); return (hit + th.bonus) * times; }));
  return turns * hardest + (th.counts * turns * (turns - 1)) / 2;
}

/** What a card made a loose thing's mean move hit harder by, whatever its next one is (Nowhere to Hide). */
function riledBlow(es: EncSim, th: ThingView): number {
  const moves = enemyDef(es.game.content, enemyId(th.enemy)).pattern.actions.map(largestHit);
  return moves.reduce((n, { hit, times }) => n + riledMore(es, th.uid as EnemyState["uid"], hit) * times, 0) / Math.max(1, moves.length);
}

/** The cage's fight state's worth to the player at a leaf, in health. Reads and writes nothing else. `rungs`: what a one-hand room has paid, in place of what its cells pay (one-hand.ts `oneHandWorth`). What he paid things in this fight is taken off, or a leaf would hold their Fright worth something and his money nothing. */
export function cageValue(on: EncSim, s: CageState, runWorth: number, rungs: number | null = null): number {
  // Who comes in as his next turn starts stands on the board already for all that is priced here: with nobody loose, no bar, no power and no Hype was worth a thing on the turn he is given to prepare in (2026-12-25).
  const ahead = scriptAhead(on, s), comes = ahead?.comes ?? null;
  const es: EncSim = comes === null ? on : Object.create(on, { enc: { value: { ...on.enc, enemies: [...on.enc.enemies, comes] } } });
  const ctx = ruleCtx(es);
  const prize = prizeWorth(es) * runWorth;
  let v = (rungs === null ? prize * s.cells.reduce((n, c) => n + cellPay(c), 0) : rungs * runWorth) + roomsBrought(es) - prize * (s.spentOnThem ?? 0) - putOff(es, s, prize) + videoValue(s);
  if (es.enc.outcome !== null) return v;

  const port = cagePort(es, null);
  const things = port.things();
  const loose = things.filter((th) => !inCage(s, th.uid));
  const byUid = new Map<number, EnemyState>(es.enc.enemies.map((e) => [e.uid, e]));

  // Bars standing for what is loose, and those a card has still to come (Steel Bars).
  const next = loose.map((th) => ({ push: pushOf(s, port, ctx, th), runs: frightOf(s, th) * 2 >= th.nerve ? 1 : LATER }));
  const coming = s.bars + barsComing(s);
  const waits = ajarNow(s) ? things.filter((th) => inCage(s, th.uid) && !foeStays(s, th.uid)) : [];
  if (waits.length === 0) v += BAR * barsHeld(coming, next);
  else {
    const push = waits.reduce((n, th) => n + pushOf(s, port, ctx, th), 0), up = coming + barsWaiting(s, port, ctx);
    const paid = (uid: number): boolean => !isLetIn(s, uid);
    const heads = waits.reduce((n, th) => n + (paid(th.uid) ? headsOf(s, th, ctx) : 0), 0), beside = next.reduce((n, th, i) => n + (paid(loose[i]!.uid) ? th.runs : 0), 0);
    const holds = push === 0 ? 1 : Math.min(1, up / push);
    v += holds * (FOE_STANDS * waits.length + prize * heads * (heads + 2 * beside)) + BAR * barsHeld(Math.max(0, up - push), next);
  }

  // And those standing against what stays in the cage, which asks for its push again at the next turn's end (cage/foes `stays`).
  const huge = things.find((th) => foeStays(s, th.uid));
  if (huge !== undefined) v += BAR * Math.min(s.bars, 2 * (pushOf(s, port, ctx, huge) + (s.foes?.[huge.uid]?.chains?.each ?? 0)));

  // The Stick of Chalk's Fright, landing with his next card.
  if (s.chalk.ready > 0) for (const th of loose) v += FOE_HP * Math.min(s.chalk.ready, th.left);

  // Where the room says when it is over, a loose thing costs him no more than the hits it still has in it.
  if (ahead !== null) for (const th of loose) if (th.uid !== comes?.uid) v += Math.max(0, FOE_HP * th.left + FOE_STANDS - hitsIn(es, th, ahead.hits));

  // A Cornered thing's worse hits on its next move.
  for (const th of loose) {
    const e = byUid.get(th.uid);
    if (e !== undefined) v -= stacksOf(e, CORNERED) * th.times;
    v -= riledBlow(es, th);
  }

  v += PUT_OFF * (s.putOff ?? 0);

  // Hype, by the readers the deck holds, never more than the room can still take.
  const room = loose.reduce((n, th) => n + FOE_HP * th.left + BAR * pushOf(s, port, ctx, th), 0);
  if (s.hype > 0) v += Math.min(room, s.hype * hypeRate(es, ctx, loose.length)) * drawShare(es);

  // A power down, while anything is loose. A2 r1: priced by the turns the room had left, it fell as Fright landed, so the
  // searching player under Make Some Noise! left Hello, Everybody! in hand to keep the Thing with a Thousand Eyes four
  // nerve further from its cage (8 at two turns left, 4 at one, against 2.4 for the nerve).
  // Make Some Noise! doubles only a card of Loud 3 or more, and The Crowd Goes Wild's Hype is worth only what a
  // reader makes of it: each is worth nothing to a deck that holds none (A2 r1: worth 8 to a deck with no big card, the
  // power's own Loud 1 was played into a cage on bars that just held it).
  // A3 r1 (B2, B5; the fixer's F4): each copy down adds its worth: a Make Some Noise! another landing of every big card,
  // a Scaffolding past the first its bars at each door.
  const p = s.powers;
  const lands = (from: number): boolean => deckHolds(es, (o) => o.ev === "loud" && o.n >= from);
  const amp = (p.amp > 0 && lands(ctx.t.bigLoud) ? p.amp : 0) + (p.ampFrom ?? []).filter(lands).length;
  const wild = hypeRate(es, ctx, loose.length) > 0 ? p.wild : 0;
  const scaffold = p.scaffold > 0 ? POWER_WORTH.scaffold + BAR * doorBars(s) : 0;
  const powers = scaffold + (POWER_WORTH.echoAt25 * p.echo) / 25 + POWER_WORTH.wildEach * wild + POWER_WORTH.amp * amp;
  if (powers > 0 && loose.length > 0) v += powers;
  // A3 r1: each family's state at the leaf (its powers down, its stacks still to land; ops/family.ts `value`).
  return v + poolValue(es, s, ctx) + madeWorth(es, loose.reduce((n, th) => n + th.left, 0));
}

/** The Fright a Hard room takes a turn, and the most turns ahead a card is counted for. */
const MADE = { perTurn: 20, turns: 5 } as const;

/**
 * What a thing has made of his cards for this fight (cage/made.ts), in the hands still to come: a hand is as many cards
 * whatever is in the deck, so it is the mean card now against the mean card he came with. A bad card gone is worth
 * something, and so is a good one made two.
 */
function madeWorth(es: EncSim, left: number): number {
  const made = madeSeen(es);
  if (made === undefined || left <= 0) return 0;
  const { hand, window, unseen, discard } = es.enc.piles;
  const [was, now] = [[] as number[], [] as number[]];
  for (const uid of new Set([...hand.map((h) => h.uid), ...window, ...unseen, ...discard, ...Object.keys(made).map((u) => Number(u) as CardUid)])) {
    const [{ tier }, def, m] = [cardOf(es.run, uid), defOf(es.game, es.run, uid), made[uid]];
    const of = (at: number, as?: MadeCard): number => (def.type === "junk" ? 0 : faceWorth(es.game, madeFace(at > 0 ? def.upgraded : def.base, as)));
    if (m?.copy !== true) was.push(of(m?.was ?? tier));
    if (m?.gone !== true) now.push(of(tier, m));
  }
  const mean = (xs: readonly number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length);
  return (mean(now) - mean(was)) * es.game.content.tuning.draw * Math.min(MADE.turns, left / MADE.perTurn);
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
  /** The best Hype reader's Fright a point (Worth the Hype, 3.2), and a bars reader's for a card used up (Bars on the House). */
  perHype: 3,
  perUsed: 3,
  /** Dares a fight takes, the share lost and the share won. */
  dares: 0.3,
} as const;

/**
 * What a trophy the cage reads by its id is worth to a run, in health a fight (the leaf's unit), from its rule and the
 * fight above (ask T5-relic-value; T5 r7, looker-rules finding 6: every trophy scored 0, so no run took or bought one by
 * its worth, and the opening's three went by the offer's order). 0 for a relic the cage does not read: the dare's two are the
 * dare's (`dareRelicWorth`).
 */
export function cageRelicWorth(game: Game, relic: RelicId): number {
  const found = TROPHY_KEYS.find((k) => trophyId(k) === relic);
  if (found === undefined) return 0;
  // A3 r1: a trophy a family builds is worth what its family says (ops/family.ts `trophies`), the dare's cage side's too.
  const built = trophyRule(found);
  const plain = plainWorth(game, found);
  if (built !== undefined) return Math.round((built.worth(game) + plain) * 10) / 10;
  if (DARE_TROPHIES.includes(found) || !(BUILT_TROPHY_KEYS as readonly string[]).includes(found)) return Math.round(plain * 10) / 10;
  const key = found as CageTrophyKey;
  const t = cageTuning(game);
  const f = A_FIGHT;
  const hype = (n: number): number => n * f.perHype * FOE_HP * f.drawn * f.reader;
  const worth: Readonly<Record<CageTrophyKey, number>> = {
    // Louder by `bullhorn` on everything not shut in, on each loud card a hand holds, of which he can pay for three: a loose thing's Fright.
    bullhorn: Math.min(3, loudCards(game, 1)) * t.bullhorn * FOE_HP * f.turns * Math.max(0.5, f.loose - 0.5),
    // A Loud 1 card is silent: the starter's four Surprise! no longer panic the cage, nor frighten what is loose.
    indoor: f.loudInCage * BAR * f.turns * 0.5,
    // Noise never reaches the cage: the panic of the loud cards after a run-in, at a bar's price.
    earplugs: f.loudInCage * f.card * BAR * f.turns * 0.25,
    // Every door keeps half the bars past its push (A3 r1: no first), standing for what is loose, and those bars spare a
    // later door's hold and a burst (T5 r9, LN323: priced on the bars alone at 1.5, under the Popper's 3.1, the strongest
    // player took the Popper in 200 runs of 200, though forced it won 116 to the Padlock's 121).
    padlock: f.doors * 0.5 * (f.card * BAR * LATER + LATER * (f.holds * Math.min(f.short, f.card) * t.doorPrice + f.hit * (t.cornerBps / BPS_FULL) * f.bursts)),
    // A held door at the key's price a bar short in place of the door's.
    spare_key: (t.doorPrice - t.spareKey) * f.short * f.holds,
    // Its Fright on every loose thing with the fight's first card, and after each door while anything is still loose.
    chalk: t.chalk * FOE_HP * f.loose * (1 + f.doors * 0.5),
    // A card drawn for each big card a hand holds (A3 r1, B8: every one), at the starter's Surprise! (T5 r8).
    popper: loudCards(game, t.popperLoud) * f.card * FOE_HP * f.turns,
    // Hype, at the best reader's rate, where a deck holds a reader and draws it.
    biscuit: hype(t.tin),
    ring_light: hype(t.ringLight * f.doors),
    confetti: hype(1),
    pleaser: hype(t.pleaser * f.dares),
    // All it does is its plain use's.
    mixed_bag: 0,
  };
  return Math.round((worth[key] + plain) * 10) / 10;
}

/** Basis points of a whole. */
const BPS_FULL = 10000;

/**
 * The cards of Loud `loud` or more a hand holds on the average turn: in the starter, and in the share of decks that build
 * for loud cards (`A_FIGHT.reader`), with two more such cards (A3 r1: Party Popper and The Bullhorn read every one).
 */
function loudCards(game: Game, loud: number): number {
  const starter = game.content.starterDeck.map((id) => game.content.cards[id]).filter((d) => d !== undefined && d.type !== "junk");
  const k = starter.filter((d) => (cageOps(d!.base.effect).find((o) => o.ev === "loud")?.n ?? 0) >= loud).length;
  const hand = game.content.tuning.draw;
  const share = (size: number, big: number): number => (size === 0 ? 0 : (hand * big) / size);
  return (1 - A_FIGHT.reader) * share(starter.length, k) + A_FIGHT.reader * share(starter.length + 2, k + 2);
}

// ---- what one play of a card is worth (core `Mechanic.cardWorth`) ----------------------------------------------------

/**
 * What a card meets as it lands, read from the pack on the probe's fight above (`A_FIGHT`): a regular thing's nerve and
 * push, the Loud the starter's hand makes, its big card and its bars card, and the Hype the Show's floor gives (The
 * Tickle Monster). Each is the pack's own number; none is a win rate's.
 */
export type CardFight = {
  readonly nerve: number;
  readonly push: number;
  /** Things in the cage when a card lands: a turn after a run-in, the cage holds one, about half the time. */
  readonly caged: number;
  /** The Loud the rest of a hand makes after a card, at the starter's mean Loud. */
  readonly loudAfter: number;
  /**
   * This turn's Loud as a reader meets it: the starter's cards before it, and in the share of decks that build for it two
   * cards of Loud 3 more. 2026-12-22: read off the starter's big cards alone it was 0, and a better face was worth no more.
   */
  readonly noise: number;
  /** The bars standing when a card that reads them lands: the starter's bars a hand, half of them put up before it. */
  readonly bars: number;
  /** The Hype a reader meets where a deck makes any: the Show's floor (The Tickle Monster), in the share of decks with a maker. */
  readonly hype: number;
  /** Aimed cards in a hand, at the starter's share. */
  readonly aimed: number;
  /** The panic a calm meets: a loud card after a run-in's on a thing in the cage, and what the card's own words put there before its calm (`panicMet`). */
  readonly panic: number;
  /** A point of prize money, in health. */
  readonly money: number;
};

const fights = new WeakMap<Game, CardFight>();
function cardFight(game: Game): CardFight {
  const kept = fights.get(game);
  if (kept !== undefined) return kept;
  const t = cageTuning(game);
  const things = Object.values(game.content.enemies).filter((e) => e.role === "regular");
  const mean = (xs: readonly number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length);
  const pushOfDef = (e: (typeof things)[number]): number => Number((e.mech?.[CAGE] as { readonly push?: number } | undefined)?.push ?? 0);
  const starter = game.content.starterDeck.map((id) => game.content.cards[id]).filter((d) => d !== undefined && d.type !== "junk");
  const hand = game.content.tuning.draw;
  const drawn = starter.length === 0 ? 0 : Math.min(1, hand / starter.length);
  const louds = starter.map((d) => cageOps(d!.base.effect).find((o) => o.ev === "loud")?.n ?? 0);
  const sum = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0);
  const bars = starter.map((d) => sum(cageOps(d!.base.effect).filter((o) => o.ev === "bars").map((o) => o.n)));
  // A count made this turn is read by a card played after its makers about half the time.
  const before = 0.5;
  const fight: CardFight = {
    nerve: mean(things.map((e) => e.hp)),
    push: mean(things.map(pushOfDef)),
    caged: 0.5,
    loudAfter: mean(louds) * (hand - 1) * before,
    noise: mean(louds) * (hand - 1) * before + A_FIGHT.reader * ((hand * 2) / (starter.length + 2)) * t.bigLoud * before,
    bars: sum(bars) * drawn * before,
    hype: t.tin * A_FIGHT.reader,
    aimed: (starter.filter((d) => d!.type === "attack").length / Math.max(1, starter.length)) * hand,
    panic: A_FIGHT.loudInCage * 0.5,
    money: moneyWorth(game),
  };
  fights.set(game, fight);
  return fight;
}

/**
 * The panic a face's calm meets: what stands in the cage (`CardFight.panic`), and where the calm lands after the card's
 * own run-in (`calmAfter`: Mic Drop), what the card put there first: its noise on a thing in the
 * cage, and on each loose thing the Fright past its nerve. A thing with from one to all of its nerve left, each as
 * likely, takes a Fright of x past it by x (x - 1) / 2 over its nerve, on average.
 */
function panicMet(ops: readonly FaceOp[], k: CardFight): number {
  if (!ops.some((o) => o.ev === "calmAfter")) return k.panic;
  const sum = (ev: string): number => ops.reduce((n, o) => n + (o.ev === ev ? o.n : 0), 0);
  const loud = sum("loud");
  const x = Math.min(k.nerve, loud + sum("scareLoose"));
  return k.panic + loud * k.caged + (A_FIGHT.loose * x * Math.max(0, x - 1)) / (2 * k.nerve);
}

/** A face's cage operations, its numbers as written (a reader's percent, a power's share). */
type FaceOp = { readonly ev: string; readonly n: number };

/**
 * What one cage operation is worth in a play, in health (the leaf's unit), on the fight a card meets (`cardFight`).
 * Fright is a point of a thing's nerve at the leaf's price, never past a regular thing's nerve; a bar is a bar's price,
 * never past what two things push; a card drawn is the starter's Surprise!; a power is its worth down for the fight; Hype
 * is what the best reader makes of it where a deck holds one (as the trophies are priced above). Block a card's cage
 * operation makes is a point of health, up to the hits a turn brings.
 */
function opWorth(o: FaceOp, k: CardFight, t: ReturnType<typeof cageTuning>): number {
  const f = A_FIGHT;
  const n = Number.isFinite(o.n) ? o.n : 0;
  const fright = (x: number): number => FOE_HP * Math.min(x, k.nerve);
  const bars = (x: number): number => BAR * Math.min(x, 2 * k.push);
  const block = (x: number): number => Math.min(x, f.hit * f.loose);
  const cards = (x: number): number => x * f.card * FOE_HP;
  const hype = (x: number): number => x * f.perHype * FOE_HP * f.drawn * f.reader;
  const share = (x: number): number => (x * n) / 100;
  switch (o.ev) {
    // Its noise lands on what is loose, and panics what is in the cage, a bar a point.
    case "loud":
      return n * (FOE_HP * f.loose - BAR * k.caged);
    case "scare":
      return fright(n);
    case "scareLoose":
      return fright(n) * f.loose;
    case "doubleFright":
      return fright(k.nerve / 2);
    // Its two, where the room holds a second at half its nerve (`A_FIGHT.loose`).
    case "runNow":
      return fright(k.nerve / 2) * (n > 1 ? f.loose : 1);
    case "spook":
      return fright(k.loudAfter) * Math.max(1, n);
    case "star":
      return f.hit * 0.25;
    case "scareByPush":
      return fright(share(k.push * (f.loose - 1 + k.caged)));
    case "scareByStatuses":
      return fright(n * 0.5);
    case "scareByHype":
      return fright(n * k.hype);
    case "scareByNoise":
      return fright(n * k.noise) * f.loose;
    case "megaphone":
      return fright(k.hype) * k.aimed;
    // The rest of the hand's noise on one thing, so many times more; the others hear none of it, nor does the cage.
    case "louder":
      return fright(k.loudAfter * (n + 1)) - fright(k.loudAfter) * f.loose + BAR * k.loudAfter * k.caged;
    case "bars":
      return bars(n);
    case "double":
      return bars(k.bars);
    case "barsByPush":
      return bars(share(k.push)) * k.caged;
    case "barsByClasses":
      return bars(n) * k.caged;
    // Half its share of the bars was standing for nothing; the other half was holding.
    case "rattle":
      return fright(share(k.bars)) * f.loose - BAR * share(k.bars) * 0.5;
    case "blockByBars":
      return n > 0 ? block(k.bars / n) : 0;
    case "cooldown":
      return block(n * k.hype);
    // Each point of panic it takes off is a bar he does not need; Duck's takes the share it does not leave.
    case "calm":
      return BAR * k.panic * (1 - n / 100);
    // What the card pays for that panic. Every card that carries one calms whole, so it is read on all of it.
    case "barsByCalm":
      return bars(share(k.panic));
    case "drawByCalm":
      return n > 0 ? cards(k.panic / n) : 0;
    case "draw":
      return cards(n);
    case "drawByHeads":
      return cards(n * k.caged);
    case "prize":
      return f.hit;
    case "hype":
      return hype(n);
    case "doubleHype":
      return hype(t.tin);
    // A door now: the panic the rest of the hand's noise would have put on the cage.
    case "shutNow":
      return BAR * k.loudAfter * k.caged;
    // The hardest pusher out of the fight, whatever the bars: the hit it no longer makes, and the bars it no longer needs.
    case "lockOne":
      return f.hit + BAR * k.push;
    case "scaffold":
      // A3 r1 (B5): a copy past the first is worth its bars at each door as much as the first's keeping.
      return Math.max(POWER_WORTH.scaffold, BAR * CAGE_POOL.scaffoldBars * f.doors);
    case "echo":
      return (POWER_WORTH.echoAt25 * n) / 25;
    case "wild":
      return POWER_WORTH.wildEach * n;
    case "amp":
      return POWER_WORTH.amp;
    default: {
      // A3 r1: a pool word's worth is its family's (ops/family.ts `worth`).
      const fam = familyOf(o.ev);
      return fam === undefined ? 0 : fam.worth(o.ev as never, n, k);
    }
  }
}

/**
 * What one play of a card is worth through the cage, in health (core `Mechanic.cardWorth`; T5 r8, looker-rules finding
 * 2: the cage stated none, so the run policy scored a card by the length of its list of operations and drafted Take
 * Cover every time and Encore never). Each operation is priced from the rules on the fight the pack's numbers give
 * (`cardFight`), as `cageRelicWorth` prices a trophy. 0 for a card the cage does not fire.
 */
export function cageCardWorth(game: Game, card: CardId, upgraded: boolean): number {
  const def = game.content.cards[card];
  if (def === undefined || def.type === "junk" || def.mech?.[CAGE] === undefined) return 0;
  return faceWorth(game, upgraded ? def.upgraded : def.base);
}

/** The same of one face of a card. */
function faceWorth(game: Game, face: CardFace): number {
  const k = cardFight(game);
  const t = cageTuning(game);
  // A card it puts back on the draw pile (core `topdeck`, Give It Away) is the first card of his next hand: half a card.
  const back = face.effect.reduce((n, o) => n + (o.op === "topdeck" ? o.n : 0), 0);
  // Each card it may use up from the hand (core `exhaustFromHand`) is a point of the Giveaway's count, three at the most
  // where he may give away as many as he likes (Down the Chute).
  const gives = face.effect.reduce((n, o) => n + (o.op === "exhaustFromHand" ? Math.min(3, o.n) : 0), 0);
  let v = -back * A_FIGHT.card * FOE_HP * 0.5 + gives * A_FIGHT.perUsed * BAR * A_FIGHT.drawn * A_FIGHT.reader;
  let own = 0;
  const ops = cageOps(face.effect);
  const met = { ...k, panic: panicMet(ops, k) };
  for (const o of ops) {
    v += opWorth(o, own === 0 ? met : { ...met, hype: k.hype + own }, t);
    if (o.ev === "hype" && Number.isFinite(o.n)) own += o.n;
  }
  return Math.round(v * 10) / 10;
}
