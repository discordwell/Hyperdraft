// Whoever quit the Management and came up out of the undercity with her: the one part the side road holds (content/map.ts
// `detours`), one of three a run. Each does for her in every fight from then on what it did to her down there, and keeps
// what it has done in the run (`LineRun.company`):
//
// - the Can of Worms (Brother Many's Handful) eats the first card she plays each fight, for good, and every line starts
//   with the symbols of all it has eaten on the bar: a deck that gets smaller, and lands for more each time it does;
// - Finders Keepers (Lost Property) takes the last card left in her hand each turn, and the next fight starts with all it
//   took in her hand, free;
// - the Stamp of Approval (the Inspector) makes the last trick of a landing that beats her best one free for good.
//
// The first card, the one left over, the last trick: three hands on one turn. Their names and words are `parts.ts`'s.

import type { CardUid, EncSim } from "../../../../packages/core/src/index.ts";
import { defOf, faceOf, toExhausted, toHandOrDiscard } from "../../../../packages/core/src/index.ts";
import { part } from "../../content/keys.ts";
import type { Bar, Company, LineState } from "../types.ts";
import { KINDS, barSize, emptyBar } from "../types.ts";
import type { UsualFight } from "./parts.ts";
import { cardLineOf, symbolsAt } from "./data.ts";
import { partDid } from "./parts.ts";

export const NO_COMPANY: Company = { eaten: emptyBar(), best: 0, stamped: [], put: [], free: [] };

/** Whether nobody has done anything yet: a run without them keeps nothing of it. */
export const noCompany = (c: Company): boolean => c.best === 0 && barSize(c.eaten) === 0 && c.put.length === 0 && c.stamped.length === 0;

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

/** The card Lost Property takes if her turn ends now: the last in her hand that is hers for the run. */
export function takesNow(es: EncSim): CardUid | null {
  if (!holds(es, "finders_keepers")) return null;
  return es.enc.piles.hand.findLast((h) => es.run.deck[h.uid]?.lifetime === "run")?.uid ?? null;
}

/** Her turn has ended, or the fight with it: the card left over is put by for the next fight. */
export function takesLeft(es: EncSim, s: LineState): void {
  const uid = takesNow(es);
  if (uid === null) return;
  toExhausted(es, uid);
  s.company = { ...s.company, put: [...s.company.put, uid as number], free: s.company.free.filter((u) => u !== uid) };
  partDid(es, "finders_keepers", s.company.put.length);
}

/** A line starts with what the worms have eaten on the bar already (`state.ts`), and they are seen to. */
export function wormsStart(es: EncSim, s: LineState): void {
  if (holds(es, "can_of_worms")) partDid(es, "can_of_worms", barSize(s.company.eaten));
}

/** A fight opens with whoever came up with her: the worms, and what was put by is in her hand, free. */
export function companyOpens(es: EncSim, s: LineState): void {
  wormsStart(es, s);
  if (s.company.put.length === 0) return;
  // One that left her deck since (sold, eaten, taken out) is put by no longer.
  const back = s.company.put.filter((u) => es.run.deck[u as CardUid] !== undefined);
  for (const u of back) toHandOrDiscard(es, u as CardUid);
  s.company = { ...s.company, put: [], free: back };
}

/** Whether somebody has seen to it that this card costs nothing: stamped, or put by and not played since. */
export const costsNothing = (s: LineState, card: CardUid): boolean => s.company.stamped.includes(card as number) || s.company.free.includes(card as number);

/** A card has been played: one that was put by is an ordinary card again. */
export function playedOnce(s: LineState, card: CardUid): void {
  if (s.company.free.includes(card as number)) s.company = { ...s.company, free: s.company.free.filter((u) => u !== card) };
}

/** A landing of `deals`: one that beats her best is stamped, and its last trick that still costs something is free for good. */
export function stamps(es: EncSim, s: LineState, deals: number): void {
  if (!holds(es, "stamp_of_approval") || deals <= s.company.best) return;
  const costs = (uid: number): boolean => es.run.deck[uid as CardUid]?.lifetime === "run" && !s.company.stamped.includes(uid) && (faceOf(es.game, es.run, uid as CardUid)?.cost ?? 0) > 0;
  const last = s.cards.findLast((c) => !c.plain && costs(c.uid));
  s.company = { ...s.company, best: deals, stamped: last === undefined ? s.company.stamped : [...s.company.stamped, last.uid] };
  partDid(es, "stamp_of_approval", deals);
}

/** What a card of hers costs, or nothing once it is hers no more. */
const costOf = (es: EncSim, u: number): number => (es.run.deck[u as CardUid] === undefined ? 0 : (faceOf(es.game, es.run, u as CardUid)?.cost ?? 0));

/** What whoever came with her has done in this fight for the ones after it, in her health a fight: `before`, what the run held as the fight began. */
export function companyWorth(es: EncSim, s: LineState, before: Company, w: Pick<UsualFight, "symbol" | "energy" | "card" | "landings">): number {
  const eaten = w.landings * KINDS.reduce((n, k) => n + (s.company.eaten[k] - before.eaten[k]) * w.symbol(k), 0);
  // A card is in her hand about once a fight, and saves its energy then.
  const stamped = s.company.stamped.slice(before.stamped.length).reduce((n, u) => n + costOf(es, u) * w.energy, 0);
  return eaten + stamped;
}

/** What the cards put by are worth in the next fight: a card more in that hand, and the energy it does not cost. */
export const putWorth = (es: EncSim, s: LineState, w: Pick<UsualFight, "energy" | "card">): number => s.company.put.reduce((n, u) => n + w.card + costOf(es, u) * w.energy, 0);
