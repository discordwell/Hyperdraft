// The words the card files are written in: one short name for each thing a card does or counts.

import type { ActionCardDef, Amount, CardDef, CardFace, Condition, Count, HabitCardDef, HabitFace, Keyword, Op, Trigger } from "../../../../packages/core/src/index.ts";
import { cardId, opsIn } from "../../../../packages/core/src/index.ts";

export const cardKey = (key: string) => cardId(`moth_${key}`);
export const hit = (amount: Amount, times: Amount = 1): Op => ({ op: "damage", amount, times, target: { sel: "chosen" } });
export const sweep = (amount: Amount, times: Amount = 1): Op => ({ op: "damage", amount, times, target: { sel: "allEnemies" } });
export const block = (amount: Amount): Op => ({ op: "block", amount });
export const draw = (count: number): Op => ({ op: "draw", n: count });
export const oil = (count: number): Op => ({ op: "gainEnergy", n: count });
export const status = (status: "shaken" | "exposed" | "bleeding", stacks: Amount, sel: "chosen" | "allEnemies" = "chosen"): Op =>
  ({ op: "applyStatus", status, stacks, target: { sel } });
export const grit = (n: Amount): Op => ({ op: "gainGrit", n });
export const next = (...effect: Op[]): Op => ({ op: "delay", effect });
export const chooseAsh = (n: number): Op => ({ op: "exhaustFromHand", n });
export const onTop: Op = { op: "topdeck", n: 1 };
export const pause = (sel: "chosen" | "allEnemies"): Op => ({ op: "changeIntent", to: "hesitate", target: { sel } });
export const when = (cond: Condition, ...then: Op[]): Op => ({ op: "if", cond, then, else: [] });
export const atLeast = (of: Count, n: number): Condition => ({ cond: "compare", of, atLeast: n });
export const left = (exactly: number): Condition => ({ cond: "compare", of: { count: "energy" }, exactly });
export const sparked = left(1);
export const opener: Condition = { cond: "compare", of: { count: "playedThisTurn" }, exactly: 0 };
export const kill: Condition = { cond: "targetDefeated" };
export const guard: Count = { count: "block" };
export const burns: Count = { count: "exhausted" };
export const marks: Count = { count: "differentStatusesOn", target: { sel: "chosen" } };
export const brine: Count = { count: "statusStacks", status: "bleeding", target: { sel: "chosen" } };
export const heat: Count = { count: "statusStacks", status: "grit", target: { sel: "player" } };
export const scale = (of: Count, base: number, per = 1): Amount => ({ base, per, of });
export const glow = (base: number, per: number): Amount => ({ base, per, of: { count: "energy" } });
export const trail = (base: number, per: number): Amount => ({ base, per, of: { count: "playedThisTurn" } });
export const ash = (base: number, per: number): Amount => ({ base, per, of: { count: "exhausted" } });

export function card(key: string, name: string, rarity: ActionCardDef["rarity"], cost: number, effects: (upgrade: number) => Op[], ...keywords: Keyword[]): ActionCardDef {
  const face = (upgrade: number): CardFace => ({ cost, keywords, effect: effects(upgrade) });
  const base = face(0);
  return { id: cardKey(key), name, rarity, archetype: rarity === "starter" ? "starter" : "neutral", symbols: [],
    type: opsIn(base.effect).some(effect => effect.op === "damage" || (effect.op === "applyStatus" && effect.target.sel === "chosen")) ? "attack" : "skill",
    base, upgraded: face(1) };
}

// A Habit enters play after its immediate effect. Its trigger lasts only for this fight.
export function habit(key: string, name: string, rarity: "uncommon" | "rare", cost: number, trigger: (up: number) => Trigger, ...effect: Op[]): HabitCardDef {
  const face = (up: number): HabitFace => ({ cost, effect, keywords: [], passives: { statics: [], triggers: [trigger(up)] } });
  return { id: cardKey(key), name, type: "habit", rarity, archetype: "neutral", symbols: [], base: face(0), upgraded: face(1) };
}
