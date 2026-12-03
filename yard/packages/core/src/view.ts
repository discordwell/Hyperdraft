// The presented view and the event fold (tech-core rec 4; bible part 3 Tier 0
// "events add up to the new state"). A client keeps a View and advances it
// event by event; Tier 0 checks foldEvents(projectView(old), events) equals
// projectView(new). Unit: protocol (U7).

import type { CardUid, EnemyUid, StepKey } from "./ids.ts";
import type { Statuses } from "./statuses.ts";
import type { EventBlock } from "./events.ts";
import type { GameState } from "./state.ts";
import { notImplemented } from "./todo.ts";

export type View = {
  readonly hp: number;
  readonly gold: number;
  readonly deck: readonly CardUid[];
  readonly encounter: {
    readonly turn: number;
    readonly energy: number;
    readonly block: number;
    readonly drunk: number;
    readonly statuses: Statuses;
    readonly hand: readonly { readonly uid: CardUid; readonly paired: boolean }[];
    readonly window: readonly CardUid[];
    readonly unseen: readonly CardUid[];
    readonly discard: readonly CardUid[];
    readonly exhausted: readonly CardUid[];
    readonly habits: readonly CardUid[];
    readonly enemies: readonly { readonly uid: EnemyUid; readonly hp: number; readonly block: number; readonly statuses: Statuses }[];
    /** `size` is the symbol goal's count, or null; a Rewrite changes it. */
    readonly steps: readonly { readonly key: StepKey; readonly placed: number; readonly size: number | null; readonly survived: number; readonly filled: boolean }[];
    readonly meter: number | null;
  } | null;
};

export function projectView(state: GameState): View {
  return notImplemented("projectView");
}

/** Applies every event, depth first, to a copy of the view. */
export function foldEvents(view: View, events: readonly EventBlock[]): View {
  return notImplemented("foldEvents");
}
