// The effect vocabulary: bible part 1 section 8. An effect is data, a list of
// operations run in order (rule 68). Every operation kind has exactly one
// execute function and one text function (rules.ts, OpRegistry), so a card's
// text is rendered from what the card does and cannot disagree with it.
//
// Nothing here is a function. Conditions, amounts and selectors are data too.

import type { ActionId, CardId, CardUid, CaseId, EnemyId, FavorId, FlagId, RelicId, StepKey } from "./ids.ts";
import type { NonEmpty, Sym } from "./symbols.ts";
import type { StatusId } from "./statuses.ts";
import type { CastRef, FindDef, PieceKind, PrizeThing, StepDef, StepGrowth } from "./content.ts";

// ---------------------------------------------------------------------------
// Value expressions (section 8, "Amounts")

/** A game quantity an amount can scale with. */
export type Count =
  /** Rule 85: cards in your window. */
  | { readonly count: "windowSize" }
  | { readonly count: "drunk" }
  /**
   * Different symbols among cards (V6). `otherCards` and `hand` read the hand
   * as it is now: `otherCards` is the phrase for a card's own text, since the
   * played card has left the hand (rule 16), `hand` the phrase for a passive.
   * `spent` reads the cards spent this turn, from the `turnEnd` triggers on.
   * Wilds, and symbols a static makes wild, count as no symbol (rules 2, 151).
   */
  | { readonly count: "differentSymbols"; readonly in: "otherCards" | "hand" | "window" | "spent" }
  /** V1: the energy you have now. */
  | { readonly count: "energy" }
  /**
   * V2: cards whose play has finished this turn (encounter.finishCardPlay); the
   * card reading it never counts itself. A card that missed counts (rule 170).
   * `only: "drink"` (2026-12-03, Breath Mints) counts only cards with a `drink`
   * operation, Hip Flask's free one included.
   */
  | { readonly count: "playedThisTurn"; readonly only?: "drink" }
  /** Cards of this name whose play has finished this encounter, whichever copy (EncounterState.timesPlayed). */
  | { readonly count: "timesPlayed"; readonly card: CardId }
  /** Drink cards whose play has finished this encounter. */
  | { readonly count: "drinksThisEncounter" }
  /** The damage this play of a card has dealt so far, Block or no, or only what was left over once whom it hit had fallen. */
  | { readonly count: "dealt"; readonly over?: true }
  /** One status on every enemy, added up. */
  | { readonly count: "onEnemies"; readonly status: StatusId }
  /**
   * V3: stacks of one status on one unit, read when the operation runs (rule 68). `self`: on the enemy whose intent it is.
   * `every`: counted by so many at a time, what is left over not at all ("1 for each 8 Strength it has").
   */
  | { readonly count: "statusStacks"; readonly status: StatusId; readonly target: SelOf<"chosen" | "player" | "subject" | "self">; readonly every?: number }
  /** V4: enemies of any type on the board now. */
  | { readonly count: "enemies" }
  /** Everybody beaten for good, or gone, in this fight; `only` those put down, and not who walked out: those down now, or (`everDown`) also who has got up since. */
  | { readonly count: "beaten"; readonly only?: "down" | "everDown" }
  /** The case's windows still lit (content CaseDef.windows). */
  | { readonly count: "litWindows" }
  /** What the next card you would draw costs, where it lies face up (content CaseDef.faceUp); 0 with none there. */
  | { readonly count: "topCost" }
  /** Your relics that are tagged (TagOp). */
  | { readonly count: "tagged" }
  /** Cards of yours that somebody here holds (engine/taken.ts). */
  | { readonly count: "taken" }
  /** The symbols this card has just taken off the case (`takeSymbols`). */
  | { readonly count: "torn" }
  /** The enemies this card has just made attack you (`goad`). */
  | { readonly count: "goaded" }
  /** Whoever the card being played has called in (`call`), still standing or not. */
  | { readonly count: "cameIn" }
  /** Enemies who will attack you at the end of this turn: the attack they show now, not one just in or made to Hesitate (engine/intents.ts aboutToAttack). */
  | { readonly count: "aboutToAttack" }
  /** Enemies on the board who will not (`aboutToAttack`). */
  | { readonly count: "quiet" }
  /** What is coming at you at the end of this turn from those about to attack: their hits one by one, or (`target`) the damage one of them will do, before your Block. */
  | { readonly count: "blows" }
  | { readonly count: "blow"; readonly target: SelOf<"chosen"> }
  /**
   * The health his attack has taken off you in the move he is making (what your Block stopped is not in it): for a part of
   * a move that needs the blow to get through (`throughBlock`), and for an `enemyAttacked` trigger.
   */
  | { readonly count: "tookFromYou" }
  /** Enemies the case has shown you: on the board now, beaten, or gone. */
  | { readonly count: "met" }
  /** Enemies the wave due next turn brings (rule 179: those its tell shows), 0 with none due. */
  | { readonly count: "comingIn" }
  /** The turn it is, the first being 1. */
  | { readonly count: "turn" }
  /** V5: Paired cards in your hand (rule 93); a played card has left the hand. */
  | { readonly count: "pairedInHand" }
  /** The cards in your hand, all of them; a played card has left it. */
  | { readonly count: "inHand" }
  /** The cards in your hand you could have used: Junk is no use to anybody, so it does not count (Major Farrell's ruler). */
  | { readonly count: "held" }
  /** V7: cards Exhausted this encounter (piles.exhausted), or since this turn began. */
  | { readonly count: "exhausted"; readonly in?: "turn" }
  /**
   * Cards your scries have revealed this encounter (rule 86), each once, kept on the encounter (2026-12-06, BRIEF 5.10:
   * Paper Trail, the Legwork hit that grows with the digging done this fight).
   */
  | { readonly count: "scriedThisEncounter" }
  /** Every Angle: how many of the four statuses (rule 78) the unit has, or of those named in `among` (Mothlight's marks, 2026-12-22: the Flame of a foe is none). */
  | { readonly count: "differentStatusesOn"; readonly target: SelOf<"chosen" | "subject" | "self" | "player">; readonly among?: readonly StatusId[] }
  | { readonly count: "filledSteps" }
  /** Steps still to be filled, one passed over not among them. */
  | { readonly count: "stepsLeft" }
  /** Symbols on the case's steps, wilds and Fills included, those of filled steps too. */
  | { readonly count: "symbolsOnCase" }
  /** What the case's deed came to (content DeedGoal): the damage of the blow, the health he was left with. 0 with none done. */
  | { readonly count: "deed" }
  | { readonly count: "enemiesNamed"; readonly enemy: EnemyId }
  /** Rules 60-62: the boxes of the case's rival meter filled so far, 0 with none (Act 2's flood reads its water: run-whole.md section 9, "Build it"). */
  | { readonly count: "meterFilled"; /** They are what you owe (content RivalDef `page`), and the words say so. */ readonly page?: true }
  /** Cards you have spent this encounter, one pitched at an enemy or played with Both included (EncounterState.spent). */
  | { readonly count: "spentThisEncounter" }
  /** Rule 23: your spend limit as it stands now (the maintainer's ruling 13, 2026-12-04: Prize Belt's cap). */
  | { readonly count: "spendLimit" }
  /** Form F3 of the doubled pool: your Block now (rule 72), the number on screen (Stiff-Arm: "Deal damage equal to your Block."). */
  | { readonly count: "block" }
  /** A count the module `id` keeps or works out (mechanic.ts `counter`), by its own name for it. */
  | { readonly count: "mech"; readonly id: string; readonly of: string };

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
  /** Whoever the card being played has called in (`call`), those still standing. */
  | { readonly sel: "cameIn" }
  /** Every enemy of this type, left to right; with `cast`, only the one shown under that fixed cast name (rule 146), as Stanley Kowalczyk is one Pickpocket of the School on Cable Street. */
  | { readonly sel: "named"; readonly enemy: EnemyId; readonly cast?: string };

export type SelKind = Sel["sel"];
export type SelOf<K extends SelKind> = Extract<Sel, { readonly sel: K }>;

/** Who acts in a pattern: an enemy type or the encounter's Scene. */
export type ActorRef = { readonly actor: "scene" } | { readonly actor: "enemy"; readonly enemy: EnemyId };

/** A step of the current case: by key, the step the case names for the acting enemy (rule 142), or the one that is being worked: the first open one that asks for symbols (query.ts `stepAt`). */
export type StepRef = { readonly step: "key"; readonly key: StepKey } | { readonly step: "own" } | { readonly step: "open" };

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
  | { readonly cond: "hasMeter" }
  /** V8: compare the count as the `if` is reached. The turn number stays with `turnIs`. */
  | { readonly cond: "compare"; readonly of: Count; readonly atLeast: number }
  | { readonly cond: "compare"; readonly of: Count; readonly atMost: number }
  | { readonly cond: "compare"; readonly of: Count; readonly exactly: number }
  /** V9: an earlier operation of this effect took the chosen target off the board (rules 58, 70). */
  | { readonly cond: "targetDefeated" }
  /** The chosen target has half its health or less. */
  | { readonly cond: "targetHurt" }
  /** The chosen target has at most this much health now. */
  | { readonly cond: "targetAtMost"; readonly health: Amount }
  /** The chosen target will attack you at the end of this turn (the `aboutToAttack` count, for one enemy). `is: false`: he is there and will not. */
  | { readonly cond: "targetAboutToAttack"; readonly is: boolean }
  /**
   * Form F2 of the doubled pool: the trigger's subject is a card that shows the symbol, a wild counting as any one
   * (rules 2, 151), or (`drink`) a card with a Drink operation. Only where a card is the subject: Working Stiff's
   * "Whenever you spend a boot card", Corkscrew's "Whenever you spend a Drink card". A spent card shows what it was
   * spent with (V34c: a card with dead symbols, 1 wild).
   */
  | { readonly cond: "subjectHas"; readonly has: Sym | "drink" }
  /**
   * Rule 181, read by a case's onClose effect: the case is closing passed by fighting, with a step left unfilled. The
   * maintainer's ruling 18 (2026-12-04): Sorkin's case passed by fighting warns the Ragman.
   */
  | { readonly cond: "passed" }
  /** That step was filled, and not passed over for another of its beat. */
  | { readonly cond: "stepDone"; readonly step: StepKey }
  /** You have played more cards this turn than there are enemies on the board. */
  | { readonly cond: "busy" }
  /** Rules 105, 107, 139, 193: the kit holds (held: true) or does not hold a piece of this kind. */
  | { readonly cond: "piece"; readonly kind: PieceKind; readonly held: boolean }
  /** This run was dealt that boss for his act (run/deal.ts), whichever act it is in now, or (is: false) was dealt another: a scene that shows him is his runs' alone. */
  | { readonly cond: "boss"; readonly case: CaseId; readonly is: boolean };

export type CompareCondition = Extract<Condition, { readonly cond: "compare" }>;

/**
 * A part of an enemy's move that comes only if the blow before it gets through your Block: what it leaves in your deck
 * can be refused by stopping it. The screen shows such a part as stopped while your Block is enough (IntentView.stopped).
 */
export const THROUGH_BLOCK: CompareCondition = { cond: "compare", of: { count: "tookFromYou" }, atLeast: 1 };
export const isThroughBlock = (c: Condition): boolean => c.cond === "compare" && c.of.count === "tookFromYou" && "atLeast" in c && c.atLeast === 1;

// ---------------------------------------------------------------------------
// Rewards an operation can grant (section 8 `reward`; rule 43)

export type RewardGrant =
  | { readonly grant: "gold"; readonly amount: number }
  /**
   * `rare`: three rares. `power`: the first card one of the game's power cards (Economy.powers), whatever its rarity,
   * the others rares (the maintainer's ruling, 2026-12-07, teeth-check: extra loose's take always offers a power).
   */
  /** `beside`: the optional step paid it, marked as it is paid (ops/reward.ts), so the page that offers the cards can say what for. */
  | { readonly grant: "card"; readonly tier: "normal" | "elite" | "rare" | "power"; readonly beside?: true }
  /** `normal`: one of any ordinary rarity. `common`: one of the commons, as the way a case ends pays (`PayWay.relic`). */
  | { readonly grant: "relic"; readonly tier: "normal" | "common" | "boss" }
  // What a person can give you beside those (docs/yard/four-dollars/fights.md, part 16).
  | { readonly grant: "namedRelic"; readonly relic: RelicId }
  /**
   * A choice of one of these relics, or of none: the ones a room showed before it was played (the Beast's one-hand rooms,
   * 2026-12-22), or a module's own stake on the fight (last-train's Riders' Camp).
   */
  | { readonly grant: "relicOf"; readonly relics: readonly RelicId[] }
  /** One of these things, which you pick (`PrizeThing`). */
  | { readonly grant: "oneOf"; readonly of: readonly PrizeThing[] }
  /** One of so many leads of the act that have not come yet, which you pick: it is the next to come to the board. */
  | { readonly grant: "nextLead"; readonly from: number }
  | { readonly grant: "maxHp"; readonly amount: number }
  /** `n` cards of your deck, which you pick, made better, thrown out or doubled; `held`: of those still in your hand as the case closes; `of`: of these alone (the Beast's Copy Room, 2026-12-22). */
  | { readonly grant: "deck"; readonly does: DeckWork; readonly n: number; readonly held?: true; readonly of?: readonly CardUid[] }
  /** So many more relics to choose from at this case's own relic, or cards to take at its own card. */
  | { readonly grant: "more"; readonly of: "relics" | "picks"; readonly n: number }
  /** So many of the cards offered come already made better. */
  | { readonly grant: "upgraded"; readonly n: number }
  /** A piece for the kit, as a case's find goes in; in an act that keeps none, nothing. */
  | { readonly grant: "piece"; readonly find: FindDef }
  /** Somebody owes you one (engine/favors.ts). */
  | { readonly grant: "favor"; readonly favor: FavorId }
  /** A bed for the night: what a Rest heals, and no day of it. */
  | { readonly grant: "rest" }
  /** A thing the run holds and a later act reads: its flag. */
  | { readonly grant: "exhibit"; readonly flag: FlagId };

/** What may be done to a card of the deck for pay: made better (rule 11), thrown out, or doubled. */
export type DeckWork = "upgrade" | "remove" | "copy";

// ---------------------------------------------------------------------------
// Operations

/** Card effect operations (section 8, 13 ops). */
export type DamageOp = {
  readonly op: "damage";
  readonly amount: Amount;
  /** Hits, each worked out separately (rule 67). A count (V10) is read once, as the operation starts. */
  readonly times: number | Amount;
  /** `self`: an enemy's own action costs him health (a man bitten as he reaches). */
  readonly target: SelOf<"chosen" | "allEnemies" | "subject" | "player" | "named" | "self" | "cameIn">;
};
export type BlockOp = { readonly op: "block"; readonly amount: Amount };
/** `free`: what it draws costs nothing and stays in your hand until you use it (HandCard.free). */
export type DrawOp = { readonly op: "draw"; readonly n: Amount; readonly free?: true };
export type ScryOp = { readonly op: "scry"; readonly n: Amount };
export type GainEnergyOp = { readonly op: "gainEnergy"; readonly n: Amount };
/** Rule 80. Lint 3 (no Drink above 2) is the type. */
export type DrinkOp = { readonly op: "drink"; readonly n: 1 | 2 | 5 };
export type ApplyStatusOp = {
  readonly op: "applyStatus";
  readonly status: StatusId;
  readonly stacks: Amount;
  readonly target: SelOf<"chosen" | "allEnemies" | "subject" | "player" | "self" | "named">;
};
/** Bluff; Everybody Freeze with allEnemies (V17). The only replacement intent is Hesitate (rule 57); the Scene is untouched (rule 49). */
export type ChangeIntentOp = { readonly op: "changeIntent"; readonly target: SelOf<"chosen" | "allEnemies" | "named">; readonly to: "hesitate" };
/** Rule 38. `on: "optional"` (V15) puts the wilds on the open optional step instead, `"open"` on the steps open now and no further; default "case". */
export type FillOp = { readonly op: "fill"; readonly n: Amount; readonly on?: "case" | "optional" | "open" };
/** Rule 24: a change lasts for this turn unless it says otherwise. */
export type SpendLimitOp = { readonly op: "spendLimit"; readonly delta: number; readonly lasts: "turn" | "encounter" };
/** Master Plan: the drawn card (the trigger's subject) becomes Paired. `all`: every card in your hand does (Three-Card Monte). */
export type SetPairedOp = { readonly op: "setPaired"; readonly all?: true };
export type GainGritOp = { readonly op: "gainGrit"; readonly n: Amount };
/** Gin Mill: Drunk becomes n. */
export type SetDrunkOp = { readonly op: "setDrunk"; readonly n: number };
/** V11: the effect is stored and happens at the very end of the next turn's start (rule 13), unless the encounter ends first. Passive operations only. */
/**
 * `turns`: it happens on each of so many next turns. `fixed`: when the numbers of the effect are read. "now": as it is
 * stored; "turnEnd": as this turn ends, so a count of the turn is whole. Absent: as it happens.
 */
export type DelayOp = { readonly op: "delay"; readonly effect: Effect; readonly turns?: number; readonly fixed?: "now" | "turnEnd" };
/** V12: you choose n cards from your hand, one at a time, each going on top of your draw pile (rule 89). Pauses. */
export type TopdeckOp = { readonly op: "topdeck"; readonly n: number };
/** V13: you choose up to n cards from your hand, one at a time, and each is Exhausted (rule 6). Pauses. */
export type ExhaustFromHandOp = { readonly op: "exhaustFromHand"; readonly n: number };
/**
 * V14: takes n boxes off the rival's meter, never below 0; nothing with no meter. A full meter goes down too, and its
 * result never happens again (rule 61; Her Mark 4b ruling 9). A card's, or a Scene's drain (rule 60, OPS_ALLOWED_IN.scene).
 */
export type MeterOp = { readonly op: "meter"; readonly n: number; /** It is a page of what you owe, and he starts a new one (content RivalDef `page`). */ readonly page?: true };
/** V16: the next card you play this turn has Both (rule 7) for that play. */
export type GiveBothOp = { readonly op: "giveBoth" };
/** The next card you play this turn happens twice: its words are done, then done again, for one price. */
export type TwiceOp = { readonly op: "twice" };
/** Every other enemy gets the statuses the chosen one has, those that help him left out. */
export type SpreadOp = { readonly op: "spread" };
/** The chosen enemy's attack, if he is about to make one, lands on every other enemy, and he Hesitates (rule 57). */
export type TurnAroundOp = { readonly op: "turnAround"; readonly target: SelOf<"chosen"> };
/** Every enemy about to do something else attacks you instead, with the next blow of his own order; one who has none, is just in or Hesitates keeps what he shows. The `goaded` count is how many did. */
export type GoadOp = { readonly op: "goad" };
/** The next time the target is defeated, or you make it flee, the case gets a wild for each `per` health it has now. Only one with that much can be named. */
export type PinOp = { readonly op: "pin"; readonly target: SelOf<"chosen">; readonly per: number };
/** If this turn ends with none of its spend limit used, each symbol you spend next turn counts twice; `all`: and every wild that goes on the case. */
export type SleepOnOp = { readonly op: "sleepOn"; readonly all?: true };
/** Draws one card at a time until your hand shows this many different symbols (the `differentSymbols` count), is full, or there is nothing to draw. */
export type DrawUntilOp = { readonly op: "drawUntil"; readonly symbols: number };
/** The card this is on comes back as its play finishes, or once it has been pitched, in place of lying in the discard pile. */
export type ComeBackOp = { readonly op: "comeBack"; readonly to: "hand" | "drawTop" };
/** You take the Grit off the target, or off everybody. */
export type TakeGritOp = { readonly op: "takeGrit"; readonly target: SelOf<"chosen" | "allEnemies"> };
/** The harmful statuses on you end, or (`onto`) go onto every enemy. */
export type ShakeOffOp = { readonly op: "shakeOff"; readonly onto?: true };
/** The target's Bleeding ticks now, as it does at a turn's start. */
export type BleedNowOp = { readonly op: "bleedNow"; readonly target: SelOf<"chosen"> };
/** The misses and dead symbols in your hand are cleared. */
export type SoberUpOp = { readonly op: "soberUp" };
/** A rule bent for this turn: your hand is not discarded, each card you draw is Paired, every card you play has Both, your Block is still there as the next begins, or every symbol in your hand is a wild. */
export type ThisTurnOp = { readonly op: "thisTurn"; readonly rule: "hand" | "paired" | "both" | "block" | "wild" };
/** The cards you spent last turn (EncounterState.spentLast) come back to your hand, Paired, from the discard pile or the draw pile; `free`: and cost nothing (HandCard.free). One already in your hand becomes Paired. */
export type TakeBackOp = { readonly op: "takeBack"; readonly free?: true };
/** Your energy and your spend limit change places for this turn; `up`: the lower of the two rises to match the other. */
export type ChangePlacesOp = { readonly op: "changePlaces"; readonly up?: true };
/** You may spend a card that lay beside this one in your hand, one of the two or both, now and over the spend limit. */
export type SpendBesideOp = { readonly op: "spendBeside"; readonly sides: "either" | "both" };
/** You take any number of symbols off the case's open steps, one at a time; the `torn` count is how many. */
export type TakeSymbolsOp = { readonly op: "takeSymbols" };
/** What `takeSymbols` took goes back on the steps it came off, as far as they still have room. */
export type PutSymbolsBackOp = { readonly op: "putSymbolsBack" };
/** The next cards of the draw pile lie in your window, as if you had scried them and kept them all. No choice, so a relic may do it. */
export type TurnUpOp = { readonly op: "turnUp"; readonly n: number };
/** A Hunch now, without the symbols (rule 26): its wilds are placed as a Fill's are, and what watches for a Hunch happens. */
export type HunchOp = { readonly op: "hunch" };

/** Enemy and Scene operations (section 8, 11 ops; `damage` and `applyStatus` are shared above). */
/** Each hit's number, and the number of hits, may scale with a count (the Ragman's Foreclose: 4, once for each Debtor). */
/** `flags` are a game's words on the hit, passed to its modules' step before Block (mechanic.ts; "batter", "reach"); the engine names none. */
export type AttackOp = {
  readonly op: "attack";
  readonly amount: Amount;
  readonly times: number | Amount;
  readonly flags?: readonly string[];
  /** The engine's own, never in content: a module has said what this attack is now (mechanic.ts `FoeRules.attack`), so its hits do not ask again. */
  readonly sized?: true;
  /** The engine's own too (`SizedAttack.counting`): with no hits yet, it still says what each would be. */
  readonly counting?: true;
  /** The engine's own too (`SizedAttack.landed`): `amount` is what each hit came to, and no status is counted into it again. */
  readonly landed?: true;
  /** The engine's own too (`SizedAttack.more`): what the player's own turn may still add to it. */
  readonly more?: string;
};
/**
 * An enemy gains Block: itself, everybody on its side, the enemy on its left, or every enemy of a type (`named`; Her Mark's Divers keep it on
 * Mayor Hale wherever they stand, ruling 10 of the 4d split, 2026-12-11).
 */
export type GainBlockOp = { readonly op: "gainBlock"; readonly amount: number; readonly target: SelOf<"self" | "allEnemies" | "leftOfSelf" | "named"> };
/**
 * An enemy mends (X4c; ask T4-mend-enemy), beside the player's `heal`: itself, or every enemy of a type on the board (a
 * tender its boss), each by `amount` and never above its max HP. Its event is `hp` with cause "heal" on the enemy.
 */
export type MendOp = { readonly op: "mend"; readonly amount: Amount; readonly target: SelOf<"self" | "named"> };
/**
 * A word to a game's module: an enemy's (X4b; mechanic.ts Mechanic.enemyOp), or a card's (ask T3-card-mech;
 * Mechanic.cardOp). `ev` and `n` are the module's, which does them and words them ("rimes 1 block", "put up 3 bars").
 * The engine names none. A move need not hit to reach a module. On a card, `n` may grow with a count core keeps (an
 * enemy's takes a whole number), and `target` makes the card aimed (rule 71): it needs a target, the module hears it,
 * and the operation does nothing once that enemy is gone (rule 70).
 */
export type MechOp = { readonly op: "mech"; readonly id: string; readonly ev: string; readonly n: Amount; readonly target?: SelOf<"chosen"> };
/**
 * Rules 54-55. `upTo` caps how many of this enemy can be on the board, `inAll` how many of them can come into one fight
 * once it is open: without it a fight whose foes call each other as fast as they fall never ends. `cast`
 * names each arrival (rule 146 as Act 1 needs it: the Nightbird's Mack shown
 * as Leon Hatch, the Ragman's Debtors wearing faces the run met). `before`: an enemy's call, which stands right in front
 * of the one that called it and not at the row's end (delve, 2026-12-22). `inPlace`: an enemy's own, who is gone as the
 * other stands where he was (a man under a towel sits up).
 */
export type SummonOp = { readonly op: "summon"; readonly enemy: EnemyId; readonly count: number; readonly upTo: number | null; readonly inAll?: number; readonly cast?: CastRef; readonly before?: true; readonly inPlace?: true };
/** Rule 58: a fleeing enemy is defeated. */
export type FleeOp = { readonly op: "flee"; readonly target: SelOf<"self" | "named" | "allEnemies" | "chosen"> };
/**
 * A favor's (engine/favors.ts): the person it is thrown at is taken out of the fight for good, standing or lying down, if
 * he is no elite and no boss and has at most `atMost` health (null: any).
 */
export type TakeAwayOp = { readonly op: "takeAway"; readonly target: SelOf<"chosen">; readonly atMost: Amount | null };
/** The fight ends here: its case is closed and pays nothing. */
/** He gives you energy at the start of your next turn, as much as `n` is now. */
export type NextEnergyOp = { readonly op: "nextEnergy"; readonly n: Amount };
/**
 * He plays the next `n` cards of your draw pile, where they lie face up, at you: each hit of theirs lands on you with
 * your Grit in it and their Block is his. One with neither he throws at you, a hit of `throws`. They go to your discard pile.
 */
export type PlaysYoursOp = { readonly op: "playsYours"; readonly n: number; readonly throws: number };
/** He tags your newest relic that has no tag: it is off for the fight. With `of` tagged he leaves with the last one, and the case pays nothing. */
export type TagOp = { readonly op: "tag"; readonly of: number };
/** Every tag comes off. */
export type UntagOp = { readonly op: "untag" };
/** You and this person change places: his health is yours, never past your full health, and yours is his. One lying beaten stands up with it. */
export type TradeOp = { readonly op: "trade"; readonly with: EnemyId };
/** Every card of yours that somebody holds comes back to your hand, and costs nothing this turn (engine/taken.ts). */
export type GiveBackOp = { readonly op: "giveBack" };
/** The fight is over and its case is closed; it pays nothing, or with `paid` what it pays (by its ways, `CaseDef.pays`, where it has them). */
export type GetOutOp = { readonly op: "getOut"; readonly paid?: true };
/** Rule 63. */
export type AddJunkOp = { readonly op: "addJunk"; readonly card: CardId; readonly to: "discard" | "drawTop" };
/** Rules 44-45, 142. */
/** `to`: the step put in its place (rule 44), or what a growth makes of it (StepGrowth). */
export type RewriteStepOp = { readonly op: "rewriteStep"; readonly step: StepRef; readonly to: StepDef | StepGrowth };
/** The step you marked to go first, else the open step that asks the most symbols, takes any symbol from here on. */
export type AnySymbolOp = { readonly op: "anySymbol" };
/** Rule 60: fills the rival meter when the acting actor is one the case names. */
export type AdvanceOp = { readonly op: "advance"; readonly n: number };
/**
 * An arrest (Harrow's Lt. Strand): he closes a cuff on you at the end of a turn you played an Attack or put nothing on
 * the case. With one on you spend one card a turn. The second ends the fight as the enemies' turn does: its case closes
 * and pays nothing, and you wake a day later with `heals` more health.
 */
export type CuffOp = { readonly op: "cuff"; readonly heals: number };
/** Rule 143: never above the cap. A negative n in a passive drops Drunk, never below 0 (Breath Mints, 2026-12-03). */
export type AddDrunkOp = { readonly op: "addDrunk"; readonly n: number };
/** V36 (2026-12-04, Hair of the Dog): the leftmost card in your hand with dead symbols gets them back (rule 168). */
export type RestoreSymbolsOp = { readonly op: "restoreSymbols" };
/** Rule 144: to the hand, or the discard pile if the hand is full. */
/** `tier` (X4b), where given, is the card's tier in place of `upgraded`'s 0 or 1. */
export type AddCardOp = { readonly op: "addCard"; readonly card: CardId; readonly upgraded: boolean; readonly temporary: boolean; readonly tier?: number };

/** Case and run operations (section 8, 4 ops). */
export type SetFlagOp = { readonly op: "setFlag"; readonly flag: FlagId };
export type RewardOp = { readonly op: "reward"; readonly grant: RewardGrant };
export type HealOp = { readonly op: "heal"; readonly amount: Amount };
/** Rule 139. `says`: what comes of it, as a clause, where the names of the two moves tell nothing to whoever has not seen them. */
export type SwapActionOp = { readonly op: "swapAction"; readonly actor: ActorRef; readonly from: ActionId; readonly to: ActionId; readonly says?: string };
/**
 * Rules 138, 176: the next wave still to come comes in now; nothing when none is left. With `upTo`, wave after wave comes
 * in until that many enemies stand in the room: a car that holds three (Harrow's Going Up). With `waves`, so many of them
 * come at once, one that brings nobody not counted. A card with one (Come On In) cannot be played with nobody left to come;
 * with `again` the last to have come comes once more then, once a case.
 */
export type CallOp = { readonly op: "call"; readonly upTo?: number; readonly waves?: number; readonly again?: true };
/**
 * The hot tip (story v2 BUILD R7; story v3 10.3): the act's next elite lead that has not arrived, other than Hard's first,
 * joins the board as the case closes, open the next day only; with none left, 15 gold at once (run/leads.ts tipLead).
 */
export type TipOp = { readonly op: "tip" };

/**
 * Structure. "Paired: draw 2 cards instead." is `if(paired, then: [draw 2], else: [draw 1])`;
 * "Paired: gain 1 energy." is `if(paired, then: [gainEnergy 1], else: [])`.
 */
export type IfOp = { readonly op: "if"; readonly cond: Condition; readonly then: Effect; readonly else: Effect };
/** The effect done `times` times, one after the other, the number read once: "For each energy spent, gain 6 Block." */
export type RepeatOp = { readonly op: "repeat"; readonly times: Amount; readonly effect: Effect };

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
  | DelayOp
  | TopdeckOp
  | ExhaustFromHandOp
  | MeterOp
  | GiveBothOp
  | TwiceOp
  | SpreadOp
  | TurnAroundOp
  | GoadOp
  | PinOp
  | SleepOnOp
  | DrawUntilOp
  | HunchOp
  | TurnUpOp
  | ComeBackOp
  | TakeGritOp
  | ShakeOffOp
  | BleedNowOp
  | SoberUpOp
  | ThisTurnOp
  | TakeBackOp
  | ChangePlacesOp
  | SpendBesideOp
  | TakeSymbolsOp
  | PutSymbolsBackOp
  | AttackOp
  | GainBlockOp
  | MendOp
  | MechOp
  | SummonOp
  | FleeOp
  | TakeAwayOp
  | GetOutOp
  | AnySymbolOp
  | CuffOp
  | AddJunkOp
  | RewriteStepOp
  | AdvanceOp
  | AddDrunkOp
  | RestoreSymbolsOp
  | AddCardOp
  | SetFlagOp
  | RewardOp
  | HealOp
  | SwapActionOp
  | NextEnergyOp
  | PlaysYoursOp
  | TagOp
  | UntagOp
  | TradeOp
  | GiveBackOp
  | CallOp
  | TipOp
  | IfOp
  | RepeatOp;

export type OpKind = Op["op"];
export type OpOf<K extends OpKind> = Extract<Op, { readonly op: K }>;

/** An effect: operations done one at a time in the order written (rule 68). */
export type Effect = readonly Op[];

/**
 * Which slot of content may use which operations. The type system does not
 * enforce this (an `if` holds any Effect); the content lint does, using this
 * table, and the interpreter assumes it.
 */
const PASSIVE = [
  "damage", "block", "draw", "gainEnergy", "applyStatus", "fill", "spendLimit", "setPaired", "gainGrit", "setDrunk",
  "delay", "giveBoth", "changeIntent", "meter", "heal", "if", "addDrunk", "restoreSymbols", "mech", "repeat", "hunch", "comeBack", "summon", "addCard", "turnUp", "shakeOff",
] as const satisfies readonly OpKind[];

/** An enemy's intent's operations; `meter`, rule 60's drain, is a Scene's (Sluice Gate Nine's water going down) or a man's who starts a new page (content RivalDef `page`). */
const INTENT = [
  "attack", "damage", "gainBlock", "mend", "applyStatus", "summon", "flee", "addJunk", "rewriteStep", "advance", "addDrunk", "addCard", "swapAction", "meter", "cuff", "nextEnergy", "playsYours", "tag", "trade", "mech", "if",
] as const satisfies readonly OpKind[];

/**
 * Which slot of content may use which operations. The type system does not
 * enforce this (an `if` holds any Effect); the content lint does, using this
 * table, and the interpreter assumes it. Only the card slot may pause
 * (PAUSING_OPS). `spent` is a card's Spent: text (V18) and a
 * delayed effect's body (V11); `run` is a `caseClosed` trigger's (V27).
 */
export const OPS_ALLOWED_IN = {
  card: [
    "damage", "block", "draw", "scry", "gainEnergy", "drink", "applyStatus", "changeIntent", "fill", "spendLimit", "gainGrit", "setDrunk",
    "delay", "topdeck", "exhaustFromHand", "meter", "giveBoth", "twice", "spread", "turnAround", "goad", "pin", "sleepOn", "call", "drawUntil", "hunch", "setPaired", "mech", "if", "repeat", "addJunk",
    "comeBack", "takeGrit", "shakeOff", "bleedNow", "soberUp", "thisTurn", "takeBack", "changePlaces", "spendBeside", "takeSymbols", "putSymbolsBack", "flee", "heal",
  ],
  /** What somebody who owes you one does (content `FavorDef`), beside what a card may do. */
  favor: ["damage", "block", "draw", "scry", "gainEnergy", "applyStatus", "changeIntent", "fill", "delay", "heal", "takeAway", "getOut", "anySymbol", "if"],
  passive: PASSIVE,
  /** `call` too: a step that brings one of them now and another next turn. */
  spent: [...PASSIVE, "call"],
  /** What a card does if you still hold it as the turn ends. */
  held: PASSIVE,
  /** `heal` is yours: somebody who does you good for a price (Bishop Carrow). `fill` is somebody who tells you what he knows (the new man at Tuesday's fire). */
  intent: [...INTENT, "call", "heal", "fill"],
  /** A Scene's actions: an enemy's (`call`, a room that lets its next people in: the elevator's doors). */
  scene: [...INTENT, "call"],
  /** `mech`: a case's own rule, done by one of its steps (the pot taken, the wheel grabbed). */
  caseEffect: ["mech", "summon", "flee", "changeIntent", "rewriteStep", "swapAction", "setFlag", "reward", "heal", "applyStatus", "addCard", "call", "tip", "getOut", "untag", "giveBack", "delay", "if"],
  run: ["heal", "reward"],
} as const satisfies Record<string, readonly OpKind[]>;

/** Operations that pause for a choice (only the card slot holds them). */
export const PAUSING_OPS = ["scry", "topdeck", "exhaustFromHand", "spendBeside", "takeSymbols"] as const satisfies readonly OpKind[];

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
  /** Subject: the card that became Paired in the hand: the one drawn beside one like it (rule 91), one made Paired, or one taken back so. */
  | { readonly on: "cardDrawnPaired"; readonly when: Condition | null; readonly effect: Effect }
  /**
   * Subject: the unit the status went on. Rule 79 orders these between
   * statuses. V28: `status` narrows it to one status; `by: "enemy"` counts
   * only statuses an enemy applies (rule 156, "unless it names an enemy").
   */
  | {
      readonly on: "statusApplied";
      readonly to: "enemy" | "player";
      readonly status?: StatusId;
      readonly by?: "enemy";
      readonly when: Condition | null;
      readonly effect: Effect;
    }
  /** Rule 140: an enemy's reaction, after the step's own on-fill effect. */
  | { readonly on: "anyStepFilled"; readonly when: Condition | null; readonly effect: Effect }
  | { readonly on: "meterFull"; readonly when: Condition | null; readonly effect: Effect }
  /** V19, rule 21 step 6: once per spent card, after its Spent: text. Subject: the card; `paired` reads whether it was Paired as it left your hand. */
  | { readonly on: "cardSpent"; readonly when: Condition | null; readonly effect: Effect }
  /**
   * The first time a card you spend shows a symbol, once for each of them, counted from when what holds this came into
   * play (EncounterState.symbolsSeen); a wild is no symbol. After the card's own `cardSpent` triggers.
   */
  | { readonly on: "symbolSpent"; readonly when: Condition | null; readonly effect: Effect }
  /** V20: as your turn ends, once, with your energy and your hand still there (rule 21 step 2: after your spends are chosen, before Hunch is checked). */
  | { readonly on: "turnEnd"; readonly when: Condition | null; readonly effect: Effect }
  /** V21, rule 21 step 3: after Hunch gives its wilds, before symbols are placed. */
  | { readonly on: "hunch"; readonly when: Condition | null; readonly effect: Effect }
  /** V22, rule 21 step 5: right after the Floor's wild is placed. */
  | { readonly on: "floor"; readonly when: Condition | null; readonly effect: Effect }
  /** Once for each symbol or wild that went onto no step and is not held for a later one (rule 28's `symbolsLost`). */
  | { readonly on: "symbolLost"; readonly when: Condition | null; readonly effect: Effect }
  /** V23: after a played card with a `drink` operation has finished (rules 16, 173). Subject: the card. */
  | { readonly on: "drinkPlayed"; readonly when: Condition | null; readonly effect: Effect }
  /** You played a card that was Paired as it left your hand. */
  | { readonly on: "pairedPlayed"; readonly when: Condition | null; readonly effect: Effect }
  /**
   * V35 (Bootlegger's Truck): after an Attack card that missed has finished
   * (rules 16, 167), once for each card that misses. Subject: the card; its
   * chosen target is the target.
   */
  | { readonly on: "cardMissed"; readonly when: Condition | null; readonly effect: Effect }
  /** V24: after a scry has placed its last card, or at once when it revealed none (rule 90; teeth, 2026-12-07). */
  | { readonly on: "scried"; readonly when: Condition | null; readonly effect: Effect }
  /** V25: once per enemy defeated on your turn (fleeing counts), after rule 69 settles; nothing once the encounter is won. Subject: the enemy. */
  | { readonly on: "enemyDefeated"; readonly when: Condition | null; readonly effect: Effect }
  /**
   * Rule 54 (2026-12-19, LN466: "Artifact that makes everything cracked doesn't fire on new entrants"): once for each
   * enemy that comes in after the encounter started (a wave, a summon, a module's arrival), as it comes in, and before
   * it shows an intent. Not for the enemies the encounter starts with. Subject: the enemy. What a relic gives every
   * enemy as the encounter starts, it gives here too, so a later arrival is not missed.
   */
  | { readonly on: "enemyArrived"; readonly when: Condition | null; readonly effect: Effect }
  /** Once for each enemy who attacks you, as his action ends, however many times he hit and whatever your Block took. Subject: the enemy. */
  | { readonly on: "enemyAttacked"; readonly when: Condition | null; readonly effect: Effect }
  /** The first hit on you in a fight, whoever or whatever lands it: before it meets your Block, so Block gained here takes it. */
  | { readonly on: "firstHit"; readonly when: Condition | null; readonly effect: Effect }
  /** V26: after a case step's on-fill effect and reactions (never the last step, rule 39), and after the optional step's reward. `optional`: after that one alone. */
  | { readonly on: "playerStepFilled"; readonly optional: boolean; readonly when: Condition | null; readonly effect: Effect }
  /** V27, rule 96: after the heal, before the gold. `run` slot: heal and gold rewards. */
  | { readonly on: "caseClosed"; readonly when: Condition | null; readonly effect: Effect }
  /** What the module `id` says has happened, by its own name for it (engine/triggers.ts `HookEvent`): a card burned, energy landed on. */
  | { readonly on: "mech"; readonly id: string; readonly ev: string; readonly when: Condition | null; readonly effect: Effect };

export type Hook = Trigger["on"] | "stepFilled";

// ---------------------------------------------------------------------------
// Static modifiers (section 8, "Static modifiers"): read at a named point, never run.

export type StaticMod =
  /** Little Black Book. Still never counts as a different symbol (rule 2). */
  | { readonly mod: "symbolIsWild"; readonly symbol: Sym }
  /**
   * Each scry reveals n more. With `when` (form F1 of the doubled pool), only while the condition holds, read as each
   * scry begins (Shot Glass: "If your Drunk is 2 or more, whenever you scry, scry 2 more.").
   */
  | { readonly mod: "scryBonus"; readonly n: number; readonly when?: Condition }
  | { readonly mod: "hunchBonus"; readonly n: number }
  | { readonly mod: "drawPerTurn"; readonly delta: number; readonly when?: Condition }
  | { readonly mod: "energyPerTurn"; readonly delta: number; readonly when?: Condition }
  /** V33: with `when`, in force only while the condition holds, read live as spends are chosen. */
  | { readonly mod: "spendLimitAlways"; readonly delta: number; readonly when?: Condition }
  /** Hip Flask: the first Drink card played each encounter adds no Drunk. */
  | { readonly mod: "firstDrinkFree" }
  /** V29: rule 26's 4 becomes n; 6 or more turns Hunch off. The largest in force wins. */
  | { readonly mod: "hunchThreshold"; readonly n: number }
  /**
   * V30: rule 29's "2 or more" (`minSpent`) and its 1 wild (`wilds`, only on a turn you spent 2 or more). `fits`: a turn
   * that spent just `minSpent` gets the wild where its cards fit too, and what watches for a turn on which none fits
   * still waits for one.
   */
  | { readonly mod: "floorRule"; readonly minSpent?: number; readonly wilds?: number; readonly fits?: true }
  /** As the turn ends, the leftmost card left in the hand is Exhausted, Junk too: one a turn for each such static. */
  | { readonly mod: "endOfTurnExhaust" }
  /** V31, rule 21 step 7: these cards are not discarded. */
  | { readonly mod: "endOfTurnKeep"; readonly which: "leftmost" | "rightmost" | "paired" | "all"; readonly to: "hand" | "drawTop" }
  /** V32: a run number, read through run/economy.ts economyValue. */
  | { readonly mod: "economy"; readonly field: EconomyField; readonly delta?: number; readonly set?: number }
  /** V34a: the front card of your window may be one of your spends. */
  | { readonly mod: "spendFromWindow" }
  /** Your Block is not removed as your turn starts (rule 13). */
  | { readonly mod: "blockStays" }
  /** V34b: rule 53 skips the drop of Exposed and Shaken on enemies. */
  | { readonly mod: "enemyStatusesStay" }
  /** No status falls by itself, on either side or on enemies alone: none as a side's turn ends, and none that hurts as it hurts. */
  | { readonly mod: "statusesStay"; readonly side?: "enemies" }
  /** A standing rule of the module `id`, by its own name for it, with its number. The module reads it (engine/triggers.ts `staticsOf`). */
  | { readonly mod: "mech"; readonly id: string; readonly of: string; readonly n: number }
  /** V34c (2026-12-04, Rosa's Tab): a card with dead symbols can be spent (rule 168), and shows 1 wild in place of its symbols. */
  | { readonly mod: "deadSpendWild" }
  /** V34d (2026-12-04, Iron Liver): an Attack card marked to miss costs `extraCost` more energy and hits (rule 167). */
  | { readonly mod: "missPaid"; readonly extraCost: number }
  /** An attack of yours that misses hits every enemy instead, `times` over (rule 167); the best in force counts, so a second copy adds nothing. */
  | { readonly mod: "drunkSweep"; readonly times: 1 | 2 }
  /** V34e: rule 17 keeps up to `cap` energy, and rule 13 adds to it. */
  | { readonly mod: "energyCarry"; readonly cap: number }
  /** What a turn left of its spend limit is there on the next one, on top of that turn's own; kept again, it adds up. */
  | { readonly mod: "roomCarry" }
  /** So many times for each enemy, any card spent on him makes him Hesitate (engine/answer.ts); more of them add up. */
  | { readonly mod: "bribe"; readonly times: number }
  /** V34f: the observation hides enemy intents (not the Scene's). */
  | { readonly mod: "hideIntents" }
  /**
   * 2026-12-19, the owner: "an artifact that makes it so that every time you drink you scry 2".
   * Form F6 of the doubled pool: a Drink card's play (a card with a Drink operation, rule 173) ends with Scry n, the last
   * step of the player's own play of it, so the pause sits where a card's own scry already does (lint 11), after its
   * Drunk is added and before anything that watches for the card. Its text names the cards: "Whenever you play a Drink
   * card, scry 2." (engine/encounter.ts playedEffect).
   */
  | { readonly mod: "drinkScries"; readonly n: number }
  /** Who is still to come into a fight: the first of them so many turns later, or nobody at all (run/difficulty.ts effectiveCase; the engine's `summon`). */
  | { readonly mod: "arrivals"; readonly first: { readonly later: number } | "never" }
  /** Nobody beaten gets up again (engine/down.ts). */
  | { readonly mod: "staysDown" }
  /** Each symbol of the kind on your cards is there twice. */
  | { readonly mod: "symbolTwice"; readonly symbol: Sym }
  /** The newest card of your deck (engine/lookup.ts `newestOf`) is in your hand as a fight starts, before the first draw. */
  | { readonly mod: "newestInHand" }
  /** An enemy at half its health or less hits half as hard (engine/damage.ts `factorsOf`). */
  | { readonly mod: "hurtHitHalf" }
  /** Every two symbols you spend that the case would lose make a wild, laid on it at once (mechanics case/spend.ts `matchMisfits`). */
  | { readonly mod: "misfitsMatch" }
  /** What gets through your Block of a blow comes off your health as your next turn ends, before the enemies move (engine/late.ts). */
  | { readonly mod: "blowsLate" };

/**
 * V32: the run numbers a relic may change, and the defining module's run beside them (mechanic.ts `Mechanic.economy`).
 * `fenceRelics`, `fenceLess`, `fenceFirst` and `restAndStudy` are above 0 only by one of the two: more relics on the Fence's shelf, so
 * many hundredths off everything there, so many off the first thing bought on each visit, and a Rest at a stop of a rest or a Study that goes on to the Study. `passCosts`
 * is the money each card that `passRemoves` takes out costs.
 */
export type EconomyField = "offerSize" | "studyUpgrades" | "leadLifespan" | "offDutyPerAct" | "healAfterCase" | "restHeal" | "wholeOffer" | "anyOffered" | "fixCopies" | "passRemoves" | "passCosts" | "noRest" | "noFightGold" | "anyStop" | "goldTimes" | "fenceRelics" | "fenceLess" | "fenceFirst" | "restAndStudy";

export type StaticModKind = StaticMod["mod"];

/** What a relic or a Habit in play does while it is there. */
export type Passives = { readonly triggers: readonly Trigger[]; readonly statics: readonly StaticMod[] };
