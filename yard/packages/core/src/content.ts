// The content schema: everything a game is made of, as data. A content package
// (content-noir) builds one `Content` value; the engine never mutates it and
// state refers to it by id. Rule numbers are bible part 1.

import type { Json, MechanicId } from "./mechanic.ts";
import type { ActionId, CardId, CaseId, EnemyId, FavorId, FlagId, JobId, LeadId, PersonId, RelicId, StepKey, WayId } from "./ids.ts";
import type { Amount, Condition, DeckWork, Effect, Passives, RewardGrant, Trigger } from "./ops.ts";
import type { CardSymbol, NonEmpty, Sym, Symbols } from "./symbols.ts";
import { SYMBOLS } from "./symbols.ts";
import type { StatusId } from "./statuses.ts";
import type { Bps } from "./math.ts";

/** An act's number. A game has as many of them as its content's `acts` lists; most have three. */
export type ActNo = 1 | 2 | 3 | 4;
export type Difficulty = "regular" | "hard";

// ---------------------------------------------------------------------------
// Cards (rules 1-11)

/** Rules 6-8. Drink is an operation (DrinkOp), not a keyword, because its place in the text matters. */
/**
 * `fleeting`: the card lives only in the hand. When the turn ends, or anything would move it to a pile, it leaves the
 * run; one played or Exhausted is Exhausted. `unplayable`: it takes a place in the hand and cannot be played.
 */
/**
 * `steady`: an Attack that never misses, however drunk you are (rule 167). `onceATurn`: once played it stays in the
 * discard pile until the turn ends, whatever is shuffled, so what a card gives for nothing is not had again and again in
 * one turn.
 */
export type Keyword = "exhaust" | "both" | "pocket" | "fleeting" | "unplayable" | "steady" | "onceATurn";

export type Rarity = "starter" | "common" | "uncommon" | "rare" | "special";
export type Archetype = "bruiser" | "legwork" | "grifter" | "fixer" | "scholar" | "bridge" | "neutral" | "drink" | "starter";

/** What a playable card does at one upgrade level. Rule 11: both levels are printed in full. */
export type CardFace = {
  readonly cost: number;
  readonly keywords: readonly Keyword[];
  /** Done when played (rule 68). */
  readonly effect: Effect;
  /** V18: what the card does when spent (rule 10's exception), at rule 21 step 6. Passive operations and `delay`, never a pause. */
  readonly spent?: Effect;
  /**
   * What it does if it is still in your hand as your turn ends (engine/held.ts); it is used up then, and so it is once
   * pitched. An empty one is a card that will not keep. Absent: it is discarded with the rest of the hand.
   */
  readonly held?: Effect;
  /** Whenever a step of the case fills, the optional one too, it comes back to your hand, from your discard pile or as it is played, and costs nothing (HandCard.free). */
  readonly returns?: "stepFilled";
  /** Pitched, it is used up as it is when played, so it never comes round again: something handed over, or thrown. */
  readonly once?: true;
  /** What the face shows at its foot, where that is not the card's own `symbols` (an upgrade that gives it one more). */
  readonly symbols?: Symbols;
};

/** A Habit also has what it does while in play (rule 5). */
export type HabitFace = CardFace & { readonly passives: Passives };

/**
 * A module's data on a content definition (X4b), by module id: delve's card kind, a case's seam, an enemy's nature.
 * Plain JSON the module reads and its `check` holds; the engine reads none of it.
 */
export type MechData = Readonly<Record<string, Json>>;

type CardCommon = {
  readonly id: CardId;
  readonly name: string;
  readonly rarity: Rarity;
  readonly archetype: Archetype;
  readonly symbols: Symbols;
  readonly mech?: MechData;
  /**
   * The shop never takes the last copy of this card out of a deck (run/fence.ts `removable`): a game's answer every deck
   * must hold, as Junk that `leaves: "never"` stays. Ask beast T7-keep-answer, 2026-12-12 (ledger LN153: a means every
   * deck holds from the first fight to deal with a thing past its nerve; the shop offered to take that card out). A copy
   * beside another may go (beast T5 r5, LN255: kept by kind, six of the starter's ten could never leave, and the remover
   * thinned only the four cards left). "every": it takes no copy of it (delve's bodies, 2026-12-22). Absent: the shop may take it.
   */
  readonly kept?: true | "every";
  /**
   * A basic card, which a module's setting adds to the deck and takes out of it, free, between fights (mechanic.ts
   * `Settings`; ask T3-settings, LN2030: pelagic's basic sources). The shop's paid removal never offers it and the
   * Study never practises it (run/fence.ts `removableAt`, run/off-duty.ts). Absent: a card as any other.
   */
  readonly basic?: true;
  /**
   * A card with one form, which the Study never practises: pelagic's sources beyond the basic ones have no practised
   * form, so a Rest practised one and nothing changed (the T4 fixer, 2026-12-19; the integrator's open item 5). Absent:
   * a card as any other.
   */
  readonly oneForm?: true;
  /**
   * Sold only at the shop (ask only-skating T3-coin-shop, LN538: a shop offers a wider and different selection than a
   * fight's reward): a fight's, an elite's, a boss's or a prize's card offer never draws it (run/rewards.ts
   * `rewardCards`), and the shop stocks `Economy.fence.shopOnly` of such cards (run/fence.ts), the last slots of its
   * first shelf. Absent: the card is offered as its rarity says, at the shop and after fights alike. `fenceOnly` is
   * the same promise for a shop with a second shelf; a card states one of the two.
   */
  readonly shopOnly?: true;
  /**
   * Sold only at the shop, on its second shelf (`Fence.secondShelf`): the card side of the relic rarity `fence`. A fight's
   * reward, a prize's card and the shop's first shelf never draw it, and no list of offered cards may name it
   * (run/economy.ts `economyFaults`). Its rarity still sets its odds and its price there. LN538, 2026-12-19, the owner:
   * "the card selection is just the same 3 cards you'd get after a fight but you're also paying money". Absent: any
   * offer may draw it, as before.
   */
  readonly fenceOnly?: true;
  /**
   * The one thing the card makes, by the game's own word for it ("heat"), where making it is all the card does: it is no
   * use until another card spends that. No reward and no shelf shows it to a deck with no card that `spends` it, unless
   * one lies in the same offer already (run/rewards.ts `ofUse`). Absent: the card is of use by itself.
   */
  readonly onlyMakes?: string;
  /** What the card spends of the things others make, by the same words. */
  readonly spends?: readonly string[];
  /**
   * A run holds one of it at the most: once it is in the deck no reward, shelf or list offers it, and nothing makes a
   * second of it (`oneOfAKind`; beast, 2026-12-27). Absent: as many as he takes.
   */
  readonly onlyOne?: true;
  /** What somebody who owes you one does tonight (`FavorDef`): thrown from the rack, never offered, sold or in a deck. */
  readonly favor?: true;
};

export type ActionCardDef = CardCommon & {
  readonly type: "attack" | "skill";
  readonly base: CardFace;
  readonly upgraded: CardFace;
};

export type HabitCardDef = CardCommon & {
  readonly type: "habit";
  readonly base: HabitFace;
  readonly upgraded: HabitFace;
};

/**
 * Rule 9: Junk cannot be played or spent, shows no symbols, and says when it
 * leaves your deck. It has no upgrade, so it has no faces.
 * `encounter` = Bruise; `act` = Chalked Palm (rule 145); `never` = Hangover (rule 135, never removable); `shop` = Signed
 * Statement: yours until the shop takes it out.
 */
export type JunkCardDef = {
  readonly type: "junk";
  readonly id: CardId;
  readonly name: string;
  readonly rarity: "special";
  readonly leaves: "encounter" | "act" | "never" | "shop";
  /** Each one in your deck at the last boss makes his largest symbol step ask this many more (run/difficulty.ts). */
  readonly lastBossAsks?: number;
  /**
   * What the card is for, in a sentence a person would say ("The hard setting deals you this: a dead card in every
   * hand you draw it."), said on its face after its rule (ask beast T7-junk-words: the hard setting's junk said only
   * that it can never be removed). Absent: its rule alone, the first game's.
   */
  readonly says?: string;
};

export type CardDef = ActionCardDef | HabitCardDef | JunkCardDef;
export type PlayableCardDef = ActionCardDef | HabitCardDef;
export type CardType = CardDef["type"];

/** Whether a run holds one of this card at the most (CardDef `onlyOne`). */
export function oneOfAKind({ content }: { readonly content: Content }, card: CardId): boolean {
  const def = content.cards[card];
  return def !== undefined && def.type !== "junk" && def.onlyOne === true;
}

/** Whether one more of this card may come to a run with this deck: always, but for the one of a kind that is in it. */
export const mayGain = (game: { readonly content: Content }, run: { readonly deck: Readonly<Record<number, { readonly card: CardId }>> }, card: CardId): boolean => !oneOfAKind(game, card) || !Object.values(run.deck).some((c) => c.card === card);

// ---------------------------------------------------------------------------
// Relics

export type RelicRarity = "common" | "uncommon" | "rare" | "boss" | "fence";

export type RelicDef = {
  readonly id: RelicId;
  readonly name: string;
  readonly rarity: RelicRarity;
  readonly passives: Passives;
  /**
   * The relic's words as the pack writes them, for a relic a module reads by its id and whose passives say nothing (ask
   * T4-relic-words, beast's T5 r3: its ten trophies showed as "Stunt Mat, 30 gold: " in the shop, bought blind). Shown
   * in place of the words its passives render; a relic without it is rendered from its passives as before.
   */
  readonly says?: string;
  /**
   * What a module reads of a relic it reads by its id, as data (ask delve A3-relic-words): its numbers, so that the
   * module words it (Mechanic.relicText) from the same numbers it acts on, and the words never go stale when a number
   * moves. Absent: a relic the chassis words from its passives, or one whose `says` the pack writes.
   */
  readonly mech?: Json;
  /**
   * Max HP the relic adds as it is given, with the HP to match, or takes where it is below 0, HP over the new most lost (pelagic's Mussel Shell, "+6 most health"; the T4 fixer,
   * 2026-12-19: no rule of core raised a run's max HP, so the relic was worded and priced and did nothing). Absent: none.
   */
  readonly maxHp?: number;
  /**
   * The acts whose rolls may offer it: a boss's own relic at its act's boss (pelagic's Bill Chip, Broadbill's, at Act 1;
   * the T4 fixer, 2026-12-19: each boss gave either boss's keepsake). Absent: every act.
   */
  readonly acts?: readonly ActNo[];
  /** Where it comes from, for one that is not dealt at every stash, shop and fight its rarity is. Absent: dealt anywhere. */
  readonly place?: RelicPlace;
  /** It is good for so many fights won, and gone after the last of them (run/worn.ts). Absent: it is kept. */
  readonly fights?: number;
  /** It works in such a fight and in no other, and only such a fight counts against `fights`: "in your next hard case". Its triggers, that is; what it does to a run between fights it always does. */
  readonly against?: CaseTier;
  /** The fights it is good for pay no relic: what a stop promises leaves it out. The fight itself is the module's (`EncounterState.noRelic`). */
  readonly noRelic?: true;
  /** Two that say the same here never stand in one choice while there are others to draw: they have the same catch. Absent: it stands beside any. */
  readonly apart?: string;
  /**
   * It is somebody of the game's world, by name (the Beast, 2026-12-25: some of its trophies are SCPs). Such a relic is offered once a run,
   * wherever that is, whether it is taken or left. Whoever a run has met in a fight, or will on its way (`MapRules.meetsOnce`),
   * is not offered as a relic, and once it has been offered no stop deals a fight it stands in. Absent: it is offered as
   * often as it comes.
   */
  readonly is?: string;
  /** A boss's relic that lies on the road too, seldom: it may be its act's find (`Economy.finds`). Its boss deals it as he deals any. Absent: only a boss has it. */
  readonly found?: true;
  /**
   * What the pack's own pages say of a relic with a story of its own (Everybody Back In's trophies that are SCPs): its number, the
   * line said of it, and the foe it is as well. Core reads none of them.
   */
  readonly number?: string;
  readonly line?: string;
  readonly scp?: string;
};

/**
 * The place a relic comes from (run/rewards.ts):
 * - `case`: the relic choice of these fights always has it, until the run holds it; `too`: it is dealt anywhere as well;
 * - `prize`: one of a prize stop's relics is always from those that say so;
 * - `road`: it is what a side road holds (`Detour.holds`), and nothing else gives it;
 * - `caller`: only an answer to somebody at the office gives it (content `Callers`), and nobody takes it off you again;
 * - `none`: nothing gives it any more, and a run that holds it keeps it.
 * A place with nothing left to give deals an ordinary relic.
 */
export type RelicPlace = { readonly at: "case"; readonly cases: readonly CaseId[]; readonly too?: true } | { readonly at: "prize" } | { readonly at: "road" } | { readonly at: "caller" } | { readonly at: "none" };

// ---------------------------------------------------------------------------
// Enemies and Scenes (rules 46-63, 139)

/**
 * How a hit is done, drawn on its intent (ui-v2 D2): seven weapons and the
 * room's two hazards. The owner, 2026-12-04: "Probably bullets, probably just a
 * bullet and fist symbol, maybe a knife ... decide whether to make them unified
 * or significant later." No rule reads it; the data keeps the kinds apart.
 */
export type HowDone = "fist" | "knife" | "club" | "hook" | "bite" | "bottle" | "gun" | "flame" | "water" | "earth" | "reach" | "hatchet";
// `earth` (Act 2's Section Four, a fall of earth) and `reach` (Act 3's Tenants, the Hollow Man, Hale's Shadow, the
// Landlord): act2-staged.md section 13 and act3-staged.md section 9 ask 4, ruled in run-whole.md section 10 item 8.

/** One action of a pattern. Its text and its shown intent are rendered from `effect`. */
export type ActionDef = {
  readonly id: ActionId;
  readonly name: string;
  readonly effect: Effect;
  readonly hardEffect?: Effect;
  /** How its hits are done; every action that hits you has one, and no other (content lint). */
  readonly how?: HowDone;
  /** What you can give him in your turn so that he does not do it (engine/answer.ts). */
  readonly answer?: Answer;
  /** He shows it a turn before he does it as well, beside what he does now (`EnemyView.next`): it is a move on what you are at, and wants time to answer, or a blow nothing else would tell of in time. */
  readonly ahead?: true;
  /** Another of his pattern's actions, which he does instead this turn once you do what he minds (engine/second.ts). */
  readonly second?: SecondMove;
};

/** `hit`: you hit him; `anyHit`: you hit anybody; `reach`: you put a symbol on one of these steps. */
export type SecondMove = { readonly when: "hit" | "anyHit" | { readonly reach: NonEmpty<StepKey> }; readonly to: ActionId; /** For `anyHit`: whom you may hit and he won't mind. */ readonly but?: NonEmpty<EnemyId> };

/**
 * The price of an action not being done: one card with this symbol (or a wild) pitched at him, which uses one of the
 * turn's spends and gives the case nothing; or this much gold, `more` dearer each time it has been paid in the fight.
 */
export type Answer = { /** `wild`: any card that shows a symbol. */ readonly symbol: CardSymbol; /** What giving it does, where the room's rule makes it more than a stop: a name for the slot ("Say he's dead") and its line. */ readonly does?: AnswerDoes } | { readonly gold: number; readonly more: number; /** Or a card of your hand, the dearest or the one he has his eye on (state.ts `eyed`), which uses no spend; he keeps it, and it leaves the deck as the case closes. */ readonly orCard?: true };

/** `once`: it is done as it is given, so one who Hesitates has nothing left to be given. `acts`: he makes his move all the same, so nothing may say that it stops him. */
export type AnswerDoes = { readonly name: string; readonly says: string; readonly once?: true; readonly acts?: true };

export type PickOption = {
  readonly action: ActionId;
  /** Integer weight; odds are weight over the sum of weights. */
  readonly weight: number;
  /** "Never twice in a row": excluded when it was the previous pick. */
  readonly notTwice: boolean;
};

/** Rule 139: a pattern swaps one action for another. */
export type PatternSwap = {
  readonly when:
    | { readonly swap: "stepFilled"; readonly step: StepKey }
    | { readonly swap: "flag"; readonly flag: FlagId }
    /** Rules 139, 193: for the whole encounter when the kit holds a piece of `kind` as it starts. */
    | { readonly swap: "piece"; readonly kind: PieceKind };
  readonly from: ActionId;
  readonly to: ActionId;
  /** What the change comes to, for the step or the piece that makes it: "the Ragman swings his hook instead of calling more", "Ashworth never Blocks". */
  readonly says?: string;
};

/**
 * Rule 48: a fixed pattern. The opener runs once in order, then `then` repeats.
 * A random pick is rolled when the intent is shown, never when it acts.
 * "On turn 2 the lights go out; otherwise nothing" is opener [nothing, lightsOut], cycle [nothing].
 */
export type PatternDef = {
  readonly actions: NonEmpty<ActionDef>;
  readonly opener: readonly ActionId[];
  readonly then:
    | { readonly kind: "cycle"; readonly order: NonEmpty<ActionId> }
    | { readonly kind: "pick"; readonly options: NonEmpty<PickOption> };
  readonly swaps: readonly PatternSwap[];
  /** Which of its actions comes is the room's rule to say (`FoeRules.move`), never this order: a page about him says so. */
  readonly ruled?: true;
  /** He is at it as you walk in: his first move comes on turn 1, where nobody swings (Tuning.firstInWait). For one whose first move is no swing. */
  readonly atIt?: true;
};

/** Rule 188: a trait an enemy carries, drawn where statuses sit; no count, never changes, does nothing by itself. `says` is its tooltip (rules text); `hardSays`, that on Hard, where a number in it is one Hard changes (`hardEffect`). `while: "covered"`: it stands only while somebody is in front of him (`behind`). */
export type TraitDef = { readonly id: string; readonly name: string; readonly says: string; readonly hardSays?: string; readonly while?: "covered" | "still" };

export type EnemyDef = {
  readonly id: EnemyId;
  readonly name: string;
  /** The name is his own ("Mr. Osgood"), so he is never one of a kind of thing: no "each", no "the". An elite and a boss always read so. */
  readonly named?: true;
  /** The name is of several ("Rattails"): the text says that they hit, and are hit. */
  readonly several?: true;
  readonly acts: readonly ActNo[];
  readonly role: string;
  readonly hp: number;
  readonly hardBaseHp?: number;
  readonly pattern: PatternDef;
  /** Rule 140 reactions ("when any step fills"). */
  readonly triggers: readonly Trigger[];
  readonly mech?: MechData;
  /** Rule 188: shown from turn 1. Absent: none. */
  readonly traits?: readonly TraitDef[];
  /**
   * Beaten, he lies still for your next `after` turns, then stands with this share of his full health, until his part in
   * the case is done (engine/down.ts). Absent: beaten is beaten.
   */
  readonly getsUp?: {
    readonly after: number;
    readonly healthBps: Bps;
    /** On Hard, he is up with your next turn whatever `after` says, if as your turn ends one of these stands (`stands`), or none of them does. */
    readonly soon?: { readonly who: EnemyId; readonly stands: boolean };
  };
  /** One of several who are the same man: health any of them loses, and a status any of them gets, all of his kind here lose and get. */
  readonly shares?: true;
  /** Not yours to hit: no card aims at him, and a hit or a status on every enemy passes him by. A trait of his says why. */
  readonly untouchable?: true;
  /** Not yours to hit, and somebody else's to: his health shows on the screens. */
  readonly healthShows?: true;
  /**
   * As each of your turns starts, and while he stands, he puts one of these in your hand, `more.n` from turn `more.from`
   * on; with `beside`, only on the turns he shows one of those moves (engine/deals.ts). A trait of his says so.
   */
  readonly deals?: { readonly card: CardId; readonly more?: { readonly from: number; readonly n: number }; readonly beside?: readonly ActionId[] };
  /**
   * He keeps `enemy` in front of him: a hit of yours on him lands on that one, while he has no `unless` on him (a trait
   * says so). With `flinch`, each hit that lands there puts so many `unless` on him, so the next one is his. What a habit
   * or a relic does of its own accord nobody can hide from: it lands on him, and he does not flinch at it.
   */
  readonly behind?: { readonly enemy: EnemyId; readonly unless: StatusId; readonly flinch?: number };
};

/** Rule 49. A Scene cannot be targeted. `null` pattern: the Scene does nothing. */
export type SceneDef = {
  readonly name: string;
  readonly pattern: PatternDef | null;
  /**
   * Where in the picture the room itself acts (the cellar's drain, Pier Nine's cold water, Tar Street's fire), as a
   * spot of the picture as shown: its chips stand there, and what it brings in comes from there. Absent, the room acts
   * nowhere in particular (a Rewrite, a quiet room).
   */
  readonly at?: Mark;
};

// ---------------------------------------------------------------------------
// Cases (rules 30-45, 60-62, 138-142, 183)

/** `hardCount`: what it asks on Hard, where that is another number; a step in play holds the one that counts, as `count` (run/difficulty.ts asked). */
/**
 * `worth`: symbols on a man himself, each worth so much of his health (`DefeatGoal.symbolWorth`). Never written in content: the
 * case track puts this way beside his fall while his step takes them, and its `count` is how many symbols his health is.
 */
export type SymbolsGoal = { readonly goal: "symbols"; readonly accepts: NonEmpty<Sym>; readonly count: number; readonly hardCount?: number; readonly worth?: number };
/**
 * Rule 35: an enemy of one type, or the one enemy shown under a fixed cast
 * name (rule 146), as the Water Tower's fence names the gate bull, one Yard
 * Bull of two.
 */
export type DefeatTarget = EnemyId | { readonly cast: string };
/** `symbolWorth`: once every other step of the case is full, any symbol goes on this one too, each worth so much of his health (mechanics case/lays.ts). */
export type DefeatGoal = { readonly goal: "defeat"; readonly enemy: DefeatTarget; readonly symbolWorth?: number };
/**
 * Something done, and no symbol pitched (docs/yard/four-dollars/fights.md, part 5): one hit of so much on him, him left
 * standing with so little health as your turn ends, him down in that turn and no other, so many cards played in a turn,
 * or what the room's own rule counts. The defining module sees it done (mechanics case/deeds.ts).
 */
export type Deed =
  | { readonly did: "blow"; readonly enemy: EnemyId; readonly atLeast: number }
  | { readonly did: "leaves"; readonly enemy: EnemyId; readonly atMost: number; /** And nobody else standing by. */ readonly alone?: true }
  | { readonly did: "downOn"; readonly enemy: EnemyId; readonly turn: number }
  | { readonly did: "busy"; readonly cards: number }
  | { readonly did: "rule" };
/** A deed as a way of a step, done `count` times. `says` is it in words ("one blow of 18 on Magnus"), `mark` what fits on the step's tile ("18+"), and where that would be a word, the `pic` a screen draws for it, named as on the sign of a case's odd rule, with its number. */
export type DeedGoal = { readonly goal: "deed"; readonly deed: Deed; readonly count: number; readonly says: string; readonly mark: string; readonly pic?: DeedPic };
export type DeedPic = { readonly pic: string; readonly n?: number };
export type Goal = SymbolsGoal | DefeatGoal | DeedGoal;

/**
 * Rule 37: one goal, or a Defeat way (or a deed) beside a symbol way, either of which
 * fills the step. So a step's symbol progress is one number.
 */
export type StepGoals = readonly [Goal] | readonly [SymbolsGoal, DefeatGoal | DeedGoal] | readonly [DefeatGoal | DeedGoal, SymbolsGoal];

// ---------------------------------------------------------------------------
// The kit (rules 189-193): the last act's ritual pieces.

/** Rules 189-193: the five kinds of ritual piece; the book sits outside the kit's cap of three. */
export type PieceKind = "book" | "bell" | "candle" | "chant" | "chalk";

/**
 * Rule 190: a piece as content names it: its kind, its name (where it came from, the table's words) and its picture, an
 * art key (`piece/<id>`); absent, its kind's `piece/<kind>`.
 */
export type FindDef = { readonly kind: PieceKind; readonly name: string; readonly picture?: string };

/** Rules 141 and 193: start progress beside `startProgress`. */
export type StartFrom =
  /** Rule 141: `amount` for each of `flags` that is set, no more than `cap` from the group (the Ball's exhibits: 1 each, up to 3). */
  | { readonly flags: NonEmpty<FlagId>; readonly amount: number; readonly cap: number }
  /** Rule 193: `amount` when the kit holds a piece of `piece` as the encounter starts (the chalk: Back through the glass starts with 2). */
  | { readonly piece: PieceKind; readonly amount: number };

export type StepDef = {
  readonly name: string;
  readonly goals: StepGoals;
  /** Rule 138: happens the moment the step fills, before remaining symbols move on. */
  readonly onFill: Effect;
  /** On Hard, that in place of `onFill` (as an action's `hardEffect`). */
  readonly hardOnFill?: Effect;
  /** Rule 141: progress at the start of the encounter for each set flag, capped at the step's size. */
  readonly startProgress: readonly { readonly flag: FlagId; readonly amount: number }[];
  /**
   * The step pays people off, one after another: each `each` symbols on it send one of these home for good, first whoever
   * of them lies beaten. While one lies there a symbol counts as `down` of them. Absent: a plain step.
   */
  readonly payroll?: Payroll;
  /** The step is somebody's life, and some of the enemy's health is theirs (`Life`). Absent: a plain step. */
  readonly life?: Life;
  /** Rules 141, 193: more start progress, after startProgress's; the step's whole start stays capped at its size. Absent: none. */
  readonly startFrom?: readonly StartFrom[];
};

/**
 * Somebody he lives on (StepDef `life`): `each` of this enemy's full health is theirs, on top of his own, and what you deal
 * him comes out of theirs first, one of them after another in the case's order. Fill the step and they go home with their
 * `each`; let his health fall past it first and the step is lost: it asks nothing more, and they get up as `rises`.
 */
export type Life = { readonly enemy: EnemyId; readonly each: number; readonly rises: EnemyId };

/** Whom a step pays off (StepDef `payroll`), what one costs, and what a symbol is worth while one of them lies beaten. */
export type Payroll = { readonly enemy: EnemyId; readonly each: number; readonly down: number };

/** More than any step holds: whatever stands on it (StepGrowth `back`). */
export const EVERYTHING = 99;

/**
 * Rules 44 and 142, a Rewrite told by what it does to the step it aims at, so one enemy type can aim at a different step
 * in each case: the step asks `grow` more symbols, and with `orDefeat` it also fills when the acting enemy is defeated
 * (under his cast name when he has one). Act 2's Bouncer (Bar the Door) and Bookkeeper (Cook the Books) and Act 3's
 * Usher (Hush): act2-staged.md section 7, "his case's step asks 1 more, once", and "becomes 'Defeat the Bookkeeper,
 * or' that step plus 1". Below 0 it asks so many fewer (Hanratty's crank at the Tin Derby).
 * `back`: so many of the symbols that stand on it come off, all of them if it is more. `turned`: it takes every symbol
 * but the ones it took, and what stands on it stays.
 */
export type StepGrowth = { readonly grow: number; readonly orDefeat?: true; readonly back?: number; readonly turned?: true };

/** The step a growth makes of `def`, `actor` being the enemy whose Defeat way `orDefeat` adds (none when it has one). */
export function grownStep(def: StepDef, g: StepGrowth, actor: DefeatTarget | null): StepDef {
  const goals = def.goals.map((goal) => (goal.goal === "symbols" ? { ...goal, count: Math.max(0, goal.count + g.grow), ...(g.turned === true ? { accepts: SYMBOLS.filter((s) => !goal.accepts.includes(s)) as unknown as SymbolsGoal["accepts"] } : {}) } : goal));
  const sym = goals.find((goal): goal is SymbolsGoal => goal.goal === "symbols");
  const hasDefeat = goals.some((goal) => goal.goal === "defeat");
  const next: StepGoals = g.orDefeat === true && actor !== null && !hasDefeat && sym !== undefined ? [{ goal: "defeat", enemy: actor }, sym] : (goals as unknown as StepGoals);
  return { ...def, goals: next };
}

// ---------------------------------------------------------------------------
// Staging (rules 175, 184; encounter v2 2.6). The owner, 2026-12-04: "the
// characters will need to change their positions relative to what they're
// doing", and "it should still make sense". No rule reads staging but these
// two: it says where the picture puts people, and the screen draws it.

/**
 * A spot on the picture: x as a share of the plate's width (Augie stood at
 * 0.17 before staging); `lift` raises it, as a share of the plate's height,
 * for stairs and sills.
 */
export type Mark = number | { readonly x: number; readonly lift: number; /** Of a way into the picture. */ readonly comes?: Comes };

/**
 * How one comes in by a way that lies above the floor of the picture: he `jumps` down from a sill, a rail or a rung, he
 * `walks` forward from far back in it, or he steps out of a `door`. `by`: the sill, a spot he walks over, or the door, where
 * that is not where his wave's tell stands.
 */
export type Comes = { readonly how: "jumps" | "walks"; readonly by?: { readonly x: number; readonly lift: number } } | { readonly how: "door"; readonly by: { readonly x: number; readonly lift: number } };

/** A plate in the art catalog: a case's own background, a district's, or an act's. */
export type PlateKey = `bg/case/${string}` | `bg/district/${string}` | `bg/act/${ActNo}`;

/** A way into the picture (a window, a door, a drain): where a wave's tell stands and its enemies come in (rule 179). */
export type Way = {
  readonly id: WayId;
  readonly at: Mark;
  /**
   * An overlay the screen lays over the way (act3-staged.md section 9 ask 2: `fx.mirror_door`, the glass gone dark with
   * one lit window, on the mirror the Tenants walk out of). No rule reads it.
   */
  readonly overlay?: string;
};

/**
 * The picture an encounter is played on. `mirror` is the reverse shot: the
 * plate drawn flipped left to right, read as the camera turning round. The
 * owner, 2026-12-04: "often this might mean changing the background."
 */
export type Place = {
  readonly plate: PlateKey;
  readonly mirror: boolean;
  readonly ways: readonly Way[];
  /** The plate with its lights out, a grade the screen lays over it (act3-staged.md section 9 ask 2: the Ball after the chandeliers die). */
  readonly dark?: boolean;
};

/**
 * Augie's poses as the art manifest lists them, and the ninth, `force`, his
 * shoulder to a door, for a boot step on an object (the maintainer's ruling
 * 4, 2026-12-04); the jab (`boot`) stays for a step on a person. The tenth,
 * `look`, stands and watches across the room, hand at his chin (art top-up 3,
 * 2026-12-05): a lens step that watches people or reads a room, where `lens`,
 * the crouch, searches something low.
 */
export type AugiePose = "idle" | "boot" | "force" | "lens" | "look" | "lips" | "key" | "book" | "drink" | "hurt";

/**
 * Someone drawn in the picture who is never in the fight (rule 184): the
 * landlady, Bridget, June Lacey; or a voice that speaks a line from out of
 * the picture (the desk sergeant).
 */
export type PersonDef = { readonly id: PersonId; readonly name: string; readonly unmet?: Unmet };

/**
 * What somebody is called in a run he has not stood before, in small letters ("a miner's wife"), and where he does: in one of
 * these cases, calling at the office, or behind the counter of the shop in these acts. Whoever says his name asks `called`
 * (run/met.ts). Absent: he goes by his name.
 */
export type Unmet = { readonly as: string; readonly cases: readonly CaseId[]; readonly callers: readonly string[]; readonly keeps: readonly ActNo[] };

/**
 * A bystander where the picture puts them (rule 184). The owner, 2026-12-04:
 * "If someone's mentioned in the background, like the maid or the landlady,
 * they should have slight animation ... while still being clear that they're
 * not interactable with."
 */
export type Person = {
  readonly who: PersonId;
  readonly at: Mark;
  /** The painted figure to draw when it is not the person's own (`person.<id>`): Dot in the League's coat on the dais (act3-staged.md section 8, `person.dot_league`). */
  readonly figure?: string;
  /** Rule 184: leaves the picture the moment this step of the case fills (the strikers, when Get the men out fills). */
  readonly until?: StepKey;
};

/**
 * Who says a line: Augie, a person, or an enemy (on the board or waiting where it stands). An enemy of a type a case
 * holds more than one of, or one shown under a fixed cast name (rule 146), is named by `cast`: Fritz Haller is a Goon.
 */
export type Speaker = { readonly by: "augie" } | { readonly by: "person"; readonly person: PersonId } | { readonly by: "enemy"; readonly enemy: EnemyId; readonly cast?: string };

/**
 * The hero's speaker, whatever the game calls its hero (its words' `hero` names him on the screen). A pack says its
 * hero's lines through this and spells no game's hero (ask beast T4-hero-speaker: its pack wrote the first game's name,
 * which its research's names list flagged as another work's hero). Its value is the first game's, unchanged.
 */
export const HERO: Speaker = { by: "augie" };

/**
 * A line of story, said over the picture, at most 12 words (lint 20). It is never a turn (rule 175). `narrated`: a
 * narrator says it, shown plain with no speaker's name whoever `who` is (asks delve G2-narrated-line, G2-scene-narrated:
 * the second game's story says both the narrator's words and its hero's, and its Event screen drew the hero's name over
 * "Your pick breaks into a cave, and a bear wakes up."). Absent: the line is `who`'s, as before.
 */
export type Line = { readonly who: Speaker; readonly says: string; readonly narrated?: true };

/** Which way Augie faces as he works a step. */
export type Facing = "left" | "right";

/**
 * What a step is worked on, which its pose faces (encounter v2 2.6; ui-v2 D14): a person of the picture (rule 184), or a
 * thing the plate paints, named, at its spot (the chute's mouth, the cab door, the door off the left edge at x 0). A
 * step worked with an enemy says so in `names`; enemies stand at his right (lint 20).
 */
export type StepSubject = { readonly person: PersonId } | { readonly thing: string; readonly at: Mark };

export type CaseStepDef = StepDef & {
  readonly key: StepKey;
  /** Where Augie works it, and how he stands there (encounter v2 2.6); a Rewrite keeps both, as it keeps the key. */
  readonly at: Mark;
  readonly pose: AugiePose;
  /**
   * The way he faces there, toward the step's subject: right when left out. Every pose is painted facing right, and
   * nothing is mirrored (the maintainer's ruling, 2026-12-03), so the screen turns him only where the art paints the
   * pose facing left (screen-core-asks item 7; the owner, 2026-12-04: "it should still make sense").
   */
  readonly faces?: Facing;
  /** What he works there, which `faces` faces (lint 20's facing clause); every step on a person and every force step says it. */
  readonly subject?: StepSubject;
  /** The step is a way out of the room, and where in the picture its sill is: he goes to it as its symbols come home, and through it as the case closes. No rule reads it. */
  readonly out?: Mark;
  /**
   * Lint 21 (the maintainer's ruling 12, 2026-12-04: "A step that names a person fills only while that person is there,
   * or has a second way"): the enemy the step is worked with, such as Big Sal for "Talk terms". No rule reads it; the
   * lint holds that the step also has a Defeat way naming that enemy, so it never waits on someone who is gone.
   */
  readonly names?: DefeatTarget;
  /** Rule 175: said the moment the step fills, after its on-fill effect, until your next action; not said when its enemy speaker is gone (as a beat's). */
  readonly line?: Line;
  /** Rule 193: the kit's piece this step is worked with. No rule reads it; the observation gives the kit's piece of this kind on the step. */
  readonly piece?: PieceKind;
};

/**
 * Rule 183: steps open together. Every step of the open beat takes progress in
 * any order, and the next beat opens when all of them have filled, so a case
 * whose steps go in order is one step per beat. The owner, 2026-12-04 (BRIEF
 * 5.4): "For each case you have to decide also whether the actions need to be
 * done concurrently or they can be done in parallel."
 *
 * A beat is also the unit of staging: as it opens it may change the picture,
 * who stands where, and say a line. Each omitted field keeps the one before.
 */
export type BeatDef = {
  readonly steps: NonEmpty<CaseStepDef>;
  /** Any one of its steps is enough: the first to fill closes the beat, and nothing more is asked of the others. Absent: all of them. */
  readonly any?: true;
  readonly place?: Place;
  readonly people?: readonly Person[];
  /** Said as the beat opens; play does not stop. */
  readonly line?: Line;
  /** A wordless picture shown as the beat opens, like the opening tableau, play not stopping (act3-staged.md section 9 ask 1: `panel.ball`). */
  readonly panel?: string;
  /** Rule 183: done as the beat opens, before its line is chosen and said; the caseEffect slot (summon, flee, swapAction). Absent: nothing. */
  readonly onOpen?: Effect;
  /** It opens as a turn starts, never in the middle of one: whatever fills the beat before it, nothing goes on this one that turn, nor waits for it. "hard": on Hard alone. */
  readonly nextTurn?: true | "hard";
};

/** Rules 41-43. Symbols only; its reward happens at once when it fills. */
export type OptionalStepDef = {
  readonly key: StepKey;
  readonly name: string;
  readonly goal: SymbolsGoal;
  readonly reward: Effect;
  /** What filling it does by the case's own rule, a clause; its tile is named then, since it is no bonus on the side. */
  readonly does?: string;
  /** It takes symbols only when the player puts it first, never what the case has no use for: filling it may be unwanted. */
  readonly asked?: true;
};

/** Rules 60-62. */
export type RivalDef = {
  readonly name: string;
  readonly meter: number;
  /** Rule 60: the enemies whose Advance intents fill it. */
  readonly advancedBy: NonEmpty<EnemyId>;
  /** Happens once when the meter fills (rule 61). */
  readonly result: Effect;
  /**
   * It is a page you owe on and no race: your own cards fill it (the case module's `owe`), an enemy's `meter` operation
   * takes it back down, and it can fill again. `says`: what a full one brings. Once `tornBy` is filled there is no page.
   */
  readonly page?: { readonly says: string; readonly tornBy?: StepKey };
};

/** Rule 146: a name and portrait over an enemy, never a change to what it does. */
export type CastRef =
  | { readonly cast: "fixed"; readonly name: string }
  | { readonly cast: "fromClosed"; readonly choices: readonly { readonly case: CaseId; readonly name: string }[]; readonly fallback: string };

/** The name content gives him, where no roll decides it. */
export const fixedCast = (cast: CastRef | null | undefined): string | null => (cast?.cast === "fixed" ? cast.name : null);

export type EnemySlot = {
  readonly enemy: EnemyId;
  readonly cast: CastRef | null;
  /** Rule 142: the step "its case's step" means for this enemy. */
  readonly ownStep: StepKey | null;
  /** The enemy is there only if this flag is set when its wave comes in, the first wave as the encounter starts ("the midpoint case gains a Goon"; rule 105 shows it). */
  readonly ifFlag?: FlagId;
  /** It is there only if the run has closed at least so many ordinary cases with its fists (RunState `byFists`). */
  readonly ifFists?: number;
  /** It may stand at any of the places of the others so marked: who stands where is dealt with the fight. The first wave's only. */
  readonly dealt?: true;
  /** It stands there from the start but sits out the enemies' first turn, as one just in does (rule 54). The first wave's only. */
  readonly late?: true;
  /** The move of its order it opens on (delve, 2026-12-22: of three alike that come in together each opens on another); absent, the first. */
  readonly opensOn?: ActionId;
  /** It starts this many moves into its pattern, the opener's counted: two of one kind start a move apart. The first wave's only; absent, none. */
  readonly skip?: number;
  /** Moves of its kind it makes once, in this order, before its own order begins (the Beast, 2026-12-22: the room says who winds up first, and its order says nothing of it); absent, none. */
  readonly opensWith?: readonly ActionId[];
  /** On Hard, those in place of `opensWith`; empty, his order from its start (only-skating, 2026-12-24). Absent, the same on both. */
  readonly hardOpensWith?: readonly ActionId[];
  /** The health he has in this room, where it isn't his kind's (only-skating, 2026-12-23: a Bailiff who comes for nobody's debt). */
  readonly hp?: number;
  /** On Hard, that in place of `hp` (Santa Claude, 2026-12-25); absent, the same on both. */
  readonly hardHp?: number;
  /**
   * On Hard, a move of his kind he makes once before he begins his order: one of the first wave is at it as you walk in,
   * on turn 1, where nobody swings (Tuning.firstInWait), and one who comes in later comes to make it. For a move that is no swing.
   */
  readonly hardAtIt?: ActionId;
  /**
   * On Hard, what he does as he comes in with a wave, the first time it comes and after what the wave itself does
   * (WaveDef.onIn), whose tell and preview say it too. One a wave: the first of those who come who has something.
   */
  readonly hardOnIn?: Effect;
};

export type CaseTier = "normal" | "elite" | "boss";

/**
 * Rules 176-178: a set turn ("turn 2"), the two turns a coin chooses between
 * ("turn 4 or 5", rule 178), or null when only a step's call or a cleared
 * room brings the wave.
 */
export type WaveTurn = number | readonly [number, number] | null;

/** Rules 176-182: a later wave of a case's enemies. */
export type WaveDef = {
  readonly enemies: NonEmpty<EnemySlot>;
  /** Rule 177: the first turn it is in the room. */
  readonly turn: WaveTurn;
  /** Rule 55 for its enemies: none comes once this many of its type stand. */
  readonly upTo?: number;
  /** Rule 184: where its enemies stand as waiting figures until it comes in (Sal behind his desk); absent, they wait out of sight. */
  readonly waits?: Mark;
  /** The way into the picture it comes in by, where its tell stands (rule 179); absent, they come in from the right edge. */
  readonly via?: WayId;
  /**
   * Rule 176: what happens the first time it comes in, after its enemies arrive, as the case's own (the trolley at the car
   * barn as the motorman's friend boards). The maintainer's ruling 27, 2026-12-04: "Nothing in a case moves on a turn
   * number alone." Its tell and the cleared room's preview say it.
   */
  readonly onIn?: Effect;
  /** On Hard, that in place of `onIn` (as an action's `hardEffect`). */
  readonly hardOnIn?: Effect;
  /**
   * Rule 180, for a room cleared inside the defining module's turn end (delve's Work, 2026-12-22, as asked: "what comes in
   * must not be struck by the rest of the row that felled the first"): it comes in once that turn end is done, before the
   * enemies act, and sits their turn out as any arrival does. Absent, it comes in at once and what is left of the turn end
   * strikes it.
   */
  readonly afterTurnEnd?: true;
  /** It comes on its turn and no sooner: not into an empty room, and not a turn earlier on Hard or in a soured case. */
  readonly onItsTurn?: true;
  /** On Hard it does not leave you alone: with nobody standing who would ever hit you, it is in with your next turn. */
  readonly ifQuiet?: true;
  /** On Hard there is no such wave: they stand in the room as you walk in, after the case's own (run/difficulty.ts `onDifficulty`). One of `hardWaves` is then on Hard alone, and on Regular nobody. */
  readonly hardFromTheStart?: true;
  /** On Hard it has this turn in place of `turn`; like any wave's there it is then a turn earlier (run/difficulty.ts `onDifficulty`). */
  readonly hardTurn?: number;
  /**
   * On Hard, coming in on its turn, they sit that turn out as one just in does (rule 54), their next move over their heads.
   * With `hardTurn` a turn sooner they are seen a whole turn before they do anything, and their moves keep their turns
   * (delve, 2026-12-24). Whoever the cleared room brings in has sat out the turn it was cleared in, and sits out no other.
   */
  readonly hardLate?: true;
};

/**
 * One way a case can pay. The first of a case's ways whose conditions all hold as it closes is the one it pays, read
 * from the room as it stood; the last holds always. `says` names the way on the lead, in the fight and in the wiki
 * ("Plumb standing"). A soured lead's card is left out, as everywhere (rule 118).
 */
export type PayWay = { readonly when: readonly Condition[]; readonly says: string; readonly gold: Gold; readonly card: boolean; /** Who owes you one for it. */ readonly owes?: FavorId; /** One common relic beside it, given as the case closes. */ readonly relic?: true;
  /** So much gold more for each case the run has closed with its fists (`Grudges`). */
  readonly each?: { readonly gold: number; readonly of: Grudges };
  /** What else comes with it. */
  readonly gives?: readonly RewardGrant[];
  /** Its gold is counted from the room as the case closes (a pot, a bet that shrinks): no less and no more than `gold`, which is what the lead says. */
  readonly counts?: Amount;
  /** Its gold was in your hand as you took the lead (a kind of lead's own way, `JobDef`), and the case pays none as it closes. */
  readonly upFront?: true;
  /** The way as a picture and a number, for a screen that says it so. */
  readonly mark?: WayMark };

/**
 * A way of ending a case that a thing and a number say whole: by turn 4 is the clock and at most 4, three loaves over
 * the loaf and just 3. `pic` is named as on the sign of a case's odd rule. A way that they do not say has none, and is
 * named in words. `words`: they say it in its room alone, beside whom it is about; on the lead it is named in words.
 */
export type WayMark = { readonly pic: string; readonly words?: true } & ({ readonly atMost: number } | { readonly atLeast: number } | { readonly just: number });

/** The ordinary cases a run has closed by beating everybody (RunState `byFists`), counted as at least and at most so many. */
export type Grudges = { readonly atLeast: number; readonly atMost: number };

/**
 * A kind of lead: the stamp on it and its one line, and what it pays, risks and changes in place of the case's own pay
 * (docs/yard/four-dollars/fights.md 7). Lists by act start with the first act's.
 */
export type JobDef = {
  readonly id: JobId;
  readonly name: string;
  readonly says: string;
  /** The ways it pays, by act, in place of the case's own. Absent: the case pays as it always does. */
  readonly pays?: readonly (readonly PayWay[])[];
  /** One of these beside its pay, rolled as the lead comes and printed on it. */
  readonly inKind?: readonly RewardGrant[];
  /** So many more of them (`Jobs.man`) in the last arrival. */
  readonly more?: number;
  /** For each day it has waited, so much more gold; for every `people` days, one more of them. */
  readonly waits?: { readonly gold: number; readonly people: number };
  /** Open so many days, whatever its lead says. */
  readonly days?: number;
  /** Once an act: this man, by act, stands in the act's boss fight from the start. */
  readonly sends?: readonly EnemyId[];
};

/** The kinds of lead a game deals: which kinds each case can come as, and the man one more of them is, by act. `hard`: the kind an elite's lead always is. */
export type Jobs = { readonly kinds: Readonly<Record<JobId, JobDef>>; readonly of: Readonly<Record<CaseId, readonly JobId[]>>; readonly man: readonly EnemyId[]; readonly hard?: JobId };

/**
 * A fight that gets ready while it is left alone: up to the first of `days` its people have the first of `healthBps` of
 * their health, from the second on the second, and as much more each day between. In an elite's or a boss's fight only he
 * has it, unless it is `everybody`'s.
 */
export type Growth = { readonly days: readonly [number, number]; readonly healthBps: readonly [Bps, Bps]; readonly everybody?: true };

export type CaseDef = {
  readonly id: CaseId;
  readonly name: string;
  readonly mech?: MechData;
  readonly act: ActNo;
  /** Rule 100 sets the gold and relic from the tier; rule 123 the card odds. */
  readonly tier: CaseTier;
  /** It pays its tier's gold this many times over (only-skating's undercity pays double, 2026-12-22); absent, once. */
  readonly goldTimes?: number;
  /** Rule 122: street cases may be played more than once. */
  readonly street: boolean;
  /**
   * Rule 122: a street case that tells one event (one named person, one night: the laundry truck off Pier Nine) is not
   * offered (rule 149) or walked (rule 111) again while a street case of its act that has not been played is left, so a
   * run does not meet the same truck go off the same pier twice (the Her Mark 4c look, finding 3). Absent on a street
   * case that can happen any night.
   */
  readonly once?: true;
  /** The picture as the encounter opens; a beat may change it. */
  readonly place: Place;
  /**
   * Rule 175: the line said over the first picture before your first turn. The
   * owner, 2026-12-04: "it might make sense to simply start the confrontation
   * afterwards."
   */
  readonly opening: Line | null;
  /** Rule 184: the bystanders as the encounter opens; a beat may move them. */
  readonly people: readonly Person[];
  /** The day it is walked into sets the health of everybody in it, of its elite or boss alone where it has one (`Growth`). Absent: every day alike. */
  readonly grows?: Growth;
  /** Rule 176: the first wave, on the board as your first turn starts. */
  readonly enemies: readonly EnemySlot[];
  /** The case's own cards, shuffled in with yours before the first draw and gone when it ends (engine/deals.ts). */
  readonly shuffledIn?: readonly CardId[];
  /** Rule 176: the later waves, in the case's order; the last is its last wave (rules 181, 182). Empty when `enemies` is (lint 14). */
  readonly waves: readonly WaveDef[];
  /** Waves only Hard has, after `waves` (run/difficulty.ts `onDifficulty`). */
  readonly hardWaves?: NonEmpty<WaveDef>;
  /** Beats only Hard has, after the case's own; each asks what it prints. Absent: the same on every setting. */
  readonly hardBeats?: NonEmpty<BeatDef>;
  readonly scene: SceneDef;
  /**
   * Rules 30, 183: the case's steps in beats that open one after another. Empty for a case with no step (X4b): it is
   * won only by clearing the room (rule 181), and the hero stands where `noStepSpot` says.
   */
  readonly beats: readonly BeatDef[];
  readonly optional: OptionalStepDef | null;
  readonly rival: RivalDef | null;
  /** A case that pays by how it ended (`PayWay`), in place of its tier's gold and card. Absent: what its tier pays. */
  readonly pays?: NonEmpty<PayWay>;
  /** Happens when the case closes, before rewards ("sets letter_found unless the letter burned"). */
  readonly onClose: Effect;
  /** The lit windows somebody here lives on, one for each of these steps, which goes dark as it fills: what the `litWindows` count reads, and what stands lit in the picture. */
  readonly windows?: NonEmpty<StepKey>;
  /**
   * So many of the coming cards lie face up on the draw pile all through the fight (engine/zones.ts turnUp), or `"his"`: as many as somebody here
   * plays at you as this turn ends (ops.ts PlaysYoursOp), and none on a turn he plays none. Absent: only what you scry.
   */
  readonly faceUp?: number | "his";
  /** Only this many cards of the deck are in the fight, the top of its shuffle: once they are out nothing is shuffled back, so nothing more is drawn. */
  readonly dealt?: number;
  /** Beating everybody closes nothing: you are still shut in. Only the steps end it. */
  readonly shut?: true;
  /** On Hard, filling the last step does not stop a man in the middle of his swing: whoever shows a blow lands it as the turn ends, and then the case closes (engine/enemy-turn.ts `blowsToCome`). */
  readonly lastBlows?: true;
  /** The fall of the one it asks you to beat does not end this one (`Content.fallEndsCase`): why, a sentence its page says. */
  readonly goesOn?: string;
  /**
   * The fight that follows when this one is won, where a module says it goes on (engine/encounter.ts `leadOn`): at once, or
   * once he has said that he goes on. It is a fight of its own like any other, with nothing paid between the two. Absent:
   * none follows.
   */
  readonly leadsOn?: CaseId;
  /** Somebody in the room who is not an enemy at heart: beat them, and the case pays no relic. */
  readonly spare?: EnemyId;
  /** Rule 96: joins the board after the rewards. */
  readonly followUps: readonly LeadId[];
  /**
   * Said in the log as the case closes, never on the combat screen (rule 39: a case ends the moment its last step
   * fills): Act 2's twist at Sluice Gate Nine, the Reading Room's "Dot kept page eleven." (run-whole.md R1, R8).
   */
  readonly told?: string;
  /** Rule 190: the piece this case gives as it closes, cracked or passed, when the kit takes it; else 15 gold. Absent: none. */
  readonly find?: FindDef;
  /**
   * The case's own marks, in the game's words, shown on its stop of a map before the stop is chosen (asks last-train
   * T2-trouble-mark: where its trouble comes from; only-skating T2-party-mark: the party and the spot). Absent: none.
   */
  readonly marks?: readonly string[];
};

// ---------------------------------------------------------------------------
// Leads and acts (rules 106-122, 147-150)

export type ColdOutcome =
  | { readonly cold: "vanish" }
  /** Rule 148: the case with its largest symbol step +1, open 2 days, gold but no card. */
  | { readonly cold: "sour" }
  | { readonly cold: "consequence"; readonly flag: FlagId; readonly says: string };

export type LeadRoute = { readonly name: string; readonly case: CaseId };

/** Rule 147: one case, or a split lead with two routes; following one closes the other. */
export type LeadTarget =
  | { readonly kind: "case"; readonly case: CaseId }
  | { readonly kind: "split"; readonly routes: readonly [LeadRoute, LeadRoute] };

export type LeadKind = "pool" | "midpoint" | "elite" | "followUp" | "street";

export type LeadDef = {
  readonly id: LeadId;
  readonly act: ActNo;
  readonly kind: LeadKind;
  readonly title: string;
  /**
   * Rule 112's hint text. The hint symbol is computed (rule 113, lint 5), never authored. Absent where the game's own
   * card says the lead in a picture and a line of its own (the first game's lead cards, BUILD-WORDS W5).
   */
  readonly text?: string;
  /** Days open on Regular (2, 4 or 6). Hard subtracts 1, never below 1 (rule 131). */
  readonly lifespan: number;
  readonly cold: ColdOutcome;
  readonly target: LeadTarget;
  /** Rule 105: flags whose effect the lead shows before it is chosen. */
  readonly reads: readonly FlagId[];
};

/** Rule 107: the boss case is chosen by flags (Act 1's three variants). First match wins. */
export type BossDef = {
  readonly variants: readonly { readonly when: readonly Condition[]; readonly case: CaseId }[];
  readonly fallback: CaseId;
  /** Rule 192: the names of the pieces a thin kit is topped up with as the boss case starts, one for each kind but the book (pictures: `piece/<kind>`). Absent: no top-up. */
  readonly topUp?: Readonly<Record<Exclude<PieceKind, "book">, string>>;
  /** One of an act's `others.bosses` no new run is dealt yet: a run whose deal names him ends at him all the same (a pack's own start). */
  readonly undrawn?: true;
};

export type ActDef = {
  readonly act: ActNo;
  readonly name: string;
  /** Rules 107, 150: the profile picks one; a seeded replay names it. */
  readonly coldOpens: NonEmpty<CaseId>;
  /**
   * The cold opens a run on Hard may start on, some of `coldOpens`: one that is a fair first fight on Regular may cost a new
   * run on Hard near half its health. Absent, all of them. The first act's only.
   */
  readonly coldOpensHard?: NonEmpty<CaseId>;
  /**
   * The cold open of a player's very first run, in place of the others: a softer fight a newcomer learns in. It stands in
   * no pool and is dealt to no later run. The first act's only.
   */
  readonly firstRun?: CaseId;
  /**
   * Rule 107: the leads that can bring the act's first case to its board. With them the act starts on a choice: day 1 is a
   * board day with two of them among its three (run/deal.ts), joined: follow one and the other goes cold. Day 2 brings a
   * new lead as every later day does. Absent, day 1 starts the cold open. The owner, 2026-12-06 (BRIEF 5.14): "Right now it thrusts you after each act straight into a battle".
   */
  readonly opensOn?: NonEmpty<LeadId>;
  readonly boss: BossDef;
  /** Rule 120: day 4's new lead. */
  readonly midpoint: LeadId;
  /** Rules 121, 132: the act's elites, dealt for the run (run/leads.ts actElites): two of them on Regular, three on Hard. */
  readonly elites: NonEmpty<LeadId>;
  /** Rule 149: leads that are not follow-ups, midpoint or elite. */
  readonly pool: readonly LeadId[];
  /** What this act's fights pay by their tier, in place of the economy's (`goldRange`). Absent, or a tier left out: the economy's. */
  readonly gold?: { readonly [T in CaseTier]?: Gold };
  /** The share of her missing health given back as this act begins, in place of the economy's `bossHealMissing`. Absent: the economy's. */
  readonly healsIn?: Economy["bossHealMissing"];
  /** What a won fight of this act heals, its boss's too, in place of the economy's (run/economy.ts `fightHeal`). Absent: the economy's. */
  readonly healAfterCase?: Economy["healAfterCase"];
  /** Rules 111, 149: drawn when the pool runs out, and when walking the beat. */
  readonly street: NonEmpty<LeadId>;
  /**
   * Rule 185, word gets around: flags the act sets as a day starts, from that day on (rule 115's order). Ordinary
   * cases read them to bring harder people later in the act (the maintainer's ruling 22, 2026-12-04: "a deck that
   * waits meets harder people, not the same ones"), and rule 105 shows each on the leads that read it.
   */
  readonly calendar?: readonly { readonly from: number; readonly flag: FlagId }[];
  /** Who stands in every ordinary case of the act once a flag is set, beside its own people (Strand put down: the whole precinct is after you). */
  readonly joins?: { readonly flag: FlagId; readonly enemy: EnemyId };
  /**
   * Rule 186: the act's closing cutscene, played after its boss case's rewards and before the heal between acts; each
   * slot shows its first choice whose conditions hold (rule 105). The last act has none: its `ending` plays instead.
   */
  readonly closing?: readonly EndingSlot[];
  /** Rule 186: the act's opening cutscene, after its card and before its office. The first act has none (its intro). */
  readonly opening?: readonly EndingSlot[];
  /**
   * An act-card line, which nothing reads: the act card shows its number and name alone (rule 186).
   */
  readonly card?: { readonly line: string };
  /**
   * The last act's ending (act3-staged.md section 3.10, run-whole.md R9): the pictures shown once its boss case closes,
   * in order, each the first of its choices whose flags all hold (rule 105), with the words it says, if any.
   */
  readonly ending?: readonly EndingSlot[];
  /** Rule 107: the act's late case, fixed on day daysPerAct - 1 (Act 2's Last Rally on day 11). Absent: that day is free. */
  readonly lateCase?: CaseId;
  /**
   * Who else may stand in the act's fixed places: a run is dealt one for each (run/deal.ts), and two runs in a row never
   * the same. Absent, or a place not named: the one above, every run.
   */
  readonly others?: { readonly bosses?: readonly BossDef[]; readonly midpoints?: readonly LeadId[];  readonly lateCases?: readonly CaseId[]; };
  /**
   * Rule 190: pieces the act's kit starts with, from earlier acts' flags (Act 3's chalk from Act 1); each entry whose
   * conditions all hold puts its piece in as the act starts, the first of a kind only. Absent: none.
   */
  readonly carried?: readonly { readonly when: readonly Condition[]; readonly find: FindDef }[];
  /**
   * On a map: the act has no page of paths to choose from, only this one road, a stop of each of these kinds in order,
   * and then its boss (Only Skating's fourth act, a rest and the last park). The kinds are the map's own (`MapRules.kinds`);
   * the map's rows, widths, spacing and counts are not read for it. Absent: the act's map is made by the map's rules.
   */
  readonly road?: NonEmpty<StopKind>;
};

/**
 * What a picture of the ending says: at most two lines in order, so one picture can carry two speakers (Her Mark's
 * doorstep: Ida asks, Dot answers), or none. A single line or null says the same as a list of it or an empty one.
 */
export type EndingSays = readonly [] | readonly [Line] | readonly [Line, Line] | Line | null;

/**
 * One picture of a cutscene (an act's closing or opening, or the last act's ending): its choices in order, the first
 * whose conditions all hold shown (an empty `when` always holds).
 */
export type EndingSlot = NonEmpty<{ readonly when: readonly Condition[]; readonly panel: string; readonly says: EndingSays }>;

/**
 * A run flag (rule 103): what it records, and, where a game names it for the player, its name ("Warmth, a piece of the
 * morning"), which the screens print in place of the id (T5 r3, LN32 (3): delve's pieces printed as flag ids).
 */
export type FlagDef = { readonly id: FlagId; readonly meaning: string; readonly name?: string };

// ---------------------------------------------------------------------------
// Numbers (bible part 1 section 3.1). Percentages are basis points.

export type ByRarity<T> = { readonly common: T; readonly uncommon: T; readonly rare: T };

/**
 * A whole number of gold from `min` to `max`, both included, each as likely: rolled once where it is paid, on a key of
 * its own (rng-keys.ts `gold`), so no other roll of the run moves. Content holds min <= max, both whole and 0 or more
 * (run/economy.ts `economyFaults`). LN540, 2026-12-19, the owner: "Giving a flat 15 gold per fight and 30 for an elite
 * fight is kinda meh; we should be like spire and be a bit random."
 */
export type GoldRange = { readonly min: number; readonly max: number };

/** Gold as content states it: a flat number, paid as it is with no roll, or a range (`GoldRange`). */
export type Gold = number | GoldRange;

/**
 * The shop's second shelf (LN538): cards only the shop sells (CardDef `fenceOnly`), beside the first shelf's, drawn on a
 * key of their own (rng-keys.ts `fenceSecond`) so the first shelf's cards are the same with it or without it. Each card's
 * rarity is rolled at a normal fight's odds without pity, as the first shelf's, and any card left is taken when none of
 * that rarity is.
 */
export type SecondShelf = {
  /** How many different cards it holds; fewer when the shop's own cards run out. */
  readonly cards: number;
  /**
   * What each costs by its rarity: `markup`, the first shelf's price (`cardPrice`) and these basis points of it more,
   * rounded down (2000: a fifth more, as Slay the Spire prices its colourless cards); `byRarity`, a table of its own.
   * One of the two, never both (economy.ts `economyFaults` says so of content that names both or neither). Absent: the
   * first shelf's prices.
   */
  readonly price?: { readonly markup: Bps; readonly byRarity?: never } | { readonly byRarity: ByRarity<number>; readonly markup?: never };
};

/**
 * The shop's stock (rule 126): `cards` on its first shelf, `halfPrice` of them at half price, `relics`, and a second shelf
 * where the game gives one. `trays`: nothing is sold alone. `stays`: "open", the shop stays open after a buy or a removal that leaves nothing to pay for,
 * until the player leaves it (delve ADDENDUM-15 item 3, 2026-12-20). Absent: such a step leaves it, on a map always and on
 * the lead board where the content says `oneWay` (run/fence.ts `leaveIfOneWay`).
 */
export type FenceDef = {
  readonly cards: number;
  readonly relics: number;
  /** How many of them are always relics only the shop sells (rarity `fence`), while any is left to sell; the others are then never one. Absent: any relic may be any. */
  readonly ownRelics?: number;
  /**
   * What one of its relics costs, always a common one, the first after those only the shop sells; the others are any, at
   * their rarity's price (Last Train, its test players, 2026-12-24: most shops of its first act sold no fitting the purse
   * could pay). It stands on the shelf as they do. Absent: every relic costs its rarity's price.
   */
  readonly cheapRelic?: number;
  readonly halfPrice: number;
  readonly secondShelf?: SecondShelf;
  /**
   * The shop sells trays, two things on each, bought whole or not at all: every relic and every card of the second shelf
   * with one of the first shelf's `cards` beside it, which is then sold no other way. A tray costs what the dearer of its
   * two would, and `halfPrice` counts trays. `kinds`: the kind of a card that has one, for no tray holds two cards of one
   * kind (stated here and not read off `Game.deckKinds`, which moves no content hash: what a shop sells must).
   */
  readonly trays?: { readonly kinds: Readonly<Record<string, string>> };
  readonly stays?: "open";
  /**
   * Under the counter: a boss relic you don't have, for this much gold, one a visit and sold nowhere else. It is what makes
   * the day in town worth it to somebody with a full pocket (the owner, BRIEF 5.11: "Fence sometimes beats Study if you
   * have a lot of cash"). Absent: none.
   */
  readonly counter?: number;
  /** "none": this shop takes no card out of the deck. Absent: one a visit, for `Economy.removal`'s price. */
  readonly removal?: "none" | "one";
  /**
   * How many of the first shelf's `cards` are drawn from the cards sold only at the shop (`CardDef.shopOnly`), its last
   * slots (ask only-skating T3-coin-shop, LN538); absent, none.
   */
  readonly shopOnly?: number;
  /**
   * How many of the first shelf's reward cards come a tier up already, its slots just before the shop's own; absent,
   * none. No fight offers a card made better, so a shop sells something else than a fight's three (LN538). Each costs
   * `fixedMarkup` (basis points) more than its rarity's price.
   */
  readonly fixed?: number;
  readonly fixedMarkup?: Bps;
  /**
   * How many of the first shelf's `cards`, its first slots, are attacks; absent, none is asked for (Last Train, a
   * player's run, 2026-12-22: his first two shops sold no card that hits).
   */
  readonly attacks?: number;
  /**
   * From this act on, the first card of the shelf is one of these, while one of them can be offered; absent, none is asked for. (santa, 2026-12-26: of 55 first
   * runs that came to its last act, 7 had been offered one card that is any help in a long fight, and a long fight is what it ends with.)
   */
  readonly sure?: { readonly from: number; readonly cards: readonly CardId[] };
  /**
   * The offer odds (`offerOdds`) the first shelf's rarities are rolled at; absent, a normal fight's (only-skating's shop
   * sells at a hard fight's odds, its mechanic synthesis 2.11).
   */
  readonly odds?: "normal" | "elite";
  /**
   * The first shelf is traded for and never sold: a card of the deck pays for one there of its own rarity, and the card
   * comes at the tier of the one given, so work put into a card goes with it. A starting card is worth less than a common:
   * it pays for one with `starter` in money on top (run/fence.ts `tradeWorth`). Such a shelf has no price, so none of it
   * is at half price or a tier up. Absent: the first shelf is sold for money. (delve, 2026-12-22; BRIEF 5.103)
   */
  readonly trade?: { readonly starter: number };
};

/** A deck cut down as the run goes (`Content.carves`): how many cards it starts with, and how many of them a card reward shows. */
export type Carves = { readonly starts: number; readonly shows: number };

/** What passing a card pays (`Economy.passPays`): health, never past the most she can have, and money. */
export type PassPay = { readonly health: number; readonly gold: number };

export type Economy = {
  readonly maxHp: number; // 70 (rule 98)
  readonly startGold: number; // 99 (rule 128)
  readonly energy: number; // 3 (rule 13)
  readonly handCap: number; // 10 (rule 18)
  /** Rule 160: cards you can play in one turn, and the play from which the screen shows the count. */
  readonly playsPerTurn: { readonly limit: number; readonly shownFrom: number }; // 30, 20
  readonly healAfterCase: { readonly regular: number; readonly hard: number }; // 5, 3 (rules 96, 133)
  readonly bossHealMissing: { readonly regular: Bps; readonly hard: Bps }; // 7500, 5000 (rules 101, 133)
  readonly restHeal: Bps; // 3000 of max HP (rule 110)
  /** A won fight's gold by its tier, each a flat number or a range (`Gold`); the last act's boss pays none (rule 102). */
  readonly gold: { readonly normal: Gold; readonly elite: Gold; readonly boss: Gold }; // 15, 30, 100 (rule 100)
  /**
   * How far a fight's gold strays from a flat `gold`, each way, by tier (ask only-skating T3-coin-shop; LN540, "we should
   * be like spire and be a bit random"): a won fight pays a whole number from `gold - spread` to `gold + spread`, each as
   * likely, drawn on the fight's own stream (rngKeys.gold); `goldRange` is the range a screen says.
   * Absent: every fight pays `gold` exactly. `gold` stays the middle, so a reader of one number (the wiki, the sims'
   * pay) reads the range's mean. The other way to state the same range is a `gold` that is itself a range (`Gold`); a
   * tier states its range one way (`goldRange` throws for both).
   */
  readonly goldSpread?: { readonly normal: number; readonly elite: number; readonly boss: number };
  /**
   * What passing a card pays, for a game whose deck is chosen from a collection, where a card taken costs nothing (the
   * owner, 2026-12-22, BRIEF 5.95: "take a card or you get some little bonus, maybe a little bit of health and some
   * money"). A game with an ordinary deck leaves it out: there the pass is worth what it saves the deck (BRIEF 5.101:
   * "Skip is already a meaningful choice in a normal deck builder because adding a card that's kind of mid is a cost").
   * It is paid as a card choice after a fight or at a prize stop is passed (`skipCard`), each choice on its own, and
   * never on the run's own first choice (`firstChoice`). Both are flat numbers, so the page says before the press exactly
   * what the press pays (rewards.ts `passPay`). Absent: passing pays nothing.
   */
  readonly passPays?: PassPay;
  readonly cardPrice: ByRarity<number>; // 50, 75, 150 (rule 127)
  readonly relicPrice: ByRarity<number>; // 150, 250, 300
  /**
   * How many times as likely a relic of each rarity is as one that counts 1, wherever ordinary relics are rolled: a hard fight's table,
   * a stash, a shop, a door, a gift. Whole numbers, on top of what the defining module makes likelier (`likelier`); one only the shop
   * sells counts as a common one unless `fence` says otherwise. Absent: all are as likely, and a rarity is only a price.
   */
  readonly relicOdds?: ByRarity<number> & { readonly fence?: number };
  /**
   * An act's find: one of the bosses' relics marked `found`, drawn by the run's seed, may lie at a hard fight's table, in a stash,
   * in what a fight or a stop gives, and in a shop that has a `price` for it. An act has one and no other, so none is ever met beside
   * a second; once held it is met no more. `odds`: how many times as likely it is there as a relic that counts 1. For what a whole
   * run can be built around, so that it can be met before its boss (the owner, 2026-12-27, BRIEF 5.236). Absent: a boss's relics lie with bosses alone.
   */
  readonly finds?: { readonly odds: number; readonly price?: number };
  readonly removal: { readonly base: number; readonly step: number }; // 75, 25
  /** "stays": no card of the deck is ever taken out or doubled, by a shop, a boss, a stash or anybody. Absent: "changes". */
  readonly deck?: "changes" | "stays";
  readonly fence: FenceDef; // 6, 3, 1 (rule 126)
  readonly offerOdds: { readonly normal: ByRarity<Bps>; readonly elite: ByRarity<Bps> }; // rule 123
  readonly rarePity: { readonly start: Bps; readonly perCommon: Bps }; // -500, +100 (rule 124)
  readonly upgradedOfferByAct: readonly [Bps, Bps, Bps]; // 0, 2500, 5000 (rule 125); an act past the third reads the third's
  /**
   * A4 r2 (2026-12-18; the second game's LN439, LN440, LN461: "an upgradeable card offered late arrives near the tier the
   * deck has reached"): the tier a card a reward or the fence offers arrives at in each act, and the share (bps) of them
   * that arrive one tier below it instead, rares among them, never below the found tier (rewards.ts `offerTier`).
   * Absent: rule 125 as it was, the found tier and one tier more at `upgradedOfferByAct`'s chance, rares never, and the
   * fence's cards at the found tier.
   */
  readonly offerTierByAct?: { readonly tier: readonly [number, number, number]; readonly below: readonly [Bps, Bps, Bps] };
  readonly offerSize: number; // 3
  /**
   * The decks' power cards (each deck's Demon Form): what a `power` card grant offers first (ops.ts RewardGrant; the
   * maintainer's ruling, 2026-12-07, teeth-check: extra loose's elite take always offers one). Absent: none, and a
   * `power` grant offers rares.
   */
  readonly powers?: readonly CardId[];
  /** Rule 100 (the maintainer's ruling 23, 2026-12-04: "An elite pays a strong player"): the relics an elite case offers to choose from. */
  readonly eliteRelicOffer: number; // 2
  /**
   * A relic offered in a choice and left is drawn into another only when those not left are too few to fill it
   * (`RunState.leftBehind`). Absent: it is drawn as any other.
   */
  readonly leftLast?: true;
  /** The same for a rare card offered and left (a game whose `RunState.leftBehind` keeps cards). Absent: it is drawn as any other. */
  readonly raresLeftLast?: true;
  readonly daysPerAct: number; // 12 (rule 106)
  readonly offDutyPerAct: number; // 4 (rule 109)
  /**
   * Rule 109 (the maintainer's ruling 22, 2026-12-04: "Days off are earned, not taken up front ... a player may not take
   * the act's growth before its first fights"): when an off-duty action may be taken, the cap kept. `afterLead`, the
   * rule: once a lead has been followed this act, and never on the day after another. `any`: on any free day, as before
   * the ruling, kept to measure against.
   */
  readonly offDutyWhen: "any" | "afterLead";
  readonly leadsOnDay2: number; // 3 (rule 114)
  readonly leadCap: number; // 4 (rule 116)
  readonly studyUpgrades: number; // 2 (rule 110)
  readonly hard: {
    readonly leadLifespan: number; // -1 (rule 131)
    readonly eliteBossHp: Bps; // 11000 (rule 137)
    readonly elites: number; // 3 (rule 132)
    readonly firstEliteBy: number; // day 10 (rule 132)
    readonly largestStepExtra: number; // in acts 2 and 3; a step can also carry its own `hardCount`
    readonly waveEarlier: number; // 1 (rule 134)
    /** What a Rest heals on Hard, where that is another share than `restHeal` (run/economy.ts `restOn`). */
    readonly restHeal?: Bps;
  };
};

/**
 * Rule 100: what a won fight of this tier pays, as a range: the tier's `gold` where it is itself a range (`Gold`; LN540),
 * or a flat `gold` and `Economy.goldSpread` each way (ask only-skating T3-coin-shop, LN540). One number, `lo` equal to
 * `hi`, where the game states neither. The fight draws its gold with run/rewards.ts `caseGold`, and a screen that says a
 * fight's pay before the fight says this range. An act that states its own (`ActDef.gold`) pays that. Throws for a
 * spread that is not a whole number from 0 to the tier's gold, which would pay a fraction or take gold, and for a tier
 * that states a range both ways. `times` is the case's own (`CaseDef.goldTimes`); `stop`: a map stop's own gold, paid in
 * the place of the tier's and the act's (`StopPay`).
 */
export function goldRange(eco: Economy, tier: CaseTier, times = 1, act?: Pick<ActDef, "gold">, stop?: Gold): { readonly lo: number; readonly hi: number } {
  const once = stop === undefined ? tierGold(eco, tier, act?.gold?.[tier]) : typeof stop === "number" ? { lo: stop, hi: stop } : { lo: stop.min, hi: stop.max };
  return { lo: once.lo * times, hi: once.hi * times };
}

function tierGold(eco: Economy, tier: CaseTier, own?: Gold): { readonly lo: number; readonly hi: number } {
  const gold = own ?? eco.gold[tier];
  const spread = own === undefined ? (eco.goldSpread?.[tier] ?? 0) : 0;
  if (typeof gold !== "number") {
    if (spread !== 0) throw new Error(`gold.${tier} is a range and goldSpread.${tier} is ${spread}: a tier states its range one way`);
    return { lo: gold.min, hi: gold.max };
  }
  if (!Number.isSafeInteger(spread) || spread < 0 || spread > gold) throw new Error(`goldSpread.${tier} is ${spread}: a whole number from 0 to ${gold}, the tier's gold`);
  return { lo: gold - spread, hi: gold + spread };
}

/**
 * The numbers bible part 1 section 9's forks vary, which the playtest bots
 * change through `withTuning` (rules.ts). The engine reads each one wherever
 * its rule applies; the content's values are the defaults.
 */
export type Tuning = {
  /**
   * Whose a damage-over-time tick is (ask delve A3-tick-credit): absent, a tick names no source (the first game's play);
   * "stacks", each tick is shared across the cards, relics and others that put its stacks on, in proportion to the
   * stacks each put on, so a route whose damage is ticks is credited to its cards (the routes and strength measures).
   */
  readonly tickCredit?: "stacks";
  /** Rule 23: 2 (Fork 1). */
  readonly spendLimit: number;
  /** Rule 13: cards drawn each turn, 5 (Fork 1). */
  readonly draw: number;
  /** Rule 26 (Fork 2): `threshold` different symbols give `wilds`; all five give `allFive`. A threshold above 5 turns Hunch off. */
  readonly hunch: { readonly threshold: number; readonly wilds: number; readonly allFive: number };
  /**
   * Rule 29 (Fork 4): `minSpent` or more spent cards and nothing placed give `wilds`; null means no Floor.
   * `energy` (Fork 4's alternative, draft C's "pay 2 energy"): the Floor happens only if you have that
   * much energy left as the turn ends, and takes it.
   */
  readonly floor: { readonly minSpent: number; readonly wilds: number; readonly energy?: number } | null;
  // Drinking's third design (rules 81, 143, 165-174), the owner's numbers (BRIEF 5.3, 2026-12-04).
  /** Rules 81, 143: at this Drunk you refuse another drink, and nothing takes Drunk above it: 10. */
  readonly drunkCap: number;
  /**
   * Rule 165: the chance, in basis points, that each Attack card of rule 13's draw misses, by the Drunk read as
   * the turn starts (index 0 to drunkCap); never above 10000.
   */
  readonly missByDrunk: readonly Bps[];
  /** Rule 165: the chance, in basis points, that each card of rule 13's draw has dead symbols, by the Drunk read. */
  readonly deadByDrunk: readonly Bps[];
  /**
   * The highest tier a card reaches by upgrades (CardInstance.tier; ask T3-contract 7). Absent: 1, the first game's
   * once (rule 11). A game whose module reads tiers past the `upgraded` face sets it higher, or leaves upgrades to its
   * own screen.
   */
  readonly topTier?: number;
  /** The tier the starter deck's cards start at (X4b; delve's slate), and a found card too (rewards.ts `foundTier`). Absent: 0. */
  readonly starterTier?: number;
  /**
   * What the players price a fight's carry into the run at (HS-a; WHY.md ask 2): the run's resource a module keeps (delve's
   * ore, which the forge turns into raises), as a multiple of the module's own leaf price of it (`Mechanic.value`'s
   * `runWorth`). Absent: 1. A leaf prices the resource by what it buys next; a raise pays on every later fight, so a
   * player at 1 can skip the run's growth. Set it where the growth-use reading (sim growth.ts) fails the measuring player
   * for using less of the run's growth than a person: delve's strong player raised 16.55 times a run at 3 and 4.74 at 1.
   */
  readonly runWorth?: number;
  // The fork alternatives below (bible part 1 section 9) are off when absent, so a game that leaves
  // them out plays the rules as written. Noir's tuning states each one, which lets an override name it.
  /**
   * Fork 2's alternative, draft C's margin: the first time the cards you play in a turn show `kinds`
   * different symbols, scry `scry` and then draw `draw`. Null is off.
   */
  readonly margin?: { readonly kinds: number; readonly scry: number; readonly draw: number } | null;
  /**
   * Fork 4's alternative, draft A's substitution: after the turn's symbols are placed, every `n`
   * symbols the case could not use stand in for 1 wild, placed while a symbol step is open. Null is off.
   */
  readonly substitution?: number | null;
  /** Fork 8: false turns pairs off (rule 91 never pairs a drawn card, and nothing makes a card Paired). */
  readonly pairs?: boolean;
  /** Fork 6's alternative: every wave's turn this many turns later (negative: earlier), never before turn 2 (rules 134, 177). Absent is 0. */
  readonly waveOffset?: number;
  // Probes of rules 74-76 (tune-damage-census, 2026-12-06; the owner, BRIEF 5.8: "Expose, that ends after the turn
  // ends, is fairly weak. Weaken, the status effect, should probably do a little bit more."). Absent plays the rules as
  // written; noir states none of them, and the sim's overrides may set them (sim overrides.ts PROBE_TUNING).
  /** Rule 74's factor in basis points: absent is 15000 (50% more). */
  readonly exposedBps?: Bps;
  /** Rule 75's factor in basis points: absent is 6667 (a third less). */
  readonly shakenBps?: Bps;
  /** Stacks added to every Exposed applied to an enemy, so it outlasts the turn it is applied in. Absent is 0. */
  readonly exposedExtra?: number;
  /** Stacks added to every Shaken applied to an enemy. Absent is 0. */
  readonly shakenExtra?: number;
  /**
   * Ask T3-played-out: a card played this turn is left in the discard pile by a shuffle until the turn ends, so no card
   * is played twice in a turn (a game whose every card is free, where a card that draws could shuffle itself back).
   * Absent or false: a shuffle takes the whole discard pile (rule 19).
   */
  readonly playedStaysOut?: boolean;
  /**
   * Rule 70's re-aim (LN447: a repeat's later firings are never lost): damage aimed at the enemy a card chose, once that
   * enemy is gone, lands on the leftmost enemy standing, each hit as it comes, a later damage part of the card too. A count
   * or condition on the target still reads the enemy first chosen, and a status or intent change aimed at it still does
   * nothing (ops/damage.ts). Absent or false: the damage does nothing too, as the other games play rule 70.
   */
  readonly repeatHitsRetarget?: boolean;
  /**
   * Rule 5's clause (form F5 of the doubled pool): a Habit is in play from the moment you play it, so what its text does
   * as you play it can set off its own "Whenever" (Hothead's own 2 Grit deals its 6). While its text runs it is in
   * `piles.resolving`, read after the Habits already in play (rule 13); it joins `piles.habits` as its text finishes.
   * Absent or false: a Habit is in play only once its text has finished, as the other games play it.
   */
  readonly habitInPlayFirst?: boolean;
  /**
   * Rule 182's growth, a game's own (Her Mark 5; the owner on a fight nobody can finish: what repeats costs more each
   * time it repeats, so the fight comes to an end one way or the other): each time an elite's or boss's last wave comes
   * in again with no step filled since it last came (its first coming counts), each of its enemies comes with `grit`
   * more Grit than the time before and the health it came with the time before times `healthBps` (basis points; 15000
   * is half again); after a fill it comes as it first came. Absent: the returns come as the wave first came.
   */
  readonly lastWaveGrows?: { readonly grit: number; readonly healthBps: Bps };
  /**
   * Nobody swings on turn 1: the enemies a fight opens with come in as arrivals do (rule 54), just in, showing what they
   * do on turn 2, and a Scene that hurts you starts on turn 2. Absent: they act on turn 1.
   */
  readonly firstInWait?: true;
  /**
   * Ask delve T3-wave-leaf: the searching players' leaf prices a written wave a cleared room brings (rule 180) as foes
   * already in the room, so felling the last foe is never read as a loss when the wave's fresh foes cost more than the
   * old. Absent: such a wave is left to the search's own turn, the first game's leaf.
   */
  readonly roomWaves?: true;
};

// ---------------------------------------------------------------------------
// A run travelled on a map of branching paths (run/map.ts). The owner's golden rule (BRIEF 5.27): "you can see
// roughly what's ahead ... you can see the paths in advance so you can basically plot your way out through the act."

/** A kind of stop on an act's map, by the game's own id ("fight", "elite", "shop"). The core fixes only `LAST_STOP`. */
export type StopKind = string;

/** The kind of the act's last fight, its boss (rule 107): the one kind the core fixes. The game words it (`MapRules.last`). */
export const LAST_STOP: StopKind = "last";

/** The kind a stop hidden on purpose shows on the map until it is reached (`StopKindDef.hidden`). */
export const UNKNOWN_STOP: StopKind = "unknown";

/**
 * What happens at a stop of a kind: one of the chassis's acts between fights. A game makes its kinds from these, with
 * its own word and its own pay for each, so a new kind needs no change in the core.
 * - `fight`: a case of the act of this tier, drawn as the map is made (each case once an act while any of its pool is
 *   left); `cases`, the kind's own pool instead (a game's scenes), which no other kind then draws. It pays what the
 *   game's economy pays the case's tier (rule 100), but for what `pays` says of the kind's own stops (`StopPay`).
 * - `rest`, `study`, `fence`: rule 110's Rest and Study and rule 126's Fence, as on the lead board, with no day off spent,
 *   by the game's economy (`restHeal`, `studyUpgrades`, `fence`).
 * - `prize`: no fight. Its own pay: `gold` at once, then a choice of `relics` relics (common to rare) that may be left
 *   (`relicsOf`: drawn from these alone, for a stop with a pool of its own),
 *   then one of the things it holds (`oneOf`: `shows` of them, drawn by the stop, one taken), then its card (`PrizeCard`).
 *   With none of them it is an event stop (run/map.ts `eventAt`; ask T3-ways): its ways are
 *   the modules' forced acts between fights, taken on the board before the next row.
 * - `event`: no fight and nothing of the chassis's own (delve's events, A4 r3, 2026-12-19; LN469, LN480): the day ends as
 *   the stop is entered, and what happens there is the game's modules' acts between fights (`HubActs`), which a module
 *   lists while the run stands on the stop, as acts the game gives (`HubOffer.forced`) so the board waits on one. `says`
 *   is what the map's tooltip says of it. `waits`: its own day waits instead, while any forced act is listed, and ends once
 *   none is (run/map.ts `eventAt`), so the next row's scene plays after what happens here; an act there may start a fight
 *   (mechanic.ts `HubActs.starts`), and the scenes the module names show as the run comes to it (`HubActs.scenes`). `worth`:
 *   about what one is worth to a run, in health a fight, for the sim's players as they plan a route; no page shows it.
 */
export type StopDoes =
  | { readonly does: "fight"; readonly tier: "normal" | "elite"; readonly cases?: readonly CaseId[]; readonly pays?: StopPay }
  | { readonly does: "rest" }
  | { readonly does: "study" }
  | { readonly does: "fence" }
  | ({ readonly does: "prize"; readonly gold?: number; readonly relics?: number; readonly relicsOf?: readonly RelicId[]; readonly oneOf?: { readonly shows: number; readonly of: readonly PrizeThing[] } } & PrizeCard)
  | { readonly does: "event"; readonly says: string; readonly waits?: true; readonly worth?: number }
  /**
   * One thing or another, in one stop (harness unit HR's not-built; ask beast T3-map-rules (2), the story's Rest room):
   * entering it waits on the player's choice of one of `of` before the next row, and the one taken does what a stop of
   * that kind does.
   *
   * `acts`: the game's modules have choices of their own there too (delve's bunk, 2026-12-22: sleep, or a night at the
   * forge), each an act between fights its module lists while the stop waits and marks as one of the stop's choices
   * (mechanic.ts `HubOffer.instead`). The words are what the map says of them, beside what it says of `of`.
   */
  | { readonly does: "either"; readonly of: readonly EitherDoes[]; readonly acts?: string }
  /**
   * A module's act at the stop (last-train A1; asks T2-herd-count and T2-scene-stop): entering it, the module `id` lists
   * what the stop offers (its `hub.menu` at `{ screen: "stop", act, stop, opening: false }`, mechanic.ts `HubAt`). One
   * forced offer and nothing else is taken as the stop is entered (last-train's Pick-up: those waiting always climb
   * aboard). The stop's day then ends, as a rest's does, and the next day's board lists the offers still to take beside
   * the next row, a forced one alone until it is taken (last-train's The Offer: a card left on the siding for its price,
   * or none). One act is taken at a stop (`MapState.acted`), and the run goes on.
   */
  | { readonly does: "mech"; readonly id: MechanicId; readonly act: string };

/**
 * What a won fight pays at a kind's own stops in place of what its case's tier pays (rule 100): its gold, and the odds
 * its card reward is rolled at. A part left out is the tier's (Mothlight's ambush: an ordinary fight, paid better).
 */
export type StopPay = { readonly gold?: Gold; readonly card?: "normal" | "elite" };

/** What a stop of one thing or another offers (`StopDoes` either): a rest, a study or a shop, each as its own stop's. */
export type EitherDoes = "rest" | "study" | "fence";

/** A thing a prize stop may hold, or a case pay (`RewardGrant` oneOf), beside others unlike it: a card at the rarity named, work on the deck, gold, a common relic, or an exhibit and the favor that goes with it. */
export type PrizeThing =
  | { readonly gives: "card"; readonly rarity: "rare" }
  | { readonly gives: "deck"; readonly does: DeckWork; readonly n: number }
  | { readonly gives: "gold"; readonly n: number }
  | { readonly gives: "relic" }
  | { readonly gives: "exhibit"; readonly flag: FlagId; readonly owes?: FavorId };

/**
 * A prize stop's card, one or the other, and either may be skipped:
 * - `card`: an offer rolled at the odds of a fight of that tier;
 * - `cards`: a choice of one of these, stated and not rolled, each at the starter's tier (`Tuning.starterTier`) as a card
 *   found is (delve's bench, synthesis 12.1: Keld makes a Cairn, a Drystone Wall or a Hone; A1 unit map-core).
 */
export type PrizeCard = { readonly card?: "normal" | "elite"; readonly cards?: never } | { readonly cards: readonly CardId[]; readonly card?: never };

export type StopKindDef = {
  readonly does: StopDoes;
  /** The player's word for it: the stop's label and tooltip on the map, and its name in the text game ("Elite fight"). */
  readonly word: string;
  /** How often it is drawn where the spacing lets it stand, against the other kinds' weights. */
  readonly weight: number;
  /** Hidden on purpose: the map shows `UNKNOWN_STOP` there until the stop is reached (or its case is dealt from beside it, `dealt`), and the map's check counts it. */
  readonly hidden?: true;
  /** The map names the case behind the stop (what is behind the door) beside its kind. */
  readonly named?: true;
  /**
   * When a fight's case is dealt. Absent: as the map is made, so a stop walked past says what was behind it (its
   * `passed` flag). `entered`: as the player enters the stop, so a follow-up (`MapRules.follows`) can stand only after
   * its first piece; the map shows the kind and what its tier pays, and a stop of it walked past holds nothing.
   * `beside`: the same deal, made as the player comes to a stop it can be gone to from (or as the act opens on one), so
   * the map shows from there on what the stop is, `hidden` or not. Walked past, it still holds nothing: its case is not met.
   */
  readonly dealt?: "entered" | "beside";
  /**
   * The acts whose maps hold the kind (last-train A1: The Offer is an Act 2 stop, story 6.2). Absent: every act. A kind's
   * `counts` and the spacing's rows hold only on the maps of the acts it stands in.
   */
  readonly acts?: readonly ActNo[];
};

/**
 * A game's rules of spacing (`MapRules.spacing`), each one a default the game may override. Rows count from 0, the
 * first row the player chooses from; the last fight stands alone after the last row.
 */
export type MapSpacing = {
  /** The kinds the first row holds. Default: every plain fight (a `fight` of tier `normal` with no pool of its own). */
  readonly first: readonly StopKind[];
  /** The kinds the row before the last fight holds. Default: every `rest` kind (none: any kind). */
  readonly beforeLast: readonly StopKind[];
  /**
   * A kind of that row every way can still end on: each stop of the row before it leads to one, and a stop that leads to
   * more than one stop there leads to something else as well, so the last fork is a choice. Default: none is asked for.
   */
  readonly lastFork?: StopKind;
  /**
   * A kind every way can turn to on a row before the last, as `lastFork` on the last: each stop of the row before leads to
   * one, and to something else as well where it leads to more than one stop. It stands on that row whatever its `from`
   * (Mothlight, 2026-12-24: of 200 beginners the second room of Act 2 ended 45 of the 85 who came to it, all with no way
   * to health before it). `acts` absent: every act. Default: none.
   */
  readonly forks?: readonly { readonly row: number; readonly kind: StopKind; readonly acts?: readonly ActNo[] }[];
  /** Kinds never met twice in a row along a path. Default: every kind but the plain fights. */
  readonly notTwice: readonly StopKind[];
  /** The first row a kind may stand on, by kind. Default: harder fights and rests from row 2, shops and studies from row 1. */
  readonly from: Readonly<Record<StopKind, number>>;
  /** Rows of one stop that every path runs through (the spine's places), by row, with its kind. Default: none. */
  readonly through: Readonly<Record<number, StopKind>>;
};

/** What the act's map is made of (run/map.ts `makeMap`): the same for every act; each act's own cases fill it. */
export type MapRules = {
  /** The game's kinds of stop, by its ids. `LAST_STOP` is the core's and is not listed here. */
  readonly kinds: Readonly<Record<StopKind, StopKindDef>>;
  /**
   * The act's last fight in the game's words: its label and tooltip ("The gate"). `told`: who this run was dealt stands on
   * the act's map from its first step, by name and by case (`MapStopView.case`), so a deck can be built towards him; and
   * who ends each act of `ahead` stands on the maps before it too (`MapView.bosses`). Absent: the stop is unnamed.
   */
  readonly last: { readonly word: string; readonly told?: { readonly ahead: readonly ActNo[] } };
  /** The word a stop hidden on purpose says. Absent: "Unknown". */
  readonly unknown?: string;
  /** Rows of stops before the last fight. */
  readonly rows: number;
  /** How many stops a row holds, fewest and most (a `through` row holds one, but for a later act's forked first row: `opens`). */
  readonly width: readonly [number, number];
  readonly spacing?: Partial<MapSpacing>;
  /**
   * The forks are shared out: a stop with one way on is given a second before its neighbour is, and seldom a third
   * (Mothlight, 2026-12-23: 55 stops in 100 had one way on, three of them in a row on most maps; now 36, and two in a
   * row on half of the maps at most). Absent: as they fall.
   */
  readonly shared?: true;
  /**
   * A flag set when a stop holding the case is walked past (its row left behind with another of its stops taken), so
   * a later fight can read it (rule 105): what was behind a door passed by is out in the halls.
   */
  readonly passed?: Readonly<Record<CaseId, FlagId>>;
  /** Scenes each played as the run comes to a row of an act's map, whatever stop it then takes. */
  readonly scenes?: readonly RowScene[];
  /** The scenes of no row, by id: what is said at an event stop that waits, or as a module's acts come to stand on the board, as the module names them (mechanic.ts `HubActs.scenes`, `opens`). */
  readonly stopScenes?: Readonly<Record<string, readonly EndingSlot[]>>;
  /** The lowest row each case may stand on, by case, counted from 0 as the spacing counts (a pool piece's own row). */
  readonly caseRows?: Readonly<Record<CaseId, number>>;
  /** On this many of the first act's first rows stands no fight the player's last run opened with (deal.ts `Deal.opened`), while another may stand there. */
  readonly unlikeLast?: number;
  /**
   * A follow-up and the case it follows, by case: it is dealt only once its first piece has been closed this run, so
   * it stands only on a kind dealt as the player enters (`StopKindDef.dealt`).
   */
  readonly follows?: Readonly<Record<CaseId, CaseId>>;
  /**
   * A kind some of whose stops hold a room from a list of their own (the Beast, 2026-12-22: most of its Unknown rooms are
   * one hand long). A stop of it dealt as the player enters holds one of `rooms` with the chance `bps`, by the run's own
   * roll for that stop, and else a case of the rest of the kind's pool. Each room is a list, one case for each act it may
   * stand in: a run meets each room once before any comes again in a later act, and each case once at most; with none left
   * to meet in the act, the rest of the pool. `apart`: no two stops of the kind in a row hold a case of the rest while a
   * listed room is left, across the acts too, and the run's first holds a listed one. Every case of a room stands in the
   * kind's pool too. Absent: the pool alone.
   */
  readonly some?: Readonly<Record<StopKind, { readonly bps: Bps; readonly rooms: readonly (readonly CaseId[])[]; readonly apart?: true }>>;
  /**
   * What a game's module asks at its event stops, by act, each by an id of the module's own. A new run is dealt those the player
   * has met (`Deal.places[act].asks`), longest ago first, so the module can ask the others before them. It says which a run came to
   * (`RunState.asked`). "I just don't want to get it every time" (the owner, 2026-12-27). Absent: the module lays them as it likes.
   */
  readonly asks?: Readonly<Partial<Record<ActNo, readonly string[]>>>;
  /**
   * Rooms an act deals early (the Beast, 2026-12-24: ten new foes had rooms of their own, and one could play to row four of the first act and meet none of
   * them). A stop of `kind` dealt as the player enters, on a row before `before` (counted from 0), holds one of `rooms`: while the road has met fewer than
   * `least` of them, always where some way on may bring no other stop of the kind in time and else with the chance `bps`; and with that chance until it has
   * met `most`. From the row on, a road that still has fewer than `least` (it took rooms of other kinds) has one at its next stop of the kind. Of those that may stand there the one the player met longest ago comes first, one never met before any (`RunSetup.profile` `met`). A
   * room of the list that another kind of the road held counts too (an act's first fight). Absent: the kind's pool alone.
   */
  readonly early?: readonly { readonly act: ActNo; readonly kind: StopKind; readonly rooms: readonly CaseId[]; readonly before: number; readonly least: number; readonly most: number; readonly bps: Bps }[];
  /**
   * Who comes again on one road of an act (the Beast, 2026-12-25: a player met the same three in the first three rooms of an act, and one run in three was
   * mostly people). A stop dealt as the player enters, or from beside it, holds where its pool still has such a room: none of `few` where they
   * would then be more than `share` of all the road has met; no foe that stood in `rooms` rooms of the road, or in as many as `own` says for it; and none of
   * its last `gap` rooms. Where no room keeps all three, the last gives way first. The fights still ahead that every way goes through count as met. Absent:
   * a foe comes as often as the pool deals it.
   */
  readonly again?: { readonly rooms: number; readonly own?: Readonly<Record<EnemyId, number>>; readonly gap: number; readonly few: readonly EnemyId[]; readonly share: Bps };
  /**
   * Nothing is met twice in a run (the Beast, 2026-12-25). `who`: the names of all who are the only one there is and stand
   * in a case, whenever they come in. No stop deals a case the run has closed, nor one that holds a name it has met, in a
   * case it closed or as a relic it was offered (`RelicDef.is`), or will meet at a stop still ahead. A kind with none left
   * deals one of the plain fights'.
   *
   * `out`: the rooms of who got out. Each is dealt at the plain fights' stops alone, and only while its flag is set, the
   * one `passed` sets as the fight he stood in is walked past; from the next row on; `likelier` times as likely as each of
   * the others that may stand there, and `most` an act. Whoever is met after all has his flag taken away again.
   * Absent: a pool comes round again.
   */
  readonly meetsOnce?: {
    readonly who: Readonly<Record<CaseId, readonly string[]>>;
    readonly out?: { readonly rooms: Readonly<Record<CaseId, FlagId>>; readonly likelier: number; readonly most: number };
  };
  /**
   * How many stops of a kind an act's map holds, by kind (harness unit HR-A; ask beast T3-map-rules (3): three hard
   * rooms a floor, each reachable by more than one way). The generator places the kind to meet it where the spacing lets
   * it stand, and `mapFaults` names a map that does not. Absent: kinds stand by weight alone.
   */
  readonly counts?: Readonly<Record<StopKind, KindCount>>;
  /**
   * A road meets each fight at most once in an act, where the kind's pool allows it (only-skating T4 fixer, 2026-12-13;
   * B5.27-map-made: its follow-ups' kind dealt a plain piece a stop of the map already held, and a kind's pool, dealt
   * row by row, came round again on one road): a stop bound as the map is made takes a case of its pool that no stop
   * with a path to it holds, and `mapFaults` names a road that meets one case twice. Absent: each kind's pool is dealt
   * row by row, again from the top once it runs out, whatever roads meet.
   */
  readonly once?: true;
  /**
   * No fight stands beside one with the same foes on its row, or right after one with the same foes on a road, whatever
   * stands between them that is no fight. The foes are the case's own as the room opens, so two cases of one room are
   * the same fight here. "foe": and no foe of one comes again in the next on a road, whoever else stands there (Moult,
   * 2026-12-23: one beast came twice running in two line-ups). A stop dealt as it is entered keeps to it too; `mapFaults`
   * names a map that does not. Absent: cases are told apart by their id alone.
   */
  readonly apart?: true | "foe";
  /**
   * The stops that wait for the player's press when one is the one way on, and are not taken as the row comes
   * (run/map.ts `waitsAt`; days.ts `startDay`, `goOnFromBoard`): "last", the act's last fight, so the map is shown before
   * it with it the one stop to take; "idle", a rest that would mend nothing, shown as a stop the player passes by choice.
   * A stretch of a map with one way on is fine (LN379, the owner, 2026-12-14: "Look at the Slay the Spire maps"); a
   * one-way hop between other stops is taken at once either way. "rooms": every stop that is the one way on from a stop
   * the player has stood on this act, so the map is shown before each room after the act's first (beast LN676,
   * 2026-12-20: "the player sees the map before each room"); the act's first stop is still taken as the act opens.
   * "acts": the first stop of an act a run comes to from the one before, so a new act opens on its map (last-train,
   * 2026-12-23); the run's own first stop is still taken as it opens, in whichever act that is.
   * "start": the run's own first stop as well, for a player who has started a run before (`RunSetup.profile`), so who waits
   * is seen before the first fight; the very first run, and one started with no profile, still opens in its fight.
   * "acted": the one way on that a module's act on the board leaves, so the act ends on the map it was done on (delve,
   * 2026-12-22: a player's forge raise on the map started the next fight by itself).
   * Absent: every stop with one way on and nothing else to do before it is taken at once (WORDS.md rule 8). (delve
   * ADDENDUM 10 item 7, 2026-12-19.)
   */
  readonly waits?: readonly ("last" | "idle" | "rooms" | "acts" | "acted" | "start")[];
  /**
   * An act is finished before the next one begins (santa, 2026-12-25: "you really should pick the card, then the present,
   * then the act rollover"): the boss's reward has no relic in it, the board stays in the old act for as long as a module
   * asks for something there, and the choice of the boss's relic is the first thing of the new act, on its map
   * (days.ts `actEnds`). Absent: the relic comes before the card, and the new act begins after both.
   */
  readonly finishes?: true;
  /**
   * How an act after the first opens (only-skating T2 round 5, 2026-12-20; B5.14-seams: "instead of going from a force
   * battle to a force battle"). With "fork", a first row every path runs through (`spacing.through[0]`) whose kind deals
   * the act's cold opens holds one stop for each of them, up to `width[1]`: the act's page is shown after its opening
   * cutscene, and its first fight starts when the player sets out for one. The first act's first row stays one stop,
   * the run's own cold open (rule 150). Absent: one stop in every act, which the run goes straight on to.
   */
  readonly opens?: "fork";
  /**
   * The acts' side roads (only-skating's undercity, the owner, 2026-12-22): each a line of stops of its own beside the
   * page's rows, right of them all, entered from the last stop of the row before it (or from every one: `Detour.mouths`)
   * and coming out on the last stop of the row after it. Its kinds are its own (weight 0, so the page never draws them), and the page's widths, spacing and
   * counts do not read it: the page beside it is the same page with it or without it.
   */
  readonly detours?: readonly Detour[];
};

/**
 * A side road of an act (`MapRules.detours`): the row its first stop stands on, from 1 (rows count from 0), and the kind
 * of each of its stops in order. `ways`: the places in `road` (from 0) with a way out to the page's next row too, beside
 * the road's own next stop, so a player may leave before its end. `mouths`: "row", every stop of the row before it leads
 * down to it, so no route passes by without the choice; absent, that row's last stop alone. `holds`: what is to be had at
 * its last stop and nowhere else, one of these a run, drawn with the map and shown on it from the start; the fight there
 * pays it beside its own pay. `met`: only on a road this case stands on.
 */
export type Detour = {
  readonly act: ActNo;
  readonly from: number;
  readonly road: NonEmpty<StopKind>;
  readonly ways?: readonly number[];
  readonly mouths?: "row";
  readonly holds?: readonly { readonly relic: RelicId; readonly met?: CaseId }[];
};

/**
 * A kind's count on an act's map (`MapRules.counts`): at least `least` stops of it and at most `most`, each reached from
 * the start by at least `ways` routes (2: never a stop only one way leads to). `before`: how many of them stand on the
 * rows before `row`, at least `least` and at most `most`; the rest stand from `row` on (beast LN729, the owner,
 * 2026-12-21: "one elite before the midpoint choke / then 2 after"). `then`: from each of them some way on meets a stop
 * of `kind` before the row `before`, so whoever a hard fight has hurt can mend before the next room every route runs
 * through (beast, 2026-12-22: three hard rooms in four led to the last guard post with no Rest on any way). `chosen`: no
 * stop leads to it alone, so whoever has just been hurt can go another way (beast, 2026-12-22: nine of the eleven runs
 * that ended in one hard room had walked into it from the room before, with 1 to 29 health). `acts`: the acts whose maps
 * hold the count, every act the kind stands in where it is absent (beast, 2026-12-22: a rest on the first half of the
 * later acts' maps, the first act's left as they were). `ahead`: from each stop of that row, and so from every stop
 * before it, some way on meets one, whichever side of the map the run is on (Only Skating, 2026-12-22: a run with 400 coin
 * in hand met no Shop in a whole act).
 */
export type KindCount = {
  readonly least?: number;
  readonly most?: number;
  readonly ways?: number;
  readonly before?: { readonly row: number; readonly least?: number; readonly most?: number };
  readonly then?: { readonly kind: StopKind; readonly before: number };
  readonly chosen?: true;
  readonly acts?: readonly ActNo[];
  readonly ahead?: number;
};

/**
 * A scene played as the run comes to a row of an act's map (run/map.ts): as the row's day starts, after the act's
 * calendar sets its flags and before the row's stops are chosen, so every route sees it whatever stop it takes. It
 * shows until the player's next action, so a save taken on it resumes on it. Two at one row play in the order listed.
 * A scene on a row of one stop plays before that stop, which the run then goes straight on to. The one the run's first
 * choice names (`FirstChoice.scene`) plays there, and not at its row.
 */
export type RowScene = {
  /** The game's name for it (its story's id for the scene), which the text game and a save carry. */
  readonly id: string;
  readonly act: ActNo;
  /** The row, counted from 0 as the spacing counts (`MapSpacing`); the map shows it as row + 1, the run's day. */
  readonly row: number;
  /** Only a run these hold for sees it, or has done what it does. Absent: every run. */
  readonly when?: readonly Condition[];
  /** Its pictures, each the first choice whose conditions hold (rule 105), as an act's cutscenes are. */
  readonly panels: readonly EndingSlot[];
  /**
   * A module's act the scene does as it plays (last-train A1, promise 23: the scene The Back Car takes the back car):
   * the module's `hub.apply` on `payload`, as the row's day starts, before the row's stops are chosen. It is never a
   * board action. Absent: the scene only shows.
   */
  readonly does?: { readonly id: MechanicId; readonly payload: string };
};

// ---------------------------------------------------------------------------

/**
 * Somebody who owes you one (docs/yard/four-dollars/fights.md section 8; engine/favors.ts): what he does for you once, on
 * your turn, for nothing.
 */
export type FavorDef = {
  readonly id: FavorId;
  readonly name: string;
  /** The card it is thrown as, act by act, the last for every act after it. */
  readonly cards: NonEmpty<CardId>;
};

/**
 * What an answer to a caller costs. `relic`: the one you got last; `card`: the best you may lose, or whichever comes up; `holds`: a card put in the deck, `n` of it; `opens`: that
 * card taken out again; `days`: so many go by at once, each bringing what a day brings; `favor`: the one who has owed you
 * the longest owes you nothing.
 */
export type CallerPrice =
  | { readonly gold: number }
  | { readonly maxHp: number }
  | { readonly relic: "last" }
  | { readonly card: "best" | "any" }
  | { readonly holds: CardId; readonly n?: number }
  | { readonly opens: CardId }
  | { readonly hp: number }
  | { readonly days: number }
  | { readonly favor: "first" };

/**
 * What an answer brings, there and then. `cuts`: the oldest card you may lose and the newest are gone; `better`: all
 * three cards come upgraded; `favors`: one of these, by the seed; `sends`: a man in this act's boss fight; `heal` "all":
 * everything; `relic`: this one, and about what a test player takes it to be worth; `piece`: the first of these the last
 * act's kit has none like; `leftBehind`: one of the best cards you were offered and left, better, or one of the relics;
 * `card`: that one, and `betters`: every copy you have of these upgraded; `waits`: every lead you have stays open that many
 * days more; `sets`: a mark on the run whose words are the answer's `later`, and what a test player takes it to be worth; `tonight`: that fight at once, and the day is still
 * yours after it.
 */
export type CallerGift =
  | { readonly gold: number }
  | { readonly heal: number | "all" }
  | { readonly maxHp: number }
  | { readonly work: DeckWork; readonly n?: number }
  | { readonly cuts: "oldAndNew" }
  | { readonly cards: "any" | "rare"; readonly better?: true }
  | { readonly relics: number }
  | { readonly bossRelics: true }
  | { readonly favors: NonEmpty<FavorId> }
  | { readonly exhibit: FlagId }
  | { readonly sends: EnemyId }
  | { readonly relic: RelicId; readonly worth: number }
  | { readonly piece: NonEmpty<FindDef> }
  | { readonly leftBehind: "cards" | "relics" }
  | { readonly sets: FlagId; readonly worth?: number }
  | { readonly tonight: CaseId }
  | { readonly card: CardId; readonly up?: true }
  | { readonly betters: NonEmpty<CardId> }
  | { readonly waits: number };

export type CallerWay = {
  readonly id: string;
  /** The answer, as its button says it. */
  readonly label: string;
  readonly pays?: readonly CallerPrice[];
  readonly gets: readonly CallerGift[];
  /** What comes of it on another day, in a sentence: the caller it brings back (`CallerDef.after`) says the same. */
  readonly later?: string;
};

/** Somebody in the office of a morning, with a choice for you before you pick a lead (docs/yard/four-dollars/fights.md section 9; run/callers.ts). */
export type CallerDef = {
  readonly id: string;
  readonly act: ActNo;
  readonly name: string;
  /** The portrait he is drawn by (the client's art key). */
  readonly by: string;
  /** Where you go to him: the place's painting, by the client's art key. Absent when he comes to you. */
  readonly at?: string;
  /** Absent where his name and his answers say it. */
  readonly says?: string;
  /** Who has nothing to offer you does not come: no relic, not that card in the deck, that case closed already, or nobody under half health. */
  readonly needs?: { readonly relic: true } | { readonly hurt: true } | { readonly card: CardId } | { readonly open: CaseId };
  /** He comes on that day, or the first morning after it, and not on one of `Callers.days`; `answered`: only if you gave that caller that answer before. */
  readonly on?: { readonly act: ActNo; readonly day: number; readonly answered?: { readonly caller: string; readonly way: string } };
  readonly ways: NonEmpty<CallerWay>;
};

/** The mornings of an act somebody calls on, and everybody who may. */
export type Callers = { readonly days: readonly number[]; readonly list: readonly CallerDef[] };

/**
 * Somebody at the office door of a morning with one thing under his coat, for money (run/door.ts): what a caller could
 * give, or a card or a relic picked that morning to suit the run. `price` "shop": what the shop asks for the same, times
 * `asks`, his own or everybody's (`Door.asks`).
 */
export type DoorDef = {
  readonly id: string;
  readonly name: string;
  /** The portrait he is drawn by (the client's art key). */
  readonly by: string;
  /** Absent where his name and what he sells say it. */
  readonly says?: string;
  /** What he sells as a picture on his price tag (the client's art key) with the sign on its corner (its symbol's name), where it is not a card or a relic, which show themselves. */
  readonly shows?: { readonly pic: string; readonly sign?: string };
  /** The acts he comes in; absent, any. */
  readonly acts?: readonly ActNo[];
  readonly sells: CallerGift | { readonly suits: "card" | "relic" };
  readonly price: number | "shop";
  readonly asks?: Bps;
};

/** Who may stand at the door, each once an act; `asks`: a price against the shop's; `kinds`: the cards of each kind of deck, for a card that suits yours. */
export type Door = { readonly asks: Bps; readonly kinds: readonly (readonly CardId[])[]; readonly list: readonly DoorDef[] };

/**
 * Somebody who can be asked for a kind of card between fights, for money (run/informant.ts): the player says one of these
 * words, and as many cards as a fight offers, each with that word in its own text, are laid out, one to take. No day goes.
 */
export type Informant = {
  readonly name: string;
  /** The portrait, and the painting of the place (the client's art keys). */
  readonly by: string;
  readonly at: string;
  /** What is said as the player comes, when a word is named, and when it cannot be paid for: `{word}`, `{price}`, `{next}` (what the time after costs) and `{short}` are filled in. */
  readonly says: { readonly comes: string; readonly named: string; readonly short: string };
  /** Each word as it is asked for, and the forms it stands in on a card ("Scry", "scry", "scries"). */
  readonly words: readonly { readonly id: string; readonly word: string; readonly forms: NonEmpty<string> }[];
  /** What the first time in a run costs, and how much more each time after it. */
  readonly price: { readonly base: number; readonly step: number };
  /** How often one card of each rarity is laid out against one of another. */
  readonly odds: ByRarity<number>;
};

/** One page of a draft: so many laid out at once, so many of them taken. */
export type DraftPage = { readonly shows: number; readonly picks: number };

/**
 * What a deal changes that no number of the pack holds (deals.ts `DealFile.rules`): each field is one rule, read where the
 * thing it changes happens. A game as it is has none of them.
 */
export type DealRules = {
  /** The run starts in this act with this much gold and no starter deck, and drafts one before its first morning: the card pages, then the relics, then the boss relics. */
  readonly opens?: { readonly act: ActNo; readonly gold: number; readonly cards: { readonly pages: number } & DraftPage; readonly relics: DraftPage; readonly bossRelics: DraftPage };
  /** So many ordinary relics, drawn, as the run starts. */
  readonly startRelics?: number;
  /** A case pays this in place of its cards: an ordinary one a relic of two, a card its lead promised `gold` in its place. */
  readonly casePays?: { readonly what: "relic"; readonly gold: number };
  /** Whoever is beaten in a case that has steps gets up after so many of your turns with this part of his health, and beating everybody closes nothing. */
  readonly everybodyGetsUp?: { readonly after: number; readonly healthBps: Bps };
  /** A step that asks for two symbols or more asks this part of its number, rounded up. */
  readonly stepsAsk?: Bps;
  /** A card reward is taken whole or passed, as a relic can make it (`Economy` "wholeOffer"). */
  readonly cardsWhole?: true;
  /** A card thrown away as your turn ends is out of the deck for good. What stays in the hand, or goes back on the draw pile, is not thrown away. */
  readonly thrownIsGone?: true;
  /** So many cards as a case starts and so many at each later turn, before what anything you hold adds. */
  readonly draws?: { readonly first: number; readonly later: number };
  /** Every card costs nothing to play, and none is played twice in a turn: one that comes back can be spent, and is played again next turn. */
  readonly playsFree?: true;
  /** Your Drunk is never less than this in a case, however it is brought down. */
  readonly drunkAtLeast?: number;
  /** An Attack card that does not miss does all it says twice. */
  readonly landsTwice?: true;
  /**
   * You may spend more cards than your limit as your turn ends (engine/turn.ts `spendMost`): for each one more the first
   * of them who has not moved makes his move before a symbol lands, and has no other that turn (engine/enemy-turn.ts
   * `oneGoesFirst`).
   */
  readonly oneGoesFirst?: true;
  /**
   * There is no energy: a card costs so much gold for each point, and what gives energy gives as much for each. In a
   * fight the energy a player has is the gold he has (engine/energy.ts `inPurse`).
   */
  readonly goldForEnergy?: number;
  /**
   * There are no relics. In place of one somebody owes you a favor, drawn so that nobody comes twice until everybody has:
   * so many as the run starts, after a case by its tier, and one for any other relic somebody would give. `rack`: how
   * many you carry.
   */
  readonly favorsForRelics?: { readonly start: number; readonly normal: number; readonly elite: number; readonly boss: number; readonly rack: number };
};

/** One rule of the deal the game is played under (content.ts `DealRules`), or undefined: no deal, or one that leaves this as it is. */
export function dealRule<K extends keyof DealRules>(game: { readonly content: Pick<Content, "dealRules"> }, rule: K): DealRules[K] | undefined {
  return game.content.dealRules?.[rule];
}

export type Content = {
  readonly name: string;
  readonly economy: Economy;
  readonly tuning: Tuning;
  readonly cards: Readonly<Record<CardId, CardDef>>;
  readonly relics: Readonly<Record<RelicId, RelicDef>>;
  /** The people who can owe you one; absent in a game with none. */
  readonly favors?: Readonly<Record<FavorId, FavorDef>>;
  /** The kinds of lead; absent in a game whose leads are all alike. */
  readonly jobs?: Jobs;
  /** Who calls at the office of a morning; absent in a game where nobody does. */
  readonly callers?: Callers;
  /** Who stands at the office door with something to sell; absent in a game where nobody does. */
  readonly door?: Door;
  /** Whom one can ask for a kind of card between fights; absent in a game where nobody knows. */
  readonly informant?: Informant;
  readonly enemies: Readonly<Record<EnemyId, EnemyDef>>;
  readonly cases: Readonly<Record<CaseId, CaseDef>>;
  /** Rule 184: the people a picture may show who are never in the fight. */
  readonly people: Readonly<Record<PersonId, PersonDef>>;
  readonly leads: Readonly<Record<LeadId, LeadDef>>;
  readonly flags: Readonly<Record<FlagId, FlagDef>>;
  /** In order; the run is won by closing the last act's boss case (rule 102). */
  readonly acts: NonEmpty<ActDef>;
  readonly starterDeck: readonly CardId[];
  /** Rule 135's Hangover. */
  readonly hardJunk: CardId;
  /**
   * The order of a foe's moves is public (delve's light.order: "the dark hides a foe's next move and never the order of
   * its moves"): the observation lists each foe's moves in order (observe.ts `MovesView`) and the text game prints them.
   * Absent: a foe shows its intent alone.
   */
  readonly movesShown?: true;
  /**
   * The game's rules say a foe whose moves repeat opens on the first of them, seen or not (delve's light.order; ask delve
   * T5-moves-first-turn): before a foe has moved, the observation marks that first move as its next (`MovesView.next`)
   * though its intent is unread. Absent: an unread foe's next move is never marked.
   */
  readonly firstMoveShown?: true;
  /**
   * A boss's fight ends with him (delve A4, 2026-12-18; ask A3-arrivals-long, LN30: "the two boss fights ran on after
   * the boss fell"): in a case of tier "boss", once a boss has fallen and none stands, every foe left flees, so the room
   * is cleared (engine/encounter.ts `settle`). Absent: the room is cleared as in any fight.
   */
  readonly bossFallEnds?: true;
  /**
   * A case ends with its man: once the elite or the boss a step of its last beat asks you to beat is down for good, the
   * others run, whatever that beat still asked is over, and the case closes (query.ts `endsWith`). Before he falls the
   * other steps are help against him. One who gets up again gets up once, and not at all with the other steps done
   * (engine/down.ts). `CaseDef.goesOn` leaves a case out. Absent: every step has to fill.
   */
  readonly fallEndsCase?: true;
  /**
   * The run is travelled on a map of branching paths in place of the lead board (run/map.ts): each act's map, made
   * from the run's seed as the act starts. Absent: the lead board (rules 106-122).
   */
  readonly map?: MapRules;
  /**
   * A choice the run offers of its own, from this data (ask delve T5-first-morning; the Beast's opening choice, Nan's
   * three things): before the first fight, or with the first fight's rewards. Absent: no such choice, and the run starts
   * and goes on as before.
   */
  readonly firstChoice?: FirstChoice;
  /**
   * Which of a cutscene's lines are narration (asks delve G2-scene-narrated, A1-scene-narration): absent, every line of
   * the hero's is (the first game's, whose story tells his lines as his narration); "marked", only a line marked
   * `narrated` is, and the hero's own words are drawn under his name.
   */
  readonly narration?: "marked";
  /**
   * The deal the run plays under, by its id (deals.ts): set by the deal's own tuning and never by a pack, so content with
   * none hashes as it did before there were deals. A deal's rule reads it by `playsDeal`.
   */
  readonly deal?: string;
  /** What the run's deal changes that no number of the pack holds (deals.ts `DealFile.rules`); set as `deal` is, and never by a pack. */
  readonly dealRules?: DealRules;
  /**
   * The cards and relics a run is never offered: no reward, shop shelf, first choice or prize shows them. A pack's own are
   * kept for the runs saved with one of them; a deal adds what it leaves out (deals.ts `DealFile.leaves`).
   */
  readonly notOffered?: readonly string[];
  /**
   * A run under this deal is carved, not built (deals.ts `DealFile.carves`): it starts with `starts` different cards of the
   * pool, dealt by the seed, in place of the first deck, and a card reward shows `shows` of its own cards, of which one
   * stays and the rest go. Such a reward cannot be passed. What a shop, a stop or a caller gives is given as ever.
   */
  readonly carves?: Carves;
  /**
   * A day of the lead board with one way on and nothing else of the day's own to do (a forced day's one route, rules 120
   * and 132; one lead and no day off; walkBeat alone). `on`: the run goes straight on to that way's fight as the step
   * before it ends, as it goes to a boss, so no page offers one choice (WORDS.md rule 8; ask delve T7-forced-day). The
   * modules' acts between fights stood on the page the step left. Absent: the board shows the page, the first game's play.
   * A run on a map goes on by its own rule (run/map.ts). The same holds after a step between fights that leaves one way
   * on (asks delve A1-fence-one-choice, G2-fence-one-way, G2-fence-buy): a buy or a removal at the Fence that leaves
   * nothing to pay for leaves it (run/fence.ts), on a map always and on the lead board where this says "on". A
   * module's act on a map's board that leaves one way travels on (run/days.ts, G2-after-raise), unless the map's
   * `waits` says "acted".
   */
  readonly oneWay?: "on";
  /**
   * "fresh": a relic once shown to a run, in a choice or a shop, is not shown again in the same act while enough others
   * are left for an offer, and the run's first choice leaves out what the last run's held (Only Skating, 2026-12-22: one
   * part stood in the first offer of three runs, and two came round four times in two). Absent: every offer is rolled
   * apart from the ones before it.
   */
  readonly offersRelics?: "fresh";
  /** The run's introduction (`IntroData`), the pack's to export so the text game and the shell read the same data. Absent: none. */
  readonly intro?: IntroData;
};

/** A line under an intro screen's picture: the telling's own words, or a person's, said by `by` (the name shown over it). */
export type IntroLine = string | { readonly by: string; readonly text: string };

/** One screen of a run's introduction: the art table's key of its picture, and the lines under it, in order. */
export type IntroScreen = { readonly picture: string; readonly lines: readonly IntroLine[] };

/**
 * A run's introduction as data (asks delve A1-text-intro, beast T5-text-intro): the shell draws it over a new run's first
 * page, and the text game prints it, screen by screen, before its first screen, so a text-game seat never meets the
 * story cold. Either one page of words or screens, each a picture with its lines. `who` and `doing` are what a newcomer
 * should be able to say after it, in the game's own words, never shown (the intro question's right answers).
 */
export type IntroData = { readonly who: string; readonly doing: string } & (
  | { readonly lines: readonly string[]; readonly screens?: never }
  | { readonly screens: readonly [IntroScreen, ...IntroScreen[]]; readonly lines?: never }
);

/** A card that comes with a card of the first choice, and one line a page may say of the two together. */
export type FirstPartner = { readonly card: CardId; readonly says?: string };

/**
 * The run's own first choice. Each list is a choice of one, the cards' first: a card choice may be skipped and a relic
 * choice left, as a reward's. A card joins at the starter's tier (`Tuning.starterTier`).
 */
export type FirstChoice = {
  /** "start": the run opens on it, before its first fight. "firstFight": after the first fight won, after its rewards. */
  readonly at: "start" | "firstFight";
  readonly cards?: readonly CardId[];
  readonly relics?: readonly RelicId[];
  /**
   * Cards offered of `cards`, drawn by the run's key (rule 129), in their listed order (ask delve A3-seeds: three of six
   * scalers, so every road's scaler can open a run). Absent: every card listed.
   */
  readonly draw?: number;
  /**
   * The partners of a card of `cards`, by its id: it is offered with one of them, drawn by the run's key on a stream of
   * the card's own (rngKeys `firstChoicePartner`), and one take gives both, the partner at the starter's tier too. For an
   * offer that shows a deck (the owner, 2026-12-22, BRIEF 5.95: "Okay I might be able to try and draft this kind of
   * deck"). A card not named here, or a choice without this, is offered alone.
   */
  readonly partners?: Readonly<Record<CardId, readonly FirstPartner[]>>;
  /**
   * Relics offered of `relics`, drawn by the run's key in their listed order, as `draw` draws the cards (ask beast
   * A3-nan-draw: the opening lists ten trophies and offers three, so no run counts on one). Absent: every relic listed.
   */
  readonly drawRelics?: number;
  /**
   * With `drawRelics`: some of `relics`, one of which is drawn first and the others from all that are left, so at least
   * one is in every offer (the Beast, 2026-12-22: one opening in six held nothing that did a thing for the first deck).
   * Absent: all are drawn alike.
   */
  readonly sureRelics?: readonly RelicId[];
  /**
   * On a map: the scene of the act (`MapRules.scenes`, by its id) that plays as the choice opens, over its page, and so not
   * as the run comes to its row. It shows until the player's next action, as a row's does. Absent: none (the Beast,
   * 2026-12-23: Nan offered her trophies, and only once one was taken did a scene say who she is and "Take one.").
   */
  readonly scene?: string;
};

/** Builds a content table from a list, failing on a repeated id. Content packages use it at load. */
export function indexById<K extends string, T extends { readonly id: K }>(items: readonly T[]): Readonly<Record<K, T>> {
  const out: Partial<Record<K, T>> = {};
  for (const item of items) {
    if (out[item.id] !== undefined) throw new Error(`duplicate id: ${item.id}`);
    out[item.id] = item;
  }
  return out as Readonly<Record<K, T>>;
}
