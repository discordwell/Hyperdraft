// What a card of her hand brings to the line now, past what is its own: the points her parts add by the turn and by her
// debts, how many times over the place counts them, and how often all of it happens. The card says it as it is played by the
// same (`cardop.ts` `join`, `linePlaying`; `landing.ts` `counted`), so what stands on a card in the hand is what comes.
//
// Regression (played at Lord Alabaster's, 2026-12-24): a flip said +39 in the hand and lay in the line for 78.

import type { CardUid, EncSim } from "../../../../packages/core/src/index.ts";
import { defOf, faceOf, playCost } from "../../../../packages/core/src/index.ts";
import { blessingsCounted } from "../state.ts";
import type { Brings, LineState, LineView } from "../types.ts";
import { barSize } from "../types.ts";
import { holds, printOf } from "./bar.ts";
import { PONY_TIMES, isPony } from "./boards.ts";
import { cardLineOf } from "./data.ts";
import { clausesOf, lasts } from "./effects.ts";
import { NTH, numberWord } from "./say.ts";
import { netTakes } from "./spot-verbs.ts";
import { spotNet, spotOwes } from "./spots.ts";
import { shareNext, wornBar } from "./stale.ts";
import type { Played } from "./tried.ts";
import { triedNow } from "./tried.ts";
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

/** That it goes off so often, why, and that what the card says is all of it. */
const oftenSaid = (goes: number, waits: number, free: boolean, pays: ReturnType<typeof lasts> = null): string | null =>
  goes === 1 ? null : `${waits > 0 ? "It has waited in your hand: it goes off" : free ? "It costs you nothing, so it happens" : "It happens"} ${goes === 2 ? "twice" : `${numberWord(goes)} times`}, and its numbers are for ${goes === 2 ? "both" : `all ${numberWord(goes)}`}.${waits > 0 && pays !== null ? ` Its ${pays} comes once.` : ""}`;

const triedOf = ({ now, piece }: Played): Pick<Brings, "now" | "piece"> => ({ now, ...(piece === null ? {} : { piece }) });

/** What the fight makes of a card of her hand if she plays it now; nothing of one that lies elsewhere. */
export function bringsNow(es: EncSim, s: LineState, uid: CardUid): Brings {
  if (!es.enc.piles.hand.some((h) => h.uid === uid)) return NOTHING_MORE;
  const inst = es.run.deck[uid], face = inst === undefined ? null : faceOf(es.game, es.run, uid), def = inst === undefined ? null : defOf(es.game, es.run, uid);
  if (inst === undefined || face === null || def === null || def.type === "junk") return NOTHING_MORE;
  // A Style brings nothing to the line, but the place counts it as any card, and may hit her for it. Regression (dealt, 2026-12-28): Wax was the
  // eighth card, the pot boiled over for 12, and nothing on it said so.
  if (def.type === "habit") {
    const { now } = triedNow(es, s, uid, 1, 0);
    return now.hits > 0 || now.bail !== undefined ? { ...NOTHING_MORE, now } : NOTHING_MORE;
  }
  // The card that waited in her hand goes off once more for each turn it did (`company.ts` `waited`), and all else that does it again adds to that.
  const waits = s.company.waits?.uid === (uid as number) ? s.company.waits.turns : 0, d = cardLineOf(es.game, def);
  if (d === null) return { ...NOTHING_MORE, goes: 1 + waits, waits, again: oftenSaid(1 + waits, waits, false, lasts(es, uid)), ...triedOf(triedNow(es, s, uid, 1 + waits, 0)) };
  const print = printOf(es, s, d, inst.tier), put = wornBar(print, shareNext(es, s, uid).n), isTrick = barSize(put) > 0;
  const { twin, pony } = barSize(print) > 0 ? againNow(es, s, playCost(es, uid, face)) : { twin: 0, pony: 0 };
  const goes = 1 + waits + twin + pony + (isTrick ? firstAgain(es, s) : 0);
  const net = spotNet(es, s), costs = isTrick ? goes * netTakes(net, put) : 0, priced = isTrick ? spotOwes(es, s, put) : null;
  const tried = triedNow(es, s, uid, goes, costs + (priced?.costs ?? 0)), { over, words, hushed, says, jam } = tried;
  const again = { goes, waits, again: oftenSaid(goes, waits, twin > 0, lasts(es, uid)), ...triedOf(tried), ...(costs > 0 ? { netted: { kind: net!.over!, costs } } : {}), ...(priced === null ? {} : { priced }) };
  if (!isTrick) return { ...NOTHING_MORE, ...again, ...(barSize(print) > 0 ? { bare: true } : {}) };
  const { nose, cracked } = partsBring(es, s, uid), each = over.reduce((a, n) => a + n, 0) / Math.max(1, over.length);
  // Whoever hushes one trick of the turn hushes that one of them, and on a heckled turn each after the first is a trick like the last.
  const quiet = goes === 1 || hushed.length === 0 ? null : hushed.length === 1 ? `The ${NTH[hushed[0]! + 1]!} time scores nothing.` : "Only the first time scores.";
  const from = [quiet, says, ...(nose > 0 ? [`${nose} more from the Shrine Nose, for a turn's first trick.`] : []), ...(cracked > 0 ? [`${cracked} more from the Cracked Deck.`] : []), ...(jam > 0 ? [`${jam} more from the Jammed Scoreboard, so it has as many as the first card.`] : [])].filter((x) => x !== null);
  const times = over.length > 0 && Number.isInteger(2 * each) ? each : 1;
  return { adds: nose + cracked, times, ...(times === 0 || words === null || words === times || !Number.isInteger(2 * words) ? {} : { words }), from: from.length === 0 ? null : from.join(" "), ...again };
}

/** The cards of her hand of which the fight makes anything now, by uid. */
export const handBrings = (es: EncSim, s: LineState): LineView["brings"] =>
  Object.fromEntries(es.enc.piles.hand.map((h) => [String(h.uid), bringsNow(es, s, h.uid)] as const).filter(([, b]) => b.now !== undefined));
