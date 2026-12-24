// The scaffold with the rule that the last card played before a case closes comes along to the next one (content
// `lastComesAlong`), as far as a player that chooses that card reads it: which card it is, in the run as the case closes.

import type { CardUid, Game, Mechanic, RunState } from "@yard/core";
import { cardId } from "@yard/core";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

/** This game, with the rule. `also` is done as each card is played. */
export function bringing(game: Game, also?: NonNullable<Mechanic["hooks"]["cardPlayed"]>): Game {
  const { defining } = game.rules.mechanics;
  const cardPlayed: Mechanic["hooks"]["cardPlayed"] = (es, s, card, next) => {
    defining.hooks.cardPlayed?.(es, s, card, next);
    if (es.run.deck[card]?.lifetime === "run") (es.run as RunState & { along?: CardUid }).along = card;
    also?.(es, s, card, next);
  };
  return {
    ...game,
    content: { ...game.content, lastComesAlong: true },
    rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining: { ...defining, hooks: { ...defining.hooks, cardPlayed } } } },
  } as Game;
}

/** The scaffold on a deck whose cards are not all alike, without the rule and with it. */
export const without: Game = { ...scaffold, content: { ...scaffold.content, starterDeck: ["strike", "strike", "strike", "heavy", "guard", "guard", "look", "look", "brace"].map((k) => cardId(`scaffold_${k}`)) } };
export const along: Game = bringing(without);
