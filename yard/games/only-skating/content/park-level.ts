// Every number of the last fight that the level turns (content/park.ts puts them on its foes, mechanics/line/spots4.ts says
// them on its board), in one place and with nothing imported, since the content and the rules both read it.
//
// To make the Last Park harder: `grows` first, what each of its hits grows by a turn, which her Block has to meet. On Hard
// its hits are 18, 22, 23, 30 and 46 on its first five turns out, and more by half the Block it wears: a third lighter at
// first than it was on 2026-12-23 at noon, when decks that had lost nothing before died on turn 3. `card` is what each
// card she has out as it stands up costs, whatever her Block: 2 is twice the bill, and too much for a full hand. `parts` is
// how many turns it takes a deck: one each, however much a landing deals, so its length sets how long the fight is, and
// its numbers what a middling deck has to build.

/** What the park's foes are on one setting: health, hits, the Receiver's health each time it stands up, what each card she has out costs her as it does, and what its hits grow by each turn. */
export type ParkLevel = {
  readonly velvet: number;
  readonly arm: number;
  readonly parts: readonly [number, ...number[]];
  readonly card: number;
  readonly grows: number;
  readonly reach: number;
  readonly hooks: number;
  readonly fast: number;
  readonly block: number;
};

export const PARK_LEVEL: { readonly regular: ParkLevel; readonly hard: ParkLevel } = {
  regular: { velvet: 60, arm: 10, parts: [300, 400, 550, 750], card: 1, grows: 3, reach: 11, hooks: 2, fast: 9, block: 25 },
  hard: { velvet: 60, arm: 14, parts: [800, 1200, 1800, 2600], card: 1, grows: 4, reach: 14, hooks: 3, fast: 11, block: 40 },
};
