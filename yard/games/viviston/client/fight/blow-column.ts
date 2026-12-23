// Where the numbers of the blows stand that land on her: between two hatches there is room for one column, and those of one place stand in it under one another, each with its mark over it. Where they do not fit all of that column are made smaller (asked for so, 2026-12-23).

/** The free hide over the place where blows land, by its middle: between two hatches, from her strip up to her back. */
export type Free = { readonly x: number; readonly y: number; readonly wide: number; readonly high: number };
/** One blow. `text`: its number; `low`: how much stands under that for words of its own, as a part of its height. */
export type Blow = { readonly rib: number; readonly text: string; readonly low: number };
/** The middle of its number, and how large it is written. */
export type Stood = { readonly x: number; readonly y: number; readonly px: number };

/** The mark over a number that is one high: how far over the middle of that its own middle is, and how high it is. */
export const SIGN = { up: 0.78, high: 0.62 };
/** From the middle of a number up to the top of its mark, and down to its foot; and what its dark edge takes at both sides, in pixels. */
export const UP = SIGN.up + SIGN.high / 2 + 0.05, DOWN = 0.4, EDGE = 2;
/** `wide`: how wide a text is that is one high. `most`: how large a number is that has room enough, `least`: no smaller than this. Those of one place are all of one size, and the first stands on top. */
export function columnsOf(blows: readonly Blow[], free: (rib: number) => Free | null, wide: (text: string) => number, most: number, least: number): readonly (Stood | null)[] {
  const out: (Stood | null)[] = blows.map(() => null);
  for (const rib of new Set(blows.map((b) => b.rib))) {
    const room = free(rib), all = blows.flatMap((b, i) => (b.rib === rib ? [{ ...b, i }] : [])); if (room === null) continue;
    const px = Math.max(least, Math.min(most, room.high / all.reduce((n, b) => n + UP + DOWN + b.low, 0), ...all.map((b) => (room.wide - 2 * EDGE) / wide(b.text)))); let foot = room.y + room.high / 2;
    for (const { i, low } of all.toReversed()) { out[i] = { x: room.x, y: foot - (DOWN + low) * px, px }; foot -= (UP + DOWN + low) * px; }
  }
  return out;
}
