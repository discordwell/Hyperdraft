// The game the second pilot's proof plays (DESIGN.md 4.2, item 3): the planted game of seed 2 with one card changed so
// that its play is strong (a hit of 14 for one energy) and its text on being spent is weak but worth having (a Block
// of 4). A pilot that never plays the card reads its spent text as its best use, because to that pilot the play is
// worth nothing; a pilot that plays it does not. The card is the planted game's quiet decoy, so no plant is touched.

import type { ActionCardDef, CardDef, CardFace, Game } from "@yard/core";
import { plantGame } from "@yard/content-plant";

export const HABIT_SEED = 2;
const planted = plantGame(HABIT_SEED);

/** The card a pilot with the habit never plays. */
export const habitCard: string = planted.answers.decoys.quiet;
/** The planted card whose text on being spent is worth more than its play, for every pilot. */
export const spendCard: string = planted.answers.spend;

const face = (hit: number): CardFace => ({ cost: 1, keywords: [], effect: [{ op: "damage", amount: hit, times: 1, target: { sel: "chosen" } }], spent: [{ op: "block", amount: 4 }] });
const def = planted.game.content.cards[habitCard as never] as ActionCardDef;
const changed: CardDef = { ...def, type: "attack", base: face(14), upgraded: face(17) };

export const habit2: Game = { ...planted.game, content: { ...planted.game.content, name: "habit-2", cards: { ...planted.game.content.cards, [habitCard]: changed } } };
