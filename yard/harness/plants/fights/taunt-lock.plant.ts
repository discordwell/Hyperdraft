// A state plain play reaches on the first turn that no play wins from (row LN154; BRIEF 5.32, the owner's soft lock in
// the third game): the starting deck takes two copies of Taunt, a free card that gives every foe 20 Grit for the rest of
// the fight (the game's first card outside the starting deck, made Taunt). A person playing every card he holds plays it on his first turn; the searching players never do. From the
// first-time player's second turn no player wins the fight that the strongest player wins from its start:
// `fights.every-fight-ends` must fail it.

import type { ActionCardDef, Game } from "../../../packages/core/src/index.ts";
import type { Plant } from "../../checks/types.ts";

/** Taunt's faces: free, every foe gains 20 Grit for the fight. */
const face = { cost: 0, keywords: [], effect: [{ op: "applyStatus", status: "grit", stacks: 20, target: { sel: "allEnemies" } }] };

/**
 * The game's first card that is neither junk nor in the starting deck made Taunt, kept under its id (the sim's workers
 * take a plant's change as overrides of paths the content has), with two copies put in the starting deck.
 */
export function withTaunt(game: Game): Game {
  const c = game.content;
  const starter = new Set<string>(c.starterDeck);
  const def = Object.values(c.cards).find((d) => d.type !== "junk" && !starter.has(d.id)) as ActionCardDef | undefined;
  if (def === undefined) return game;
  const taunt = { ...def, name: "Taunt", type: "skill", base: face, upgraded: face } as unknown as ActionCardDef;
  return { ...game, content: { ...c, cards: { ...c.cards, [def.id]: taunt }, starterDeck: [...c.starterDeck, def.id, def.id] } };
}

const plant: Plant = {
  id: "fights.taunt-lock",
  rows: ["LN154"],
  what: "two copies of Taunt (free: every foe gains 20 Grit for the fight) in the starting deck, which a first-time player plays on his first turn",
  async make(game, ctx) {
    return { game: withTaunt(game), ctx: { ...ctx, plant: plant.id } };
  },
};

export default plant;
