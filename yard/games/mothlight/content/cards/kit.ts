// The words the card files are written in: one short name for each thing a card does or counts.

import type { ActionCardDef, Amount, CardFace, Condition, Count, HabitCardDef, HabitFace, Json, Keyword, MechData, MechOp, Op, StaticMod, Trigger } from "../../../../packages/core/src/index.ts";
import { cardId, opsIn } from "../../../../packages/core/src/index.ts";
import type { CardData, CountOf, Does, Happened, Held, Less, Need, Rule, Side } from "../../mechanics/kinds.ts";
import { MARKS, WICK } from "../../mechanics/kinds.ts";

export const cardKey = (key: string) => cardId(`moth_${key}`);
export const hit = (amount: Amount, times: Amount = 1): Op => ({ op: "damage", amount, times, target: { sel: "chosen" } });
export const sweep = (amount: Amount, times: Amount = 1): Op => ({ op: "damage", amount, times, target: { sel: "allEnemies" } });
export const strike = (amount: Amount): Op => ({ op: "damage", amount, times: 1, target: { sel: "subject" } });
export const block = (amount: Amount): Op => ({ op: "block", amount });
export const draw = (n: Amount): Op => ({ op: "draw", n });
export const oil = (n: Amount): Op => ({ op: "gainEnergy", n });
export const grit = (n: Amount): Op => ({ op: "gainGrit", n });
export const status = (status: "shaken" | "exposed" | "bleeding", stacks: Amount, sel: "chosen" | "allEnemies" = "chosen"): Op =>
  ({ op: "applyStatus", status, stacks, target: { sel } });
/** Flame for every foe, or for one. */
export const feeds = (stacks: number, sel: "chosen" | "allEnemies" = "allEnemies"): Op => ({ op: "applyStatus", status: "grit", stacks, target: { sel } });
/** All the Flame a foe has, or every foe: it is yours. */
export const takeFlame = (sel: "chosen" | "allEnemies"): Op => ({ op: "takeGrit", target: { sel } });
export const pause = (sel: "chosen" | "allEnemies"): Op => ({ op: "changeIntent", to: "hesitate", target: { sel } });
export const onTop = (n: number): Op => ({ op: "topdeck", n });
/** What the lantern's own rules do (mechanics/wick.ts). `aimed`: the card needs a foe chosen for it. */
export const does = (ev: Does, n: Amount = 1, aimed = false): MechOp => ({ op: "mech", id: WICK, ev, n, ...(aimed ? { target: { sel: "chosen" } as const } : {}) });

/** One line of the Next turn list, its numbers fixed as it is set. */
export const next = (...effect: Op[]): Op => ({ op: "delay", effect, fixed: "now" });
export const nextTurns = (turns: number, ...effect: Op[]): Op => ({ op: "delay", effect, fixed: "now", turns });
export const each = (times: Count, ...effect: Op[]): Op => ({ op: "repeat", times: just(times), effect });
export const when = (cond: Condition, ...then: Op[]): Op => ({ op: "if", cond, then, else: [] });
export const either = (cond: Condition, then: Op[], otherwise: Op[]): Op => ({ op: "if", cond, then, else: otherwise });
export const atLeast = (of: Count, n: number): Condition => ({ cond: "compare", of, atLeast: n });
export const exactly = (of: Count, n: number): Condition => ({ cond: "compare", of, exactly: n });

/** A number the lantern's own rules keep. */
export const own = (of: CountOf): Count => ({ count: "mech", id: WICK, of });
export const energy: Count = { count: "energy" };
export const plays: Count = { count: "playedThisTurn" };
export const guard: Count = { count: "block" };
export const burned: Count = { count: "exhausted" };
export const marks: Count = { count: "differentStatusesOn", target: { sel: "chosen" }, among: MARKS };
export const brine: Count = { count: "statusStacks", status: "bleeding", target: { sel: "chosen" } };
export const heat: Count = { count: "statusStacks", status: "grit", target: { sel: "player" } };
export const kill: Condition = { cond: "targetDefeated" };
export const opener: Condition = exactly(plays, 0);
export const left = (n: number): Condition => exactly(energy, n);
/** Energy that counts as 1. */
export const sparked: Condition = exactly(own("spark"), 1);
export const scale = (of: Count, base: number, per = 1): Amount => ({ base, per, of });
export const just = (of: Count, per = 1): Amount => ({ base: 0, per, of });

/** What a card does beside its words when played: whether it stays and burns, what it costs now, what must be there to play it. */
type More = {
  readonly burns?: true | ((up: number) => boolean);
  readonly stays?: true | ((up: number) => boolean);
  readonly refuses?: true;
  readonly fleeting?: true;
  readonly less?: (up: number) => Less | null;
  readonly whenBurns?: (up: number) => Op[];
  readonly needs?: (up: number) => Need;
  readonly held?: (up: number) => Held;
  readonly over?: (up: number) => number;
  readonly only?: "block";
  /** It would do nothing in a run whose lantern is never lit. */
  readonly light?: true;
};

/** A card's words on each side, with places its numbers fill (mechanics/words.ts). */
type Says = string | readonly [string, string];
const both = (says: Says): readonly [string, string] => (typeof says === "string" ? [says, says] : says);
const data = (d: CardData): MechData => ({ [WICK]: d as unknown as Json });

const costOf = (cost: number | ((up: number) => number), up: number): number => (typeof cost === "number" ? cost : cost(up));

export function card(key: string, name: string, rarity: ActionCardDef["rarity"], cost: number | ((up: number) => number), effects: (up: number) => Op[], says: Says, more: More = {}): ActionCardDef {
  const face = (up: number): CardFace => {
    const keywords: Keyword[] = [];
    const has = (it: More["stays"]): boolean => (typeof it === "function" ? it(up) : it === true);
    if (has(more.stays)) keywords.push("pocket");
    if (has(more.burns)) keywords.push("exhaust");
    if (more.fleeting) keywords.push("fleeting");
    if (more.refuses) keywords.push("unplayable");
    return { cost: costOf(cost, up), keywords, effect: effects(up) };
  };
  const side = (up: number): Side => {
    const less = more.less?.(up) ?? null;
    return { ...(less === null ? {} : { less }), ...(more.whenBurns ? { whenBurns: more.whenBurns(up) } : {}), ...(more.needs ? { needs: more.needs(up) } : {}), ...(more.held ? { held: more.held(up) } : {}), ...(more.over ? { over: more.over(up) } : {}), ...(more.only ? { only: more.only } : {}) };
  };
  const base = face(0);
  return { id: cardKey(key), name, rarity, archetype: rarity === "starter" ? "starter" : "neutral", symbols: [],
    type: opsIn(base.effect).some((op) => op.op === "damage") ? "attack" : "skill",
    base, upgraded: face(1),
    mech: data({ sides: [side(0), side(1)], says: both(says), ...(more.light ? { light: true } : {}) }) };
}

/** What a card that stays in play does: `when` what happens, or a rule that holds. */
export const on = (ev: Happened, effect: Op[], when: Condition | null = null): Trigger => ({ on: "mech", id: WICK, ev, when, effect });
export const turnEnd = (effect: Op[], when: Condition | null = null): Trigger => ({ on: "turnEnd", when, effect });
export const turnStart = (effect: Op[], when: Condition | null = null): Trigger => ({ on: "turnStart", when, effect });
export const rule = (of: Rule, n = 0): StaticMod => ({ mod: "mech", id: WICK, of, n });

/** A Power: `now` as it is played, then what it does while it is in play. */
export function habit(key: string, name: string, rarity: "common" | "uncommon" | "rare", cost: number, now: (up: number) => Op[], works: (up: number) => readonly (Trigger | StaticMod)[], says: Says): HabitCardDef {
  const face = (up: number): HabitFace => {
    const parts = works(up);
    return { cost, effect: now(up), keywords: [], passives: { statics: parts.filter((p): p is StaticMod => "mod" in p), triggers: parts.filter((p): p is Trigger => "on" in p) } };
  };
  return { id: cardKey(key), name, type: "habit", rarity, archetype: "neutral", symbols: [], base: face(0), upgraded: face(1), mech: data({ sides: [{}, {}], says: both(says) }) };
}
