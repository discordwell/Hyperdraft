// What is in her hands where she is seen whole and nothing is done: on the page of the end, and in the comic, which had five plain arms there whatever she had
// become (two players, 2026-12-28). None of this knows how it is drawn.

import { CARDS } from "../content/cards.ts";
import type { Observation } from "../rules/observe.ts";
import { partIn } from "../look/parts.ts";
import { type Pile, faceOf, piles } from "./face.ts";

/** What she has grown and taken on the way, the last of it first: neither what she set out with, nor what no hand is painted with yet. */
const grown = (obs: Observation): readonly Pile[] => {
  const had = new Map<string, Pile>();
  for (const { card, n, uids } of piles(obs.deck.filter((c) => (c.level > 0 || CARDS[c.id]?.rarity !== "starter") && (faceOf(c).family !== "taken" || partIn(c.id) !== null)))) { const old = had.get(card.id); had.set(card.id, { card, n: n + (old?.n ?? 0), uids: [...(old?.uids ?? []), ...uids] }); }
  return [...had.values()].toReversed();
};
/** So many arms are drawn at most. */
const MOST = 8;
/** For each arm, from her stern to her bow, what is in its hand; null: nothing. A hand that `keeps` a part has it still; what else she got goes into the others, the last of it first, six in all; and where she has arrived none is empty as long as there is anything of hers for it. */
export function inHands(obs: Observation, won: boolean, keeps: readonly (string | null)[] | null = null): readonly (Pile | null)[] {
  const many = Math.max(1, Math.min(MOST, keeps?.length ?? obs.arms.length)), own = piles(obs.deck.filter((c) => partIn(c.id) !== null)), all = Array.from({ length: many }, (_, n) => n);
  // What several hands have kept is in each of them once, and what there is more of it in the first.
  const held = all.flatMap((n) => { const pile = own.find((p) => p.card.id === keeps?.[n]); return pile === undefined ? [] : [{ n, pile }]; }), kept = new Map(held.map(({ n, pile }) => { const same = held.filter((q) => q.pile === pile); return [n, { ...pile, n: same[0]!.n === n ? pile.n - same.length + 1 : 1 }]; }));
  const left = [...grown(obs), ...(won ? piles(obs.deck.filter((c) => c.level === 0 && CARDS[c.id]?.rarity === "starter")) : [])].filter((p) => ![...kept.values()].some((q) => q.card.id === p.card.id)); let room = (won ? many : 6) - kept.size;
  return all.map((n) => kept.get(n) ?? (room-- > 0 ? (left.shift() ?? null) : null));
}
/** The same as the comic writes it down: the id of each part, "" for none. */
export const armsOf = (obs: Observation, /** What was in them as the fight ended: without those that were there for that fight only, and one that was out of it has nothing. */ keeps: readonly string[] | null = null): readonly string[] => inHands(obs, true, keeps === null ? null : obs.arms.map((_, i) => keeps[i] ?? null)).map((p) => p?.card.id ?? "");
