// A made-up game for the census of pairs (bin/pairs-census.ts), on the probe's chassis and foes: plain things, and four pairs
// planted among them, each of whose halves is harmless alone. Oil with Spark and the Bell with the Well play themselves; Ink
// with the Tide is as strong and asks for a choice every turn; Dust with the Lamp is between: when to use Dust again is a
// small choice, and a fixed order does it in three fights of four.
//   lock      Dust rattles a foe; the Lamp makes a rattled foe hesitate
//   once      Oil burns a foe; Spark does a great deal to a foe that burns
//   forever   the Bell gives a little Might; the Well heals whoever has Might, every turn
//   choice    once Ink is used up, the Tide holds the foe every other turn, and hands out an Answer each turn: on the turns
//             between (while Rush stands at two) it holds the foe, on the others it costs 15 health
// `rules: false` takes each pair's rule out: the Lamp, Spark, the Well and the Tide ask nothing of the other half and give little.

import type { ActionCardDef, CardFace, Game, Keyword, Op, RelicDef, Trigger } from "@yard/core";
import { cardId, indexById, ownStatus, relicId } from "@yard/core";
import { probe1 } from "../../content-probe/src/index.ts";

export const PLANTED = { lock: ["card:p_dust", "relic:p_lamp"], once: ["card:p_oil", "card:p_spark"], forever: ["relic:p_bell", "relic:p_well"], choice: ["card:p_ink", "relic:p_tide"] } as const;

const chosen = { sel: "chosen" } as const;
const hit = (amount: number, times = 1): Op => ({ op: "damage", amount, times, target: chosen });
const guard = (amount: number): Op => ({ op: "block", amount });
const face = (cost: number, effect: Op[], keywords: Keyword[] = []): CardFace => ({ cost, keywords, effect });

function card(id: string, name: string, type: "attack" | "skill", base: CardFace, rarity: "common" | "special" = "common"): ActionCardDef {
  return { id: cardId(id), name, rarity, archetype: "neutral", type, symbols: [], base, upgraded: base };
}

function relic(id: string, name: string, ...triggers: Trigger[]): RelicDef {
  return { id: relicId(id), name, rarity: "common", passives: { triggers, statics: [] } };
}

const started = (effect: Op[]): Trigger => ({ on: "encounterStart", when: null, effect });
const everyTurn = (effect: Op[], when: Trigger["when"] = null): Trigger => ({ on: "turnStart", when, effect });

export function pairsGame({ rules }: { readonly rules: boolean }): Game {
  const burning = { cond: "compare", of: { count: "statusStacks", status: "bleeding", target: chosen }, atLeast: 1 } as const;
  const might = { cond: "compare", of: { count: "statusStacks", status: "grit", target: { sel: "player" } }, atLeast: 1 } as const;
  const rush = (atLeast: number) => ({ cond: "compare", of: { count: "statusStacks", status: ownStatus("rush"), target: { sel: "player" } }, atLeast }) as const;
  const inked = { cond: "compare", of: { count: "exhausted" }, atLeast: 1 } as const;
  const holdAll: Op = { op: "changeIntent", target: { sel: "allEnemies" }, to: "hesitate" };
  // Rush goes down by one as each turn of yours ends: two, one, none and two again.
  const tide: Op[] = [
    { op: "if", cond: rush(1), then: [holdAll], else: [{ op: "applyStatus", status: ownStatus("rush"), stacks: 2, target: { sel: "player" } }] },
    { op: "addCard", card: cardId("p_answer"), upgraded: false, temporary: true },
  ];
  const cards = [
    card("p_ink", "Ink", "skill", face(0, [guard(3)], ["exhaust"])),
    card("p_answer", "Answer", "skill", { ...face(0, [{ op: "if", cond: rush(2), then: [holdAll], else: [{ op: "damage", amount: 15, times: 1, target: { sel: "player" } }] }], ["exhaust"]), held: [] }, "special"),
    card("p_dust", "Dust", "skill", face(1, [{ op: "applyStatus", status: "shaken", stacks: 4, target: chosen }])),
    card("p_oil", "Oil", "skill", face(0, [{ op: "applyStatus", status: "bleeding", stacks: 3, target: chosen }])),
    card("p_spark", "Spark", "attack", face(1, rules ? [{ op: "if", cond: burning, then: [hit(150)], else: [hit(6)] }] : [hit(6)])),
    card("p_jab", "Jab", "attack", face(0, [hit(4)])),
    card("p_hook", "Hook", "attack", face(1, [hit(8)])),
    card("p_pair", "One Two", "attack", face(1, [hit(4, 2)])),
    card("p_plank", "Plank", "skill", face(1, [guard(7)])),
    card("p_peek", "Peek", "skill", face(1, [guard(3), { op: "draw", n: 1 }])),
  ];
  const relics = [
    relic("p_lamp", "Lamp", ...(rules ? [everyTurn([holdAll], { cond: "statusesOnEnemies", statuses: ["shaken"] })] : [started([guard(6)])])),
    relic("p_bell", "Bell", started([{ op: "gainGrit", n: 1 }])),
    relic("p_well", "Well", ...(rules ? [everyTurn([{ op: "heal", amount: 14 }], might)] : [started([{ op: "heal", amount: 3 }])])),
    relic("p_tide", "Tide", ...(rules ? [everyTurn(tide, inked)] : [started([guard(5)])])),
    relic("p_mat", "Mat", started([guard(8)])),
    relic("p_cup", "Cup", started([{ op: "gainEnergy", n: 1 }])),
  ];
  const { content } = probe1;
  const kept = Object.values(content.cards).filter((c) => c.rarity === "starter" || c.rarity === "special");
  return { ...probe1, content: { ...content, name: `pairs-${rules ? "planted" : "plain"}`, cards: indexById([...kept, ...cards]), relics: indexById(relics) } };
}
