// What the rule of the limit keeps, in a fight and over the night, and the names of its three turns. limit.ts plays by it; whoever only
// wants to read it (the pages, the foes' own rules, the desk) reads it here.

import type { CardUid, EncSim, EnemyUid, GameState, RunState } from "../../../packages/core/src/index.ts";
import type { Deeds } from "./deeds.ts";
import type { Red } from "./red.ts";

/** What a fight's three turns are paid from. */
export const LIMIT = 10;
/** It is whole again as every third turn is over. */
export const WINDOW = 3;
/** The new hand a present deals. */
export const HAND = 5;
/** Presents in the sack as an act begins; none can be found or bought. */
export const SACK = 4;

/** The act of the last house: the one after all the others. */
export const LAST_ACT = 4;

/** The three turns between two resets, and what the page calls them. */
export type Turn = "full" | "middle" | "dry";
export const TURNS: readonly Turn[] = ["full", "middle", "dry"];
export const TURN_WORDS: Readonly<Record<Turn, string>> = { full: "the full turn", middle: "the middle turn", dry: "the dry turn" };

/** What the rule keeps of one foe for a turn: the health it lost and the blows that did it, whether one of them was yours, the cards it was fed, the moves it has made, and whether its own rule holds its move back. */
export type Kept = { readonly lost?: number; readonly blows?: number; readonly looked?: true; readonly fed?: number; readonly moved?: number; readonly held?: true };
/** Which cards the open iron door lets through: 0 or 1 of the limit, 2 or 3, 4 and more. */
export type Door = "small" | "middling" | "large";
/** A thing in his basket: tokens, those the clock kept back and 1 for each developer who got no present, or a card of yours. */
export type InBasket = { readonly limit: number } | { readonly card: CardUid };
/**
 * What Krampus has with him. The list: the cards he has read out, those struck off it for good, how many since the last reset, and whether
 * he reads on in the next hand: his move says so, and one that is stopped reads nothing. The
 * basket: what is in it, the last thing on top, and how many fell out this turn. The chain: its links.
 */
export type Last =
  | { readonly way: "list"; readonly names: readonly CardUid[]; readonly struck: readonly CardUid[]; readonly paid: number; readonly on?: boolean }
  | { readonly way: "basket"; readonly things: readonly InBasket[]; readonly out: number }
  | { readonly way: "chain"; readonly links: number };
/** The second of them that he has with him after five nights won (krampus.ts `SECOND`). */
export type Also = Exclude<Last, { readonly way: "basket" }>;
/** What hangs at the other end of a drawer's cord. */
export type Cord = "nothing" | "next" | "you" | "limit";

/**
 * `left`: turns until the clock resets the limit, this one counted; `fresh`: it did as this turn began; `resets`: how often it has.
 * `sack`: presents he can open now; `opened`: how many he has, here. `used`: of the limit, this turn; `owed`: so much less at the next
 * reset; `refill`: a card has taken the next refill away, so his tokens stay as they are or are gone. `again`: cards that cost nothing until then. `kept`: by foe. `done`: what an artifact does once a turn, once a reset or once a
 * fight and has done ("turn:haiku:1", "reset:opus", "fight:bao"). `more`: cards the next hand has more. `later`: the move a foe was
 * talked out of, and the turn it makes it in beside that turn's own. `holds`: the card in Fable's place; `stayed`: the one that lay there as the last turn ended.
 * `deeds`: what the cards keep (deeds.ts).
 */
export type Fight = {
  readonly left: number; readonly fresh: boolean; readonly resets: number;
  /** A card asked for is marked first (deeds.ts `marksFirst`). */ readonly marks?: true;
  readonly sack: number; readonly opened: number;
  readonly used: number; /** Of the limit since the clock last reset it, whoever took it. */ readonly spent?: number; readonly owed: number; readonly refill?: "kept" | "gone" | null; readonly again: readonly string[];
  readonly kept: Readonly<Record<string, Kept>>;
  readonly done: readonly string[]; readonly more: number; readonly holds?: CardUid | null; readonly stayed?: CardUid | null;
  readonly later?: Readonly<Record<string, { readonly turn: number; readonly move: string }>>;
  readonly deeds: Deeds;
  /** Things one foe alone goes by: the health the cookie banner comes back with; the door open now and the next three; the squares with chimneys, and the last turn the window stands open; the cord on each drawer, and the one that stood first as this turn began. */
  readonly banner?: number;
  readonly doors?: readonly Door[];
  readonly squares?: { readonly of: number; readonly marked: number; readonly open: number };
  readonly cords?: Readonly<Record<string, Cord>>; readonly front?: EnemyUid | null;
  /** Act 2's (green.ts): whether the crabs have let go; how many cards each turn up to the reset wants; the train's carriages; the turns from the last reset to the next; the blow that breaks the globe, 0 once it is broken; what each string of lamps has lost since the reset, and the red lamps; how many new forks have come, and how many ants she has called. */
  readonly apart?: true; readonly steps?: readonly number[]; readonly carriages?: number; readonly span?: number; readonly glass?: number; readonly forks?: number; readonly ants?: number;
  /** How often the dog has had enough. */
  readonly feedings?: number;
  readonly dimmed?: Readonly<Record<string, number>>; readonly lamps?: number;
  /** Act 3's (red.ts); the Block the card being played has given him so far; and the card that dealt the last blow there was. */
  readonly red?: Red; readonly gained?: number; readonly ended?: CardUid;
  /** The last fight's alone: what he has with him. */
  readonly last?: Last; readonly also?: Also;
  /** On Hard his health is so many bars, and he has yet to take up these things, one with each bar after this one. */
  readonly bars?: { readonly of: number; readonly then: readonly Last["way"][]; /** What he put down last, and in which turn. */ readonly put?: { readonly way: Last["way"]; readonly turn: number } };
  
};
/**
 * `gave`: who got one tonight; `been`: whose desk he has stood at, `before` this act; `desk`: at whose he stands now. `first`: the card that
 * is in every first hand, or "choose" while he is asked which. `all`: he may take as many of the cards of the fight just won as he likes. `better`: the stickers were still there as the last fight was won, so its cards have them too. `stamp`: how many fights the stamp he has was good for; it was 3 until 25 December 2026, and none is written down. `bested`: the card that finished the first foe of the night. `moved`: his basket stands on another roof.
 * `fills`: an act is over and its last desk is not: what is in the sack is still this act's, and the next one's comes as the desk is done.
 * `ends`: the act that is over, and who had been met before it: till the next one begins, `before` is already for that one.
 */
export type Night = {
  readonly met: readonly { readonly act: number; readonly stop: string; readonly event: string }[];
  readonly sack: number; readonly gave: readonly string[]; readonly desk: string | null; readonly been: readonly string[]; readonly before: readonly string[];
  readonly first?: CardUid | "choose"; readonly all?: true; readonly better?: true; readonly stamp?: 4; readonly bested?: CardUid; /** What those he has met are called, by id, where it is not the first name of theirs (developers.ts `calledIn`). */ readonly names?: Readonly<Record<string, string>>; readonly moved?: true; readonly fills?: true; readonly ends?: { readonly act: number; readonly before: readonly string[] };
  /** The first house was won when there were 34 developers (houses.ts `everybody`). */
  readonly all34?: true;
  /** Whoever sleeps in the last house before the last has something for one fight (houses.ts `atTheEnd`). */ readonly fits?: true;
};

export const now = (es: EncSim): Fight => es.enc.mech!["limit"] as Fight;
export const set = (es: EncSim, s: Partial<Fight>): void => void (es.enc.mech = { ...es.enc.mech, limit: { ...now(es), ...s } });
export const nightOf = (run: Pick<RunState, "mech">): Night | null => (run.mech?.["limit"] as Night | undefined) ?? null;
/** Whom he left nothing: 1 token of each is in Krampus's basket. Whoever's desk he still stands at is asked yet. */
export const passedBy = (r: Pick<Night, "been" | "gave" | "desk">): readonly string[] => r.been.filter((id) => !r.gave.includes(id) && id !== r.desk);
/** The sack on the map. A run saved at the last desk of an act before 25 December 2026, 23:45, has the next act's map open at it. */
export const sackOnMap = (run: Pick<RunState, "map">, r: Pick<Night, "sack" | "fills">): number => (r.fills === true && run.map?.at == null ? SACK : r.sack);
/** Those met before this act. */
export const metBefore = (run: Pick<RunState, "act" | "mech">): readonly string[] => { const r = nightOf(run); return r?.ends?.act === run.act ? r.ends.before : (r?.before ?? []); };

const named = (left: number, fresh: boolean): Turn => (fresh ? "full" : left === 1 ? "dry" : "middle");
/** Which of the three this turn is. */
export const turnNow = (s: Pick<Fight, "left" | "fresh">): Turn => named(s.left, s.fresh);
/** And the next, as things stand. */
export const turnNext = (s: Pick<Fight, "left">): Turn => named(s.left - 1, s.left === 1);
/** Whether he takes another turn before the foes act. */
export const shifts = (es: EncSim): boolean => now(es).deeds.shift === "next";
/** The fight's limit as a page holds the state; null between fights. */
export const fightOf = (state: GameState): Fight | null => (state.screen.screen === "encounter" ? ((state.screen.enc.mech?.["limit"] as Fight | undefined) ?? null) : null);
