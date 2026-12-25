// Heat's number on the engine, away until Heat is anything to the run.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { CARD_KEYS, card } from "../content/keys.ts";
import type { TrainView } from "../mechanics/train/view.ts";
import { cardWords } from "../mechanics/train/words.ts";
import { take, winFight } from "./helpers/chart-walk.ts";
import { between, inFight } from "./helpers/road-stops.ts";
import { scene } from "./helpers/scene.ts";
import { edit } from "./helpers/train-fixture.ts";

const stands = (s: GameState): boolean => (observe(game, s).screen as unknown as { readonly mech: { readonly train: TrainView } }).mech.train.heats;

// 24 December, a stranger's 32 minutes: it stood at 0 for a whole run in which nothing made any.
it("Heat's number stands from the first card that speaks of Heat on, and for the rest of the run, whatever becomes of that card", () => {
  for (const k of CARD_KEYS) expect([k, scene({ hand: [k] }).shown.heats]).toEqual([k, /\bHeat\b/.test(cardWords(game, game.content.cards[card(k)]!, 0) ?? "")]);
  /** Whether it stands in a fight, a turn later, and in the next fight, with these cards in the deck, all of them Braces once the first has begun. */
  const seen = (...cards: CardKey[]): boolean[] => {
    const opens = inFight(between({ cards }), "a1_gate");
    const lost = edit(opens, ({ run }) => { for (const c of Object.values(run.deck)) if (cards.some((k) => card(k) === c.card)) run.deck[c.uid] = { ...c, card: card("brace") }; }, game);
    return [opens, lost, take(lost, "endTurn:").state, inFight(winFight(lost).state, "a1_heelers")].map(stands);
  };
  expect([seen("coal_shovel"), seen("mail_car")]).toEqual([Array(4).fill(true), Array(4).fill(false)]);
});
