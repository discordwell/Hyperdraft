// The effect vocabulary: bible part 1 section 8. An effect is data, a list of
// operations run in order (rule 68). Every operation kind has exactly one
// execute function and one text function (rules.ts, OpRegistry), so a card's
// text is rendered from what the card does and cannot disagree with it.
//
// Nothing here is a function. Conditions, amounts and selectors are data too.

import type { ActionId, CardId, EnemyId, FlagId, StepKey } from "./ids.ts";
import type { NonEmpty, Sym } from "./symbols.ts";
import type { StatusId } from "./statuses.ts";
import type { StepDef } from "./content.ts";

// ---------------------------------------------------------------------------
// Value expressions (section 8, "Amounts")

/** A game quantity an amount can scale with. */
export type Count =
  /** Rule 85: cards in your window. */
  | { readonly count: "windowSize" }
  | { readonly count: "drunk" }
  /** Rule 12: the current turn number. */
  | { readonly count: "turn" }
  /** Theory: different symbols among the cards in your hand (the played card has left it, rule 16). Wilds count as no symbol (rule 2). */
  | { readonly count: "differentSymbolsInOtherCards" }
  /** Every Angle: how many of the four statuses (rule 78) the unit has. */
  | { readonly count: "differentStatusesOn"; readonly target: SelOf<"chosen" | "subject" | "self" | "player"> }
  | { readonly count: "filledSteps" }
  | { readonly count: "enemiesNamed"; readonly enemy: EnemyId };

/** A constant, or `base + per × count`. Integers only. */
export type Amount = number | { readonly base: number; readonly per: number; readonly of: Count };

// ---------------------------------------------------------------------------
// Selectors

/**
 * Which units an operation touches. "self" is the acting unit: the enemy whose
 * intent runs, or the player for a card, relic or Habit. A multi-unit selector
 * works on each unit from left to right (rule 68).
 */
export type Sel =
  /** The enemy the player chose when playing the card (rule 71). */
  | { readonly sel: "chosen" }
  | { readonly sel: "allEnemies" }
  | { readonly sel: "player" }
  | { readonly sel: "self" }
  /** The enemy just left of the acting enemy, if any. */
  | { readonly sel: "leftOfSelf" }
  /** The unit the triggering event touched ("deal 3 damage to it"). */
  | { readonly sel: "subject" }
  /** Every enemy of this type, left to right. */
  | { readonly sel: "named"; readonly enemy: EnemyId };

export type SelKind = Sel["sel"];
export type SelOf<K extends SelKind> = Extract<Sel, { readonly sel: K }>;

/** Who acts in a pattern: an enemy type or the encounter's Scene. */
export type ActorRef = { readonly actor: "scene" } | { readonly actor: "enemy"; readonly enemy: EnemyId };

/** A step of the current case: by key, or the step the case names for the acting enemy (rule 142). */
export type StepRef = { readonly step: "key"; readonly key: StepKey } | { readonly step: "own" };

// ---------------------------------------------------------------------------
// Conditions (section 8, "Conditions")

export type Condition =
  /** Rule 94: the card was Paired when it left the hand to be played. */
  | { readonly cond: "paired" }
  | { readonly cond: "turnIs"; readonly turn: number }
  /** Rules 103-105. `set: false` reads "unless the flag is set". */
  | { readonly cond: "flag"; readonly flag: FlagId; readonly set: boolean }
  /** Rap Sheet: each listed status is on at least one enemy. */
  | { readonly cond: "statusesOnEnemies"; readonly statuses: NonEmpty<StatusId> }
  /** The case has a rival meter that has not filled. */
  | { readonly cond: "hasMeter" };

// ---------------------------------------------------------------------------
// Rewards an operation can grant (section 8 `reward`; rule 43)

export type RewardGrant =
  | { readonly grant: "gold"; readonly amount: number }
  | { readonly grant: "card"; readonly tier: "normal" | "elite" | "rare" }
  | { readonly grant: "relic"; readonly tier: "normal" | "boss" };

// ---------------------------------------------------------------------------
// Operations

/** Card effect operations (section 8, 13 ops). */
export type DamageOp = {
  readonly op: "damage";
  readonly amount: Amount;
  /** Hits, each worked out separately (rule 67). */
  readonly times: number;
  readonly target: SelOf<"chosen" | "allEnemies" | "subject" | "player" | "named">;
};
export type BlockOp = { readonly op: "block"; readonly amount: Amount };
export type DrawOp = { readonly op: "draw"; readonly n: Amount };
export type ScryOp = { readonly op: "scry"; readonly n: Amount };
export type GainEnergyOp = { readonly op: "gainEnergy"; readonly n: Amount };
/** Rule 80. Lint 3 (no Drink above 2) is the type. */
export type DrinkOp = { readonly op: "drink"; readonly n: 1 | 2 };
export type ApplyStatusOp = {
  readonly op: "applyStatus";
  readonly status: StatusId;
  readonly stacks: Amount;
  readonly target: SelOf<"chosen" | "allEnemies" | "subject" | "player" | "self" | "named">;
};
/** Bluff. The only replacement intent is Hesitate (rule 57). */
export type ChangeIntentOp = { readonly op: "changeIntent"; readonly target: SelOf<"chosen">; readonly to: "hesitate" };
/** Rule 38. */
export type FillOp = { readonly op: "fill"; readonly n: Amount };
/** Rule 24: a change lasts for this turn unless it says otherwise. */
export type SpendLimitOp = { readonly op: "spendLimit"; readonly delta: number; readonly lasts: "turn" | "encounter" };
/** Master Plan: the drawn card (the trigger's subject) becomes Paired. */
export type SetPairedOp = { readonly op: "setPaired" };
export type GainGritOp = { readonly op: "gainGrit"; readonly n: Amount };
/** Gin Mill: Drunk becomes n. */
export type SetDrunkOp = { readonly op: "setDrunk"; readonly n: number };

/** Enemy and Scene operations (section 8, 11 ops; `damage` and `applyStatus` are shared above). */
/** Each hit's number may scale with a count (the Ragman's Foreclose: 4 for each Debtor). */
export type AttackOp = { readonly op: "attack"; readonly amount: Amount; readonly times: number };
export type GainBlockOp = { readonly op: "gainBlock"; readonly amount: number; readonly target: SelOf<"self" | "leftOfSelf"> };
/** Rules 54-55. `upTo` caps how many of this enemy can be on the board. */
export type SummonOp = { readonly op: "summon"; readonly enemy: EnemyId; readonly count: number; readonly upTo: number | null };
/** Rule 58: a fleeing enemy is defeated. */
export type FleeOp = { readonly op: "flee"; readonly target: SelOf<"self" | "named" | "allEnemies"> };
/** Rule 63. */
export type AddJunkOp = { readonly op: "addJunk"; readonly card: CardId; readonly to: "discard" | "drawTop" };
/** Rules 44-45, 142. */
export type RewriteStepOp = { readonly op: "rewriteStep"; readonly step: StepRef; readonly to: StepDef };
/** Rule 60: fills the rival meter when the acting actor is one the case names. */
export type AdvanceOp = { readonly op: "advance"; readonly n: number };
/** Rule 143: never above the cap. */
export type AddDrunkOp = { readonly op: "addDrunk"; readonly n: number };
/** Rule 144: to the hand, or the discard pile if the hand is full. */
export type AddCardOp = { readonly op: "addCard"; readonly card: CardId; readonly upgraded: boolean; readonly temporary: boolean };

/** Case and run operations (section 8, 4 ops). */
export type SetFlagOp = { readonly op: "setFlag"; readonly flag: FlagId };
export type RewardOp = { readonly op: "reward"; readonly grant: RewardGrant };
export type HealOp = { readonly op: "heal"; readonly amount: Amount };
/** Rule 139. */
export type SwapActionOp = { readonly op: "swapAction"; readonly actor: ActorRef; readonly from: ActionId; readonly to: ActionId };

/**
 * Structure. "Paired: draw 2 cards instead." is `if(paired, then: [draw 2], else: [draw 1])`;
 * "Paired: gain 1 energy." is `if(paired, then: [gainEnergy 1], else: [])`.
 */
export type IfOp = { readonly op: "if"; readonly cond: Condition; readonly then: Effect; readonly else: Effect };

export type Op =
  | DamageOp
  | BlockOp
  | DrawOp
  | ScryOp
  | GainEnergyOp
  | DrinkOp
  | ApplyStatusOp
  | ChangeIntentOp
  | FillOp
  | SpendLimitOp
  | SetPairedOp
  | GainGritOp
  | SetDrunkOp
  | AttackOp
  | GainBlockOp
  | SummonOp
  | FleeOp
  | AddJunkOp
  | RewriteStepOp
  | AdvanceOp
  | AddDrunkOp
  | AddCardOp
  | SetFlagOp
  | RewardOp
  | HealOp
  | SwapActionOp
  | IfOp;

export type OpKind = Op["op"];
export type OpOf<K extends OpKind> = Extract<Op, { readonly op: K }>;

/** An effect: operations done one at a time in the order written (rule 68). */
export type Effect = readonly Op[];

/**
 * Which slot of content may use which operations. The type system does not
 * enforce this (an `if` holds any Effect); the content lint does, using this
 * table, and the interpreter assumes it.
 */
export const OPS_ALLOWED_IN = {
  card: ["damage", "block", "draw", "scry", "gainEnergy", "drink", "applyStatus", "changeIntent", "fill", "spendLimit", "gainGrit", "setDrunk", "if"],
  passive: ["damage", "block", "draw", "gainEnergy", "applyStatus", "fill", "spendLimit", "setPaired", "gainGrit", "setDrunk", "if"],
  intent: ["attack", "damage", "gainBlock", "applyStatus", "summon", "flee", "addJunk", "rewriteStep", "advance", "addDrunk", "addCard", "swapAction", "if"],
  caseEffect: ["summon", "flee", "rewriteStep", "swapAction", "setFlag", "reward", "heal", "applyStatus", "addCard", "if"],
} as const satisfies Record<string, readonly OpKind[]>;

// ---------------------------------------------------------------------------
// Hooks and triggers (section 8, "Hooks")

/**
 * A trigger: a hook, an optional condition, and an effect. `stepFilled` is not
 * here because it is a step's own on-fill effect (StepDef.onFill, rule 138).
 *
 * `cardDrawn` is one more hook than section 8 lists. Master Plan's
 * `setPaired (each drawn card)` needs a drawn-card trigger, and `cardDrawnPaired`
 * fires only for cards that are already Paired.
 */
export type Trigger =
  | { readonly on: "encounterStart"; readonly when: Condition | null; readonly effect: Effect }
  | { readonly on: "turnStart"; readonly when: Condition | null; readonly effect: Effect }
  /** Subject: the drawn card. */
  | { readonly on: "cardDrawn"; readonly when: Condition | null; readonly effect: Effect }
  /** Subject: the drawn card that became Paired (rule 91). */
  | { readonly on: "cardDrawnPaired"; readonly when: Condition | null; readonly effect: Effect }
  /** Subject: the unit the status went on. Rule 79 orders these between statuses. */
  | { readonly on: "statusApplied"; readonly to: "enemy" | "player"; readonly when: Condition | null; readonly effect: Effect }
  /** Rule 140: an enemy's reaction, after the step's own on-fill effect. */
  | { readonly on: "anyStepFilled"; readonly when: Condition | null; readonly effect: Effect }
  | { readonly on: "meterFull"; readonly when: Condition | null; readonly effect: Effect };

export type Hook = Trigger["on"] | "stepFilled";

// ---------------------------------------------------------------------------
// Static modifiers (section 8, "Static modifiers"): read at a named point, never run.

export type StaticMod =
  /** Little Black Book. Still never counts as a different symbol (rule 2). */
  | { readonly mod: "symbolIsWild"; readonly symbol: Sym }
  /** Iron Liver: the spend penalty is Drunk minus this, not minus 2 (rule 84). */
  | { readonly mod: "drunkThreshold"; readonly threshold: number }
  | { readonly mod: "scryBonus"; readonly n: number }
  | { readonly mod: "hunchBonus"; readonly n: number }
  | { readonly mod: "drawPerTurn"; readonly delta: number }
  | { readonly mod: "energyPerTurn"; readonly delta: number }
  | { readonly mod: "spendLimitAlways"; readonly delta: number }
  /** Hip Flask: the first Drink card played each encounter adds no Drunk. */
  | { readonly mod: "firstDrinkFree" };

export type StaticModKind = StaticMod["mod"];

/** What a relic or a Habit in play does while it is there. */
export type Passives = { readonly triggers: readonly Trigger[]; readonly statics: readonly StaticMod[] };
