// The words the card files are written in: one short name for each thing a card does or counts. A card is
//
//   card("arm", "Leave Him the Arm", "common", 0, (up) => [does("limb"), hit(9)], "Lose a limb. Deal #1 damage.", { limb: true })
//
// `up` is 0, or 1 for the upgraded side. `#1` in its words is filled with what the second thing it does comes to
// (mechanics/words.ts has every kind of place), so a number is written once and is the number of this moment in the hand.

import type { ActionCardDef, Amount, CardFace, Condition, Count, HabitCardDef, HabitFace, Json, Keyword, MechData, MechOp, Op, StaticMod, Trigger } from "../../../../packages/core/src/index.ts";
import { cardId, opsIn } from "../../../../packages/core/src/index.ts";
import type { CardData, CountOf, Does, Happened, Less, Need, Rule, Side } from "../../mechanics/kinds.ts";
import { MOULT } from "../../mechanics/kinds.ts";

export const hit = (amount: Amount, times: Amount = 1): Op => ({ op: "damage", amount, times, target: { sel: "chosen" } });
export const sweep = (amount: Amount, times: Amount = 1): Op => ({ op: "damage", amount, times, target: { sel: "allEnemies" } });
/** Damage to the one a trigger is about. */
export const strike = (amount: Amount): Op => ({ op: "damage", amount, times: 1, target: { sel: "subject" } });
export const shell = (amount: Amount): Op => ({ op: "block", amount });
export const draw = (n: Amount): Op => ({ op: "draw", n });
export const energy = (n: Amount): Op => ({ op: "gainEnergy", n });
export const might = (n: Amount): Op => ({ op: "gainGrit", n });
export const heal = (amount: Amount): Op => ({ op: "heal", amount });
export const cracked = (n: Amount, sel: "chosen" | "allEnemies" | "player" = "chosen"): Op => ({ op: "applyStatus", status: "exposed", stacks: n, target: { sel } });
export const numb = (n: Amount, sel: "chosen" | "allEnemies" | "player" = "chosen"): Op => ({ op: "applyStatus", status: "shaken", stacks: n, target: { sel } });
export const leaking = (n: Amount, sel: "chosen" | "allEnemies" | "player" = "chosen"): Op => ({ op: "applyStatus", status: "bleeding", stacks: n, target: { sel } });
/** The foe loses its move. */
export const stun = (sel: "chosen" | "allEnemies" = "chosen"): Op => ({ op: "changeIntent", to: "hesitate", target: { sel } });
export const look = (n: Amount): Op => ({ op: "scry", n });
export const onTop = (n: number): Op => ({ op: "topdeck", n });
export const spend = (n: number): Op => ({ op: "exhaustFromHand", n });
/** The card goes back to her hand as its play ends. */
export const comesBack: Op = { op: "comeBack", to: "hand" };
/** What Moult's own rules do (mechanics/kinds.ts `Does`). `aimed`: the card needs a foe chosen for it. */
export const does = (ev: Does, n: Amount = 1, aimed = false): MechOp => ({ op: "mech", id: MOULT, ev, n, ...(aimed ? { target: { sel: "chosen" } as const } : {}) });

/** What waits for next turn, its numbers fixed as it is set; the same on each of the next turns. */
export const next = (...effect: Op[]): Op => ({ op: "delay", effect, fixed: "now" });
export const nextTurns = (turns: number, ...effect: Op[]): Op => ({ op: "delay", effect, fixed: "now", turns });
export const each = (times: Amount | Count, ...effect: Op[]): Op => ({ op: "repeat", times: typeof times === "object" && "count" in times ? just(times) : times, effect });
export const when = (cond: Condition, ...then: Op[]): Op => ({ op: "if", cond, then, else: [] });
export const either = (cond: Condition, then: Op[], otherwise: Op[]): Op => ({ op: "if", cond, then, else: otherwise });
export const atLeast = (of: Count, n: number): Condition => ({ cond: "compare", of, atLeast: n });
export const atMost = (of: Count, n: number): Condition => ({ cond: "compare", of, atMost: n });
export const exactly = (of: Count, n: number): Condition => ({ cond: "compare", of, exactly: n });

/** Played only where `of` comes to n: otherwise it would do nothing, and says why. An attack's Might is a hit too. */
export const some = (of: Count, why: string, n = 1): { readonly needs: () => Need } => ({ needs: () => ({ is: atLeast(of, n), why }) });
export const someHit = (of: Count, why: string): { readonly needs: () => Need } => ({ needs: () => ({ is: [atLeast(of, 1), atLeast(own("might"), 1)], why }) });
/** A number Moult's own rules keep (mechanics/kinds.ts `CountOf`). */
export const own = (of: CountOf): Count => ({ count: "mech", id: MOULT, of });
export const worn: Count = { count: "block" };
export const plays: Count = { count: "playedThisTurn" };
export const left: Count = { count: "energy" };
export const inHand: Count = { count: "inHand" };
export const gone: Count = { count: "exhausted" };
/** What the foe aimed at is about to do to her; what all of them are. */
export const blow: Count = { count: "blow", target: { sel: "chosen" } };
export const blows: Count = { count: "blows" };
export const isSoft: Condition = exactly(own("soft"), 1);
/** Its foe has fallen to it, or the shell round him has broken and lies there (Perkin Loy). */
export const kill: Condition = { cond: "compare", of: { count: "mech", id: MOULT, of: "aimFell" satisfies CountOf }, atLeast: 1 };
/** `base` and `per` for each of what is counted; or `per` for each alone. */
export const scale = (of: Count, base: number, per = 1): Amount => ({ base, per, of });
export const just = (of: Count, per = 1): Amount => ({ base: 0, per, of });

/** What a card does beside its words when played: whether it is gone for the fight, stays in the hand, what it costs now, what must hold to play it. */
type More = {
  readonly gone?: true | ((up: number) => boolean);
  readonly stays?: true | ((up: number) => boolean);
  readonly less?: (up: number) => Less | null;
  readonly needs?: (up: number) => Need | null;
  /** It takes a limb; a foe eats what it takes, a boss two; a foe eats the cast; it makes her moult; it comes back to her hand when she moults (mechanics/kinds.ts `Side`). */
  readonly limb?: true;
  readonly fed?: true;
  readonly bait?: true;
  readonly moults?: true;
  readonly returns?: true;
  /** Aimed only at a foe about to hit her; only at one that has struck since it last waited; while it is in her hand she can moult again and again. */
  readonly atBlow?: true;
  readonly waits?: true;
  /** Aimed only at a foe about to move, and once. */
  readonly moves?: true;
  readonly splits?: (up: number) => number;
  readonly holds?: string;
  readonly unplayable?: true;
  readonly type?: "attack" | "skill";
};
type Says = string | readonly [string, string];
const both = (says: Says): readonly [string, string] => (typeof says === "string" ? [says, says] : says);
const data = (d: CardData): MechData => ({ [MOULT]: d as unknown as Json });
const costOf = (cost: number | ((up: number) => number), up: number): number => (typeof cost === "number" ? cost : cost(up));
const side = (more: More, up: number): Side => {
  const less = more.less?.(up) ?? null;
  const needs = more.needs?.(up) ?? null;
  const { limb, fed, bait, moults, returns, atBlow, waits, moves, splits, holds } = more;
  return { ...(less === null ? {} : { less }), ...(needs === null ? {} : { needs }), ...(limb && { limb }), ...(fed && { fed }), ...(bait && { bait }), ...(moults && { moults }), ...(returns && { returns }), ...(holds !== undefined && { holds }), ...(atBlow && { atBlow }), ...(waits && { waits }), ...(moves && { moves }), ...(splits && { splits: splits(up) }) };
};

export function card(key: string, name: string, rarity: ActionCardDef["rarity"], cost: number | ((up: number) => number), effects: (up: number) => Op[], says: Says, more: More = {}): ActionCardDef {
  const face = (up: number): CardFace => {
    const keywords: Keyword[] = [];
    const has = (it: More["stays"]): boolean => (typeof it === "function" ? it(up) : it === true);
    if (has(more.stays)) keywords.push("pocket");
    if (has(more.gone)) keywords.push("exhaust");
    if (more.unplayable === true) keywords.push("unplayable");
    return { cost: costOf(cost, up), keywords, effect: effects(up) };
  };
  const base = face(0);
  const hits = opsIn(base.effect).some((op) => op.op === "damage" || (op.op === "mech" && (op.ev === "pierce" || op.ev === "pierceAll")));
  return {
    id: cardId(key), name, rarity, archetype: rarity === "starter" ? "starter" : "neutral", symbols: [],
    type: more.type ?? (hits ? "attack" : "skill"), base, upgraded: face(1), mech: data({ sides: [side(more, 0), side(more, 1)], says: both(says) }),
  };
}

/** What a card that lasts the fight answers (mechanics/kinds.ts `Happened`), or a rule that holds while it is in play. */
export const on = (ev: Happened, effect: Op[], when: Condition | null = null): Trigger => ({ on: "mech", id: MOULT, ev, when, effect });
export const turnStart = (effect: Op[], when: Condition | null = null): Trigger => ({ on: "turnStart", when, effect });
export const turnEnd = (effect: Op[], when: Condition | null = null): Trigger => ({ on: "turnEnd", when, effect });
export const fell = (effect: Op[], when: Condition | null = null): Trigger => ({ on: "enemyDefeated", when, effect });
export const rule = (of: Rule, n = 0): StaticMod => ({ mod: "mech", id: MOULT, of, n });

/** A card that lasts the fight: `now` as it is played, then what it does while it is in play. */
export function lasts(key: string, name: string, rarity: "common" | "uncommon" | "rare", cost: number | ((up: number) => number), now: (up: number) => Op[], works: (up: number) => readonly (Trigger | StaticMod)[], says: Says): HabitCardDef {
  const face = (up: number): HabitFace => {
    const parts = works(up);
    return { cost: costOf(cost, up), effect: now(up), keywords: [], passives: { statics: parts.filter((p): p is StaticMod => "mod" in p), triggers: parts.filter((p): p is Trigger => "on" in p) } };
  };
  return { id: cardId(key), name, type: "habit", rarity, archetype: "neutral", symbols: [], base: face(0), upgraded: face(1), mech: data({ sides: [{}, {}], says: both(says) }) };
}
