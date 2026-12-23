// The relics the fittings make (fittings.ts): core's relic with no passives of its own, and the fitting's rules and words
// as its `mech`, which the train reads (mechanics/train/bolted.ts) and words (words.ts `relicWords`).

import type { Json, RelicDef } from "../../../packages/core/src/index.ts";
import type { FittingData } from "../mechanics/train/bolted.ts";
import type { FittingRow } from "./fittings.ts";
import { FITTINGS } from "./fittings.ts";
import type { FittingKey } from "./keys.ts";
import { FITTING_KEYS, fitting } from "./keys.ts";

/** The relic a row makes, its key's id. */
export function relicFrom(key: string, { name, rarity, rules, says, needs, from }: FittingRow): RelicDef {
  const mech: FittingData = { rules, ...(says === undefined ? {} : { says }), ...(needs === undefined ? {} : { needs }) };
  return { id: fitting(key as FittingKey), name, rarity, ...(from === undefined ? {} : { acts: ([1, 2, 3] as const).filter((act) => act >= from) }), passives: { triggers: [], statics: [] }, mech: mech as unknown as Json };
}

/** The relic of one of the game's fittings. */
export const relicOf = (key: FittingKey): RelicDef => relicFrom(key, FITTINGS[key]);

/** Every fitting's, in their order. */
export const RELICS: readonly RelicDef[] = FITTING_KEYS.map(relicOf);
