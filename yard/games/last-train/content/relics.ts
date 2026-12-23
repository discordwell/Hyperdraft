// The relics the fittings make (fittings.ts): core's relic with no passives of its own, and the fitting's rules and words
// as its `mech`, which the train reads (mechanics/train/bolted.ts) and words (words.ts `relicWords`).

import type { Json, RelicDef } from "../../../packages/core/src/index.ts";
import type { FittingData } from "../mechanics/train/bolted.ts";
import type { FittingRow } from "./fittings.ts";
import { FITTINGS } from "./fittings.ts";
import type { FittingKey } from "./keys.ts";
import { FITTING_KEYS, fitting } from "./keys.ts";

/** The relic a fitting makes, its key's id. */
export function relicOf(key: FittingKey): RelicDef {
  const { name, rarity, rules, says, needs }: FittingRow = FITTINGS[key];
  const mech: FittingData = { rules, ...(says === undefined ? {} : { says }), ...(needs === undefined ? {} : { needs }) };
  return { id: fitting(key), name, rarity, passives: { triggers: [], statics: [] }, mech: mech as unknown as Json };
}

/** Every fitting's, in their order. */
export const RELICS: readonly RelicDef[] = FITTING_KEYS.map(relicOf);
