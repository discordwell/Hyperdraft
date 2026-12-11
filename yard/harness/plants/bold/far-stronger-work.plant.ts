// The owner's own case (ledger LN70; the second game as he played it, b357c55c0): a starter card that does the starter's
// work while every card reads sound in its slot. Drive Home read 1.3 times the next card in the slot and took 58% of the
// starter's damage for 28% of the effort. Here the first starter card takes 58% for 28%, fight by fight, and the slot
// is the sound result: only the starter's work can catch it (no plant held that reading before 2026-12-10).

import type { Plant } from "../../checks/types.ts";
import { plantStrength, soundStrength } from "./strength-base.ts";

const plant: Plant = {
  id: "bold.far-stronger-work",
  rows: ["LN70"],
  what: "a starter card takes 58% of the starter's damage for 28% of the effort, its slot sound",
  async make(game, ctx) {
    const sound = await soundStrength(game, ctx.gameId);
    const starter = sound.result.cards.filter((c) => c.inStarter);
    const [a, b] = starter as [(typeof starter)[number], (typeof starter)[number] | undefined];
    const rest = b?.name ?? "a card the starter does not deal";
    const dealt = Array.from({ length: 60 }, (_, i) => ({ [a.name]: 56 + (i % 5), [rest]: 42 }));
    const effort = Array.from({ length: 60 }, () => ({ [a.name]: 28, [rest]: 72 }));
    const cards = starter.map((c) => ({ card: c.card, name: c.name, copies: 1 }));
    return { game, ctx: plantStrength(ctx, plant.id, { ...sound.result, work: { fights: 60, dealt, effort, cards } }) };
  },
};

export default plant;
