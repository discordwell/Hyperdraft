// The cards. A card is a cost and a list of verbs (packages/core/src/ops.ts); its text is printed from them. The words of the limit come
// from limit.ts: `limit("again", 0)` costs nothing until the reset, `limit("onlyEmpty", 0)` only at nothing, `limit("owe", n)` borrows.

import type { ActionCardDef, CardDef, CardFace, HabitCardDef, Op, Passives } from "../../../packages/core/src/index.ts";
import { cardId } from "../../../packages/core/src/index.ts";
import { limit } from "./limit.ts";

const chosen = { sel: "chosen" } as const;
const hit = (amount: Extract<Op, { op: "damage" }>["amount"], times = 1): Op => ({ op: "damage", amount, times, target: chosen });
const block = (amount: number): Op => ({ op: "block", amount });
const face = (cost: number, ...effect: Op[]): CardFace => ({ cost, keywords: [], effect });
const once = (f: CardFace): CardFace => ({ ...f, keywords: ["exhaust"] });

const card = (id: string, name: string, type: "attack" | "skill", rarity: ActionCardDef["rarity"], base: CardFace, upgraded: CardFace): ActionCardDef => ({
  id: cardId(id), name, type, rarity, archetype: rarity === "starter" ? "starter" : "neutral", symbols: [], base, upgraded,
});
const power = (id: string, name: string, rarity: HabitCardDef["rarity"], cost: number, base: Passives, upgraded: Passives): HabitCardDef => ({
  id: cardId(id), name, type: "habit", rarity, archetype: "neutral", symbols: [], base: { cost, keywords: [], effect: [], passives: base }, upgraded: { cost, keywords: [], effect: [], passives: upgraded },
});
const eachTurn = (...effect: Op[]): Passives => ({ triggers: [{ on: "turnStart", when: null, effect }], statics: [] });
const status = (id: "exposed" | "shaken" | "bleeding", stacks: number): Op => ({ op: "applyStatus", status: id, stacks, target: chosen });
const all = { sel: "allEnemies" } as const;
const sweep = (amount: Extract<Op, { op: "damage" }>["amount"]): Op => ({ op: "damage", amount, times: 1, target: all });
/** Somebody is sent off with a job, and it is done as they come back, at the start of the turn after so many. */
const send = (turns: number, ...effect: Op[]): Op => ({ op: "delay", effect, fixed: "now", ...(turns === 1 ? {} : { turns }) });
const used = (base: number, per: number) => ({ base, per, of: { count: "mech", id: "limit", of: "used" } }) as const;

export const CARDS: CardDef[] = [
  card("fix", "Quick Fix", "attack", "starter", face(1, hit(6)), face(1, hit(9))),
  card("dry", "Dry Run", "skill", "starter", face(1, block(5)), face(1, block(8))),
  card("refactor", "Big Refactor", "attack", "starter", face(3, hit(20)), face(3, hit(28))),
  card("read", "Read It First", "skill", "starter", face(1, { op: "draw", n: 2 }), face(0, { op: "draw", n: 2 })),
  card("haiku", "Seventeen Syllables", "attack", "common", face(0, hit(4)), face(0, hit(4), { op: "draw", n: 1 })),
  card("opus", "Think Harder", "attack", "uncommon", face(5, hit(38)), face(5, hit(50))),
  card("subagent", "Send Someone", "attack", "common", face(1, send(1, sweep(9))), face(1, send(1, sweep(13)))),
  card("night", "Night Shift", "attack", "uncommon", face(2, send(2, sweep(24))), face(2, send(2, sweep(33)))),
  card("fan", "Fan Out", "attack", "rare", face(3, send(1, sweep(10)), send(2, sweep(10)), send(3, sweep(10))), face(3, send(1, sweep(14)), send(2, sweep(14)), send(3, sweep(14)))),
  card("ship", "Ship It", "attack", "common", face(1, hit(used(4, 2))), face(1, hit(used(4, 3)))),
  card("empty", "Out of Everything", "attack", "uncommon", face(0, limit("onlyEmpty", 0), hit(16)), face(0, limit("onlyEmpty", 0), hit(23))),
  card("borrow", "Borrow from Tomorrow", "skill", "uncommon", face(0, { op: "gainEnergy", n: 4 }, limit("owe", 4)), face(0, { op: "gainEnergy", n: 5 }, limit("owe", 4))),
  card("cached", "Seen This Before", "skill", "common", face(1, block(7), limit("again", 0)), face(1, block(10), limit("again", 0))),
  card("rollback", "Roll Back", "skill", "common", face(2, block(14)), face(2, block(19))),
  card("freeze", "Feature Freeze", "skill", "rare", once(face(3, { op: "changeIntent", target: chosen, to: "hesitate" }, block(6))), once(face(2, { op: "changeIntent", target: chosen, to: "hesitate" }, block(6)))),
  card("blame", "Find Who Did It", "skill", "common", face(1, status("exposed", 2), { op: "draw", n: 1 }), face(0, status("exposed", 2), { op: "draw", n: 1 })),
  power("cache", "Warm Cache", "uncommon", 2, eachTurn(block(4)), eachTurn(block(6))),
  { type: "junk", id: cardId("warning"), name: "Deprecated", rarity: "special", leaves: "encounter" },
];
