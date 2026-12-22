// The Stair Watch (2026-12-22): his lamp lights one block, one nearer Wren each turn, and a card laid there draws his
// spear once it has fired. While he stands his lamp is one of her lights (types.ts `FoeState.lamp`).

import type { Foe, FoeCtx } from "./foe.ts";

/** The spear, Regular and Hard. */
export const SPEAR = [8, 12] as const;

/** A lamp of the Watches in the line's order; `stays` where its Watch makes no move this turn, so it moves no lamp. */
type Lamp = { readonly uid: number; readonly at: number; readonly stays: boolean };

const lamps = (x: FoeCtx): readonly Lamp[] =>
  x.es.enc.enemies.flatMap((e) => {
    const me = x.c.foes?.[e.uid];
    return me?.ask === x.me.ask && me.at !== undefined ? [{ uid: e.uid as number, at: me.at, stays: e.justIn || e.intent === null || e.intent.hesitate }] : [];
  });

const nearer = (at: number, len: number): number => (at <= 0 ? len - 1 : at - 1);

/** The first block from `at` toward Wren, and round from the first to the last, that none of `lit` lights. */
function clear(lit: readonly Lamp[], at: number, len: number): number {
  let block = at;
  for (let i = 0; i < len && lit.some((l) => l.at === block); i++) block = nearer(block, len);
  return block;
}

/** Where a Watch's lamp goes as his turn is done: past the lamps before his, which have gone already, and those that stay. */
function goes(all: readonly Lamp[], uid: number, len: number): number {
  const i = all.findIndex((l) => l.uid === uid);
  return clear(all.filter((l, k) => k < i || (k > i && l.stays)), nearer(all[i]!.at, len), len);
}

/** Where his lamp will be once the foes have acted, every Watch before him gone first. */
function next(x: FoeCtx): number {
  let all = lamps(x);
  for (const l of all) if (!l.stays) all = all.map((m) => (m.uid === l.uid ? { ...m, at: goes(all, l.uid, x.c.len) } : m));
  return all.find((l) => l.uid === x.foe)!.at;
}

const others = (x: FoeCtx): readonly Lamp[] => lamps(x).filter((l) => l.uid !== x.foe);

export const watch: Foe = {
  says: (hard) => `A card laid in his lamplight draws his spear: ${SPEAR[hard ? 1 : 0]}, past walls. The lamp moves one block each turn.`,
  more: [
    "The lamp lights the last block as he comes in. Each turn he moves it one block nearer to you, and from block 1 it goes back to the last. If he loses his move, the lamp stays where it is.",
    "The spear comes once for a card, after the card has fired for the last time, and not if the card felled him. What already stands on the lit block draws nothing. Guard stops the spear.",
    "While he stands, his lamp is one of your lights. It settles the caves' night things, and a card that counts lights counts it. Two Stair Watches never light one block.",
  ],
  enters: (x) => {
    x.me.lamp = true;
    x.me.at = clear(others(x), x.c.len - 1, x.c.len);
    x.me.next = nearer(x.me.at, x.c.len);
  },
  readies: (x) => {
    if (x.me.at! >= x.c.len) x.me.at = clear(others(x), x.c.len - 1, x.c.len);
    x.me.next = next(x);
  },
  fired: (x, at) => {
    if (!at.laid || at.card === null || x.me.at! < at.block || x.me.at! >= at.block + at.width) return;
    const spear = SPEAR[x.hard ? 1 : 0];
    x.sign("spear", { card: at.card }, x.lands(spear));
    x.strike(spear, ["reach"]);
  },
  after: (x) => {
    x.me.at = goes(lamps(x), x.foe, x.c.len);
    x.sign("lamp", { block: x.me.at });
  },
};
