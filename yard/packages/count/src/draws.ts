// A million draws: how a deck comes to hand, with no foe and no rule but these. What drawing and thinning are worth to a
// pair of cards is a sum anybody can do for one hand and nobody for a deck that draws; so it is played, a second a deck.

/** A deck in five numbers. `draws`: cards that draw `each` more and cost `cost` energy. */
export type Deck = {
  readonly cards: number;
  /** The pieces of a combination, all wanted in hand on one turn. */
  readonly pieces: number;
  readonly draws?: number;
  readonly each?: number;
  readonly cost?: number;
  readonly hand?: number;
  readonly energy?: number;
  /** What the pieces cost together: energy the drawing may not spend. */
  readonly keep?: number;
};
export type Came = {
  /** The share of fights in which every piece had been in hand together by turn 1, 2, 3... */
  readonly by: readonly number[];
  /** Cards seen on a turn, on average, and the share of turns on which the whole deck was. */
  readonly seen: number;
  readonly whole: number;
};

export function came({ cards, pieces, draws = 0, each = 2, cost = 1, hand = 5, energy = 3, keep = 0 }: Deck, fights = 100_000, turns = 8, seed = 1): Came {
  // A card is its number: the pieces first, then what draws, then the rest.
  const pile = new Uint8Array(cards);
  const by = new Float64Array(turns);
  let seen = 0;
  let whole = 0;
  let played = 0;
  let s = seed | 0 || 1;
  const roll = (n: number): number => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) % n;
  };
  for (let f = 0; f < fights; f++) {
    for (let i = 0; i < cards; i++) pile[i] = i;
    // pile[0 .. left) is still to be drawn; what has been lies behind it, the latest first.
    let left = cards;
    for (let t = 0; t < turns; t++) {
      let got = 0;
      let e = energy - keep;
      let todo = hand;
      let drawn = 0;
      let held = 0;
      const start = left;
      let again = false;
      while (todo > 0 && drawn < cards) {
        if (left === 0) {
          // What was thrown away on earlier turns comes back; what was drawn on this one is in hand or just played.
          if (again || start === cards) break;
          again = true;
          left = cards - drawn;
          // This turn's cards lie at the front, those thrown away before behind them: turned round, a draw picks from those.
          for (let i = 0; i < cards >> 1; i++) {
            const x = pile[i]!;
            pile[i] = pile[cards - 1 - i]!;
            pile[cards - 1 - i] = x;
          }
        }
        const k = roll(left);
        const c = pile[k]!;
        left--;
        pile[k] = pile[left]!;
        pile[left] = c;
        drawn++;
        todo--;
        if (c < pieces) got++;
        else if (c < pieces + draws) held++;
        while (todo === 0 && held > 0 && e >= cost) {
          held--;
          e -= cost;
          todo += each;
        }
      }
      played++;
      seen += drawn;
      if (drawn === cards) whole++;
      if (got === pieces) {
        for (let u = t; u < turns; u++) by[u]!++;
        break;
      }
      if (left === 0) left = cards;
    }
  }
  return { by: [...by].map((x) => x / fights), seen: seen / played, whole: whole / played };
}
