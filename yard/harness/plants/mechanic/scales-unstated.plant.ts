// BRIEF 5.24, planted: a card carries the defining module's data and the module states nothing of what it grows with,
// so the scaling measure could not read it. `mechanic.scales` must fail. Robust to any content: it gives the first
// card that is not junk an empty entry of the defining module's data and takes the module's `scales` away.

import type { Plant } from "../../checks/types.ts";

const plant: Plant = {
  id: "mechanic.scales-unstated",
  rows: ["B5.24-routes"],
  what: "a card carries the defining module's data and the module states no `scales`; mechanic.scales must fail it",
  async make(game, ctx) {
    const { defining, risk } = game.rules.mechanics;
    const card = Object.values(game.content.cards).find((c) => c.type !== "junk");
    if (card === undefined) throw new Error("the plant needs a game with a card that is not junk");
    const { scales: _, ...silent } = defining;
    const cards = { ...game.content.cards, [card.id]: { ...card, mech: { ...card.mech, [defining.id]: {} } } };
    const planted = { ...game, content: { ...game.content, cards }, rules: { ...game.rules, mechanics: { defining: silent, ...(risk === undefined ? {} : { risk }) } } };
    return { game: planted as typeof game, ctx: { ...ctx, plant: plant.id } };
  },
};

export default plant;
