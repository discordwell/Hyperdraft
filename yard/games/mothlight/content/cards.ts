// Every card of the game, by the plan it belongs to (content/cards/).

import type { CardDef } from "../../../packages/core/src/index.ts";
import { firstCards } from "./cards/first.ts";
import { glowCards } from "./cards/glow.ts";
import { guardCards } from "./cards/guard.ts";
import { ashCards } from "./cards/ash.ts";
import { brineCards } from "./cards/brine.ts";
import { tideCards } from "./cards/tide.ts";
import { wingCards } from "./cards/wing.ts";

export { cardKey } from "./cards/kit.ts";
export const cards: CardDef[] = [...firstCards, ...glowCards, ...guardCards, ...ashCards, ...brineCards, ...tideCards, ...wingCards];
