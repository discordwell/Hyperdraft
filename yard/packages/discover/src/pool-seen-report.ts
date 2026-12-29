// The pool census judged (src/pool-seen.ts), for the advice under `pnpm yard playable`: which groups a player can count on. The whole count
// of any game is `pnpm yard pools` (packages/count).

import type { PoolSeenMeasured, Rarity, RelicKind, SeenReading, SeenSlot } from "./pool-seen.ts";
import { RARITIES, RELIC_KINDS } from "./pool-seen.ts";

/** A group a player can count on: a rarity of cards (never commons) or a kind of relics, and a named slot. */
export type CountedOn =
  | { readonly what: "group"; readonly kind: "card" | "relic"; readonly group: Rarity | RelicKind; readonly reading: SeenReading }
  | { readonly what: "slot"; readonly slot: SeenSlot };

/** The groups whose drawn chance is over the line, and the named slots shown in more runs than the line. */
export function countedOn(m: PoolSeenMeasured, line: number): CountedOn[] {
  const out: CountedOn[] = [];
  for (const r of RARITIES) if (r !== "common" && m.cards[r].pool > 0 && m.cards[r].chance > line) out.push({ what: "group", kind: "card", group: r, reading: m.cards[r] });
  for (const k of RELIC_KINDS) {
    const x = m.relics[k];
    if (x !== undefined && x.pool > 0 && x.chance > line) out.push({ what: "group", kind: "relic", group: k, reading: x });
  }
  for (const s of m.slots) if (s.runs > line) out.push({ what: "slot", slot: s });
  return out;
}

/** A group whose runs are shown the same ones again and again, and what an even draw from its pool would show. */
export type SameAgain = { readonly kind: "card" | "relic"; readonly group: Rarity | RelicKind; readonly reading: SeenReading; readonly even: number };

/**
 * The groups (every rarity of cards, every kind of relics) whose runs show far fewer different ones than an even draw
 * from the pool at the same offers: the played chance under `share` of the closed form (the HX check; LN332, "A run does
 * not show the player the same cards again and again"). An offer rule that picks a few each run and shows them again
 * and again keeps a given one's chance low, so the count-on line never sees it.
 */
export function sameAgain(m: PoolSeenMeasured, share: number): SameAgain[] {
  const out: SameAgain[] = [];
  const read = (kind: "card" | "relic", group: Rarity | RelicKind, x: SeenReading | undefined): void => {
    if (x === undefined || x.pool <= 1 || x.offers < 2 || x.chance >= share * x.closedByOffer) return;
    out.push({ kind, group, reading: x, even: x.pool * x.closedByOffer });
  };
  for (const r of RARITIES) read("card", r, m.cards[r]);
  for (const k of RELIC_KINDS) read("relic", k, m.relics[k]);
  return out;
}
