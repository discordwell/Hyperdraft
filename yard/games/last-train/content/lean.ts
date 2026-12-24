// The lean of the offers: from her third card on, a card of either of the two builds she holds most of comes up 1.6 times
// as often as another card of its rarity, after a fight and at a Find. The shop's shelf does not lean. What the rarities
// come at is the economy's `offerOdds`.

import type { Mechanic, RunState } from "../../../packages/core/src/index.ts";
import { deckCards } from "../../../packages/core/src/index.ts";
import type { Build, CardKey } from "./cards/index.ts";
import { CARDS, buildOf } from "./cards/index.ts";

/** `weight` to `other`: a card of a build the offers lean to against any other. `from`: how many cards beside the ones she started with. `builds`: to how many builds. */
export const LEAN = { weight: 8, other: 5, from: 3, builds: 2 } as const;

/** The cards any train can use, and the ones she starts with, make no build. */
const NO_BUILD: ReadonlySet<Build> = new Set<Build>(["starter", "tools"]);

/** The builds the offers lean to for this run: those she holds the most cards of, and of two held alike the one she took from last. */
export function leansTo(run: RunState): readonly Build[] {
  const found = deckCards(run).flatMap((c) => (Object.hasOwn(CARDS, c.card) ? [buildOf(c.card as string as CardKey)] : [])).filter((b) => b !== "starter");
  if (found.length < LEAN.from) return [];
  const builds = found.filter((b) => !NO_BUILD.has(b));
  const many = (b: Build): number => builds.filter((x) => x === b).length;
  return [...new Set(builds)].sort((a, b) => many(b) - many(a) || builds.lastIndexOf(b) - builds.lastIndexOf(a)).slice(0, LEAN.builds);
}

/** A card's weight among those of its rarity (core `Mechanic.offerWeight`). */
export const offerWeight: NonNullable<Mechanic["offerWeight"]> = (_game, run, card) => (leansTo(run).includes(buildOf(card as string as CardKey)) ? LEAN.weight : LEAN.other) * (wantsMaker(run) && EC_MAKE.has(card as string) ? 3 : 1);
export const EC_MAKE = new Set(["coal_shovel", "bellows", "hot_box", "handful_of_coal", "branding_iron", "friction", "hot_lunch", "shake_the_grate", "pressure_cooker", "condenser", "well_done", "slow_roast", "stokers_pride", "meltdown", "clinkers_rake", "cow_chips", "kindling", "blast_pipe"]);
export const EC_USE = new Set(["steam_hammer", "scalding_jet", "firebox_blast", "pressure_valve", "steam_whistle", "steam_curtain", "runaway_boiler", "well_done", "slow_roast", "stokers_pride", "meltdown"]);
const wantsMaker = (run: RunState): boolean => { const d = deckCards(run).map((c) => c.card as string); return d.some((c) => EC_USE.has(c)) && !d.some((c) => EC_MAKE.has(c)); };
