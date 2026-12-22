// Written by `node games/only-skating/players/worths.ts --refit`: do not edit. What fights say of a deck's price (deck.ts).

import type { Reads } from "./deck.ts";

export const READS: Reads = { tricks: 1, rides: 0.35, styleLate: 1.5, draw: 0.5, energy: 0.8, grip: 0.3, says: 0.6, style: 0.5, plain: 1, block: 0.7, pays: 1, over: 0.8, slow: 0.5 };

export const OWN: Readonly<Record<string, number>> = {};
