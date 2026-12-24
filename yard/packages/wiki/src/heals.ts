import type { ActNo, Economy, Game } from "@yard/core";

/** What a beaten boss gives back of the health the player has lost, act by act but the last: the act it opens says how much (core `ActDef.healsIn`), else the economy does. */
export const healsBetween = (game: Game): readonly { readonly into: ActNo; readonly share: Economy["bossHealMissing"] }[] =>
  game.content.acts.slice(1).map((a) => ({ into: a.act, share: a.healsIn ?? game.content.economy.bossHealMissing }));
