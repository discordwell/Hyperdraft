// A pilot that stalls (A2.md's trap: "A pilot's stall was once read as an enemy's damage"): of its runs on the draft
// pack, some never end, and one card of the pack it drew in every run it never played.

import type { Plant } from "../../checks/types.ts";
import { gameOf } from "../screen/wired-base.ts";
import { pilotResult, plantResult } from "./job-base.ts";

const plant: Plant = {
  id: "players.pilot-stalled",
  rows: ["L129"],
  what: "the pilot never ended three of its runs, and never played a card it drew in every run",
  async make(given, ctx) {
    const game = await gameOf(given, ctx);
    const base = pilotResult(game, ctx.gameId);
    const m = base.measured as { cards: { card: string; drawn: number; played: number }[] };
    const playable = Object.entries(game.content.cards as Readonly<Record<string, { readonly type?: string }>>).find(([, c]) => c.type !== "junk")?.[0];
    const cards = m.cards.map((c) => (c.card === playable ? { ...c, played: 0 } : c));
    return { game, ctx: plantResult(ctx, plant.id, "A2", pilotResult(game, ctx.gameId, { capped: 3, cards })) };
  },
};

export default plant;
