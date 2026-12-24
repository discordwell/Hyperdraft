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
import { numberWord } from "./say.ts";
import { spotCounts, spotCountsSays } from "./spots.ts";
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
  const put = wornBar(printOf(es, s, d, inst.tier), shareNext(es, s, uid));
  if (barSize(put) === 0) return NOTHING_MORE;
  const { nose, cracked } = partsBring(es, s, uid);
  const laid: LineCard = { uid: uid as number, key: d.key, tier: inst.tier, points: 0, plain: false, put, nth: s.tricksThisTurn + 1 };
  const times = spotCounts(es, s, null)(laid);
  const { twin, pony } = againNow(es, s, playCost(es, uid, face));
  const from = [...(times === 1 ? [] : [spotCountsSays(es, s, laid)]), ...(nose > 0 ? [`${nose} more from the Shrine Nose, for a turn's first trick.`] : []), ...(cracked > 0 ? [`${cracked} more from the Cracked Deck.`] : [])].filter((x) => x !== null);
  const goes = 1 + twin + pony + firstAgain(es, s);
  return { adds: nose + cracked, times, from: from.length === 0 ? null : from.join(" "), goes, again: goes === 1 ? null : `${twin > 0 ? "It costs you nothing, so it" : "It"} happens ${goes === 2 ? "twice" : `${numberWord(goes)} times`}.` };
}

/** The cards of her hand of which the fight makes anything now, by uid. */
export const handBrings = (es: EncSim, s: LineState): LineView["brings"] =>
  Object.fromEntries(es.enc.piles.hand.map((h) => [String(h.uid), bringsNow(es, s, h.uid)] as const).filter(([, b]) => b.adds !== 0 || b.times !== 1 || b.goes !== 1));
