// A game's own picture of the numbers that rise from a figure: a blow's, Block's and a heal's (`GameClient.numbers`).
// The shell still says when one lands and how many, on the replay's clock; the game says where it stands, how long at the
// least, and draws it. One that stands longer than its replay stands on by the page's clock, until the page turns.

import type { ComponentType } from "react";
import type { FigureId, Point, Rect } from "../../game.ts";

/** What a number says: what a blow took of health or of Block, Block gained, or health that comes back. */
export type NumberOf = "hit" | "blocked" | "guard" | "heal";

/** A number to be placed. `at`: where the shell would have it, the middle of the top of the figure's plate. */
export type NumberSaid = { readonly who: FigureId; readonly of: NumberOf; readonly n: number; readonly at: Point };

/** Where a number stands, and whose it is. */
export type NumberStands = Rect & { readonly who: FigureId; readonly of: NumberOf };

/** A number as it is drawn now, over whom, in a box as large as its place: how old it is and how long it has left, ms at Normal. `still`: at motion off it only stands. `next`: how long ago the next blow's number came over the same figure, in the same; absent while there is none. */
export type NumberDrawn = { readonly who: FigureId; readonly of: NumberOf; readonly n: number; readonly w: number; readonly h: number; readonly age: number; readonly left: number; readonly still: boolean; readonly next?: number };

export type NumberLook = {
  /** How long a number stands at least, ms at Normal. */
  readonly stands: number;
  /** How long after what Block held of a blow (a `hit`'s `held`) what went through is said, ms at Normal. Absent: with it. */
  readonly then?: number;
  /**
   * Where a number stands, in design px, given where those that stand still are; null for none. One laid over an earlier
   * one of the same figure takes its place: two blows on one read as two numbers, never as one over the other.
   */
  readonly place: (said: NumberSaid, taken: readonly NumberStands[]) => Rect | null;
  readonly Draw: ComponentType<NumberDrawn>;
};

/** A status gained, as a game draws it over the whole page: whose, how many more, how long ago it was laid and how long it has left, ms at Normal. */
export type StampDrawn = { readonly who: FigureId; readonly glyph: string; readonly delta: number; readonly age: number; readonly left: number };

/** A game's own picture of a status gained (`GameClient.stamps`); at motion off there is none, and the plate says it. */
export type StampLook = {
  /** How long it is drawn at least, ms at Normal. */
  readonly stands: number;
  readonly Draw: ComponentType<StampDrawn>;
};
