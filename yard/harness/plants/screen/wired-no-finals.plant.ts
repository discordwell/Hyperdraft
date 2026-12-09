// A client with no finals named (the HC check, 2026-12-08: the client template passed every screen check with none): the
// art run keeps a final of the first act's first enemy and of the first card, and the art table draws neither, so the
// page draws the stand-ins made in code. Every encounter has its frame.

import type { Plant } from "../../checks/types.ts";
import type { WiredCtx } from "../../checks/screen/wired.check.ts";
import { firstCase, framesOf, gameOf } from "./wired-base.ts";

const plant: Plant = {
  id: "screen.wired-no-finals",
  rows: ["B5.14-skin"],
  what: "the art run keeps finals of the first act's enemy and a card, and the client's art table names neither",
  async make(given, ctx) {
    const game = await gameOf(given, ctx);
    const c = game.content.cases[firstCase(game) as keyof typeof game.content.cases]!;
    const enemy = c.enemies[0]?.enemy ?? Object.keys(game.content.enemies)[0];
    const card = Object.keys(game.content.cards).sort()[0];
    if (enemy === undefined || card === undefined) throw new Error("the game has no enemy or no card to plant a final of");
    const planted: WiredCtx = {
      ...ctx,
      plant: plant.id,
      wiring: { frames: framesOf(game), framesFrom: "planted frames", finals: { names: [`char.${enemy}.idle`, `card.${card}`], from: "a planted art run" }, art: { picture: () => null, figure: () => null } },
    };
    return { game, ctx: planted };
  },
};

export default plant;
