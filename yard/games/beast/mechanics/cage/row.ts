// The places of the cards of his hand, which the page draws them in and SCP-106 goes along (foes/scp_106.ts): one reading
// for both, so the card that stands next on the page is the card he goes to next.

/**
 * Each hand card's place in the order of the row: the one it had earlier this turn (`kept`, a card taken back too), and
 * after all of them the cards that came since, so that none ever changes places with another. The page closes up what a
 * played card leaves (asked for so, 2026-12-23: the next one comes to its place, new ones come in at the right end).
 */
export function slotsOf(kept: ReadonlyMap<number, number>, hand: readonly number[]): ReadonlyMap<number, number> {
  const spots = new Map(kept);
  let next = Math.max(-1, ...kept.values()) + 1;
  for (const uid of hand) if (!spots.has(uid)) spots.set(uid, next++);
  return spots;
}

/** The card that stands next after a slot, of these, round to the row's first; null for none. */
export function nextIn(row: ReadonlyMap<number, number>, slot: number, of: readonly number[]): number | null {
  const stand = of.filter((uid) => row.has(uid)).sort((a, b) => row.get(a)! - row.get(b)!);
  return stand.find((uid) => row.get(uid)! > slot) ?? stand[0] ?? null;
}
