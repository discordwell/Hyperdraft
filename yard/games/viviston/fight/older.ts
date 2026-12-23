// A fight that an older build saved, in the rules this one has: a ship does nothing any more that is no longer its own.

import type { FoeKind, State } from "./types.ts";

/** What a ship had said it would do and only another kind does now is left out: one that stood in a saved run stopped the turn, and the run could not be gone on with (2026-12-23). The state given is never changed. */
export function broughtUpFight(kinds: Readonly<Record<string, Pick<FoeKind, "does">>>, saved: State): State {
  const own = new Set(Object.values(kinds).flatMap((k) => Object.keys(k.does ?? {})));
  return { ...saved, foes: saved.foes.map((f) => ({ ...f, acts: f.acts.filter((a) => !own.has(a.t) || Object.hasOwn(kinds[f.kind]?.does ?? {}, a.t)) })) };
}
