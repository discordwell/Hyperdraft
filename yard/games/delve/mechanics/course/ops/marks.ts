// The marks the row's ops leave on the course's fight state, each until Wren's next turn starts (row.ts `rowTurnStart`).
// A file of its own, which reads nothing of the course: the walls' ops leave one too, and a read of row.ts from there would
// close the cycle walls.ts keeps out of.

import type { CourseState } from "../../types.ts";

/**
 * `salted`, no block freezes (Salt the Ice); `behind`, the cards by whose fires every foe's hit meets the walls before
 * Wren's Guard, one that reaches past walls too, by uid, one for each fire (Get Behind the Wall); `guard`, the Guard the
 * foes' turn has left her so far, which those cards hit with as her turn starts; `stay`, the cards that stay in the hand
 * as this turn ends (Set Aside, Deep Pocket), by uid; `hp`, Wren's health as this turn began, `healed`, what she has healed
 * since, and `walls`, each wall's health by its uid as the foes' turn starts; `mended`, what is mended of last turn's losses
 * (Crust of Bread); `packs`, how many times over a hit gives a wall the health it would take (Is That All?); `gaps`, the
 * bridges burnt this turn, one for each fire (Burn That Bridge). Plain JSON in the save.
 */
export type RowMarks = { readonly salted?: true; readonly behind?: readonly number[]; readonly guard?: number; readonly stay?: readonly number[]; readonly hp?: number; readonly healed?: number; readonly walls?: Readonly<Record<string, number>>; readonly mended?: number; readonly packs?: number; readonly gaps?: readonly Gap[] };

type Marked = CourseState & { row?: RowMarks };

/**
 * A block that has burnt under a card, by its uid (Burn That Bridge, 2026-12-24): it is there, with nothing on it, until
 * Wren's next turn starts, and then the course closes up over it (foes/holds.ts `closeGaps`). Till then every hit at her
 * falls into it (index.ts `beforeBlock`), and each foe is hit for `size` the first time one of its hits does; `hit` holds
 * those that were. `block` is -1 for a card that lay on none.
 */
export type Gap = { readonly card: number; readonly block: number; readonly size: number; readonly hit: readonly number[] };

/** The course's fight state's row marks: none when none was set. */
export const rowMarks = (c: CourseState): RowMarks => (c as Marked).row ?? {};

/** The bridges burnt this turn. */
export const gapsOf = (c: CourseState): readonly Gap[] => rowMarks(c).gaps ?? [];

/** Whether a block has burnt this turn, and is about to go. */
export const isGap = (c: CourseState, block: number): boolean => gapsOf(c).some((g) => g.block === block);

/** All its marks, in the place of those there were. */
export const setMarks = (c: CourseState, m: RowMarks): void => {
  (c as Marked).row = m;
};

/** These marks too. */
export const mark = (c: CourseState, m: RowMarks): void => setMarks(c, { ...rowMarks(c), ...m });
