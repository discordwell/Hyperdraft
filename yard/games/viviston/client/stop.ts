// What the chart says of a stop, and at its head.

import type { Observation, SeenStop } from "../rules/observe.ts";
import { ARRIVES } from "../story/seams.ts";
import { LAST_STOP, STOPS } from "./words.ts";

/** What a stop is called: the last of an act has a name of its own. */
export const wordsOf = (kind: SeenStop["kind"], act: number): { readonly name: string; readonly line: string } => (kind === "boss" ? (LAST_STOP[act - 1] ?? STOPS.boss) : STOPS[kind]);

/** Who stands there, each kind once and how many of it. */
export function whoOf(foes: SeenStop["foes"]): readonly { readonly id: string; readonly n: number }[] {
  const all = new Map<string, number>();
  for (const f of foes) all.set(f.id, (all.get(f.id) ?? 0) + 1);
  return [...all].map(([id, n]) => ({ id, n }));
}

/** The line at the head of the chart: what she answered to the last thing done, or, only as an act begins, where this is. */
export const headOf = (act: number, stops: readonly Pick<SeenStop, "kind" | "been">[], says: string | null): string | null =>
  says ?? (stops.every((s) => !s.been || s.kind === "gate") ? ARRIVES[act as 1 | 2 | 3] : null);
