// What a foe of a fight's first wave does on the foes' first turn in place of the move it would open on (2026-12-22, as
// asked: "Unavoidable damage on the first turn feels bad", and of an ordinary room "the big blow announced on turn one
// and landing on turn two, no health added"). A fight names its foes by their place in the wave.

import type { ActionId, EnemySlot } from "../../../packages/core/src/index.ts";

type Moves = readonly [ActionId, ...ActionId[]];

/** It sits the turn out, opens on another move of its order, or makes moves of its own first and then starts its order: on both settings, on Hard alone, or on each its own. */
export type FirstTurn = "waits" | { readonly opensOn: ActionId } | { readonly opensWith: Moves; readonly hardOpensWith?: Moves } | { readonly hardOpensWith: Moves };

export type TurnOne = Readonly<Record<number, FirstTurn>>;

/** The part of a foe's slot that says it. */
export const slotOn = (first: FirstTurn | undefined): Pick<EnemySlot, "late" | "opensOn" | "opensWith" | "hardOpensWith"> => (first === undefined ? {} : first === "waits" ? { late: true } : first);
