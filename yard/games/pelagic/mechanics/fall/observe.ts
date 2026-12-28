// What the screen and the text game see of the fight. `observe` is `FallView`, in the observation's `mech.fall`: the
// screen draws it and nothing else. It is the table a Magic player knows: each follower with its printed and present
// numbers and the order the game proposes for it (or, once her turn has ended, the order it took, which the hunt's turn
// reads); her guests, sources, stones, ink and arms; the food, and who will eat it; each foe with its marks; the
// hunter's stages and the kin still to come. Every number is read from the rules' own readers (floor.ts, block.ts,
// mana.ts) or from the action run ahead (ahead.ts), never worked out again here.

import type { CardUid, EncSim, EnemyState, EnemyUid, GameState, Json, MechEvent, Words } from "../../../../packages/core/src/index.ts";
import { andList, encSim, enemyByUid, enemyDef, relicDef, relicId, relicText } from "../../../../packages/core/src/index.ts";
import { fallOf } from "../state.ts";
import type { Ahead, Ask, BlockWhy, CardKind, Colour, FallState, FightDeed, Follower, HitFlag, KeywordName, KinBlock, ManaAhead, ManaCost, ManaPool, Order, OrderKind, StingAhead, StrikeRef, Thing, Told, ToldOf, Who } from "../types.ts";
import { COLOUR_WORD, COLOURS, FALL, FALL_EV, parsePayload, payloadText } from "../types.ts";
import { actText, howText } from "../how.ts";
import type { Goes, Room } from "./ahead.ts";
import { ahead, roomFor } from "./ahead.ts";
import type { ShownStrike } from "./block.ts";
import { FIRST, LANDED, canStillGuard, kinBlocks, shownStrikes, strikesOn, throwsItself, turnText } from "./block.ts";
import { bodyOf, partsOf } from "./parts.ts";
import { cardByUid, cardOf, caseOf, faceAt, foeOf, idOf, keepsakesHeld, keepsakeWords, wholeCost, wordsOf } from "./data.ts";
import { allMine, biggest, byId, bySize, canBlock, eatsNothing, foeRead, foodNeeded, foodToGrow, guestsMost, gulpOf, has, isKin, keepsakeOf, keepsakeStatic, keptStatic, kinPower, lentTo, ownStatic, powerOf, ready, staticOf, strikesOf, theHunter, toughnessOf, wordsNow } from "./floor.ts";
import { TURNED, blotted, fallIntentHidden, frenziesFrom, growsNow, huntsFrom, risesAt, secondOf, stageNow } from "./foes.ts";
import type { Hush, OwnView } from "./own.ts";
import { countWhat, floorNow, lampsNow, mealGives, ownBack, ownBrings, ownFeeds, ownHush, ownParts, ownShown, swordOf, underInk } from "./own.ts";
import { handLimit, limitWas } from "./hand.ts";
import type { Cheaper, NextFree } from "./mana.ts";
import { CAST, blindNext, change, cheaperBy, costFree, costNow, dryness, eachRise, foodFor, foodPays, laysEach, laysNow, manaNow, nextFree, payProblem, spentOn, uncast } from "./mana.ts";
import { BLIND, FOOD_MANA, blindTo } from "./verbs/ground.ts";
import { fallEndTurn, strikeName } from "./payload.ts";
import { TWIN, cloudTimes, cloudsOf, fallActs, fallPlays, fillsInk, inkTakes, riseProblem, trickTimes, wantsPlace, youngAsked } from "./play.ts";
import type { Count } from "./scales.ts";
import { bearerId } from "./queue.ts";
import { countsRead } from "./scales.ts";
import { deedDone, fightDeeds } from "./run.ts";
import { KEYWORD_WORD, STAGE_WORD, creatureName, deedSaid, withPlus } from "./say.ts";
import { fallTuning } from "./tuning.ts";
import { homeOf } from "./verbs/card.ts";
import { ARMS, SAILS } from "./verbs/index.ts";
import { bodyToJoin, grownBefore, lastTurn, swallowed, willSwimOut } from "./verbs/join.ts";
import { actWord, costWords, countSaid, numberWord } from "./words.ts";

// ---- bodies ---------------------------------------------------------------------------------------------------------------

/** Power and toughness, as a creature of either side has them. */
export type Body = { readonly power: number; readonly toughness: number };

/** How a number on a plate stands to the printed one: as printed, more, or less. */
export type Against = "printed" | "more" | "less";

/**
 * What a creature's plate says, one form for both sides (2026-12-21, the owner: "let's just do everything with power &
 * toughness, full MTG!"): its power now, its toughness less the damage on it, and how each stands to the printed number.
 */
export type PlateNumbers = Body & { readonly powerIs: Against; readonly toughnessIs: Against };

const against = (now: number, printed: number): Against => (now > printed ? "more" : now < printed ? "less" : "printed");

/** A creature's plate from its printed body, its body now and the damage on it. */
export function plateOf(printed: Body, now: Body, damage: number): PlateNumbers {
  // One that has been sunk is drawn with what killed it still in it: 0 is the least a body shows.
  const toughness = Math.max(0, now.toughness - damage);
  // Damage shows as less whatever it grew to, as a player of Magic reads it.
  return { power: now.power, toughness, powerIs: against(now.power, printed.power), toughnessIs: damage > 0 ? "less" : against(toughness, printed.toughness) };
}

/** A body as it is said and drawn: "1/5". Nothing else in the game has this form. */
export const bodyWord = (b: Body): string => `${b.power}/${b.toughness}`;

// ---- the view -------------------------------------------------------------------------------------------------------------

/** A number a card reads, as it stands now: `n` and what it counts ("joined this turn"). */
export type CountNow = { readonly says: string; readonly n: number };

/** What may be named one at a time, each by its number: foes by uid, followers by id, cards and laid sources by uid. */
export type Aims = { readonly foes: readonly number[]; readonly followers: readonly number[]; readonly cards: readonly number[]; readonly sources: readonly number[]; readonly places: readonly number[] };

/** One of her creatures by itself, a guest or what carries one: who it is and what its own card says. */
type Creature = {
  readonly id: number;
  /** Its card's key, or fry, pup, ghost, kin or a kit piece's. */
  readonly kind: string;
  readonly name: string;
  /** Its card's uid (it stands in the exhausted pile), or null for one that no card made. */
  readonly card: number | null;
  readonly tier: number;
  /** Its card's words; "" for one with none, and for a young one, which has none yet. */
  readonly text: string;
  /** The pieces of food it still has to eat to be grown, or null. */
  readonly young: number | null;
  /** What its lines count, as it stands now. */
  readonly counts: readonly CountNow[];
  /** What is inside it until it leaves: a kin it swallowed with its body ("Squid 2/2"), cards it took. */
  readonly holds: readonly string[];
};

/** A guest aboard: its own body, which is in its host's numbers. */
export type GuestView = Creature & { readonly body: Body };

/** What a guest does for the one it serves, of one kind each: `wake`: it can strike and still guard. */
export type Gift = { readonly does: "wake" | "gulp" | "draws" | "stings" | "saves" | "fry"; readonly n: number };
/** A guest on another's back that does for this one what it does for its host (Manta): its number, its card, that card's words, and what of them this one has the use of. */
export type LentView = { readonly id: number; readonly kind: string; readonly tier: number; readonly name: string; readonly text: string; readonly gives: readonly Gift[] };
const GIFTS: readonly (readonly [RegExp, Gift["does"]])[] = [[/^static host_wake:/, "wake"], [/^static host_gulp:/, "gulp"], [/^hurts host\b/, "draws"], [/^struck host\b/, "stings"], [/^static ward:/, "saves"], [/^strikes host: fry/, "fry"]];
/** The guests that serve this one from another's back, but for those whose work is done as they join, or that it has no use for: what never eats gulps nothing, and nobody sinks for a body with no card. */
function lentOf(es: EncSim, s: FallState, f: Follower): readonly LentView[] {
  const used = (does: Gift["does"]): boolean => (does === "saves" ? f.card !== null : does === "gulp" ? !eatsNothing(es, s, f) : true);
  return lentTo(es, s, f).flatMap((g) => {
    const face = wordsNow(es, g).face;
    const gives = (face?.rule ?? []).flatMap((line): Gift[] => {
      const does = GIFTS.find(([at]) => at.test(line))?.[1];
      if (does === undefined || !used(does)) return [];
      return [{ does, n: does === "gulp" ? ownStatic(es, s, g, "host_gulp") : Number(/\((?:it,)?(?:max\()?(\d+)/.exec(line)?.[1] ?? 1) }];
    });
    return gives.length === 0 ? [] : [{ id: g.id, kind: g.key, tier: g.tier, name: creatureName(es.game, g.key, g.tier), text: face!.text, gives }];
  });
}

/** Its Act: what it does in a word or two, whether it can now, why not, and at what. */
export type ActView = { readonly does: string | null; readonly can: boolean; readonly why: string | null; readonly asks: Ask | null; readonly aims: Aims };

/** What each empty place gives by this card's words: read out of its own line (`static all_size: 2*max(0,room)`). */
function roomsOf(es: EncSim, key: string, tier: number): number {
  const at = (wordsOf(es.game, key, tier).face?.rule ?? []).flatMap((line) => /^static (?:all_)?size: (\d+)\*max\(0,room\)$/.exec(line) ?? []);
  return Number(at[1] ?? 0);
}
/** What a card does as it joins, of one kind each: one that comes young does it once it is grown. */
export type JoinDeed = "strike" | "grow" | "stings" | "calls" | "again" | "food";
const JOIN_DEEDS: readonly (readonly [string, JoinDeed])[] = [["strike", "strike"], ["strike_all", "strike"], ["fight", "strike"], ["growall", "grow"], ["cash", "stings"], ["takekin", "calls"], ["rejoin_all", "again"], ["drop", "food"]];
function joinDeed(es: EncSim, key: string, tier: number): JoinDeed | null {
  const lines = wordsOf(es.game, key, tier).on.joins ?? [];
  return JOIN_DEEDS.find(([verb]) => lines.some((l) => l.calls.has(verb)))?.[1] ?? null;
}
/** Whom "your biggest follower" means in a card's own line; not where it is who is taken when nobody could be asked, nor what comes once a host is gone. */
const SAYS_BIGGEST = /^(?!hostleaves).*(?<!\bor )\bbig(_eater|_other)?\b/;
function biggestOf(es: EncSim, s: FallState, rule: readonly string[]): readonly number[] {
  const said = rule.flatMap((line) => SAYS_BIGGEST.exec(line) ?? []);
  if (said.length === 0) return [];
  return bySize(es, s).filter((f) => !said.includes("_eater") || !eatsNothing(es, s, f)).map((f) => f.id);
}
/** What it comes to that a card with this rule hushes the hunter's own: read out of its own line (`cast: hush(2)`). */
function hushOf(es: EncSim, s: FallState, rule: readonly string[]): Hush | null {
  const n = rule.flatMap((line) => /\bhush\((\d+)\)/.exec(line)?.[1] ?? [])[0];
  return n === undefined ? null : ownHush(es, s, Number(n));
}
/** So much food falls as her next turn starts for each health she lost in this one (Chum), and all that falls then: a body that sinks from its Sting leaves its own. */
export type BaitView = { readonly each: number; readonly comes: number };
/** How much food the tricks in her arms drop for each health of the turn before: read out of their own lines (`drop(2*lastbled)`). */
const baitOf = (es: EncSim, s: FallState): number => s.kept.reduce((n, k) => {
  const rule = wordsOf(es.game, k.key, k.tier).face?.rule ?? [];
  return n + rule.reduce((m, line) => { const at = /\bdrop\((?:(\d+)\*)?lastbled\)/.exec(line); return at === null ? m : m + Number(at[1] ?? 1); }, 0);
}, 0);

/** Its Rise: whether it can go up now, why not, and what its card costs then. */
export type RiseView = { readonly can: boolean; readonly why: string | null; readonly costs: number };

/** One follower as the screen draws it, its guests' bodies in its numbers. `order` is the order proposed for it, or null. */
export type FollowerView = Creature & {
  readonly printed: Body;
  /** Its power and its whole toughness now, `damage` not taken off. */
  readonly now: Body;
  readonly plate: PlateNumbers;
  readonly growth: number;
  /** The power Broadbill's sword gives it, until it leaves; 0 for one that has it not. */
  readonly sword: number;
  /** This turn's power and toughness from cards. */
  readonly pump: Body;
  /** Damage on it, worn off as her next turn starts. */
  readonly damage: number;
  /** Toughness bitten out of it for the fight; "now" is without it. */
  readonly holes: number;
  readonly stung: number;
  /** Slimed by the hunter it struck: half its power until it next eats. */
  readonly slimed: boolean;
  /** So much power and toughness each empty place on her floor gives it, or all of hers (The Loneliest Whale); 0 for any other. */
  readonly rooms: number;
  /** The keywords it has now, whoever gives them; its Gulp is `gulp`. */
  readonly keywords: readonly KeywordName[];
  /** Who gives it Shoal, by name, where no words of its own do: another of hers, or a keepsake. */
  readonly shoalBy: string | null;
  readonly gulp: number;
  /** How often it strikes this turn. */
  readonly strikes: number;
  readonly isNew: boolean;
  readonly tapped: boolean;
  /** Tapped since her turn began: a tail stunned it, or hooks hold it. */
  readonly kept: boolean;
  /** It may strike, eat or Act now. */
  readonly ready: boolean;
  /** It may strike or eat now and still guard. */
  readonly both: boolean;
  /** It leaves as this turn ends, before the hunt strikes, so it can guard nothing. */
  readonly last: boolean;
  /** Whether it eats at all: a ghost of the ink does not. */
  readonly eats: boolean;
  readonly act: ActView | null;
  readonly rise: RiseView | null;
  readonly guests: readonly GuestView[];
  readonly lent: readonly LentView[];
  readonly order: OrderKind | null;
  /** The shown strike it stands against: the hunter's (`h`, `h2`) or a kin's uid. */
  readonly guards: StrikeRef | null;
  /** Its row on the floor (two rows of three) and its place in the row. */
  readonly row: 0 | 1;
  readonly place: number;
};

/** One kin as the screen draws it: the numbers a follower has, by the same names. */
export type KinView = {
  readonly uid: number;
  readonly name: string;
  readonly printed: Body;
  readonly now: Body;
  readonly plate: PlateNumbers;
  readonly growth: number;
  readonly damage: number;
  readonly stung: number;
  readonly dazzled: boolean;
  /** It struck or ate in the hunt's last turn, so it cannot block this turn. */
  readonly tapped: boolean;
  /** Whether it may block a strike now: untapped, not Dazzled, and it has not blocked this turn. */
  readonly canBlock: boolean;
  /** Whether it throws itself in front of a strike that would fell the hunter. */
  readonly saves: boolean;
  /** Each hit on it is this much smaller. */
  readonly shell: number;
  /** What it hits, or what hits it, is Stung this much. */
  readonly threads: number;
  /** The striker it will block for the orders shown, and why; null: none. */
  readonly blocks: { readonly striker: number; readonly why: BlockWhy } | null;
  /** Which of hers it was before it joined the hunt, as a card; null for one that never was. */
  readonly was: string | null;
};

/** The hunter: a life total (core's `hp`), its marks and its plate. `stages`: the turn each begins, in order. */
export type HunterView = {
  readonly uid: number;
  readonly name: string;
  readonly growth: number;
  readonly stung: number;
  /** How many of its strikes are halved this turn. */
  readonly dazzled: number;
  readonly stage: 1 | 2 | 3;
  readonly stages: readonly { readonly stage: 1 | 2 | 3; readonly from: number }[];
  /** How much stronger each frenzied turn is than the one before. */
  readonly frenzyGrows: number;
  /** What its strikes gain as the next turn begins, by its stage alone. */
  readonly growsNext: number;
  /** Its frenzy may begin sooner than the turn in `stages`: its own rule says when (`own.later`). */
  readonly sooner: boolean;
  /** The body it rises in when it falls: its health, what each kin it eats adds, and what that comes to `now`. Null once it has risen, and for a hunter with one. */
  readonly second: { readonly health: number; readonly each: number; readonly now: number } | null;
  /** Of a hunter that is several bodies (parts.ts), its own: what its strike comes for before anyone is told anything, and the health it has left. Null for any other. */
  readonly body: { readonly power: number; readonly left: number } | null;
  /** Its numbers do not show now. */
  readonly dark: boolean;
  /** The rule that is true in this hunt alone, its sentence for the plate first. Null for a hunter with none. */
  readonly own: OwnView | null;
};

/** What changes of a follower, of a kin and of the hunter while it stands. */
type FollowerNumbers = Pick<FollowerView, "printed" | "now" | "plate" | "growth" | "sword" | "pump" | "damage" | "holes" | "slimed" | "stung" | "strikes" | "young">;
type KinNumbers = Pick<KinView, "printed" | "now" | "plate" | "growth" | "damage" | "stung" | "dazzled">;
/** The numbers of a fight at one moment of a step (stand.ts): followers by id, kin by uid. */
export type Stand = Pick<FallView, "sources" | "lays" | "mana" | "manaNow" | "foodPays" | "blind" | "dry" | "fall"> & {
  readonly followers: Readonly<Record<string, FollowerNumbers>>;
  readonly kin: Readonly<Record<string, KinNumbers>>;
  readonly hunter: Pick<HunterView, "growth" | "stung" | "dazzled"> | null;
};

/** A strike the hunt shows this turn. `n`: as it would land with nothing in its way, or null where it does not show. */
export type StrikeView = {
  readonly ref: StrikeRef;
  readonly foe: number;
  /** "the hunter's second strike", "Squid 3's strike". */
  readonly says: string;
  readonly n: number | null;
  /** A Dazzle lies on it, and has halved it. */
  readonly lit: boolean;
  readonly flags: readonly HitFlag[];
  /** The followers that stand against it, in the order they meet it, for the orders shown. */
  readonly guards: readonly number[];
  /** Whom its Beckon pulls in its way, whatever the orders shown have that one do; null for nobody. */
  readonly pulls: number | null;
};

/** A kin's strike that nobody guards and that goes for her biggest: whose, on whom, and the toughness it takes for good. */
export type BiteView = { readonly foe: number; readonly follower: number; readonly n: number };
/** Whom one of his pack goes for, for the orders shown, where it goes by blood (`OwnRule` `blood`): Maren, and the hunter himself for so much health, or null. Neither: it circles. */
export type PackView = { readonly foe: number; readonly her: boolean; readonly him: number | null };
/**
 * A foe that shows Eat, for the orders shown: how much it will get (0: nothing will be left for it), and what it will
 * then be. A kin's `body` is its body after; a hunter has none, and `growth` is what each of its strikes has gained in all, `gives` by this meal.
 * `kept`: Blot keeps it from food that is there.
 */
export type EatView = { readonly foe: number; readonly name: string; readonly n: number; readonly body: Body | null; readonly growth: number; readonly gives: number; readonly kept: boolean };

/** A card he took out of her hand, and what it cost as he did. */
export type LootView = { readonly card: number; readonly kind: string; readonly name: string; readonly tier: number };
/** The card he takes as his turn begins; `card` null for one that is only drawn by then. */
export type StealView = { readonly card: number | null };
/** One of hers in Auntie Glim's mouth, by its id, with whoever is aboard it counted in. `stays`: it was there before the fight, and does not come out with the others. */
export type MouthView = { readonly id: number; readonly kind: string; readonly name: string; readonly body: Body; readonly stays: boolean };

/** A creature the hunter eats, by its own rule, and the power that gives each strike of its that turn. */
export type MealView = { readonly who: { readonly f: number } | { readonly e: number }; readonly n: number };

/** A card of her hand, beside what core shows of it. */
export type HandView = {
  readonly card: number;
  readonly name: string;
  /** Null for a Silt: nothing plays it, and it goes into the ink like any other card. */
  readonly kind: CardKind | null;
  /** What it costs now, as printed, and what keepsakes have taken off; null for a source, which is laid, and for a Silt. */
  readonly cost: { readonly now: ManaCost; readonly printed: ManaCost; readonly by: readonly Cheaper[] } | null;
  /** How many food it would take now, whole, or young where the whole one cannot be paid for: what her mana leaves of the cost (Paid in Fish). */
  readonly takes: number;
  /** A follower's body as it would join now, with all it has grown off the floor and what its own words give it there, and as printed; null for any other card. */
  readonly body: { readonly now: Body; readonly printed: Body } | null;
  /** So much power and toughness each empty place on her floor gives where this stands (The Loneliest Whale); 0 for any other. */
  readonly rooms: number;
  /** Of a card that crosses out the hunter's own rule (Says Who?), what that comes to now: it stops it, or why there is nothing to stop; null for any other. */
  readonly hushes: Hush | null;
  /** Cast young: for this much mana, and then it needs this much food. Null too where the whole one costs no more. */
  readonly young: { readonly cost: number; readonly food: number; readonly joins: JoinDeed | null } | null;
  /** Of a card that says "your biggest follower", who that is now, and after it who it would be with that one gone, and so on; nobody for any other card. */
  readonly biggest: readonly number[];
  /** A guest: the followers it could go aboard now, and those that carry all the guests they can. */
  readonly aboard: readonly number[];
  readonly full: readonly number[];
  readonly asks: Ask | null;
  readonly aims: Aims;
  /** It trades one of hers against the hunt (Trade Teeth): what each it names would have is seen before she chooses. */
  readonly trades: boolean;
  /** What it would do as an ink, by its colours; empty: she picks one. */
  readonly clouds: readonly Colour[];
  /** In the ink it counts as every card still missing (Cuttlefish), all in one colour (1) or each in its own (2); 0 for any other. */
  readonly fills: 0 | 1 | 2;
  /** On a full floor, those of hers one of whose places it must take: it is let go on that one. */
  readonly places: readonly number[];
  /** Who would sink to make room if she played it now, whole and young where she can do both, beside the one whose place it takes: followers, itself, or one that it brings; nobody while there is a place. */
  readonly room: readonly Room[];
  /** What it counts, as it stands now; none where its sentence says the number itself ("(3 now)", words.ts). */
  readonly counts: readonly CountNow[];
};

/** A trick that stays in one of her arms. */
export type KeptView = { readonly card: number; readonly kind: string; readonly name: string; readonly tier: number; readonly text: string; readonly counts: readonly CountNow[] };

/** A keepsake she holds. `spent`: what it does is done once a turn or once a fight, and has been. */
export type KeepsakeView = { readonly relic: string; readonly name: string; readonly text: string; readonly spent: boolean };

/** The fall's view, as `observe` returns it (plain JSON). */
/** A card of her draw pile under Carmine's ink. */
export type CoveredView = { readonly card: number; readonly kind: string; readonly name: string; readonly tier: number };
/** What becomes of one as the hunt's turn begins: `lacks` more damage to him would clear it, 0 for one that comes clear. */
export type BlindView = { readonly spent: Readonly<Record<Colour, number>>; readonly now: readonly Colour[]; readonly next: readonly Colour[] };
export type CoverView = { readonly card: number; readonly lacks: number };
export type FallView = {
  readonly followers: readonly FollowerView[];
  /** Places on her floor now, and all it has where no ring closes any (`hunter.own` says whose). */
  readonly floor: number;
  readonly places: number;
  /** The places her signs close, by their numbers; `old`: how many of them, the first, have hung since the fight before. */
  readonly closed: { readonly at: readonly number[]; readonly old: number };
  readonly hand: readonly HandView[];
  /** Her laid sources. `rested`: it has nothing to give now. One of two colours gives its mana as a cost takes it, and is unrested till then. */
  readonly sources: readonly { readonly card: number; readonly name: string; readonly colours: readonly Colour[]; readonly rested: boolean }[];
  /** Sources she may still lay this turn; none once it has ended. */
  readonly lays: number;
  /** How many her first turn lets her lay, and each after it. */
  readonly laysEach: { readonly first: number; readonly later: number };
  /** Her mana stones: how many, their colours once chosen, and whether they wait to be, before anything else. */
  readonly stones: { readonly n: number; readonly colours: readonly Colour[] | null; readonly wait: boolean };
  readonly mana: ManaPool;
  /** The mana she may spend now. */
  readonly manaNow: number;
  /** The food a keepsake of hers turned into mana as this turn started, and its name; null where none did. */
  readonly foodMana: { readonly n: number; readonly by: string } | null;
  /** Food as money (Paid in Fish): how much of a cost each food pays, 0 where none does, and what is left this turn of one that was worth more than was asked. */
  readonly foodPays: { readonly each: number; readonly change: number };
  /** Whether her sources skip this turn; and the mana she starts the next with where they skip that one, or null (King Tide). */
  readonly dry: { readonly now: boolean; readonly next: number | null };
  /** Her ink: how many cards this one takes, or, once it is done, the next; how many the one after that will; whether it is done this turn, the inks of this fight, how often each card does its own, what a card of each colour does in it, and the number of that: the part of a strike it leaves, the ghost's body, what a kin takes or, where none stands, the hunter. */
  readonly ink: { readonly takes: number; readonly next: number; readonly done: boolean; readonly inks: number; readonly times: number; readonly does: Readonly<Record<Colour, string>>; readonly gives: Readonly<Record<Colour, string>>; /** The number of what it does to the small ones, and of what to the hunter: for a colour that does a thing to each, while small ones are there. */ readonly parts: Readonly<Partial<Record<Colour, { readonly small: string; readonly hunter: string }>>> };
  readonly kept: readonly KeptView[];
  /** Every trick in her hand costs nothing now, and only the next she plays will have. */
  readonly nextFree: NextFree;
  /** Cards set aside, and the turn each is played. */
  readonly aside: readonly { readonly card: number; readonly name: string; readonly turn: number }[];
  readonly fall: number;
  /** How many of Maren's own arms are off her and fight for themselves (It Grows Back). */
  readonly armsOff: number;
  /** Food her side dropped this turn. */
  readonly putDown: number;
  /** Food in the fall that a keepsake of hers will Vent as her turn ends (Ship's Stove). */
  readonly simmers: number;
  /** Strikes at Maren that will miss. */
  readonly misses: number;
  /** How often the next trick she plays happens: 1, or more for a card or a keepsake that says so (Same Again). */
  readonly tricks: number;
  readonly handLimit: number;
  /** The limit before this one, on the one turn it changes; null on any other. */
  readonly limitWas: number | null;
  readonly hunter: HunterView | null;
  /** The kin standing, in the board's order. */
  readonly kin: readonly KinView[];
  /** What each foe has grown, by uid. */
  readonly grown: Readonly<Record<string, number>>;
  /** The kin still to come, by the turn they come on. `every`: one that comes every turn, of which the next few are here. */
  readonly arrivals: readonly { readonly turn: number; readonly kin: readonly string[]; readonly every?: true }[];
  readonly strikes: readonly StrikeView[];
  readonly blocks: readonly KinBlock[];
  /** The keepsake for which nothing blocks those told to strike, by name; null where kin may. */
  readonly unblocked: string | null;
  readonly eats: readonly EatView[];
  /** What is left of the food once the hunt's turn is over, for the orders shown; null where no foe shows Eat. */
  readonly fallAfter: number | null;
  /** The mana that then waits for her next turn, beside what her sources and stones give; null where the turn cannot end now. */
  readonly manaNext: ManaAhead | null;
  /** The first of hers told to strike may guard as well (Glass Eye). */
  readonly firstGuards: boolean;
  /** What the hunt's strikes come to by then, for the orders shown, a dark hunter's left out, all of it also where she has less health, and what she heals by then; null once her turn is over. */
  readonly reaches: number | null;
  readonly heals: number | null;
  /** How the fight ends of the orders shown, what the dark hides left out; null where it goes on. */
  readonly ends: "victory" | "loss" | null;
  /** What her followers' Sting will take as her next turn starts, for the orders shown, and who sinks of it. */
  readonly stings: readonly StingAhead[];
  /** What the orders shown make of the hunter's rule by the end of its turn, whom of hers it swallows, lets go and stuns, and who sinks and joins its kin (`EndView`). */
  readonly ownAfter: OwnView | null;
  /** What it counts as its turn begins, food or followers, where its strikes are as much stronger (`EndView`). */
  readonly counted: number | null;
  /** Whose strikes do not find the hunter, or do not reach it, for the orders shown. */
  readonly unfound: readonly number[];
  readonly swallows: readonly number[];
  readonly frees: readonly number[];
  readonly stuns: readonly number[];
  readonly crosses: readonly number[];
  readonly bitten: readonly BiteView[];
  readonly pack: readonly PackView[];
  /** Who is in the hunter's mouth, in the order they went in; and, for the orders shown, who goes in, and what it eats (`EndView`). */
  readonly mouth: readonly MouthView[];
  readonly enters: readonly number[];
  readonly meals: readonly MealView[];
  /** The cards of her draw pile under his ink, the next to be drawn first; for the orders shown, what becomes of each (`EndView`); and those it has taken in this fight. */
  readonly covered: readonly CoveredView[];
  readonly covers: readonly CoverView[];
  readonly inked: readonly CoveredView[];
  /** Against a hunter that blinds her to the colour she spends most on: what she has spent on each this turn, which give her no mana in this one, and which would give none in the next if this one ended now. Null in any other hunt. */
  readonly blind: BlindView | null;
  /** The cards of hers he has, in the order he took them; and, for the orders shown, which he takes (`EndView`). */
  readonly loot: readonly LootView[];
  readonly steals: StealView | null;
  /** Who sinks by then because the floor is full, and the names of those of hers in all these that do not stand yet. */
  readonly crowded: readonly number[];
  /** Whom the hunter's ring leaves no place as her next turn starts, for the orders shown. */
  readonly ringed: readonly number[];
  readonly names: Readonly<Record<string, string>>;
  /** The payload the game proposes for this turn's end, while it is her turn; null after. */
  readonly proposed: string | null;
  /** Her keepsakes and what each does: the page tells it where it draws them, the text game here. */
  readonly keepsakes: readonly KeepsakeView[];
  /** Kit pieces waiting for a place on a full floor, by name. */
  readonly kitWaiting: readonly string[];
  /** The fight's deeds: each pays that much catch more if it is still so as she wins, and whether it is now (run.ts `deedDone`). */
  readonly deeds: readonly { readonly deed: FightDeed; readonly says: string; readonly pays: number; readonly now: boolean }[];
  /** While she looks at the top of her deck: where the cards she does not take go. */
  readonly look: { readonly letGo: "bottom" | "spent" } | null;
};

// ---- reading it -------------------------------------------------------------------------------------------------------------

/** The orders the screen shows: the game's proposal while it is her turn, else the orders the round took. */
function shownOrders(es: EncSim, s: FallState): { readonly proposed: string | null; readonly orders: readonly Order[]; readonly light?: readonly StrikeRef[] | undefined } {
  if (es.enc.outcome !== null || es.enc.phase !== "player") return { proposed: null, orders: s.orders };
  const proposed = fallEndTurn.menu(es)[0] ?? null;
  const p = proposed === null ? null : parsePayload(proposed);
  return p === null || "refused" in p ? { proposed, orders: [] } : { proposed, orders: p.orders, light: p.light };
}

/**
 * A foe's intent in words, as things stand: with nobody of hers told anything, as the page opens on it. Regression (Man o' War, 2026-12-26): it was told
 * as the first proposal would leave it, so a sail with 11 health left "does nothing to you this turn", and whoever gave other orders was struck by it.
 */
export const fallIntentText = (es: EncSim, s: FallState, enemy: EnemyUid): string | null => turnText(es, s, enemy, es.enc.outcome === null && es.enc.phase === "player" ? [] : s.orders);

const nowOf = (es: EncSim, s: FallState, counts: readonly Count[], card: number | null, follower: Follower | null): CountNow[] =>
  counts.map((c) => ({ says: c.says, n: c.read(es, s, { card, follower }) }));

/** Lines a creature on the floor has already had: they count nothing while it stands. */
const AS_IT_CAME: ReadonlySet<string> = new Set(["joins", "cast", "laid"]);

function creature(es: EncSim, s: FallState, f: Follower): Creature {
  const { game } = es;
  const fc = cardOf(game, idOf(f.key) as never);
  const face = fc === null || f.young !== null ? null : faceAt(fc, f.tier);
  return {
    id: f.id,
    kind: f.key,
    name: creatureName(game, f.key, f.tier),
    card: f.card,
    tier: f.tier,
    text: face?.text ?? "",
    young: foodNeeded(es, s, f),
    counts: face === null ? [] : nowOf(es, s, countsRead(game, face.rule, (when) => !AS_IT_CAME.has(when)), f.card, f),
    holds: [
      ...swallowed(es, s, f).map((k) => `${enemyDef(game.content, k.enemy).name} ${bodyWord({ power: k.power + k.growth, toughness: k.toughness + k.growth })}`),
      ...f.held.map((uid) => cardNamed(es, uid)),
    ],
  };
}

function shoalBy(es: EncSim, s: FallState, f: Follower): string | null {
  if ([f, ...f.guests].some((x) => wordsNow(es, x).keywords.has("shoal"))) return null;
  const from = allMine(s).find((x) => ownStatic(es, s, x, "all_shoal") > 0);
  if (from !== undefined) return from === f || f.guests.includes(from) ? null : creatureName(es.game, from.key, from.tier);
  const by = biggest(es, s) === f ? keepsakeOf(es, s, "big_shoal") : undefined;
  return by === undefined ? null : es.game.content.relics[relicId(idOf(by.key))]!.name;
}

const NO_AIMS: Aims = { foes: [], followers: [], cards: [], sources: [], places: [] };

/**
 * What an ask may name now, one at a time, by the module's own refusal of each. `legal` is asked of a foe aimed at, or of
 * a thing named; where she must name two (One Body), of it with any other beside it.
 */
function aimsOf(es: EncSim, s: FallState, ask: Ask | undefined, legal: (target: number | null, things: readonly Thing[]) => boolean): Aims {
  if (ask === undefined) return NO_AIMS;
  const one = (t: Thing["t"], ids: readonly number[]): number[] => ids.filter((id) => (ask.least > 1 ? ids.some((other) => other !== id && legal(null, [{ t, id }, { t, id: other }])) : legal(null, [{ t, id }])));
  const foes = (): number[] => es.enc.enemies.map((e) => Number(e.uid)).filter((uid) => legal(uid, []));
  const mine = (): number[] => one("f", s.followers.flatMap((f) => [f, ...f.guests]).map((f) => f.id));
  switch (ask.of) {
    case "foe":
    case "kin":
      return { ...NO_AIMS, foes: foes() };
    case "mine":
      return { ...NO_AIMS, followers: mine() };
    case "any":
      return { ...NO_AIMS, foes: foes(), followers: mine() };
    case "spent":
      return { ...NO_AIMS, cards: one("c", es.enc.piles.discard.map(Number)) };
    case "hand":
      return { ...NO_AIMS, cards: one("c", es.enc.piles.hand.map((h) => Number(h.uid))) };
    case "sources":
      return { ...NO_AIMS, sources: one("s", s.sources.map((x) => x.card)) };
    case "home":
      return { ...NO_AIMS, cards: one("c", homeOf(es, s)) };
    case "place":
      return { ...NO_AIMS, places: one("p", Array.from({ length: fallTuning(es.game).floor }, (_, i) => i + 1)) };
  }
}

/** Its Act, where its card has one. */
function actView(es: EncSim, s: FallState, f: Follower): ActView | null {
  const fc = cardOf(es.game, idOf(f.key) as never);
  if (fc === null || f.young !== null) return null;
  const face = faceAt(fc, f.tier);
  if (!face.rule.some((l) => l.startsWith("act"))) return null;
  const problem = (target: number | null, things: readonly Thing[]): string | null => fallActs.problem(es, s, actText({ act: "act", follower: f.id, target, things }));
  const asks = face.actAsk;
  const aims = aimsOf(es, s, asks, (target, things) => problem(target, things) === null);
  const plain = problem(null, []);
  const can = plain === null || Object.values(aims).some((x) => x.length > 0);
  return { does: actWord(face), can, why: can ? null : plain, asks: asks ?? null, aims };
}

/** Its Rise, where it has the word and a card to go up as; where every follower has the word, one with no card says why it cannot. */
function riseView(es: EncSim, s: FallState, f: Follower): RiseView | null {
  if (f.card === null) return s.kept.length > 0 && keptStatic(es, s, "nightrise") > 0 ? { can: false, why: "it was never a card, so it cannot go to your hand", costs: 0 } : null;
  if (!has(es, s, f, "rise")) return null;
  const why = riseProblem(es, s, f.id);
  const up = why === null ? ahead(es.game, es.state, { t: "mech", id: FALL, payload: actText({ act: "rise", follower: f.id }) }) : null;
  if (up === null || up.after.screen.screen !== "encounter") return { can: why === null, why, costs: Math.max(0, wholeCost(costNow(es, s, f.card)) - eachRise(es, s)) };
  const then = encSim({ game: es.game, state: up.after, log: es.log });
  return { can: true, why, costs: wholeCost(costNow(then, fallOf(then)!, f.card)) };
}

const KEYWORDS: readonly KeywordName[] = ["shoal", "through", "quick", "rise", "guest"];

function followerNumbers(es: EncSim, s: FallState, f: Follower): FollowerNumbers {
  const sword = swordOf(s);
  const fc = cardOf(es.game, idOf(f.key) as never);
  const body = f.young === null ? (fc === null ? undefined : faceAt(fc, f.tier).body) : undefined;
  const printed: Body = body ?? { power: f.power, toughness: f.toughness };
  const now: Body = { power: powerOf(es, s, f), toughness: toughnessOf(es, s, f) };
  return {
    printed,
    now,
    plate: plateOf(printed, now, f.damage),
    growth: f.growth,
    sword: sword !== null && sword.f === f.id ? sword.n : 0,
    pump: { power: f.pump.power + s.floorPump.power, toughness: f.pump.toughness + s.floorPump.toughness },
    damage: f.damage,
    holes: f.holes ?? 0,
    slimed: f.slimed === true,
    stung: f.stung,
    strikes: strikesOf(es, s, f),
    young: foodNeeded(es, s, f),
  };
}

function followerView(es: EncSim, s: FallState, f: Follower, i: number, perRow: number, orders: readonly Order[]): FollowerView {
  const o = orders.find((x) => x.follower === f.id);
  return {
    ...creature(es, s, f),
    ...followerNumbers(es, s, f),
    keywords: KEYWORDS.filter((kw) => has(es, s, f, kw)),
    shoalBy: shoalBy(es, s, f),
    rooms: f.young !== null ? 0 : roomsOf(es, f.key, f.tier),
    gulp: gulpOf(es, s, f),
    isNew: f.isNew,
    tapped: f.tapped,
    kept: f.kept === true,
    ready: ready(es, s, f),
    both: ready(es, s, f) && canStillGuard(es, s, f),
    last: lastTurn(es, s, f),
    eats: !eatsNothing(es, s, f),
    act: actView(es, s, f),
    rise: riseView(es, s, f),
    guests: f.guests.map((g) => ({ ...creature(es, s, g), body: { power: g.power + g.growth, toughness: g.toughness + g.growth } })),
    lent: lentOf(es, s, f),
    order: o?.kind ?? null,
    guards: o?.guards ?? null,
    row: i < perRow ? 0 : 1,
    place: i % perRow,
  };
}

function kinNumbers(es: EncSim, s: FallState, e: EnemyState): KinNumbers {
  const mine = foeRead(s, e.uid);
  const printed: Body = { power: foeOf(es.game, e.enemy)?.power ?? 0, toughness: enemyDef(es.game.content, e.enemy).hp };
  // A kin's toughness is its most health and the damage on it what is gone of it.
  const now: Body = { power: kinPower(es, s, e), toughness: e.maxHp };
  const damage = e.maxHp - e.hp;
  return { printed, now, plate: plateOf(printed, now, damage), growth: mine.growth, damage, stung: mine.stung, dazzled: mine.dazzled > 0 };
}

/** The kin standing as the screen draws them, each with the block it makes among these. */
export function kinViews(es: EncSim, s: FallState, blocks: readonly KinBlock[]): readonly KinView[] {
  return es.enc.enemies
    .filter((e) => isKin(es, e))
    .map((e): KinView => {
      const uid = Number(e.uid);
      const foe = foeOf(es.game, e.enemy);
      const mine = foeRead(s, e.uid);
      const b = blocks.find((x) => x.kin === uid);
      return {
        uid,
        name: enemyDef(es.game.content, e.enemy).name,
        ...kinNumbers(es, s, e),
        tapped: mine.tapped,
        canBlock: canBlock(s, e),
        saves: throwsItself(es, s, e),
        shell: foe?.shell ?? 0,
        threads: foe?.threads ?? 0,
        blocks: b === undefined ? null : { striker: b.striker, why: b.why },
        was: mine.was ?? null,
      };
    });
}

function hunterView(es: EncSim, s: FallState): HunterView | null {
  const uid = theHunter(es);
  const e = uid === null ? null : enemyByUid(es, uid);
  if (uid === null || e === null) return null;
  const foe = foeOf(es.game, e.enemy);
  const mine = foeRead(s, uid);
  const second = secondOf(es, s, e);
  const { turn } = es.enc;
  const own = ownShown(es, s);
  const frenzies = foe === null ? Infinity : frenziesFrom(s, foe);
  return {
    uid: Number(uid),
    name: enemyDef(es.game.content, e.enemy).name,
    growth: mine.growth,
    stung: mine.stung,
    dazzled: mine.dazzled,
    stage: foe === null ? 2 : stageNow(s, foe, turn),
    // One whose rule has turned its fight before turn 2 never hunts first.
    stages: [{ stage: 1 as const, from: 1 }, { stage: 2 as const, from: foe === null ? 2 : huntsFrom(s, foe) }, { stage: 3 as const, from: frenzies }].filter((x, i, all) => Number.isFinite(x.from) && (all[i + 1] === undefined || x.from < all[i + 1]!.from)),
    frenzyGrows: Number.isFinite(frenzies) ? (foe?.stages?.grow ?? 0) : 0,
    growsNext: foe === null ? 0 : growsNow(s, foe, es.enc.turn + 1),
    sooner: foe?.turned?.frenzy === true && own?.turned === null && turn < frenzies,
    second: second === null ? null : { ...second, now: risesAt(es, s, uid, second) },
    body: ownParts(es, s) ? { power: shownStrikes(es).find((x) => x.foe === uid)?.amount ?? 0, left: bodyOf(es, s) } : null,
    dark: fallIntentHidden(es, s, uid),
    own,
  };
}

/** Of one that comes every turn, how many are seen to wait. */
const EVERY_SHOWN = 3;
/** The kin the case still has to come, after this turn; once the hunt has turned only those that this brings, and none as her next turn starts where Blot keeps them away. */
function arrivalsOf(es: EncSim, s: FallState): FallView["arrivals"] {
  const name = (k: string): string => enemyDef(es.game.content, idOf(k) as never).name;
  const brings = ownBrings(es, s);
  if (s.flags[TURNED] !== undefined) return brings === null ? [] : [{ turn: brings.turn, kin: brings.kin.map(name) }];
  const { arrivals = {}, every } = caseOf(es.game, es.enc.caseId);
  const back = ownBack(es, s);
  const soonest = es.enc.turn + (blotted(es, s) ? 2 : 1);
  const next = every === undefined ? 0 : Math.max(every.from, soonest);
  return [
    ...Object.entries(arrivals).map(([turn, kin]) => ({ turn: Number(turn), kin: kin.map(name) })),
    ...(back === null ? [] : [{ turn: back.turn, kin: [name(back.kin)] }]),
    ...(every === undefined ? [] : Array.from({ length: EVERY_SHOWN }, (_, i) => ({ turn: next + i, kin: [name(every.kin)], every: true as const }))),
  ]
    .filter((x) => x.turn >= soonest)
    .sort((a, b) => a.turn - b.turn);
}

/**
 * The body a card would come to have, grown off the floor by `grown`. Where one more beside it makes it another, it is read
 * off the floor its own joining leaves. Regression (played, 2026-12-24): with the practised Loneliest Whale out, a Krill
 * said 5/5 in the hand and came as 3/3, for its fry took a place too.
 */
function bodyComing(es: EncSim, s: FallState, uid: CardUid, printed: Body, grown: number): Body {
  const { card, tier } = es.run.deck[uid]!;
  const [size, on] = [{ power: printed.power + grown, toughness: printed.toughness + grown }, (at: EncSim, st: FallState, beside = 0): Body => bodyToJoin(at, st, card, tier, size, beside)];
  const [now, crowded] = [on(es, s), on(es, s, 1)];
  if (now.power === crowded.power && now.toughness === crowded.toughness) return now;
  const played = ahead(es.game, es.state, { t: "play", card: uid, target: null });
  if (played === null || played.after.screen.screen !== "encounter") return now;
  const then = encSim({ game: es.game, state: played.after, log: es.log });
  const there = fallOf(then)!;
  return there.followers.some((f) => f.card === Number(uid)) ? on(then, { ...there, followers: there.followers.filter((f) => f.card !== Number(uid)) }) : now;
}

function handView(es: EncSim, s: FallState, uid: CardUid): HandView | null {
  const { game } = es;
  const inst = es.run.deck[uid];
  if (inst === undefined) return null;
  const name = cardNamed(es, Number(uid));
  const fc = cardOf(game, inst.card);
  if (fc === null) return { card: Number(uid), name, kind: null, cost: null, takes: 0, body: null, rooms: 0, hushes: null, young: null, biggest: [], aboard: [], full: [], asks: null, aims: NO_AIMS, trades: false, clouds: cloudsOf(es, uid), fills: 0, places: [], room: [], counts: [] };
  const face = faceAt(fc, inst.tier);
  const need = face.keywords.find((k) => k.kw === "young");
  const legal = (way: Parameters<typeof howText>[0]["way"]) => (target: number | null, things: readonly Thing[]): boolean =>
    fallPlays.problem(es, s, uid, { target: target as EnemyUid | null, how: howText({ way, things, ...(wantsPlace(es, s, uid, fc, way) ? { place: s.followers[0]!.id } : {}) }) }) === null;
  const guest = face.keywords.some((k) => k.kw === "guest");
  const printed = face.body ?? null;
  return {
    card: Number(uid),
    name,
    kind: fc.kind,
    cost: fc.kind === "source" ? null : { now: costNow(es, s, uid), printed: face.cost, by: cheaperBy(es, s, uid) },
    takes: fc.kind === "source" || foodPays(es, s) === 0 ? 0 : foodFor(es, s, costNow(es, s, uid, need !== undefined && payProblem(es, s, costNow(es, s, uid)) !== null)),
    body: printed === null ? null : { now: bodyComing(es, s, uid, printed, grownBefore(es.run, s, uid)), printed },
    rooms: roomsOf(es, inst.card, inst.tier),
    hushes: hushOf(es, s, face.rule),
    young: need === undefined || !("n" in need) || !youngAsked(es, s, uid, fc, face) ? null : { cost: fallTuning(game).young, food: foodToGrow(es, s, inst.card, inst.tier), joins: joinDeed(es, inst.card, inst.tier) },
    biggest: biggestOf(es, s, face.rule),
    aboard: guest ? s.followers.map((f) => f.id).filter((host) => legal({ way: "guest", host })(null, [])) : [],
    full: guest ? s.followers.filter((f) => f.guests.length >= guestsMost(es, s, f)).map((f) => f.id) : [],
    asks: face.ask ?? null,
    aims: aimsOf(es, s, face.ask, legal({ way: "whole" })),
    trades: face.rule.some((line) => line.includes("trade(")),
    clouds: cloudsOf(es, uid),
    fills: fillsInk(es, s, Number(uid)),
    places: wantsPlace(es, s, uid, fc, { way: "whole" }) || (need !== undefined && wantsPlace(es, s, uid, fc, { way: "young" })) ? s.followers.map((f) => f.id) : [],
    room: roomFor(es, s, uid),
    counts: countSaid(face.text) !== null ? [] : nowOf(es, s, countsRead(game, face.rule), Number(uid), null),
  };
}

/** What a keepsake's standing word is spent by, for each that holds for the first of something alone. */
const FIRSTS: Readonly<Record<string, (s: FallState) => boolean>> = {
  first_less: (s) => s.flags[CAST.follower] !== undefined,
  first_rise: (s) => s.flags[CAST.follower] !== undefined,
  first_thrice: (s) => s.flags[CAST.follower] !== undefined,
  firsttrick_free: (s) => s.flags[CAST.trick] !== undefined,
  trick_less: (s) => s.ledger.turn.tricks > 0,
  colour_less: (s) => uncast(s).length === 0,
  twin: (s) => s.flags[TWIN] !== undefined,
  firststriker: (s) => s.flags[FIRST] === LANDED,
  sails: (s) => Object.keys(s.flags).some((k) => k.startsWith(SAILS)),
};
/** Standing words that only the bot reads (content/keepsakes.ts). */
const BOT_ONLY: ReadonlySet<string> = new Set(["dazzles_kin", "guards_bite", "coils", "rejoins", "refills", "spurs", "burns", "heirs"]);
/** Whether a keepsake does nothing more this turn: each thing it does is done once a turn or once a fight, and has been. */
function keepsakeSpent(es: EncSim, s: FallState, id: string): boolean {
  const w = keepsakeWords(es.game, es.run).find((x) => x.key === id);
  if (w === undefined) return false;
  const gone = [
    ...Object.keys(w.statics ?? {}).filter((name) => !BOT_ONLY.has(name)).map((name) => FIRSTS[name]?.(s) ?? false),
    // The Torn Sail's line keeps its own count, for a fry that sinks first is not the first card.
    ...Object.values(w.on).flat().filter((l) => !l.calls.has("sail")).map((l) => (l.once === "once" ? (s.ledger.used[`${l.id}@${bearerId(s, null)}`] ?? 0) > 0 : l.once === "oncefight" && s.ledger.spent.includes(`${l.id}@${bearerId(s, null)}`))),
  ];
  return gone.length > 0 && gone.every(Boolean);
}

/** Whether a foe shows Eat this turn, or eats every turn by its own rule. */
const showsEat = (es: EncSim, e: EnemyState): boolean => {
  if (!isKin(es, e) && ownFeeds(es, fallOf(es)!)) return true;
  if (e.intent === null || e.intent.hesitate || (isKin(es, e) && foeRead(fallOf(es)!, e.uid).dazzled > 0)) return false;
  const act = enemyDef(es.game.content, e.enemy).pattern.actions.find((a) => a.id === e.intent!.action);
  return act !== undefined && act.effect.some((op) => op.op === "mech" && op.ev === "eat");
};

/**
 * What an end of the turn comes to: who will eat, what is left of the food, what Maren loses by then (`bait`: the food that brings her as her next turn starts; `mana`: what she then has beside what her sources and stones give), and whom of hers a Sting
 * still waits for. `own`: the hunter's rule as it stands then, or null where it has none or is gone. `swallows`: whom of hers it
 * swallows; `frees`: whom it lets go of those it had swallowed; `stuns`: whom its tail stuns. `crosses`: who sinks and is one of its kin after that. `bitten`: whom a kin bites with nobody in its way. `pack`: whom each of his pack goes for, by who has bled. `arrivals`: the kin still to come then. `enters`: who goes into its mouth. `meals`: what it eats by its
 * own rule, hers and its kin, one after another. `covers`: what becomes of each card under his ink, none of them on a turn it lets them all be. `counted`: the food or the followers it counts as its turn begins, by which its
 * strikes are stronger, or null. `met`: who meets which strike. `unfound`: whose strikes do not find it. `crowded`: who sinks to make room. `names`: what those of hers are called who do
 * not stand yet, or come back as another. `steals`: which card he takes out of her hand. A hunt that turns by then has `own.turned`.
 */
export type EndView = {
  readonly eats: readonly EatView[]; readonly left: number; readonly reaches: number; readonly heals: number; readonly bait: BaitView; readonly mana: ManaAhead; readonly ends: "victory" | "loss" | null; readonly stings: readonly StingAhead[];
  readonly own: OwnView | null; readonly counted: number | null; readonly met: readonly { readonly follower: number; readonly ref: StrikeRef }[]; readonly unfound: readonly number[]; readonly swallows: readonly number[]; readonly frees: readonly number[]; readonly stuns: readonly number[]; readonly crosses: readonly number[]; readonly bitten: readonly BiteView[]; readonly pack: readonly PackView[]; readonly arrivals: FallView["arrivals"]; readonly enters: readonly number[]; readonly meals: readonly MealView[]; readonly steals: StealView | null; readonly covers: readonly CoverView[];
  readonly crowded: readonly number[]; /** Whom the hunter's ring leaves no place as her next turn starts. */ readonly ringed: readonly number[]; readonly names: Readonly<Record<string, string>>;
};

/**
 * What comes of it if she ends the turn on this payload: read off the turn run ahead, so what her own side eats, drops
 * and sinks before the hunt's turn is in it. The screen asks it for the orders being set.
 */
export function endAhead(es: EncSim, payload: string): EndView | null {
  const a = ahead(es.game, es.state, { t: "endTurn", payload });
  return a === null ? null : endOf(es, a);
}
/** The same, read off an END TURN already run ahead. */
export function endOf(es: EncSim, a: Ahead<GameState>): EndView | null {
  if (a.after.screen.screen !== "encounter") return null;
  const then: EncSim = { ...es, state: a.after, run: a.after.run, enc: a.after.screen.enc };
  const after = fallOf(then);
  if (after === null) return null;
  const eats = es.enc.enemies.filter((e) => showsEat(es, e)).flatMap((e): EatView[] => {
    const left = enemyByUid(then, e.uid);
    const n = a.told.reduce((sum, t) => sum + (t.ev === FALL_EV.huntEats && t.who !== undefined && "e" in t.who && t.who.e === Number(e.uid) ? t.n : 0), 0);
    // One that sinks before its turn, or of a hunt already won, eats nothing; the last meal of one that then swims away is said.
    if (n === 0 && (left === null || then.enc.outcome !== null)) return [];
    return [{ foe: Number(e.uid), name: enemyDef(es.game.content, e.enemy).name, n, body: left !== null && isKin(then, left) ? { power: kinPower(then, after, left), toughness: left.maxHp } : null, growth: after.foes[String(e.uid)]?.growth ?? 0, gives: mealGives(foeOf(es.game, e.enemy)?.own, n), kept: a.told.some((t) => t.ev === FALL_EV.noEats && t.who !== undefined && "e" in t.who && t.who.e === Number(e.uid)) }];
  });
  const hers = (who: Who | undefined): readonly number[] => (who !== undefined && "f" in who ? [who.f] : []);
  const sum = (ev: string, told = a.told): number => told.reduce((n, t) => n + (t.ev === ev ? t.n : 0), 0);
  const known = new Set((fallOf(es)?.followers ?? []).flatMap((f) => [f, ...f.guests]).map((f) => f.id));
  const held = new Set<number>(es.enc.piles.hand.map((h) => h.uid));
  const names = [
    ...a.told.flatMap((t) => (t.who !== undefined && "f" in t.who && t.was !== undefined ? [[t.who.f, t.was] as const] : [])),
    ...[...after.followers, ...(after.mouth ?? [])].flatMap((f) => [f, ...f.guests]).map((f) => [f.id, f] as const),
  ];
  return {
    crowded: a.told.flatMap((t) => (t.ev === FALL_EV.room ? hers(t.who) : [])),
    ringed: a.ring?.sinks ?? [],
    names: Object.fromEntries(names.filter(([id]) => !known.has(id)).map(([id, it]) => [id, creatureName(es.game, it.key, it.tier)])),
    eats, left: after.fall, reaches: sum(FALL_EV.reaches, (a.whole ?? a).told), heals: sum(FALL_EV.heals), bait: { each: baitOf(es, after), comes: a.drops }, mana: a.mana, ends: then.enc.outcome, stings: a.stings, own: ownShown(then, after),
    counted: a.told.find((t) => t.ev === FALL_EV.smells || t.ev === FALL_EV.crowds)?.n ?? null,
    met: (a.whole ?? a).told.flatMap((t) => (t.ev === FALL_EV.guard && t.strike !== undefined ? hers(t.who).map((follower) => ({ follower, ref: t.strike!.ref })) : [])),
    unfound: [...new Set(a.told.flatMap((t) => (t.ev === FALL_EV.unfound ? hers(t.who) : [])))],
    swallows: a.told.flatMap((t) => (t.ev === FALL_EV.swallowed ? hers(t.who) : [])),
    frees: a.told.flatMap((t) => (t.ev === FALL_EV.frees ? hers(t.who) : [])),
    stuns: a.told.flatMap((t) => (t.ev === FALL_EV.stuns ? hers(t.who) : [])),
    crosses: a.told.flatMap((t) => (t.ev === FALL_EV.arrives ? hers(t.foe) : [])),
    bitten: a.told.flatMap((t) => (t.ev === FALL_EV.bitten && t.who !== undefined && "f" in t.who && t.foe !== undefined && "e" in t.foe ? [{ foe: t.foe.e, follower: t.who.f, n: t.n }] : [])),
    pack: ownShown(es, fallOf(es)!)?.bled == null ? [] : packOf(a.told),
    arrivals: arrivalsOf(then, after),
    enters: a.told.flatMap((t) => (t.ev === FALL_EV.mouth ? hers(t.who) : [])),
    covers: a.told.flatMap((t) => ((t.ev === FALL_EV.covers || t.ev === FALL_EV.clears) && t.who !== undefined && "c" in t.who ? [{ card: t.who.c, lacks: t.n }] : [])),
    meals: a.told.flatMap((t) => (t.ev === FALL_EV.meal && t.who !== undefined && !("c" in t.who) ? [{ who: t.who, n: t.n }] : [])),
    steals: a.told.flatMap((t): StealView[] => (t.ev === FALL_EV.steals && t.who !== undefined && "c" in t.who ? [{ card: held.has(t.who.c) ? t.who.c : null }] : []))[0] ?? null,
  };
}

/** Whom each of his pack goes for: read off what became of its strike. None in a hunt whose kin go for her whatever comes. */
function packOf(told: readonly Told[]): readonly PackView[] {
  const goes = new Map<number, { her: boolean; him: number | null }>();
  for (const t of told) {
    if (typeof t.strike?.ref !== "number") continue;
    const at = goes.get(t.strike.ref) ?? { her: false, him: null };
    if (t.ev === FALL_EV.blood) at.him = t.n;
    else if (t.ev !== FALL_EV.circles) at.her = true;
    goes.set(t.strike.ref, at);
  }
  return [...goes].map(([foe, at]) => ({ foe, ...at }));
}

function foodManaOf(es: EncSim, s: FallState): FallView["foodMana"] {
  const n = s.flags[FOOD_MANA] ?? 0, by = keepsakeOf(es, s, "burns");
  return n === 0 || by === undefined ? null : { n, by: es.game.content.relics[relicId(idOf(by.key))]?.name ?? by.key };
}

/** Her sources, how many more she may lay, and what she may spend. */
const purseOf = (es: EncSim, s: FallState): Pick<FallView, "sources" | "lays" | "mana" | "manaNow" | "foodPays" | "blind" | "dry"> => ({
  // One of two colours that she is blind to one of has given the other, as a source of that alone does.
  sources: s.sources.map((x) => ({ card: x.card, name: cardNamed(es, x.card), colours: [...x.colours], rested: x.rested && !(x.colours.length === 2 && x.colours.filter((c) => blindTo(es, s, c)).length === 1) })),
  lays: laysNow(s),
  mana: { ...s.mana },
  manaNow: manaNow(s),
  foodPays: { each: foodPays(es, s), change: change(s) },
  dry: dryness(es, s),
  // From the flash on a colour is dark, which is before the turn it gives nothing in.
  blind: lampsNow(es, s) === 0 ? null : { spent: spentOn(s), now: COLOURS.filter((c) => (s.flags[`${BLIND}${c}`] ?? 0) >= es.enc.turn), next: blindNext(es, s) },
});

export function standOf(es: EncSim, s: FallState): Stand {
  const uid = theHunter(es);
  const his = uid === null ? null : foeRead(s, uid);
  return {
    ...purseOf(es, s),
    fall: s.fall,
    followers: Object.fromEntries(s.followers.map((f) => [f.id, followerNumbers(es, s, f)])),
    kin: Object.fromEntries(es.enc.enemies.flatMap((e) => (isKin(es, e) ? [[Number(e.uid), kinNumbers(es, s, e)]] : []))),
    hunter: his === null ? null : { growth: his.growth, stung: his.stung, dazzled: his.dazzled },
  };
}

function cardNamed(es: EncSim, uid: number): string {
  const inst = es.run.deck[uid as CardUid];
  return inst === undefined ? `card #${uid}` : withPlus(es.game.content.cards[inst.card]?.name ?? inst.card, inst.tier);
}

export function fallView(es: EncSim, s: FallState): FallView {
  const { game } = es;
  const t = fallTuning(game);
  const perRow = Math.ceil(t.floor / 2);
  const { proposed, orders, light } = shownOrders(es, s);
  const followers = [...s.followers].sort((a, b) => a.joined - b.joined).map((f, i) => followerView(es, s, f, i, perRow, orders));
  const met = kinBlocks(es, s, orders);
  const kin = kinViews(es, s, met);
  const named = (uid: number): string => cardNamed(es, uid);
  // A Silt lies there like any other: what he takes of those is a favour.
  const lies = (uid: number): CoveredView[] => ((c) => (c === undefined ? [] : [{ card: uid, kind: c.card as string, name: named(uid), tier: c.tier > 0 ? 1 : 0 }]))(es.run.deck[uid as CardUid]);
  const end = proposed === null ? null : endAhead(es, proposed);
  const strikes = strikesOn(es, s, orders, light);
  const striking = followers.filter((f) => f.order === "s").length;
  const crowd = keepsakeOf(es, s, "mass_clear", keepsakeStatic(es, s, "mass_clear"));
  const pulls = (x: ShownStrike): number | null => (!x.flags.includes("beckon") ? null : (end?.met.find((m) => m.ref === x.ref && orders.find((o) => o.follower === m.follower)?.guards !== x.ref)?.follower ?? null));
  return {
    followers,
    floor: floorNow(es, s),
    places: t.floor,
    closed: { at: s.signs?.at ?? [], old: s.signs?.old ?? 0 },
    hand: es.enc.piles.hand.flatMap((h) => handView(es, s, h.uid) ?? []),
    ...purseOf(es, s),
    laysEach: laysEach(es, s),
    stones: { n: s.stones.n, colours: s.stones.colours, wait: s.stones.n > 0 && s.stones.colours === null },
    ink: { takes: inkTakes(es, s), next: inkTakes(es, s, s.ledger.fight.inks + 1), done: s.ledger.turn.inked > 0, inks: s.ledger.fight.inks, times: cloudTimes(es, s), does: { glow: `${kin.length > 0 ? "the small ones do nothing this turn, and " : ""}one of the hunter's strikes is halved: move its light to pick another`, drift: `a 0/${t.ink.ghost} ghost joins you, to guard`, heat: `${kin.length > 0 ? `each of the small ones takes ${t.ink.kin}, and ` : ""}the hunter takes ${t.ink.hunter}` }, gives: { glow: "½", drift: `0/${t.ink.ghost}`, heat: `${kin.length > 0 ? t.ink.kin : t.ink.hunter}` }, parts: kin.length === 0 ? {} : { glow: { small: "0", hunter: "½" }, heat: { small: `${t.ink.kin}`, hunter: `${t.ink.hunter}` } } },
    kept: s.kept.map((k) => {
      const fc = cardOf(game, idOf(k.key) as never);
      const face = fc === null ? null : faceAt(fc, k.tier);
      return { card: k.card, kind: k.key, name: named(k.card), tier: k.tier, text: face?.text ?? "", counts: face === null ? [] : nowOf(es, s, countsRead(game, face.rule), k.card, null) };
    }),
    nextFree: nextFree(es, s),
    aside: s.aside.map((x) => ({ card: x.card, name: named(x.card), turn: x.turn })),
    fall: s.fall,
    armsOff: s.flags[ARMS] ?? 0,
    putDown: s.ledger.turn.mydropped,
    simmers: simmers(es, s),
    misses: s.flags["turn.miss"] ?? 0,
    tricks: trickTimes(es, s),
    handLimit: handLimit(game, es.run),
    limitWas: limitWas(es),
    hunter: hunterView(es, s),
    kin,
    grown: Object.fromEntries(Object.entries(s.foes).flatMap(([uid, f]) => (f.growth > 0 ? [[uid, f.growth]] : []))),
    arrivals: arrivalsOf(es, s),
    strikes: strikes.map((x) => ({ ref: x.ref, foe: Number(x.foe), says: strikeName(x.ref, es), n: x.hidden === true ? null : x.amount, lit: x.lit === true, flags: x.flags as readonly HitFlag[], guards: orders.flatMap((o) => (o.guards === x.ref && followers.some((f) => f.id === o.follower) ? [o.follower] : [])), pulls: pulls(x) })),
    unblocked: crowd !== undefined && striking >= crowd.n! ? (game.content.relics[relicId(idOf(crowd.key))]?.name ?? null) : null,
    blocks: met,
    eats: end?.eats ?? [],
    fallAfter: end === null || (end.eats.length === 0 && end.mana.food === 0) ? null : end.left - end.mana.food + end.bait.comes,
    manaNext: end?.mana ?? null,
    foodMana: foodManaOf(es, s),
    firstGuards: keepsakeStatic(es, s, "first_guards") > 0,
    reaches: end?.reaches ?? null,
    heals: end?.heals ?? null,
    ends: end?.ends ?? null,
    stings: end?.stings ?? [],
    ownAfter: end?.own ?? null,
    counted: end?.counted ?? null,
    unfound: end?.unfound ?? [],
    swallows: end?.swallows ?? [],
    frees: end?.frees ?? [],
    stuns: end?.stuns ?? [],
    crosses: end?.crosses ?? [],
    bitten: end?.bitten ?? [],
    pack: end?.pack ?? [],
    mouth: (s.mouth ?? []).map((f) => ({ id: f.id, kind: f.key, name: creatureName(game, f.key, f.tier), body: { power: powerOf(es, s, f), toughness: toughnessOf(es, s, f) }, stays: !willSwimOut(s).includes(f) })),
    enters: end?.enters ?? [],
    meals: end?.meals ?? [],
    covered: underInk(es, s).flatMap(lies),
    covers: end?.covers ?? [],
    inked: (s.inked ?? []).flatMap(lies),
    loot: (s.loot ?? []).flatMap((uid) => lootOf(es, uid) ?? []),
    steals: end?.steals ?? null,
    crowded: end?.crowded ?? [],
    ringed: end?.ringed ?? [],
    names: end?.names ?? {},
    proposed,
    keepsakes: es.run.relics.map((id) => {
      const def = relicDef(game.content, id);
      return { relic: id, name: def.name, text: relicText({ game, combat: null }, def), spent: keepsakeSpent(es, s, id) };
    }),
    kitWaiting: s.kitWaiting.map((k) => creatureName(game, k)),
    deeds: fightDeeds(es).map((d) => ({ deed: d, says: deedSaid(game, d), pays: t.deedPays, now: deedDone(es, s, d) })),
    look: es.enc.pending?.choice.choice !== "scryPlace" || s.looks[0] === undefined ? null : { letGo: s.looks[0].spend ? "spent" : "bottom" },
  };
}

function lootOf(es: EncSim, uid: number): LootView | null {
  const card = cardByUid(es, uid);
  return card === null ? null : { card: uid, kind: card.key, name: cardNamed(es, uid), tier: card.tier };
}

/** The Ship's Stove Vents the food that fell this turn: what fell since is burnt before what lay there. */
const simmers = (es: EncSim, s: FallState): number => (keepsakesHeld(es.game, es.run).some(({ keepsake }) => keepsake.rule.some((line) => line.includes("vent(fell)"))) ? Math.min(s.ledger.turn.fell, s.fall) : 0);

export function fallObserve(es: EncSim, s: FallState): Json {
  return fallView(es, s) as unknown as Json;
}

// ---- the text game's lines ---------------------------------------------------------------------------------------------------

const ORDER_WORD: Readonly<Record<OrderKind, string>> = { s: "strikes", g: "guards", e: "eats", w: "waits" };

/** "2 Glow, 1 Heat", "1 Glow or Drift", "1 of any colour", or "none". */
function manaWords(v: FallView): string {
  const parts = COLOURS.filter((c) => v.mana[c] > 0).map((c) => `${v.mana[c]} ${COLOUR_WORD[c]}`);
  for (const x of v.sources) if (!x.rested && x.colours.length === 2) parts.push(`1 ${x.colours.map((c) => COLOUR_WORD[c]).join(" or ")}`);
  if (v.mana.any > 0) parts.push(`${v.mana.any} of any colour`);
  return parts.length === 0 ? "none" : parts.join(", ");
}

const colourWords = (cs: readonly Colour[]): string => cs.map((c) => COLOUR_WORD[c]).join("/");
const countWords = (cs: readonly CountNow[]): string => cs.map((c) => `${c.n} ${c.says}`).join(", ");

/** One of hers in a line: its number, its body, what is on it, what it is set to do, then its words. */
function followerLines(f: FollowerView, strikes: readonly StrikeView[]): string[] {
  const marks: string[] = [];
  if (f.young !== null) marks.push(`young, needs ${f.young} more food`);
  if (f.growth > 0) marks.push(`grown ${f.growth}`);
  if (f.sword > 0) marks.push(`his sword gives it +${f.sword} power until it leaves`);
  if (f.damage > 0) marks.push(`${f.damage} damage this round`);
  if (f.holes > 0) marks.push(`${f.holes} power and toughness bitten out of it`);
  if (f.stung > 0) marks.push(`Stung ${f.stung}`);
  if (f.slimed) marks.push("slimed: half its power until it eats");
  if (f.strikes !== 1) marks.push(f.strikes === 0 ? "strikes nothing" : `strikes ${f.strikes} times`);
  // What its own words do not say: a keyword somebody else gives it.
  if (f.lent.length > 0) marks.push(`served by ${andList(f.lent.map((x) => `${x.name} ${x.id}`))}`);
  const words = [f, ...f.guests].map((x) => x.text).join(" ");
  marks.push(...f.keywords.filter((kw) => !words.includes(KEYWORD_WORD[kw])).map((kw) => `has ${KEYWORD_WORD[kw]}`));
  if (f.gulp > 0 && !words.includes(`Gulp ${f.gulp}`)) marks.push(`has Gulp ${f.gulp}`);
  if (f.counts.length > 0) marks.push(countWords(f.counts));
  if (f.holds.length > 0) marks.push(`holds ${andList(f.holds)}`);
  if (f.tapped) marks.push("tired");
  else if (f.isNew && !f.ready) marks.push(`new: can guard, not strike, eat${!f.keywords.includes("rise") ? " or act" : ", act or rise"}`);
  if (f.last) marks.push("leaves as this turn ends, before the hunt strikes: cannot guard");
  if (f.both) marks.push("can strike or eat and still guard");
  if (f.act !== null && (f.act.can || f.ready)) marks.push(f.act.can ? "can act" : "cannot act now");
  if (f.rise !== null && (f.rise.can || (f.ready && f.keywords.includes("rise")))) marks.push(f.rise.can ? `can rise, to cost ${f.rise.costs === 0 ? "nothing" : `${f.rise.costs} mana`}` : "cannot rise again this turn");
  if (f.order !== null && f.order !== "w") marks.push(`${ORDER_WORD[f.order]}${f.guards === null ? "" : `${f.order === "g" ? "" : " and guards"} ${strikes.find((x) => x.ref === f.guards)?.says ?? "a strike"}`}`);
  return [
    `  ${f.name} ${f.id}, ${bodyWord(f.plate)}${marks.length === 0 ? "" : ` (${marks.join("; ")})`}${f.text === "" ? "" : `: ${f.text}`}`,
    ...f.guests.map((g) => {
      const is = [g.young === null ? "" : `young, needs ${g.young} more food`, countWords(g.counts)].filter((x) => x !== "").join("; ");
      return `    aboard, ${g.name} ${g.id}, ${bodyWord(g.body)}${is === "" ? "" : ` (${is})`}${g.text === "" ? "" : `: ${g.text}`}`;
    }),
  ];
}

/** Why a kin blocks, as a player says it. */
export const BLOCK_WHY: Readonly<Record<BlockWhy, string>> = {
  kills: "it kills it and lives",
  lives: "it lives through it",
  trades: "both die",
  saves: "to save the hunter",
  held: "the hunter holds it out before your biggest",
};
/** What a kin does before a striker, with that one's name: "will block Krill 4: it lives through it". */
export const blockSaid = (b: { readonly why: BlockWhy }, striker: string): string => (b.why === "held" ? `will be held out before ${striker}` : `will block ${striker}: ${BLOCK_WHY[b.why]}`);

const FLAG_WORD: Readonly<Record<HitFlag, string>> = { light: "light", heavy: "heavy", through: "Through", beckon: "Beckon", gape: "Gape", sting: "stings 2", sword: "his sword", squeeze: "no guard stops it", lamp: "from a lamp", eaten: "for one it ate" };

/** What a foe that shows Eat will get, and be: "Squid 3 will eat 2 of the food and be 4/5." */
export function eatSaid(e: EatView, hunter: number | null): string {
  const who = e.foe === hunter ? "The hunter" : `${e.name} ${e.foe}`;
  if (e.kept) return `${who} goes to eat, and Blot keeps it from the food.`;
  if (e.n === 0) return `${who} goes to eat, and will find no food.`;
  // One that swims away on it, or a kin whose hunt is won this turn, has no strikes to come.
  if (e.body === null && (e.growth === 0 || e.foe !== hunter)) return `${who} will eat ${e.n} food.`;
  return `${who} will eat ${e.n} food and ${e.body === null ? (e.gives === 0 ? "be no stronger for it" : `each of its strikes will be ${e.gives} stronger`) : `be ${bodyWord(e.body)}`}.`;
}

/** Why a card that crosses out the hunter's rule finds nothing to cross out. */
export const NO_HUSH: Readonly<Record<Exclude<Hush, "stops">, string>> = {
  bare: "This hunter has no rule of its own to cross out.",
  tells: "Its rule only tells of its turns, so there is nothing to cross out.",
  done: "What its rule says has come already, so there is nothing to cross out.",
  already: "Its rule is crossed out already.",
};
/** For how many rounds the hunter's rule is crossed out. */
export const hushedSaid = (rounds: number): string => (rounds > 1 ? "It does not count this round and the next." : "It does not count this round.");

/** What turns the fight of a boss, as its own rule says: no more kin come after it. */
export const TURNS_AS: Partial<Readonly<Record<OwnView["word"], string>>> = { sword: "his sword breaks off", mouth: "her light goes out", smallest: "he falls", blood: "he cannot stop bleeding", whale: "nothing is left of the whale", inks: "your draw pile runs out", steals: "he drops them all" };

function hunterLines(v: FallView): string[] {
  const h = v.hunter;
  if (h === null) return [];
  const stages = h.stages.map((x) => `${STAGE_WORD[x.stage]} from turn ${x.from}${x.stage === h.stage ? " (now)" : x.stage === 3 && h.sooner ? " at the latest" : ""}`).join(", ");
  const marks = [h.stung > 0 ? `It is Stung ${h.stung}.` : "", h.dazzled > 0 ? `It is Dazzled: this round ${h.dazzled === 1 ? "one of its strikes is" : `${h.dazzled} of its strikes are`} halved.` : "", h.growth > 0 ? `It has grown ${h.growth}.` : ""].filter((x) => x !== "");
  const own = h.own === null ? [] : [`In this hunt: ${h.own.says}${h.own.later === null ? "" : ` ${h.own.later}`}${h.own.count === null ? "" : ` Now ${h.own.count.n}${h.own.count.of === null ? "" : ` of ${h.own.count.of}`} ${countWhat(h.own.count)}${v.counted === null || v.counted === h.own.count.n ? "" : `, and ${v.counted} as it strikes`}.`}${h.own.now === null ? "" : ` ${h.own.now}`}${h.own.hushed === 0 ? "" : ` ${hushedSaid(h.own.hushed)}`}`];
  const out = [`${h.name}: ${stages}${h.frenzyGrows > 0 ? `: every strike Through, ${h.frenzyGrows} stronger each turn` : ""}.${marks.map((x) => ` ${x}`).join("")}`, ...own];
  const held = v.mouth.filter((m) => !m.stays);
  if (held.length > 0) out.push(`${h.own?.word === "mouth" ? "In her mouth" : h.own?.word === "clasp" ? "In one of her arms" : "Inside it"}: ${andList(held.map((m) => `${m.name} ${m.id}, ${bodyWord(m.body)}`))}.`);
  for (const m of v.mouth) if (m.stays) out.push(h.own?.word === "clasp" ? `${m.name} is in one of her arms.` : `${m.name} is in her mouth until she is beaten.`);
  if (v.loot.length > 0) out.push(`He has ${andList(v.loot.map((x) => x.name))} of your hand.`);
  if (h.second !== null) out.push(`When it falls it rises again, at ${h.second.health} health and ${h.second.each} for each small one still standing.`);
  if (v.inked.length > 0) out.push(`Gone under his ink: ${andList(v.inked.map((c) => c.name))}.`);
  if (v.blind !== null) out.push(`Spent this turn: ${andList(COLOURS.map((c) => `${v.blind!.spent[c]} on ${COLOUR_WORD[c]}`))}, so ${v.blind.next.length === 0 ? "every colour gives you mana next turn" : `${andList(v.blind.next.map((c) => COLOUR_WORD[c]))} ${v.blind.next.length === 1 ? "gives" : "give"} you none next turn`}.`);
  if (v.covered.length > 0) out.push(`Under his ink, the next to be drawn first: ${andList(v.covered.map((c) => c.name))}.`);
  if (h.dark) out.push("It is dark: its numbers do not show until your floor glows.");
  const first = v.arrivals.find((x) => x.every);
  const till = h.own?.later == null ? undefined : TURNS_AS[h.own.word];
  if (v.arrivals.length > 0) out.push(`Still to come${till === undefined ? "" : `, until ${till}`}: ${v.arrivals.filter((x) => x.every === undefined || x === first).map((x) => `${andList(x.kin)} on turn ${x.turn}${x === first ? " and on every turn after it" : ""}`).join(", ")}.`);
  return out;
}

/** What his pack does to him, for the orders shown, or that it bites nobody. */
function packSaid(v: FallView): string[] {
  if (v.pack.length === 0) return [];
  const him = v.pack.reduce((n, p) => n + (p.him ?? 0), 0);
  if (him > 0) return [`${v.hunter?.name ?? "The hunter"} has bled by then, and his pack bites him for ${him}.`];
  return v.pack.some((p) => p.her) ? [] : ["Neither of you has bled by then, and his pack bites nobody."];
}

/** What the orders shown do by a boss's own rule: who goes into her mouth and whether her light goes out, who will have his sword, what he eats. */
function bossSaid(v: FallView, named: (ids: readonly number[]) => string): string[] {
  const then = v.ownAfter;
  const turns = then !== null && then.turned !== null && v.hunter?.own?.turned === null;
  const more = v.meals.reduce((n, m) => n + m.n, 0);
  const arms = then?.word === "clasp" ? then.count!.n - (v.hunter?.own?.count?.n ?? 0) : 0;
  const eaten = v.meals.map((m) => ("f" in m.who ? named([m.who.f]) : (({ e }) => `${v.kin.find((k) => k.uid === e)?.name ?? "a kin"} ${e}`)(m.who)));
  return [
    ...(v.enters.length === 0 ? [] : [`${named(v.enters)} ${v.enters.length === 1 ? "goes" : "go"} into her mouth${turns ? "" : ` and ${v.enters.length === 1 ? "stays" : "stay"} there`}.`]),
    ...(turns && then.word === "mouth" ? [`Her light goes out: all who struck her swim out.${v.strikes.length > 0 ? " Her strikes in the dark come in this same turn, told above, and she" : " She"} frenzies from the next turn.`] : []),
    ...(turns && then.holder !== null ? [`${named([then.holder.f])} lives through his sword and keeps it: he frenzies from the next turn.`] : []),
    ...(arms > 0 ? [`${arms === 1 ? "One arm takes" : `${numberWord(arms).replace(/^./, (c) => c.toUpperCase())} arms take`} hold of you: from the next turn all strikes are ${then!.count!.n} stronger, yours and hers.`] : []),
    ...(turns && then.word === "clasp" ? [`She lets go of Whisk, who joins your floor. ${then.now?.replace(/^Whisk is out\. /, "") ?? ""}`] : []),
    ...packSaid(v),
    ...(turns && then.word === "blood" ? [then.now ?? ""] : []),
    ...(v.steals === null ? [] : [`He takes ${v.hand.find((c) => c.card === v.steals!.card)?.name ?? "a card you draw by then"} out of your hand.`]),
    ...(turns && then.word === "steals" ? [`${v.loot.length === 0 ? "He has nothing to drop." : `He drops ${andList(v.loot.map((x) => x.name))}: ${v.loot.length === 1 ? "it comes" : "they come"} back to your hand and ${v.loot.length === 1 ? "costs" : "cost"} nothing.`} ${then.now ?? ""}`] : []),
    ...(turns && then.word === "smallest" ? [`He falls and rises again: from the next turn he eats ${numberWord(then.figure ?? 0)} a turn.`] : []),
    ...(turns && then.word === "whale" ? ["Nothing is left of the whale by then: he frenzies from the next turn."] : []),
    ...(turns && then.word === "inks" ? ["Your draw pile has run out by then: he frenzies from the next turn."] : []),
    ...v.covers.map((c) => ((name) => (c.lacks === 0 ? `His ink comes off ${name}.` : `${name} is gone under his ink; ${c.lacks} more damage to him would clear it.`))(v.covered.find((x) => x.card === c.card)?.name ?? "A card")),
    ...(eaten.length === 0 ? [] : [`He eats ${andList(eaten)}: ${more === 0 ? "nothing more on his strikes" : `+${more} on each of his strikes, counted above`}.`]),
  ];
}

/** Whom one of his pack goes for, by who has bled when it strikes. */
const goesSaid = (p: PackView, hunter: string): string => (p.him === null ? (p.her ? "at you" : "at nobody, it circles") : p.her ? `at you and at ${hunter}` : `at ${hunter}`);

/** `striker`: whom it blocks, by name. `passes`: why it steps in front of nobody though it could, where some are told to strike. `part`: it is one of the hunter's bodies. */
function kinLine(k: KinView, striker: (id: number) => string, passes: string, part: boolean): string {
  const can = k.dazzled ? "Dazzled, does nothing" : part ? "a part of the hunter, never blocks" : k.tapped ? "tired, cannot block" : !k.canBlock ? "cannot block this turn" : k.blocks === null ? `can block${passes}` : blockSaid(k.blocks, striker(k.blocks.striker));
  const marks = [k.damage > 0 ? `${k.damage} damage this round` : "", k.growth > 0 ? `grown ${k.growth}` : "", k.stung > 0 ? `Stung ${k.stung}` : "", k.shell > 0 ? `each hit on it is ${k.shell} smaller` : "", k.threads > 0 ? `what it hits, or what hits it, is Stung ${k.threads}` : ""].filter((x) => x !== "");
  return `  ${k.name} ${k.uid}, ${bodyWord(k.plate)}: ${[can, ...marks].join("; ")}.`;
}

/** What becomes of one the hunter's ring leaves no place. */
export const NO_PLACE = "has no place left as your next turn starts, and it sinks";
/** What a strike that goes through a guard leaves for Maren behind this one. */
export const behindSaid = (guard: string, n: number): string => `with ${guard}, ${n} reaches you`;
/**
 * Whoever of hers would stop the most of a strike that nothing guards, and what of it then reaches her: the turn as proposed, played with that one before it.
 * Those that strike, eat or guard another strike by the proposal count too, for she has chosen none of it. Null where nobody would stand there.
 * Regression (Dragonfish, Auntie Glim, Carmine, 2026-12-26): it named one that an earlier Beckon pulls away, one that he eats first, and the second best.
 */
function bestGuard(es: EncSim, v: FallView, x: StrikeView): { readonly f: FollowerView; readonly n: number } | null {
  const p = v.proposed === null ? null : parsePayload(v.proposed), s = fallOf(es)!, less = fallTuning(es.game).through[0] ?? 0;
  if (p === null || "refused" in p) return null;
  const behind = (f: FollowerView): number | null => {
    const a = ahead(es.game, es.state, { t: "endTurn", payload: payloadText({ ...p, orders: [...p.orders.filter((o) => o.follower !== f.id), { follower: f.id, kind: "g", guards: x.ref }] }) });
    const its = a === null ? [] : (a.whole ?? a).told.filter((t) => t.strike?.ref === x.ref);
    return its.some((t) => t.ev === FALL_EV.guard && t.who !== undefined && "f" in t.who && t.who.f === f.id) ? its.reduce((n, t) => n + (t.ev === FALL_EV.reaches ? t.n : 0), 0) : null;
  };
  // By their size, the likeliest first, so that few turns are played.
  const able = v.followers.filter((f) => !f.tapped && !f.last).map((f) => ((its) => ({ f, rough: Math.max(0, x.n! - f.plate.toughness - (its === null ? 0 : staticOf(es, s, its, "shell")) - less) }))(byId(s, f.id)));
  let best: { readonly f: FollowerView; readonly n: number } | null = null;
  for (const { f } of able.sort((a, b) => a.rough - b.rough || Number(a.f.guards !== null) - Number(b.f.guards !== null) || b.f.plate.toughness - a.f.plate.toughness)) {
    if (best?.n === 0) break;
    const n = behind(f);
    if (n !== null && (best === null || n < best.n)) best = { f, n };
  }
  return best;
}

/** The fall's lines for the text game: the hunt, the food and who will eat it, her mana, her floor, her arms and her ink. */
export function fallNarrate(view: Json, words: Words, es: EncSim): readonly string[] {
  void words;
  const v = view as unknown as FallView;
  const mine = new Map(v.followers.flatMap((f) => [f, ...f.guests]).map((f) => [f.id, f.name]));
  const named = (ids: readonly number[]): string => andList(ids.map((id) => `${mine.get(id) ?? v.names[id] ?? "one of yours"} ${id}`));
  const lines: string[] = [...hunterLines(v)], parts = new Set(partsOf(es, fallOf(es)!).map((e) => Number(e.uid)));
  if (v.hunter?.body != null && parts.size > 0) {
    const { left } = v.hunter.body, its = v.hunter.own?.word === "parts" ? "sail" : "front half";
    lines.push(`Of its health ${left} is its ${its}'s own. A strike goes at ${left > 0 ? `the ${its}` : "the part with least health"}, or at the part you name: "${v.followers[0] === undefined ? "Whisk 1" : `${v.followers[0].name} ${v.followers[0].id}`} strikes at ${v.kin.filter((k) => parts.has(k.uid)).map((k) => `${k.name} ${k.uid}`)[0]!}".`);
  }
  // Where the strikes hang on her orders, the foes' own lines have them as things stand, and these as the first way to end the turn leaves them.
  const stand = v.proposed === null ? [] : strikesOn(es, fallOf(es)!, []).flatMap((x) => (x.hidden === true ? [] : [{ ref: x.ref, n: x.amount }]));
  const waits = (x: StrikeView): number | null => stand.find((y) => y.ref === x.ref)?.n ?? null;
  const off = stand.filter((y) => !v.strikes.some((x) => x.ref === y.ref));
  if (v.proposed !== null && (off.length > 0 || v.strikes.some((x) => x.n !== null && waits(x) !== x.n))) lines.push(`Your orders change the strikes. By the first "End turn" below they are these${off.length === 0 ? "" : `, and ${andList(off.map((y) => `${strikeName(y.ref, es)} (${y.n} if all wait)`))} ${off.length === 1 ? "does" : "do"} not come`}:`);
  for (const [i, x] of v.strikes.entries()) {
    const bitten = v.bitten.find((b) => b.foe === x.ref), pack = v.pack.find((p) => p.foe === x.ref);
    // Regression (a player by hand, 2026-12-23): the third strike read as guarded, and a Beckon in the second had pulled that guard away.
    const pulled = new Set(v.strikes.slice(0, i).flatMap((y) => y.pulls ?? []));
    const stand = [...(x.pulls === null ? [] : [x.pulls]), ...x.guards.filter((id) => !pulled.has(id) && id !== x.pulls)];
    const from = x.pulls === null ? undefined : v.strikes.slice(i + 1).find((y) => y.guards.includes(x.pulls!));
    const best = stand.length > 0 || bitten !== undefined || x.n === null || pack !== undefined || !x.flags.includes("through") || x.flags.includes("beckon") || x.flags.includes("squeeze") ? null : bestGuard(es, v, x);
    const other = best === null ? undefined : v.strikes.find((y) => y.guards.includes(best.f.id));
    const guards = x.pulls !== null ? `its Beckon pulls ${named([x.pulls])} in its way${from === undefined ? "" : ` and off ${from.says}`}${stand.length < 2 ? "" : `, then ${named(stand.slice(1))}`}` : stand.length === 0 ? (bitten === undefined ? `nothing guards it${best === null ? "" : `: ${behindSaid(`${best.f.name} ${best.f.id}${other === undefined ? "" : `, now before ${other.says}`}`, best.n)}`}` : `nothing guards ${mine.get(bitten.follower) ?? "follower"} ${bitten.follower} from it`) : `guarded by ${stand.map((id) => `${mine.get(id) ?? "follower"} ${id}`).join(", then ")}`;
    const flags = [[...(x.lit ? ["halved"] : []), ...x.flags.map((f) => FLAG_WORD[f]), ...(x.flags.includes("through") || x.flags.includes("squeeze") || bitten !== undefined || pack !== undefined ? [] : ["one guard stops all of it"])].join(", "), ...(x.n === null || v.proposed === null || waits(x) === x.n ? [] : [waits(x) === null ? "none if all wait" : `${waits(x)} if all wait`])].filter((y) => y !== "").join("; ");
    const marks = [...(x.flags.includes("beckon") && x.pulls === null ? ["its Beckon pulls your smallest that is not tired"] : []), ...(x.flags.includes("gape") ? ["what its Gape sinks leaves no food"] : [])].map((says) => `; ${says}`).join("");
    lines.push(`${x.says.replace(/^the hunter/, "The hunter")}: ${x.n ?? "?"}${flags === "" ? "" : ` (${flags})`}, ${pack === undefined ? "" : `${goesSaid(pack, v.hunter?.name ?? "the hunter")}, `}${guards}${marks}.`);
  }
  const strikers = v.followers.filter((f) => f.order === "s");
  const passes = strikers.length === 0 ? "" : v.unblocked === null ? ", but blocks none of those told to strike" : `, but not now: yours strike together (${v.unblocked})`;
  const striker = (id: number): string => (mine.has(id) ? `${mine.get(id)} ${id}` : `a ${v.names[id] ?? "follower"} that joins first`);
  for (const k of v.kin) lines.push(kinLine(k, striker, passes, parts.has(k.uid)));
  lines.push(`Food on the sand: ${v.fall}${v.putDown > 0 ? `, ${v.putDown} of it dropped by you this turn` : ""}.`);
  // What the rule counts by then, where the lines above do not say it.
  const count = v.ownAfter?.count ?? null;
  const will = count === null || (count.what !== "strikes" && v.ownAfter!.next === null) || count.n === v.hunter?.own?.count?.n ? null : count;
  const ends = [
    ...(strikers.length < 2 ? [] : [`${andList(strikers.map((f) => `${f.name} ${f.id}`))} strike in that order, as you sent them.`]),
    ...(v.reaches === null ? [] : [v.ends === "victory" ? (v.reaches === 0 ? "you win." : `${v.reaches} damage will reach you, and you win.`) : `${v.reaches === 0 ? "nothing" : `${v.reaches} damage`} will reach you${v.ends === "loss" ? ", and you go down" : v.hunter?.dark === true ? " beside what the dark hides" : ""}.`]),
    ...((v.heals ?? 0) === 0 ? [] : [`You heal ${v.heals}.`]),
    ...(v.frees.length === 0 ? [] : [`The hunter lets ${andList(v.frees.map((id) => `${v.mouth.find((m) => m.id === id)?.name ?? "one of yours"} ${id}`))} go, and ${v.frees.length === 1 ? "it joins" : "they join"} you again.`]),
    ...(v.unfound.length === 0 ? [] : [`${named(v.unfound)} will not ${v.hunter?.own?.word === "tall" ? "reach" : "find"} it.`]),
    ...(v.swallows.length === 0 ? [] : [`The hunter swallows ${named(v.swallows)}${v.ownAfter?.count?.what !== "toughness" ? "" : `, and holds ${v.ownAfter.count.n} of ${v.ownAfter.count.of} ${v.ownAfter.count.what}`}.`]),
    ...(will === null ? [] : [`It will then have ${will.n}${will.of === null ? "" : ` of ${will.of}`} ${will.what}.`]),
    ...(v.stuns.length === 0 ? [] : [`${v.hunter?.own?.word === "hooks" ? "Its hooks hold" : "Its tail stuns"} ${named(v.stuns)}, which ${v.stuns.length === 1 ? "stays" : "stay"} tired next turn.`]),
    ...(v.crosses.length === 0 ? [] : [`What is left of ${named(v.crosses)} joins the hunt.`]),
    ...(v.bitten.length === 0 ? [] : [`${andList(v.bitten.map((b) => `${v.kin.find((k) => k.uid === b.foe)?.name ?? "A kin"} ${b.foe} bites ${b.n} power and ${b.n} toughness out of ${named([b.follower])}`))}, for good.`]),
    ...bossSaid(v, named),
    ...(v.crowded.length === 0 ? [] : [`${named(v.crowded)} ${v.crowded.length === 1 ? "finds" : "find"} your floor full, and ${v.crowded.length === 1 ? "sinks" : "sink"} to make room.`]),
    ...v.ringed.map((id) => `${named([id])} ${NO_PLACE}.`),
    ...v.eats.map((e) => eatSaid(e, v.hunter?.uid ?? null)),
    ...(v.fallAfter === null ? [] : [`${v.fallAfter === 0 ? "No" : v.fallAfter} food will lie there as your next turn starts.`]),
    ...(v.manaNext === null || v.manaNext.more === 0 ? [] : [`Your next turn starts with ${v.manaNext.more} mana of any colour beside what your sources give${v.manaNext.food === 0 ? "" : `, ${v.manaNext.food === v.manaNext.more ? "" : `${v.manaNext.food} of it `}for the food that is left`}.`]),
    ...(v.stings.length === 0 ? [] : [`As your next turn starts, ${andList(v.stings.map((x) => `${mine.get(x.follower) ?? v.names[x.follower] ?? "one of yours"} ${x.follower} takes ${x.n} from its Sting${x.sinks ? " and sinks" : ""}`))}.`]),
  ];
  if (ends.length > 0) lines.push(`If you end the turn as the first "End turn" in the list says: ${ends.map((e, i) => (i === 0 ? e : e[0]!.toUpperCase() + e.slice(1))).join(" ")}`);
  if (v.deeds.length > 0) lines.push(`${v.deeds[0]!.pays} catch more ${v.deeds.length === 1 ? "" : "each "}if, as you win, ${v.deeds.map((d) => `${d.says} (${d.now ? "true now" : "not now"})`).join("; ")}.`);
  if (v.tricks > 1) lines.push(`The next trick you play happens ${v.tricks === 2 ? "twice" : `${v.tricks} times`}.`);
  if (v.misses > 0) lines.push(v.misses === 1 ? "The next strike at Maren misses." : `The next ${v.misses} strikes at Maren miss.`);
  if (v.stones.wait) lines.push(`First choose the colour of ${v.stones.n === 1 ? "your mana stone" : `your ${v.stones.n} mana stones`}: "stones: ${COLOURS.slice(0, v.stones.n).map((c) => COLOUR_WORD[c]).join(", ")}".`);
  const given = [...v.sources.map((x) => `${colourWords(x.colours)}${!x.rested ? "" : x.colours.length === 2 ? " (spent)" : " (gives none this turn)"}`), ...(v.stones.colours ?? []).map((c) => `${COLOUR_WORD[c]} stone`)];
  lines.push(`Mana: ${manaWords(v)}.${v.foodPays.each === 0 ? "" : ` Each food pays ${v.foodPays.each} mana of a cost, but none of its colours.`}${v.foodPays.change === 0 ? "" : ` What is left of the last one pays ${v.foodPays.change} more this turn.`} Sources: ${given.length === 0 ? "none" : given.join(", ")}. ${v.lays === 0 ? "You can lay no more sources this turn" : `You may lay ${v.lays === 1 ? "a source" : `${v.lays} sources`}`}.${v.dry.next === null ? "" : ` Your sources skip your next turn, which starts with ${v.dry.next === 0 ? "no" : v.dry.next} mana.`}`);
  lines.push(v.ink.done ? "Ink: done this turn." : `Ink: once a turn, this one takes ${v.ink.takes === 1 ? "1 card" : `${v.ink.takes} cards`} of your hand${v.ink.takes === 1 ? "" : ", whichever you name (the inks listed below are not all)"}, and each does what its colour does. ${COLOURS.map((c) => `${COLOUR_WORD[c]}: ${v.ink.does[c]}`).join(". ")}.`);
  if (v.keepsakes.length > 0) lines.push("Your keepsakes:", ...v.keepsakes.map((k) => `  ${k.name}${k.spent ? " (spent)" : ""}: ${k.text}`));
  if (v.kept.length > 0) lines.push("In your arms:", ...v.kept.map((k) => `  ${k.name}: ${k.text}${k.counts.length === 0 ? "" : ` (now ${countWords(k.counts)})`}`));
  if (v.aside.length > 0) lines.push(`Set aside: ${v.aside.map((x) => `${x.name}, played on turn ${x.turn}`).join("; ")}.`);
  lines.push(`Your floor, ${v.followers.length} of ${v.floor}:${v.followers.length === 0 ? " empty." : ""}`);
  for (const f of v.followers) lines.push(...followerLines(f, v.strikes));
  if (v.kitWaiting.length > 0) lines.push(`Waiting for a place: ${v.kitWaiting.join(", ")}.`);
  lines.push(...handLines(v, mine));
  lines.push(`You keep ${v.handLimit} cards as your turn ends.`);
  if (v.look !== null) lines.push(`The cards you do not take go ${v.look.letGo === "spent" ? "in your spent pile" : "to the bottom of your deck"}.`);
  return lines;
}

const sameCost = (a: ManaCost, b: ManaCost): boolean => a.generic === b.generic && COLOURS.every((c) => (a.pips[c] ?? 0) === (b.pips[c] ?? 0));

/** Who would make room for a card, or null where nobody has to: "Krill 1 and 2 Fry that it brings would sink to make room". */
function roomSaid(goes: readonly Goes[], mine: ReadonlyMap<number, string>): string | null {
  if (goes.length === 0) return null;
  const same = new Map<string, number>();
  for (const g of goes) {
    const who = g === "itself" ? "it" : typeof g === "number" ? `${mine.get(g) ?? "a follower"} ${g}` : g.brings;
    same.set(who, (same.get(who) ?? 0) + 1);
  }
  const brings = new Set(goes.flatMap((g) => (typeof g === "object" ? [g.brings] : [])));
  return `${andList([...same].map(([who, n]) => (brings.has(who) ? `${n} ${who} that it brings` : who)))} would sink to make room`;
}

/** What only this moment tells of a card in her hand: its cost now, what it counts, who would make room for it. */
function handLines(v: FallView, mine: ReadonlyMap<number, string>): string[] {
  const out = v.hand.flatMap((h): string[] => {
    const parts: string[] = [];
    if (h.takes > 0) parts.push(`takes ${h.takes} food`);
    if (h.cost !== null && !sameCost(h.cost.now, h.cost.printed)) parts.push(`costs ${costFree(h.cost.now) ? "nothing" : costWords(h.cost.now)} now${v.nextFree !== null && h.kind === "trick" ? `, if it is the next trick you play${v.nextFree === "paid" ? " that costs mana" : ""}` : ""}`);
    if (h.counts.length > 0) parts.push(countWords(h.counts));
    if (h.places.length > 0) parts.push("takes the place of one of your followers, for your floor is full");
    const rooms = h.room.map(({ young, goes }) => ({ young, says: roomSaid(goes, mine) }));
    if (rooms.length === 2 && rooms[0]!.says !== rooms[1]!.says) parts.push(...rooms.flatMap((r) => (r.says === null ? [] : [`cast ${r.young ? "young" : "whole"}, ${r.says}`])));
    else if (rooms[0]?.says != null) parts.push(rooms[0].says);
    return parts.length === 0 ? [] : [`  ${h.name} #${h.card}: ${parts.join("; ")}.`];
  });
  return out.length === 0 ? [] : ["Of your hand, now:", ...out];
}

/** The module's words for an event where no fight is at hand to name it: `saidOf` (say.ts) names it where one is. */
export function fallTell(ev: MechEvent, words: Words): string {
  void words;
  const own = ev.about?.own as unknown as ToldOf | undefined;
  const who = own?.who !== undefined && "f" in own.who ? `Follower ${own.who.f}` : "A foe";
  switch (ev.ev) {
    case FALL_EV.join:
      return `${who} joins your floor.`;
    case FALL_EV.sink:
      return `${who} sinks.`;
    case FALL_EV.huntEats:
      return `${who} eats ${ev.n}.`;
    case FALL_EV.vent:
      return `${ev.n} food burns.`;
    default:
      return "";
  }
}

/** The cause of a loss in words ("the hunt"). */
export const FALL_CAUSE = "the hunt";
