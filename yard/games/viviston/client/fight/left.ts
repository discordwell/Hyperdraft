// The one thing the board tells in words of an act: who is left, where the biggest ship broke and the fight goes on.
// Nobody in this game speaks (asked for so, 2026-12-23).

import type { Ev, Fight } from "./seam.ts";
import { foeOf } from "./seam.ts";

/** `at`: the index of the event it is told at. */
export type News = { readonly says: string; readonly at: number };

const LEFT = ["One left.", "Two left.", "Three left."] as const;
/** Asked for in these words by the lead, 2026-12-22: a boss broke, its Clerk stayed, and nothing said so. */
export function counts(m: { readonly events: readonly Ev[]; readonly before: Fight; readonly after: Fight }): News | null {
  const most = Math.max(...m.before.foes.map((f) => f.max)), at = m.events.findLastIndex((e) => e.t === "break" && foeOf(m.before, e.id)?.max === most), left = m.after.foes.filter((f) => f.kind !== "station").length;
  const says = at < 0 || m.after.over !== null ? undefined : LEFT[left - 1];
  return says === undefined ? null : { says, at };
}

/** Seconds it takes to read. */
export const reads = (text: string): number => 1.5 + 0.055 * text.length;
