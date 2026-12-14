// A card whose worth comes only through another card's play (harness unit HY-b, gap 4): the scaffold pack with a pair.
//   tinder  1 energy, does nothing, and is exhausted: alone, a card never worth playing (the fourth game's Ask Them,
//           whose debt only a 720 lets go; the fifth's Coal Shovel, Heat with no spender)
//   pyre    1 energy, 16 damage for each card exhausted this fight: alone, nothing exhausts, so it hits for 0
// Each reads as nothing in the bare starter; in their route's deck, the starter with both, each is what makes the other
// pay. `censusRoutes` below is the route deck as a game states it in its players/census.ts.

import type { ActionCardDef, CardFace, Game, Op } from "@yard/core";
import { cardId, indexById } from "@yard/core";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";
import type { CensusRoute } from "../../src/census-read.ts";

const P = "scaffold_";
export const TINDER = `${P}tinder`;
export const PYRE = `${P}pyre`;
const face = (cost: number, effect: Op[], keywords: CardFace["keywords"] = []): CardFace => ({ cost, keywords, effect });
const card = (key: string, name: string, type: "attack" | "skill", b: CardFace): ActionCardDef => ({ id: cardId(P + key), name, rarity: "common", archetype: "neutral", type, symbols: [], base: b, upgraded: b });
const tinder = card("tinder", "Tinder", "skill", face(1, [], ["exhaust"]));
const pyre = card("pyre", "Pyre", "attack", face(1, [{ op: "damage", amount: { base: 0, per: 16, of: { count: "exhausted" } }, times: 1, target: { sel: "chosen" } }]));

export const pair: Game = { ...scaffold, content: { ...scaffold.content, cards: { ...scaffold.content.cards, ...indexById([tinder, pyre] as never) } } } as Game;

export const censusRoutes: readonly CensusRoute[] = [{ id: "fire", cards: [PYRE, TINDER] }];
