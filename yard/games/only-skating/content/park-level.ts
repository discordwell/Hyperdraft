// Every number of the last fight that the level turns (content/park.ts puts them on its foes, mechanics/line/spots4.ts says
// them on its board), in one place and with nothing imported, since the content and the rules both read it.
//
// To make the Last Park harder: `grows` first, what each of its hits grows by a turn, which her Block has to meet. On Hard
// its hits are 18, 22, 23, 30 and 46 on its first five turns out, and more by half the Block it wears: a third lighter at
// first than it was on 2026-12-23 at noon, when decks that had lost nothing before died on turn 3. `card` is what each
// card she has out as it stands up costs, whatever her Block: 2 is twice the bill, and too much for a full hand. On Hard it
// is nothing, and `tolls` are asked in its place (mechanics/line/tolls.ts; docs/yard/only-skating/hard-round-3.md): `flat`
// first, to make the fight dearer, and `hit` at 2 to make it a good deal cheaper; `share` and `hit` are one part in so many. `turn` is
// the most it does to her in one turn, those cards and every hit of its move together, before her Block: `first`
// while it is in her, on the turn it comes out and on its first turn out, then `more` on each turn, up to `most`. Without
// it the Block she had kept as she let it out came back as its very first blow: eight of fourteen runs of our strongest
// player that ended here ended on that one, of 46 to 422. So what she guards with that turn is no trap, and a turn she
// could not meet comes only where she has seen it grow. `parts` is
// how many turns it takes a deck: one each, however much a landing deals, so its length sets how long the fight is, and
// its numbers what a middling deck has to build.

/** What the park's foes are on one setting: health, hits, the Receiver's health each time it stands up, what each card she has out costs her as it does, what its hits grow by each turn, and the most all it does in one turn comes to: until its first turn out, more each turn after, and at last. */
export type ParkLevel = {
  readonly velvet: number;
  readonly arm: number;
  readonly parts: readonly [number, ...number[]];
  readonly card: number;
  readonly grows: number;
  readonly turn: { readonly first: number; readonly more: number; readonly most: number };
  readonly tolls?: { readonly flat: number; readonly trick: number; readonly share: number; readonly hit: number };
  readonly reach: number;
  readonly hooks: number;
  readonly fast: number;
  readonly block: number;
};

/** What the Receiver takes of her for getting up, on Hard: `flat` health, `trick` for each trick of the line that put it down, one part in `share` of the health she has, and one in `hit` of the hit it shows: at 1 all of it. */
const TOLLS = { flat: 10, trick: 2, share: 4, hit: 1 } as const;
export const PARK_LEVEL: { readonly regular: ParkLevel; readonly hard: ParkLevel } = {
  regular: { velvet: 60, arm: 10, parts: [300, 400, 550, 750], card: 1, grows: 3, turn: { first: 26, more: 7, most: 45 }, reach: 11, hooks: 2, fast: 9, block: 25 },
  hard: { velvet: 60, arm: 14, parts: [600, 900, 1300, 1900], card: 0, tolls: TOLLS, grows: 4, turn: { first: 35, more: 10, most: 60 }, reach: 14, hooks: 3, fast: 11, block: 40 },
};
