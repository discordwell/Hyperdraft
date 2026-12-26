// The last fight as the page reads it (content/last.ts), and what its parts tell the room behind it.

import type { GameState, Observation } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { lastSeen, type LastSeen } from "../content/last.ts";

/** What the engine adds to an observation of the last fight; nothing in any other. */
export const lastOf = (state: GameState): { readonly last?: LastSeen } => { const last = lastSeen(game, state); return last === null ? {} : { last }; };
/** The last fight of what is shown, and who got a present. */
export const lastIn = (o: Observation | null): (LastSeen & { readonly gave: readonly string[] }) | null => { const x = o as (Observation & { readonly last?: LastSeen; readonly gave?: readonly string[] }) | null; return x?.last === undefined ? null : { ...x.last, gave: x.gave ?? [] }; };
export const isLastRoom = (backdrop: string): boolean => backdrop.startsWith("bg/krampus_");

// ---- told to the room ---------------------------------------------------------------------------------------------------

/** Who stands on the ridge behind, by id. */
export type Roof = { readonly deer: readonly string[] };
let roof: Roof = { deer: [] };
const heard = new Set<() => void>();
export function setRoof(r: Roof): void {
  if (JSON.stringify(r) === JSON.stringify(roof)) return;
  roof = r;
  for (const f of heard) f();
}
export const roofNow = (): Roof => roof;
export const onRoof = (f: () => void): (() => void) => (heard.add(f), () => void heard.delete(f));
