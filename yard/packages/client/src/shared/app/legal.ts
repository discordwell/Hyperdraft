// Finding the legal action a control sends (SPEC §3.2 rule 1): every control
// maps to one LegalAction.key, read from the observation, never built by the
// client.

import type { Action, LegalAction, Observation } from "@yard/core";

export type ActionOf<T extends Action["t"]> = Extract<Action, { readonly t: T }>;

/** The legal actions of one type, with their actions narrowed. */
export function legalOf<T extends Action["t"]>(obs: Observation | null, t: T): { readonly key: string; readonly action: ActionOf<T> }[] {
  if (obs === null) return [];
  return obs.legal.filter((l): l is LegalAction & { readonly action: ActionOf<T> } => l.action.t === t).map((l) => ({ key: l.key, action: l.action }));
}

/** The key of the first legal action of type `t` that `match` accepts, or null. */
export function keyOf<T extends Action["t"]>(obs: Observation | null, t: T, match: (a: ActionOf<T>) => boolean = () => true): string | null {
  return legalOf(obs, t).find((l) => match(l.action))?.key ?? null;
}
