/** How large cards lie when all of them are to be seen at once. */

const TALL = 1.4; // a card, for its width

/** The widest a card can be so that `groups` of them, each beginning a line of its own, all lie within `wide` by `high`, and how
 *  many then lie in a line. No narrower than `least`, where the rest has to be scrolled to; `head` is what stands over a group. */
export function fit(groups: number[], wide: number, high: number, { most, least, gap, head = 0 }: { most: number; least: number; gap: number; head?: number }): { card: number; across: number } {
  const last = Math.max(1, Math.floor((wide + gap) / (least + gap)));
  let best = { card: 0, across: 1 };
  for (let across = 1; across <= last; across++) {
    const card = Math.floor(Math.min(most, (wide - (across - 1) * gap) / across)), lines = groups.reduce((sum, n) => sum + Math.ceil(n / across), 0);
    if (card >= best.card && lines * (card * TALL + gap) + groups.length * head <= high) best = { card, across };
  }
  return best.card ? { ...best, across: Math.min(best.across, Math.max(1, ...groups)) } : { card: least, across: last };
}
