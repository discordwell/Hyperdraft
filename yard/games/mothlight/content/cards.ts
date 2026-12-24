// Every card of the game, by the plan it belongs to (content/cards/).

import type { CardDef, CardId } from "../../../packages/core/src/index.ts";
import { firstCards } from "./cards/first.ts";
import { glowCards } from "./cards/glow.ts";
import { guardCards } from "./cards/guard.ts";
import { ashCards } from "./cards/ash.ts";
import { brineCards } from "./cards/brine.ts";
import { tideCards } from "./cards/tide.ts";
import { wingCards } from "./cards/wing.ts";

import { cardKey } from "./cards/kit.ts";

export { cardKey };
export const cards: CardDef[] = [...firstCards, ...glowCards, ...guardCards, ...ashCards, ...brineCards, ...tideCards, ...wingCards];
/** Cards that nothing gives any more and only a saved run still holds, so no list has them. They can be deleted in January 2027. */
export const GONE: readonly CardId[] = ["cover", "low", "flare", "swarm"].map(cardKey);
