// What a whole run comes to on its last page: what the licence forbids, and who turned up in the last jam. Pure, from
// what the run remembers; the words are content/seams.ts.

import type { Deeds } from "./state.ts";

/** How strongly a run earned each restriction. 1 is what a run that gets there usually does (measured over thirty). */
const MARKS: Readonly<Record<string, (d: Deeds, hull: number) => number>> = {
  bus: (d) => part(d.to["bossOne"] ?? 0, d.lost) / 0.1,
  honks: (d) => 1.8 - part(d.crashes, d.crashes + d.honks) / 0.05,
  crashes: (d) => part(d.crashes, d.crashes + d.honks) / 0.13,
  side: (d) => Math.abs(part(d.left, d.left + d.right) - 0.5) / 0.11,
  behind: (d) => part(d.behind, d.lost) / 0.14,
  turns: (d) => d.turns / 118,
  fast: (d) => part(d.fast, d.turns) / 0.27,
  low: (_, hull) => (hull < 0.25 ? 1.35 : 0),
  shoves: (d) => d.shoved / 24,
  sundays: (d) => ((d.wrecks["sunday"] ?? 0) >= 3 ? (d.wrecks["sunday"] ?? 0) / 4.6 : 0),
};
const part = (n: number, of: number): number => (of > 0 ? n / of : 0);

/** The one on every licence, and the two that this run earned most. `hull`: the share of it that was left. */
export function restrictionsOf(deeds: Deeds, hull: number): readonly string[] {
  const earned = Object.entries(MARKS).map(([id, of]) => [id, of(deeds, hull)] as const).sort((a, b) => b[1] - a[1]);
  return ["always", ...earned.slice(0, 2).map(([id]) => id)];
}

export type Asked = { readonly id: string; readonly spot: string; readonly event: string; readonly choices?: readonly string[]; readonly not?: true };
/** Who is in the last jam: at each spot the first whose reason this run gave. */
export function guestsOf<G extends Asked>(guests: readonly G[], chosen: readonly { readonly event: string; readonly choice: string | null }[]): readonly G[] {
  const taken = new Set<string>();
  return guests.filter((g) => {
    const did = chosen.some((c) => c.event === g.event && c.choice !== null && (g.choices === undefined || g.choices.includes(c.choice)));
    if (taken.has(g.spot) || did === (g.not === true)) return false;
    taken.add(g.spot);
    return true;
  });
}
