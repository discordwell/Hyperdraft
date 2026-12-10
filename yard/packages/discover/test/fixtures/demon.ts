// The scaling measure's passing control (harness/targets.ts `routes.line`; DESIGN 5.5): the first game with the
// reference game's Demon Form planted at its published value on the chassis, a 3-energy Habit that gains 2 Grit at the
// start of each turn (3 upgraded). The owner's example of a spike: "Like a demon form".

import type { CardDef, Game } from "@yard/core";
import { cardId } from "@yard/core";
import { noir } from "@yard/content-noir";

export const DEMON = "planted_demon_form";

const habit = (n: number) => ({ cost: 3, keywords: [], effect: [], passives: { triggers: [{ on: "turnStart", when: null, effect: [{ op: "gainGrit", n }] }], statics: [] } });
const demon = { id: cardId(DEMON), name: "Demon Form", rarity: "rare", archetype: "bruiser", type: "habit", symbols: ["boot"], base: habit(2), upgraded: habit(3) } as unknown as CardDef;

export const demonGame: Game = { ...noir, content: { ...noir.content, cards: { ...noir.content.cards, [demon.id]: demon } } };
