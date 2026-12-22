// Whoever quit the Management and came up out of the undercity with her: the one part the side road holds (content/map.ts
// `detours`), one of three a run. Each does for her in every fight from then on what it did to her down there, and keeps
// what it has done in the run (`LineRun.company`):
//
// - the Can of Worms (Brother Many's Handful) eats the first card she plays each fight, for good, and every line starts
//   with the symbols of all it has eaten on the bar: a deck that gets smaller, and lands for more each time it does;
// - Finders Keepers (Lost Property) holds the dearest card left in her hand each turn, from one fight into the next too, until
//   the fight she plays it in. From then on it is back in her hand every turn of that fight, free, and goes off once more for
//   every turn it waited. This fight, or a later one with more of it;
// - the Stamp of Approval (the Inspector) makes over a landing that beats the one before it, this fight's or the last one's:
//   its first card is its last trick from then on, in her next hand and free until she has played it once. A deck of the same
//   size, more and more of it the one trick, so the card to begin on is the one to be rid of, and the last is the one she wants
//   nine of. A small landing is a low bar for the next, so a fight of three rooms is a climb.
//
// The first card, the one held back, the last trick: three hands on one turn. Their names and words are `parts.ts`'s.

import type { CardUid, Effect, EncSim } from "../../../../packages/core/src/index.ts";
import { createCard, defOf, faceOf, gainPlace, loseForRun, removable, toDiscard, toHandOrDiscard } from "../../../../packages/core/src/index.ts";
import { part } from "../../content/keys.ts";
import type { Bar, Company, LineState, Waits } from "../types.ts";
import { DEBT, KINDS, barSize, emptyBar } from "../types.ts";
import type { UsualFight } from "./parts.ts";
import { cardLineOf, symbolsAt } from "./data.ts";
import { partDid } from "./parts.ts";

export const NO_COMPANY: Company = { eaten: emptyBar(), before: 0, stamped: [], waits: null };

/** Whether nobody has done anything yet: a run without them keeps nothing of it. */
export const noCompany = (c: Company): boolean => c.before === 0 && barSize(c.eaten) === 0 && (c.waits ?? null) === null && c.stamped.length === 0;

const holds = (es: EncSim, k: Parameters<typeof part>[0]): boolean => es.run.relics.includes(part(k));

/** The bar a line starts with, the fight's first and each one after a landing: all the worms have eaten. */
export const lineStarts = (c: Company): Bar => ({ ...c.eaten });

/** The first card she plays is gone, eaten (`cardop.ts` `linePlayedTo` takes it out of the deck): its symbols are on the bar at the start of every line from the next. */
export function eats(es: EncSim, s: LineState, card: CardUid): void {
  const d = cardLineOf(es.game, defOf(es.game, es.run, card));
  const put = d === null ? emptyBar() : symbolsAt(d, (es.run.deck[card]?.tier ?? 0) > 0 ? 1 : 0);
  const eaten = { ...s.company.eaten };
  for (const k of KINDS) eaten[k] += put[k];
  s.company = { ...s.company, eaten };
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
  const turns = same !== null && same.out === true && !inHand(es, uid) ? same.turns : (same?.turns ?? 0) + 1;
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

/** A line starts with what the worms have eaten on the bar already (`state.ts`), and they are seen to. */
export function wormsStart(es: EncSim, s: LineState): void {
  if (holds(es, "can_of_worms")) partDid(es, "can_of_worms", barSize(s.company.eaten));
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

/** Whether somebody has seen to it that this card costs nothing: it waited for her, or is just made out. */
export const costsNothing = (s: LineState, card: CardUid): boolean => s.company.waits?.uid === (card as number) || s.company.fresh?.includes(card as number) === true;

/** A card has been played: one that waited is hers every turn of this fight now, and one just made out is an ordinary card. */
export function playedOnce(s: LineState, card: CardUid): void {
  if (s.company.waits?.uid === (card as number)) s.company = { ...s.company, waits: { ...s.company.waits, out: true } };
  if (s.company.fresh?.includes(card as number) === true) s.company = { ...s.company, fresh: s.company.fresh.filter((u) => u !== card) };
}

/** What the Inspector makes of a landing that beats her last one: the line's last trick that is hers for the run, and the first card of it he turns into that; none where they are all that trick already. */
export type Stamped = { readonly last: CardUid; readonly first: CardUid | null };
export function stampOf(es: EncSim, s: LineState): Stamped | null {
  if (!holds(es, "stamp_of_approval")) return null;
  const own = (uid: number) => (es.run.deck[uid as CardUid]?.lifetime === "run" ? es.run.deck[uid as CardUid]! : null);
  const last = s.cards.findLast((c) => !c.plain && own(c.uid) !== null)?.uid;
  if (last === undefined) return null;
  const it = own(last)!;
  const goes = new Set(removable(es.game, es.run).map((c) => c.uid as number));
  const first = s.cards.find((c) => goes.has(c.uid) && own(c.uid) !== null && (own(c.uid)!.card !== it.card || own(c.uid)!.tier !== it.tier));
  return { last: last as CardUid, first: (first?.uid as CardUid | undefined) ?? null };
}

/** The same for a landing of `deals`, or null for one that does not beat the one before it. */
export const stampsFor = (es: EncSim, s: LineState, deals: number): Stamped | null => (deals > s.company.before ? stampOf(es, s) : null);

/** A landing of `deals` is behind her, and is the one to beat. One that beat the last (`made`): its first card is its last trick from now on, and that is in her next hand, free. */
export function stamps(es: EncSim, s: LineState, deals: number, made: Stamped | null): void {
  if (!holds(es, "stamp_of_approval")) return;
  const beat = deals > s.company.before;
  s.company = { ...s.company, before: deals };
  if (!beat) return;
  if (made !== null && es.run.deck[made.last] !== undefined) {
    const { card, tier } = es.run.deck[made.last]!;
    let uid = made.last;
    if (made.first !== null && es.run.deck[made.first] !== undefined) {
      const was = es.run.deck[made.first]!;
      s.lost = [...(s.lost ?? []), { card: was.card, upgraded: was.tier > 0 }];
      loseForRun(es, made.first);
      uid = createCard(es.run, card, tier, "run", gainPlace(es.state));
      es.log.emit({ e: "cardGained", card: uid, def: card, tier, lifetime: "run" });
      toDiscard(es, uid);
      s.company = { ...s.company, stamped: [...s.company.stamped, uid as number] };
    }
    if (!s.next.back.includes(uid)) s.next.back.push(uid);
    s.company = { ...s.company, fresh: [...(s.company.fresh ?? []).filter((u) => u !== uid), uid as number] };
  }
  partDid(es, "stamp_of_approval", deals);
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

/** What whoever came with her has done in this fight for the ones after it, in her health a fight: `before`, what the run held as the fight began. */
export function companyWorth(es: EncSim, s: LineState, before: Company, w: UsualFight): number {
  const eaten = w.landings * KINDS.reduce((n, k) => n + (s.company.eaten[k] - before.eaten[k]) * w.symbol(k), 0);
  const stamped = s.company.stamped.slice(before.stamped.length).reduce((n, u) => n + IN_HAND * Math.max(0, playWorth(es, u, w) - costOf(es, u) * w.energy), 0);
  return eaten + stamped;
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

/** What the card that waits is worth as it stands: a card more in every hand of the fight she plays it in, free, that goes off as often as it has waited and once. Nothing past this fight once it is out. */
export function waitsWorth(es: EncSim, s: LineState, w: UsualFight): number {
  const c = s.company.waits ?? null;
  return c === null || (c.out === true && es.enc.outcome !== null) ? 0 : OUT_TURNS * (w.card + costOf(es, c.uid) * w.energy + (c.turns + 1) * playWorth(es, c.uid, w));
}
