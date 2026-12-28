// What the shell's half of the game reads of play/, which is plain JavaScript.

declare module "*/grid/board/drawn.js" {
  /** The drawings of the signs, 32 by 32, by their names (icons.js). */
  export const DRAWN: Readonly<Record<string, string>>;
}
declare module "*/run/road.mjs" {
  export type Hard = "hard" | "regular";
  export type Rarity = "plain" | "seldom" | "old";
  export type Stop = { readonly kind: string; readonly id?: string; readonly signal?: string; readonly trade?: number };
  /** What lies at the stop she is at. */
  export type Here = { readonly offer?: readonly string[]; /** what a captain leaves besides: one of the parts he holds out, or his crew */ readonly one?: { readonly parts: readonly string[]; readonly crew: number }; readonly part?: string | null; readonly signal?: string; readonly card?: string | null; readonly finds?: readonly { readonly card?: string; readonly part?: string; readonly steel?: number }[]; /** how many of the finds she has looked at */ readonly shown?: number; /** what the fight before it brought and took */ readonly won?: { readonly steel: number; readonly mended: number; readonly jammed: number; readonly lost: readonly string[] }; readonly stock?: readonly { readonly id: string; readonly price: number }[]; readonly goods?: readonly { readonly id: string; readonly price: number }[] };
  export type Ship = { readonly deck: readonly string[]; readonly parts: readonly string[] };
  /** The run: plain JSON, which only `step` changes. */
  export type Run = {
    readonly v: number; readonly seed: number; readonly hard: Hard;
    readonly place: "stop" | "fight" | "end"; readonly end: "won" | "lost" | null;
    readonly act: number; readonly at: number; /** the lane she took in each row */ readonly way: readonly (number | null)[]; readonly deck: readonly string[]; readonly parts: readonly string[]; /** every card and part that lay there for nothing and was not taken */ readonly left: readonly string[]; /** the ship of the run that was lost before this one, if there was one */ readonly lost?: Ship;
    readonly hull: number; readonly of: number; readonly steel: number;
    readonly here: Here | null; readonly want: { readonly next?: number }; readonly ordered: number | null;
    readonly fight: Fight | null; readonly match: Match | null; readonly fighting: string | null;
    readonly log: readonly { readonly at: number; readonly id: string; readonly kind: string; readonly before: number; readonly left: number; /** he, or she, got away */ readonly away?: 1; /** a captain who broke up: he lies at his stop */ readonly broke?: 1; readonly match?: Match | null }[];
    readonly chart: { readonly rows: readonly (readonly Stop[])[]; readonly end: string; readonly cross: readonly (readonly number[])[] };
  };
  /** Who waits in a match, as he stands on the map. */
  export type Captain = { readonly name: string; readonly about: string; readonly asks: string; /** what he has that he had not, where he is met an act later than his own */ readonly now?: string; /** he stands at an end only in a run that was begun with a lost ship */ readonly heir?: 1; /** which way of The Other One this is, for the page of it in the wiki */ readonly way?: string; /** he holds the end of an act, and does not get away */ readonly stays?: number; /** from this turn on he comes for her */ readonly chase?: number; /** ships of his that are out from the start */ readonly brings?: readonly string[]; /** what works on his ship from this turn on and not before */ readonly later?: { readonly from: number; readonly parts: readonly string[] }; readonly hull: number; readonly deck: readonly string[]; readonly parts: readonly string[] };
  /** The fights of an act: who stands at the first stop, by what is carried; the other short ones by it; the captains; those who hold its end. */
  export type Fights = { readonly first?: readonly string[]; readonly kinds: readonly (readonly string[])[]; readonly captains: readonly string[]; readonly end: readonly string[] };
  /** What a fight began with and every key that was played in it: enough to play it again. */
  export type Match = { readonly seed: number; readonly id: string; readonly hard: Hard; readonly has: object; readonly keys: readonly string[] };
  export type Fight = { readonly [k: string]: unknown };
  /** What the shell's half reads of a fight as it stands. lights: her hull. */
  export type Stands = { readonly turn: number; readonly lights: number; readonly hand: readonly { readonly uid: string; readonly id: string }[] };
  export type Key = { readonly key: string; readonly kind: string; readonly text?: string };
  export type Happened = { readonly t: string; readonly [k: string]: unknown };
  export type Door = { readonly deck: readonly string[]; readonly parts: readonly string[]; readonly sits: readonly (string | null)[]; readonly hull: number; readonly steel: number; readonly left: readonly string[] };
  export type Road = {
    /** lost: the ship of the run that was lost last. ships: those of beaten captains in which one can set out, by their ids in `starters` */ start(seed: number, hard: Hard, lost?: Ship | null, ships?: readonly string[]): Run;
    /** the ships of captains one can set out in: the first deck, and who has to be beaten for it */ readonly starters: Readonly<Record<string, { readonly deck: readonly string[]; readonly beaten: string; readonly great: string; /** parts that only this ship can have */ readonly own?: Readonly<Record<string, "small" | "great">> }>>;
    /** a run that stands before this end of an act, with what a real one had there */ meets(seed: number, end: string, door: Door, before?: Ship): Run;
    /** how many stops the act she is in has before its last captain */ rows(s: Run): number;
    /** who holds the end of an act in this run, of the act she is in or of another */ holds(s: Run, act?: number): string;
    /** again: with what is chosen already at a stop, as when it is left out */ legal(s: Run, again?: boolean): readonly Key[];
    step(s: Run, key: string): { readonly state: Run; readonly events: readonly Happened[] };
    migrate(s: Run): Run | null;
    replay(match: Match): readonly { readonly key: string | null; readonly state: Fight; readonly events: readonly Happened[] }[];
    lineup(id: string): { readonly id: string; readonly name: string } | undefined;
    stopAt(s: Run, at?: number, lane?: number): Stop;
    see(s: Run): { readonly asks: string | null };
    act(n: number): Fights;
    captain(id: string): Captain;
    /** A refitted card as it was before, any other as it is. */
    plain(id: string): string;
    isShip(id: string): boolean;
    readonly PARTS: Readonly<Record<string, "small" | "great">>;
    /** the same without those that only one of `starters` can have */ readonly COMMON: Readonly<Record<string, "small" | "great">>;
    readonly REFITTED: Readonly<Record<string, string>>;
  };
  export const VERSION: number;
  export const NEAREST: Readonly<Record<Rarity, readonly Rarity[]>>;
  export function road(fight: unknown): Road;
  /** What is new in a text against the old one: [word, 1 new, 0 as it was, -1 gone]. */
  export function fresh(was: string, is: string): readonly (readonly [string, 1 | 0 | -1])[];
}

declare module "*/run/undo.mjs" {
  import type { Road, Run } from "*/run/road.mjs";
  /** Whether a key at a stop can be taken back. */
  export function backs(key: string): boolean;
  /** How many of these keys one press of Undo takes back, and which one it is named by. */
  export function undone(keys: readonly string[]): { readonly steps: number; readonly named: number };
  /** What a captain's orders are called: where nothing but them could be taken back, nothing can. */
  export const HIS: string;
  /** What a key is called behind "Undo", in the state it was played in. */
  export function undoNames(rules: Road, words: { readonly cards: Readonly<Record<string, { readonly name: string }>>; readonly parts: Readonly<Record<string, { readonly name: string }>> }, bays?: readonly string[]): (s: Run, key: string) => string;
}

declare module "*/run/doors.mjs" {
  import type { Door } from "*/run/road.mjs";
  export const DOORS: readonly (readonly Door[])[];
}

declare module "*/shadow/rules.mjs" {
  import type { Fight, Hard, Rarity } from "*/run/road.mjs";
  export const NAMES: Readonly<Record<string, string>>;
  export const LINEUPS: readonly { readonly id: string; readonly name: string }[];
  export const DECKS: Readonly<Record<string, readonly string[]>>;
  export const VOYAGE: { readonly deck: readonly string[] } | undefined;
  /** Who comes in a fight: [after which turn, who, ...]. */
  export const FOES_OF: Readonly<Record<string, readonly (readonly [number, string, ...unknown[]])[]>>;
  export const ROAD: { readonly acts: readonly { readonly captains: readonly string[]; readonly end: readonly string[]; /** the short fights: those of the first stop, and those of each kind */ readonly first: readonly string[]; readonly kinds: readonly (readonly string[])[] }[]; readonly trades: readonly string[]; /** who comes in another form where he is met an act later than his own: his id, and the id of that form */ readonly again: Readonly<Record<string, string>>; /** who comes in another form when the run is on Hard, captains and short fights: the id, and the id of that form */ readonly harder: Readonly<Record<string, string>>; /** who stands at an end only in a run that was begun with a lost ship */ readonly heirs: readonly string[]; readonly cards: Readonly<Record<string, readonly [number, Rarity]>>; /** cards that no stop offers, and that a captain who has one leaves */ readonly theirs: Readonly<Record<string, readonly [number, Rarity]>>; /** the act a card or a part first comes in, 1 to 3 */ readonly from: Readonly<Record<string, number>>; readonly drilled: Readonly<Record<string, string>>; readonly parts: Readonly<Record<string, string>>; readonly ways: readonly string[]; /** the names of her six bays */ readonly bays: readonly string[]; readonly lineups: readonly { readonly id: string; readonly name: string }[] };
  export function start(seed: number, fight: string, hard: Hard, more?: object): Fight;
  /** The same fight from the other chair; and what whoever sits in a chair may know. */
  export function turned(s: Fight): Fight;
  export function veiled(s: Fight): Fight;
  /** How it ended, once it has. */
  export function over(s: Fight): object | null | undefined;
  /** What may be done now. */
  export function legal(s: Fight): readonly { readonly key: string }[];
  export function step(s: Fight, key: string): { readonly state: Fight; readonly events: readonly object[] };
  /** Every match by itself, and whoever commands the other ship in it. */
  export const MATCHES: readonly { readonly id: string; readonly name: string }[];
  export function see(s: Fight): { readonly turn: number; readonly me: { readonly hull: number } };
}

declare module "*/players/who.mjs" {
  import type { Fight } from "*/run/road.mjs";
  /** The keys of a whole turn, without `end`. */
  export function player(who: string, how?: object): (s: Fight) => readonly string[];
}

declare module "*/players/captain.mjs" {
  import type { Fight } from "*/run/road.mjs";
  /** His orders for one turn, from what he may know in his own chair: the same state, the same orders. */
  export function captain(state: Fight): readonly string[];
}

/** The rule that makes a plate of whoever these selectors name: --plate its face, --lit its upper edge, --seam, --cut how deep. */
declare module "*/pieces/plate.js" {
  export const plate: (who: string) => string;
}
declare module "*/pieces/palette.js" {
  export const INK: Readonly<Record<"space" | "star" | "night" | "dusk" | "day" | "her" | "herToo" | "herSide" | "herDark" | "herEdge" | "hers" | "hersToo" | "hersMark" | "him" | "himToo" | "himDark" | "himEdge" | "hersSide" | "craft" | "escort" | "foe" | "foeToo" | "foeMark" | "lamp" | "fire" | "does" | "harm" | "told" | "ice" | "rock", string>>;
}

declare module "*/run/sailor.mjs" {
  import type { Road, Run } from "*/run/road.mjs";
  /** From a stop to the next or into a fight; `keys`: the same as the keys that do it. */
  export function sailor(run: Road, fight: unknown, plan: string | number): ((s: Run) => Run) & { keys(s: Run): readonly string[] };
}

declare module "*/shadow/core.mjs" {
  /** lasts: a match against one who breaks off has so many turns. */
  export const RULES: { readonly lasts: number };
  /** great: whose half it is, when he has broken in two */
  export const FOES: Readonly<Record<string, { readonly size: number; readonly hits: number; readonly go: number; readonly great?: string }>>;
  export const PARTS: { readonly bulkheads: { readonly most: number } };
  /** `ship`: it goes out and stays. */
  export const CARDS: Readonly<Record<string, { readonly cost: number; readonly ship?: number; readonly go?: number; readonly hull?: number; readonly hits?: number; readonly fuel?: number; readonly of?: string }>>;
}

declare module "*/shadow/words.mjs" {
  export type Card = { readonly name: string; readonly text: string; readonly brief?: string; readonly goes: string; readonly cost: number };
  type Said = { readonly name: string; readonly text: string; readonly brief?: string };
  export const WORDS: { readonly title: string; readonly turn: readonly string[]; readonly match: readonly string[]; readonly cards: Readonly<Record<string, Card>>; readonly parts: Readonly<Record<string, Said>>; /** the ships one can set out in */ readonly ships: Readonly<Record<string, { readonly name: string; readonly line: string; readonly text?: string }>>; readonly kinds: Readonly<Record<string, Said>>; /** With so much of his hull left, or less, whoever breaks off is beaten. */ half(hull: number): number };
}

declare module "*/run/chart.mjs" {
  import type { Stop } from "*/run/road.mjs";
  export type Chart = { readonly rows: readonly (readonly Stop[])[]; readonly cross: readonly (readonly number[])[] };
  export function chart(seed: number, act: number): Chart;
  /** The lanes open from `lane` between a row and the one after it. */
  export function on(chart: Pick<Chart, "cross">, row: number, lane: number): readonly number[];
  export function ways(chart: Chart): Iterable<readonly number[]>;
  export function passes(chart: Chart): Readonly<Record<string, { readonly least: number; readonly mean: number; readonly most: number }>>;
}

declare module "*/run/table.mjs" {
  import type { Rarity } from "*/run/road.mjs";
  type Odds = Readonly<Partial<Record<Rarity, number>>>;
  type Costs = { readonly hull?: number; readonly steel?: number; readonly jammed?: number; readonly next?: string };
  type Gives = { readonly hull?: number; readonly steel?: number; readonly card?: CardGift; readonly part?: number; readonly refit?: number; readonly strike?: number };
  /** [its kind, how rare, and what is said of it besides: which one it always is, that it is a ship, that it is refitted] */
  export type CardGift = readonly [number, Rarity, { readonly is?: string; readonly ship?: number; readonly refitted?: number }?];
  /** [what she does, what it costs, what it gives] */
  export type Choice = readonly [string, Costs, Gives];
  export const HULL: Readonly<Record<"hard" | "regular", number>>;
  export const REGULAR: { readonly mended: number; readonly crew: number; readonly mends: number };
  export const ACTS: readonly { readonly id: string; readonly name: string; readonly mends?: number; readonly abreast: number; readonly rows: number; readonly captains: { readonly least: number; readonly most: number; readonly from: number }; readonly fights: number; readonly first: string | null; readonly last: readonly string[]; readonly holds: Readonly<Record<string, number>> }[];
  export const KINDS: number;
  export const START: { readonly steel: number; readonly offer: { readonly odds: Odds; readonly refitted: number } };
  export const LEANS: { readonly from: number; readonly times: number };
  export const FIGHT: { readonly steel: number; readonly mended: number; readonly offer: { readonly cards: number; readonly first: Odds; readonly odds: Odds; readonly refitted: readonly number[] } };
  export const JAM: { readonly at: number; readonly brings: number };
  export const REFUSED: number;
  export const LUCK: { readonly start: number; readonly adds: number };
  export const CAPTAIN: { readonly steel: number; readonly crew: number; readonly parts: number; readonly cards: number; readonly odds: Readonly<Record<Rarity, number>> };
  export const END: { readonly steel: number; readonly mends: number; readonly parts: number; readonly cards: number; readonly odds: Odds };
  export const WRECK: { readonly odds: Readonly<Record<"card" | "part" | "steel", number>>; readonly card: Odds; readonly steel: number; readonly looks: readonly number[] };
  export const QUIET: { readonly watches: number; readonly mend: { readonly hull: number; readonly times: number }; readonly strip: { readonly hull: number } };
  export const YARD: { readonly parts: number; readonly price: Readonly<Record<"small" | "great", number>>; readonly cards: { readonly odds: Odds; readonly refitted: number; readonly price: Readonly<Record<Rarity, number>> }; readonly plates: { readonly price: number; readonly hull: number }; readonly rebuild: number; readonly strike: number; readonly more: number; readonly dearer: number };
  export const SIGNALS: Readonly<Record<string, { readonly name: string; readonly acts: readonly number[]; readonly choices: Readonly<Record<string, Choice>> }>>;
  /** What each kind of stop is called. */
  export const STOPS: Readonly<Record<string, string>>;
  export const RARE: Readonly<Record<Rarity, string>>;
  export function told(choice: Choice, trades?: readonly string[], name?: (id: string) => string): { readonly costs: string; readonly gives: string };
}

/** A turn as the page shows it: what lies on the board, and what happens there one after another. */
declare module "*/board/acts.js" {
  export function acts(events: readonly object[], before: readonly object[]): object[];
}
declare module "*/board/letters.js" {
  /** A sheet whose letters follow the player's size: it stands in `--text-more` on the root, which the shell sets here and the page in its own window. */
  export const lettered: (css: string) => string;
}
/** What stands on the map for each kind of stop, as html. */
declare module "*/board/marks.js" {
  export const mark: (stop: { readonly kind: string }) => string;
}
/** The one table of the signs, and the places of a card with theirs. */
declare module "*/board/named.js" {
  /** The + behind the name of a refitted card, as html. */
  export const PLUS: string;
  /** A name, or a sentence with names in it, as html: escaped, and its + marked. */
  export const named: (text: string) => string;
}
declare module "*/board/icons.js" {
  export const ICONS: Readonly<Record<string, { readonly name: string; readonly says: string }>>;
  /** The drawing of a sign as html, or nothing. */
  export function drawn(id: string): string;
}
declare module "*/board/foot.js" {
  export const LIES: Readonly<Record<string, readonly [name: string, says: (n: string) => string]>>;
}
declare module "*/board/future.js" {
  export function bodies(view: object): object[];
}
