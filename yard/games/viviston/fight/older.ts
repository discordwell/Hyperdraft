// A fight that an older build saved, in the rules this one has: a ship does nothing any more that is no longer its own.

import type { FoeKind, State } from "./types.ts";

/** The Lyrebird had this much hull at the least while it sent back what was thrown at it. What is small takes only 1 off it now: a fight saved then would have no end in sight, so it keeps the share it had left of the hull it has now (2026-12-24). */
const SPRUNG = 51;
const sprung = ({ hull, max }: { readonly hull: number; readonly max: number }, k: number): { hull: number; max: number } => ({ hull: Math.ceil(hull * k), max: Math.ceil(max * k) });
/** What a ship had said it would do and only another kind does now is left out: one that stood in a saved run stopped the turn, and the run could not be gone on with (2026-12-23). The state given is never changed. */
export function broughtUpFight(kinds: Readonly<Record<string, Pick<FoeKind, "does" | "hull">>>, saved: State): State {
  const own = new Set(Object.values(kinds).flatMap((k) => Object.keys(k.does ?? {})));
  return { ...saved, foes: saved.foes.map((f) => ({ ...f, ...(f.kind === "bouncer" && f.max >= SPRUNG ? sprung(f, (kinds["bouncer"]?.hull ?? SPRUNG) / SPRUNG) : {}), acts: f.acts.filter((a) => !own.has(a.t) || Object.hasOwn(kinds[f.kind]?.does ?? {}, a.t)) })) };
}
