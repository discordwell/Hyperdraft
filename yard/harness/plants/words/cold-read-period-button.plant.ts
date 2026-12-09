// A word of the game's period on its own words to the player (the HG check's finding 3, 2026-12-09; WORDS.md rule 9):
// "Yard Bull" as a button's label, among the same words where they belong, in the name of an enemy and in a person's
// mouth. The cold read sampled one short label in three and never asked this one, and readers asked passed it. The rule
// fails it first, with no reader asked; the name and the line beside it, period talk where it belongs, pass.

import type { Plant } from "../../checks/types.ts";
import { AS_NAME } from "../../readers/words.ts";
import type { Said } from "../../readers/words.ts";
import { PERIOD_VOICE, plantedRoute, readBy, told } from "./base.ts";

const at = { shown: { told: "A rail yard at night; a railroad policeman with a lantern at the right; a hand of cards along the bottom" }, screen: "scene:planted" } as const;

const plant: Plant = {
  id: "words.cold-read-period-button",
  rows: ["B5.22-period-talk"],
  what: "\"Yard Bull\" as a button's label, beside the enemy named Yard Bull and a man's \"The yard bull ran him off the freight, so he walked the rest.\"",
  async make(game, ctx) {
    const name: Said = { key: "planted:name", text: "Yard Bull", kind: "name", by: null, as: AS_NAME, ...at };
    const button: Said = { key: "planted:button", text: "Yard Bull", kind: "own", by: null, as: "a button", ...at };
    const { ctx: planted, g } = await plantedRoute(ctx, plant.id, [name, told("line", "The yard bull ran him off the freight, so he walked the rest.", "the detective"), button], PERIOD_VOICE);
    return { game, ctx: await readBy(planted, g) };
  },
};

export default plant;
