// Every number of the last fight that the level turns (content/park.ts puts them on its foes, mechanics/line/spots4.ts says
// them on its board), in one place and with nothing imported, since the content and the rules both read it.
//
// To make the Last Park harder: `card` first. It is what a long line costs her, whatever her deck, and one more on it is felt
// by everybody. `parts` is how many turns he takes a deck: a strong one a turn for each, whatever stands in them; a weak one
// feels the health. `grows` and `reach` are what her Block has to meet.

/** What the park's foes are on one setting: health, hits, how many times the Receiver stands up and with what, the health each card of the landing that takes him down costs her, and what his hits grow by each turn. */
export type ParkLevel = {
  readonly velvet: number;
  readonly arm: number;
  readonly parts: readonly [number, ...number[]];
  readonly card: number;
  readonly grows: number;
  readonly reach: number;
  readonly fast: number;
  readonly block: number;
  readonly hooks: number;
};

export const PARK_LEVEL: { readonly regular: ParkLevel; readonly hard: ParkLevel } = {
  regular: { velvet: 60, arm: 10, parts: [400, 500, 700, 900], card: 1, grows: 5, reach: 16, fast: 12, block: 35, hooks: 5 },
  hard: { velvet: 60, arm: 14, parts: [1000, 1600, 2600, 4000], card: 1, grows: 10, reach: 22, fast: 22, block: 60, hooks: 7 },
};
