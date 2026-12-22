// The cruise reading's planted games (ledger LN296; harness `balance.no-cruise`): the scaffold pack (the template every
// new game starts from) with a foe of 60 health and its two studies an act, and a pool of ordinary cards, then two cards:
//   edge   weak as dealt (2 energy for 3 damage) and, once a study raises it, 60 damage for nothing: the second game's
//          Temper in small, hard for the first fights and a cruise once the run can raise it (must be named)
//   heavy  as strong dealt as raised (1 energy for 18): it lifts the runs and leaves every fight to be fought (passes)

import type { ActionCardDef, CardFace, Game, Op } from "@yard/core";
import { cardId, enemyId, indexById } from "@yard/core";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";

const P = "scaffold_";
const hit = (amount: number): Op => ({ op: "damage", amount, times: 1, target: { sel: "chosen" } });
const guard = (amount: number): Op => ({ op: "block", amount });
const face = (cost: number, effect: Op[]): CardFace => ({ cost, keywords: [], effect });
const card = (key: string, name: string, type: "attack" | "skill", rarity: "starter" | "common" | "uncommon", b: CardFace, u: CardFace = b): ActionCardDef => ({ id: cardId(P + key), name, rarity, archetype: rarity === "starter" ? "starter" : "neutral", type, symbols: [], base: b, upgraded: u });

const STARTER = [card("strike", "Strike", "attack", "starter", face(1, [hit(6)]), face(1, [hit(9)])), card("guard", "Guard", "skill", "starter", face(1, [guard(5)]), face(1, [guard(8)]))];
const ORDINARY = [card("cleave", "Cleave", "attack", "common", face(1, [hit(8)]), face(1, [hit(11)])), card("parry", "Parry", "skill", "common", face(1, [guard(8)]), face(1, [guard(11)])), card("lunge", "Lunge", "attack", "uncommon", face(2, [hit(14)]), face(2, [hit(18)]))];
export const EDGE = `${P}edge`;
export const HEAVY = `${P}heavy`;
const edge = card("edge", "Edge", "attack", "uncommon", face(2, [hit(3)]), face(0, [hit(60)]));
const heavy = card("heavy", "Heavy", "attack", "uncommon", face(1, [hit(18)]), face(1, [hit(18)]));

const dummy = enemyId(`${P}dummy`);
export const cruise: Game = {
  ...scaffold,
  content: {
    ...scaffold.content,
    cards: indexById([...STARTER, scaffold.content.cards[cardId(`${P}junk`)]!, ...ORDINARY, edge, heavy] as never),
    enemies: { ...scaffold.content.enemies, [dummy]: { ...scaffold.content.enemies[dummy]!, hp: 60 } },
  },
} as Game;
