// Whoever quit the Management and came up out of the undercity with her: the one part the side road holds (content/map.ts
// `detours`), one of three a run. Each does for her in every fight from then on what it did to her down there, and keeps
// what it has done in the run (`LineRun.company`):
//
// - the Can of Worms (Brother Many's Handful) eats the first card she plays each fight, for good, and every line starts
//   with the symbols of its last three meals on the bar. A fourth pushes the oldest out, so it has to be fed well to stay
//   as good as it is, and a poor card costs her a good one;
// - Finders Keepers (Lost Property) holds the dearest card left in her hand each turn, from one fight into the next too, until
//   the fight she plays it in. From then on it is back in her hand every turn of that fight, at what it costs, and goes off once
//   more for every turn it waited, five at most. This fight, or the next one with more of it, and what else that turn's energy
//   is for;
// - the Stamp of Approval (the Inspector) makes over the line of a fight's first turn as that turn ends, whether she lands it
//   or rides on with it: its first two cards are copies of its last trick from then on, in her next hand, and the last five he
//   made are free. A deck of the same size, more and more of it the one trick, so the cards to begin on are the ones to be rid
//   of, and the last is the one she wants nine of. After turn 1 he does nothing, so no fight is worth staying in for him.
//
// None of the three grows for ever: three meals, five turns, five free copies (`LineTuning.parts`). The owner, 2026-12-23: "keep
// the fun but give it some challenge".
//
// The first card, the one held back, the last trick: three hands on one turn. Their names and words are `parts.ts`'s.

import type { CardUid, Effect, EncSim, Game } from "../../../../packages/core/src/index.ts";
import { createCard, defOf, faceOf, gainPlace, loseForRun, removable, toDiscard, toHandOrDiscard } from "../../../../packages/core/src/index.ts";
import { part } from "../../content/keys.ts";
import type { Bar, BarRead, Company, LineState, Meal, Waits } from "../types.ts";
import { DEBT, KINDS, barSize, emptyBar } from "../types.ts";
import type { UsualFight } from "./parts.ts";
import { cardLineOf, symbolsAt } from "./data.ts";
import { partDid } from "./parts.ts";
import { lineTuning } from "./tuning.ts";

export const NO_COMPANY: Company = { meals: [], stamped: [], waits: null };

/** Whether nobody has done anything yet: a run without them keeps nothing of it. */
export const noCompany = (c: Company): boolean => c.meals.length === 0 && (c.waits ?? null) === null && c.stamped.length === 0;

const holds = (es: EncSim, k: Parameters<typeof part>[0]): boolean => es.run.relics.includes(part(k));

/** The bar a line starts with, the fight's first and each one after a landing: the worms' last meals. */
export function lineStarts(c: Company): Bar {
  const bar = emptyBar();
  for (const m of c.meals) for (const k of KINDS) bar[k] += m.bar[k];
  return bar;
}

/** Whether the next meal pushes the oldest out. */
export const mealGoes = (es: EncSim, s: LineState): boolean => s.company.meals.length >= lineTuning(es.game).parts.wormMeals;

/**
 * The first card she plays is gone, eaten (`cardop.ts` `linePlayedTo` takes it out of the deck): its symbols are on the bar
 * at the start of every line from the next, and what it ate longest ago is off it if there are more than it holds.
 */
export function eats(es: EncSim, s: LineState, card: CardUid): void {
  const d = cardLineOf(es.game, defOf(es.game, es.run, card));
  const put = d === null ? emptyBar() : symbolsAt(d, (es.run.deck[card]?.tier ?? 0) > 0 ? 1 : 0);
  const meal: Meal = { card: es.run.deck[card]?.card ?? null, ...((es.run.deck[card]?.tier ?? 0) > 0 ? { fixed: true as const } : {}), bar: put };
  s.company = { ...s.company, meals: [...s.company.meals, meal].slice(-lineTuning(es.game).parts.wormMeals) };
}

/**
 * What a run that an earlier build saved has on its bar now. That build kept the symbols of all the worms had eaten and not
 * which came when, so three tricks' worth of them stay, two of a kind to a trick, of the kinds it has most of.
 */
export function mealsLeft(eaten: BarRead, holds: number): readonly Meal[] {
  const left = { ...eaten };
  const meals: Meal[] = [];
  while (meals.length < holds && barSize(left) > 0) {
    const k = KINDS.reduce((a, b) => (left[b] > left[a] ? b : a));
    const n = Math.min(2, left[k]);
    left[k] -= n;
    meals.push({ card: null, bar: { ...emptyBar(), [k]: n } });
  }
  return meals;
}

const inHand = (es: EncSim, uid: number): boolean => es.enc.piles.hand.some((h) => (h.uid as number) === uid);

/** The card that waits for her in her hand, and for how many turns it has; null for none. */
export function waitsNow(es: EncSim, s: LineState): Waits | null {
  const w = s.company.waits ?? null;
  return w !== null && inHand(es, w.uid) ? w : null;
}

/** Whether she plays the held card in this fight: it is back in her hand every turn of it, and then hers no more than any other. */
const isOut = (s: LineState): boolean => s.company.waits?.out === true;

/** The card Lost Property has for her, in her hand or back in it next turn, and for how many turns it has waited; null for none, or for one that has left her deck. */
export function holdsFor(es: EncSim, s: LineState): Waits | null {
  const w = s.company.waits ?? null;
  return w !== null && es.run.deck[w.uid as CardUid]?.lifetime === "run" ? w : null;
}

/** The card Lost Property holds if her turn ends now: the one it has already, else the dearest in her hand that is hers for the run and can go off more than once (no Style, no Pebble), the last of those that cost the same. */
export function takesNow(es: EncSim, s: LineState): CardUid | null {
  if (!holds(es, "finders_keepers")) return null;
  const has = holdsFor(es, s);
  // One that is out is let go with the fight, and the next is taken from what is left.
  if (has !== null && !(has.out === true && es.enc.outcome === "victory")) return has.uid as CardUid;
  const left = es.enc.piles.hand.filter((h) => es.run.deck[h.uid]?.lifetime === "run" && !["junk", "habit"].includes(defOf(es.game, es.run, h.uid).type)).map((h) => ({ uid: h.uid, cost: faceOf(es.game, es.run, h.uid)?.cost ?? 0 }));
  return left.reduce<{ uid: CardUid; cost: number } | null>((a, h) => (a === null || h.cost >= a.cost ? h : a), null)?.uid ?? null;
}

/**
 * Her turn has ended, or the fight with it: the card it holds has waited one more. In her hand it stays there (`ride.ts`
 * `lineKeepsHand`); played, or thrown away by a card of hers, it is back in the next one.
 */
export function takesLeft(es: EncSim, s: LineState): void {
  const uid = takesNow(es, s) as number | null;
  const had = holdsFor(es, s);
  if (uid === null) {
    if ((s.company.waits ?? null) !== null) s.company = { ...s.company, waits: null };
    return;
  }
  const same = had?.uid === uid ? had : null;
  if (!inHand(es, uid) && !s.next.back.includes(uid)) s.next.back.push(uid);
  // The turn she plays it is no turn it waited.
  const turns = same !== null && same.out === true && !inHand(es, uid) ? same.turns : Math.max(same?.turns ?? 0, Math.min(lineTuning(es.game).parts.keepTurns, (same?.turns ?? 0) + 1));
  s.company = { ...s.company, waits: { uid, turns, ...(same?.out === true ? { out: true as const } : {}) } };
  if (turns !== same?.turns) partDid(es, "finders_keepers", turns);
}

/** What a card does as it is played: all of it once more for each turn it waited. A Bailiff it calls is called once. */
export function waited(s: LineState, card: CardUid, effect: Effect): Effect {
  const w = s.company.waits ?? null;
  if (w === null || w.uid !== (card as number)) return effect;
  const more = effect.filter((op) => !(op.op === "mech" && op.id === DEBT));
  return [...effect, ...Array.from({ length: w.turns }, () => more).flat()];
}

/** A line starts with the worms' last meals on the bar already (`state.ts`), and they are seen to. */
export function wormsStart(es: EncSim, s: LineState): void {
  if (holds(es, "can_of_worms")) partDid(es, "can_of_worms", barSize(lineStarts(s.company)));
}

/** A fight opens with whoever came up with her: the worms, the card that waits, and what the Inspector has just had made out, are there. */
export function companyOpens(es: EncSim, s: LineState): void {
  wormsStart(es, s);
  for (const u of s.company.fresh ?? []) if (es.run.deck[u as CardUid] !== undefined) toHandOrDiscard(es, u as CardUid);
  const w = s.company.waits ?? null;
  if (w === null) return;
  // One that left her deck since (sold, eaten, taken out) waits no longer.
  if (es.run.deck[w.uid as CardUid] === undefined) s.company = { ...s.company, waits: null };
  else toHandOrDiscard(es, w.uid as CardUid);
}

/** Whether the card that waits goes off no oftener for waiting longer. */
export const waitedAll = (es: EncSim, w: Waits): boolean => w.turns >= lineTuning(es.game).parts.keepTurns;

/** His free copies with one more made: the last few, for one he made before those costs what its card costs again. */
export const freeWith = (game: Game, stamped: readonly number[], made: number): readonly number[] => [...stamped, made].slice(-lineTuning(game).parts.stampFree);

/** Whether somebody has seen to it that this card costs nothing: it is one of the Inspector's free copies. */
export const costsNothing = (s: LineState, card: CardUid): boolean => s.company.stamped.includes(card as number);

/** A card has been played: one that waited is hers every turn of this fight now, and a new copy comes round with the rest of her deck. */
export function playedOnce(s: LineState, card: CardUid): void {
  if (s.company.waits?.uid === (card as number)) s.company = { ...s.company, waits: { ...s.company.waits, out: true } };
  if (s.company.fresh?.includes(card as number) === true) s.company = { ...s.company, fresh: s.company.fresh.filter((u) => u !== card) };
}

/** What the Inspector makes of her line as turn 1 ends: its last trick that is hers for the run, and the first few cards of it that are no free copy of that yet, each of which he turns into one; null where there is none, and after that turn. */
export type Stamped = { readonly last: CardUid; readonly firsts: readonly CardUid[] };
export function stampOf(es: EncSim, s: LineState): Stamped | null {
  if (es.enc.turn !== 1 || !holds(es, "stamp_of_approval")) return null;
  const own = (uid: number) => (es.run.deck[uid as CardUid]?.lifetime === "run" ? es.run.deck[uid as CardUid]! : null);
  const last = s.cards.findLast((c) => !c.plain && own(c.uid) !== null)?.uid;
  if (last === undefined) return null;
  const it = own(last)!;
  const goes = new Set(removable(es.game, es.run).map((c) => c.uid as number));
  // A card that went off twice lies there twice, and is one card.
  const firsts = [...new Set(s.cards.map((c) => c.uid))].filter((uid) => goes.has(uid) && own(uid) !== null && !(s.company.stamped.includes(uid) && own(uid)!.card === it.card && own(uid)!.tier === it.tier));
  return firsts.length === 0 ? null : { last: last as CardUid, firsts: firsts.slice(0, lineTuning(es.game).parts.stampCards) as CardUid[] };
}

/** Turn 1 is over, and the line with it: each of those cards is a copy of its last trick from now on, free among the last few he made, and in her next hand. */
export function stamps(es: EncSim, s: LineState, made: Stamped | null): void {
  const it = made === null ? undefined : es.run.deck[made.last];
  if (made === null || it === undefined) return;
  let n = 0;
  for (const first of made.firsts) {
    const was = es.run.deck[first];
    if (was === undefined) continue;
    s.lost = [...(s.lost ?? []), { card: was.card, upgraded: was.tier > 0 }];
    const uid = createCard(es.run, it.card, it.tier, "run", gainPlace(es.state)), own = s.notches[first];
    // One that is that trick already is only made free: what it has learned stays its own.
    if (own !== undefined && was.card === it.card && was.tier === it.tier) s.notches = { ...s.notches, [uid]: own };
    loseForRun(es, first);
    es.log.emit({ e: "cardGained", card: uid, def: it.card, tier: it.tier, lifetime: "run" });
    toDiscard(es, uid);
    s.next.back.push(uid);
    s.company = { ...s.company, stamped: freeWith(es.game, s.company.stamped, uid as number), fresh: [...(s.company.fresh ?? []), uid as number] };
    n++;
  }
  partDid(es, "stamp_of_approval", n);
}

/** What playing this card of hers once is worth, in her health: its points and tricks on a usual landing, and what it does not cost. */
function playWorth(es: EncSim, u: number, w: UsualFight): number {
  const uid = u as CardUid;
  if (es.run.deck[uid] === undefined) return 0;
  const d = cardLineOf(es.game, defOf(es.game, es.run, uid));
  const tier = es.run.deck[uid]!.tier > 0 ? 1 : 0;
  if (d === null) return w.card;
  const put = symbolsAt(d, tier);
  return d.points[tier] * (barSize(put) === 0 ? 1 : w.times) * w.foe + KINDS.reduce((n, k) => n + put[k] * w.symbol(k), 0);
}
const costOf = (es: EncSim, u: number): number => (es.run.deck[u as CardUid] === undefined ? 0 : (faceOf(es.game, es.run, u as CardUid)?.cost ?? 0));

/** The turns of a fight she has the held card in. */
const OUT_TURNS = 3;
/** How often a card of the deck is in her hand in a fight. */
const IN_HAND = 0.5;

/** What whoever came with her has done in this fight for the `ahead` fights after it, in her health: `before`, what the run held as the fight began. A meal is on the bar till as many more have pushed it out. */
export function companyWorth(es: EncSim, s: LineState, before: Company, w: UsualFight, ahead: number): number {
  const [now, was] = [lineStarts(s.company), lineStarts(before)];
  const eaten = Math.min(ahead, lineTuning(es.game).parts.wormMeals) * w.landings * KINDS.reduce((n, k) => n + (now[k] - was[k]) * w.symbol(k), 0);
  const stamped = s.company.stamped.filter((u) => !before.stamped.includes(u)).reduce((n, u) => n + IN_HAND * playWorth(es, u, w), 0);
  return eaten + ahead * stamped;
}

/** What the card that waits adds to a line as she plays it: its points, plain where it is no trick, and its tricks, as often as it goes off. */
export function waitsAdds(es: EncSim, s: LineState): { readonly tricks: number; readonly plain: number; readonly bar: Bar } | null {
  const w = holdsFor(es, s);
  const d = w === null ? null : cardLineOf(es.game, defOf(es.game, es.run, w.uid as CardUid));
  if (w === null || d === null) return null;
  const tier = es.run.deck[w.uid as CardUid]!.tier > 0 ? 1 : 0;
  const bar = { ...emptyBar(), ...symbolsAt(d, tier) };
  for (const k of KINDS) bar[k] *= w.turns + 1;
  const points = d.points[tier] * (w.turns + 1);
  return barSize(bar) === 0 ? { tricks: 0, plain: points, bar } : { tricks: points, plain: 0, bar };
}

/** What the card that waits is worth as it stands: a card more in every hand of the fight she plays it in, that goes off as often as it has waited and once. Nothing past this fight once it is out. */
export function waitsWorth(es: EncSim, s: LineState, w: UsualFight): number {
  const c = s.company.waits ?? null;
  return c === null || (c.out === true && es.enc.outcome !== null) ? 0 : OUT_TURNS * (w.card + Math.max(0, (c.turns + 1) * playWorth(es, c.uid, w) - costOf(es, c.uid) * w.energy));
}
