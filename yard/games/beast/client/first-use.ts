// What a fight has nothing to say of on its first turn comes with its first use and then stays for that fight (as asked,
// 2026-12-23): the discard pile, the place of the cards played, the pile of cards used up, and UNDO. Each keeps its place
// on the page before it comes, so nothing else moves as it does and a card already has where to fly.

import type { CSSProperties } from "react";

export type FirstUsed = "discard" | "played" | "exhausted" | "undo";

/** What has come in the fight `fight`: the shell's session and the room, so a run, a save or a frame opened starts afresh. */
export type Come = { readonly fight: string; readonly has: ReadonlySet<FirstUsed> };

/** How much each holds now: the cards of a pile, the steps UNDO could take back. */
export type InUse = Readonly<Record<FirstUsed, number>>;

/**
 * What stands on the page now. A fight met past its first turn (a save read back) has had its hand put away, its cards
 * played and its steps taken back, so all but the cards used up, which may never come, are there from the start.
 */
export function comeBy(was: Come | null, fight: string, turn: number, now: InUse): Come {
  const same = was !== null && was.fight === fight;
  const has = new Set<FirstUsed>(same ? was.has : turn > 1 ? ["discard", "played", "undo"] : []);
  for (const k of ["discard", "played", "exhausted", "undo"] as const) if (now[k] > 0) has.add(k);
  return same && has.size === was.has.size ? was : { fight, has };
}

/** The style of one of them before it comes: its place alone. A phone's one pile stands for three, and comes with the first. */
export const unlessCome = (come: Come, ...any: readonly FirstUsed[]): CSSProperties => (any.some((x) => come.has.has(x)) ? {} : { visibility: "hidden" });
