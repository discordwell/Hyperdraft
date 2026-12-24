// The ids the pack, the modules, the forks and the tests name each other by, each kind gathered from the rows it is written
// in: the cards (cards/, one file for each build), the fittings (fittings.ts), the foes (foes/) and the fights (fights/),
// one file for each act. A new one is a row in its file and nothing here.
//
// Keys keep no word of the title (the story's rule, test/story.test.ts): no key says "train" or "last".

import type { BottleKey } from "./bottles.ts";
import { BOTTLES, BOTTLE_KEYS } from "./bottles.ts";
import type { CardId, CaseId, EnemyId, RelicId } from "../../../packages/core/src/index.ts";
import { cardId, caseId, enemyId, relicId } from "../../../packages/core/src/index.ts";
import type { CardKey } from "./cards/index.ts";
import { ACT1_FIGHTS } from "./fights/act1.ts";
import { ACT2_FIGHTS } from "./fights/act2.ts";
import { ACT3_FIGHTS } from "./fights/act3.ts";
import type { FightKind, FightRow } from "./fights/rows.ts";
import { FITTINGS } from "./fittings.ts";
import { ACT1_FOES } from "./foes/act1.ts";
import { ACT2_FOES } from "./foes/act2.ts";
import { ACT3_FOES } from "./foes/act3.ts";
import type { FoeRow, Stands } from "./foes/rows.ts";

// ---- cards (section 4) ---------------------------------------------------------------------------------------------

/** Every card kind, by its key: the rows of cards/, one file for each build. */
export type { Build, CardKey } from "./cards/index.ts";
export { BUILDS, CARDS, CARD_KEYS, buildOf } from "./cards/index.ts";

/** The starter's two kinds (LN77). */
export const STARTER_KEYS = ["headbutt", "brace"] as const satisfies readonly CardKey[];
/** The owner's eight (LN216, LN217): their Couple sides are his words. */
export const OWNER_KEYS = ["coal_shovel", "steam_hammer", "salvage_crew", "double_shift", "dead_mans_switch", "runaway_boiler", "dining_car", "coupling_rod"] as const satisfies readonly CardKey[];

/** A card kind's id in the content. */
export const card = (key: CardKey): CardId => cardId(key);

/** The Cinder (3.6): a junk card the ash puts on the draw pile; it cannot be played and can be laid for 1 as a dead car. */
export const CINDER: CardId = cardId("cinder");
/** An empty boxcar: junk that rides the train from a fight's start (`boxcars`) and is in no deck, hand or pile. */
export const BOXCAR: CardId = cardId("boxcar");
/** The bottles a foe hands out for a turn (bottles.ts), in no deck. */
export type { BottleKey };
export { BOTTLES, BOTTLE_KEYS };
export const bottle = (key: BottleKey): CardId => cardId(key);

/** The card a foe becomes that joins her train (mechanics/train/hire.ts): made in a fight and gone with it. */
export const HIRED = "hired_hand" satisfies CardKey;

/** The cards made in a fight for that fight, no junk: they are never of the deck she keeps. */
export const MADE_IN_A_FIGHT: ReadonlySet<CardId> = new Set([card(HIRED), ...BOTTLE_KEYS.map(bottle)]);

/** The starter deck, in order. */
export const STARTER: readonly CardKey[] = ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt", "brace", "brace", "brace", "brace", "brace"];

// ---- fittings (8.3), the game's relics ------------------------------------------------------------------------------

export type FittingKey = keyof typeof FITTINGS;
export const FITTING_KEYS = Object.keys(FITTINGS) as readonly FittingKey[];
export const fitting = (key: FittingKey): RelicId => relicId(key);

/** The fitting that holds a card for a carriage, and the carriages it may be: so many from the front. */
export const BERTH = "first_class_berth" satisfies FittingKey;
/** Where its card rides, as the run's state names it: "berth_2" is carriage 2. */
export type BerthOn = "berth_1" | "berth_2" | "berth_3";
export const BERTH_CARRIAGES: readonly number[] = Array.from({ length: FITTINGS[BERTH].berth }, (_, i) => i + 1);

// ---- the acts' foes and fights --------------------------------------------------------------------------------------

export type ActNo = 1 | 2 | 3;

/** The rows of three acts under their keys, each with its act. */
const byAct = <R>(acts: readonly [Readonly<Record<string, R>>, Readonly<Record<string, R>>, Readonly<Record<string, R>>]): Readonly<Record<string, R & { readonly act: ActNo }>> =>
  Object.fromEntries(acts.flatMap((rows, i) => Object.entries(rows).map(([key, row]) => [key, { ...row, act: (i + 1) as ActNo }])));

export type FoeKey = keyof typeof ACT1_FOES | keyof typeof ACT2_FOES | keyof typeof ACT3_FOES;
/** Every foe's row at Hard's numbers, with the act it is met in. */
export const FOE_ROWS = byAct<FoeRow>([ACT1_FOES, ACT2_FOES, ACT3_FOES]) as Readonly<Record<FoeKey, FoeRow & { readonly act: ActNo }>>;
export const FOE_KEYS = Object.keys(FOE_ROWS) as readonly FoeKey[];
/** The foe whose pictures a foe is drawn with: its own, or its twin's (rows.ts `drawnAs`). */
export const drawnAs = (foe: string): string => FOE_ROWS[foe as FoeKey]?.drawnAs ?? foe;
/** How large a boss stands and what it goes on, where its row says (rows.ts `stands`). */
export const standsOf = (foe: string): Stands | undefined => FOE_ROWS[foe as FoeKey]?.stands;
export const foe = (key: FoeKey): EnemyId => enemyId(key);

export type FightKey = keyof typeof ACT1_FIGHTS | keyof typeof ACT2_FIGHTS | keyof typeof ACT3_FIGHTS;
export const fight = (key: FightKey): CaseId => caseId(key);

/** A fight's row, with its act and core's tier. */
export type Fight = FightRow & { readonly act: ActNo; readonly tier: "normal" | "elite" | "boss" };
const TIER = { open: "normal", plain: "normal", alone: "normal", hard: "elite", boss: "boss" } as const;
/** Every fight, act by act. */
export const FIGHTS = Object.fromEntries(Object.entries(byAct<FightRow>([ACT1_FIGHTS, ACT2_FIGHTS, ACT3_FIGHTS])).map(([key, f]): [string, Fight] => [key, { ...f, tier: TIER[f.kind] }])) as Readonly<Record<FightKey, Fight>>;
export const FIGHT_KEYS = Object.keys(FIGHTS) as readonly FightKey[];

/** The fights a run meets on the chart. */
export const DEALT_FIGHTS: readonly FightKey[] = FIGHT_KEYS.filter((k) => FIGHTS[k].kind !== "alone");
/** An act's dealt fights of a kind, in their order: the first of its bosses is the act's own. */
export const fightsOf = (act: ActNo, kind: FightKind): readonly FightKey[] => FIGHT_KEYS.filter((k) => FIGHTS[k].act === act && FIGHTS[k].kind === kind);

/** Section 9's example fight: The Rail Gang, 104 health on Regular, against Daisy at 80 with four flatcars and the starter and the owner's three. */
export const EXAMPLE = { fight: "a2_gang" as FightKey, foeHp: 104, hp: 80, flatcars: 4, deck: [...STARTER, "coal_shovel", "steam_hammer", "salvage_crew"] as readonly CardKey[] };
