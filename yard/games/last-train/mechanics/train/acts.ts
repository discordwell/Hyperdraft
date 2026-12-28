// The one interpreter of the language (language.ts says what each act does): a card's Play side as it is played, its
// Couple side each time its car fires, and what a car, a fitting or a card played does as it hears something. Pure over
// `TrainCtx`. What each act does is its row's (rows.ts); here is what they share: where an act is done, how a number is
// read, and the order.
//
// - Where a hit lands: a Play side's on the card's target while it stands; a car's and a fitting's where the train aims
//   (`aim.ts`), read again at each hit, so a second hit goes on to the next foe once the first fells one.
// - Cows aboard add 1 each to every damage and Block number a Couple side prints, each time it is dealt or gained; and to its
//   Heat and its cards where something has them do so (`cowsGiving`).
// - Every act stops once the fight is over.

import type { Act, ActOf, By, Cond, Count, Hold, Listen, Share, Tally, TrainCtx } from "../types.ts";
import type { About } from "./hear.ts";
import { hear, replies, tallied } from "./hear.ts";
import { cowsAboard, held, holding, holdsNow } from "./holds.ts";
import type { Fell } from "./hire.ts";
import type { Chain } from "./run.ts";
import { newChain } from "./run.ts";
import { outOfReach, reachesFoes } from "./foe-words/beside.ts";
import { drunk, isBottle } from "./foe-words/bottles.ts";
import { settleFoes } from "./foes.ts";
import { isLastPlayed, playedActs, startsPlay, thrownFrom } from "./family/play.ts";
import { laysCounted, readsLays } from "./lays.ts";
import { dataOfCard } from "./side.ts";
import { actRow, tallyRow } from "./table.ts";
import type { From } from "./who.ts";
import { carriages, flatcarOf } from "./who.ts";

/**
 * Where an act is done: a Play side (its card and target, none for what it left to hear later); a Couple side (its card,
 * its flatcar, whether an activation fired it and the card whose act did, the card that began its chain, and whether it is
 * an answer rather than a fire); or a rule of what the run carries (its key, and its card for one a card in the deck does).
 */
export type ActAt =
  | { readonly face: "played"; readonly card: number; readonly target: number | null }
  | {
      readonly face: "coupled";
      readonly card: number;
      readonly flatcar: number;
      readonly activated: boolean;
      readonly by: number | null;
      readonly root: number;
      readonly heard: boolean;
    }
  | { readonly face: "bolted"; readonly key: string; readonly card?: number };

/** Whose an act is, as the log credits it: a card, or a fitting by its key. */
export const byOf = ({ at }: Pick<Doing, "at">): By => (at.face === "bolted" ? (at.card ?? at.key) : at.card);

/**
 * One side's acts under way: where, in which chain, what they answer; the health their hits took, and what the last act
 * that takes something took. `gone`: the carriages its last `destroy` took off, `tookCost` the energy their cards cost. `there`: the card of the carriage a `cows`
 * act is putting cows on now. `fell`: the foes its last hit felled.
 */
export type Doing = { readonly at: ActAt; readonly chain: Chain; readonly about: About | null; dealt: number; took: number; tookCost?: number; gone?: readonly Lines[]; readonly there?: number; fell?: Fell[] };

/** A card whose Play line a carriage does: the card, the flatcar it is laid on or stood on, and the tier it does it at. `by`: the card of the carriage that does another card's, which stands on that flatcar. */
export type Lines = { readonly card: number; readonly flatcar: number; readonly tier: 0 | 1; readonly by?: number };

/** Does a side's acts in order; those of a carriage that is not beside a foe's train, as `outOfReach` leaves them. Returns the health its own hits took (a fire's, for what hears damage dealt). */
export function doActs(ctx: TrainCtx, acts: readonly Act[], at: ActAt, chain: Chain = newChain("hand"), about: About | null = null): number {
  const d: Doing = { at, chain, about, dealt: 0, took: 0 };
  doAll(ctx, at.face === "coupled" && !reachesFoes(ctx, flatcarOf(ctx, at.card) ?? at.flatcar) ? outOfReach(acts) : acts, d);
  return d.dealt;
}

/** Some acts of the side under way, in order, each told to a reading that `sees` them (plays-now.ts, marks.ts). */
export function doAll(ctx: TrainCtx, acts: readonly Act[], d: Doing): void {
  for (const act of acts) {
    if (ctx.port.over()) return;
    const does = (): void => actRow(act.do).does(ctx, act as never, d);
    if (ctx.sees === undefined) does();
    else ctx.sees.act(act, d, does);
  }
}

/** A card is played: it counts among the turn's cards at once, its Play side is done at its tier, and then it is heard. */
export function playCard(ctx: TrainCtx, card: number, target: number | null): void {
  const nth = tallied(ctx, "played");
  ctx.s.turn.cards.push(card);
  startsPlay(ctx, card);
  const does = (): void => void doActs(ctx, playedActs(ctx, card), { face: "played", card, target });
  const by = thrownFrom(ctx, card);
  if (by === null) does();
  else replies(ctx, by, does);
  if (isBottle(ctx, card)) drunk(ctx, card);
  settleFoes(ctx);
  isLastPlayed(ctx, card);
  hear(ctx, "played", { card }, nth, newChain("hand"));
}

/**
 * A carriage's card does its Play line, `times` times over (language.ts `playLine`, `bothLines`): its Play side, with no
 * target, and answering to the carriage (`about`), so that it is no card from the hand. Nothing is played and nothing hears
 * a play. Each time over it may activate each carriage once, as a card played may; what is deaf in the chain stays so.
 * One nobody knows, in a reading of the turn ahead (types.ts `blind`), does nothing; a card played, which a carriage does
 * again, everybody knows, wherever it lies by then. A foe whose train runs beside hers it reaches from the place it is laid
 * or stood on, as any work of a carriage does.
 */
export function doesPlayLine(ctx: TrainCtx, { card, flatcar, tier, by }: Lines, times: number, chain: Chain): void {
  const c = dataOfCard(ctx, card);
  if (c === null || (by === undefined && ctx.s.blind?.includes(card) === true)) return;
  if (by === undefined) ctx.s.lined = [...(ctx.s.lined ?? []).filter((x) => x !== card), card];
  for (let i = 0; i < times && !ctx.port.over(); i++) {
    ctx.sees?.line?.(card, flatcar, by);
    ctx.port.emit("line", by ?? 0, { card, flatcar });
    const acts = c.data.played[tier];
    const dealt = doActs(ctx, reachesFoes(ctx, flatcar) ? acts : outOfReach(acts), { face: "played", card, target: null }, { ...chain, pairs: new Set() }, { card, flatcar });
    ctx.port.emit("lined", dealt, { card, flatcar });
  }
}

/** The most a count reads, and an act's number comes to: Heat for each Heat, or a hit that doubles for each card drawn, else runs past every number there is. */
export const NUMBER_MOST = 9_999;
/** The most times over a count makes an act do its work: past it no foe stands, and the page would wait on the reading. */
export const ROUNDS_MOST = 99;
export const capped = (n: number): number => Math.min(NUMBER_MOST, n);

/** A count's number now (language.ts `Tally`). One that counts the cards laid holds them where they are: they are no longer to be taken back. */
export function tally(ctx: TrainCtx, d: Doing, of: Tally): number {
  if (readsLays(of)) laysCounted(ctx);
  return capped(tallyRow(of).reads(ctx, d));
}

/** A `Count` as it stands now. `cows`: what each number it prints is more by, where cows add to it: damage and Block, and with a `cowsGive` Heat and cards. */
export function amount(ctx: TrainCtx, d: Doing, c: Count, cows = 0): number {
  let n = c.n + cows;
  if (c.per !== undefined) {
    const has = tally(ctx, d, c.per);
    n = c.every === undefined ? n * has : c.up === true ? Math.ceil((n * has) / c.every) : n * Math.floor(has / c.every);
  }
  if (c.plus !== undefined) n += c.plus + cows;
  return capped(c.least === undefined ? n : Math.max(n, c.least));
}

/** What an act's `equal` comes to now. */
export const shareOf = (ctx: TrainCtx, d: Doing, equal: Share | undefined): number => (equal === undefined ? 0 : Math.floor((tally(ctx, d, equal.of) * equal.bps) / 10000));

/** How many times over an act does its work for a count. */
export const roundsOf = (ctx: TrainCtx, d: Doing, of: Tally): number => Math.min(ROUNDS_MOST, tally(ctx, d, of));

/** Whether what a condition asks is so. */
export const holdsTrue = (ctx: TrainCtx, d: Doing, when: Cond): boolean => tally(ctx, d, when.count) >= (when.least ?? 1);

/** What the cows add to each damage and Block number of a coupled card. */
export function cowsFor(ctx: TrainCtx, card: number): number {
  const aboard = cowsAboard(ctx, card);
  return aboard === 0 ? 0 : aboard * holding(ctx, "cowsCount", 1);
}

/** The same for the side under way: a Play side counts none. */
export function cowsOf(ctx: TrainCtx, d: Doing): number {
  return d.at.face === "coupled" ? cowsFor(ctx, d.at.card) : 0;
}

/** What the cows add to the Heat and the cards of the side under way: as much as to its damage, where something has them do so for its carriage (language.ts `cowsGive`). */
export function cowsGiving(ctx: TrainCtx, d: Doing): number {
  return d.at.face === "coupled" && cowsGiveOn(ctx, flatcarOf(ctx, d.at.card) ?? d.at.flatcar) ? cowsFor(ctx, d.at.card) : 0;
}

/** Whether something has the cows aboard the carriage on this place add to its Heat and its cards. */
export const cowsGiveOn = (ctx: TrainCtx, flatcar: number): boolean => held(ctx, "cowsGive").some((h) => h.rule.who === undefined || carriages(ctx, h.rule.who, h).includes(flatcar));

/** The place an act's names are read from: the car's that does it, none for a card played or a fitting. */
export const fromOf = (d: Doing): From => ({ flatcar: d.at.face === "coupled" ? d.at.flatcar : null, card: d.at.face === "coupled" ? d.at.card : null, heard: d.about?.flatcar ?? null });

/** What an event of these acts is about: their card, and its flatcar if it is a car. */
export const aboutOf = (d: Doing): { readonly card?: number; readonly flatcar?: number } => (d.at.face === "coupled" ? { card: d.at.card, flatcar: d.at.flatcar } : d.at.face === "played" ? { card: d.at.card } : {});

/** `on` and `while`: on a Couple side they are rules, read where they are heard and where they hold. A card played, or an answer, leaves one for as long as it says. */
export function stay(ctx: TrainCtx, said: Listen | Hold, d: Doing): void {
  if (d.at.face === "coupled" && !d.at.heard) return;
  const by = d.at.face === "bolted" ? 0 : d.at.card;
  const rule = said.do === "while" ? leftBy(ctx, said, by) : said;
  if (rule === null) return;
  const when = `+${ctx.port.turn()}.${ctx.s.turn.cards.length}`;
  ctx.s.lasting.push({ key: `${when}.${ctx.s.lasting.filter((l) => l.key.startsWith(`${when}.`)).length}`, by, rule, till: rule.till ?? "fight", ...(rule.uses === undefined ? {} : { left: rule.uses }) });
}

/** What a card keeps its count under, of a rule it leaves only so often a fight. */
const leaves = (card: number, what: Hold["what"]): string => `${card}/leaves/${what}`;
/** Whether a card has left this rule as often as it may this fight (`first` with `inFight`): played again, it leaves none. */
export const leftOften = (ctx: TrainCtx, rule: Hold, card: number): boolean => rule.inFight === true && (ctx.s.fight.used[leaves(card, rule.what)] ?? 0) >= (rule.first ?? Infinity);

/** The rule a card leaves now, or null once it has left it as often as it may this fight. It goes by the card: two of a kind have each their own times. */
function leftBy(ctx: TrainCtx, said: Hold, card: number): Hold | null {
  if (said.inFight !== true || said.first === undefined) return said;
  if (leftOften(ctx, said, card)) return null;
  const { used } = ctx.s.fight;
  const key = leaves(card, said.what);
  used[key] = (used[key] ?? 0) + 1;
  // Its count is kept here: what stays holds for as long as it says.
  const { first: _first, inFight: _inFight, ...rule } = said;
  return rule as Hold;
}

/** `if`. */
export function ask(ctx: TrainCtx, act: ActOf<"if">, d: Doing): void {
  doAll(ctx, holdsTrue(ctx, d, act.when) ? act.then : (act.else ?? []), d);
}
