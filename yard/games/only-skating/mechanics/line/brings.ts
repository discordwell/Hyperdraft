// What a card of her hand brings to the line now, past what is its own: the points her parts add by the turn and by her
// debts, how many times over the place counts them, and how often all of it happens. The card says it as it is played by the
// same (`cardop.ts` `join`, `linePlaying`; `landing.ts` `counted`), so what stands on a card in the hand is what comes.
//
// Regression (played at Lord Alabaster's, 2026-12-24): a flip said +39 in the hand and lay in the line for 78.

import type { CardUid, EncSim } from "../../../../packages/core/src/index.ts";
import { defOf, faceOf, playCost } from "../../../../packages/core/src/index.ts";
import { blessingsCounted } from "../state.ts";
import type { Brings, LineCard, LineState, LineView } from "../types.ts";
import { barSize } from "../types.ts";
import { holds, printOf } from "./bar.ts";
import { PONY_TIMES, isPony } from "./boards.ts";
import { cardLineOf } from "./data.ts";
import { clausesOf } from "./effects.ts";
import { hushedNow } from "./habits.ts";
import { NTH, numberWord } from "./say.ts";
import { netTakes } from "./spot-verbs.ts";
import { spotCounts, spotCountsSays, spotNet } from "./spots.ts";
import { shareNext, wornBar } from "./stale.ts";
import { lineTuning } from "./tuning.ts";

/** The points a trick has from her parts for being the turn's first and for the blessings she holds. */
export function partsBring(es: EncSim, s: LineState, uid: CardUid): { readonly nose: number; readonly cracked: number } {
  const t = lineTuning(es.game).parts;
  return {
    nose: s.tricksThisTurn === 0 && holds(es, "shrine_nose") ? t.shrineNose * (faceOf(es.game, es.run, uid)?.cost ?? 0) : 0,
    cracked: holds(es, "cracked_deck") ? t.crackedDeck * blessingsCounted(es) : 0,
  };
}

/** How often a trick happens once more as it is played: under the Twin Tail for costing nothing, and on the board of one trick a turn. */
export const againNow = (es: EncSim, s: LineState, cost: number): { readonly twin: number; readonly pony: number } => ({
  twin: cost <= 0 && holds(es, "twin_tail") ? 1 : 0,
  pony: isPony(es.game) && s.tricksThisTurn === 0 ? PONY_TIMES - 1 : 0,
});

/** And how often once more for being the turn's first, by what the Styles in play say. */
const firstAgain = (es: EncSim, s: LineState): number =>
  s.tricksThisTurn > 0 ? 0 : es.enc.piles.habits.reduce((n, uid) => n + clausesOf(es, uid).filter((c) => c.on === "first" && c.do.some((d) => d.act === "twice")).length, 0);

const NOTHING_MORE: Brings = { adds: 0, times: 1, from: null, goes: 1, again: null };

/** What the fight makes of a card of her hand if she plays it now. */
export function bringsNow(es: EncSim, s: LineState, uid: CardUid): Brings {
  const inst = es.run.deck[uid], face = inst === undefined ? null : faceOf(es.game, es.run, uid);
  const d = inst === undefined ? null : cardLineOf(es.game, defOf(es.game, es.run, uid));
  if (inst === undefined || face === null || d === null) return NOTHING_MORE;
  const print = printOf(es, s, d, inst.tier), put = wornBar(print, shareNext(es, s, uid)), isTrick = barSize(put) > 0;
  const { twin, pony } = barSize(print) > 0 ? againNow(es, s, playCost(es, uid, face)) : { twin: 0, pony: 0 };
  // The card that waited in her hand goes off once more for each turn it did (`company.ts` `waited`), and all else that does it again adds to that.
  const waits = s.company.waits?.uid === (uid as number) ? s.company.waits.turns : 0, goes = 1 + waits + twin + pony + (isTrick ? firstAgain(es, s) : 0);
  const often = waits > 0 ? `It has waited in your hand: it goes off ${goes} times.` : `${twin > 0 ? "It costs you nothing, so it" : "It"} happens ${goes === 2 ? "twice" : `${numberWord(goes)} times`}.`;
  const net = spotNet(es, s), costs = isTrick ? goes * netTakes(net, put) : 0;
  const again = { goes, again: goes === 1 ? null : often, ...(costs > 0 ? { netted: { kind: net!.over!, costs } } : {}) };
  if (!isTrick) return { ...NOTHING_MORE, ...again, ...(barSize(print) > 0 ? { bare: true } : {}) };
  const { nose, cracked } = partsBring(es, s, uid);
  // Each time is the turn's next trick: at the Masks the third done twice is its own fourth (2026-12-24: +0 stood on a card that brought 18).
  const laid = Array.from({ length: goes }, (_, i): LineCard => ({ uid: uid as number, key: d.key, tier: inst.tier, points: 0, plain: false, put, nth: s.tricksThisTurn + 1 + i }));
  const then = { ...s, cards: [...s.cards, ...laid] }, places = spotCounts(es, then, null);
  // Whoever hushes one trick of the turn hushes that one of them, and on a heckled turn each after the first is a trick like the last.
  const hushed = laid.flatMap((_, i) => (hushedNow(es, { ...s, tricksThisTurn: s.tricksThisTurn + i }) || (i > 0 && s.heckled) ? [i] : []));
  const counts = laid.map((c, i) => (hushed.includes(i) ? 0 : places(c))), each = counts.reduce((a, n) => a + n, 0) / goes, odd = laid.find((c) => places(c) !== 1);
  const quiet = goes === 1 || hushed.length === 0 ? null : hushed.length === 1 ? `The ${NTH[hushed[0]! + 1]!} time scores nothing.` : "Only the first time scores.";
  const from = [quiet, ...(odd === undefined ? [] : [spotCountsSays(es, then, odd)]), ...(nose > 0 ? [`${nose} more from the Shrine Nose, for a turn's first trick.`] : []), ...(cracked > 0 ? [`${cracked} more from the Cracked Deck.`] : [])].filter((x) => x !== null);
  return { adds: nose + cracked, times: Number.isInteger(2 * each) ? each : 1, from: from.length === 0 ? null : from.join(" "), ...again };
}

/** The cards of her hand of which the fight makes anything now, by uid. */
export const handBrings = (es: EncSim, s: LineState): LineView["brings"] =>
  Object.fromEntries(es.enc.piles.hand.map((h) => [String(h.uid), bringsNow(es, s, h.uid)] as const).filter(([, b]) => b.adds !== 0 || b.times !== 1 || b.goes !== 1 || b.bare === true || b.netted !== undefined));
