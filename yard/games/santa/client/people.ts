// What the pages between the fights know of the night so far: who sleeps in which house, who got a reset, what is left in the sack, who
// pulls. Read from what the engine adds to the observation (engine.tsx `carriedOf`); a part the rules do not say yet is left out.

import type { Observation } from "../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../packages/core/src/index.ts";
import { DEVELOPERS, type Developer } from "../content/developers.ts";
import { game } from "../content/index.ts";
import type { Tried } from "./engine.tsx";
import type { Puller } from "./ink.tsx";
import { PULLERS } from "./ink.tsx";

export type Night = {
  readonly at: (stop: string) => Developer | null;
  readonly got: (dev: string) => boolean;
  readonly sack: number;
  /** How many he has opened for himself. */
  readonly opened: number;
  readonly pulls: Puller | null;
  readonly gave: readonly Developer[];
};

/** `opened` is not said by the rules yet. */
type Carried = Tried & { readonly opened?: number };

const byId = (id: string | undefined): Developer | null => DEVELOPERS.find((d) => d.id === id) ?? null;
export function nightOf(o: Observation | null): Night {
  const c = (o ?? {}) as Partial<Carried>, gave = c.gave ?? [];
  return { at: (stop) => byId(c.lives?.[stop]), got: (dev) => gave.includes(dev), sack: c.sack ?? 0, opened: c.opened ?? 0, pulls: (o?.run.relics.find((r) => PULLERS.includes(r.relic as unknown as Puller))?.relic as unknown as Puller | undefined) ?? null, gave: gave.flatMap((id) => byId(id) ?? []) };
}

/** What stands at a stop of the map, by what the chassis does there. */
export type Place = "house" | "hard" | "boss" | "rest" | "shop" | "event" | "study";
export function placeOf(kind: string): Place {
  if (kind === LAST_STOP) return "boss";
  const does = game.content.map?.kinds[kind]?.does;
  // Every kind by name: one this page does not know stood on the map as a skylight, the time border among them (2026-12-25).
  switch (does?.does) {
    case "fight": return does.tier === "elite" ? "hard" : "house";
    case "fence": return "shop";
    case "rest": case "either": return "rest";
    case "study": return "study";
    case "event": case "prize": case "mech": case undefined: return "event";
  }
}
