// Every number of the last fight that the level turns (content/park.ts puts them on its foes, mechanics/line/spots4.ts says
// them on its board), in one place and with nothing imported, since the content and the rules both read it.
//
// To make the Last Park harder: `all` and `grows` first, what its blow past her Block is and what every move of it grows by a
// turn. `hp` makes it longer, and by little: a line grows about six times with every turn it rides, so twice the health is
// less than half a turn (docs/yard/only-skating/bosses.md, 4, has the counts). `turn` is the most its move does to her in one
// turn, before her Block: `first` while it is in her, on the turn it comes out and on its first turn out, then `more` on each
// turn. Without it the Block she had kept as she let it out came back as its very first blow: eight of fourteen runs of our
// strongest player that ended here ended on that one, of 46 to 422. It has to stand well over the move itself, or the Block it
// wears adds nothing. `owed` is the Block it comes out in for each debt she has not paid, in place of the Bailiffs who came for them.

/** What the park's foes are on one setting: health, hits, what the last boss's hits grow by each turn, the most its move comes to in one: until its first turn out, and more each turn after; and the Block it comes out in for a debt. */
export type ParkLevel = {
  readonly velvet: number;
  readonly arm: number;
  readonly hp: number;
  readonly grows: number;
  readonly turn: { readonly first: number; readonly more: number };
  readonly owed: number;
  readonly reach: number;
  readonly hooks: number;
  readonly all: number;
};

export const PARK_LEVEL: { readonly regular: ParkLevel; readonly hard: ParkLevel } = {
  regular: { velvet: 60, arm: 10, hp: 12_000, grows: 8, turn: { first: 40, more: 15 }, owed: 6, reach: 11, all: 14, hooks: 4 },
  // Every hit about half as hard again since 1 January 2027: of 25 arrivals of the strongest player, each fought twice, those it won fell from 31 of 36 to 26 of 40, and what it cost rose from 15 health to 22.
  hard: { velvet: 60, arm: 20, hp: 120_000, grows: 50, turn: { first: 110, more: 65 }, owed: 10, reach: 20, all: 32, hooks: 9 },
};
