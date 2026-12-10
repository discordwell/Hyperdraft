// The planted card of the `mechanic.scales-said` plants (harness unit HR-C): on any game, the first card that is not junk
// carries the defining module's data, the module words it (`cardText`) and states what it grows with (`scales`), and
// the plan gives words for two counts of the plant's own. Each plant sets what the card's words say and what its
// statement names; every other card reads as the game has it.

import type { Ctx, Game } from "../../checks/types.ts";

/** Two counts of the plant's own, each with the words a card's text says it with. */
export const COUNTS = {
  pile: { count: "plant:stones in the pile", words: "for each stone in the pile" },
  turns: { count: "plant:turns this fight", words: "more each turn this fight" },
} as const;

/** The game and plan with the planted card: its words say `words` (or nothing that grows), and it states `states`. */
export function plantScales(game: Game, ctx: Ctx, plant: string, o: { readonly says: keyof typeof COUNTS | null; readonly states: readonly (keyof typeof COUNTS)[] }): { readonly game: Game; readonly ctx: Ctx } {
  const { defining, risk } = game.rules.mechanics;
  const card = Object.values(game.content.cards).find((c) => c.type !== "junk");
  if (card === undefined) throw new Error("the plant needs a game with a card that is not junk");
  const text = o.says === null ? "Hit 3." : `Hit 3 ${COUNTS[o.says].words}.`;
  const planted = {
    ...defining,
    cardText: (g: Game, c: typeof card, tier: number) => (c.id === card.id ? text : (defining.cardText?.(g, c, tier) ?? null)),
    scales: (g: Game, c: typeof card) => (c.id === card.id ? o.states.map((k) => COUNTS[k].count) : (defining.scales?.(g, c) ?? [])),
  };
  const cards = { ...game.content.cards, [card.id]: { ...card, mech: { ...card.mech, [defining.id]: {} } } };
  const said = { ...ctx.plan.scalesSaid, [COUNTS.pile.count]: COUNTS.pile.words, [COUNTS.turns.count]: COUNTS.turns.words };
  const g = { ...game, content: { ...game.content, cards }, rules: { ...game.rules, mechanics: { defining: planted, ...(risk === undefined ? {} : { risk }) } } };
  return { game: g as Game, ctx: { ...ctx, plan: { ...ctx.plan, scalesSaid: said }, plant } };
}
