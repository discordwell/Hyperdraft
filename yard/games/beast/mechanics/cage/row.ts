// The places of the cards of his hand, which the page draws them in and SCP-106 goes along (foes/scp_106.ts): one reading
// for both, so the card that stands next on the page is the card he goes to next.

/**
 * Each hand card's slot: the one it had earlier this turn (`kept`), else the first slot no card holds. A card played
 * leaves its slot empty until the turn ends, so the card beside it does not slide under the pointer. Regression (round
 * 1's looker-screen, 2026-12-11): the hand closed up after a click play, a card slid under the pointer, and a second
 * click played a card the player had not aimed at. So a card drawn in the turn fills a place left empty earlier, and
 * never the one the card just played (`just`) left under the pointer. Regression (a first-time player, 2026-12-22): it
 * always went to the row's end, and Packed House's draw stood behind a hole two cards wide.
 */
export function slotsOf(kept: ReadonlyMap<number, number>, hand: readonly number[], just: number | null): ReadonlyMap<number, number> {
  const now = new Set(hand);
  const spots = new Map<number, number>();
  for (const uid of hand) {
    const was = kept.get(uid);
    if (was !== undefined && ![...spots.values()].includes(was)) spots.set(uid, was);
  }
  const taken = new Set(spots.values());
  for (const [uid, i] of kept) if (!now.has(uid) && ![...spots.values()].includes(i)) spots.set(uid, i);
  if (just !== null && spots.has(just)) taken.add(spots.get(just)!);
  let next = 0;
  for (const uid of hand) {
    if (spots.has(uid)) continue;
    while (taken.has(next)) next++;
    spots.set(uid, next);
    taken.add(next);
  }
  return spots;
}

/** The card that stands next after a slot, of these, round to the row's first; null for none. */
export function nextIn(row: ReadonlyMap<number, number>, slot: number, of: readonly number[]): number | null {
  const stand = of.filter((uid) => row.has(uid)).sort((a, b) => row.get(a)! - row.get(b)!);
  return stand.find((uid) => row.get(uid)! > slot) ?? stand[0] ?? null;
}
