// What each card of the line brought to the multiplier, and what one of her hand would: a piece of it (mechanics/line/multiplier.ts).

import { timesOf } from "../mechanics/line/bar.ts";
import type { Piece } from "../mechanics/line/multiplier.ts";
import { pieceOf, written } from "../mechanics/line/multiplier.ts";
import type { LineView } from "../mechanics/types.ts";
import type { Kind } from "./shape.tsx";

export type { Piece } from "../mechanics/line/multiplier.ts";
export { growsBy, pieceOf } from "../mechanics/line/multiplier.ts";

/** What the multiplier stood at before the first card of the line, and what each brought, in the line's order. */
export function broughtBy(times: Pick<LineView["times"], "parts" | "was">): { readonly from: number; readonly by: readonly Piece[] } {
  const { parts, was } = times;
  return { from: written(timesOf(was[0] ?? parts)), by: was.map((x, i) => pieceOf(x, was[i + 1] ?? parts)) };
}

/** What a card of her hand brings if she plays it: its piece, null where it brings none or nobody can know, and the kinds it brings to their four. `anew`: it is another than the one it would bring now, for the card she looks at comes first. */
export type Bring = { readonly piece: Piece | null; readonly four: readonly Kind[]; readonly anew?: true };
export type Brings = ReadonlyMap<number, Bring>;
