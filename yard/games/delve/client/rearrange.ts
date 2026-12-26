// What a hand does to the row of cards laid on the course (the owner, 2026-12-22: the order of the cards is the game, so
// a card laid is moved by hand). One rule, read by the engine's step, by the page's what-if and by the drop, so what a
// hand is shown is what it gets:
//
//   1. Where the card fits beside the others, it lies there and nothing else moves.
//   2. Held over a laid card, it takes that card's place and the others step over, one after the next, as far as they
//      need to and no further: toward the place the held card left, or, for a card from the hand, to the right. Where
//      that way has no room, the other way.
//   3. Where neither way has room, two laid cards change places; a card from the hand takes the place, and what lay
//      there goes back to the hand.
//   4. Where a row is one card and no more (the deal just-the-one), a card from the hand takes the turn from the one laid.
//
// What stands on the course and what is frozen never moves and is never covered by a card stepping over it, and a card laid
// on what stands (One Last Job, a tool on the Anvil) stays on it: another put there takes its place. The pack
// judges every row (`takes`): this file knows widths and blocks, and no rule of the game's.

import type { Laid } from "./shape.tsx";

/** The course as a hand finds it: its blocks, each card's width (from a block, where a thing that stands there takes it, the thing's), the blocks no card may step onto, and whether a card lies on a thing that stands there and so makes room for none. */
export type Ground = { readonly len: number; readonly width: (uid: number, at?: number) => number; readonly closed: (block: number) => boolean; readonly still?: (uid: number, at: number) => boolean; readonly one?: true };

/** A row after a hand's move, and the cards that went back to the hand for it. */
export type Put = { readonly row: readonly Laid[]; readonly back: readonly number[] };

const byBlock = (row: readonly Laid[]): Laid[] => [...row].sort((a, b) => a.at - b.at);

/** The row with `uid` put at block `at`, from the hand or from its own block, or null where nothing makes room for it. */
export function putInto(row: readonly Laid[], uid: number, at: number, g: Ground, takes: (row: readonly Laid[]) => boolean): Put | null {
  const from = row.find((l) => l.uid === uid);
  const w = g.width(uid, at);
  const rest = byBlock(row.filter((l) => l.uid !== uid));
  const endOf = (l: Laid): number => l.at + g.width(l.uid, l.at) - 1;
  const tried = (next: readonly Laid[], back: readonly number[] = []): Put | null => (takes(next) ? { row: next, back } : null);
  const plain = tried(byBlock([...rest, { uid, at }]));
  if (plain !== null) return plain;
  if (g.one === true && from === undefined) return tried([{ uid, at }], rest.map((l) => l.uid));
  const under = rest.filter((l) => l.at <= at + w - 1 && endOf(l) >= at);
  if (under.length === 0 || at < 0 || at + w > g.len) return null;

  /** Whether a card of `width` may step onto the blocks from `b`. */
  const opens = (b: number, width: number): boolean => Array.from({ length: width }, (_, i) => b + i).every((x) => !g.closed(x));
  /** The held card at the near edge of what it is held over, and every card in its way stepped over to that side. */
  const stepped = (side: "left" | "right"): Put | null => {
    const right = side === "right";
    const place = right ? Math.min(at, under[0]!.at) : Math.max(at + w - 1, endOf(under.at(-1)!)) - w + 1;
    const out: Laid[] = [{ uid, at: place }];
    let edge = right ? place + w : place - 1;
    for (const l of right ? rest : [...rest].reverse()) {
      const width = g.width(l.uid);
      if (g.still?.(l.uid, l.at) === true) {
        out.push(l);
        continue;
      }
      const clear = right ? endOf(l) < place : l.at > place + w - 1;
      if (clear) {
        out.push(l);
        continue;
      }
      let b = right ? Math.max(l.at, edge) : Math.min(l.at, edge - width + 1);
      while (b >= 0 && b + width <= g.len && b !== l.at && !opens(b, width)) b += right ? 1 : -1;
      if (b < 0 || b + width > g.len) return null;
      out.push({ uid: l.uid, at: b });
      edge = right ? b + width : b - 1;
    }
    return tried(byBlock(out));
  };

  const ways = from !== undefined && from.at < at ? (["left", "right"] as const) : (["right", "left"] as const);
  for (const side of g.still?.(uid, at) === true ? [] : ways) {
    const next = stepped(side);
    if (next !== null) return next;
  }
  if (from !== undefined) {
    const other = under[0]!;
    return tried(byBlock([...rest.filter((l) => l !== other), { uid, at: other.at }, { uid: other.uid, at: from.at }]));
  }
  return tried(byBlock([...rest.filter((l) => !under.includes(l)), { uid, at }]), under.map((l) => l.uid));
}
