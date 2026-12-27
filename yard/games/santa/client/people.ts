// What the pages between the fights know of the night so far: who sleeps in which house, who got a reset, what is left in the sack, who
// pulls. Read from what the engine adds to the observation (engine.tsx `carriedOf`); a part the rules do not say yet is left out.

import type { Observation } from "../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../packages/core/src/index.ts";
import { type Developer, devOf } from "../content/developers.ts";
import { game } from "../content/index.ts";
import type { Place } from "../content/stops.ts";
import type { Tried } from "./engine.tsx";
import type { Puller } from "./ink.tsx";
import { PULLERS } from "./ink.tsx";

export type Night = {
  readonly at: (stop: string) => Developer | null;
  readonly got: (dev: string) => boolean;
  /** At whose desk he stands and is asked, by id. */
  readonly asks: string | null;
  readonly sack: number;
  /** At how many desks he left nothing: their light is in Krampus's basket. */
  readonly left: number;
  readonly brings: readonly ("list" | "basket" | "chain")[];
  /** Everybody who pulls, the first taken first. */
  readonly pulls: readonly Puller[];
  readonly gave: readonly Developer[];
};

export function nightOf(o: Observation | null): Night {
  const c = (o ?? {}) as Partial<Tried>, gave = c.gave ?? [], at = (stop: string): Developer | null => { const d = devOf(c.lives?.[stop], undefined), name = c.called?.[stop]; return d === null || name === undefined ? d : { ...d, name }; };
  return { at, got: (dev) => gave.includes(dev), asks: c.desk ?? null, sack: c.onMap ?? 0, left: c.left ?? 0, brings: c.brings ?? [], pulls: (o?.run.relics ?? []).map((r) => r.relic as unknown as Puller).filter((r) => PULLERS.includes(r)), gave: gave.flatMap((id) => devOf(id, c.names) ?? []) };
}

/** What stands at a stop of the map, by what the chassis does there. */
export type { Place };
export function placeOf(kind: string): Place {
  if (kind === LAST_STOP) return "boss";
  const does = game.content.map?.kinds[kind]?.does;
  // Every kind by name: one this page does not know stood on the map as a skylight, the rest stops among them (2026-12-25).
  switch (does?.does) {
    case "fight": return does.tier === "elite" ? "hard" : "house";
    case "fence": return "shop";
    case "rest": case "either": return "rest";
    case "study": return "study";
    case "event": case "prize": case "mech": case undefined: return "event";
  }
}
