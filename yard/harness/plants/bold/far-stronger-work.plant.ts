// The owner's own case (ledger LN70; the second game as he played it, b357c55c0): a starter card that does the starter's
// work while every card reads sound in its slot. Drive Home read 1.3 times the next card in the slot and took 58% of the
// starter's damage for 28% of the effort. Here the first starter card takes 58% for 28% beside the second, fight by
// fight, and the slot is the sound result: only the starter's work can catch it (no plant held that reading before
// 2026-12-10). A starter of one kind of card has no second card to share the work with: its first card is planted far
// stronger in the slot instead.

import type { Plant } from "../../checks/types.ts";
import { SOUND, plantStrength, soundStrength } from "./strength-base.ts";

const plant: Plant = {
  id: "bold.far-stronger-work",
  rows: ["LN70"],
  what: "a starter card takes 58% of the starter's damage for 28% of the effort, its slot sound",
  async make(game, ctx) {
    const sound = await soundStrength(game, ctx.gameId);
    const [a, b] = sound.result.cards.filter((c) => c.inStarter);
    if (a === undefined) throw new Error("bold.far-stronger-work: the game's starter holds no card a player keeps");
    if (b === undefined) {
      const f = await soundStrength(game, ctx.gameId, (c, i) => (c === a.card ? 25 : SOUND[i % SOUND.length]!));
      return { game, ctx: plantStrength(ctx, plant.id, f.result) };
    }
    const dealt = Array.from({ length: 60 }, (_, i) => ({ [a.name]: 56 + (i % 5), [b.name]: 42 }));
    const effort = Array.from({ length: 60 }, () => ({ [a.name]: 28, [b.name]: 72 }));
    const cards = [a, b].map((c) => ({ card: c.card, name: c.name, copies: 1 }));
    return { game, ctx: plantStrength(ctx, plant.id, { ...sound.result, work: { fights: 60, dealt, effort, cards } }) };
  },
};

export default plant;
