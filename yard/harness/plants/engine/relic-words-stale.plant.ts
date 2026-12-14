// A relic's words written by hand that its module words otherwise from its data (row L52; ask delve A3-relic-words: a
// keepsake's `says` went stale when its number moved). A keepsake whose module reads `mech.heal` and words it, with a
// `says` that names an older number. `engine.text-from-data` must fail it, on any game.

import type { Game, Mechanic, RelicDef, RelicId } from "../../../packages/core/src/index.ts";
import type { Plant } from "../../checks/types.ts";

export const KEEPSAKE = "plant_keepsake" as RelicId;

/** The game with a keepsake its defining module words from its data, the pack's own words beside them. */
export function withKeepsake(game: Game, says: string | undefined): Game {
  const keepsake: RelicDef = { id: KEEPSAKE, name: "Iron Ration", rarity: "common", passives: { triggers: [], statics: [] }, mech: { heal: 6 }, ...(says === undefined ? {} : { says }) } as unknown as RelicDef;
  const d = game.rules.mechanics.defining;
  const defining: Mechanic = { ...d, relicText: (_g, r) => (r.id === KEEPSAKE ? `A rest mends ${(r.mech as { heal: number }).heal} more.` : (d.relicText?.(_g, r) ?? null)) } as Mechanic;
  return { ...game, content: { ...game.content, relics: { ...game.content.relics, [KEEPSAKE]: keepsake } }, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining } } } as Game;
}

const plant: Plant = {
  id: "engine.relic-words-stale",
  rows: ["L52"],
  what: "a relic's words written by hand name an older number than the one its module words from its data",
  async make(game, ctx) {
    return { game: withKeepsake(game, "A rest mends 4 more."), ctx: { ...ctx, plant: plant.id } };
  },
};

export default plant;
